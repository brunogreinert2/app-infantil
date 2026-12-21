// Jogos de mesa para imprimir e recortar: memória, dominó e bingo.
//
// As peças saem de uma lista de palavras. Palavra que tem desenho na
// biblioteca da prancha (src/caa/pictogramas.ts) ganha o desenho; as outras
// ficam só com a palavra — então o mesmo jogo serve para figuras, para
// palavras do Ler o Mundo, para nomes da turma.
//
// Sem sorte no que o app faz: a mesma lista dá as mesmas folhas. O sorteio do
// bingo é de papel (as fichas de chamar vão para um saquinho).

import { NOMES_DOS_PICTOGRAMAS, PICTOGRAMAS } from '../caa/pictogramas';
import { DESENHOS_DO_MENU } from '../caa/pictogramasDoMenu';
import { TINTA, ampliada, escrever, folhaNua, mm, n, semear, soLetras, sorteador, textoSeguro, casa as casaPintavel, pintando, marcarPictograma } from './comum';
import { braille, desenharBraille, textoDaPeca } from './braille';

export interface Peca {
  /** em maiúsculas, como nas placas e na prancha */
  texto: string;
  /** chave de um desenho de PICTOGRAMAS, se houver */
  figura?: string;
}

const CHAVE_POR_NOME = new Map<string, string>();
for (const chave of Object.keys(PICTOGRAMAS)) {
  CHAVE_POR_NOME.set(soLetras(chave), chave);
  const nome = NOMES_DOS_PICTOGRAMAS[chave];
  if (nome) CHAVE_POR_NOME.set(soLetras(nome), chave);
}

/**
 * O APP SE CONHECE (pedido do Bruno, 2026-12-08): escrita numa peça (o meu
 * dado, a memória, as cartas), a palavra HISTORINHAS sai com o arco-íris, o
 * desenho do app no menu. Os desenhos do menu ficam fora de PICTOGRAMAS (não
 * são palavra de prancha); este é o único que as peças conhecem.
 */
const DESENHOS_DA_PECA: Record<string, string> = {
  ...PICTOGRAMAS,
  'arco-iris': DESENHOS_DO_MENU['arco-iris'],
  // o Φ da marca do Pedra Angular (o irmão), no cartão do QR code: a LETRA,
  // com serifa (Cardo Bold, scripts/fontes/cardo-bold.ttf), não o desenho do
  // alfabeto grego — pedido do Bruno, 2026-12-08. Contorno cheio.
  'phi-pedra-angular': '<path fill="currentColor" stroke="none" d="M58.5 81.3Q58.5 83.3 59.1 84.7Q59.7 86 60.9 86.9Q62.1 87.7 63.8 88.1Q65.5 88.4 67.5 88.4Q68 88.4 68 88.9V91.5Q68 91.7 68 91.9Q67.9 92 67.5 92H32.5Q32.2 92 32.1 91.8Q32 91.6 32 91.5V88.9Q32 88.8 32.1 88.6Q32.2 88.4 32.5 88.4Q34.5 88.4 36.2 88.2Q37.9 87.9 39.1 87Q40.3 86.1 41 84.4Q41.6 82.8 41.6 79.9V76.5Q35.1 76 29.8 74Q24.5 72 20.7 68.6Q17 65.1 14.9 60Q12.8 55 12.8 48.3Q12.8 41.8 14.9 36.8Q17 31.8 20.9 28.3Q24.7 24.8 30 22.8Q35.3 20.7 41.6 20.2V18.1Q41.6 16.1 41 14.8Q40.4 13.5 39.2 12.8Q38.1 12.1 36.4 11.8Q34.7 11.6 32.6 11.6Q32.1 11.6 32.1 11.1V8.5Q32.1 8 32.6 8H67.7Q68 8 68.1 8.2Q68.1 8.4 68.1 8.5V11.1Q68.1 11.2 68.1 11.4Q68 11.6 67.7 11.6Q65.6 11.6 63.9 11.8Q62.2 11.9 61 12.7Q59.8 13.5 59.1 15.1Q58.5 16.6 58.5 19.5V20.2Q65 20.7 70.3 22.8Q75.6 24.8 79.3 28.3Q83.1 31.9 85.1 36.9Q87.2 41.9 87.2 48.3Q87.2 54.8 85.1 59.8Q83.1 64.8 79.3 68.3Q75.6 71.9 70.3 73.9Q65 76 58.5 76.5ZM73.9 48.3Q73.9 43.7 72.5 39.8Q71 35.9 68.8 33Q66.5 30.2 63.8 28.5Q61.1 26.9 58.5 26.9V69.8Q61.1 69.8 63.8 68.2Q66.5 66.6 68.8 63.7Q71 60.8 72.5 56.9Q73.9 53 73.9 48.3ZM26.1 48.3Q26.1 53 27.5 56.9Q29 60.8 31.3 63.7Q33.6 66.6 36.3 68.2Q39.1 69.8 41.6 69.8V26.9Q39.1 26.9 36.3 28.5Q33.6 30.2 31.3 33Q29 35.9 27.5 39.8Q26.1 43.7 26.1 48.3Z"/>',
};
CHAVE_POR_NOME.set(soLetras('historinhas'), 'arco-iris');

/** Os nomes que têm desenho, para a tela mostrar a quem ensina. */
export const NOMES_COM_DESENHO: string[] = Object.keys(PICTOGRAMAS).map((c) => NOMES_DOS_PICTOGRAMAS[c] ?? c);

/** Uma peça por linha (vírgula e ponto e vírgula também separam); repetidas saem. */
export function lerPecas(texto: string): Peca[] {
  const vistas = new Set<string>();
  const pecas: Peca[] = [];
  for (const bruta of texto.split(/[\n,;]+/)) {
    const limpo = textoSeguro(bruta).toLocaleUpperCase('pt-BR');
    const chave = soLetras(limpo);
    if (!limpo || vistas.has(chave || limpo)) continue;
    vistas.add(chave || limpo);
    pecas.push({ texto: limpo, figura: CHAVE_POR_NOME.get(chave) });
  }
  return pecas;
}

export type Face = 'ambos' | 'figura' | 'palavra';

/**
 * O conteúdo de uma peça, centrado na caixa (sem a borda). `brailleEmCima`:
 * a faixa do braille no alto, não no pé (o verso das cartas, para os pontos
 * de um lado não caírem atrás dos do outro).
 */
export function face(p: Peca, x: number, y: number, w: number, hInteira: number, mostrar: Face = 'ambos', brailleEmCima = false): string {
  const temFigura = Boolean(p.figura && DESENHOS_DA_PECA[p.figura]) && mostrar !== 'palavra';
  const temPalavra = mostrar !== 'figura' || !temFigura;
  const folga = Math.min(w, hInteira) * 0.08;
  let s = '';
  // BRAILLE (2026-12-02): a palavra também em braille, numa faixa no pé da
  // peça — no tamanho de verdade quando cabe (molde para colar ou furar)
  let h = hInteira;
  if (braille() && temPalavra && p.texto.trim()) {
    const faixa = Math.min(hInteira * 0.24, mm(9.5));
    h = hInteira - faixa;
    const b = desenharBraille(textoDaPeca(p.texto), 0, 0, { max: w - folga * 2, maxAltura: faixa * 0.8 });
    const yb = brailleEmCima ? y + (faixa - b.altura) / 2 + folga * 0.3 : y + h + (faixa - b.altura) / 2 - folga * 0.3;
    if (brailleEmCima) y += faixa;
    s += desenharBraille(textoDaPeca(p.texto), x + w / 2, yb, {
      ancora: 'middle',
      max: w - folga * 2,
      maxAltura: faixa * 0.8,
    }).svg;
  }
  const alturaPalavra = temPalavra ? (temFigura ? h * 0.24 : h) : 0;
  if (temFigura) {
    const lado = Math.min(w - folga * 2, h - alturaPalavra - folga * 1.5);
    const fx = x + (w - lado) / 2;
    const fy = y + folga + (h - alturaPalavra - folga * 1.5 - lado) / 2;
    const grupo = `<g transform="translate(${n(fx)} ${n(fy)}) scale(${n(lado / 100)})" color="${TINTA}" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${marcarPictograma(p.figura!, DESENHOS_DA_PECA[p.figura!])}</g>`;
    // na tela de pintura o desenho vai marcado: as formas fechadas dele (o
    // rosto, a boca, a lataria do ônibus) viram partes pintáveis, separadas
    // do fundo da carta. Na folha impressa, nada muda.
    s += pintando() ? `<!--desenho-->${grupo}<!--/desenho-->` : grupo;
  }
  if (temPalavra) {
    const tam = temFigura ? alturaPalavra * 0.62 : Math.min(h * 0.3, w * 0.24);
    const base = temFigura ? y + h - alturaPalavra * 0.36 : y + h / 2 + tam * 0.36;
    s += escrever(p.texto, x + w / 2, base, tam, 'middle', w - folga * 2);
  }
  return s;
}

/** Linhas de recorte de uma grade de peças coladas umas nas outras. */
export function recorte(x0: number, y0: number, w: number, h: number, colunas: number, linhas: number): string {
  // cada peça de recortar é uma casa para pintar (cartas, pedras, fichas, cartões)
  let casas = '';
  for (let l = 0; l < linhas; l++) for (let c = 0; c < colunas; c++) casas += casaPintavel(x0 + c * w, y0 + l * h, w, h);
  return casas + linhasDeRecorte(x0, y0, w, h, colunas, linhas);
}

/** Só as guias, para peças que já têm suas próprias regiões de pintura. */
export function linhasDeRecorte(x0: number, y0: number, w: number, h: number, colunas: number, linhas: number): string {
  let d = '';
  for (let c = 0; c <= colunas; c++) d += `M${n(x0 + c * w)} ${n(y0)}V${n(y0 + linhas * h)}`;
  for (let l = 0; l <= linhas; l++) d += `M${n(x0)} ${n(y0 + l * h)}H${n(x0 + colunas * w)}`;
  return `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="9 7"/>`;
}

export const cabecalho = (titulo: string, como: string): string =>
  escrever(titulo, 48, 56, 26) + escrever(como, 48, 86, 16, 'start', 704);

export interface Folha {
  titulo: string;
  svg: string;
}

export function paginar<T>(itens: T[], porFolha: number): T[][] {
  const paginas: T[][] = [];
  for (let i = 0; i < itens.length; i += porFolha) paginas.push(itens.slice(i, i + porFolha));
  return paginas;
}

// ---------------------------------------------------------------------------
// Memória
// ---------------------------------------------------------------------------

export interface OpcoesMemoria {
  /**
   * 'igual': as duas cartas do par são iguais (figura e palavra).
   * 'leitura': uma carta tem a figura, a outra só a palavra — achar o par é ler.
   * 'braille': uma carta tem a figura e a palavra, a outra só o braille, grande
   * (2026-12-02: brincadeira inclusiva — quem enxerga aprende o braille jogando).
   */
  par?: 'igual' | 'leitura' | 'braille';
  /** junta uma folha de verso (para imprimir atrás e a carta não ficar transparente) */
  verso?: boolean;
}

/** A carta que é só braille: o maior que couber, até 2,5× o tamanho real. */
export function faceBraille(p: Peca, x: number, y: number, w: number, h: number): string {
  const folga = Math.min(w, h) * 0.12;
  const texto = textoDaPeca(p.texto);
  const medida = desenharBraille(texto, 0, 0, { escala: 2.5, max: w - folga * 2, maxAltura: h * 0.4 });
  return desenharBraille(texto, x + w / 2, y + (h - medida.altura) / 2, { escala: 2.5, ancora: 'middle', max: w - folga * 2, maxAltura: h * 0.4 }).svg;
}

// MODO OTIMIZADO (pedido do Bruno, 2026-12-04: «inclusão ecológica»): as
// cartas de 47 mm, 4 × 5 numa folha — 20 em vez de 12, quase sem sobra de
// papel. Na folha ampliada não muda nada: lá o tamanho grande é o propósito.
let economiaLigada = false;

export function comEconomia<T>(ligado: boolean | undefined, fazer: () => T): T {
  const antes = economiaLigada;
  economiaLigada = Boolean(ligado);
  try {
    return fazer();
  } finally {
    economiaLigada = antes;
  }
}

/** A folha que está sendo feita economiza papel (e não é ampliada)? */
export const economia = (): boolean => economiaLigada && !ampliada();

/** O lado da carta de recortar, em mm: 55, 78 na ampliada, 47 no modo otimizado. */
export const ladoDaCartaMm = (): number => (ampliada() ? 78 : economia() ? 47 : 55);

/**
 * A grade das cartas de recortar: 3 × 4 de 55 mm; na folha ampliada
 * (2026-12-02, baixa visão), 2 × 3 de 78 mm — figura e letra bem maiores;
 * no modo otimizado, 4 × 5 de 47 mm.
 */
export function gradeDeCartas(): { lado: number; colunas: number; porFolha: number; x0: number; y0: number } {
  if (economia()) {
    const lado = mm(47);
    return { lado, colunas: 4, porFolha: 20, x0: (800 - lado * 4) / 2, y0: 112 };
  }
  const grande = ampliada();
  const lado = grande ? mm(78) : 232;
  const colunas = grande ? 2 : 3;
  return { lado, colunas, porFolha: grande ? 6 : 12, x0: (800 - lado * colunas) / 2, y0: 112 };
}

/** O verso das cartas: um desenho só, igual em todas, alinhado com a frente. */
export function versoDasCartas(): string {
  const { lado, colunas, porFolha, x0, y0 } = gradeDeCartas();
  let corpo = cabecalho('Verso das cartas', 'Imprima esta folha atrás de cada folha de cartas.');
  for (let k = 0; k < porFolha; k++) {
    const x = x0 + (k % colunas) * lado;
    const y = y0 + Math.floor(k / colunas) * lado;
    let d = '';
    for (let t = 30; t < lado * 2 - 30; t += 22) {
      const a = Math.max(18, t - lado + 18);
      const b = Math.min(t - 18, lado - 18);
      if (b > a) d += `M${n(x + a)} ${n(y + t - a)}L${n(x + b)} ${n(y + t - b)}`;
    }
    corpo += `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>`;
    corpo += `<rect x="${n(x + 14)}" y="${n(y + 14)}" width="${n(lado - 28)}" height="${n(lado - 28)}" rx="16" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
  }
  return folhaNua('Verso das cartas', corpo);
}

/** 12 cartas por folha (6 pares), de 55 mm (6 de 78 mm na ampliada; 20 de 47 mm no modo otimizado). No máximo 24 pares. */
export function svgMemoriaA4(pecas: Peca[], op: OpcoesMemoria = {}): Folha[] {
  const leitura = op.par === 'leitura';
  const comBraille = op.par === 'braille';
  const cartas: Array<{ p: Peca; mostrar: Face | 'braille' }> = [];
  for (const p of pecas.slice(0, 24)) {
    const comFigura = Boolean(p.figura);
    cartas.push({ p, mostrar: leitura && comFigura ? 'figura' : 'ambos' });
    cartas.push({ p, mostrar: comBraille ? 'braille' : leitura ? 'palavra' : 'ambos' });
  }
  const { lado, colunas, porFolha, x0, y0 } = gradeDeCartas();
  const paginas = paginar(cartas, porFolha);
  const como = comBraille
    ? 'Recorte no tracejado. O par é a figura com a sua palavra em braille.'
    : leitura
      ? 'Recorte no tracejado. O par é a figura com a sua palavra.'
      : 'Recorte no tracejado. O par são duas cartas iguais.';
  const folhas = paginas.map((pagina, i): Folha => {
    let corpo = cabecalho('Jogo da memória', como);
    pagina.forEach((c, k) => {
      const x = x0 + (k % colunas) * lado;
      const y = y0 + Math.floor(k / colunas) * lado;
      corpo += c.mostrar === 'braille' ? faceBraille(c.p, x, y, lado, lado) : face(c.p, x, y, lado, lado, c.mostrar);
    });
    corpo += recorte(x0, y0, lado, lado, colunas, Math.ceil(pagina.length / colunas));
    return { titulo: `Memória ${i + 1} de ${paginas.length}`, svg: folhaNua('Jogo da memória', corpo) };
  });
  if (op.verso && folhas.length) folhas.push({ titulo: 'Memória — verso', svg: versoDasCartas() });
  return folhas;
}

// ---------------------------------------------------------------------------
// Cartões para montar frases (2026-12-02): uma carta por palavra, com o
// desenho da prancha quando há, e a tira onde a frase se monta, da esquerda
// para a direita (ELE · QUERER · ÁGUA). O mesmo tamanho das cartas da memória.
// ---------------------------------------------------------------------------

/** A largura máxima de uma tira: três cartas de 55 mm e as folgas, com margem na folha. */
export const LARGURA_DA_TIRA = 724;

/**
 * AS TIRAS ENCHEM A FOLHA (pedido do Bruno, 2026-12-05: «economia de papel é
 * inclusão»): quantas tiras couberem da linha do cabeçalho até o pé da folha,
 * e a sobra repartida entre elas. Cada tira: o nome da casa em cima (quando
 * há), as casas e a seta da leitura embaixo, tudo dentro do tracejado.
 */
export function tirasDaFrase(casa: number, porTira: number, rotulo?: (c: number) => { texto: string; cor: string }): string {
  const largura = casa * porTira;
  const xt = (800 - largura) / 2;
  const topo = rotulo ? 40 : 14;
  const altura = topo + casa + 42;
  const inicio = 104;
  const fim = 1110;
  const folga = 10;
  const tiras = Math.max(1, Math.floor((fim - inicio + folga) / (altura + folga)));
  const passo = tiras > 1 ? altura + Math.min(40, (fim - inicio - tiras * altura) / (tiras - 1)) : altura;
  let corpo = '';
  for (let t = 0; t < tiras; t++) {
    const y = inicio + t * passo + topo;
    for (let c = 0; c < porTira; c++) {
      const r = rotulo?.(c);
      const x = xt + c * casa + 3;
      corpo += `<rect x="${n(x)}" y="${n(y)}" width="${n(casa - 6)}" height="${n(casa)}" rx="14" fill="${r?.cor ?? 'none'}" stroke="${TINTA}" stroke-width="4"/>`;
      if (r) corpo += escrever(r.texto, x + (casa - 6) / 2, y - 12, 26, 'middle', casa - 16);
    }
    const ys = y + casa + 24;
    corpo += `<path d="M${n(xt + 20)} ${n(ys)}H${n(xt + largura - 30)}M${n(xt + largura - 52)} ${n(ys - 16)}L${n(xt + largura - 28)} ${n(ys)}L${n(xt + largura - 52)} ${n(ys + 16)}" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    corpo += `<path d="M${n(xt - 10)} ${n(y - topo)}H${n(xt + largura + 10)}V${n(ys + 18)}H${n(xt - 10)}Z" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="9 7"/>`;
  }
  return corpo;
}

export function svgCartoesDeFraseA4(pecas: Peca[]): Folha[] {
  const { lado, colunas, porFolha, x0, y0 } = gradeDeCartas();
  const lista = pecas.slice(0, 60);
  // folha cheia: a última folha se completa repetindo as do começo (EU, QUERER…
  // em dobro servem para montar duas frases ao mesmo tempo)
  const sobra = lista.length % porFolha;
  for (let i = 0; sobra && i < porFolha - sobra; i++) lista.push(lista[i % lista.length]);
  const paginas = paginar(lista, porFolha);
  const folhas = paginas.map((pagina, i): Folha => {
    let corpo = cabecalho('Cartões para montar frases', 'Recorte no tracejado. Ponha as cartas na tira, uma ao lado da outra, e leia a frase.');
    pagina.forEach((p, k) => {
      corpo += face(p, x0 + (k % colunas) * lado, y0 + Math.floor(k / colunas) * lado, lado, lado, 'ambos');
    });
    corpo += recorte(x0, y0, lado, lado, colunas, Math.ceil(pagina.length / colunas));
    return { titulo: `Cartões de frase ${i + 1} de ${paginas.length}`, svg: folhaNua('Cartões para montar frases', corpo) };
  });
  if (!folhas.length) return folhas;
  // a tira: casas um pouco maiores que a carta, com a seta da leitura embaixo
  const casa = lado + mm(2);
  const porTira = Math.max(2, Math.floor(LARGURA_DA_TIRA / casa));
  const corpo = cabecalho('Tira da frase', 'Recorte a tira (ou cole na mesa). As cartas entram da esquerda para a direita.') + tirasDaFrase(casa, porTira);
  folhas.push({ titulo: 'Tira da frase', svg: folhaNua('Tira da frase', corpo) });
  return folhas;
}

// ---------------------------------------------------------------------------
// Dominó
// ---------------------------------------------------------------------------

/**
 * Todas as combinações de duas figuras, inclusive a dobrada (CASA–CASA), como
 * no dominó de pontos: 7 figuras dão as 28 pedras clássicas; 6 dão 21; 5, 15.
 */
export function gerarDomino(pecas: Peca[]): Array<[Peca, Peca]> {
  const usadas = pecas.slice(0, 7);
  const pedras: Array<[Peca, Peca]> = [];
  for (let i = 0; i < usadas.length; i++) {
    for (let j = i; j < usadas.length; j++) pedras.push([usadas[i], usadas[j]]);
  }
  return pedras;
}

/** 14 pedras por folha, de 80 × 32 mm. */
export function svgDominoA4(pecas: Peca[]): Folha[] {
  const pedras = gerarDomino(pecas);
  const w = 340;
  const h = 134;
  const x0 = (800 - w * 2) / 2;
  const y0 = 112;
  const paginas = paginar(pedras, 14);
  return paginas.map((pagina, i): Folha => {
    let corpo = cabecalho('Dominó', 'Recorte no tracejado. Encoste as metades iguais.');
    pagina.forEach(([a, b], k) => {
      const x = x0 + (k % 2) * w;
      const y = y0 + Math.floor(k / 2) * h;
      corpo += face(a, x, y, w / 2, h) + face(b, x + w / 2, y, w / 2, h);
      corpo += `<path d="M${n(x + w / 2)} ${n(y + 10)}V${n(y + h - 10)}" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>`;
    });
    corpo += recorte(x0, y0, w, h, 2, Math.ceil(pagina.length / 2));
    return { titulo: `Dominó ${i + 1} de ${paginas.length}`, svg: folhaNua('Dominó', corpo) };
  });
}

// ---------------------------------------------------------------------------
// Bingo
// ---------------------------------------------------------------------------

export interface OpcoesBingo {
  /** quantas cartelas (1 a 40) */
  cartelas?: number;
  /** 3 = cartela de 9 casas; 4 = de 16 */
  lado?: 3 | 4;
  semente?: number;
}

/**
 * Cartelas todas diferentes entre si (nenhuma com o mesmo conjunto de casas).
 * Devolve menos cartelas do que o pedido se a lista não der para tantas.
 */
export function gerarBingo(pecas: Peca[], op: OpcoesBingo = {}): Peca[][] {
  const lado = op.lado ?? 3;
  const casas = lado * lado;
  if (pecas.length < casas) return [];
  const quantas = Math.min(40, Math.max(1, Math.round(op.cartelas ?? 6)));
  const rnd = sorteador(semear(pecas.map((p) => p.texto).join('|') + `|${lado}`) + (op.semente ?? 0));
  const vistas = new Set<string>();
  const cartelas: Peca[][] = [];
  for (let tentativa = 0; cartelas.length < quantas && tentativa < quantas * 60; tentativa++) {
    // embaralho de Fisher–Yates com a sequência da semente
    const ordem = pecas.map((_, i) => i);
    for (let i = ordem.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    }
    const escolhidas = ordem.slice(0, casas);
    const chave = [...escolhidas].sort((a, b) => a - b).join(',');
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    cartelas.push(escolhidas.map((i) => pecas[i]));
  }
  return cartelas;
}

/** Duas cartelas por folha, mais as fichas de chamar (para sortear de um saquinho). */
export function svgBingoA4(pecas: Peca[], op: OpcoesBingo = {}): Folha[] {
  const lado = op.lado ?? 3;
  const cartelas = gerarBingo(pecas, op);
  const tamanho = 432;
  const casa = tamanho / lado;
  const x0 = (800 - tamanho) / 2;
  const folhas = paginar(cartelas, 2).map((par, i): Folha => {
    let corpo = '';
    par.forEach((cartela, k) => {
      const y0 = 96 + k * 520;
      const numero = i * 2 + k + 1;
      corpo += escrever(`BINGO — cartela ${numero}`, x0, y0 - 16, 24);
      cartela.forEach((p, c) => {
        corpo += casaPintavel(x0 + (c % lado) * casa, y0 + Math.floor(c / lado) * casa, casa, casa);
        corpo += face(p, x0 + (c % lado) * casa, y0 + Math.floor(c / lado) * casa, casa, casa);
      });
      let d = '';
      for (let t = 1; t < lado; t++) d += `M${n(x0 + t * casa)} ${n(y0)}V${n(y0 + tamanho)}M${n(x0)} ${n(y0 + t * casa)}H${n(x0 + tamanho)}`;
      corpo += `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="2.4"/>`;
      corpo += `<rect x="${n(x0)}" y="${n(y0)}" width="${tamanho}" height="${tamanho}" rx="14" fill="none" stroke="${TINTA}" stroke-width="5"/>`;
    });
    if (par.length === 2) corpo += `<path d="M24 566H776" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="9 7"/>`;
    return { titulo: `Bingo — cartelas ${i * 2 + 1}${par.length === 2 ? ` e ${i * 2 + 2}` : ''}`, svg: folhaNua('Cartelas de bingo', corpo) };
  });
  if (!cartelas.length) return [];
  const w = 176;
  const h = 150;
  const xf = (800 - w * 4) / 2;
  paginar(pecas, 24).forEach((pagina, i, todas) => {
    let corpo = cabecalho('Fichas de chamar', 'Recorte, ponha num saquinho e tire uma de cada vez.');
    pagina.forEach((p, k) => {
      corpo += face(p, xf + (k % 4) * w, 112 + Math.floor(k / 4) * h, w, h);
    });
    corpo += recorte(xf, 112, w, h, 4, Math.ceil(pagina.length / 4));
    folhas.push({ titulo: `Bingo — fichas de chamar${todas.length > 1 ? ` ${i + 1}` : ''}`, svg: folhaNua('Fichas de chamar', corpo) });
  });
  return folhas;
}

// ---------------------------------------------------------------------------
// Tabuleiro de damas e xadrez, com as peças de recortar
// ---------------------------------------------------------------------------


const CASA_ESCURA = '#bdbdbd'; // cinza: gasta pouca tinta e a peça escura ainda aparece em cima

/**
 * Tabuleiro 8 × 8 com casas de 22 mm (o mesmo serve a damas e a xadrez).
 * A casa do canto inferior direito é clara, como manda a regra dos dois jogos.
 */
export function svgTabuleiroA4(op: { coordenadas?: boolean; titulo?: string } = {}): string {
  const casa = mm(22);
  const x0 = (800 - casa * 8) / 2;
  const y0 = 150;
  let corpo = escrever(op.titulo ?? 'Tabuleiro', 400, 84, 30, 'middle');
  for (let l = 0; l < 8; l++) {
    for (let c = 0; c < 8; c++) {
      // na tela de pintura, as 64 casas são pintáveis (a escura começa cinza)
      if (pintando()) corpo += casaPintavel(x0 + c * casa, y0 + l * casa, casa, casa, (l + c) % 2 === 1 ? CASA_ESCURA : 'none');
      else if ((l + c) % 2 === 1) {
        corpo += `<rect x="${n(x0 + c * casa)}" y="${n(y0 + l * casa)}" width="${n(casa)}" height="${n(casa)}" fill="${CASA_ESCURA}"/>`;
      }
    }
  }
  let d = '';
  for (let t = 0; t <= 8; t++) d += `M${n(x0 + t * casa)} ${n(y0)}V${n(y0 + casa * 8)}M${n(x0)} ${n(y0 + t * casa)}H${n(x0 + casa * 8)}`;
  corpo += `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="1.6"/>`;
  corpo += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(casa * 8)}" height="${n(casa * 8)}" fill="none" stroke="${TINTA}" stroke-width="5"/>`;
  if (op.coordenadas ?? true) {
    for (let t = 0; t < 8; t++) {
      corpo += escrever('abcdefgh'[t], x0 + casa * (t + 0.5), y0 + casa * 8 + 30, 22, 'middle');
      corpo += escrever(String(8 - t), x0 - 16, y0 + casa * (t + 0.5) + 8, 22, 'middle');
    }
  }
  return folhaNua('Tabuleiro de damas e xadrez', corpo);
}

/** Uma peça redonda de 19 mm: clara (só contorno) ou escura (cheia). */
function disco(cx: number, cy: number, escura: boolean, letra = '', coroa = false): string {
  const r = mm(9.5);
  let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${escura ? TINTA : '#ffffff'}" stroke="${TINTA}" stroke-width="3"/>`;
  const dentro = escura ? '#ffffff' : TINTA;
  if (coroa || !letra) {
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * (coroa ? 0.72 : 0.6))}" fill="none" stroke="${dentro}" stroke-width="${coroa ? 4 : 2}"/>`;
  }
  if (coroa) s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.44)}" fill="none" stroke="${dentro}" stroke-width="4"/>`;
  if (letra) {
    const t = escrever(letra, cx, cy + r * 0.42, r * 1.2, 'middle');
    s += escura ? t.replace(`fill="${TINTA}"`, 'fill="#ffffff"') : t;
  }
  return s;
}

function fileira(pecas: string[], y: number, desenhar: (cx: number, cy: number, i: number) => string): string {
  const passo = mm(22);
  const x0 = 400 - (passo * (pecas.length - 1)) / 2;
  return pecas.map((_, i) => desenhar(x0 + i * passo, y, i)).join('');
}

/** 12 pedras claras e 12 escuras, mais 4 damas de cada cor (dois aros). */
export function svgPecasDamasA4(): string {
  let corpo = cabecalho('Peças de damas', 'Recorte as rodelas. As de dois aros são as damas: troque quando a pedra chegar ao outro lado.');
  const seis = Array<string>(6).fill('');
  const quatro = Array<string>(4).fill('');
  const passo = mm(24);
  let y = 170;
  for (const escura of [false, true]) {
    corpo += escrever(escura ? 'Escuras' : 'Claras', 48, y - 56, 20);
    for (let l = 0; l < 2; l++) corpo += fileira(seis, y + l * passo, (cx, cy) => disco(cx, cy, escura));
    corpo += fileira(quatro, y + 2 * passo, (cx, cy) => disco(cx, cy, escura, '', true));
    y += passo * 3 + 90;
  }
  return folhaNua('Peças de damas', corpo);
}

const XADREZ: Array<{ letra: string; nome: string; quantas: number }> = [
  { letra: 'R', nome: 'Rei', quantas: 1 },
  { letra: 'D', nome: 'Dama', quantas: 1 },
  { letra: 'T', nome: 'Torre', quantas: 2 },
  { letra: 'B', nome: 'Bispo', quantas: 2 },
  { letra: 'C', nome: 'Cavalo', quantas: 2 },
  { letra: 'P', nome: 'Peão', quantas: 8 },
];

/**
 * As 32 peças de xadrez como rodelas com a letra da peça (R, D, T, B, C, P —
 * a notação brasileira), claras e escuras, e a legenda.
 */
export function svgPecasXadrezA4(): string {
  let corpo = cabecalho('Peças de xadrez', 'Recorte as rodelas. A letra diz qual é a peça.');
  const passo = mm(24);
  let y = 180;
  for (const escura of [false, true]) {
    corpo += escrever(escura ? 'Escuras' : 'Claras', 48, y - 60, 20);
    const grandes = XADREZ.filter((x) => x.letra !== 'P').flatMap((x) => Array<string>(x.quantas).fill(x.letra));
    corpo += fileira(grandes, y, (cx, cy, i) => disco(cx, cy, escura, grandes[i]));
    const peoes = Array<string>(8).fill('P');
    corpo += fileira(peoes, y + passo, (cx, cy) => disco(cx, cy, escura, 'P'));
    y += passo * 2 + 110;
  }
  corpo += escrever(XADREZ.map((x) => `${x.letra} = ${x.nome}`).join('   ·   ').replace(/\s+/g, ' '), 400, y - 30, 20, 'middle', 704);
  corpo += escrever('Na primeira fila: T C B D R B C T. Na frente, os oito peões. A dama começa na casa da sua cor.', 400, y + 4, 17, 'middle', 704);
  return folhaNua('Peças de xadrez', corpo);
}

// ---------------------------------------------------------------------------
// Memória na tela (2026-11-19)
// ---------------------------------------------------------------------------

export interface CartaDaMemoria {
  /** as duas cartas de um par têm o mesmo número */
  par: number;
  peca: Peca;
  mostrar: Face;
}

/**
 * As cartas da memória na tela, embaralhadas a partir da SEMENTE: a mesma
 * lista com a mesma semente dá sempre a mesma mesa (nada sorteado de verdade).
 * Na de leitura, uma carta do par tem a figura e a outra só a palavra.
 */
export function cartasDaMemoria(pecas: Peca[], leitura: boolean, semente = 0): CartaDaMemoria[] {
  const cartas: CartaDaMemoria[] = [];
  pecas.forEach((p, par) => {
    cartas.push({ par, peca: p, mostrar: leitura && p.figura ? 'figura' : 'ambos' });
    cartas.push({ par, peca: p, mostrar: leitura ? 'palavra' : 'ambos' });
  });
  const rnd = sorteador(semear(`memoria|${leitura}|` + pecas.map((p) => p.texto).join('|')) + semente);
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

/**
 * As figuras da memória da criança (tela Jogos): coisas do dia a dia que têm
 * desenho na prancha, com a palavra curta da carta. A lista N pega, em ordem,
 * as figuras a partir de (N − 1) × pares — nada sorteado.
 */
export const FIGURAS_DA_MEMORIA: Array<[chave: string, palavra: string]> = [
  ['casa', 'CASA'], ['escola', 'ESCOLA'], ['onibus', 'ÔNIBUS'], ['carro', 'CARRO'], ['rua', 'RUA'],
  ['agua', 'ÁGUA'], ['suco', 'SUCO'], ['fruta', 'FRUTA'], ['pao', 'PÃO'], ['leite', 'LEITE'],
  ['doce', 'DOCE'], ['lanche', 'LANCHE'], ['lapis', 'LÁPIS'], ['caderno', 'CADERNO'], ['livro', 'LIVRO'],
  ['mochila', 'MOCHILA'], ['computador', 'COMPUTADOR'], ['musica', 'MÚSICA'], ['sabonete', 'SABONETE'], ['toalha', 'TOALHA'],
  ['medico', 'MÉDICO'], ['professora', 'PROFESSORA'], ['feliz', 'FELIZ'], ['triste', 'TRISTE'], ['bravo', 'BRAVO'],
  ['medo', 'MEDO'], ['quarto', 'QUARTO'], ['frio', 'FRIO'], ['calor', 'CALOR'], ['comida', 'COMIDA'],
];

export function pecasDaMemoria(numero: number, pares: number): Peca[] {
  const lista = FIGURAS_DA_MEMORIA.filter(([k]) => PICTOGRAMAS[k]);
  const inicio = ((numero - 1) * pares) % lista.length;
  return Array.from({ length: pares }, (_, k) => {
    const [figura, texto] = lista[(inicio + k) % lista.length];
    return { texto, figura };
  });
}
