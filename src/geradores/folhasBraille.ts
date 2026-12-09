// Folhas de braille (2026-12-02): o quadro do alfabeto e o molde das palavras.
// Para quem enxerga ver como se escreve em braille — e fazer, colando bolinhas
// (feijão, miçanga, cola relevo) em cima dos pontos cheios, ou furando com a
// punção pelo avesso. Ver o cabeçalho de braille.ts.

import { ALTURA_EM_MM, SINAL_LETRA, SINAL_MAIUSCULA, SINAL_NUMERO, desenharCelas, desenharBraille, numerosDosPontos, pontos, type Cela } from './braille';
import { TINTA, escrever, folhaNua, mm, n, negrito, textoSeguro } from './comum';
import { cabecalho, paginar, type Folha } from './jogosDeMesa';

interface Verbete {
  /** o que vai escrito embaixo, em tinta */
  rotulo: string;
  /** as celas (um sinal pode ter duas: a maiúscula dupla) */
  celas: Cela[];
  /** um rótulo menor, quando a palavra não cabe grande ("maiúscula") */
  pequeno?: boolean;
}

const letra = (l: string, p: string): Verbete => ({ rotulo: l, celas: [pontos(p)] });

const ALFABETO: Verbete[] = [
  ['a', '1'], ['b', '12'], ['c', '14'], ['d', '145'], ['e', '15'], ['f', '124'], ['g', '1245'],
  ['h', '125'], ['i', '24'], ['j', '245'], ['k', '13'], ['l', '123'], ['m', '134'], ['n', '1345'],
  ['o', '135'], ['p', '1234'], ['q', '12345'], ['r', '1235'], ['s', '234'], ['t', '2345'], ['u', '136'],
  ['v', '1236'], ['w', '2456'], ['x', '1346'], ['y', '13456'], ['z', '1356'],
].map(([l, p]) => letra(l, p));

const ACENTOS: Verbete[] = [
  ['á', '12356'], ['à', '1246'], ['â', '16'], ['ã', '345'], ['é', '123456'], ['ê', '126'], ['í', '34'],
  ['ó', '346'], ['ô', '1456'], ['õ', '246'], ['ú', '23456'], ['ü', '1256'], ['ç', '12346'],
].map(([l, p]) => letra(l, p));

const NUMEROS: Verbete[] = [
  { rotulo: 'número', celas: [SINAL_NUMERO], pequeno: true },
  ...'1234567890'.split('').map((d) => ({ rotulo: d, celas: [pontos(['1', '12', '14', '145', '15', '124', '1245', '125', '24', '245'][(Number(d) + 9) % 10])] })),
];

const SINAIS: Verbete[] = [
  { rotulo: 'maiúscula', celas: [SINAL_MAIUSCULA], pequeno: true },
  { rotulo: 'TUDO MAIÚSCULO', celas: [SINAL_MAIUSCULA, SINAL_MAIUSCULA], pequeno: true },
  { rotulo: 'letra (após número)', celas: [SINAL_LETRA], pequeno: true },
  ...[
    [',', '2'], ['.', '3'], [';', '23'], [':', '25'], ['?', '26'], ['!', '235'], ['-', '36'], ['"', '236'], ['(', '126'], [')', '345'],
  ].map(([l, p]) => letra(l, p)),
];

/** A cela-guia: os seis lugares numerados, grande. */
function celaGuia(x: number, y: number): string {
  const passo = mm(2.5 * 6);
  const r = mm(0.75 * 6);
  let s = '';
  for (let d = 0; d < 6; d++) {
    const cx = x + r + (d < 3 ? 0 : passo);
    const cy = y + r + (d % 3) * passo;
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
    s += escrever(String(d + 1), cx, cy + r * 0.42, r * 1.2, 'middle');
  }
  return s;
}

/** Uma grade de verbetes: a cela grande em cima, o rótulo em tinta e os números dos pontos embaixo. */
function grade(verbetes: Verbete[], y0: number, colunas = 7, escala = 2.5): { svg: string; fim: number } {
  const w = 704 / colunas;
  const alturaCela = mm(ALTURA_EM_MM * escala);
  const linha = alturaCela + 96;
  let s = '';
  verbetes.forEach((v, i) => {
    const cx = 48 + (i % colunas) * w + w / 2;
    const y = y0 + Math.floor(i / colunas) * linha;
    s += desenharCelas(v.celas, cx, y, { escala, ancora: 'middle', max: w - 12 }).svg;
    s += v.pequeno
      ? escrever(v.rotulo, cx, y + alturaCela + 34, 17, 'middle', w - 8)
      : negrito(escrever(v.rotulo, cx, y + alturaCela + 44, 38, 'middle', w - 8), 20);
    s += escrever(v.celas.map(numerosDosPontos).join(' + '), cx, y + alturaCela + 72, 15, 'middle', w - 8);
  });
  return { svg: s, fim: y0 + Math.ceil(verbetes.length / colunas) * linha };
}

const COMO =
  'Pontos cheios: os que sobem (cole uma bolinha ou fure pelo avesso). Pontinhos miúdos: só o lugar, ficam lisos.';

/** O alfabeto braille em duas folhas: as letras; os acentos, os números e os sinais. */
export function svgAlfabetoBrailleA4(): Folha[] {
  let p1 = cabecalho('Alfabeto braille', COMO);
  p1 += escrever('A cela tem seis lugares, em duas colunas de três:', 48, 150, 20);
  p1 += celaGuia(560, 112);
  const letras = grade(ALFABETO, 290, 7, 3);
  p1 += letras.svg;
  p1 += escrever('Grafia Braille para a Língua Portuguesa (MEC), grau 1: letra por letra.', 48, 1090, 15);

  let p2 = cabecalho('Braille: acentos, números e sinais', COMO);
  const a = grade(ACENTOS, 130);
  p2 += escrever('Acentos e ç', 48, 122, 18) + a.svg;
  p2 += escrever('Números: o sinal de número e, depois dele, as letras de a a j viram 1, 2 … 0', 48, a.fim + 8, 18, 'start', 704);
  const nums = grade(NUMEROS, a.fim + 26, 11, 2);
  p2 += nums.svg;
  p2 += escrever('Sinais e pontuação', 48, nums.fim + 8, 18);
  const sinais = grade(SINAIS, nums.fim + 26, 7, 2);
  p2 += sinais.svg;
  return [
    { titulo: 'Alfabeto braille', svg: folhaNua('Alfabeto braille', p1) },
    { titulo: 'Braille: acentos, números e sinais', svg: folhaNua('Braille: acentos, números e sinais', p2) },
  ];
}

// O BRAILLE DO CIRÍLICO (2026-12-09, junto com o alfabeto cirílico): o braille
// russo, letra por letra, e as duas do bielorrusso (і e ў, que são o espelho de
// й e у). Conferido na Wikipédia (Russian Braille, Belarusian Braille).
// 33 + 2 = 35 casas: sete colunas de cinco fileiras, a folha cheia.
const CIRILICO_BRAILLE: Verbete[] = [
  ['а', '1'], ['б', '12'], ['в', '2456'], ['г', '1245'], ['д', '145'], ['е', '15'], ['ё', '16'],
  ['ж', '245'], ['з', '1356'], ['и', '24'], ['й', '12346'], ['к', '13'], ['л', '123'], ['м', '134'],
  ['н', '1345'], ['о', '135'], ['п', '1234'], ['р', '1235'], ['с', '234'], ['т', '2345'], ['у', '136'],
  ['ф', '124'], ['х', '125'], ['ц', '14'], ['ч', '12345'], ['ш', '156'], ['щ', '1346'], ['ъ', '12356'],
  ['ы', '2346'], ['ь', '23456'], ['э', '246'], ['ю', '1256'], ['я', '1246'], ['і', '13456'], ['ў', '346'],
].map(([l, p]) => letra(l, p));

/** O alfabeto braille do russo (e as duas letras do bielorrusso), numa folha. */
export function svgAlfabetoBrailleCirilicoA4(): Folha[] {
  const titulo = 'Alfabeto braille cirílico';
  let p = cabecalho(titulo, COMO);
  p += escrever('A cela tem seis lugares, em duas colunas de três:', 48, 150, 20);
  p += celaGuia(560, 112);
  // a nota fica ao lado da cela-guia: as cinco fileiras ocupam o pé da folha
  p += escrever('Braille russo, letra por letra.', 48, 190, 17, 'start', 480);
  p += escrever('As duas últimas, і e ў, são do bielorrusso.', 48, 216, 17, 'start', 480);
  p += grade(CIRILICO_BRAILLE, 290, 7, 2.5).svg;
  return [{ titulo, svg: folhaNua(titulo, p) }];
}

/** Uma palavra por linha (vírgula e ponto e vírgula também separam), até 40. */
export function lerFrases(texto: string): string[] {
  return texto
    .split(/[\n;]+/)
    .map((s) => textoSeguro(s))
    .filter(Boolean)
    .slice(0, 40);
}

/**
 * O molde das palavras: cada uma em tinta, em braille AMPLIADO (para colar
 * bolinhas grandes, 2,5× o real) e em braille de TAMANHO REAL (o de ler com o dedo).
 */
export function svgMoldeBrailleA4(palavras: string[]): Folha[] {
  const ampliado = 2.5;
  const altoAmpliado = mm(ALTURA_EM_MM * ampliado);
  const linha = 50 + altoAmpliado + 26 + mm(ALTURA_EM_MM) + 40;
  const porFolha = Math.floor((1080 - 112) / linha);
  const paginas = paginar(palavras, porFolha);
  return paginas.map((pagina, i): Folha => {
    let corpo = cabecalho('Molde em braille', COMO);
    pagina.forEach((palavra, k) => {
      const y = 112 + k * linha;
      corpo += negrito(escrever(palavra, 48, y + 40, 40, 'start', 704), 18);
      const grande = desenharBraille(palavra, 48, y + 56, { escala: ampliado, max: 704 });
      corpo += grande.svg;
      const yReal = y + 56 + grande.altura + 22;
      const real = desenharBraille(palavra, 48, yReal, { max: 560 });
      corpo += real.svg;
      corpo += escrever(real.escala < 1 ? '← menor que o real (não coube)' : '← tamanho real', 48 + real.largura + 16, yReal + real.altura * 0.9, 15);
      if (k < pagina.length - 1) corpo += `<path d="M48 ${n(y + linha - 12)}H752" stroke="${TINTA}" stroke-width="1.2" stroke-dasharray="4 8"/>`;
    });
    const nome = paginas.length > 1 ? `Molde em braille (${i + 1})` : 'Molde em braille';
    return { titulo: nome, svg: folhaNua(nome, corpo) };
  });
}
