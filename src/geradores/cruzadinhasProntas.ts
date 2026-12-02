// CRUZADINHAS PRONTAS (pedido do Bruno, 2026-11-18): quem escreve a palavra e
// a dica é quem monta; a criança sozinha ou monta uma nova, ou joga a do
// exemplo — com a resposta escrita ali do lado ("cola na prova"). Com o
// banco, ela joga sem ver as palavras, e «Outra cruzadinha» passa para a
// próxima, NA ORDEM (nada sorteado: a mesma lista, a mesma sequência).
//
// Vocabulário do dia a dia de 6 a 9 anos, dicas curtas e concretas. Conteúdo
// nosso. Cada tema foi conferido por teste: todas as palavras cabem na grade.
//
// Desde 2026-11-19 os mesmos temas servem também o CAÇA-PALAVRAS da tela
// Jogos (a da criança, na barra lateral): uma lista, dois jogos.

// Desde 2026-12-02 os temas vêm de src/conteudo/assuntos.ts: os MESMOS temas,
// palavras e desenhos da prancha de comunicação. Aqui só se lê a lista.

import { TEMAS_COMUNS } from '../conteudo/assuntos';
import type { ItemCruzadinha } from './cruzadinha';

export interface CruzadinhaPronta {
  id: string;
  tema: string;
  /** o desenho do botão do tema (chave em PICTOGRAMAS, o mesmo da pasta da prancha) */
  pictograma: string;
  itens: ItemCruzadinha[];
}

/** SÓ ACRESCENTAR NO FIM (em assuntos.ts): o id de cada uma pode estar guardado num aparelho. */
export const CRUZADINHAS_PRONTAS: CruzadinhaPronta[] = TEMAS_COMUNS.map((t) => ({
  id: t.id,
  tema: t.nome,
  pictograma: t.pictograma,
  // a palavra que fica só na prancha (EU, IR) não entra na grade
  itens: t.palavras.filter((x) => !x.soNaPrancha).map((x) => ({ palavra: x.palavra, dica: x.dica })),
}));

/** O texto do formulário (uma por linha: PALAVRA: dica). */
export const textoDaPronta = (p: CruzadinhaPronta): string => p.itens.map((x) => `${x.palavra}: ${x.dica}`).join('\n');

/** A pronta seguinte, em ordem (depois da última, volta à primeira). */
export function proximaPronta(id?: string): CruzadinhaPronta {
  const i = CRUZADINHAS_PRONTAS.findIndex((p) => p.id === id);
  return CRUZADINHAS_PRONTAS[(i + 1) % CRUZADINHAS_PRONTAS.length];
}
