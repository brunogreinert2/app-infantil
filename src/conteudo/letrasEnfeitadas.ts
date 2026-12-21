// Os livros e a oficina usam as mesmas matrizes. Só desenhamos a página
// quando ela é pedida pelo leitor, pela pintura ou pela impressão.
import { carregarLivro } from '../motor/frontmatter';
import { COLECOES, gerarCapitulares, type Colecao } from '../geradores/capitulares';

const convites: Record<Colecao, string> = {
  vivario: 'No jardim do Vivário, folhas e ramos fazem companhia às letras. Que cor teria o seu jardim?',
  catedral: 'Imagine a luz passando por um vitral. Que cores você escolheria para cada pedacinho da letra?',
  konigsberg: 'Imagine uma pena mergulhada na tinta. Siga com o dedo os traços finos e os traços grossos de cada letra.',
};

export const enfeitadas = (Object.keys(COLECOES) as Colecao[]).map((colecao) => {
  const { nome, tema } = COLECOES[colecao];
  const titulo = 'Letras enfeitadas · ' + tema;
  const fichas = gerarCapitulares(colecao);
  const linhas = [
    '---', 'titulo: "' + titulo + '"', 'faixa_etaria: "5-8"', 'nivel_leitura: "iniciante"', 'tema_padrao: "arco-iris"', 'assets:',
    ...fichas.flatMap(f => ['  - id: "' + f.id + '"', '    tipo: "colorir"', '    arquivo_interativo: "' + f.arquivo + '"']),
    'quiz:', '  - pergunta: "O que é uma capitular?"',
    '    alternativas: ["Uma letra grande no início de um texto", "Um ponto no fim da frase", "Uma página em branco"]',
    '    correta: 0', '    nivel: "capitulo"', '    explicacao: "Uma capitular pode abrir uma história com uma letra cheia de enfeites."',
    '---', '', '# ' + titulo, '', 'Coleção ' + nome + '. ' + convites[colecao], '',
  ];
  for (const f of fichas) {
    linhas.push('## ' + f.titulo, '', f.id === 'tabela'
      ? 'Uma letra grande no começo de um texto se chama capitular. Aqui estão as 26 letras. Pinte, recorte e cole a primeira letra da sua história!'
      : f.titulo + '. Encontre a letra no desenho. Que outra palavra começa assim?', '', '{{img:' + f.id + '}}', '');
  }
  return { livro: carregarLivro('capitulares-' + colecao, linhas.join('\n')), fichas };
});
