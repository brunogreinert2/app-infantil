// Estante de livros. O destaque é um atalho adicional. Cada livro continua
// no mesmo lugar na coleção, inclusive durante a leitura.

import { armazenamento } from '../armazenamento/armazenamento';
import { comIcone, ICONE, icone, iconeDaPasta, iconeDoLivro } from './iconesDoMenu';
import { creditoDoAutor } from '../conteudo/credito';
import { ehColecao, matriz } from '../geradores/capitulares';
import { arquivosAssets, livros } from '../conteudo/catalogo';
import { PASTAS, PASTA_PADRAO, acharPasta, secoesDaPasta, todasAsPastas } from '../conteudo/pastas';
import type { Livro } from '../motor/tipos';
import { perfilAtivo } from '../perfis/perfis';
import { abasDaEstante, type AbasDaEstante } from './abasDaEstante';
import { barraTopo, el } from './comum';
import { escolherDestaque, type Progresso } from './destaqueEstante';

interface Navegacao extends AbasDaEstante {
  perfis: () => void;
  aparencia: () => void;
  leitura: (livro: Livro, retomar: boolean) => void;
}

// Um <img> isola os ids das regiões de pintar, mesmo quando o mesmo
// desenho aparece no destaque e na coleção. Só usamos arte do acervo.
function ilustracao(livro: Livro): HTMLImageElement | null {
  const arquivo = livro.metadados.assets?.find((a) => a.tipo === 'colorir')?.arquivo_interativo;
  const colecao = livro.id.replace(/^capitulares-/, '');
  const svg = ehColecao(colecao) ? matriz(colecao, 'A') : arquivo && arquivosAssets[arquivo];
  if (!svg) return null;
  const img = el('img', 'arte-estante');
  img.alt = '';
  img.loading = 'lazy';
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return img;
}

function destaque(livro: Livro, retomar: boolean, nav: Navegacao): HTMLElement {
  const botao = el('button', 'destaque-livro');
  botao.type = 'button';
  const texto = el('span', 'chamada-livro');
  const legenda = retomar ? 'Onde você parou' : 'Para ler hoje';
  texto.append(
    comIcone(el('span', 'legenda-livro'), iconeDoLivro(livro.id), legenda, 'solto'),
    el('span', 'nome-destaque', livro.metadados.titulo),
    comIcone(el('span', 'acao-livro'), ICONE.continuar, retomar ? 'Continuar' : 'Abrir livro', 'solto'),
  );
  botao.append(texto, ilustracao(livro) ?? icone(iconeDoLivro(livro.id), 'solto', 'arte-estante'));
  botao.addEventListener('click', () => nav.leitura(livro, retomar));
  return botao;
}

function cartaoLivro(livro: Livro, progresso: Progresso | null, historia: boolean, nav: Navegacao): HTMLElement {
  const cartao = el('button', 'cartao-livro');
  cartao.type = 'button';
  const capa = el('span', 'capa-estante');
  const arte = (historia || livro.id.startsWith('capitulares-')) && ilustracao(livro);
  if (arte) capa.appendChild(arte);
  capa.appendChild(icone(iconeDoLivro(livro.id), 'solto', 'capa-picto'));
  cartao.append(capa, el('span', 'titulo-livro', livro.metadados.titulo));
  if (livro.metadados.autor_original) {
    cartao.appendChild(el('span', 'autor-livro', creditoDoAutor(livro.metadados)));
  }
  const lido = progresso?.status === 'concluido';
  if (progresso) {
    cartao.appendChild(comIcone(el('span', 'selo-status'),
      lido ? ICONE.lido : ICONE.continuar, lido ? 'Lido' : 'Continuar', 'solto'));
  }
  cartao.addEventListener('click', () => nav.leitura(livro, !!progresso && !lido));
  return cartao;
}

export async function montarTelaEstante(raiz: HTMLElement, idPasta: string, nav: Navegacao): Promise<void> {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-estante';
  const pasta = acharPasta(idPasta) ?? acharPasta(PASTA_PADRAO)!;
  const deFora = PASTAS.find((f) => f === pasta || todasAsPastas(f.filhas).includes(pasta)) ?? pasta;
  const barra = barraTopo({
    titulo: pasta.rotulo,
    icone: iconeDaPasta(pasta.id),
    aoTrocarPerfil: nav.perfis,
    aoAparencia: nav.aparencia,
  });
  raiz.appendChild(barra);

  const perfil = perfilAtivo().id;
  const porId = new Map(livros.map((l) => [l.id, l]));
  const secoes = secoesDaPasta(pasta, [...porId.keys()]);
  const ids = secoes.flatMap((secao) => secao.livros);
  const progressos = new Map(await Promise.all(ids.map(async (id) =>
    [id, await armazenamento.obter<Progresso>(`${perfil}:progresso:${id}`)] as const)));
  if (barra.parentElement !== raiz) return; // já saiu desta tela

  if (pasta.id === 'historias') {
    const id = escolherDestaque(progressos);
    if (id) {
      const progresso = progressos.get(id);
      raiz.appendChild(destaque(porId.get(id)!, !!progresso && progresso.status !== 'concluido', nav));
    }
  }
  raiz.appendChild(abasDaEstante(deFora.id, nav));

  for (const secao of secoes) {
    const grupo = el('section', 'colecao-estante');
    if (secoes.length > 1 || secao.pasta !== pasta) {
      const titulo = comIcone(el('h2', 'titulo-secao titulo-pasta'), iconeDaPasta(secao.pasta.id), secao.pasta.rotulo, 'solto');
      titulo.id = 'colecao-' + secao.pasta.id;
      grupo.setAttribute('aria-labelledby', titulo.id);
      grupo.appendChild(titulo);
    }
    const grade = el('div', 'grade-livros');
    for (const id of secao.livros) {
      grade.appendChild(cartaoLivro(porId.get(id)!, progressos.get(id) ?? null, deFora.id === 'historias', nav));
    }
    grupo.appendChild(grade);
    raiz.appendChild(grupo);
  }
}
