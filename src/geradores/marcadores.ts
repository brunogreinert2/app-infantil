// Marcadores das Oficinas do Ateliê, no corte de 45 × 190 mm do Historinhas.
import { sinal } from './acentos';
import { COLECOES, desenho, ehColecao, type Colecao } from './capitulares';
import { escrever, n, soLetras } from './comum';
import { braille, desenharBraille, textoDaPeca } from './braille';

export const ESTILOS_DE_MARCADOR = {
  leitura: 'Diário de leitura',
  vivario: 'Vivário · Jardim',
  catedral: 'Catedral · Vitral',
  konigsberg: 'Königsberg · Pena',
  marcgrave: 'Marcgrave · 1648',
};
export type EstiloMarcador = keyof typeof ESTILOS_DE_MARCADOR;

// As figuras viajam dentro da folha, inclusive na impressão e no quebra-cabeça.
const gravuras = import.meta.glob<string>('./marcgrave/*', { eager: true, query: '?folha', import: 'default' });
const motivos = [
  ['288-topo.svg', '288-G.svg', 'peixe.png', 'Peixes', 'Guamaiacu ape'],
  ['336-topo.svg', '336-N.svg', 'aves.png', 'Aves', 'Aves do Brasil'],
  ['367-topo.svg', '367-A.svg', 'preguica.png', 'Quadrúpedes', 'Bicho-preguiça'],
  ['9-topo.svg', '9-B.svg', 'selo.svg', 'Ex libris', 'Meu livro'],
];

function historia(k: number, w: number): string {
  const [topo, inicial, figura, titulo, legenda] = motivos[k];
  const imagem = (arquivo: string, y: number, altura: number) =>
    '<image x="18" y="' + y + '" width="' + n(w - 36) + '" height="' + altura + '" href="' + gravuras['./marcgrave/' + arquivo] + '"/>';
  return imagem(topo, 30, 50) + imagem(inicial, 103, 115)
    + escrever(titulo, w / 2, 256, 23, 'middle', w - 40)
    + imagem(figura, 284, 115) + escrever(legenda, w / 2, 429, 18, 'middle', w - 40)
    + escrever('BRASIL', w / 2, 488, 21, 'middle') + escrever('1648', w / 2, 518, 20, 'middle')
    + imagem(k === 3 ? 'remate.svg' : 'selo.svg', 545, 62);
}

// Nomes compridos ganham uma inicial grande. A legenda mantém a grafia do nome.
function coluna(estilo: Colecao, nome: string, k: number, w: number): string {
  const letras = [...nome.toUpperCase()].filter(c => /^[A-Z]$/.test(soLetras(c)));
  const palavra = !nome ? ['ABCD'[k]] : letras.length > 10 ? letras.slice(0, 1) : letras;
  const alturas = palavra.map(c => sinal(estilo, c) ? 342 : 300);
  const altura = alturas.reduce<number>((a, b) => a + b, 0);
  const escala = Math.min(122 / 300, (530 - 3 * palavra.length) / Math.max(1, altura));
  let y = 338 - (altura * escala + 3 * palavra.length) / 2;
  let corpo = '<path transform="translate(' + n(w / 2 - 86) + ' 0)" fill="#000000" d="M36 46L75 44L86 33L97 44L136 46L97 48L86 59L75 48Z"/>';
  for (const [i, mai] of palavra.entries()) {
    const id = 'regiao-m' + k + '-l' + i;
    const arte = desenho(estilo, soLetras(mai)).replace(/id="regiao-f(\d+)"/g, 'id="' + id + '-p$1"');
    const marca = sinal(estilo, mai);
    const acento = marca ? '<path id="' + id + '-acento" class="colorir-alvo" fill="#ffffff" stroke="#000000" stroke-width="3" d="' + marca + '"/>' : '';
    const deslocamento = marca && mai !== 'Ç' ? 42 : 0;
    corpo += '<g role="img" aria-label="Letra ' + mai + '" transform="translate(' + n((w - 300 * escala) / 2) + ' '
      + n(y) + ') scale(' + escala + ')">' + acento + '<g transform="translate(0 ' + deslocamento + ')">' + arte + '</g></g>';
    y += alturas[i] * escala + 3;
  }
  return corpo + escrever(COLECOES[estilo].nome, w / 2, 631, 15, 'middle', w - 36);
}

export function marcadorArtistico(estilo: EstiloMarcador, nome: string, k: number, w: number): string {
  const arte = ehColecao(estilo) ? coluna(estilo, nome, k, w) : historia(k, w);
  const legenda = nome ? escrever(nome, w / 2, 664, 23, 'middle', w - 40)
    : '<path d="M25 672H' + n(w - 25) + '" stroke="#000000" stroke-width="1.5"/>';
  const pontos = nome && braille() ? desenharBraille(textoDaPeca(nome), w / 2, 674, { ancora: 'middle', max: w - 42 }).svg : '';
  return '<g transform="translate(0 36)">' + arte + legenda + pontos + '</g>';
}
