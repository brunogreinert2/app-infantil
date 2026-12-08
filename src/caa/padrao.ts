// O CONJUNTO ESSENCIAL: o formato padrão pronto, de onde a professora parte.
//
// A inicial tem 30 casas (5 × 6) de vocabulário NÚCLEO — palavras que servem
// em quase toda situação e se combinam: EU + QUERO + MAIS; NÃO + QUERO;
// VOCÊ + AJUDA; EU + ESTOU + CANSADO. Quatro casas-pasta abrem pranchas de
// vocabulário de assunto (SINTO, LUGARES, COMIDA, ESCOLA), com 8 casas cada.
//
// Escrito por IA (Fable/Claude, 16/11/2026) a partir do que pranchas de núcleo
// costumam trazer. É PONTO DE PARTIDA, não prescrição: prancha de verdade se
// monta para a pessoa, de preferência com a fonoaudióloga. Ver docs/CAA.md.
//
// Ids publicados não se renomeiam depois que forem ao ar: são o que liga a
// prancha guardada de alguém às casas deste padrão.

import { TEMAS_COMUNS, type TemaComum } from '../conteudo/assuntos';
import { AJUSTES_PADRAO, LIMITES, copiar, type CasaCaa, type CategoriaCaa, type ConjuntoCaa, type PranchaCaa } from './modelo';

function c(
  rotulo: string,
  categoria: CategoriaCaa,
  pictograma: string,
  extra: Partial<CasaCaa> = {},
): CasaCaa {
  const id = extra.id ?? pictograma;
  return { id, rotulo, categoria, pictograma, ...extra };
}

const pasta = (rotulo: string, pictograma: string, abre: string): CasaCaa =>
  c(rotulo, 'coisa', pictograma, { id: `pasta-${abre}`, abre });

/** Uma prancha-filha a partir de um tema (8 casas em 4 colunas; 9 em 3). */
function pranchaDoTema(t: TemaComum): PranchaCaa {
  return {
    id: t.prancha.id,
    titulo: t.prancha.titulo,
    colunas: t.palavras.length % 4 === 0 ? 4 : 3,
    casas: t.palavras.map((x) => {
      const { rotulo, categoria, ...resto } = x.casa ?? {};
      return c(rotulo ?? x.palavra, categoria ?? t.categoria, x.pictograma, resto);
    }),
  };
}

/** As quatro pranchas de assunto de antes (16/11), na ordem de antes. */
const ANTIGAS = ['sinto', 'lugares', 'comida', 'escola'].map((id) => TEMAS_COMUNS.find((t) => t.prancha.id === id)!);

/**
 * A versão do padrão. Sobe quando o Essencial ganha pranchas novas que
 * devem chegar também ao Essencial já guardado num aparelho
 * (`acrescentarNovidades`). 1 = os temas de sempre (2026-12-02);
 * 2 = Pessoas e Ações (quem e o que faz) e Atendimento preferencial (2026-12-02);
 * 3 = o símbolo da ONU em Inclusão e os verbos de Ações no infinitivo (2026-12-03);
 * 4 = mais oito sentimentos na prancha Sinto (2026-12-04);
 * 5 = a prancha Cartas que Falam, a da brincadeira da Mostra (2026-12-07);
 * 6 = PESSOAS e AÇÕES na Início, a prancha Rotina e casa, MOCHILA na Escola e
 *     PEGAR, VER e ESPERAR em Ações: tudo o que se imprime está na prancha (2026-12-08).
 */
export const VERSAO_DO_PADRAO = 6;

/**
 * Casas que chegaram depois, numa prancha que o aparelho JÁ TEM: entram no
 * fim dela, uma vez (só as desta lista: a casa que a professora tirou não volta).
 */
const CASAS_QUE_CHEGARAM: { versao: number; prancha: string; casa: string }[] = [
  { versao: 3, prancha: 'inclusao', casa: 'acessibilidade-onu' },
  { versao: 4, prancha: 'sinto', casa: 'nojo' },
  { versao: 4, prancha: 'sinto', casa: 'saudade' },
  { versao: 4, prancha: 'sinto', casa: 'vergonha' },
  { versao: 4, prancha: 'sinto', casa: 'frustracao' },
  { versao: 4, prancha: 'sinto', casa: 'surpresa' },
  { versao: 4, prancha: 'sinto', casa: 'calma' },
  { versao: 4, prancha: 'sinto', casa: 'orgulho' },
  { versao: 4, prancha: 'sinto', casa: 'carinho' },
  { versao: 6, prancha: 'escola', casa: 'mochila' },
  { versao: 6, prancha: 'brinquedos', casa: 'musica' },
  { versao: 6, prancha: 'casa', casa: 'quarto' },
  { versao: 6, prancha: 'comida', casa: 'cafe' },
  { versao: 6, prancha: 'acoes', casa: 'mao' },
  { versao: 6, prancha: 'acoes', casa: 'olho' },
  { versao: 6, prancha: 'acoes', casa: 'espera' },
];

/**
 * Casas que SAÍRAM de uma prancha (versão 6: MÚSICA não é da Escola, pediu o
 * Bruno; foi para Brinquedos). Só sai se ainda está como veio: rótulo igual,
 * sem fala própria — a casa que a professora mexeu é dela e fica.
 */
const CASAS_QUE_SAIRAM: { versao: number; prancha: string; casa: string; rotulo: string }[] = [
  { versao: 6, prancha: 'escola', casa: 'musica', rotulo: 'MÚSICA' },
];

/**
 * QUEM e O QUE FAZ NA INÍCIO (pedido do Bruno, 2026-12-08): as pastas PESSOAS
 * e AÇÕES ficam na primeira prancha, antes das outras pastas — o sujeito e o
 * verbo são o começo de toda frase. No aparelho que já tem a Início, elas
 * entram antes da primeira pasta (as palavras não saem do lugar).
 */
const PASTAS_DA_INICIO_QUE_CHEGARAM: { versao: number; abre: string }[] = [
  { versao: 6, abre: 'pessoas' },
  { versao: 6, abre: 'acoes' },
];

/**
 * HIGIENE (2026-12-08): os desenhos da rotina do banheiro (banho, escovar os
 * dentes, lavar as mãos) saíam no papel, no grupo «Rotina e casa», mas não
 * estavam em prancha nenhuma. Agora têm a sua, com o SABONETE. Na revisão do
 * mesmo dia, o QUARTO foi para A casa e o CAFÉ DA MANHÃ para Comida; o que
 * ficou é higiene, e a prancha se chama assim. O id é o do grupo impresso.
 */
const ROTINA_E_CASA: PranchaCaa = {
  id: 'rotina',
  titulo: 'Higiene',
  colunas: 5,
  casas: [
    c('TOMAR BANHO', 'acao', 'banho'),
    c('SABONETE', 'coisa', 'sabonete'),
    c('SECAR COM A TOALHA', 'acao', 'toalha'),
    c('ESCOVAR OS DENTES', 'acao', 'escovar-dentes'),
    c('PASTA NA ESCOVA', 'acao', 'pasta'),
    c('CUSPIR NA PIA', 'acao', 'pia'),
    c('ABRIR A TORNEIRA', 'acao', 'torneira'),
    c('FECHAR A TORNEIRA', 'acao', 'fechar-torneira'),
    c('ESFREGAR AS MÃOS', 'acao', 'esfregar'),
    c('ENXAGUAR AS MÃOS', 'acao', 'enxaguar'),
  ],
};

/**
 * Rótulos que mudaram (versão 3: Ações no infinitivo). Só troca quando a casa
 * ainda tem o rótulo antigo, sem fala própria: o que a professora escreveu fica.
 */
const ROTULOS_QUE_MUDARAM: { versao: number; prancha: string; casa: string; de: string; para: string }[] = [
  { versao: 3, prancha: 'acoes', casa: 'quero', de: 'QUERO', para: 'QUERER' },
  { versao: 3, prancha: 'acoes', casa: 'gosto', de: 'GOSTO', para: 'GOSTAR' },
];

/**
 * CARTAS QUE FALAM (pedido do Bruno, 2026-12-07): a prancha da brincadeira
 * da Mostra lúdico-artística (roteiro do Bruno e da Luiza). As mesmas 18
 * palavras das cartas e dos dados do kit, em três linhas de seis, uma por
 * parte da frase — QUEM (amarelo), O QUE FAZ (verde), O QUÊ (laranja) —,
 * para a turma tocar a frase que saiu nas cartas e o app falar. Verbo no
 * infinitivo, como nas cartas de frase (decisão de 2026-12-03).
 */
const CARTAS_QUE_FALAM: PranchaCaa = {
  id: 'cartas-que-falam',
  titulo: 'Cartas que Falam',
  colunas: 6,
  // a frase toda se monta aqui: tocar ELE não leva de volta ao início
  ficar: true,
  casas: [
    c('EU', 'pessoa', 'eu'),
    c('VOCÊ', 'pessoa', 'voce'),
    c('ELE', 'pessoa', 'ele'),
    c('ELA', 'pessoa', 'ela'),
    c('NÓS', 'pessoa', 'nos'),
    c('ELES', 'pessoa', 'eles'),
    c('QUERER', 'acao', 'quero'),
    c('GOSTAR', 'acao', 'gosto'),
    c('COMER', 'acao', 'comer'),
    c('DORMIR', 'acao', 'dormir'),
    c('VESTIR', 'acao', 'vestir'),
    c('IR', 'acao', 'ir'),
    c('LIVRO', 'coisa', 'livro'),
    c('ÔNIBUS', 'coisa', 'onibus'),
    c('SABONETE', 'coisa', 'sabonete'),
    c('DOCE', 'coisa', 'doce'),
    c('MOCHILA', 'coisa', 'mochila'),
    c('COMPUTADOR', 'coisa', 'computador'),
  ],
};

const ESSENCIAL: ConjuntoCaa = {
  id: 'essencial',
  nome: 'Essencial',
  padrao: VERSAO_DO_PADRAO,
  inicial: 'inicio',
  ajustes: { ...AJUSTES_PADRAO },
  pranchas: [
    {
      id: 'inicio',
      titulo: 'Início',
      colunas: 5,
      casas: [
        c('EU', 'pessoa', 'eu'),
        c('VOCÊ', 'pessoa', 'voce'),
        c('ESTOU', 'acao', 'estou'),
        c('QUERO', 'acao', 'quero'),
        c('NÃO', 'social', 'nao'),

        c('SIM', 'social', 'sim'),
        c('GOSTO', 'acao', 'gosto'),
        c('MAIS', 'estado', 'mais'),
        c('ACABOU', 'estado', 'acabou'),
        c('AJUDA', 'acao', 'ajuda'),

        c('ESPERA', 'acao', 'espera'),
        c('PARAR', 'acao', 'parar'),
        c('IR', 'acao', 'ir'),
        c('O QUÊ?', 'pergunta', 'pergunta', { id: 'o-que' }),
        c('ONDE?', 'pergunta', 'onde'),

        c('BANHEIRO', 'lugar', 'banheiro'),
        c('ÁGUA', 'coisa', 'agua'),
        c('COMER', 'acao', 'comer'),
        c('DESCANSAR', 'acao', 'descansar'),
        c('DOR', 'estado', 'dor', { fala: 'estou com dor', naFrase: 'com dor' }),

        c('BEM', 'estado', 'bem', { fala: 'estou bem', naFrase: 'bem' }),
        c('MAL', 'estado', 'mal', { fala: 'não estou bem', naFrase: 'mal' }),
        c('OI', 'social', 'oi'),
        c('TCHAU', 'social', 'tchau'),
        c('OBRIGADO', 'social', 'obrigado'),

        c('POR FAVOR', 'social', 'por-favor'),
        // 2026-12-08: QUEM e O QUE FAZ na primeira prancha
        ...['pessoas', 'acoes'].map((id) => {
          const t = TEMAS_COMUNS.find((x) => x.prancha.id === id)!;
          return pasta(t.prancha.pasta, t.pictograma, id);
        }),
        pasta('SINTO', 'sinto', 'sinto'),
        pasta('LUGARES', 'lugares', 'lugares'),
        pasta('COMIDA', 'comida', 'comida'),
        pasta('ESCOLA', 'escola', 'escola'),
        // 2026-12-02: os temas de sempre, os mesmos dos jogos
        pasta('TEMAS', 'temas', 'temas'),
      ],
    },
    // as pranchas de assunto saem da lista dos temas (src/conteudo/assuntos.ts):
    // as mesmas palavras e desenhos dos jogos. Sinto, Lugares, Comida e Escola
    // primeiro (já eram pranchas), depois a Temas e as que vieram com ela.
    ...ANTIGAS.map(pranchaDoTema),
    {
      id: 'temas',
      titulo: 'Temas',
      colunas: 4,
      casas: [
        ...TEMAS_COMUNS.map((t) => pasta(t.prancha.pasta, t.pictograma, t.prancha.id)),
        pasta('CARTAS QUE FALAM', 'oi', 'cartas-que-falam'),
        pasta('HIGIENE', 'escovar-dentes', 'rotina'),
      ],
    },
    ...TEMAS_COMUNS.filter((t) => !ANTIGAS.includes(t)).map(pranchaDoTema),
    CARTAS_QUE_FALAM,
    ROTINA_E_CASA,
  ],
};

/** Um conjunto novo, cópia da essencial, com o nome e o id dados. */
export function conjuntoEssencial(id = 'essencial', nome = 'Essencial'): ConjuntoCaa {
  return { ...copiar(ESSENCIAL), id, nome };
}

/**
 * O Essencial JÁ GUARDADO num aparelho (o da Luiza, o do Bruno) nasceu antes
 * dos temas: o padrão novo não chegaria nunca. Uma vez por versão, isto
 * ACRESCENTA o que falta — pranchas que o conjunto não tem, a pasta TEMAS no
 * fim da Início e a pasta de cada tema novo no fim da Temas — sem tirar, mexer ou trocar de lugar nada do que já está lá
 * (a casa não muda de lugar sozinha). Só o conjunto de id `essencial`: os que
 * a professora montou são dela. Devolve true quando mudou algo.
 */
export function acrescentarNovidades(conjunto: ConjuntoCaa): boolean {
  if (conjunto.id !== 'essencial' || (conjunto.padrao ?? 0) >= VERSAO_DO_PADRAO) return false;
  const antes = conjunto.padrao ?? 0;
  const novo = conjuntoEssencial();
  const ids = new Set(conjunto.pranchas.map((p) => p.id));
  const chegaram = new Set<string>();
  for (const p of novo.pranchas) {
    if (ids.has(p.id) || conjunto.pranchas.length >= LIMITES.pranchas) continue;
    conjunto.pranchas.push(copiar(p));
    ids.add(p.id);
    chegaram.add(p.id);
  }
  const inicio = conjunto.pranchas.find((p) => p.id === 'inicio');
  const pastaTemas = novo.pranchas.find((p) => p.id === 'inicio')!.casas.find((x) => x.abre === 'temas')!;
  if (
    inicio &&
    ids.has('temas') &&
    !inicio.casas.some((x) => x.abre === 'temas' || x.id === pastaTemas.id) &&
    inicio.casas.length < LIMITES.casasPorPrancha
  ) {
    inicio.casas.push(copiar(pastaTemas));
  }
  // PESSOAS e AÇÕES na Início, antes da primeira pasta
  const casasDaInicio = novo.pranchas.find((p) => p.id === 'inicio')!.casas;
  for (const x of PASTAS_DA_INICIO_QUE_CHEGARAM) {
    if (!inicio || x.versao <= antes || !ids.has(x.abre) || inicio.casas.length >= LIMITES.casasPorPrancha) continue;
    const casa = casasDaInicio.find((c) => c.abre === x.abre)!;
    if (inicio.casas.some((c) => c.abre === x.abre || c.id === casa.id)) continue;
    // depois das que já chegaram nesta mesma leva (PESSOAS, depois AÇÕES)
    const jaVieram = PASTAS_DA_INICIO_QUE_CHEGARAM.filter((y) => y.versao === x.versao && y !== x).map((y) => y.abre);
    let onde = inicio.casas.findIndex((c) => c.abre && !jaVieram.includes(c.abre));
    if (onde < 0) onde = inicio.casas.length;
    inicio.casas.splice(onde, 0, copiar(casa));
  }
  // a prancha Temas já guardada ganha, no fim, a pasta de cada tema que
  // acabou de chegar (a pasta que a professora tirou de um tema antigo não volta)
  const temas = conjunto.pranchas.find((p) => p.id === 'temas');
  const temasNovos = novo.pranchas.find((p) => p.id === 'temas')!;
  if (temas) {
    for (const pasta of temasNovos.casas) {
      if (temas.casas.length >= LIMITES.casasPorPrancha) break;
      if (!pasta.abre || !chegaram.has(pasta.abre) || temas.casas.some((x) => x.abre === pasta.abre || x.id === pasta.id)) continue;
      temas.casas.push(copiar(pasta));
    }
  }
  for (const x of CASAS_QUE_SAIRAM) {
    if (x.versao <= antes || chegaram.has(x.prancha)) continue;
    const p = conjunto.pranchas.find((q) => q.id === x.prancha);
    const i = p?.casas.findIndex((c) => c.id === x.casa && c.rotulo === x.rotulo && !c.fala) ?? -1;
    if (p && i >= 0) p.casas.splice(i, 1);
  }
  // casas novas em pranchas que o aparelho já tinha (as que chegaram agora já vêm completas)
  for (const x of CASAS_QUE_CHEGARAM) {
    if (x.versao <= antes || chegaram.has(x.prancha)) continue;
    const p = conjunto.pranchas.find((q) => q.id === x.prancha);
    const casa = novo.pranchas.find((q) => q.id === x.prancha)?.casas.find((c) => c.id === x.casa);
    if (!p || !casa || p.casas.some((c) => c.id === x.casa) || p.casas.length >= LIMITES.casasPorPrancha) continue;
    p.casas.push(copiar(casa));
  }
  for (const x of ROTULOS_QUE_MUDARAM) {
    if (x.versao <= antes) continue;
    const casa = conjunto.pranchas.find((q) => q.id === x.prancha)?.casas.find((c) => c.id === x.casa);
    if (casa && casa.rotulo === x.de && !casa.fala) casa.rotulo = x.para;
  }
  conjunto.padrao = VERSAO_DO_PADRAO;
  return true;
}

/** Um conjunto novo de uma prancha só, com `casas` casas vazias. */
export function conjuntoEmBranco(id: string, nome: string, colunas = 4, casas = 16): ConjuntoCaa {
  return {
    id,
    nome,
    inicial: 'inicio',
    ajustes: { ...AJUSTES_PADRAO },
    pranchas: [
      {
        id: 'inicio',
        titulo: 'Início',
        colunas,
        casas: Array.from({ length: casas }, (_, i) => ({ id: `casa-${i + 1}`, rotulo: '', categoria: 'coisa' as const })),
      },
    ],
  };
}
