// GEOMETRIA BÁSICA (pedido do Bruno, 2026-12-02: «a gente não tem nada ainda
// que ensine a geometria básica»). Quatro folhas, com as MESMAS formas da
// ferramenta de formas da pintura (`canvas/formas.ts`) — o triângulo da folha
// é o triângulo do app:
//  - conhecer: as nove formas planas, com o nome, os lados e os vértices;
//  - contar: a criança conta e escreve os lados e os vértices;
//  - pintar: um desenho feito só de formas, pintado pela legenda;
//  - desenhar: um quadro em branco para criar com formas (no papel ou no app).
//
// Toda forma sai branca com contorno preto: aberta no app («Pintar»), cada
// uma vira uma região para o balde.

import { MOLDES, caminhoDaForma, type TipoDeForma } from '../canvas/formas';
import { TINTA, escrever, folha, n } from './comum';
import type { Folha } from './jogosDeMesa';

export type ModeloGeometria = 'conhecer' | 'contar' | 'pintar' | 'desenhar';

/** Lados e vértices de cada forma plana (o círculo e a oval não têm). */
const LADOS: Partial<Record<TipoDeForma, { lados: number; iguais?: boolean }>> = {
  quadrado: { lados: 4, iguais: true },
  triangulo: { lados: 3 },
  retangulo: { lados: 4 },
  losango: { lados: 4, iguais: true },
  trapezio: { lados: 4 },
  pentagono: { lados: 5, iguais: true },
  hexagono: { lados: 6, iguais: true },
  estrela: { lados: 10 },
};

export function ladosEVertices(tipo: TipoDeForma): string {
  const l = LADOS[tipo];
  if (!l) return 'Sem lados e sem vértices';
  return `${l.lados} lados${l.iguais ? ' iguais' : ''} · ${l.lados} vértices`;
}

/** A forma desenhada para o papel: branca (vira região no app), traço preto. */
function forma(tipo: TipoDeForma, cx: number, cy: number, lado: number, grossura = 5): string {
  const molde = MOLDES[tipo];
  const razao = molde.razao ?? (tipo === 'retangulo' || tipo === 'oval' ? 0.6 : 1);
  const w = razao > 1 ? lado / razao : lado;
  const h = w * razao;
  return caixa(tipo, cx - w / 2, cy - h / 2, w, h, grossura);
}

function caixa(tipo: TipoDeForma, x: number, y: number, w: number, h: number, grossura = 5): string {
  return `<path d="${caminhoDaForma(tipo, x, y, w, h)}" fill="#ffffff" stroke="${TINTA}" stroke-width="${grossura}" stroke-linejoin="round"/>`;
}

const cartao = (x: number, y: number, w: number, h: number): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="16" fill="none" stroke="${TINTA}" stroke-width="2"/>`;

const PLANAS: TipoDeForma[] = ['circulo', 'quadrado', 'triangulo', 'retangulo', 'oval', 'losango', 'trapezio', 'pentagono', 'hexagono'];

/** As nove formas planas: o desenho, o nome, os lados e os vértices. */
export function svgConhecerFormasA4(): string {
  const x0 = 48;
  const y0 = 178;
  const w = 704 / 3;
  const h = 284;
  let corpo = '';
  PLANAS.forEach((tipo, i) => {
    const x = x0 + (i % 3) * w;
    const y = y0 + Math.floor(i / 3) * h;
    corpo += cartao(x + 6, y + 6, w - 12, h - 12);
    corpo += forma(tipo, x + w / 2, y + 100, 140);
    corpo += escrever(MOLDES[tipo].nome, x + w / 2, y + 214, 32, 'middle', w - 28);
    corpo += escrever(ladosEVertices(tipo), x + w / 2, y + 250, 17, 'middle', w - 28);
  });
  corpo += escrever('Vértice é o canto: o ponto onde dois lados se encontram.', 400, 1046, 20, 'middle', 704);
  return folha('As formas geométricas', 'Geometria', corpo);
}

const PARA_CONTAR: TipoDeForma[] = ['triangulo', 'quadrado', 'pentagono', 'retangulo', 'hexagono', 'estrela'];

/** Conte os lados e os vértices: seis formas, duas caixas de resposta cada. */
export function svgContarLadosA4(respostas = false): string {
  const w = 352;
  const h = 284;
  let corpo = escrever('Conte e escreva quantos lados e quantos vértices (cantos) cada forma tem.', 400, 196, 20, 'middle', 704);
  PARA_CONTAR.forEach((tipo, i) => {
    const x = 48 + (i % 2) * w;
    const y = 214 + Math.floor(i / 2) * h;
    corpo += cartao(x + 6, y + 6, w - 12, h - 12);
    corpo += forma(tipo, x + 100, y + 128, 150);
    corpo += escrever(MOLDES[tipo].nome, x + 100, y + 250, 24, 'middle', 170);
    const l = LADOS[tipo]?.lados ?? 0;
    for (const [k, rotulo] of ['Lados', 'Vértices'].entries()) {
      const ry = y + 50 + k * 104;
      corpo += escrever(rotulo, x + 262, ry + 4, 22, 'middle', 150);
      corpo += `<rect x="${n(x + 222)}" y="${n(ry + 16)}" width="80" height="64" rx="10" fill="#ffffff" stroke="${TINTA}" stroke-width="3"/>`;
      if (respostas) corpo += escrever(String(l), x + 262, ry + 66, 40, 'middle');
    }
  });
  return folha(respostas ? 'Lados e vértices (respostas)' : 'Lados e vértices', 'Geometria', corpo, { nome: !respostas });
}

/** A legenda do pinte pela forma: forma → cor (escrita: a folha sai em preto). */
const LEGENDA: Array<[TipoDeForma, string]> = [
  ['triangulo', 'vermelho'],
  ['quadrado', 'azul'],
  ['circulo', 'amarelo'],
  ['retangulo', 'verde'],
];

/** Um desenho feito só de formas: casa, árvore, sol e trem, pintado pela legenda. */
export function svgPintarPelaFormaA4(): string {
  let corpo = escrever('Pinte cada forma com a cor dela. Depois conte: quantos triângulos? quantos círculos?', 400, 196, 19, 'middle', 704);
  LEGENDA.forEach(([tipo, cor], i) => {
    const x = 48 + i * 176;
    corpo += cartao(x + 4, 214, 168, 76);
    corpo += forma(tipo, x + 44, 252, 48, 4);
    corpo += escrever(cor, x + 116, 260, 22, 'middle', 100);
  });
  // os balões (círculo com um triângulo no nó), os passarinhos e o sol
  for (const [x, y] of [[90, 330], [170, 310], [250, 340]]) {
    corpo += `<path d="M${x + 35} ${y + 78}Q${x + 20} ${y + 120} ${x + 40} ${y + 150}" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
    corpo += caixa('triangulo', x + 26, y + 64, 18, 16, 3);
    corpo += caixa('circulo', x, y, 70, 70);
  }
  corpo += caixa('triangulo', 400, 350, 40, 24, 4);
  corpo += caixa('triangulo', 460, 330, 34, 20, 4);
  corpo += caixa('circulo', 590, 320, 120, 120);
  // as montanhas
  corpo += caixa('triangulo', 48, 460, 230, 200);
  corpo += caixa('triangulo', 236, 520, 190, 140);
  // a casa: telhado, parede, porta e janelas
  corpo += caixa('triangulo', 300, 470, 260, 150);
  corpo += caixa('quadrado', 320, 620, 220, 220);
  corpo += caixa('retangulo', 400, 730, 60, 110);
  corpo += caixa('quadrado', 338, 646, 50, 50);
  corpo += caixa('quadrado', 472, 646, 50, 50);
  // a árvore
  corpo += caixa('retangulo', 646, 720, 36, 120);
  corpo += caixa('circulo', 584, 560, 160, 160);
  // o chão
  corpo += `<path d="M48 840H752" stroke="${TINTA}" stroke-width="4"/>`;
  // o trem: dois vagões, a locomotiva, a chaminé, as janelas e as rodas
  for (const x of [70, 250]) {
    corpo += caixa('retangulo', x, 892, 160, 90);
    corpo += caixa('quadrado', x + 20, 908, 46, 46);
    corpo += caixa('quadrado', x + 94, 908, 46, 46);
    corpo += caixa('circulo', x + 18, 970, 46, 46);
    corpo += caixa('circulo', x + 96, 970, 46, 46);
  }
  corpo += caixa('retangulo', 430, 872, 240, 110);
  corpo += caixa('retangulo', 600, 818, 40, 54);
  corpo += caixa('triangulo', 670, 920, 70, 62);
  corpo += caixa('quadrado', 452, 892, 56, 56);
  for (const x of [446, 530, 610]) corpo += caixa('circulo', x, 970, 50, 50);
  return folha('Pinte pela forma', 'Geometria', corpo);
}

/** Um quadro em branco para criar com formas: as formas de referência no alto. */
export function svgDesenharComFormasA4(): string {
  let corpo = escrever('Desenhe com formas: um robô, um foguete, um castelo, um bicho...', 400, 196, 20, 'middle', 704);
  corpo += escrever('No papel, contorne a régua, uma tampa, um copo. No app, toque em Pintar e use as formas.', 400, 226, 17, 'middle', 704);
  const referencia: TipoDeForma[] = ['circulo', 'quadrado', 'triangulo', 'retangulo', 'losango', 'hexagono', 'estrela'];
  referencia.forEach((tipo, i) => {
    const cx = 48 + 704 / 14 + (i * 704) / 7;
    corpo += forma(tipo, cx, 282, 58, 4);
    corpo += escrever(MOLDES[tipo].nome, cx, 336, 14, 'middle', 96);
  });
  corpo += `<rect x="48" y="356" width="704" height="690" rx="18" fill="#ffffff" stroke="${TINTA}" stroke-width="4"/>`;
  return folha('Desenhe com formas', 'Geometria', corpo);
}

export function folhasDeGeometria(modelo: ModeloGeometria, respostas = false): Folha[] {
  switch (modelo) {
    case 'conhecer':
      return [{ titulo: 'As formas geométricas', svg: svgConhecerFormasA4() }];
    case 'contar': {
      const folhas = [{ titulo: 'Lados e vértices', svg: svgContarLadosA4() }];
      if (respostas) folhas.push({ titulo: 'Lados e vértices (respostas)', svg: svgContarLadosA4(true) });
      return folhas;
    }
    case 'pintar':
      return [{ titulo: 'Pinte pela forma', svg: svgPintarPelaFormaA4() }];
    case 'desenhar':
      return [{ titulo: 'Desenhe com formas', svg: svgDesenharComFormasA4() }];
  }
}
