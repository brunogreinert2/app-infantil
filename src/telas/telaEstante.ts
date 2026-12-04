// Estante de livros. Mostra status de leitura por perfil
// (continuar de onde parou — posicao_atual, spec 8.4/8.6).

import { armazenamento } from '../armazenamento/armazenamento';
import { comIcone, ICONE, icone, iconeDaPasta, iconeDoLivro } from './iconesDoMenu';
import { creditoDoAutor } from '../conteudo/credito';
import { livros } from '../conteudo/catalogo';
import { PASTAS, PASTA_PADRAO, acharPasta, secoesDaPasta, todasAsPastas } from '../conteudo/pastas';
import type { Livro } from '../motor/tipos';
import { perfilAtivo } from '../perfis/perfis';
import { abasDaEstante } from './abasDaEstante';
import { barraTopo, el } from './comum';


export async function montarTelaEstante(
  raiz: HTMLElement,
  idPasta: string,
  nav: {
    perfis: () => void;
    aparencia: () => void;
    leitura: (livro: Livro) => void;
    anotacoes: () => void;
    pinturas: () => void;
    pasta: (id: string) => void;
    /** 🎮 Jogos (só com a oficina ligada) */
    jogos?: () => void;
    /** 🧮 Calculadora (só com a oficina ligada) */
    calculadora?: () => void;
  },
): Promise<void> {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-estante';

  const pasta = acharPasta(idPasta) ?? acharPasta(PASTA_PADRAO)!;
  // a pasta de fora a que esta pertence (para marcar a aba certa)
  const deFora = PASTAS.find((f) => f === pasta || todasAsPastas(f.filhas).includes(pasta)) ?? pasta;

  raiz.appendChild(
    barraTopo({
      titulo: pasta.rotulo,
      icone: iconeDaPasta(pasta.id),
      aoTrocarPerfil: nav.perfis,
      aoAparencia: nav.aparencia,
    }),
  );

  // --- as pastas de fora, sempre no mesmo lugar, a um toque ---
  raiz.appendChild(abasDaEstante(deFora.id, nav));

  const p = perfilAtivo();
  const porId = new Map(livros.map((l) => [l.id, l]));
  const secoes = secoesDaPasta(pasta, livros.map((l) => l.id));

  for (const secao of secoes) {
    // uma pasta só não precisa repetir o nome que já está na barra
    if (secoes.length > 1 || secao.pasta !== pasta) {
      const titulo = comIcone(el('h2', 'titulo-secao titulo-pasta'), iconeDaPasta(secao.pasta.id), secao.pasta.rotulo, 'solto');
      raiz.appendChild(titulo);
    }
    const grade = el('div', 'grade-livros');
    for (const id of secao.livros) {
      const livro = porId.get(id)!;
      const progresso = await armazenamento.obter<{ posicaoAtual?: string; status?: string }>(
        `${p.id}:progresso:${livro.id}`,
      );

      const cartao = el('button', 'cartao-livro');
      cartao.appendChild(icone(iconeDoLivro(livro.id), 'pasta', 'capa-picto'));
      cartao.appendChild(el('span', 'titulo-livro', livro.metadados.titulo));
      if (livro.metadados.autor_original) {
        cartao.appendChild(el('span', 'autor-livro', creditoDoAutor(livro.metadados)));
      }
      const [chave, rotulo] =
        progresso?.status === 'concluido' ? [ICONE.lido, 'Lido'] : progresso ? [ICONE.continuar, 'Continuar'] : [ICONE.novo, 'Novo'];
      cartao.appendChild(comIcone(el('span', 'selo-status'), chave, rotulo, 'solto'));
      cartao.addEventListener('click', () => nav.leitura(livro));
      grade.appendChild(cartao);
    }
    raiz.appendChild(grade);
  }
}
