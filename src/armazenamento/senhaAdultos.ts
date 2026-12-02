// Senha dos adultos (pedido do Bruno, 2026-12-02): a porta da área dos
// adultos pedia só uma conta de multiplicação, que provou o ponto — uma
// criança de 7 anos não a resolve na hora. Mas o Davi (9) já sabe a tabuada,
// e cada pai ou professor tem a sua turma. Agora o adulto pode criar uma
// senha própria; sem senha criada, a conta continua sendo a porta.
//
// A senha nunca é guardada: guarda-se um resumo (PBKDF2-SHA-256 com sal), que
// não dá para desfazer. Fica neste aparelho, como todo o resto (e vai junto
// na cópia de segurança, que é do aparelho inteiro).
//
// Esta parte é só conta e armazenamento — a tela é de telaConfiguracoes.ts.

import { armazenamento } from './armazenamento';

export const CHAVE_SENHA = 'adultos:senha';
export const TAMANHO_MINIMO = 4;
const ITERACOES = 100_000;

export interface SenhaGuardada {
  versao: 1;
  /** sal aleatório, em base64 */
  sal: string;
  /** PBKDF2-SHA-256(senha, sal), em base64 */
  resumo: string;
  iteracoes: number;
  /** lembrete escrito pelo próprio adulto (opcional) */
  dica?: string;
}

function paraBase64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function deBase64(texto: string): Uint8Array {
  const s = atob(texto);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

/** O navegador só dá a criptografia em endereço seguro (https ou localhost). */
export function senhaDisponivel(): boolean {
  return typeof crypto !== 'undefined' && !!crypto.subtle;
}

async function resumir(senha: string, sal: Uint8Array, iteracoes: number): Promise<string> {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: sal as BufferSource, iterations: iteracoes },
    chave,
    256,
  );
  return paraBase64(new Uint8Array(bits));
}

/** Monta o que se guarda, a partir da senha digitada. Não grava nada. */
export async function prepararSenha(senha: string, dica?: string): Promise<SenhaGuardada> {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const guardada: SenhaGuardada = {
    versao: 1,
    sal: paraBase64(sal),
    resumo: await resumir(senha, sal, ITERACOES),
    iteracoes: ITERACOES,
  };
  const d = dica?.trim();
  if (d) guardada.dica = d;
  return guardada;
}

/** Confere uma tentativa contra o que está guardado. */
export async function senhaConfere(tentativa: string, guardada: SenhaGuardada): Promise<boolean> {
  const resumo = await resumir(tentativa, deBase64(guardada.sal), guardada.iteracoes);
  // comprimentos iguais (base64 de 32 bytes); compara tudo, sem sair cedo
  let diferenca = resumo.length ^ guardada.resumo.length;
  for (let i = 0; i < resumo.length; i++) diferenca |= resumo.charCodeAt(i) ^ guardada.resumo.charCodeAt(i);
  return diferenca === 0;
}

/** Por que uma senha nova não serve (ou null, se serve). */
export function problemaDaSenha(senha: string, repetida: string): string | null {
  if (senha.length < TAMANHO_MINIMO) return `A senha precisa de pelo menos ${TAMANHO_MINIMO} letras ou números.`;
  if (senha !== repetida) return 'As duas senhas não são iguais. Digite de novo.';
  return null;
}

/** Só aceita o formato que este app grava; qualquer outra coisa conta como "sem senha". */
export function senhaValida(bruto: unknown): bruto is SenhaGuardada {
  if (!bruto || typeof bruto !== 'object') return false;
  const s = bruto as Partial<SenhaGuardada>;
  return (
    s.versao === 1 &&
    typeof s.sal === 'string' &&
    typeof s.resumo === 'string' &&
    typeof s.iteracoes === 'number' &&
    s.iteracoes > 0 &&
    (s.dica === undefined || typeof s.dica === 'string')
  );
}

export async function lerSenha(): Promise<SenhaGuardada | null> {
  const bruto = await armazenamento.obter<unknown>(CHAVE_SENHA);
  return senhaValida(bruto) ? bruto : null;
}

export async function gravarSenha(senha: string, dica?: string): Promise<void> {
  await armazenamento.definir(CHAVE_SENHA, await prepararSenha(senha, dica));
}

export async function apagarSenha(): Promise<void> {
  await armazenamento.remover(CHAVE_SENHA);
}

// Porta aberta (pedido do Bruno, 2026-12-02: «bota uma opção de tirar a trava
// parental, eu to ficando perito na tabuada»). Ligada nos Ajustes, a área dos
// adultos abre sem conta nem senha NESTE aparelho — o celular do professor,
// que não fica na mão das crianças. Desligada (o padrão), volta a porta de
// sempre.
export const CHAVE_PORTA_ABERTA = 'adultos:portaAberta';

export async function portaAberta(): Promise<boolean> {
  return (await armazenamento.obter<unknown>(CHAVE_PORTA_ABERTA)) === true;
}

export async function definirPortaAberta(aberta: boolean): Promise<void> {
  if (aberta) await armazenamento.definir(CHAVE_PORTA_ABERTA, true);
  else await armazenamento.remover(CHAVE_PORTA_ABERTA);
}
