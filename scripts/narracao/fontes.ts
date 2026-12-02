// Todas as falas que o app manda para falar(), tiradas das MESMAS listas que
// as telas usam. Roda no Node pelo Vite (ver roteiro.mjs), nunca no app.
//
// Cada fala vem com um GRUPO, para gravar por partes (primeiro o que a
// apresentação mostra, depois o resto). Se uma tela nova passar a falar,
// é aqui que a lista dela entra.

import { livros } from '../../src/conteudo/catalogo';
import { CRUZADINHAS_PRONTAS } from '../../src/geradores/cruzadinhasProntas';
import { FIGURAS_DA_MEMORIA } from '../../src/geradores/jogosDeMesa';
import { CATALOGO } from '../../src/conteudo/lerOMundo';
import { pedacosDe, paraFalar } from '../../src/conteudo/lerOMundoNaTela';
import { MATIZES } from '../../src/canvas/cores';
import { fatiar } from '../../src/tts';

export interface Fala {
  grupo: string;
  texto: string;
}

export function todasAsFalas(): Fala[] {
  const falas: Fala[] = [];
  const pôr = (grupo: string, texto: string) => {
    if (texto.trim()) falas.push({ grupo, texto: texto.trim() });
  };

  // Caça-palavras e cruzadinha: a palavra como está na lista (telaJogo.ts)
  for (const tema of CRUZADINHAS_PRONTAS) {
    for (const item of tema.itens) pôr(`jogos-${tema.id}`, item.palavra);
  }

  // Memória «figura e palavra»: a palavra em minúsculas (telaJogo.ts)
  for (const [, palavra] of FIGURAS_DA_MEMORIA) pôr('jogos-memoria', palavra.toLocaleLowerCase('pt-BR'));

  // Ler o Mundo: a palavra inteira e cada sílaba (telaLerOMundo.ts)
  for (const grupo of CATALOGO) {
    for (const p of grupo.palavras) {
      pôr(`ler-o-mundo-${grupo.id}`, paraFalar(p.palavra));
      if (p.silabas?.length) for (const s of pedacosDe(p)) pôr('ler-o-mundo-silabas', paraFalar(s));
    }
  }

  // Colorir: o nome de cada tom (telaColorir.ts, «falar as cores»)
  for (const m of MATIZES) for (const t of m.tons) pôr('cores', t.nome);

  // Histórias: o mesmo corte de «Ouvir a história» (telaLeitura.ts) — título
  // e parágrafos até «Para os adultos que leem junto», fatiados como a voz
  // fatia. Cada fatia é uma gravação; o app acha uma por uma.
  for (const livro of livros) {
    if (livro.id.startsWith('alfabeto') || livro.id === 'numeros') continue;
    for (const no of livro.nos) {
      if (no.tipo === 'cabecalho') {
        if (no.texto === 'Para os adultos que leem junto') break;
        for (const f of fatiar(no.texto)) pôr(`historia-${livro.id}`, f);
      } else if (no.tipo === 'paragrafo' || no.tipo === 'bloco') {
        for (const f of fatiar(no.texto)) pôr(`historia-${livro.id}`, f);
      }
    }
  }

  return falas;
}
