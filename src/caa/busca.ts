// A BUSCA DA PRANCHA (pedido do Bruno, 2026-12-08: "fica mais fácil
// procurar"). Parte pura, sem tela: a tela (telaPrancha.ts) só desenha.

import type { CasaCaa, ConjuntoCaa } from './modelo';

/** Sem acento, sem maiúscula: "música" acha MÚSICA, "acao" acha AÇÕES. */
export function semAcento(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
}

/**
 * As casas de TODAS as pranchas do conjunto cuja palavra tem o que se
 * escreveu (sem acento, sem maiúscula). A mesma palavra com o mesmo desenho
 * aparece uma vez só (EU está na Início e em Pessoas). As que começam com o
 * que se escreveu vêm primeiro; as pastas também, para abrir a prancha.
 */
export function buscarCasas(conjunto: ConjuntoCaa, texto: string, maximo = 48): CasaCaa[] {
  const q = semAcento(texto);
  if (!q) return [];
  const vistas = new Set<string>();
  const comeca: CasaCaa[] = [];
  const contem: CasaCaa[] = [];
  for (const p of conjunto.pranchas) {
    for (const casa of p.casas) {
      if (!casa.rotulo) continue;
      const palavra = semAcento(casa.rotulo);
      const fala = semAcento(casa.fala ?? '');
      if (!palavra.includes(q) && !fala.includes(q)) continue;
      const chave = `${casa.abre ?? ''}|${casa.pictograma ?? casa.imagem ?? ''}|${palavra}`;
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      (palavra.startsWith(q) || palavra.split(/\s+/).some((w) => w.startsWith(q)) ? comeca : contem).push(casa);
    }
  }
  return [...comeca, ...contem].slice(0, maximo);
}
