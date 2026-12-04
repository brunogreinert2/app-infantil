// Perfis por criança num único aparelho (ESPECIFICACAO.md 8.5/8.6).
// O app SEMPRE abre na seleção de perfil; o perfil ativo vive só em memória.

import { armazenamento } from '../armazenamento/armazenamento';
import { apagarTextosDoPerfil } from '../armazenamento/textos';

export interface Perfil {
  id: number;
  nome: string;
  avatar: string;      // emoji/letra grande — seleção puramente visual
  faixaEtaria: string; // casa com faixa_etaria do front matter
}

let ativo: Perfil | null = null;

/**
 * Lista os leitores deste aparelho. Vem VAZIA na primeira visita.
 *
 * Já houve aqui uma semente com o Theo e o Davi, de quando o app rodava só na
 * nossa casa. Com o app publicado em historinhas.app.br, quem chega encontraria
 * os nomes de duas crianças reais na primeira tela — e ainda por cima teria de
 * apagá-los para usar o app. A tela de perfis passou a tratar a lista vazia
 * como o que ela é: um convite para criar o primeiro leitor.
 *
 * Quem já usava não perde nada: a lista deles está gravada no aparelho desde a
 * primeira vez que abriram, e é ela que responde aqui.
 */
export async function listarPerfis(): Promise<Perfil[]> {
  return (await armazenamento.obter<Perfil[]>('perfis')) ?? [];
}

export function definirPerfilAtivo(p: Perfil): void {
  ativo = p;
}

export function perfilAtivo(): Perfil {
  if (!ativo) throw new Error('Nenhum perfil ativo — a tela de perfis deve vir primeiro');
  return ativo;
}

/** Volta para a porta de entrada: ninguém escolhido (a aparência passa a ser a do aparelho). */
export function sairDoPerfil(): void {
  ativo = null;
}

export function temPerfilAtivo(): boolean {
  return ativo !== null;
}

// ---------- gestão de perfis (tela de ajustes, atrás da trava parental) ----------

// Os avatares são pictogramas (rodada 4, 2026-12-04): a CHAVE do desenho.
// 'alfabeto-grego' não é avatar: é a porta para as letras gregas, uma por uma
// (grego-alfa-maiuscula, grego-omega-minuscula…), que o formulário abre.
export const AVATARES = [
  'dinossauro', 'alfabeto-grego', 'coruja', 'foguete', 'tartaruga', 'unicornio', 'bola', 'cores',
  'gato', 'cachorro', 'estrela', 'melancia', 'robo', 'urso', 'guitarra',
];

/** O que era emoji antes da rodada 4 vira o desenho; o perfil guardado não muda. */
const AVATAR_ANTIGO: Record<string, string> = {
  '🦖': 'dinossauro', 'Ω': 'grego-omega-maiuscula', 'π': 'grego-pi-minuscula', '🦉': 'coruja',
  '🚀': 'foguete', '🐢': 'tartaruga', '🦄': 'unicornio', '⚽': 'bola', '🎨': 'cores', '🐱': 'gato',
  '🐶': 'cachorro', '🌟': 'estrela', '🍉': 'melancia', '🤖': 'robo', '🧸': 'urso', '🎸': 'guitarra',
};

export function chaveDoAvatar(avatar: string): string {
  return AVATAR_ANTIGO[avatar] ?? avatar;
}

export function avatarEhGrego(avatar: string): boolean {
  return chaveDoAvatar(avatar).startsWith('grego-');
}

export const FAIXAS = ['4-6', '6-8', '9-11', '12+'];

export async function criarPerfil(nome: string, avatar: string, faixaEtaria: string): Promise<Perfil> {
  const lista = await listarPerfis();
  const novo: Perfil = {
    id: Math.max(0, ...lista.map((p) => p.id)) + 1,
    nome,
    avatar,
    faixaEtaria,
  };
  await armazenamento.definir('perfis', [...lista, novo]);
  return novo;
}

export async function atualizarPerfil(perfil: Perfil): Promise<void> {
  const lista = await listarPerfis();
  await armazenamento.definir(
    'perfis',
    lista.map((p) => (p.id === perfil.id ? perfil : p)),
  );
  if (ativo?.id === perfil.id) ativo = perfil;
}

// Exclui o perfil E todos os dados dele (progresso, quiz, colorir, conquistas).
export async function excluirPerfil(id: number): Promise<void> {
  const lista = await listarPerfis();
  await armazenamento.definir('perfis', lista.filter((p) => p.id !== id));
  for (const chave of await armazenamento.chaves(`${id}:`)) {
    await armazenamento.remover(chave);
  }
  await apagarTextosDoPerfil(id); // os textos moram em outro lugar (IndexedDB)
  if (ativo?.id === id) ativo = null;
}
