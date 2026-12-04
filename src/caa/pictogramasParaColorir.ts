import { NOMES_DOS_PICTOGRAMAS } from './pictogramas';
import { NOMES_DO_MENU } from './pictogramasDoMenu';
import { NOMES_RODADA_4 } from './pictogramasRodada4';

const arquivos = import.meta.glob<string>('./colorir/*.svg', { eager: true, query: '?raw', import: 'default' });
const desenhos = new Map(Object.entries(arquivos).map(([arquivo, svg]) => {
  const chave = arquivo.slice('./colorir/'.length, -'.svg'.length);
  // O grupo herda o traço da arte, também quando entra num cartão pequeno.
  const grupo = svg.trim().replace(/^<svg\b([^>]*)>/, (_, atributos: string) =>
    '<g data-pictograma-colorir="1"' + atributos.replace(/\s(?:xmlns|width|height|viewBox)="[^"]*"/g, '') + '>',
  ).replace(/<\/svg>$/, '</g>');
  return [chave, grupo] as const;
}));

const jogos: Record<string, string> = {
  'jogo-caca': 'Caça-palavras', 'jogo-cruzadinha': 'Cruzadinha', 'jogo-sudoku': 'Sudoku',
  'jogo-labirinto': 'Labirinto', 'jogo-contas': 'Contas', 'jogo-memoria': 'Memória',
};

export const nomesParaColorir = Object.fromEntries([...desenhos.keys()].map((chave) => {
  const nome = NOMES_DOS_PICTOGRAMAS[chave] ?? jogos[chave] ?? NOMES_DO_MENU[chave] ?? NOMES_RODADA_4[chave] ?? chave;
  return [chave, nome[0].toLocaleUpperCase('pt-BR') + nome.slice(1)] as const;
}).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR')));

export function desenhoParaColorir(chave: string, copia = 1): string | undefined {
  const desenho = desenhos.get(chave);
  if (!desenho) return undefined;
  return desenho.replace(/ id="regiao-([^"]+)"/g, ` id="regiao-${chave}-${copia}-$1"`);
}
