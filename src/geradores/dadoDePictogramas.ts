// O DADO DE PICTOGRAMAS (pedido do Bruno, 2026-12-07): «a caixinha dos
// pictogramas pode servir de dado — a gente joga, vê qual caiu, como um dado
// numérico, e monta a frase; com braille também». Um cubo fechado, de seis
// faces, cada uma com um pictograma da prancha (figura, palavra e, com o
// braille ligado, a palavra em braille no pé da face).
//
// «Montar frase» dá os três dados da frase numa folha só: QUEM, O QUE FAZ e
// O QUÊ. Joga-se os três e lê-se: ELE · COMER · PÃO. Sem sorte no app: a
// sorte é do dado de papel.
//
// A PLANIFICAÇÃO é a escada «3 + 3» (5 × 2 casas), não a cruz (4 × 3): sobra
// menos papel e cabem três dados na folha A4, um embaixo do outro.
//
//     A B C            A esquerda · B em cima · C direita
//         D E F        D frente · E embaixo · F atrás
//
// As 7 abas ficam, sempre que dá, nos vãos de dentro da escada (embaixo de
// A e B, em cima de E e F). Só três vão para fora: em cima de A e B e embaixo
// de E — e mesmo essas se encaixam nos vãos do dado vizinho, então os dados
// se empilham sem espaço perdido. As colas foram conferidas dobrando o cubo
// (cada aresta solta da planificação encontra o seu par).

import { CORES_CAA } from '../caa/cores';
import { TINTA, ampliada, casa, escrever, folhaNua, mm, n } from './comum';
import { cabecalho, face, lerPecas, type Folha } from './jogosDeMesa';
import type { CategoriaCaa } from '../caa/modelo';
import { MONTAR_FRASE, PARTES_DA_FRASE, completar, escolhidos, gruposDePictogramas, montesDaFrase, naFrase, type GrupoDePictogramas, type Pictograma } from './pictogramasFolha';

/** O lado de cada face, em mm: 5 faces de 37 mm = 185 mm, a largura útil da folha. */
export const LADO_DO_DADO_MM = 37;
const ABA_MM = 7;
const VAO_MM = 3;
export const DADOS_POR_FOLHA = 3;

type Lado = 'cima' | 'baixo' | 'esquerda' | 'direita';

/** As faces na planificação: coluna e linha, em casas. */
const CASAS: Array<[number, number]> = [
  [0, 0], // A esquerda
  [1, 0], // B em cima
  [2, 0], // C direita
  [2, 1], // D frente
  [3, 1], // E embaixo
  [4, 1], // F atrás
];

/**
 * As abas: uma por par de arestas que se colam (7 pares). Os pares, tirados
 * da dobra: A↑/F↓, A↓/D↓, A←/E↓, B↑/F→, B↓/D←, C↑/F↑, C→/E↑ — a aba vai na
 * aresta da esquerda de cada par.
 */
export const ABAS: Array<[number, Lado]> = [
  [0, 'cima'],
  [0, 'baixo'],
  [4, 'baixo'],
  [1, 'cima'],
  [1, 'baixo'],
  [5, 'cima'],
  [4, 'cima'],
];

/** As palavras de cada dado de «Montar frase»: seis de cada monte, variadas. */
const FACES_DA_FRASE: Record<string, string[]> = {
  quem: ['eu', 'voce', 'ele', 'ela', 'nos', 'eles'],
  faz: ['quero', 'gosto', 'comer', 'beber', 'brincar', 'ler'],
  oque: ['agua', 'pao', 'fruta', 'bola', 'livro', 'lapis'],
};

// ---------------------------------------------------------------------------
// OS DADOS PRONTOS, POR TEMA (pedido do Bruno, 2026-12-07, para o roteiro
// «Cartas que Falam»): cada dado tem SEIS PICTOGRAMAS DIFERENTES (nada de
// face repetida: «o que não nos falta é opção») e uma cor só, a da parte da
// frase. Um dado de verbos anda com os dados de objeto que combinam com ele —
// o «comer e beber» com Comidas e Frutas, o «brincar e pegar» com
// Brinquedos, Transporte e Escola —, para não cair COMER SABONETE. Não há
// número fixo de dados: escolhe-se dado por dado (três por folha).
//
// VER e PEGAR usam o olho e a mão do tema O corpo: na comunicação
// alternativa, o olho é o símbolo de ver e a mão, o de pegar.
// ---------------------------------------------------------------------------

export interface DadoPronto {
  id: string;
  /** o nome que vai no papel, ao lado do dado */
  nome: string;
  /** o nome na tela, com o que combina */
  descricao: string;
  categoria: CategoriaCaa;
  /** a chave do desenho, ou «chave:PALAVRA» quando a palavra é outra */
  faces: string[];
}

export const DADOS_PRONTOS: DadoPronto[] = [
  { id: 'quem', nome: 'QUEM', descricao: 'QUEM: eu, você, ele, ela, nós, eles', categoria: 'pessoa', faces: ['eu', 'voce', 'ele', 'ela', 'nos', 'eles'] },
  { id: 'quem-mais', nome: 'QUEM', descricao: 'QUEM, mais gente: tu, vocês, elas, professora, colega, família', categoria: 'pessoa', faces: ['tu', 'voces', 'elas', 'professora', 'colega', 'familia'] },
  { id: 'faz-comer', nome: 'O QUE FAZ', descricao: 'O QUE FAZ, comer e beber: querer, gostar, comer, beber, pegar, esperar (combina com Comidas e Frutas)', categoria: 'acao', faces: ['quero', 'gosto', 'comer', 'beber', 'mao:PEGAR', 'espera'] },
  { id: 'faz-coisas', nome: 'O QUE FAZ', descricao: 'O QUE FAZ, brincar e pegar: querer, gostar, brincar, pegar, ver, esperar (combina com Brinquedos, Transporte e Escola)', categoria: 'acao', faces: ['quero', 'gosto', 'brincar', 'mao:PEGAR', 'olho:VER', 'espera'] },
  { id: 'faz-lugares', nome: 'O QUE FAZ', descricao: 'O QUE FAZ, nos lugares: ir, gostar, brincar, comer, ler, esperar (combina com Lugares)', categoria: 'acao', faces: ['ir', 'gosto', 'brincar', 'comer', 'ler', 'espera'] },
  { id: 'oque-comidas', nome: 'O QUÊ: COMIDAS', descricao: 'O QUÊ, comidas e bebidas: pão, doce, lanche, água, suco, leite', categoria: 'coisa', faces: ['pao', 'doce', 'lanche', 'agua', 'suco', 'leite'] },
  { id: 'oque-frutas', nome: 'O QUÊ: FRUTAS', descricao: 'O QUÊ, frutas: banana, maçã, uva, laranja, melancia, morango', categoria: 'coisa', faces: ['banana', 'maca', 'uva', 'laranja', 'melancia', 'morango'] },
  { id: 'oque-brinquedos', nome: 'O QUÊ: BRINQUEDOS', descricao: 'O QUÊ, brinquedos: bola, pipa, boneca, carrinho, peteca, pião', categoria: 'coisa', faces: ['bola', 'pipa', 'boneca', 'carrinho', 'peteca', 'piao'] },
  { id: 'oque-transporte', nome: 'O QUÊ: TRANSPORTE', descricao: 'O QUÊ, transporte: ônibus, carro, bicicleta, avião, barco, trem', categoria: 'coisa', faces: ['onibus', 'carro', 'bicicleta', 'aviao', 'barco', 'trem'] },
  { id: 'oque-escola', nome: 'O QUÊ: ESCOLA', descricao: 'O QUÊ, escola: livro, lápis, caderno, computador, mochila, cadeira', categoria: 'coisa', faces: ['livro', 'lapis', 'caderno', 'computador', 'mochila', 'cadeira'] },
  { id: 'onde-lugares', nome: 'ONDE: LUGARES', descricao: 'ONDE, lugares: casa, escola, rua, pátio, sala, refeitório', categoria: 'lugar', faces: ['casa', 'escola', 'rua', 'patio', 'sala', 'refeitorio'] },
  { id: 'faz-kit', nome: 'O QUE FAZ', descricao: 'O QUE FAZ, Cartas que Falam: querer, gostar, comer, dormir, vestir, ir', categoria: 'acao', faces: ['quero', 'gosto', 'comer', 'dormir', 'vestir', 'ir'] },
  { id: 'oque-kit', nome: 'O QUÊ', descricao: 'O QUÊ, Cartas que Falam: livro, ônibus, sabonete, doce, mochila, computador', categoria: 'coisa', faces: ['livro', 'onibus', 'sabonete', 'doce', 'mochila', 'computador'] },
  { id: 'faz-frase', nome: 'O QUE FAZ', descricao: 'O QUE FAZ, Montar frase: querer, gostar, comer, beber, brincar, ler', categoria: 'acao', faces: ['quero', 'gosto', 'comer', 'beber', 'brincar', 'ler'] },
  { id: 'oque-frase', nome: 'O QUÊ', descricao: 'O QUÊ, Montar frase: água, pão, fruta, bola, livro, lápis', categoria: 'coisa', faces: ['agua', 'pao', 'fruta', 'bola', 'livro', 'lapis'] },
];

/** Os jogos prontos. O «por tema» é o jogo todo: cada folha, um verbo e os objetos dele. */
export const JOGOS_DE_DADOS: Array<{ id: string; nome: string; dados: string[] }> = [
  {
    id: 'tema',
    nome: 'Por tema: verbos com os objetos que combinam (4 folhas)',
    dados: [
      'quem', 'faz-comer', 'oque-comidas',
      'quem-mais', 'oque-frutas', 'faz-coisas',
      'oque-brinquedos', 'oque-transporte', 'oque-escola',
      'faz-lugares', 'onde-lugares', 'quem',
    ],
  },
  { id: 'comer', nome: 'Comer e beber: quem + verbos + comidas + frutas (2 folhas)', dados: ['quem', 'faz-comer', 'oque-comidas', 'quem-mais', 'oque-frutas', 'faz-comer'] },
  { id: 'brincar', nome: 'Brincar e pegar: quem + verbos + brinquedos + transporte (2 folhas)', dados: ['quem', 'faz-coisas', 'oque-brinquedos', 'quem-mais', 'oque-transporte', 'oque-escola'] },
  { id: 'kit', nome: 'Cartas que Falam: as palavras do kit (1 folha)', dados: ['quem', 'faz-kit', 'oque-kit'] },
  { id: MONTAR_FRASE, nome: 'Montar frase: quem + o que faz + o quê (1 folha)', dados: ['quem', 'faz-frase', 'oque-frase'] },
];

/** Escolher dado por dado (os dados vão em `dados` no pedido). */
export const ESCOLHER_DADOS = 'escolher';

/** Fazer o próprio dado, escrevendo as palavras. */
export const MEU_DADO = 'meu';

/** Os nomes para o seletor da tela. */
export function nomesDosJogosDeDados(): Record<string, string> {
  const r: Record<string, string> = {};
  for (const j of JOGOS_DE_DADOS) r[j.id] = j.nome;
  r[ESCOLHER_DADOS] = 'Escolher dado por dado (comidas, brinquedos…)';
  r[MEU_DADO] = 'Fazer o meu dado: escrever as seis palavras';
  return r;
}

// ---------------------------------------------------------------------------
// O MEU DADO (pedido do Bruno, 2026-12-08): «o usuário criar seu próprio
// dado, com aquela aba lateral na qual escrevo» — como o Passo a passo para
// a parede. Escreve-se uma palavra por linha; a cada seis palavras, um dado.
// A palavra que tem desenho no app ganha o desenho (INCLUSÃO, BOLA…); as
// outras saem só escritas (e em braille). O dado tem a cor da categoria que
// mais aparece nas suas palavras.
// ---------------------------------------------------------------------------

export const PALAVRAS_DO_MEU_DADO = 'INCLUSÃO\nIGUALDADE\nDIVERSIDADE\nEQUIDADE\nACESSIBILIDADE\nPERTENCIMENTO';

/** Os modelos para começar: os assuntos da prancha e os dados prontos. */
export function modelosDoMeuDado(): Array<{ nome: string; titulo: string; palavras: string }> {
  const r: Array<{ nome: string; titulo: string; palavras: string }> = [];
  for (const g of gruposDePictogramas()) {
    r.push({ nome: g.nome, titulo: g.nome.toLocaleUpperCase('pt-BR'), palavras: g.itens.map((p) => p.texto).join('\n') });
  }
  for (const d of DADOS_PRONTOS) {
    const dado = dadoPronto(d.id)!;
    r.push({ nome: `Dado pronto: ${d.descricao}`, titulo: d.nome, palavras: dado.faces.map((p) => p.texto).join('\n') });
  }
  return r;
}

/** Os dados das palavras escritas: seis por dado; o último completa repetindo as primeiras. */
export function dadosDasPalavras(nome: string, texto: string, porFolha = DADOS_POR_FOLHA): { dados: Dado[]; avisos: string[] } {
  const avisos: string[] = [];
  const pecas = lerPecas(texto);
  if (!pecas.length) return { dados: [], avisos: ['Escreva as palavras do dado, uma por linha (seis para cada dado).'] };
  const cats = new Map([...pecasPorFigura().values()].map((p) => [p.figura, p.categoria]));
  const titulo = (nome.trim() || 'MEU DADO').toLocaleUpperCase('pt-BR').slice(0, 30);
  const sobra = pecas.length % 6;
  if (sobra) avisos.push(`O último dado ficou com ${sobra} palavra${sobra > 1 ? 's' : ''}: as faces que faltavam repetem as primeiras. Escreva mais ${6 - sobra} para não repetir.`);
  const semDesenho = pecas.filter((p) => !p.figura).map((p) => p.texto);
  if (semDesenho.length) avisos.push(`Sem desenho no app (sai só a palavra): ${semDesenho.join(', ')}.`);
  const dados: Dado[] = [];
  for (let i = 0; i < pecas.length; i += 6) {
    const grupo = pecas.slice(i, i + 6);
    const todas = grupo.length < 6 ? [...grupo, ...Array.from({ length: 6 - grupo.length }, (_, k) => grupo[k % grupo.length])] : grupo;
    const conta = new Map<CategoriaCaa, number>();
    for (const p of grupo) {
      const c = (p.figura && cats.get(p.figura)) || 'coisa';
      conta.set(c, (conta.get(c) ?? 0) + 1);
    }
    const categoria = [...conta.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const quantos = Math.ceil(pecas.length / 6);
    dados.push({ nome: quantos > 1 ? `${titulo} ${dados.length + 1}` : titulo, faces: todas.map((p) => ({ ...p, categoria })) });
  }
  // folha cheia: as vagas que sobram recebem cópias dos dados (um para cada grupo)
  const r = [...dados];
  for (let i = 0; r.length % porFolha; i++) r.push(dados[i % dados.length]);
  return { dados: r, avisos };
}

/** Cada figura com a palavra da frase (verbo no infinitivo). */
function pecasPorFigura(): Map<string, Pictograma> {
  const grupos = gruposDePictogramas();
  const ordem = [...grupos.filter((g) => g.id === 'pessoas' || g.id === 'acoes'), ...grupos];
  const r = new Map<string, Pictograma>();
  for (const g of ordem) for (const p of g.itens) if (p.figura && !r.has(p.figura)) r.set(p.figura, naFrase(p));
  return r;
}

/** Um dado pronto, com as peças de verdade (a cor do dado em todas as faces). */
export function dadoPronto(id: string): Dado | undefined {
  const d = DADOS_PRONTOS.find((x) => x.id === id);
  if (!d) return undefined;
  const pecas = pecasPorFigura();
  const faces = d.faces.map((f): Pictograma => {
    const [k, palavra] = f.split(':');
    const p = pecas.get(k);
    return { texto: palavra ?? p?.texto ?? k.toLocaleUpperCase('pt-BR'), figura: k, categoria: d.categoria };
  });
  return { nome: d.nome, faces };
}

/**
 * Os dados escolhidos, completados até a folha encher: a vaga que sobra
 * recebe os primeiros dados da lista outra vez (um segundo QUEM serve no jogo).
 */
export function dadosEscolhidos(ids: string[], porFolha = DADOS_POR_FOLHA): Dado[] {
  const dados = ids.map(dadoPronto).filter((d): d is Dado => Boolean(d));
  if (!dados.length) return [];
  const r = [...dados];
  for (let i = 0; r.length % porFolha; i++) r.push(dados[i % dados.length]);
  return r;
}

export interface Dado {
  nome: string;
  faces: Pictograma[];
}

/** Os dados de um pedido: os três da frase, ou o assunto em grupos de seis. */
export function dadosDoGrupo(grupo: string, escolhidosAMao: string[] = [], porFolha = DADOS_POR_FOLHA): Dado[] {
  if (grupo === ESCOLHER_DADOS) return dadosEscolhidos(escolhidosAMao, porFolha);
  const jogo = JOGOS_DE_DADOS.find((j) => j.id === grupo && j.id !== MONTAR_FRASE);
  if (jogo) return dadosEscolhidos(jogo.dados, porFolha);
  if (grupo === MONTAR_FRASE) {
    return montesDaFrase().map((m) => {
      const porFigura = new Map(m.itens.map((p) => [p.figura, p]));
      const faces = FACES_DA_FRASE[m.id].map((k) => porFigura.get(k)).filter((p): p is Pictograma => Boolean(p));
      const curto = PARTES_DA_FRASE.find((x) => x.id === m.id)!.curto;
      return { nome: curto === 'FAZ' ? 'O QUE FAZ' : curto, faces: [...faces, ...completar(m.itens, 6 - faces.length, m.itens)] };
    });
  }
  const dados: Dado[] = [];
  for (const g of escolhidos(grupo)) dados.push(...dadosDeUmGrupo(g));
  // FOLHA CHEIA: a última folha completa-se com mais dados (repetindo as figuras)
  const todas = dados.flatMap((d) => d.faces);
  const r = [...dados];
  for (let i = 0; r.length % porFolha; i++) {
    r.push({ nome: dados[i % dados.length].nome, faces: completar(todas, 6, [], i * 6) });
  }
  return r;
}

function dadosDeUmGrupo(g: GrupoDePictogramas): Dado[] {
  const itens = g.itens;
  if (!itens.length) return [];
  const sobra = itens.length % 6;
  const todas = sobra ? [...itens, ...completar(itens, 6 - sobra)] : itens;
  const dados: Dado[] = [];
  const nome = g.nome.toLocaleUpperCase('pt-BR');
  for (let i = 0; i < todas.length; i += 6) dados.push({ nome, faces: todas.slice(i, i + 6) });
  return dados;
}

/** A aba (trapézio) para fora de uma aresta: o lado do papel é cortado, a base é dobra. */
function aba(x: number, y: number, s: number, t: number, lado: Lado): { corte: string; dobra: string } {
  const i = t * 0.9; // o chanfro, para as abas não se encostarem nos cantos
  let p: Array<[number, number]>;
  let d: [number, number, number, number];
  switch (lado) {
    case 'cima':
      p = [[x, y], [x + i, y - t], [x + s - i, y - t], [x + s, y]];
      d = [x, y, x + s, y];
      break;
    case 'baixo':
      p = [[x, y + s], [x + i, y + s + t], [x + s - i, y + s + t], [x + s, y + s]];
      d = [x, y + s, x + s, y + s];
      break;
    case 'esquerda':
      p = [[x, y], [x - t, y + i], [x - t, y + s - i], [x, y + s]];
      d = [x, y, x, y + s];
      break;
    default:
      p = [[x + s, y], [x + s + t, y + i], [x + s + t, y + s - i], [x + s, y + s]];
      d = [x + s, y, x + s, y + s];
  }
  return {
    corte: `M${p.map(([a, b]) => `${n(a)} ${n(b)}`).join('L')}`,
    dobra: `M${n(d[0])} ${n(d[1])}L${n(d[2])} ${n(d[3])}`,
  };
}

// ---------------------------------------------------------------------------
// O DADO GRANDE (pedido do Bruno, 2026-12-07): «para baixa visão ficou
// pequeno em mãos». Na folha ampliada sai um dado por folha, o maior que
// cabe: planificação em CRUZ (3 × 4 casas) de faces de 63 mm — 3 × 63 =
// 189 mm, a largura útil da folha. As abas vão nos cantos vazios da cruz,
// menos a do fim, embaixo (a altura sobra: 4 × 63 + 9 = 261 de 268 mm).
// O nome do dado e como montar vão nos cantos de cima.
//
//        T            T em cima · F frente · L esquerda · R direita
//      L F R          B embaixo da frente · K atrás (o fundo)
//        B
//        K
// ---------------------------------------------------------------------------

export interface Planificacao {
  ladoMm: number;
  abaMm: number;
  casas: Array<[number, number]>;
  abas: Array<[number, Lado]>;
}

export const ESCADA: Planificacao = { ladoMm: LADO_DO_DADO_MM, abaMm: ABA_MM, casas: CASAS, abas: ABAS };

export const CRUZ: Planificacao = {
  ladoMm: 63,
  abaMm: 9,
  casas: [
    [1, 0], // T em cima
    [1, 1], // F frente
    [0, 1], // L esquerda
    [2, 1], // R direita
    [1, 2], // B
    [1, 3], // K
  ],
  // pares (da dobra): T←/L↑, T→/R↑, L↓/B←, R↓/B→, L←/K←, R→/K→, T↑/K↓
  abas: [
    [2, 'cima'],
    [3, 'cima'],
    [4, 'esquerda'],
    [4, 'direita'],
    [5, 'esquerda'],
    [5, 'direita'],
    [5, 'baixo'],
  ],
};

/** As faces, as dobras, os cortes e as abas de uma planificação. */
function desenharPlanificacao(dado: Dado, x0: number, y0: number, cores: boolean, pl: Planificacao): string {
  const s = mm(pl.ladoMm);
  const t = mm(pl.abaMm);
  const pos = pl.casas.map(([c, l]) => [x0 + c * s, y0 + l * s] as const);
  let fundo = '';
  let conteudo = '';
  pos.forEach(([x, y], k) => {
    const p = dado.faces[k % dado.faces.length];
    fundo += casa(x, y, s, s);
    if (cores) fundo += `<rect x="${n(x)}" y="${n(y)}" width="${n(s)}" height="${n(s)}" fill="${CORES_CAA[p.categoria]}"/>`;
    conteudo += face(p, x, y, s, s, 'ambos');
  });
  const comAba = new Set(pl.abas.map(([k, l]) => `${k}${l}`));
  const ocupada = (c: number, l: number) => pl.casas.some(([a, b]) => a === c && b === l);
  let corte = '';
  let dobra = '';
  pl.casas.forEach(([c, l], k) => {
    const [x, y] = pos[k];
    const arestas: Array<[Lado, number, number, string]> = [
      ['cima', c, l - 1, `M${n(x)} ${n(y)}H${n(x + s)}`],
      ['baixo', c, l + 1, `M${n(x)} ${n(y + s)}H${n(x + s)}`],
      ['esquerda', c - 1, l, `M${n(x)} ${n(y)}V${n(y + s)}`],
      ['direita', c + 1, l, `M${n(x + s)} ${n(y)}V${n(y + s)}`],
    ];
    for (const [lado, vc, vl, d] of arestas) {
      if (ocupada(vc, vl)) {
        if (lado === 'direita' || lado === 'baixo') dobra += d;
      } else if (comAba.has(`${k}${lado}`)) {
        const a = aba(x, y, s, t, lado);
        corte += a.corte;
        dobra += a.dobra;
      } else corte += d;
    }
  });
  return (
    fundo +
    conteudo +
    `<path d="${dobra}" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="8 6"/>` +
    `<path d="${corte}" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`
  );
}

/** O dado grande numa folha só: a cruz, com o nome e como jogar nos cantos de cima. */
export function dadoGrande(dado: Dado, cores: boolean, como: string[]): string {
  const s = mm(CRUZ.ladoMm);
  const t = mm(CRUZ.abaMm);
  const x0 = (800 - 3 * s) / 2;
  const y0 = 18;
  let r = desenharPlanificacao(dado, x0, y0, cores, CRUZ);
  // canto de cima à esquerda: o nome do dado (com braille, se ligado), acima da aba de L
  r += face({ texto: `DADO ${dado.nome}` }, x0 + mm(2), y0 + mm(2), s - mm(4), s - t - mm(4), 'palavra');
  // canto de cima à direita: como montar e como jogar
  const xd = x0 + 2 * s + mm(3);
  const linhas = ['1. Recorte na linha cheia.', '2. Dobre no tracejado.', '3. Cole as abas por dentro.'];
  linhas.forEach((p, i) => (r += escrever(p, xd, y0 + mm(8) + i * mm(7), 17, 'start', s - mm(6))));
  // como jogar, em letra grande, no canto vazio de baixo à esquerda (longe das abas de B e K)
  const linhasJogo = como;
  linhasJogo.forEach((l, i) => (r += escrever(l, x0 + mm(3), y0 + 2 * s + mm(14) + i * mm(9), 22, 'start', s - mm(6))));
  return r;
}

/** Um dado planificado, com o canto de cima à esquerda em (x0, y0) (unidades da folha). */
export function dadoPlanificado(dado: Dado, x0: number, y0: number, cores: boolean): string {
  const s = mm(LADO_DO_DADO_MM);
  const t = mm(ABA_MM);
  // o nome do dado (com braille, se ligado) no vão de baixo da escada,
  // embaixo de A e B, longe das abas; e como montar no vão de cima, sobre E e F
  // (o vão termina onde começam as abas de cima do dado seguinte)
  const vao = s - 2 * t + mm(VAO_MM) - mm(2);
  const nome = face({ texto: `DADO ${dado.nome}` }, x0 + mm(2), y0 + s + t + mm(1), s * 2 - mm(4), vao, 'palavra');
  const passos = ['1. Recorte na linha cheia.', '2. Dobre no tracejado.', '3. Cole as abas por dentro.'];
  const ajuda = passos.map((p, i) => escrever(p, x0 + 3 * s + mm(3), y0 + mm(7) + i * mm(6.5), 15, 'start', s * 2 - mm(6))).join('');
  return desenharPlanificacao(dado, x0, y0, cores, ESCADA) + nome + ajuda;
}

/** A altura de um dado na folha, sem as abas de fora, mais o vão até o próximo. */
export const passoDoDado = (): number => mm(LADO_DO_DADO_MM * 2 + VAO_MM);

/** As folhas de dados: três por folha, um embaixo do outro. */
export function folhasDeDados(grupo: string, cores: boolean, escolhidosAMao: string[] = [], meu?: { nome: string; palavras: string }): Folha[] {
  const grande = ampliada();
  const porFolha = grande ? 1 : DADOS_POR_FOLHA;
  const dados = grupo === MEU_DADO ? dadosDasPalavras(meu?.nome ?? '', meu?.palavras ?? '', porFolha).dados : dadosDoGrupo(grupo, escolhidosAMao, porFolha);
  const frase = grupo === MONTAR_FRASE || grupo === ESCOLHER_DADOS || JOGOS_DE_DADOS.some((j) => j.id === grupo);
  const titulo = grupo === MEU_DADO ? 'Meu dado' : frase ? 'Dados de montar frase' : 'Dados de pictogramas';
  const como = frase
    ? 'Jogue um dado de QUEM, um de O QUE FAZ e um de O QUÊ que combine com ele, e leia o que caiu em cima. Recorte na linha cheia, dobre no tracejado e cole as abas por dentro.'
    : 'Jogue o dado e diga o que caiu em cima. Recorte na linha cheia, dobre no tracejado e cole as abas por dentro.';
  if (grande) {
    const jogar = frase
      ? ['Jogue com um dado', 'de QUEM, um de', 'O QUE FAZ e um', 'de O QUÊ.', 'Leia o que caiu', 'em cima.']
      : ['Jogue o dado e', 'diga o que caiu', 'em cima.'];
    return dados.map((d, i) => ({
      titulo: `Dado grande ${d.nome}${dados.length > 1 ? ` (${i + 1} de ${dados.length})` : ''}`,
      svg: folhaNua(`Dado grande ${d.nome}`, dadoGrande(d, cores, jogar)),
    }));
  }
  const s = mm(LADO_DO_DADO_MM);
  const x0 = (800 - 5 * s) / 2;
  const y0 = 100 + mm(ABA_MM);
  const folhas: Folha[] = [];
  for (let i = 0; i < dados.length; i += DADOS_POR_FOLHA) {
    const da = dados.slice(i, i + DADOS_POR_FOLHA);
    let corpo = cabecalho(titulo, como);
    da.forEach((d, k) => (corpo += dadoPlanificado(d, x0, y0 + k * passoDoDado(), cores)));
    const total = Math.ceil(dados.length / DADOS_POR_FOLHA);
    folhas.push({ titulo: total > 1 ? `${titulo} ${i / DADOS_POR_FOLHA + 1} de ${total}` : titulo, svg: folhaNua(titulo, corpo) });
  }
  return folhas;
}
