// FORMAS GEOMÉTRICAS NA PINTURA (pedido do Bruno, 2026-12-02): a criança põe
// um círculo, um quadrado, uma estrela... em cima de qualquer desenho, e a
// forma vira uma REGIÃO de verdade: o balde pinta dentro dela.
//
// Duas posições:
//  - ATRÁS do desenho (a padrão): a forma entra logo depois do fundo. Um
//    quadrado em volta do gato pinta só o EM TORNO do gato — o gato continua
//    por cima, com as cores dele. É o "fundo dentro da moldura".
//  - NA FRENTE: a forma cobre o que estiver embaixo, e o contorno do desenho
//    continua aparecendo por cima (a camada de linhas é a de cima de todas).
//
// Tudo aqui é texto para texto, como a folha pintada: a MESMA função põe as
// formas no desenho da tela, no papel e na miniatura da galeria. A arte-fonte
// não muda; as formas moram no estado da pintura (`formas`), por criança.

export type TipoDeForma =
  | 'circulo'
  | 'quadrado'
  | 'triangulo'
  | 'retangulo'
  | 'oval'
  | 'losango'
  | 'trapezio'
  | 'pentagono'
  | 'hexagono'
  | 'estrela'
  | 'coracao';

export interface Forma {
  /** id da região (`forma-N`): é por ele que a cor fica guardada */
  id: string;
  tipo: TipoDeForma;
  /** caixa da forma, em unidades do viewBox do desenho */
  x: number;
  y: number;
  w: number;
  h: number;
  /** na frente do desenho (cobre); ausente = atrás (pinta o em torno) */
  frente?: boolean;
  /**
   * Forma de trás: a região logo ACIMA da qual ela entra — a última que a
   * contém inteira quando foi posta (o fundo, a moldura de uma folha, outra
   * forma). Assim o quadrado posto dentro da moldura branca fica por cima
   * dela, e o gato que está dentro do quadrado continua por cima do quadrado.
   */
  depoisDe?: string;
}

type Ponto = [number, number];

/** Vértices de um polígono regular (ou estrela), com uma ponta para cima. */
function vertices(lados: number, raioDeDentro?: number): Ponto[] {
  const passos = raioDeDentro ? lados * 2 : lados;
  return Array.from({ length: passos }, (_, i): Ponto => {
    const r = raioDeDentro && i % 2 ? raioDeDentro : 1;
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / passos;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
}

function limites(pontos: Ponto[]): [number, number, number, number] {
  const xs = pontos.map((p) => p[0]);
  const ys = pontos.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
}

/** O polígono encaixado na caixa 0..1 × 0..1. */
function regular(lados: number, raioDeDentro?: number): Ponto[] {
  const pontos = vertices(lados, raioDeDentro);
  const [x0, x1, y0, y1] = limites(pontos);
  return pontos.map(([x, y]) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)]);
}

/** Altura sobre largura do polígono regular: ele não deforma ao crescer. */
function razaoDe(lados: number, raioDeDentro?: number): number {
  const [x0, x1, y0, y1] = limites(vertices(lados, raioDeDentro));
  return (y1 - y0) / (x1 - x0);
}

// a estrela de cinco pontas "certinha": o raio de dentro é o do pentagrama
const RAIO_DA_ESTRELA = 0.382;

interface Molde {
  nome: string;
  /** o que a criança aprende sobre ela: dito em voz alta e escrito no painel */
  sobre: string;
  /** altura ÷ largura fixa (quadrado, círculo…); ausente = livre ao arrastar */
  razao?: number;
  /** polígono na caixa 0..1; sem ele, a forma é curva (`curva`) */
  pontos?: Ponto[];
  curva?: (x: number, y: number, w: number, h: number) => string;
}

const elipse = (x: number, y: number, w: number, h: number): string => {
  const rx = w / 2;
  const ry = h / 2;
  const cy = y + ry;
  return `M${n(x)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(x + w)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(x)} ${n(cy)}Z`;
};

// coração em curvas, desenhado numa caixa 0..1 (não é polígono: é para brincar)
const coracao = (x: number, y: number, w: number, h: number): string => {
  const P = (px: number, py: number) => `${n(x + px * w)} ${n(y + py * h)}`;
  return (
    `M${P(0.5, 0.24)}C${P(0.42, 0.04)} ${P(0.1, -0.02)} ${P(0.03, 0.22)}` +
    `C${P(-0.04, 0.48)} ${P(0.22, 0.7)} ${P(0.5, 1)}` +
    `C${P(0.78, 0.7)} ${P(1.04, 0.48)} ${P(0.97, 0.22)}` +
    `C${P(0.9, -0.02)} ${P(0.58, 0.04)} ${P(0.5, 0.24)}Z`
  );
};

export const MOLDES: Record<TipoDeForma, Molde> = {
  circulo: { nome: 'Círculo', sobre: 'redondo, sem lados e sem cantos', razao: 1, curva: elipse },
  quadrado: {
    nome: 'Quadrado',
    sobre: '4 lados iguais e 4 cantos',
    razao: 1,
    pontos: [[0, 0], [1, 0], [1, 1], [0, 1]],
  },
  triangulo: {
    nome: 'Triângulo',
    sobre: '3 lados e 3 cantos',
    razao: razaoDe(3),
    pontos: regular(3),
  },
  retangulo: {
    nome: 'Retângulo',
    sobre: '4 lados, 2 compridos e 2 curtos, e 4 cantos',
    pontos: [[0, 0], [1, 0], [1, 1], [0, 1]],
  },
  oval: { nome: 'Oval', sobre: 'redondo e comprido, como um ovo deitado', curva: elipse },
  losango: {
    nome: 'Losango',
    sobre: '4 lados iguais, de pé na ponta, e 4 cantos',
    pontos: [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]],
  },
  trapezio: {
    nome: 'Trapézio',
    sobre: '4 lados: o de cima e o de baixo andam juntos, sem se encontrar',
    pontos: [[0.25, 0], [0.75, 0], [1, 1], [0, 1]],
  },
  pentagono: { nome: 'Pentágono', sobre: '5 lados e 5 cantos', razao: razaoDe(5), pontos: regular(5) },
  hexagono: { nome: 'Hexágono', sobre: '6 lados e 6 cantos, como o favo da abelha', razao: razaoDe(6), pontos: regular(6) },
  estrela: {
    nome: 'Estrela',
    sobre: '5 pontas e 10 lados',
    razao: razaoDe(5, RAIO_DA_ESTRELA),
    pontos: regular(5, RAIO_DA_ESTRELA),
  },
  coracao: { nome: 'Coração', sobre: 'feito de curvas: não é um polígono', razao: 0.92, curva: coracao },
};

/** A ordem do painel: as quatro primeiras são as da escola; o resto, para ir além. */
export const ORDEM_DAS_FORMAS: TipoDeForma[] = [
  'circulo', 'quadrado', 'triangulo', 'retangulo',
  'oval', 'losango', 'trapezio', 'pentagono', 'hexagono', 'estrela', 'coracao',
];

function n(v: number): string {
  return String(Number(v.toFixed(2)));
}

/** O caminho (`d`) de uma forma na caixa dada. */
export function caminhoDaForma(tipo: TipoDeForma, x: number, y: number, w: number, h: number): string {
  const molde = MOLDES[tipo];
  if (molde.curva) return molde.curva(x, y, w, h);
  return `M${molde.pontos!.map(([px, py]) => `${n(x + px * w)} ${n(y + py * h)}`).join('L')}Z`;
}

/**
 * A caixa de uma forma desenhada arrastando de (x0,y0) até (x1,y1). Formas de
 * proporção fixa (quadrado, círculo, estrela…) não deformam: crescem pela
 * maior das duas distâncias.
 */
export function caixaDoArrasto(
  tipo: TipoDeForma,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): { x: number; y: number; w: number; h: number } {
  const razao = MOLDES[tipo].razao;
  let w = Math.abs(x1 - x0);
  let h = Math.abs(y1 - y0);
  if (razao) {
    w = Math.max(w, h / razao);
    h = w * razao;
  }
  return { x: x1 < x0 ? x0 - w : x0, y: y1 < y0 ? y0 - h : y0, w, h };
}

/** Uma forma de tamanho bom, centrada no ponto (para quem toca sem arrastar). */
export function caixaNoPonto(
  tipo: TipoDeForma,
  cx: number,
  cy: number,
  largura: number,
  altura: number,
): { x: number; y: number; w: number; h: number } {
  const lado = Math.min(largura, altura) * 0.35;
  const razao = MOLDES[tipo].razao ?? (tipo === 'retangulo' || tipo === 'oval' ? 0.62 : 1);
  const w = razao > 1 ? lado / razao : lado;
  const h = w * razao;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

const TIPOS = new Set<string>(ORDEM_DAS_FORMAS);
const numero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** O que veio do armazenamento, só com o que é forma de verdade. */
export function formasValidas(valor: unknown): Forma[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<string>();
  const ok: Forma[] = [];
  for (const f of valor as Array<Partial<Forma>>) {
    if (!f || typeof f !== 'object') continue;
    if (typeof f.id !== 'string' || !/^forma-\d+$/.test(f.id) || vistos.has(f.id)) continue;
    if (typeof f.tipo !== 'string' || !TIPOS.has(f.tipo)) continue;
    if (![f.x, f.y, f.w, f.h].every(numero) || f.w! <= 0 || f.h! <= 0) continue;
    vistos.add(f.id);
    ok.push({
      id: f.id,
      tipo: f.tipo,
      x: f.x!,
      y: f.y!,
      w: f.w!,
      h: f.h!,
      ...(f.frente ? { frente: true } : {}),
      ...(!f.frente && typeof f.depoisDe === 'string' && /^[\w:.-]+$/.test(f.depoisDe) ? { depoisDe: f.depoisDe } : {}),
    });
  }
  return ok;
}

/** O próximo id livre: `forma-1`, `forma-2`… */
export function proximoIdDeForma(formas: Forma[]): string {
  const maior = formas.reduce((m, f) => Math.max(m, Number(f.id.slice(6)) || 0), 0);
  return `forma-${maior + 1}`;
}

function caixaDeVisao(svg: string): { largura: number; altura: number } {
  const vb = svg.match(/<svg\b[^>]*\bviewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/);
  const largura = vb ? Number(vb[1]) : 1000;
  const altura = vb ? Number(vb[2]) : 700;
  return { largura: largura > 0 ? largura : 1000, altura: altura > 0 ? altura : 700 };
}

/** A grossura do contorno, proporcional ao desenho (a mesma da camada de linhas). */
export function grossuraDaForma(largura: number, altura: number): number {
  return Math.max(2, Number(((Math.min(largura, altura) / 700) * 4).toFixed(2)));
}

/** A região de uma forma, pronta para entrar no SVG. Começa transparente. */
export function marcacaoDaForma(f: Forma, grossura: number): string {
  const molde = MOLDES[f.tipo];
  return (
    `<path id="${f.id}" class="colorir-alvo" data-forma="${f.frente ? 'frente' : 'atras'}" ` +
    `aria-label="${molde.nome}" fill="transparent" stroke="#1a1a1a" stroke-width="${grossura}" ` +
    `stroke-linejoin="round" d="${caminhoDaForma(f.tipo, f.x, f.y, f.w, f.h)}"/>`
  );
}

const TAG_DE_ABERTURA = /<([a-zA-Z][\w:-]*)\b[^<>]*>/g;

/** Onde termina o elemento que começa em `inicio` (self-closing ou com filhos). */
function fimDoElemento(svg: string, inicio: number): number {
  const abertura = svg.slice(inicio).match(/^<([a-zA-Z][\w:-]*)\b[^<>]*?(\/?)>/);
  if (!abertura) return -1;
  const fimDaAbertura = inicio + abertura[0].length;
  if (abertura[2] === '/') return fimDaAbertura;
  const tag = abertura[1];
  const rx = new RegExp(`<(/?)${tag}\\b[^<>]*?(/?)>`, 'g');
  rx.lastIndex = fimDaAbertura;
  let fundo = 1;
  for (let m = rx.exec(svg); m; m = rx.exec(svg)) {
    if (m[1] === '/') fundo--;
    else if (m[2] !== '/') fundo++;
    if (fundo === 0) return m.index + m[0].length;
  }
  return -1;
}

/**
 * Onde entram as formas de TRÁS: logo depois do fundo do desenho. O fundo é a
 * `regiao-fundo` dos livros e das folhas, ou a primeira região, se ela cobrir o
 * desenho todo (o fundo das folhas geradas). Sem fundo: antes da primeira
 * região, atrás de tudo que se pinta.
 */
function pontoDeTras(svg: string): number {
  const { largura, altura } = caixaDeVisao(svg);
  const fundo = svg.search(/<[a-zA-Z][\w:-]*\b[^<>]*\bid="regiao-fundo"/);
  if (fundo >= 0) {
    const fim = fimDoElemento(svg, fundo);
    if (fim > 0) return fim;
  }
  TAG_DE_ABERTURA.lastIndex = 0;
  for (let m = TAG_DE_ABERTURA.exec(svg); m; m = TAG_DE_ABERTURA.exec(svg)) {
    if (!/\bclass="[^"]*\bcolorir-alvo\b/.test(m[0])) continue;
    const num = (nome: string) => Number(m![0].match(new RegExp(`\\s${nome}="([-\\d.]+)"`))?.[1] ?? 0);
    const cobreTudo = m[1] === 'rect' && num('x') <= 1 && num('y') <= 1 && num('width') >= largura * 0.95 && num('height') >= altura * 0.95;
    if (cobreTudo) {
      const fim = fimDoElemento(svg, m.index);
      if (fim > 0) return fim;
    }
    return m.index;
  }
  // sem região nenhuma: logo depois da abertura do <svg>
  const abertura = svg.match(/<svg\b[^>]*>/);
  return abertura ? (abertura.index ?? 0) + abertura[0].length : 0;
}

const TAG = /<(\/?)([a-zA-Z][\w:-]*)\b[^<>]*?(\/?)>/g;

/**
 * Onde termina o filho direto do <svg> que contém o elemento de `id` — a
 * forma entra ali, fora de qualquer grupo com `transform`. -1 se não achar.
 */
function depoisDoElemento(svg: string, id: string): number {
  let fundo = 0;
  let inicioDoFilho = -1;
  TAG.lastIndex = 0;
  for (let m = TAG.exec(svg); m; m = TAG.exec(svg)) {
    if (m[1] === '/') {
      fundo--;
      continue;
    }
    if (fundo === 1) inicioDoFilho = m.index;
    if (fundo >= 1 && m[0].includes(` id="${id}"`)) return inicioDoFilho >= 0 ? fimDoElemento(svg, inicioDoFilho) : -1;
    if (m[3] !== '/') fundo++;
  }
  return -1;
}

/** Pula as formas que já entraram neste ponto: a mais nova fica por cima. */
function depoisDasFormas(svg: string, ponto: number): number {
  let p = ponto;
  while (svg.startsWith('<path id="forma-', p)) {
    const fim = fimDoElemento(svg, p);
    if (fim <= p) break;
    p = fim;
  }
  return p;
}

/**
 * O desenho com as formas da criança. As de trás entram acima da região que
 * as continha (`depoisDe`) ou, sem ela, logo depois do fundo; as da frente, no
 * fim, por cima de tudo. Na ordem em que foram postas: a mais nova por cima.
 */
export function colocarFormas(svg: string, formas: Forma[]): string {
  if (!formas.length) return svg;
  const { largura, altura } = caixaDeVisao(svg);
  const grossura = grossuraDaForma(largura, altura);
  let saida = svg;
  for (const f of formas) {
    const marca = marcacaoDaForma(f, grossura);
    let ponto: number;
    if (f.frente) {
      ponto = saida.lastIndexOf('</svg>');
      if (ponto < 0) ponto = saida.length;
    } else {
      const depois = f.depoisDe ? depoisDoElemento(saida, f.depoisDe) : -1;
      ponto = depoisDasFormas(saida, depois > 0 ? depois : pontoDeTras(saida));
    }
    saida = saida.slice(0, ponto) + marca + saida.slice(ponto);
  }
  return saida;
}

/** O ícone da forma para os botões: só o contorno, na cor do texto. */
export function iconeDaForma(tipo: TipoDeForma, lado = 40): string {
  const molde = MOLDES[tipo];
  const razao = molde.razao ?? (tipo === 'retangulo' || tipo === 'oval' ? 0.6 : 1);
  const m = 4;
  const util = lado - 2 * m;
  const w = razao > 1 ? util / razao : util;
  const h = w * razao;
  const d = caminhoDaForma(tipo, (lado - w) / 2, (lado - h) / 2, w, h);
  return (
    `<svg viewBox="0 0 ${lado} ${lado}" width="${lado}" height="${lado}" aria-hidden="true" focusable="false">` +
    `<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`
  );
}
