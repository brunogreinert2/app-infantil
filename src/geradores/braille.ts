// BRAILLE COMO MOLDE (pedido do Bruno, 2026-12-02): nas fichas que têm algo
// escrito, a mesma palavra também em braille. Pontinho preto sem relevo não se
// lê com o dedo — é um MOLDE: mostra a quem enxerga como fazer (colar
// bolinhas, furar com a punção, passar cola relevo) e deixa o braille à vista
// de quem brinca junto. Brincadeira inclusiva.
//
// A grafia é a da língua portuguesa (Grafia Braille para a Língua Portuguesa,
// MEC 2018), grau 1 (letra por letra, sem abreviaturas):
//   - letras a–z, ç e as acentuadas do português (á à â ã é ê í ó ô õ ú ü);
//   - sinal de maiúscula (46) antes da letra; palavra TODA em maiúsculas leva
//     o sinal duplo (46 46) no começo;
//   - sinal de número (3456) antes do número; os algarismos são as letras a–j;
//   - pontuação comum (, . ; : ? ! - aspas parênteses).
// O que a tabela não conhece (emoji, símbolo raro) fica de fora, e a letra
// acentuada que o português não usa vira a letra sem acento.
//
// O tamanho é o de verdade (normas da cela braille): 2,5 mm entre os pontos da
// cela, 6 mm de uma cela à outra, ponto de 1,5 mm. Só encolhe se não couber.

import { TINTA, mm, n } from './comum';

/** Uma cela: os pontos 1 a 6 em bits (ponto 1 = bit 0). */
export type Cela = number;

/** Cela com a origem dela, para os quadros de consulta. `null` = espaço. */
export interface CelaComOrigem {
  pontos: Cela;
  /** o que ela representa: "a", "maiúscula", "número", "," */
  de: string;
}

/** "1245" → bits. */
export const pontos = (s: string): Cela => [...s].reduce((b, d) => b | (1 << (Number(d) - 1)), 0);

/** Bits → "1245" (para o quadro de consulta e para os testes). */
export const numerosDosPontos = (c: Cela): string =>
  [1, 2, 3, 4, 5, 6].filter((d) => c & (1 << (d - 1))).join('');

const LETRAS: Record<string, string> = {
  a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245',
  k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345',
  u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356',
  // as do português (Grafia Braille para a Língua Portuguesa)
  á: '12356', à: '1246', â: '16', ã: '345',
  é: '123456', ê: '126', è: '2346',
  í: '34',
  ó: '346', ô: '1456', õ: '246',
  ú: '23456', ü: '1256',
  ç: '12346',
};

const PONTUACAO: Record<string, string> = {
  ',': '2', '.': '3', ';': '23', ':': '25', '?': '26', '!': '235', '-': '36', '–': '36', '—': '36',
  "'": '3', '’': '3', '"': '236', '“': '236', '”': '236', '(': '126', ')': '345',
};

export const SINAL_MAIUSCULA = pontos('46');
export const SINAL_NUMERO = pontos('3456');
/** Antes de letra de a a j logo depois de um número (senão ela seria lida como algarismo). */
export const SINAL_LETRA = pontos('56');

const ALGARISMO_LETRA = 'jabcdefghi'; // 0 = j, 1 = a … 9 = i

const ehLetra = (c: string) => /\p{L}/u.test(c);
const ehMaiuscula = (c: string) => c !== c.toLocaleLowerCase('pt-BR') && c === c.toLocaleUpperCase('pt-BR');

/** A cela de uma letra minúscula (ou a da letra sem acento, se o português não usa aquele). */
function celaDaLetra(minuscula: string): Cela | undefined {
  const direto = LETRAS[minuscula];
  if (direto) return pontos(direto);
  const base = minuscula.normalize('NFD').replace(/[̀-ͯ]/gu, '');
  return LETRAS[base] ? pontos(LETRAS[base]) : undefined;
}

/**
 * O texto em celas braille, grau 1. Cada palavra é tratada inteira (para o
 * sinal de maiúscula duplo); espaço vira `null`.
 */
export function emBraille(texto: string): Array<CelaComOrigem | null> {
  const saida: Array<CelaComOrigem | null> = [];
  const s = [...texto.normalize('NFC').replace(/\s+/g, ' ').trim()];
  let i = 0;
  let depoisDeNumero = false;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') {
      saida.push(null);
      depoisDeNumero = false;
      i++;
      continue;
    }
    if (/\d/.test(c)) {
      // um número inteiro: 1.250,5 leva um sinal só
      saida.push({ pontos: SINAL_NUMERO, de: 'número' });
      while (i < s.length) {
        const d = s[i];
        if (/\d/.test(d)) {
          saida.push({ pontos: celaDaLetra(ALGARISMO_LETRA[Number(d)])!, de: d });
          i++;
        } else if ((d === ',' || d === '.') && /\d/.test(s[i + 1] ?? '')) {
          saida.push({ pontos: pontos(d === ',' ? '2' : '3'), de: d });
          i++;
        } else break;
      }
      depoisDeNumero = true;
      continue;
    }
    if (ehLetra(c)) {
      // a palavra inteira (as letras seguidas)
      let fim = i;
      while (fim < s.length && ehLetra(s[fim])) fim++;
      const palavra = s.slice(i, fim);
      const toda = palavra.length > 1 && palavra.every(ehMaiuscula);
      if (toda) {
        saida.push({ pontos: SINAL_MAIUSCULA, de: 'maiúscula' }, { pontos: SINAL_MAIUSCULA, de: 'maiúscula' });
      }
      palavra.forEach((l, k) => {
        const minuscula = l.toLocaleLowerCase('pt-BR');
        const cela = celaDaLetra(minuscula);
        if (cela === undefined) return;
        if (!toda && ehMaiuscula(l)) saida.push({ pontos: SINAL_MAIUSCULA, de: 'maiúscula' });
        // "2a": sem o sinal de letra, o a seria lido como mais um algarismo (1)
        if (k === 0 && depoisDeNumero && !toda && 'abcdefghij'.includes(minuscula)) saida.push({ pontos: SINAL_LETRA, de: 'letra' });
        saida.push({ pontos: cela, de: minuscula });
      });
      depoisDeNumero = false;
      i = fim;
      continue;
    }
    const p = PONTUACAO[c];
    if (p) saida.push({ pontos: pontos(p), de: c });
    depoisDeNumero = false;
    i++;
  }
  return saida;
}

/** Só as celas (para testes e para medir). */
export const celas = (texto: string): Array<Cela | null> => emBraille(texto).map((c) => (c ? c.pontos : null));

/** O texto em caracteres braille do Unicode (⠉⠁⠎⠁), para o leitor de tela e os testes. */
export const unicodeBraille = (texto: string): string =>
  celas(texto)
    .map((c) => String.fromCodePoint(0x2800 + (c ?? 0)))
    .join('');

// ---------------------------------------------------------------------------
// Desenho
// ---------------------------------------------------------------------------

/** Medidas da cela braille, em mm (as de verdade). */
export const MEDIDAS = {
  /** de um ponto ao outro, dentro da cela */
  ponto: 2.5,
  /** de uma cela à seguinte (início a início) */
  cela: 6,
  /** diâmetro do ponto */
  diametro: 1.5,
  /** de uma linha de braille à outra */
  linha: 10,
} as const;

export interface DesenhoBraille {
  svg: string;
  /** em unidades da folha */
  largura: number;
  altura: number;
  /** 1 = tamanho real; menos que 1, encolheu para caber */
  escala: number;
}

export interface OpcoesDesenho {
  /** multiplica o tamanho real (2 = molde ampliado); padrão 1 */
  escala?: number;
  ancora?: 'start' | 'middle' | 'end';
  /** largura máxima, em unidades da folha: encolhe se passar */
  max?: number;
  /** altura máxima, em unidades da folha: encolhe se passar */
  maxAltura?: number;
  /**
   * Marca os lugares vazios da cela com um pontinho miúdo — o jeito dos
   * quadros de braille: quem enxerga vê onde fica cada ponto. Padrão: sim.
   */
  vazios?: boolean;
  /** unidades por mm (a folha A4 tem 800/190; o HTML da prancha usa 1) */
  unidadesPorMm?: number;
}

/** Largura de um texto em braille, em mm, no tamanho real. */
export function larguraEmMm(lista: Array<Cela | null>): number {
  if (!lista.length) return 0;
  return (lista.length - 1) * MEDIDAS.cela + MEDIDAS.ponto + MEDIDAS.diametro;
}

/** Altura de uma linha de braille, em mm, no tamanho real (do topo do ponto 1 ao pé do ponto 3). */
export const ALTURA_EM_MM = MEDIDAS.ponto * 2 + MEDIDAS.diametro;

/**
 * As celas desenhadas com `y` no topo da cela. Pontos cheios na tinta; os
 * lugares vazios, com um pontinho miúdo (`vazios`).
 */
export function desenharCelas(lista: Array<Cela | null>, x: number, y: number, op: OpcoesDesenho = {}): DesenhoBraille {
  const u = op.unidadesPorMm ?? mm(1);
  let escala = op.escala ?? 1;
  const larguraReal = larguraEmMm(lista) * u;
  if (op.max && larguraReal * escala > op.max) escala = op.max / larguraReal;
  if (op.maxAltura && ALTURA_EM_MM * u * escala > op.maxAltura) escala = op.maxAltura / (ALTURA_EM_MM * u);
  const k = u * escala;
  const largura = larguraReal * escala;
  const altura = ALTURA_EM_MM * k;
  if (!lista.length) return { svg: '', largura: 0, altura: 0, escala };
  const ancora = op.ancora ?? 'start';
  const x0 = x - (ancora === 'middle' ? largura / 2 : ancora === 'end' ? largura : 0);
  const r = (MEDIDAS.diametro / 2) * k;
  const rVazio = Math.max(0.6, r * 0.28);
  const vazios = op.vazios ?? true;
  let cheios = '';
  let miudos = '';
  lista.forEach((cela, i) => {
    if (cela === null) return;
    for (let d = 0; d < 6; d++) {
      const cx = x0 + r + i * MEDIDAS.cela * k + (d < 3 ? 0 : MEDIDAS.ponto * k);
      const cy = y + r + (d % 3) * MEDIDAS.ponto * k;
      const ponto = `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
      if (cela & (1 << d)) cheios += ponto;
      else if (vazios) miudos += `M${n(cx - rVazio)} ${n(cy)}a${n(rVazio)} ${n(rVazio)} 0 1 0 ${n(rVazio * 2)} 0a${n(rVazio)} ${n(rVazio)} 0 1 0 ${n(-rVazio * 2)} 0Z`;
    }
  });
  const svg =
    `<g data-braille="1" aria-hidden="true">` +
    (miudos ? `<path d="${miudos}" fill="${TINTA}" stroke="none"/>` : '') +
    (cheios ? `<path d="${cheios}" fill="${TINTA}" stroke="none"/>` : '') +
    `</g>`;
  return { svg, largura, altura, escala };
}

/** O texto em braille, desenhado (atalho de `emBraille` + `desenharCelas`). */
export function desenharBraille(texto: string, x: number, y: number, op: OpcoesDesenho = {}): DesenhoBraille {
  return desenharCelas(celas(texto), x, y, op);
}

/**
 * Um <svg> solto, em mm, para pôr dentro de HTML (a prancha impressa).
 * `max` em mm; a largura e a altura do <svg> também saem em mm.
 */
export function svgBrailleSolto(texto: string, op: { max?: number; fator?: number } = {}): string {
  const lista = celas(texto);
  if (!lista.some((c) => c !== null)) return '';
  const d = desenharCelas(lista, 0, 0, { unidadesPorMm: 1, max: op.max });
  const f = op.fator ?? 1;
  return (
    `<svg class="braille" viewBox="0 0 ${n(d.largura)} ${n(d.altura)}" width="${n(d.largura * f)}mm" height="${n(d.altura * f)}mm" ` +
    `role="img" aria-label="${unicodeBraille(texto)}">${d.svg.replace(' aria-hidden="true"', '')}</svg>`
  );
}

/**
 * O texto de uma PEÇA (carta, cartão, casa da prancha) como vai em braille.
 * As peças escrevem tudo em maiúsculas para enxergar melhor, como nas placas;
 * em braille isso poria o sinal de maiúscula duplo (⠨⠨) no começo de toda
 * carta — duas celas iguais em todas, que só atrapalham quem está aprendendo.
 * Então palavra TODA em maiúsculas vai em minúsculas; quem escreveu com
 * maiúscula só no começo (Theo, Davi) fica como escreveu.
 */
export function textoDaPeca(s: string): string {
  return s === s.toLocaleUpperCase('pt-BR') ? s.toLocaleLowerCase('pt-BR') : s;
}

// ---------------------------------------------------------------------------
// O liga/desliga das folhas (como a folha ampliada): quem desenha uma palavra
// numa peça pergunta `braille()` e, se sim, põe o braille embaixo.
// ---------------------------------------------------------------------------
let brailleLigado = false;

export function comBraille<T>(ligado: boolean | undefined, fazer: () => T): T {
  const antes = brailleLigado;
  brailleLigado = Boolean(ligado);
  try {
    return fazer();
  } finally {
    brailleLigado = antes;
  }
}

/** A folha que está sendo feita leva braille? */
export const braille = (): boolean => brailleLigado;
