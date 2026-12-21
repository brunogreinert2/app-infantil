// Letras enfeitadas · contornos do Ateliê de Διαφορεύς, uma matriz 300 × 300
// por letra. As folhas de exercícios conservam a referência simples do ABC.
import { base, letras, linha, texto } from '../conteudo/alfabetoArte';
import { LATINO, type FichaAlfabeto } from '../conteudo/alfabetos';
import { linhasDeRecorte } from './jogosDeMesa';
import { folhaParaPintar } from './pintar';

export const COLECOES = {
  vivario: { nome: 'Vivário', tema: 'Jardim' },
  catedral: { nome: 'Catedral', tema: 'Vitral' },
  konigsberg: { nome: 'Königsberg', tema: 'Pena' },
};

export type Colecao = keyof typeof COLECOES;
export const ehColecao = (id: string): id is Colecao => Object.prototype.hasOwnProperty.call(COLECOES, id);

// Só os SVGs locais revisados entram no pacote offline. A prévia e a folha
// partem da mesma matriz, sem incluir as 78 fichas montadas na instalação.
const matrizes = import.meta.glob<string>('./capitulares/*/*.svg', { eager: true, query: '?raw', import: 'default' });

export function matriz(colecao: Colecao, mai: string): string {
  const original = matrizes['./capitulares/' + colecao + '/' + mai + '.svg'];
  if (!original) throw Error('Falta a letra ' + mai + ' na coleção ' + COLECOES[colecao].nome);
  return original;
}

export function desenho(colecao: Colecao, mai: string): string {
  const arte = matriz(colecao, mai)
    .replace(/^<svg[^>]+>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>.*?<\/title>/g, '')
    .replace(/stroke="#[a-f0-9]{6}"/ig, 'stroke="#000000"')
    // O Vivário sobrepõe o mesmo contorno branco da inicial em várias
    // passadas. Só o último recebe tinta; manter os outros esconderia o pincel.
    .replace(/(<path d="([^"]+)" fill="#ffffff"[^>]+\/>)(?=<path d="\2" fill="#ffffff")/g, '');
  return folhaParaPintar(arte).svg;
}

function montarAlfabeto(colecao: Colecao): string {
  const { nome, tema } = COLECOES[colecao];
  const lado = 140, margem = 7, colunas = 5, linhas = 6;
  const inicioX = 50, inicioY = 172;
  const escala = (lado - 2 * margem) / 300;
  const pecas = LATINO.map(([mai], i) => {
    const x = inicioX + (i % colunas) * lado + margem;
    const y = inicioY + Math.floor(i / colunas) * lado + margem;
    // Cada matriz começa em f1. Na mesma folha, só a letra distingue as regiões.
    const arte = desenho(colecao, mai).replace(/id="regiao-f(\d+)"/g, `id="regiao-letra-${mai}-parte-$1"`);
    return `<g role="img" aria-label="Letra ${mai} enfeitada" transform="translate(${x} ${y}) scale(${escala})">${arte}</g>`;
  }).join('');
  const corpo = texto('Pinte, recorte e cole a primeira letra do seu texto.', 48, 147, 22)
    + linhasDeRecorte(inicioX, inicioY, lado, lado, colunas, linhas)
    + pecas
    + texto('Nos quatro espaços livres, desenhe suas próprias capitulares.', 48, 1046, 20);
  return base('Capitulares de A a Z', `Letras enfeitadas · ${tema} · ${nome}`, corpo, false);
}

function montarFicha(colecao: Colecao, i: number): string {
  const [mai, min, , dica] = LATINO[i];
  const categoria = 'Letras enfeitadas · ' + COLECOES[colecao].nome + ' · ' + String(i + 1).padStart(2, '0') + '/26';
  const corpo = texto('Encontre a letra ' + mai + ' no desenho e pinte do seu jeito.', 48, 201, 25)
    + '<g role="img" aria-label="Letra ' + mai + ' enfeitada" transform="translate(106 228) scale(1.96)">'
    + desenho(colecao, mai) + '</g>'
    + linha(48, 839, 752, 839)
    + letras('regiao-maiuscula', mai, 42, 879, 107, 109)
    + letras('regiao-minuscula', min, 145, 899, 94, 89)
    + texto('Que outra palavra começa com ' + mai + '?', 260, 889, 22)
    + texto('Fale, escreva ou desenhe.', 260, 926, 21)
    + linha(261, 1016, 748, 1016);
  return base(mai + ' ' + dica, categoria, corpo);
}

export function gerarCapitulares(colecao: Colecao): FichaAlfabeto[] {
  let tabela: string | undefined;
  const abertura: FichaAlfabeto = {
    id: 'tabela', arquivo: `cap-${colecao}-tabela.svg`,
    titulo: 'Alfabeto para recortar', grupo: 'Alfabeto completo',
    get svg() { return tabela ??= montarAlfabeto(colecao); },
  };
  const letras = LATINO.map(([mai, , , dica], i) => {
    // O mesmo id local preserva a escolha de letra ao trocar de coleção.
    // O código da pintura inclui o caderno, portanto as cores ficam separadas.
    const id = mai.toLowerCase();
    let svg: string | undefined;
    return {
      id, arquivo: 'cap-' + colecao + '-' + id + '.svg', titulo: mai + ' ' + dica,
      grupo: 'AEIOU'.includes(mai) ? 'Vogais' : 'Consoantes',
      // O seletor só pede os títulos. Montar apenas as folhas solicitadas.
      get svg() { return svg ??= montarFicha(colecao, i); },
    };
  });
  return [abertura, ...letras];
}
