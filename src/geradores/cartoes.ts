// Coordenação motora (tesoura e traçado), HQ em branco e o "salva-vidas" de
// quem ensina: crachás, marcadores de página e etiquetas de caderno.

import { TINTA, escrever, folha, folhaNua, mm, n, negrito, textoSeguro } from './comum';
import { cabecalho, face, paginar, type Folha } from './jogosDeMesa';
import { ESTILOS_DE_MARCADOR, marcadorArtistico, type EstiloMarcador } from './marcadores';
import { braille, desenharBraille, textoDaPeca } from './braille';

// ---------------------------------------------------------------------------
// Tesoura: faixas com um tipo de corte cada, do mais fácil ao mais difícil
// ---------------------------------------------------------------------------

function onda(y: number, altura: number, voltas: number): string {
  let d = `M48 ${y}`;
  const passo = 704 / (voltas * 2);
  for (let i = 0; i < voltas * 2; i++) d += `q${n(passo / 2)} ${i % 2 ? altura : -altura} ${n(passo)} 0`;
  return d;
}

export function svgTesouraA4(): string {
  let corpo = cabecalho('Treino de tesoura', 'Corte em cima da linha, de um lado ao outro. Uma faixa por vez.');
  const faixas: Array<{ nome: string; d: (y: number) => string }> = [
    { nome: 'reta', d: (y) => `M48 ${y}H752` },
    { nome: 'zigue-zague', d: (y) => `M48 ${y}` + Array.from({ length: 16 }, (_, i) => `L${n(48 + (i + 1) * 44)} ${y + (i % 2 ? 0 : -36)}`).join('') },
    { nome: 'ondas', d: (y) => onda(y, 30, 5) },
    { nome: 'degraus', d: (y) => `M48 ${y + 20}` + Array.from({ length: 8 }, (_, i) => `H${n(48 + (i + 0.5) * 88)}V${i % 2 ? y + 20 : y - 20}H${n(48 + (i + 1) * 88)}`).join('') },
    { nome: 'curvas apertadas', d: (y) => onda(y, 34, 9) },
  ];
  faixas.forEach((f, i) => {
    const y = 176 + i * 150;
    corpo += escrever(f.nome, 48, y - 50, 17);
    corpo += `<path d="${f.d(y)}" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    corpo += `<path d="M30 ${y + 64}H770" stroke="${TINTA}" stroke-width="1.4" stroke-dasharray="4 8"/>`;
  });
  // espiral no fim: o desafio maior
  const cx = 400;
  const cy = 990;
  let d = `M${cx} ${cy}`;
  for (let t = 0; t <= Math.PI * 6; t += 0.12) {
    const r = 6 + t * 5.6;
    d += `L${n(cx + Math.cos(t) * r * 1.6)} ${n(cy + Math.sin(t) * r * 0.9)}`;
  }
  corpo += escrever('espiral', 48, 920, 17);
  corpo += `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return folhaNua('Treino de tesoura', corpo);
}

// ---------------------------------------------------------------------------
// Traçado: caminhos pontilhados entre dois desenhos
// ---------------------------------------------------------------------------

const CAMINHOS: Array<{ de: string; ate: string; d: (x0: number, x1: number, y: number) => string }> = [
  { de: 'casa', ate: 'escola', d: (a, b, y) => `M${a} ${y}H${b}` },
  { de: 'onibus', ate: 'rua', d: (a, b, y) => `M${a} ${y}` + Array.from({ length: 8 }, (_, i) => `L${n(a + ((b - a) / 8) * (i + 1))} ${y + (i % 2 ? 0 : -40)}`).join('') },
  { de: 'fruta', ate: 'comer', d: (a, b, y) => `M${a} ${y}` + Array.from({ length: 6 }, (_, i) => `q${n((b - a) / 12)} ${i % 2 ? 46 : -46} ${n((b - a) / 6)} 0`).join('') },
  { de: 'lapis', ate: 'caderno', d: (a, b, y) => `M${a} ${y}C${a + 120} ${y - 90} ${b - 260} ${y + 90} ${(a + b) / 2} ${y}S${b - 80} ${y - 80} ${b} ${y}` },
  { de: 'agua', ate: 'feliz', d: (a, b, y) => `M${a} ${y + 30}` + Array.from({ length: 5 }, (_, i) => `V${i % 2 ? y + 30 : y - 30}h${n((b - a) / 5)}`).join('') + `V${y}` },
];

export function svgTracarA4(): string {
  let corpo = cabecalho('Siga o caminho', 'Com o lápis, vá de um desenho ao outro por cima dos pontinhos, sem tirar o lápis do papel.');
  CAMINHOS.forEach((c, i) => {
    const y = 210 + i * 186;
    corpo += face({ texto: '', figura: c.de }, 48, y - 50, 100, 100, 'figura');
    corpo += face({ texto: '', figura: c.ate }, 652, y - 50, 100, 100, 'figura');
    corpo += `<path d="${c.d(170, 630, y)}" fill="none" stroke="${TINTA}" stroke-width="6" stroke-dasharray="0.1 16" stroke-linecap="round" stroke-linejoin="round"/>`;
    corpo += `<circle cx="170" cy="${y}" r="8" fill="${TINTA}"/>`;
  });
  return folhaNua('Siga o caminho', corpo);
}

// ---------------------------------------------------------------------------
// HQ em branco
// ---------------------------------------------------------------------------

export function svgHqA4(quadros: 3 | 4 | 6 = 4, op: { linhas?: boolean } = {}): string {
  const colunas = quadros === 3 ? 1 : 2;
  const linhas = quadros / colunas;
  const comLinhas = op.linhas ?? true;
  const gap = 18;
  const topo = 186;
  const w = (704 - gap * (colunas - 1)) / colunas;
  const h = (1060 - topo - gap * (linhas - 1)) / linhas;
  let corpo = escrever('Título:', 48, 182 - 12, 20) + `<path d="M124 ${170}H752" stroke="${TINTA}" stroke-width="1.6"/>`;
  for (let i = 0; i < quadros; i++) {
    const x = 48 + (i % colunas) * (w + gap);
    const y = topo + 12 + Math.floor(i / colunas) * (h + gap);
    const escrita = comLinhas ? Math.min(78, h * 0.3) : 0;
    corpo += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h - escrita)}" rx="10" fill="none" stroke="${TINTA}" stroke-width="4"/>`;
    if (comLinhas) {
      for (let k = 1; k <= 2; k++) corpo += `<path d="M${n(x)} ${n(y + h - escrita + k * (escrita / 2.1))}H${n(x + w)}" stroke="${TINTA}" stroke-width="1.4"/>`;
    }
    corpo += escrever(String(i + 1), x + 12, y + 26, 18);
  }
  return folha('Minha história em quadrinhos', 'Quadrinhos', corpo.replace('Título:', 'Título:'), {});
}

// ---------------------------------------------------------------------------
// Crachás, marcadores, etiquetas
// ---------------------------------------------------------------------------

/** Uma por linha; linhas vazias saem; no máximo 60. */
export function lerNomes(texto: string): string[] {
  return texto
    .split('\n')
    .map((s) => textoSeguro(s))
    .filter(Boolean)
    .slice(0, 60);
}

function moldura(x: number, y: number, w: number, h: number): string {
  return (
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="9 7"/>` +
    `<rect x="${n(x + 8)}" y="${n(y + 8)}" width="${n(w - 16)}" height="${n(h - 16)}" rx="12" fill="none" stroke="${TINTA}" stroke-width="3"/>`
  );
}

/** Crachás de 90 × 60 mm, oito por folha. Sem nomes: crachás em branco para escrever. */
export function svgCrachasA4(nomes: string[], linha2 = ''): Folha[] {
  const w = mm(90);
  const h = mm(60);
  const x0 = 400 - w;
  const y0 = 60;
  const lista = nomes.length ? nomes : Array<string>(8).fill('');
  return paginar(lista, 8).map((pagina, i, todas): Folha => {
    let corpo = '';
    pagina.forEach((nome, k) => {
      const x = x0 + (k % 2) * w;
      const y = y0 + Math.floor(k / 2) * h;
      corpo += moldura(x, y, w, h);
      // com braille, o nome sobe um pouco e o braille vem logo embaixo dele
      const comBraille = braille() && Boolean(nome);
      const yNome = y + h / 2 + (linha2 ? 4 : 18) - (comBraille ? 22 : 0);
      if (nome) corpo += negrito(escrever(nome, x + w / 2, yNome, 54, 'middle', w - 48), 22);
      if (comBraille) corpo += desenharBraille(textoDaPeca(nome), x + w / 2, yNome + 18, { ancora: 'middle', max: w - 60 }).svg;
      else corpo += `<path d="M${n(x + 30)} ${n(y + h / 2 + 20)}H${n(x + w - 30)}" stroke="${TINTA}" stroke-width="1.6"/>`;
      if (linha2) corpo += escrever(linha2, x + w / 2, y + h - 34, 22, 'middle', w - 48);
    });
    return { titulo: `Crachás${todas.length > 1 ? ` ${i + 1}` : ''}`, svg: folhaNua('Crachás', corpo) };
  });
}

/** Marcadores de página de 45 × 190 mm, quatro por folha, com o desenho do livro. */
export function svgMarcadoresA4(nomes: string[], estilo: EstiloMarcador = 'leitura'): Folha[] {
  const w = mm(45);
  const h = mm(190);
  const x0 = 400 - w * 2;
  const y0 = (1131 - h) / 2;
  const lista = nomes.length ? nomes : Array<string>(4).fill('');
  return paginar(lista, 4).map((pagina, i, todas): Folha => {
    let corpo = '';
    pagina.forEach((nome, k) => {
      const x = x0 + k * w;
      corpo += moldura(x, y0, w, h);
      if (estilo !== 'leitura' && Object.prototype.hasOwnProperty.call(ESTILOS_DE_MARCADOR, estilo)) {
        corpo += '<g transform="translate(' + n(x) + ' ' + n(y0) + ')">' + marcadorArtistico(estilo, nome, k, w) + '</g>';
        return;
      }
      corpo += face({ texto: '', figura: 'livro' }, x + 30, y0 + 30, w - 60, w - 60, 'figura');
      const campos = ['Este livro é de:', 'Comecei em:', 'Parei na página:', 'Terminei em:'];
      campos.forEach((c, j) => {
        const y = y0 + w + 30 + j * 130;
        corpo += escrever(c, x + 22, y, 15, 'start', w - 44);
        if (j === 0 && nome) corpo += escrever(nome, x + 22, y + 46, 26, 'start', w - 44);
        corpo += `<path d="M${n(x + 22)} ${y + 56}H${n(x + w - 22)}" stroke="${TINTA}" stroke-width="1.4"/>`;
      });
    });
    return { titulo: `Marcadores${todas.length > 1 ? ` ${i + 1}` : ''}`, svg: folhaNua(estilo === 'leitura' ? 'Marcadores de página' : 'Marcadores de página · ' + ESTILOS_DE_MARCADOR[estilo], corpo) };
  });
}

/** Etiquetas de caderno de 90 × 50 mm, dez por folha: nome, turma e matéria. */
export function svgEtiquetasA4(nomes: string[], turma = '', materia = ''): Folha[] {
  const w = mm(90);
  const h = mm(50);
  const x0 = 400 - w;
  const y0 = (1131 - h * 5) / 2;
  const lista = nomes.length ? nomes : Array<string>(10).fill('');
  return paginar(lista, 10).map((pagina, i, todas): Folha => {
    let corpo = '';
    pagina.forEach((nome, k) => {
      const x = x0 + (k % 2) * w;
      const y = y0 + Math.floor(k / 2) * h;
      corpo += moldura(x, y, w, h);
      [
        ['Nome:', nome],
        ['Turma:', turma],
        ['Matéria:', materia],
      ].forEach(([rotulo, valor], j) => {
        const yy = y + 56 + j * 52;
        corpo += escrever(rotulo, x + 24, yy, 17);
        if (valor) corpo += escrever(valor, x + 108, yy, 24, 'start', w - 132);
        corpo += `<path d="M${n(x + 104)} ${yy + 6}H${n(x + w - 24)}" stroke="${TINTA}" stroke-width="1.2"/>`;
      });
    });
    return { titulo: `Etiquetas${todas.length > 1 ? ` ${i + 1}` : ''}`, svg: folhaNua('Etiquetas de caderno', corpo) };
  });
}

// ---------------------------------------------------------------------------
// O QR code dos apps (pedido do Bruno no dia da Mostra, 2026-12-08: cartões
// para dar aos colegas — o do Historinhas e o do irmão, o Pedra Angular). O
// QR vai PRONTO, como desenho: o endereço é sempre o mesmo e o app não usa
// rede, então não há biblioteca de QR no bundle. Versão 2, correção L.
// Linha a linha, 1 = módulo preto. Conferidos com um leitor de QR.
// ---------------------------------------------------------------------------

export interface AppDoQr {
  nome: string;
  site: string;
  /** chave do pictograma (o mesmo desenho do resto do app) */
  figura: string;
  /** o que diz o cartão, em duas linhas */
  frase: [string, string];
  /** o nome em braille */
  braille: string;
  qr: readonly string[];
}

export const APPS_DO_QR = {
  historinhas: {
    nome: 'Historinhas',
    site: 'historinhas.app.br',
    figura: 'arco-iris',
    frase: ['Grátis, sem cadastro,', 'funciona sem internet.'],
    braille: 'historinhas',
    qr: [
      '1111111000111011001111111',
      '1000001011110101001000001',
      '1011101001100000101011101',
      '1011101000011010001011101',
      '1011101011000001001011101',
      '1000001000111001001000001',
      '1111111010101010101111111',
      '0000000000110110100000000',
      '1010101001100111100010010',
      '0010000100001000111000001',
      '1000101100010100000010111',
      '0001010100011101000110010',
      '0001101110011101111001011',
      '0100000010110100101001001',
      '1010101101001010101100111',
      '0111010110100110001010010',
      '1000011111100100111111000',
      '0000000011001110100011011',
      '1111111000101011101011011',
      '1000001001000100100011011',
      '1011101011101100111111000',
      '1011101000101110100111100',
      '1011101011001011010010001',
      '1000001001101101100011010',
      '1111111010111111101100011',
    ],
  },
  pedra: {
    nome: 'Pedra Angular',
    site: 'pedraangular.app.br',
    figura: 'phi-pedra-angular',
    frase: ['Livros para ler, grátis,', 'funciona sem internet.'],
    braille: 'pedra angular',
    qr: [
      '1111111001110010001111111',
      '1000001000011010101000001',
      '1011101001110001101011101',
      '1011101010111100001011101',
      '1011101010101000101011101',
      '1000001001101000101000001',
      '1111111010101010101111111',
      '0000000001001011100000000',
      '1100011101101111000011000',
      '0111010110101001000111110',
      '1010011101001101011001011',
      '1000010100111001111001001',
      '1010111101110010101000001',
      '1000100110110101100100010',
      '1010101011001111111111011',
      '1010100010011010101101101',
      '1000111011001111111110100',
      '0000000010110000100010000',
      '1111111010111110101010001',
      '1000001011010011100010010',
      '1011101001111111111110100',
      '1011101000111001111000011',
      '1011101001001001010001101',
      '1000001010001000101110001',
      '1111111011010000110001001',
    ],
  },
} satisfies Record<string, AppDoQr>;

export type QualApp = keyof typeof APPS_DO_QR;

/** O QR desenhado num quadrado de `lado` (já com a margem branca de um módulo). */
export function desenharQr(qr: readonly string[], x: number, y: number, lado: number): string {
  const m = lado / (qr.length + 2);
  let d = '';
  qr.forEach((linha, r) => {
    // módulos pretos seguidos viram um retângulo só: arquivo menor
    for (let c = 0; c < linha.length; ) {
      if (linha[c] !== '1') {
        c++;
        continue;
      }
      let fim = c;
      while (linha[fim] === '1') fim++;
      d += `M${c} ${r}h${fim - c}v1h${c - fim}z`;
      c = fim;
    }
  });
  return (
    `<rect x="${n(x)}" y="${n(y)}" width="${n(lado)}" height="${n(lado)}" fill="#ffffff"/>` +
    `<path transform="translate(${n(x + m)} ${n(y + m)}) scale(${n(m)})" d="${d}" fill="${TINTA}" shape-rendering="crispEdges"/>`
  );
}

/**
 * Oito cartões de 95 × 67 mm por folha (2 × 4, a folha inteira): o QR, o
 * desenho do app, o nome, o endereço e o nome em braille no tamanho real.
 * Com os dois apps, quatro de cada (uma linha de cada app, alternadas).
 */
export function svgQrDoAppA4(quais: QualApp[] = ['historinhas']): Folha[] {
  const w = 400;
  const h = 1131 / 4;
  let corpo = '';
  for (let k = 0; k < 8; k++) {
    const app: AppDoQr = APPS_DO_QR[quais[Math.floor(k / 2) % quais.length]];
    const x = (k % 2) * w;
    const y = Math.floor(k / 2) * h;
    const lado = mm(42);
    const qx = x + mm(5);
    const qy = y + mm(4);
    corpo += desenharQr(app.qr, qx, qy, lado);
    const tx = qx + lado + mm(3);
    const largo = x + w - mm(4) - tx;
    corpo += face({ texto: '', figura: app.figura }, tx - mm(1.5), qy, mm(19), mm(17), 'figura');
    corpo += negrito(escrever(app.nome, tx, qy + mm(24), 34, 'start', largo), 40);
    corpo += escrever(app.site, tx, qy + mm(31), 18, 'start', largo);
    corpo += escrever(app.frase[0], tx, qy + mm(37), 15, 'start', largo);
    corpo += escrever(app.frase[1], tx, qy + mm(42), 15, 'start', largo);
    corpo += desenharBraille(app.braille, x + w / 2, qy + lado + mm(5), {
      ancora: 'middle',
      max: w - mm(8),
    }).svg;
    corpo += escrever(`${app.braille} em braille (molde: cole ou fure cada ponto cheio)`, x + w / 2, qy + lado + mm(15.5), 11, 'middle', w - mm(8));
  }
  // linhas de corte: as bordas dos cartões
  let corte = 'M400 0V1131';
  for (let r = 1; r < 4; r++) corte += `M0 ${n(r * h)}H800`;
  corpo += `<path d="${corte}" fill="none" stroke="${TINTA}" stroke-width="1.4" stroke-dasharray="9 7"/>`;
  const titulo = quais.length > 1 ? 'QR code dos apps' : `QR code do ${APPS_DO_QR[quais[0]].nome}`;
  return [{ titulo, svg: folhaNua(titulo, corpo) }];
}
