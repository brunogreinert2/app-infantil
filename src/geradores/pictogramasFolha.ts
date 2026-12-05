// OS PICTOGRAMAS DA PRANCHA NA OFICINA (pedido do Bruno, 2026-12-02): as
// figuras da prancha de comunicação também em «Fazer uma folha», como as da
// rotina — cartas para recortar (o jogo de montar frase: três montes, quem,
// o que faz e o quê, e uma carta de cada; ver «AS PEÇAS DA FRASE») e a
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
import { TINTA, ampliada, escrever, folhaNua, mm, n } from './comum';
import { cabecalho, economia, face, gradeDeCartas, ladoDaCartaMm, paginar, recorte, type Folha, type Peca } from './jogosDeMesa';

export interface Pictograma extends Peca {
  categoria: CategoriaCaa;
}

export interface GrupoDePictogramas {
  id: string;
  nome: string;
  itens: Pictograma[];
}

/** As figuras da rotina que são coisa, não ação (o resto é verbo: acordar, vestir…). */
const COISAS_DA_ROTINA = new Set(['mochila', 'sabonete', 'cafe', 'carro']);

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
    .map((k): Pictograma => ({
      texto: (NOMES_DOS_PICTOGRAMAS[k] ?? k).toLocaleUpperCase('pt-BR'),
      figura: k,
      categoria: COISAS_DA_ROTINA.has(k) ? 'coisa' : 'acao',
    }));
  if (rotina.length) grupos.push({ id: 'rotina', nome: 'Rotina e casa', itens: rotina });
  // a prancha Temas só tem pastas: no papel não vira grupo
  return grupos.filter((g) => g.itens.length > 0);
}

export const TODOS = 'todos';

// ---------------------------------------------------------------------------
// AS PEÇAS DA FRASE (pedido do Bruno, 2026-12-02): além dos assuntos, os
// pictogramas juntados pelo papel que fazem na frase — QUEM (o sujeito: todas
// as pessoas), O QUE FAZ (o verbo: todas as ações) e O QUÊ (o objeto: todas as
// coisas). E «Montar frase»: doze de cada, em três montes, para tirar uma
// carta de cada e ler ELE · QUERER · ÁGUA. Uma frase tem pelo menos três cartas.
// ---------------------------------------------------------------------------

export const PARTES_DA_FRASE = [
  { id: 'quem', nome: 'Quem (pessoas)', curto: 'QUEM', categorias: ['pessoa'] },
  { id: 'faz', nome: 'O que faz (ações)', curto: 'FAZ', categorias: ['acao'] },
  { id: 'oque', nome: 'O quê (coisas)', curto: 'O QUÊ', categorias: ['coisa', 'necessidade'] },
] as const;

export const MONTAR_FRASE = 'frase';

/** As palavras de partida de cada monte (todas com desenho), na ordem. */
const MONTES_DA_FRASE: Record<string, string[]> = {
  quem: ['eu', 'voce', 'ele', 'ela', 'nos', 'eles', 'elas', 'professora', 'colega', 'familia', 'tu', 'voces'],
  faz: ['quero', 'gosto', 'ir', 'comer', 'beber', 'brincar', 'ler', 'dormir', 'acordar', 'vestir', 'ajuda', 'parar'],
  oque: ['agua', 'suco', 'pao', 'fruta', 'leite', 'lanche', 'bola', 'livro', 'lapis', 'boneca', 'pipa', 'carrinho'],
};

/**
 * O VERBO NO INFINITIVO (2026-12-03, decisão do Bruno): nas cartas de frase,
 * O QUE FAZ vem sempre no infinitivo, para combinar com qualquer QUEM
 * (ELE · QUERER · ÁGUA). A prancha Início segue em primeira pessoa (QUERO,
 * ESTOU): lá é a criança falando dela mesma. No papel, a carta troca.
 */
const NO_INFINITIVO: Record<string, string> = {
  quero: 'QUERER',
  gosto: 'GOSTAR',
  estou: 'ESTAR',
  espera: 'ESPERAR',
  ajuda: 'AJUDAR',
};

/** A carta da frase: o verbo da Início vai para o infinitivo. */
function naFrase(p: Pictograma): Pictograma {
  const verbo = p.categoria === 'acao' ? NO_INFINITIVO[p.figura!] : undefined;
  return verbo ? { ...p, texto: verbo } : p;
}

/** Os grupos na ordem da frase: Pessoas e Ações primeiro (AJUDAR, não o AJUDA da Início). */
function gruposPelaFrase(): GrupoDePictogramas[] {
  const grupos = gruposDePictogramas();
  return [...grupos.filter((g) => g.id === 'pessoas' || g.id === 'acoes'), ...grupos];
}

/** Todas as peças de uma parte da frase, sem repetir figura. */
function pecasDaParte(categorias: readonly string[]): Pictograma[] {
  const vistas = new Set<string>();
  const r: Pictograma[] = [];
  for (const g of gruposPelaFrase()) {
    for (const p of g.itens) {
      if (!categorias.includes(p.categoria) || vistas.has(p.figura!)) continue;
      vistas.add(p.figura!);
      r.push(naFrase(p));
    }
  }
  return r;
}

/** Os grupos da frase: quem, o que faz, o quê (todas as peças de cada). */
export function gruposDaFrase(): GrupoDePictogramas[] {
  return PARTES_DA_FRASE.map((x) => ({ id: x.id, nome: x.nome, itens: pecasDaParte(x.categorias) }));
}

/** Os três montes de «Montar frase»: doze de cada parte. */
export function montesDaFrase(): GrupoDePictogramas[] {
  // a palavra como está nos temas Pessoas e Ações (AJUDAR, não o AJUDA da Início)
  const porFigura = new Map<string, Pictograma>();
  for (const g of gruposPelaFrase()) for (const p of g.itens) if (!porFigura.has(p.figura!)) porFigura.set(p.figura!, naFrase(p));
  return gruposDaFrase().map((g) => {
    const parte = PARTES_DA_FRASE.find((x) => x.id === g.id)!;
    return {
      id: g.id,
      nome: parte.nome,
      itens: MONTES_DA_FRASE[g.id].map((k) => porFigura.get(k)).filter((p): p is Pictograma => Boolean(p)),
    };
  });
}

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
  r[MONTAR_FRASE] = 'Montar frase: quem + o que faz + o quê (3 montes)';
  for (const g of gruposDaFrase()) r[g.id] = `${g.nome}, todos (${g.itens.length})`;
  for (const g of gruposDePictogramas()) r[g.id] = `${g.nome} (${g.itens.length})`;
  return r;
}

const escolhidos = (grupo: string): GrupoDePictogramas[] => {
  if (grupo === MONTAR_FRASE) return montesDaFrase();
  const frase = gruposDaFrase().filter((g) => g.id === grupo);
  if (frase.length) return frase;
  const todos = gruposDePictogramas();
  const um = todos.filter((g) => g.id === grupo);
  return um.length ? um : todos;
};

/** O fundo da carta: a cor da categoria (chave de Fitzgerald) ou branco. */
const fundoDaCarta = (p: Pictograma, x: number, y: number, w: number, h: number, cores: boolean): string =>
  cores ? `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${CORES_CAA[p.categoria]}"/>` : '';

export interface OpcoesPictogramas {
  cores: boolean;
  /** folha de verso para a pseudo-memória (cartas viradas para baixo) */
  verso?: boolean;
}

/**
 * O VERSO DE CADA CARTA (pedido do Bruno, 2026-12-04): com as cartas viradas
 * para baixo no jogo, dá para saber de que monte é cada uma sem virá-la — a
 * cor da categoria (a mesma da frente), o desenho e o nome do monte (QUEM,
 * O QUE FAZ, O QUÊ). Se os montes se misturam, separa-se pelas costas. A cor
 * nunca é a única pista: o nome está sempre escrito (e em braille, quando a
 * folha leva braille).
 */
export const VERSO_DA_CATEGORIA: Record<CategoriaCaa, { texto: string; figura: string }> = {
  pessoa: { texto: 'QUEM', figura: 'nos' },
  acao: { texto: 'O QUE FAZ', figura: 'brincar' },
  coisa: { texto: 'O QUÊ', figura: 'bola' },
  necessidade: { texto: 'O QUÊ', figura: 'bola' },
  estado: { texto: 'COMO ESTÁ', figura: 'sinto' },
  lugar: { texto: 'ONDE', figura: 'lugares' },
  social: { texto: 'CONVERSA', figura: 'oi' },
  resposta: { texto: 'RESPOSTA', figura: 'sim' },
  pergunta: { texto: 'PERGUNTA', figura: 'pergunta' },
};

/** Uma carta posta na folha, em unidades da folha (800 de largura). */
export interface CartaNaFolha {
  p: Pictograma;
  x: number;
  y: number;
  lado: number;
  /** quanto a cor passa da carta de cada lado (só na borda de fora) */
  sangria?: { esq: number; dir: number; cima: number; baixo: number };
}

/**
 * O verso de cartas soltas numa folha, para imprimir frente e verso (virar
 * na borda longa): cada carta sai do lado oposto (espelhada), atrás de si
 * mesma. A cor passa a sangria pedida, para um papel que entra torto na
 * impressora não deixar fio branco. Sem tracejado: o corte é pela frente.
 * BRAILLE EM CIMA (2026-12-04): na frente o braille fica no pé da carta; no
 * verso, no alto — os pontos de um lado não podem cair atrás dos do outro,
 * senão o braille de verdade (em relevo) se desmancha.
 */
export function versoDasCartasNaFolha(cartas: CartaNaFolha[], titulo: string, como: string, cores: boolean, corpoAntes = ''): string {
  let corpo = corpoAntes;
  for (const c of cartas) {
    const x = 800 - c.x - c.lado;
    const s = c.sangria ?? { esq: 0, dir: 0, cima: 0, baixo: 0 };
    if (cores) {
      // espelhada, a sangria da esquerda vira a da direita
      corpo += `<rect x="${n(x - s.dir)}" y="${n(c.y - s.cima)}" width="${n(c.lado + s.esq + s.dir)}" height="${n(c.lado + s.cima + s.baixo)}" fill="${CORES_CAA[c.p.categoria]}"/>`;
    }
    const v = VERSO_DA_CATEGORIA[c.p.categoria];
    const dentro = c.lado * 0.06;
    corpo += `<rect x="${n(x + dentro)}" y="${n(c.y + dentro)}" width="${n(c.lado - dentro * 2)}" height="${n(c.lado - dentro * 2)}" rx="${n(c.lado * 0.07)}" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
    corpo += face(v, x + dentro, c.y + dentro, c.lado - dentro * 2, c.lado - dentro * 2, 'ambos', true);
  }
  return folhaNua(titulo, (titulo && como ? cabecalho(titulo, como) : '') + corpo);
}

const COMO_VERSO = 'Imprima frente e verso (virar na borda longa), ou ponha esta folha de volta na impressora atrás da anterior.';

/** As cartas de uma folha na grade, com a sangria de 3 mm na borda de fora. */
function cartasNaGrade(pagina: Pictograma[]): CartaNaFolha[] {
  const { lado, colunas, x0, y0 } = gradeDeCartas();
  const linhas = Math.ceil(pagina.length / colunas);
  const sangria = mm(3);
  return pagina.map((p, k) => {
    const coluna = k % colunas;
    const linha = Math.floor(k / colunas);
    return {
      p,
      x: x0 + coluna * lado,
      y: y0 + linha * lado,
      lado,
      sangria: {
        esq: coluna === 0 ? sangria : 0,
        dir: coluna === colunas - 1 ? sangria : 0,
        cima: linha === 0 ? sangria : 0,
        baixo: linha === linhas - 1 ? sangria : 0,
      },
    };
  });
}

/** A folha de verso de uma folha de cartas da grade. */
export function versoDeCartas(pagina: Pictograma[], titulo: string, cores: boolean): string {
  return versoDasCartasNaFolha(cartasNaGrade(pagina), titulo, COMO_VERSO, cores);
}

/**
 * FOLHA CHEIA (pedido do Bruno, 2026-12-04): a última folha não fica com
 * casas em branco. Completa-se primeiro com as figuras da reserva que ainda
 * não entraram (outras pessoas, outras coisas…) e, se faltar, repetindo as
 * do começo — carta repetida também serve no jogo.
 */
export function completar(itens: Pictograma[], quantas: number, reserva: Pictograma[] = [], pular = 0): Pictograma[] {
  if (quantas <= 0 || !itens.length) return [];
  const usadas = new Set(itens.map((p) => p.figura));
  const novas = reserva.filter((p) => !usadas.has(p.figura)).slice(pular, pular + quantas);
  const r = [...novas];
  // as repetidas seguem de onde as anteriores pararam (`pular`)
  const jaRepetidas = Math.max(0, pular - reserva.filter((p) => !usadas.has(p.figura)).length);
  for (let i = jaRepetidas; r.length < quantas; i++) r.push(itens[i % itens.length]);
  return r;
}

/**
 * As folhas de cartas de uma lista: 12 por folha (6 na ampliada, 20 no modo
 * otimizado), a última completada (ver `completar`). Com verso, cada folha
 * de cartas vem seguida do seu verso, na ordem em que a impressora imprime
 * frente e verso.
 */
function folhasDeCartas(itens: Pictograma[], titulo: string, como: string, nome: string, op: OpcoesPictogramas, reserva: Pictograma[] = []): Folha[] {
  const { lado, colunas, porFolha, x0, y0 } = gradeDeCartas();
  const sobra = itens.length % porFolha;
  const todas = sobra ? [...itens, ...completar(itens, porFolha - sobra, reserva)] : itens;
  const paginas = paginar(todas, porFolha);
  return paginas.flatMap((pagina, i): Folha[] => {
    let corpo = cabecalho(titulo, como);
    pagina.forEach((p, k) => {
      const x = x0 + (k % colunas) * lado;
      const y = y0 + Math.floor(k / colunas) * lado;
      corpo += fundoDaCarta(p, x, y, lado, lado, op.cores) + face(p, x, y, lado, lado, 'ambos');
    });
    corpo += recorte(x0, y0, lado, lado, colunas, Math.ceil(pagina.length / colunas));
    const qual = `${nome} ${i + 1} de ${paginas.length}`;
    const frente: Folha = { titulo: qual, svg: folhaNua(titulo, corpo) };
    if (!op.verso) return [frente];
    return [frente, { titulo: `${qual} — verso`, svg: versoDeCartas(pagina, `Verso — ${titulo}`, op.cores) }];
  });
}


/** Cartas de recortar: 12 por folha (6 na ampliada), com a figura e a palavra. */
export function svgCartasDePictogramasA4(grupo: string, op: OpcoesPictogramas): Folha[] {
  const folhas: Folha[] = [];
  if (grupo === MONTAR_FRASE && economia()) {
    // modo otimizado: os três montes seguidos, sem folha nova para cada um
    // (cada monte enche linhas inteiras); a cor e o verso separam depois
    const itens = montesDaFrase().flatMap((b) => b.itens);
    const reserva = gruposDaFrase().flatMap((g) => g.itens);
    folhas.push(...folhasDeCartas(itens, 'Cartas de montar frase', 'Recorte no tracejado e separe em três montes pela cor: quem, o que faz e o quê.', 'Cartas', op, reserva));
    folhas.push({ titulo: 'Tira da frase', svg: svgTiraDaFrase(op.cores) });
  } else if (grupo === MONTAR_FRASE) {
    // cada monte começa numa folha nova, com o nome dele; a tira no fim
    for (const b of montesDaFrase()) {
      folhas.push(...folhasDeCartas(b.itens, `Monte ${b.nome}`, 'Recorte no tracejado e faça um monte só com estas cartas.', b.nome, op));
    }
    if (folhas.length) folhas.push({ titulo: 'Tira da frase', svg: svgTiraDaFrase(op.cores) });
  } else {
    const itens = escolhidos(grupo).flatMap((g) => g.itens);
    folhas.push(...folhasDeCartas(itens, 'Cartas de pictogramas', 'Recorte no tracejado. Separe em montes: quem, o que faz e o quê.', 'Pictogramas', op));
  }
  return folhas;
}

/**
 * A tira de «Montar frase»: três casas, QUEM · O QUE FAZ · O QUÊ, da
 * esquerda para a direita, na cor de cada monte. Duas tiras por folha.
 */
export function svgTiraDaFrase(cores: boolean): string {
  const { lado } = gradeDeCartas();
  const casa = Math.min(lado + mm(3), 704 / 3);
  const largura = casa * 3;
  const xt = (800 - largura) / 2;
  const alturaTira = casa + 120;
  const tiras = Math.max(1, Math.min(2, Math.floor((1060 - 130) / alturaTira)));
  let corpo = cabecalho('Tira da frase', 'Tire uma carta de cada monte e ponha na casa da cor dela: ELE · QUERER · ÁGUA.');
  for (let t = 0; t < tiras; t++) {
    const y = 180 + t * alturaTira;
    PARTES_DA_FRASE.forEach((parte, c) => {
      const x = xt + c * casa + 6;
      const cor = cores ? CORES_CAA[parte.categorias[0]] : 'none';
      corpo += `<rect x="${n(x)}" y="${n(y)}" width="${n(casa - 12)}" height="${n(casa)}" rx="14" fill="${cor}" stroke="${TINTA}" stroke-width="4"/>`;
      corpo += escrever(parte.curto, x + (casa - 12) / 2, y - 12, 26, 'middle', casa - 16);
    });
    const ys = y + casa + 32;
    corpo += `<path d="M${n(xt + 20)} ${n(ys)}H${n(xt + largura - 30)}M${n(xt + largura - 52)} ${n(ys - 16)}L${n(xt + largura - 28)} ${n(ys)}L${n(xt + largura - 52)} ${n(ys + 16)}" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    corpo += `<path d="M${n(xt - 10)} ${n(y - 50)}H${n(xt + largura + 10)}V${n(ys + 24)}H${n(xt - 10)}Z" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="9 7"/>`;
  }
  return folhaNua('Tira da frase', corpo);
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

// ---------------------------------------------------------------------------
// O JOGO COMPLETO (pedido do Bruno, 2026-12-02): as cartas de um assunto e a
// caixinha para guardá-las, planificada em cruz numa folha A4, como o molde
// de um dado. A caixa nasce da medida da carta (55 mm, ou 78 mm na folha
// ampliada) com 3 mm de folga: com as cartas de 55 mm ela é um cubo, um dado
// de verdade; com as grandes, fica mais baixa para caber na folha.
//
// A cruz, de cima para baixo: lingueta · tampa · fundo da caixa (parede de
// trás) · base, com as paredes dos lados · parede da frente. Linha cheia é
// corte; tracejada é dobra; as abas se colam por dentro das paredes dos lados.
// ---------------------------------------------------------------------------

/** A cor da caixa: a da categoria que mais aparece no assunto. */
function corDoGrupo(g: GrupoDePictogramas): string {
  const conta = new Map<CategoriaCaa, number>();
  for (const p of g.itens) conta.set(p.categoria, (conta.get(p.categoria) ?? 0) + 1);
  const [cat] = [...conta.entries()].sort((a, b) => b[1] - a[1])[0] ?? ['coisa'];
  return CORES_CAA[cat as CategoriaCaa];
}

export interface MedidasDaCaixa {
  /** lado da base e da tampa, em mm */
  lado: number;
  /** altura das paredes, em mm */
  altura: number;
  lingueta: number;
  aba: number;
}

/** A caixa para cartas de `carta` mm: lado com folga e a altura que couber no A4. */
export function medidasDaCaixa(carta: number): MedidasDaCaixa {
  const lado = carta + 3;
  const lingueta = 12;
  // A4 útil: 269 mm de altura; 10 mm de respiro em cima e embaixo
  const altura = Math.min(lado, Math.floor((269 - 20 - lingueta - lado * 2) / 2));
  return { lado, altura, lingueta, aba: Math.min(10, altura * 0.4) };
}

/**
 * CARTAS NA FOLHA DA CAIXINHA (pedido do Bruno, 2026-12-04): a cruz deixa
 * cantos vazios dos dois lados. Onde cabe uma carta inteira (com folga das
 * abas), entra uma carta — com as de 55 mm, cinco: três à direita (ao lado
 * da tampa, da parede de trás e da frente) e duas à esquerda (o canto da
 * tampa é das instruções). Na ampliada não cabe nenhuma. Em unidades da folha.
 */
export function vagasDaCaixa(): Array<{ x: number; y: number; lado: number }> {
  const c = ladoDaCartaMm();
  const { lado: W, altura: H, lingueta: T, aba: G } = medidasDaCaixa(c);
  const x0 = (190 - W) / 2;
  const yTampa = 10 + T;
  const yTras = yTampa + W;
  const yFrente = yTras + H + W;
  const folga = 0.5;
  // ao lado da tampa não há aba; ao lado das paredes, a aba (G) toma espaço
  const faixas = [
    { y: yTampa, h: W, esquerda: false, aba: 0 },
    { y: yTras, h: H, esquerda: true, aba: G },
    { y: yFrente, h: H, esquerda: true, aba: G },
  ];
  const colunas = (de: number, ate: number): number[] => {
    const quantas = Math.floor((ate - de) / c);
    if (quantas < 1) return [];
    const inicio = de + (ate - de - quantas * c) / 2;
    return Array.from({ length: quantas }, (_, i) => inicio + i * c);
  };
  const vagas: Array<{ x: number; y: number; lado: number }> = [];
  for (const f of faixas) {
    if (f.h < c) continue;
    const y = f.y + (f.h - c) / 2;
    const esquerda = f.esquerda ? colunas(0, x0 - f.aba - folga) : [];
    const direita = colunas(x0 + W + f.aba + folga, 190);
    for (const x of [...esquerda, ...direita]) vagas.push({ x: mm(x), y: mm(y), lado: mm(c) });
  }
  return vagas;
}

/** As cartas das vagas da caixinha, para a frente e para o verso. */
export function cartasNaCaixa(extras: Pictograma[]): CartaNaFolha[] {
  const sangria = mm(3);
  return vagasDaCaixa()
    .slice(0, extras.length)
    .map((v, i) => ({ p: extras[i], ...v, sangria: { esq: sangria, dir: sangria, cima: sangria, baixo: sangria } }));
}

/** A caixinha de um assunto, numa folha (com cartas nos cantos livres, se vierem). */
export function svgCaixaA4(g: GrupoDePictogramas, op: OpcoesPictogramas, extras: Pictograma[] = []): string {
  const { lado: W, altura: H, lingueta: T, aba: G } = medidasDaCaixa(ladoDaCartaMm());
  const x0 = (190 - W) / 2;
  const y0 = 10;
  const yTampa = y0 + T;
  const yTras = yTampa + W;
  const yBase = yTras + H;
  const yFrente = yBase + W;
  const u = (v: number) => n(mm(v));
  const cor = op.cores ? corDoGrupo(g) : '#ffffff';
  const painel = (x: number, y: number, w: number, h: number) =>
    `<rect x="${u(x)}" y="${u(y)}" width="${u(w)}" height="${u(h)}" fill="${cor}" stroke="none"/>`;

  let fundo = '';
  fundo += painel(x0, yTampa, W, W) + painel(x0, yTras, W, H) + painel(x0, yBase, W, W) + painel(x0, yFrente, W, H);
  fundo += painel(x0 - H, yBase, H, W) + painel(x0 + W, yBase, H, W);

  // o contorno de corte, uma volta só (sentido horário, a partir da lingueta)
  const P: Array<[number, number]> = [
    [x0, yTampa], [x0 + 3, y0], [x0 + W - 3, y0], [x0 + W, yTampa],
    [x0 + W, yTras], [x0 + W + G, yTras + 2], [x0 + W + G, yBase - 2], [x0 + W, yBase],
    [x0 + W + H, yBase], [x0 + W + H, yFrente], [x0 + W, yFrente],
    [x0 + W + G, yFrente + 2], [x0 + W + G, yFrente + H - 2], [x0 + W, yFrente + H],
    [x0, yFrente + H],
    [x0 - G, yFrente + H - 2], [x0 - G, yFrente + 2], [x0, yFrente],
    [x0 - H, yFrente], [x0 - H, yBase], [x0, yBase],
    [x0 - G, yBase - 2], [x0 - G, yTras + 2], [x0, yTras],
  ];
  const corte = `<path d="M${P.map(([x, y]) => `${u(x)} ${u(y)}`).join('L')}Z" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const dobras: Array<[number, number, number, number]> = [
    [x0, yTampa, x0 + W, yTampa], // lingueta
    [x0, yTras, x0 + W, yTras], // tampa
    [x0, yBase, x0 + W, yBase], // trás
    [x0, yFrente, x0 + W, yFrente], // frente
    [x0, yBase, x0, yFrente], // lado esquerdo
    [x0 + W, yBase, x0 + W, yFrente], // lado direito
    [x0, yTras, x0, yBase], // abas de trás
    [x0 + W, yTras, x0 + W, yBase],
    [x0, yFrente, x0, yFrente + H], // abas da frente
    [x0 + W, yFrente, x0 + W, yFrente + H],
  ];
  const dobra = `<path d="${dobras.map(([a, b, c, d]) => `M${u(a)} ${u(b)}L${u(c)} ${u(d)}`).join('')}" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-dasharray="8 6"/>`;

  // o que vai em cada face, girado para ficar de pé depois de montada
  const nome = g.nome.toLocaleUpperCase('pt-BR');
  const [p1, p2, p3, p4] = [0, 1, 2, 3].map((i) => g.itens[i % Math.max(1, g.itens.length)]);
  // O desenho marcado para pintar (<!--desenho-->) sai do lugar na hora de
  // pintar (folhaParaPintar o leva para o fim da folha) e perdia o giro do
  // grupo: na tampa, a figura caía por cima do nome (visto em 2026-12-04).
  // Por isso cada desenho leva o seu próprio giro, DENTRO das marcas.
  const giro = (cx: number, cy: number, graus: number, conteudo: string) => {
    if (!graus) return conteudo;
    const g = (miolo: string) => `<g transform="rotate(${graus} ${u(cx)} ${u(cy)})">${miolo}</g>`;
    const desenhos: string[] = [];
    const resto = conteudo.replace(/<!--desenho-->([\s\S]*?)<!--\/desenho-->/g, (_t, miolo: string) => {
      desenhos.push(`<!--desenho-->${g(miolo)}<!--/desenho-->`);
      return '';
    });
    return g(resto) + desenhos.join('');
  };
  /** conteúdo numa face de w × h (já de pé), centrada em (cx, cy) */
  const naFace = (cx: number, cy: number, w: number, h: number, graus: number, p: Peca, mostrar: 'ambos' | 'figura' | 'palavra') =>
    giro(cx, cy, graus, face(p, mm(cx - w / 2), mm(cy - h / 2), mm(w), mm(h), mostrar));
  let faces = '';
  // tampa: o pictograma e o nome do assunto (com braille, se ligado); lida de frente
  faces += naFace(x0 + W / 2, yTampa + W / 2, W, W, 180, { texto: nome, figura: p1?.figura }, 'ambos');
  // frente: o nome; trás e lados: mais figuras do assunto
  faces += naFace(x0 + W / 2, yFrente + H / 2, W, H, 180, { texto: nome }, 'palavra');
  if (p2) faces += naFace(x0 + W / 2, yTras + H / 2, W, H, 0, p2, 'figura');
  if (p3) faces += naFace(x0 - H / 2, yBase + W / 2, W, H, -90, p3, 'figura');
  if (p4) faces += naFace(x0 + W + H / 2, yBase + W / 2, W, H, 90, p4, 'figura');

  // como montar, no canto livre ao lado da tampa
  const livre = x0 - 6;
  let como = escrever(`Caixinha: ${g.nome}`, mm(4), mm(y0 + 8), 22, 'start', mm(livre));
  const passos = ['1. Recorte na linha cheia.', '2. Dobre no tracejado.', '3. Cole as abas por dentro', 'das paredes dos lados.', '4. A lingueta fecha a tampa.'];
  passos.forEach((t, i) => (como += escrever(t, mm(4), mm(y0 + 18 + i * 6.5), 15, 'start', mm(livre))));
  como += escrever(`Cabem as cartas de ${ladoDaCartaMm()} mm.`, mm(4), mm(y0 + 18 + passos.length * 6.5 + 3), 14, 'start', mm(livre));

  let cartas = '';
  for (const c of cartasNaCaixa(extras)) {
    cartas += fundoDaCarta(c.p, c.x, c.y, c.lado, c.lado, op.cores) + face(c.p, c.x, c.y, c.lado, c.lado, 'ambos') + recorte(c.x, c.y, c.lado, c.lado, 1, 1);
  }

  return folhaNua(`Caixinha ${g.nome}`, fundo + faces + dobra + corte + como + cartas);
}

/**
 * As cartas de um monte e a sua caixinha. As cartas que sobrariam numa folha
 * quase vazia vão para os cantos da caixinha, se couberem; as vagas que
 * ficarem são completadas (ver `completar`). Com verso, a folha da caixinha
 * também ganha o seu: as cartas dos cantos com as costas certas.
 */
function cartasECaixa(g: GrupoDePictogramas, titulo: string, como: string, op: OpcoesPictogramas, reserva: Pictograma[] = []): Folha[] {
  const { porFolha } = gradeDeCartas();
  const vagas = vagasDaCaixa().length;
  const sobra = g.itens.length % porFolha;
  const naCaixa = sobra && sobra <= vagas ? g.itens.slice(g.itens.length - sobra) : [];
  const nasFolhas = naCaixa.length ? g.itens.slice(0, g.itens.length - sobra) : g.itens;
  const resto = nasFolhas.length % porFolha;
  const jaCompletadas = resto ? porFolha - resto : 0;
  const extras = [...naCaixa, ...completar(g.itens, vagas - naCaixa.length, reserva, jaCompletadas)];
  const folhas = nasFolhas.length ? folhasDeCartas(nasFolhas, titulo, como, 'Cartas', op, reserva) : [];
  const nome = `${g.nome} — caixinha`;
  folhas.push({ titulo: nome, svg: svgCaixaA4(g, op, extras) });
  if (op.verso) {
    folhas.push({ titulo: `${nome} — verso`, svg: versoDasCartasNaFolha(cartasNaCaixa(extras), '', '', op.cores, escrever(`Verso — ${nome}`, 800 - 48, 56, 20, 'end')) });
  }
  return folhas.map((f) => (f.titulo.startsWith(g.nome) ? f : { ...f, titulo: `${g.nome} — ${f.titulo}` }));
}

/** O jogo completo: por assunto, as cartas e a caixinha. */
export function folhasDoJogoDePictogramas(grupo: string, op: OpcoesPictogramas): Folha[] {
  const folhas: Folha[] = [];
  if (grupo === MONTAR_FRASE) {
    // cada monte com a sua caixinha; a reserva de cada um é a parte inteira
    // da frase (todas as pessoas, todas as ações, todas as coisas)
    const partes = gruposDaFrase();
    for (const g of montesDaFrase()) {
      const reserva = partes.find((x) => x.id === g.id)?.itens ?? [];
      folhas.push(...cartasECaixa(g, `Monte ${g.nome}`, 'Recorte no tracejado e guarde na caixinha deste monte.', op, reserva));
    }
    folhas.push({ titulo: 'Tira da frase', svg: svgTiraDaFrase(op.cores) });
    return folhas;
  }
  for (const g of escolhidos(grupo)) {
    folhas.push(...cartasECaixa(g, 'Cartas de pictogramas', 'Recorte no tracejado. Separe em montes: quem, o que faz e o quê.', op));
  }
  return folhas;
}
