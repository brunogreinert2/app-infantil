export interface Progresso {
  posicaoAtual?: string;
  status?: 'em_andamento' | 'concluido';
  abertoEm?: number;
}

/** Os perfis antigos não têm data. Em caso de empate vale a ordem da
 * coleção. Sem leitura em andamento, oferecer o primeiro livro por ler. */
export function escolherDestaque(progressos: ReadonlyMap<string, Progresso | null>): string | undefined {
  let emLeitura: string | undefined;
  let maisRecente = -1;
  let porLer: string | undefined;
  for (const [id, progresso] of progressos) {
    if (!progresso) porLer ??= id;
    else if (progresso.status !== 'concluido' && (progresso.abertoEm ?? 0) > maisRecente) {
      emLeitura = id;
      maisRecente = progresso.abertoEm ?? 0;
    }
  }
  return emLeitura ?? porLer ?? progressos.keys().next().value;
}
