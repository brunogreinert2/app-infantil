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
import { TINTA, casa, escrever, folhaNua, mm, n } from './comum';
import { cabecalho, face, type Folha } from './jogosDeMesa';
import { MONTAR_FRASE, PARTES_DA_FRASE, completar, escolhidos, montesDaFrase, type GrupoDePictogramas, type Pictograma } from './pictogramasFolha';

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

export interface Dado {
  nome: string;
  faces: Pictograma[];
}

/** Os dados de um pedido: os três da frase, ou o assunto em grupos de seis. */
export function dadosDoGrupo(grupo: string): Dado[] {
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
  for (let i = 0; r.length % DADOS_POR_FOLHA; i++) {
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

/** Um dado planificado, com o canto de cima à esquerda em (x0, y0) (unidades da folha). */
export function dadoPlanificado(dado: Dado, x0: number, y0: number, cores: boolean): string {
  const s = mm(LADO_DO_DADO_MM);
  const t = mm(ABA_MM);
  const pos = CASAS.map(([c, l]) => [x0 + c * s, y0 + l * s] as const);
  let fundo = '';
  let conteudo = '';
  pos.forEach(([x, y], k) => {
    const p = dado.faces[k % dado.faces.length];
    fundo += casa(x, y, s, s);
    if (cores) fundo += `<rect x="${n(x)}" y="${n(y)}" width="${n(s)}" height="${n(s)}" fill="${CORES_CAA[p.categoria]}"/>`;
    conteudo += face(p, x, y, s, s, 'ambos');
  });

  // as arestas de cada face: dobra se tem face ou aba do outro lado, corte se não
  const comAba = new Set(ABAS.map(([k, l]) => `${k}${l}`));
  const ocupada = (c: number, l: number) => CASAS.some(([a, b]) => a === c && b === l);
  let corte = '';
  let dobra = '';
  CASAS.forEach(([c, l], k) => {
    const [x, y] = pos[k];
    const arestas: Array<[Lado, number, number, string]> = [
      ['cima', c, l - 1, `M${n(x)} ${n(y)}H${n(x + s)}`],
      ['baixo', c, l + 1, `M${n(x)} ${n(y + s)}H${n(x + s)}`],
      ['esquerda', c - 1, l, `M${n(x)} ${n(y)}V${n(y + s)}`],
      ['direita', c + 1, l, `M${n(x + s)} ${n(y)}V${n(y + s)}`],
    ];
    for (const [lado, vc, vl, d] of arestas) {
      if (ocupada(vc, vl)) {
        // a dobra entre duas faces, desenhada uma vez só (por quem está à esquerda ou em cima)
        if (lado === 'direita' || lado === 'baixo') dobra += d;
      } else if (comAba.has(`${k}${lado}`)) {
        const a = aba(x, y, s, t, lado);
        corte += a.corte;
        dobra += a.dobra;
      } else corte += d;
    }
  });

  // o nome do dado (com braille, se ligado) no vão de baixo da escada,
  // embaixo de A e B, longe das abas; e como montar no vão de cima, sobre E e F
  // (o vão termina onde começam as abas de cima do dado seguinte)
  const vao = s - 2 * t + mm(VAO_MM) - mm(2);
  const nome = face({ texto: `DADO ${dado.nome}` }, x0 + mm(2), y0 + s + t + mm(1), s * 2 - mm(4), vao, 'palavra');
  const passos = ['1. Recorte na linha cheia.', '2. Dobre no tracejado.', '3. Cole as abas por dentro.'];
  const ajuda = passos.map((p, i) => escrever(p, x0 + 3 * s + mm(3), y0 + mm(7) + i * mm(6.5), 15, 'start', s * 2 - mm(6))).join('');
  return (
    fundo +
    conteudo +
    `<path d="${dobra}" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="8 6"/>` +
    `<path d="${corte}" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
    nome +
    ajuda
  );
}

/** A altura de um dado na folha, sem as abas de fora, mais o vão até o próximo. */
export const passoDoDado = (): number => mm(LADO_DO_DADO_MM * 2 + VAO_MM);

/** As folhas de dados: três por folha, um embaixo do outro. */
export function folhasDeDados(grupo: string, cores: boolean): Folha[] {
  const dados = dadosDoGrupo(grupo);
  const frase = grupo === MONTAR_FRASE;
  const titulo = frase ? 'Dados de montar frase' : 'Dados de pictogramas';
  const como = frase
    ? 'Jogue os três dados e leia o que caiu em cima: QUEM · O QUE FAZ · O QUÊ. Recorte na linha cheia, dobre no tracejado e cole as abas por dentro.'
    : 'Jogue o dado e diga o que caiu em cima. Recorte na linha cheia, dobre no tracejado e cole as abas por dentro.';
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
