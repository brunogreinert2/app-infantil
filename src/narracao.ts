// NARRAÇÃO GRAVADA — o pacote de vozes feitas no VoiceStudio (príncipe,
// princesa…). Este módulo só ACHA a gravação; quem toca, e quem cai na voz
// sintética quando não há gravação, é o falar() de tts.ts.
//
// No servidor:
//   narracao/vozes.json           ["princesa", "principe"]
//   narracao/<voz>/indice.json    { "telhado": "telhado-1w90i5g.mp3", ... }
//   narracao/<voz>/*.mp3
// Tudo isso sai de scripts/narracao/ (roteiro.mjs e gravar.ps1). Ver
// docs/NARRACAO.md.
//
// Qual voz conta a história é do APARELHO (`aparelho:narrador`), como a voz
// sintética. Se a voz escolhida ainda não gravou uma fala, vale a gravação
// de outra voz do pacote antes de cair no TTS: gravado é sempre melhor.

import { armazenamento } from './armazenamento/armazenamento';
import { chaveDaFala, registrarNarracao } from './tts';

const PASTA = 'narracao';
const CHAVE_DO_NARRADOR = 'aparelho:narrador';

/** voz → (chave da fala → arquivo) */
const indices = new Map<string, Record<string, string>>();
let narrador: string | null = null;
const ouvintes = new Set<() => void>();

/** As vozes gravadas que chegaram (na ordem de vozes.json). */
export function narradores(): string[] {
  return [...indices.keys()];
}

/** A voz gravada preferida; null = a primeira que tiver a fala. */
export function narradorEscolhido(): string | null {
  return narrador;
}

export async function escolherNarrador(voz: string | null): Promise<void> {
  narrador = voz;
  ouvintes.forEach((cb) => cb());
  await armazenamento.definir(CHAVE_DO_NARRADOR, voz);
}

/** Avisa quando as vozes gravadas chegam ou a escolha muda. Devolve o "desligar". */
export function aoMudarNarracao(cb: () => void): () => void {
  ouvintes.add(cb);
  return () => ouvintes.delete(cb);
}

/** Quantas falas a voz tem gravadas (para o seletor mostrar). */
export function quantasGravadas(voz: string): number {
  return Object.keys(indices.get(voz) ?? {}).length;
}

/** A procura que o falar() usa: síncrona, só olha os índices já carregados. */
export function procurarGravacao(texto: string): string | undefined {
  if (indices.size === 0) return undefined;
  const chave = chaveDaFala(texto);
  const ordem = narrador && indices.has(narrador) ? [narrador, ...narradores().filter((v) => v !== narrador)] : narradores();
  for (const voz of ordem) {
    const arquivo = indices.get(voz)?.[chave];
    if (arquivo) return `${PASTA}/${encodeURIComponent(voz)}/${encodeURIComponent(arquivo)}`;
  }
  return undefined;
}

async function json<T>(caminho: string): Promise<T | undefined> {
  try {
    const r = await fetch(caminho, { cache: 'no-cache' });
    return r.ok ? ((await r.json()) as T) : undefined;
  } catch {
    return undefined; // sem rede e sem cópia guardada: segue só com o TTS
  }
}

/** Chamar uma vez na partida do app. Nunca trava nada: sem pacote, fica o TTS. */
export async function ligarNarracao(): Promise<void> {
  registrarNarracao(procurarGravacao);
  try {
    narrador = (await armazenamento.obter<string | null>(CHAVE_DO_NARRADOR)) ?? null;
  } catch {
    narrador = null;
  }
  const vozes = (await json<string[]>(`${PASTA}/vozes.json`)) ?? [];
  for (const voz of vozes) {
    const indice = await json<Record<string, string>>(`${PASTA}/${encodeURIComponent(voz)}/indice.json`);
    if (indice && Object.keys(indice).length) indices.set(voz, indice);
  }
  ouvintes.forEach((cb) => cb());
}
