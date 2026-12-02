// Leitura em voz alta. Web Speech API no navegador;
// no empacotamento nativo trocar por @capacitor-community/text-to-speech
// (mais estável offline) mantendo estas mesmas assinaturas.
//
// O Chrome/Windows tem TRÊS bugs conhecidos aqui, todos contornados:
//   1. speak() imediatamente após cancel() trava a fila de voz
//      → atraso de 120ms entre cancel e o primeiro speak (só quando havia
//      fala para cancelar: sem nada tocando, a voz sai na hora, dentro do
//      toque da criança — antes o cancel() vazio e a espera vinham sempre).
//   2. O utterance é coletado pelo garbage collector no meio da fala se
//      ninguém guardar referência → a voz "morre" sem erro. Guardamos a
//      referência viva em `falaViva` até o fim.
//   3. Falas longas pausam sozinhas após ~15s → fatiamos o texto em
//      pedaços de frase (≤ 180 caracteres) encadeados por onend, e ainda
//      rodamos resume() periódico por garantia.

//
// NARRAÇÃO GRAVADA (2026-12-02): `falar()` é a porta única de toda fala do
// app. Antes de mandar um pedaço para a voz sintética, ela pergunta se existe
// uma GRAVAÇÃO daquele texto (a voz de príncipe e de princesa, feita à mão).
// Se existe, toca a gravação; se não existe, ou se ela falha, cai no TTS.
// Quem traz as gravações chama `registrarNarracao()` uma vez — ver
// `procurarNarracao` abaixo. Os jogos, a prancha e a leitura não mudam nada.

import { armazenamento } from './armazenamento/armazenamento';

/** Um pedaço da fila: texto, e o endereço da gravação quando há uma. */
interface Pedaco {
  texto: string;
  gravacao?: string;
}

let textoAtual: string | null = null;
let fila: Pedaco[] = [];
let indice = 0;
let falaViva: SpeechSynthesisUtterance | null = null;
let aoTerminarAtual: (() => void) | undefined;
let tiqueResume: number | undefined;
let atrasoPendente: number | undefined;
let vozPt: SpeechSynthesisVoice | null = null;
let audioVivo: HTMLAudioElement | null = null;
// o microfone da calculadora (ver `avisarMicrofone`)
let microfoneAberto = false;
let microfoneDesde = 0;
let respiroAte = 0;
let esperandoMicrofone = false;
// quem quer saber o que está sendo dito agora (o realce da leitura)
let ouvinte: ((pedaco: string | null) => void) | null = null;

/** Avisa a cada pedaço que começa a ser falado, e `null` quando a voz para. */
export function ouvirPedacos(cb: ((pedaco: string | null) => void) | null): void {
  ouvinte = cb;
}

export function suportaTTS(): boolean {
  // guarda de typeof: este módulo também roda nos testes (Node, sem window)
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// ---------------------------------------------------------------------------
// Escolha da voz (2026-12-02, modelo: o seletor do Pedra Angular)
// ---------------------------------------------------------------------------
// A voz é do APARELHO, não da criança: cada aparelho tem as suas (o iPhone
// tem Luciana; o Edge no Windows tem as "Online (Natural)", muito melhores).
// Guardada em `aparelho:voz`.

export interface AjusteDeVoz {
  /** voiceURI escolhido; null = o app escolhe a melhor que achar. */
  voz: string | null;
  /** 0,5 a 1,6 — a mesma régua do Pedra Angular. */
  velocidade: number;
  /** Tocar a narração gravada quando houver (padrão: sim). */
  gravada: boolean;
}

export const AJUSTE_DE_VOZ_PADRAO: AjusteDeVoz = { voz: null, velocidade: 0.95, gravada: true };
const CHAVE_DA_VOZ = 'aparelho:voz';
let ajuste: AjusteDeVoz = { ...AJUSTE_DE_VOZ_PADRAO };
const ouvintesDeVozes = new Set<() => void>();

const ehPt = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase().startsWith('pt');
const ehPtBr = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase().startsWith('pt-br');
// vozes "boas" que ficam no aparelho: as baixadas do iPhone/Mac (Melhorada,
// Premium) e as neurais. As "(online)" são ótimas, mas calam sem internet:
// só entram se alguém escolher.
const BOA = /premium|enhanced|melhorad|aprimorad|natural|neural/i;

/** Uma voz que fala pela internet (o navegador marca com localService = false). */
export const ehOnline = (v: SpeechSynthesisVoice): boolean => v.localService === false;

/**
 * Ordena para o seletor: português do Brasil primeiro, depois Portugal, depois
 * o resto; dentro de cada grupo, as melhores na frente, e então pelo nome.
 */
export function ordenarVozes<V extends Pick<SpeechSynthesisVoice, 'lang' | 'name' | 'localService'>>(vozes: V[]): V[] {
  const lingua = (v: V) => {
    const l = v.lang.replace('_', '-').toLowerCase();
    return l.startsWith('pt-br') ? 0 : l.startsWith('pt') ? 1 : 2;
  };
  const qualidade = (v: V) => (BOA.test(v.name) ? 0 : 1);
  return [...vozes].sort(
    (a, b) => lingua(a) - lingua(b) || qualidade(a) - qualidade(b) || a.name.localeCompare(b.name, 'pt-BR'),
  );
}

/** As vozes que o seletor mostra: as em português (ou todas, se não houver nenhuma). */
export function vozesDoAparelho(): SpeechSynthesisVoice[] {
  if (!suportaTTS()) return [];
  const todas = window.speechSynthesis.getVoices();
  const pt = todas.filter(ehPt);
  return ordenarVozes(pt.length ? pt : todas);
}

/** Avisa quando a lista de vozes muda (no Chrome ela chega depois). Devolve o "desligar". */
export function aoMudarVozes(cb: () => void): () => void {
  ouvintesDeVozes.add(cb);
  return () => ouvintesDeVozes.delete(cb);
}

function escolherVoz(): void {
  const vozes = window.speechSynthesis.getVoices();
  const escolhida = ajuste.voz ? vozes.find((v) => v.voiceURI === ajuste.voz) : undefined;
  vozPt =
    escolhida ??
    vozes.find((v) => ehPtBr(v) && !ehOnline(v) && BOA.test(v.name)) ??
    vozes.find((v) => ehPtBr(v) && !ehOnline(v)) ??
    vozes.find(ehPtBr) ??
    vozes.find(ehPt) ??
    null;
  ouvintesDeVozes.forEach((cb) => cb());
}

/** A voz que vai falar agora (a escolhida, ou a que o app achou melhor). */
export function vozEmUso(): SpeechSynthesisVoice | null {
  return vozPt;
}

export function obterAjusteDeVoz(): AjusteDeVoz {
  return { ...ajuste };
}

export async function definirAjusteDeVoz(mudanca: Partial<AjusteDeVoz>): Promise<void> {
  ajuste = { ...ajuste, ...mudanca };
  ajuste.velocidade = Math.min(1.6, Math.max(0.5, ajuste.velocidade));
  if (suportaTTS()) escolherVoz();
  await armazenamento.definir(CHAVE_DA_VOZ, ajuste);
}

if (suportaTTS()) {
  escolherVoz();
  window.speechSynthesis.addEventListener?.('voiceschanged', escolherVoz);
  void armazenamento
    .obter<Partial<AjusteDeVoz>>(CHAVE_DA_VOZ)
    .then((guardado) => {
      if (!guardado) return;
      ajuste = { ...AJUSTE_DE_VOZ_PADRAO, ...guardado };
      escolherVoz();
    })
    .catch(() => {
      /* armazenamento indisponível: fica o padrão */
    });
}

// ---------------------------------------------------------------------------
// Narração gravada
// ---------------------------------------------------------------------------

/**
 * Recebe o texto de uma fala e devolve o endereço (URL) da gravação dela, ou
 * `undefined` se não houver. Tem de responder NA HORA (síncrona): no iPhone o
 * som só toca se começar dentro do toque da criança.
 */
export type ProcurarNarracao = (texto: string) => string | undefined;

let procurarNarracao: ProcurarNarracao | null = null;

/** Liga o pacote de narração gravada. Chamar uma vez, na partida do app. */
export function registrarNarracao(procura: ProcurarNarracao | null): void {
  procurarNarracao = procura;
}

/**
 * A chave com que um texto é procurado no pacote de gravações: minúsculas,
 * sem acento de pontuação nas pontas, espaços simples. "Telhado!" e
 * " telhado " acham a mesma gravação; "Telhado" e "Telhados" não.
 */
export function chaveDaFala(texto: string): string {
  return texto
    .normalize('NFC')
    .toLocaleLowerCase('pt-BR')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[\s.,;:!?…"'“”‘’«»()\-–—]+|[\s.,;:!?…"'“”‘’«»()\-–—]+$/g, '');
}

function gravacaoDe(texto: string): string | undefined {
  if (!ajuste.gravada || !procurarNarracao) return undefined;
  try {
    return procurarNarracao(texto) || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Monta a fila: cada bloco que tem gravação vai inteiro; o que não tem é
 * fatiado para a voz sintética — e cada frase ainda pode ter a sua gravação.
 * (exportada para a prova em tts.test.ts)
 */
export function montarFila(texto: string, partes?: string[]): Pedaco[] {
  const blocos = partes ? partes.filter((x) => x.trim()) : [texto];
  return blocos.flatMap((bloco) => {
    const inteira = gravacaoDe(bloco);
    if (inteira) return [{ texto: bloco, gravacao: inteira }];
    return fatiar(bloco).map((p) => {
      const g = gravacaoDe(p);
      return g ? { texto: p, gravacao: g } : { texto: p };
    });
  });
}

// fatia por fim de frase e junta pedaços curtos até ~180 caracteres
// (exportada para a prova de fogo em tts.test.ts)
export function fatiar(texto: string): string[] {
  const frases = texto.split(/(?<=[.!?…:])\s+/);
  const pedacos: string[] = [];
  let atual = '';
  for (const frase of frases) {
    if (atual && (atual + ' ' + frase).length > 180) {
      pedacos.push(atual);
      atual = frase;
    } else {
      atual = atual ? `${atual} ${frase}` : frase;
    }
  }
  if (atual) pedacos.push(atual);
  // frase única gigante (sem pontuação): quebra por vírgula como plano B
  return pedacos.flatMap((p) =>
    p.length <= 240 ? [p] : p.split(/(?<=,)\s+/),
  );
}

export function textoFalando(): string | null {
  if (!suportaTTS()) return null;
  const tocando = audioVivo !== null && !audioVivo.paused;
  const esperando = atrasoPendente !== undefined || esperandoMicrofone;
  return window.speechSynthesis.speaking || tocando || esperando ? textoAtual : null;
}

// ---------------------------------------------------------------------------
// Microfone → voz (2026-12-02). Na calculadora, a resposta da conta falada
// saía sem a primeira palavra («vezes 7 igual a 35»). Causa: a voz começava
// enquanto o aparelho ainda trocava o som do modo «microfone» para o modo
// «tocar» — o iPhone/iPad muda a sessão de áudio, o fone/caixa Bluetooth troca
// de perfil, o Windows desfaz o «modo de chamada». Nessa troca o começo do som
// se perde, sem erro nenhum. Agora quem abre o microfone avisa aqui; a fala
// pedida com o microfone aberto espera ele fechar, e depois um respiro.
// ---------------------------------------------------------------------------

/** Quanto a voz espera depois que o microfone fecha (ms). */
export const RESPIRO_DEPOIS_DO_MICROFONE = 700;
// trava de segurança: um microfone que «nunca fecha» não cala o app para sempre
const MICROFONE_ESQUECIDO = 20_000;

/** Quem liga o microfone chama com `true`; quando ele solta, com `false`. */
export function avisarMicrofone(aberto: boolean): void {
  if (aberto) {
    microfoneAberto = true;
    microfoneDesde = Date.now();
    return;
  }
  if (!microfoneAberto) return;
  microfoneAberto = false;
  respiroAte = Date.now() + RESPIRO_DEPOIS_DO_MICROFONE;
  if (esperandoMicrofone) {
    esperandoMicrofone = false;
    agendarComeco(RESPIRO_DEPOIS_DO_MICROFONE);
  }
}

/**
 * Quanto esperar antes do primeiro som (exportada para a prova em tts.test.ts).
 * `'microfone'` = segurar até o microfone fechar.
 */
export function esperaAntesDoSom(
  agora: number,
  m: { aberto: boolean; desde: number; respiroAte: number },
  cancelouVozSintetica: boolean,
  comecaSintetico: boolean,
): number | 'microfone' {
  if (m.aberto && agora - m.desde < MICROFONE_ESQUECIDO) return 'microfone';
  const respiro = m.aberto ? 0 : Math.max(0, m.respiroAte - agora);
  const contraTrava = cancelouVozSintetica && comecaSintetico ? 120 : 0;
  return Math.max(respiro, contraTrava);
}

/**
 * `partes` (opcional): o mesmo texto já dividido em blocos — título, parágrafo,
 * parágrafo… A voz nunca junta num pedaço só o fim de um bloco com o começo
 * do outro. Sem isso, em "Ouvir a história" uma fala atravessava dois
 * parágrafos e o realce da leitura não tinha onde marcá-la.
 */
export function falar(texto: string, aoTerminar?: () => void, partes?: string[]): void {
  const temAudio = typeof Audio !== 'undefined';
  if (!suportaTTS() && !(temAudio && procurarNarracao)) return;

  // só cancela se havia voz sintética: o cancel() à toa, seguido de speak(),
  // é o que embaralha a fila no Chrome e no Safari
  const sintese = suportaTTS() ? window.speechSynthesis : null;
  const havia = !!sintese && (sintese.speaking || sintese.pending || atrasoPendente !== undefined);
  limparEstado();
  if (sintese && havia) sintese.cancel();
  textoAtual = texto;
  fila = montarFila(texto, partes);
  indice = 0;
  aoTerminarAtual = aoTerminar;

  const espera = esperaAntesDoSom(
    Date.now(),
    { aberto: microfoneAberto, desde: microfoneDesde, respiroAte },
    havia,
    !fila[0]?.gravacao && !!sintese,
  );
  if (espera === 'microfone') {
    esperandoMicrofone = true;
    return;
  }
  // sem espera: o som sai AGORA, dentro do toque (o iPhone prefere assim)
  if (espera === 0) comecar();
  else agendarComeco(espera);
}

function agendarComeco(ms: number): void {
  clearTimeout(atrasoPendente);
  atrasoPendente = window.setTimeout(() => {
    atrasoPendente = undefined;
    comecar();
  }, ms);
}

function comecar(): void {
  proximoPedaco();
  if (!suportaTTS() || textoAtual === null) return;
  const sintese = window.speechSynthesis;
  clearInterval(tiqueResume);
  tiqueResume = window.setInterval(() => {
    if (sintese.speaking) sintese.resume();
  }, 5_000);
}

function proximoPedaco(): void {
  if (indice >= fila.length) {
    encerrar();
    return;
  }
  const pedaco = fila[indice];
  if (pedaco.gravacao) {
    tocarGravacao(pedaco);
    return;
  }
  if (!suportaTTS()) {
    indice++;
    proximoPedaco();
    return;
  }
  falarSintetico(pedaco.texto);
}

function tocarGravacao(pedaco: Pedaco): void {
  const audio = new Audio(pedaco.gravacao);
  audio.playbackRate = 1; // a gravação vai na velocidade em que foi gravada
  audioVivo = audio;
  let caiu = false;
  const cairNoTts = () => {
    // gravação que não carrega (arquivo faltando, formato que o aparelho
    // não toca): a voz sintética diz o mesmo texto, sem a criança perceber
    if (caiu || audioVivo !== audio) return;
    caiu = true;
    audioVivo = null;
    if (suportaTTS()) falarSintetico(pedaco.texto);
    else {
      indice++;
      proximoPedaco();
    }
  };
  audio.onended = () => {
    if (audioVivo !== audio) return;
    audioVivo = null;
    indice++;
    proximoPedaco();
  };
  audio.onerror = cairNoTts;
  ouvinte?.(pedaco.texto);
  audio.play().catch(cairNoTts);
}

function falarSintetico(texto: string): void {
  const sintese = window.speechSynthesis;
  const fala = new SpeechSynthesisUtterance(texto);
  fala.lang = vozPt?.lang ?? 'pt-BR';
  if (vozPt) fala.voice = vozPt;
  fala.rate = ajuste.velocidade;
  fala.onend = () => {
    indice++;
    // só continua se ninguém cancelou no meio
    if (falaViva === fala) proximoPedaco();
  };
  fala.onerror = () => {
    if (falaViva === fala) encerrar();
  };
  falaViva = fala; // referência viva: sem ela o Chrome mata a fala no GC
  ouvinte?.(texto);
  sintese.speak(fala);
}

function encerrar(): void {
  const cb = aoTerminarAtual;
  limparEstado();
  cb?.();
}

export function pararFala(): void {
  limparEstado();
  if (suportaTTS()) window.speechSynthesis.cancel();
}

function limparEstado(): void {
  if (textoAtual !== null) ouvinte?.(null);
  textoAtual = null;
  fila = [];
  indice = 0;
  falaViva = null;
  if (audioVivo) {
    const a = audioVivo;
    audioVivo = null; // antes do pause: os ouvintes do áudio checam isso
    a.pause();
  }
  aoTerminarAtual = undefined;
  clearInterval(tiqueResume);
  clearTimeout(atrasoPendente);
  atrasoPendente = undefined;
  esperandoMicrofone = false;
}
