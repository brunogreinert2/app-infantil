// A PESQUISA DE "FAZER UMA FOLHA" (Bruno, 2026-12-02): «digito lá tangram e ele
// já acha, não preciso mexer em menus, submenu, pra quem já sabe o que quer».
//
// Um índice feito das MESMAS listas que a tela mostra (TIPOS e os nomes de cada
// «Qual folha?»): folha nova que entra na oficina já entra na pesquisa, sem
// tabela à parte. Os sinônimos abaixo só acrescentam palavras que quem ensina
// diria e que não estão no nome («bhaskara», «geometria», «horas»).
//
// Sem acento, sem maiúscula, por começo de palavra: «tang», «sudo», «memoria»,
// «MEMÓRIA» e «relogio» acham o que se espera.

import {
  NOMES_DAS_CAPAS,
  NOMES_DAS_CONTAS,
  NOMES_DAS_GRADES,
  NOMES_DAS_PAUTAS,
  NOMES_DAS_SILABAS,
  NOMES_DA_GEOMETRIA,
  NOMES_DA_LOGICA,
  NOMES_DA_MATEMATICA,
  NOMES_DA_MOTORA,
  NOMES_DA_ROTINA,
  NOMES_DOS_CARTOES,
  NOMES_DOS_JOGOS,
  NOMES_DOS_PICTOGRAMAS_DA_FOLHA,
  NOMES_DO_BRAILLE,
  NOMES_DO_RECORTAR,
  PALAVRAS_DE_FRASE,
  SECOES,
  TIPOS,
  pedidoInicial,
  type Pedido,
  type SecaoDaOficina,
  type TipoDeFolha,
} from './pedido';
import { COLECOES, ehColecao } from './capitulares';
import { ESTILOS_DE_MARCADOR, type EstiloMarcador } from './marcadores';
import { NOMES_DOS_CADERNOS } from './cadernos';

export interface FolhaAchada {
  valor?: string;
  tipo: TipoDeFolha;
  /** a seção onde a folha mora (a oficina vai até ela) */
  secao: SecaoDaOficina;
  /** o nome que aparece no resultado */
  nome: string;
  /** onde ela fica nos menus, para quem quiser aprender o caminho */
  caminho: string;
  /** escolhe o modelo dentro do tipo (o «Qual folha?»); ausente = o tipo todo */
  aplicar?: (p: Pedido) => void;
}

interface Entrada extends FolhaAchada {
  /** palavras do próprio nome (pesam mais) */
  proprias: string[];
  /** palavras do tipo de cima, da seção e dos sinônimos */
  outras: string[];
}

/** Sem acento, minúsculo, só letras e números: «Caça-palavras» → «caca palavras». */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const palavras = (texto: string): string[] => normalizar(texto).split(' ').filter(Boolean);

/** Palavras que quem ensina diria e que não estão no nome da folha. */
const SINONIMOS: Partial<Record<TipoDeFolha | `${TipoDeFolha}.${string}`, string>> = {
  caca: 'caca palavra procurar palavras',
  cruzadinha: 'palavras cruzadas',
  'jogo.memoria': 'jogo da memoria',
  'jogo.frases': 'frase sujeito verbo pictograma',
  'jogo.xadrez': 'tabuleiro',
  'jogo.damas': 'dama tabuleiro',
  'logica.labirinto': 'caminho',
  'logica.sudokuFiguras': 'figura',
  'matematica.ler': 'hora horas relogio',
  'matematica.marcar': 'hora horas relogio',
  'matematica.montar': 'hora horas relogio',
  'matematica.reta': 'numeros numero',
  'recortar.tangram': 'geometria formas triangulo quadrado quebra cabeca',
  'recortar.barras': 'fracao fracoes',
  'recortar.circulos': 'fracao fracoes pizza',
  'recortar.dourado': 'unidade dezena centena cubinho',
  'recortar.posicional': 'unidade dezena centena',
  'contas.armadas': 'conta soma adicao subtracao multiplicacao divisao mais menos vezes',
  'contas.tabuada': 'multiplicacao vezes',
  'contas.tabua': 'tabuada multiplicacao vezes pitagoras',
  'motora.tesoura': 'recortar coordenacao motora',
  'motora.tracar': 'tracejado pontilhado coordenacao motora',
  plano: 'bhaskara grafico funcao segundo grau equacao eixos x y',
  pauta: 'caderno linhas pautado',
  grade: 'papel',
  reguas: 'regua medir centimetro',
  calendario: 'mes ano datas feriados',
  'alfabetos.enfeitadas': 'capitulares inicial iluminura recorte recortar medieval arte letras decoradas',
  'cartoes.marcadores': 'marca pagina livro leitura',
  'cartoes.marcgrave': 'gravuras animais peixes aves preguica historia natural ex libris',
  'cartoes.catedral': 'gotica',
  'cartoes.konigsberg': 'gotica kant',
  'cartoes.hq': 'gibi tirinha',
  'cartoes.crachas': 'nome',
  'cartoes.qr': 'qrcode qr code endereco site link celular camera divulgar',
  'cartoes.qr-pedra': 'qrcode qr code pedra angular leitura livros endereco site link celular camera divulgar',
  'cartoes.qr-os-dois': 'qrcode qr code pedra angular endereco site link celular camera divulgar',
  'braille.alfabeto': 'abc',
  'braille.cirilico': 'russo bielorrusso alfabeto',
  'pictogramas.prancha': 'caa comunicacao alternativa',
  'pictogramas.cartas': 'caa frases',
  'pictogramas.jogo': 'caa frases caixinha',
  'pictogramas.dado': 'caa frases jogar dado cubo caixinha braille cartas que falam comidas brinquedos',
  'pictogramas.colorir': 'pintar desenho',
  rotina: 'agenda dia',
  sequencia: 'livro plano de aula professora',
  'alfabetos.alfabeto': 'abc letras pintar',
  'alfabetos.alfabeto-grego': 'grego letras',
  'alfabetos.alfabeto-cirilico': 'cirilico russo bielorrusso letras',
  numeros: 'numero contar pintar',
  lerOMundo: 'eja adultos placas',
  silabas: 'silaba alfabetizacao',
};

/** Os modelos de cada tipo, com o jeito de escolhê-los no pedido. */
function modelosDe(tipo: TipoDeFolha): Array<{ valor: string; nome: string; aplicar: (p: Pedido) => void }> {
  const comModelo = (nomes: Record<string, string>) =>
    Object.entries(nomes).map(([valor, nome]) => ({
      valor,
      nome,
      aplicar: (p: Pedido) => {
        if ('modelo' in p) (p as { modelo: string }).modelo = valor;
      },
    }));
  switch (tipo) {
    case 'jogo':
      return Object.entries(NOMES_DOS_JOGOS).map(([valor, nome]) => ({
        valor,
        nome,
        aplicar: (p: Pedido) => {
          if (p.tipo !== 'jogo') return;
          // como na tela: os cartões de frase começam com palavras de fazer frase
          if (valor === 'frases' && p.pecas === (pedidoInicial('jogo') as typeof p).pecas) p.pecas = PALAVRAS_DE_FRASE;
          p.jogo = valor as typeof p.jogo;
        },
      }));
    case 'pictogramas':
      return Object.entries(NOMES_DOS_PICTOGRAMAS_DA_FOLHA).map(([valor, nome]) => ({
        valor,
        nome,
        aplicar: (p: Pedido) => {
          if (p.tipo !== 'pictogramas' || p.modelo === valor) return;
          // como na tela: o colorir escolhe um desenho; sair dele volta a «todos»
          if (valor === 'colorir') p.folha = 'arvore';
          else if (valor === 'dado') p.folha = 'kit';
          else if (p.modelo === 'colorir' || p.modelo === 'dado') p.folha = 'todos';
          p.modelo = valor as typeof p.modelo;
        },
      }));
    case 'alfabetos': {
      const nomes = {
        ...NOMES_DOS_CADERNOS,
        ...Object.fromEntries(Object.entries(COLECOES).map(([id, c]) => [id, 'Letras enfeitadas · ' + c.tema + ' (' + c.nome + ')'])),
      };
      return Object.entries(nomes).map(([valor, nome]) => ({
        valor, nome,
        aplicar: (p: Pedido) => {
          if (p.tipo !== 'alfabetos') return;
          if (valor === 'enfeitadas' || ehColecao(valor)) {
            p.caderno = ehColecao(valor) ? valor : ehColecao(p.caderno) ? p.caderno : 'vivario';
            p.folha = 'tabela';
          } else if (p.caderno !== valor) {
            p.caderno = valor as typeof p.caderno;
            p.folha = 'grupo:Alfabeto completo';
          }
        },
      }));
    }
    case 'geometria':
      return comModelo(NOMES_DA_GEOMETRIA);
    case 'matematica':
      return comModelo(NOMES_DA_MATEMATICA);
    case 'silabas':
      return comModelo(NOMES_DAS_SILABAS);
    case 'logica':
      return comModelo(NOMES_DA_LOGICA);
    case 'contas':
      return comModelo(NOMES_DAS_CONTAS);
    case 'recortar':
      return comModelo(NOMES_DO_RECORTAR);
    case 'motora':
      return comModelo(NOMES_DA_MOTORA);
    case 'cartoes':
      return [
        ...comModelo(NOMES_DOS_CARTOES),
        ...Object.entries(ESTILOS_DE_MARCADOR).map(([valor, estilo]) => ({
          valor, nome: 'Marcadores de página · ' + estilo,
          aplicar: (p: Pedido) => {
            if (p.tipo !== 'cartoes') return;
            p.modelo = 'marcadores';
            p.marcador = valor as EstiloMarcador;
          },
        })),
      ];
    case 'braille':
      return comModelo(NOMES_DO_BRAILLE);
    case 'rotina':
      return comModelo(NOMES_DA_ROTINA);
    case 'capa':
      return comModelo(NOMES_DAS_CAPAS);
    case 'pauta':
      return comModelo(NOMES_DAS_PAUTAS);
    case 'grade':
      return comModelo(NOMES_DAS_GRADES);
    case 'calendario':
      return comModelo({
        figura: 'Calendário: mês com figura no alto',
        anotar: 'Calendário: mês com lugar para anotar',
        ano: 'Calendário: o ano inteiro numa folha',
      });
    default:
      return [];
  }
}

// Um mesmo gerador pode aparecer em mais de um assunto. As seções originais
// continuam nos pedidos salvos. O catálogo e a busca compartilham os modelos.
export const ASSUNTOS: { nome: string; desenho: string; tipos: TipoDeFolha[] }[] = [
  { nome: 'Letras e leitura', desenho: 'letras', tipos: ['alfabetos', 'silabas', 'braille', 'lerOMundo'] },
  { nome: 'Matemática', desenho: 'numeros', tipos: ['numeros', 'contas', 'matematica', 'geometria', 'recortar', 'reguas', 'plano'] },
  { nome: 'Jogos', desenho: 'brincar', tipos: ['caca', 'cruzadinha', 'jogo', 'logica', 'silabas', 'pictogramas'] },
  { nome: 'Arte e recorte', desenho: 'pinturas', tipos: ['cartoes', 'motora', 'geometria', 'recortar'] },
  { nome: 'Papéis e capas', desenho: 'caderno', tipos: ['pauta', 'grade', 'capa', 'cartoes', 'reguas', 'calendario'] },
  { nome: 'Planejar a aula', desenho: 'professora', tipos: ['rotina', 'sequencia', 'pictogramas', 'calendario', 'braille'] },
];

export const ROTULOS: Record<TipoDeFolha, string> = {
  alfabetos: 'Alfabetos para pintar', silabas: 'Sílabas', braille: 'Braille', lerOMundo: 'Ler o Mundo',
  numeros: 'Números para pintar', contas: 'Contas e tabuada', matematica: 'Relógio e reta numérica',
  geometria: 'Geometria', recortar: 'Matemática de recortar', reguas: 'Réguas', plano: 'Plano cartesiano',
  caca: 'Caça-palavras', cruzadinha: 'Cruzadinha', jogo: 'Jogos de mesa', logica: 'Labirinto e sudoku',
  pictogramas: 'Pictogramas', cartoes: 'Cartões e quadrinhos', motora: 'Coordenação motora',
  pauta: 'Folha pautada', grade: 'Grades e pontos', capa: 'Capas', calendario: 'Calendário',
  rotina: 'Rotina visual', sequencia: 'Sequência didática',
};

export function opcoesDoTipo(tipo: TipoDeFolha): FolhaAchada[] {
  const t = TIPOS.find(item => item.tipo === tipo)!;
  // Desenhos e estilos ficam no editor ou na busca. Aqui basta um botão por atividade.
  const modelos = modelosDe(tipo).filter(m =>
    (tipo !== 'alfabetos' || !ehColecao(m.valor)) &&
    (tipo !== 'cartoes' || m.valor in NOMES_DOS_CARTOES));
  const caminho = ASSUNTOS.find(a => a.tipos.includes(tipo))!.nome;
  if (!modelos.length) return [{ tipo, nome: t.nome, secao: t.secao, caminho }];
  return modelos.map(m => ({ ...m, tipo, secao: t.secao, caminho: caminho + ' › ' + ROTULOS[tipo] }));
}

let indice: Entrada[] | undefined;

function montarIndice(): Entrada[] {
  const todas: Entrada[] = [];
  for (const t of TIPOS) {
    const secao = SECOES.find((s) => s.id === t.secao);
    const nomeDaSecao = ASSUNTOS.find(a => a.tipos.includes(t.tipo))!.nome;
    const deCima = [...palavras(secao?.nome ?? ''), ...palavras(SINONIMOS[t.tipo] ?? '')];
    todas.push({ tipo: t.tipo, secao: t.secao, nome: t.nome, caminho: nomeDaSecao, proprias: palavras(t.nome), outras: deCima });
    for (const m of modelosDe(t.tipo)) {
      todas.push({
        tipo: t.tipo,
        secao: t.secao,
        nome: m.nome,
        caminho: `${nomeDaSecao} › ${ROTULOS[t.tipo]}`,
        aplicar: m.aplicar,
        proprias: palavras(m.nome),
        // o nome do tipo de cima NÃO entra: «tang» acharia também Material
        // dourado e Frações, só porque moram no mesmo «Matemática de recortar»
        outras: [...deCima, ...palavras(SINONIMOS[`${t.tipo}.${m.valor}`] ?? '')],
      });
    }
  }
  return todas;
}

/**
 * As folhas que respondem ao que foi digitado, a melhor primeiro. Toda palavra
 * digitada precisa começar alguma palavra da folha; a que está no próprio nome
 * vale mais. No empate, o modelo (Tangram) vem antes do tipo que o contém
 * (Matemática de recortar), porque é mais exato.
 */
export function buscarFolhas(texto: string, maximo = 8): FolhaAchada[] {
  const termos = palavras(texto);
  if (!termos.length) return [];
  indice ??= montarIndice();
  const comNota: Array<{ e: Entrada; nota: number; ordem: number }> = [];
  indice.forEach((e, ordem) => {
    let nota = 0;
    for (const termo of termos) {
      const exato = e.proprias.includes(termo) ? 4 : 0;
      const proprio = exato || (e.proprias.some((p) => p.startsWith(termo)) ? 3 : 0);
      const outro = proprio ? 0 : e.outras.some((p) => p.startsWith(termo)) ? 1 : 0;
      if (!proprio && !outro) return; // uma palavra que não acha nada tira a folha
      nota += proprio + outro;
    }
    // mais exato quando o nome é curto (só «Tangram» > «… frações, tangram»)
    nota += 1 / (1 + e.proprias.length) + (e.aplicar ? 0.01 : 0);
    comNota.push({ e, nota, ordem });
  });
  comNota.sort((a, b) => b.nota - a.nota || a.ordem - b.ordem);
  return comNota.slice(0, maximo).map(({ e }) => ({ tipo: e.tipo, secao: e.secao, nome: e.nome, caminho: e.caminho, aplicar: e.aplicar }));
}
