// O painel lateral só precisa dos nomes e pictogramas. Os geradores
// e as gravuras das folhas podem esperar até a abertura da oficina.
export type JogoDaCrianca = 'caca' | 'cruzadinha' | 'sudoku' | 'labirinto' | 'contas' | 'memoria';

/** O nome e o desenho de cada jogo (ICONES_DOS_JOGOS, no traço da prancha). */
export const JOGOS_DA_CRIANCA: Record<JogoDaCrianca, { nome: string; icone: string }> = {
  caca: { nome: 'Caça-palavras', icone: 'jogo-caca' },
  cruzadinha: { nome: 'Cruzadinha', icone: 'jogo-cruzadinha' },
  sudoku: { nome: 'Sudoku', icone: 'jogo-sudoku' },
  labirinto: { nome: 'Labirinto', icone: 'jogo-labirinto' },
  contas: { nome: 'Contas', icone: 'jogo-contas' },
  memoria: { nome: 'Memória', icone: 'jogo-memoria' },
};
