// OS PICTOGRAMAS DA PRANCHA NA OFICINA (pedido do Bruno, 2026-12-02): as
// figuras da prancha de comunicação também em «Fazer uma folha», como as da
// rotina — cartas para recortar (a pseudo-memória da apresentação: desvirar
// cinco ou dez cartas e montar uma frase engraçada, na ordem que quiser) e a
// prancha inteira numa folha, colorida pela categoria ou em preto e branco.
//
// As palavras e as categorias vêm do conjunto Essencial (src/caa/padrao.ts):
// a folha diz o mesmo que a prancha da tela. As figuras que só a rotina usa
// formam o grupo «Rotina e casa».

import { CORES_CAA } from '../caa/cores';
import type { CategoriaCaa } from '../caa/modelo';
import { conjuntoEssencial } from '../caa/padrao';
import { NOMES_DOS_PICTOGRAMAS, PICTOGRAMAS } from '../caa/pictogramas';
import { desenhoParaColorir, nomesParaColorir } from '../caa/pictogramasParaColorir';
import { TINTA, ampliada, escrever, folhaNua, n } from './comum';
import { cabecalho, face, gradeDeCartas, paginar, recorte, versoDasCartas, type Folha, type Peca } from './jogosDeMesa';

export interface Pictograma extends Peca {
  categoria: CategoriaCaa;
}

export interface GrupoDePictogramas {
  id: string;
  nome: string;
  itens: Pictograma[];
}

/** Os grupos: as pranchas do Essencial, na ordem dela, e a rotina no fim. */
export function gruposDePictogramas(): GrupoDePictogramas[] {
  const essencial = conjuntoEssencial();
  const usados = new Set<string>();
  const grupos: GrupoDePictogramas[] = essencial.pranchas.map((p) => ({
    id: p.id,
    nome: p.titulo,
    itens: p.casas
      // a casa-pasta só abre outra prancha: no papel ela não é palavra de frase
      .filter((c) => c.pictograma && !c.abre && PICTOGRAMAS[c.pictograma])
      .map((c) => {
        usados.add(c.pictograma!);
        return { texto: c.rotulo, figura: c.pictograma, categoria: c.categoria };
      }),
  }));
  const pastas = new Set(essencial.pranchas.flatMap((p) => p.casas.filter((c) => c.abre).map((c) => c.pictograma)));
  const rotina = Object.keys(PICTOGRAMAS)
    .filter((k) => !usados.has(k) && !pastas.has(k))
    .map((k): Pictograma => ({ texto: (NOMES_DOS_PICTOGRAMAS[k] ?? k).toLocaleUpperCase('pt-BR'), figura: k, categoria: 'acao' }));
  if (rotina.length) grupos.push({ id: 'rotina', nome: 'Rotina e casa', itens: rotina });
  // a prancha Temas só tem pastas: no papel não vira grupo
  return grupos.filter((g) => g.itens.length > 0);
}

export const TODOS = 'todos';

export function pictogramaGrande(chave: string): Folha {
  const desenho = desenhoParaColorir(chave);
  const titulo = nomesParaColorir[desenho ? chave : 'arvore'];
  const corpo = escrever(titulo, 400, 125, 47, 'middle', 700) +
    `<g transform="translate(20 216) scale(7.6)">${desenho ?? desenhoParaColorir('arvore')}</g>`;
  return { titulo, svg: folhaNua(titulo, corpo) };
}

/** Os nomes para o seletor: «Todos» e cada grupo. */
export function nomesDosGrupos(): Record<string, string> {
  const r: Record<string, string> = { [TODOS]: 'Todos os pictogramas' };
  for (const g of gruposDePictogramas()) r[g.id] = `${g.nome} (${g.itens.length})`;
  return r;
}

const escolhidos = (grupo: string): GrupoDePictogramas[] => {
  const todos = gruposDePictogramas();
  const um = todos.filter((g) => g.id === grupo);
  return um.length ? um : todos;
};

/** O fundo da carta: a cor da categoria (chave de Fitzgerald) ou branco. */
const fundo = (p: Pictograma, x: number, y: number, w: number, h: number, cores: boolean): string =>
  cores ? `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${CORES_CAA[p.categoria]}"/>` : '';

export interface OpcoesPictogramas {
  cores: boolean;
  /** folha de verso para a pseudo-memória (cartas viradas para baixo) */
  verso?: boolean;
}

/** Cartas de recortar: 12 por folha (6 na ampliada), com a figura e a palavra. */
export function svgCartasDePictogramasA4(grupo: string, op: OpcoesPictogramas): Folha[] {
  const itens = escolhidos(grupo).flatMap((g) => g.itens);
  const { lado, colunas, porFolha, x0, y0 } = gradeDeCartas();
  const paginas = paginar(itens, porFolha);
  const folhas = paginas.map((pagina, i): Folha => {
    let corpo = cabecalho('Cartas de pictogramas', 'Recorte no tracejado. Vire para baixo, desvire algumas e monte uma frase na ordem que quiser.');
    pagina.forEach((p, k) => {
      const x = x0 + (k % colunas) * lado;
      const y = y0 + Math.floor(k / colunas) * lado;
      corpo += fundo(p, x, y, lado, lado, op.cores) + face(p, x, y, lado, lado, 'ambos');
    });
    corpo += recorte(x0, y0, lado, lado, colunas, Math.ceil(pagina.length / colunas));
    return { titulo: `Pictogramas ${i + 1} de ${paginas.length}`, svg: folhaNua('Cartas de pictogramas', corpo) };
  });
  if (op.verso && folhas.length) folhas.push({ titulo: 'Pictogramas — verso', svg: versoDasCartas() });
  return folhas;
}

/** A prancha inteira, uma folha por grupo, com casas de borda cheia (para plastificar). */
export function svgPranchaDePictogramasA4(grupo: string, op: OpcoesPictogramas): Folha[] {
  const folhas: Folha[] = [];
  for (const g of escolhidos(grupo)) {
    const colunas = ampliada() ? 3 : g.itens.length > 20 ? 5 : 4;
    const folga = 10;
    const lado = (704 - folga * (colunas - 1)) / colunas;
    const porFolha = colunas * Math.max(1, Math.floor((1090 - 120 + folga) / (lado + folga)));
    paginar(g.itens, porFolha).forEach((pagina, i, todas) => {
      let corpo = escrever(g.nome, 48, 66, 34) + `<path d="M48 84H752" stroke="${TINTA}" stroke-width="2"/>`;
      corpo += escrever('Prancha de comunicação: aponte para dizer.', 752, 66, 16, 'end');
      pagina.forEach((p, k) => {
        const x = 48 + (k % colunas) * (lado + folga);
        const y = 110 + Math.floor(k / colunas) * (lado + folga);
        corpo += op.cores ? `<rect x="${n(x)}" y="${n(y)}" width="${n(lado)}" height="${n(lado)}" rx="12" fill="${CORES_CAA[p.categoria]}"/>` : '';
        corpo += face(p, x, y, lado, lado, 'ambos');
        corpo += `<rect x="${n(x)}" y="${n(y)}" width="${n(lado)}" height="${n(lado)}" rx="12" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
      });
      const nome = todas.length > 1 ? `${g.nome} (${i + 1})` : g.nome;
      folhas.push({ titulo: `Prancha — ${nome}`, svg: folhaNua(`Prancha ${nome}`, corpo) });
    });
  }
  return folhas;
}
