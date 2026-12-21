// Catálogo de livros e registro de assets — tudo empacotado no bundle
// via import ?raw (zero rede em runtime, princípio 2 da spec).
// Para adicionar um livro novo: criar o .md em livros/, os SVGs em assets/,
// e registrar os dois aqui. Livros de alfabeto são gerados por código
// (alfabetos.ts) e entram pelo mesmo pipeline.

import { carregarLivro } from '../motor/frontmatter';
import type { Livro } from '../motor/tipos';
import { livrosBosquesCastelos, assetsBosquesCastelos } from './colecaoBosquesCastelos';
import { enfeitadas } from './letrasEnfeitadas';
import { gerarAlfabetos } from './alfabetos';
import { gerarNumeros } from './numeros';
import { livrosPrimeirasAventuras, assetsPrimeirasAventuras } from './colecaoPrimeirasAventuras';

import lebreMd from './livros/lebre-e-tartaruga.md?raw';
import lebreColorirSvg from './assets/lebre_colorir.svg?raw';
import ninaMd from './livros/o-que-depende-de-mim.md?raw';
import ninaColorirSvg from './assets/nina_colorir.svg?raw';
import ninaChuvaVivaSvg from './assets/nina_chuva_viva.svg?raw';
import ninaAberturaSvg from './assets/nina_abertura.svg?raw';
import ppMd from './livros/o-pequeno-principe.md?raw';
import ppAberturaSvg from './assets/pp_abertura.svg?raw';
import ppJiboiaSvg from './assets/pp_jiboia_colorir.svg?raw';
import socratesMd from './livros/socrates-e-as-duas-cestas.md?raw';
import socratesAberturaSvg from './assets/socrates_abertura.svg?raw';
import socratesCestasSvg from './assets/socrates_cestas_colorir.svg?raw';
import socratesParmenidesSvg from './assets/socrates_parmenides_viva.svg?raw';
import reneMd from './livros/o-sonho-do-menino-rene.md?raw';
import reneAberturaSvg from './assets/rene_abertura.svg?raw';
import reneColorirSvg from './assets/rene_colorir.svg?raw';
import reneMagoSvg from './assets/rene_mago_sonho.svg?raw';

// Fábulas de Esopo — agora também com pintura e quebra-cabeça.
import leaoRatinhoMd from './livros/o-leao-e-o-ratinho.md?raw';
import raposaUvasMd from './livros/a-raposa-e-as-uvas.md?raw';
import ventoSolMd from './livros/o-vento-e-o-sol.md?raw';
import leaoSvg from './assets/colecao01-leao.svg?raw';
import uvasSvg from './assets/colecao01-uvas.svg?raw';
import ventoSolSvg from './assets/colecao01-vento-sol.svg?raw';

const gerados = [...gerarAlfabetos(), gerarNumeros()];

export const livros: Livro[] = [
  carregarLivro('lebre-e-tartaruga', lebreMd),
  carregarLivro('o-pequeno-principe', ppMd),
  carregarLivro('o-que-depende-de-mim', ninaMd),
  carregarLivro('socrates-e-as-duas-cestas', socratesMd),
  carregarLivro('o-sonho-do-menino-rene', reneMd),
  carregarLivro('o-leao-e-o-ratinho', leaoRatinhoMd),
  carregarLivro('a-raposa-e-as-uvas', raposaUvasMd),
  carregarLivro('o-vento-e-o-sol', ventoSolMd),
  ...livrosPrimeirasAventuras,
  ...livrosBosquesCastelos,
  ...gerados.map((g) => g.livro),
  ...enfeitadas.map(g => g.livro),
];

// arquivo declarado no front matter → conteúdo SVG
export const arquivosAssets: Record<string, string> = {
  'lebre_colorir.svg': lebreColorirSvg,
  'nina_colorir.svg': ninaColorirSvg,
  'nina_chuva_viva.svg': ninaChuvaVivaSvg,
  'nina_abertura.svg': ninaAberturaSvg,
  'pp_abertura.svg': ppAberturaSvg,
  'pp_jiboia_colorir.svg': ppJiboiaSvg,
  'socrates_abertura.svg': socratesAberturaSvg,
  'socrates_cestas_colorir.svg': socratesCestasSvg,
  'socrates_parmenides_viva.svg': socratesParmenidesSvg,
  'rene_abertura.svg': reneAberturaSvg,
  'rene_colorir.svg': reneColorirSvg,
  'rene_mago_sonho.svg': reneMagoSvg,
  'colecao01-leao.svg': leaoSvg,
  'colecao01-uvas.svg': uvasSvg,
  'colecao01-vento-sol.svg': ventoSolSvg,
  ...assetsPrimeirasAventuras,
  ...assetsBosquesCastelos,
  ...Object.assign({}, ...gerados.map((g) => g.arquivos)),
};

for (const { fichas } of enfeitadas) {
  for (const f of fichas) Object.defineProperty(arquivosAssets, f.arquivo, { enumerable: true, get: () => f.svg });
}

// Imagens raster (PNG/JPG/WebP) — para ilustrações que não são SVG.
// Adicionar depois do livro pronto é só: 1) colocar o arquivo em assets/,
// 2) importar aqui com ?url, 3) registrar abaixo, 4) declarar no front
// matter (tipo "ilustracao", arquivo: "nome.png") e ancorar {{img:id}}
// em qualquer ponto do texto — quantas quiser por capítulo.
// Ex.:  import foto01 from './assets/foto01.png?url';
export const arquivosImagens: Record<string, string> = {
  // 'foto01.png': foto01,
};

export function obterLivro(id: string): Livro | undefined {
  return livros.find((l) => l.id === id);
}
