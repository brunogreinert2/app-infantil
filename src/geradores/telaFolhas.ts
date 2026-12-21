// FAZER UMA FOLHA — a tela de quem ensina para os geradores desta pasta.
//
// Escolhe o tipo, preenche, vê a prévia ao lado e imprime (no computador, a
// janela de impressão guarda em PDF). Tudo acontece no aparelho, sem rede.
//
// Ligada desde 2026-11-19 (FOLHAS_LIGADAS em ligado.ts), com busca e catálogo por assunto.

import { armazenamento } from '../armazenamento/armazenamento';
import { corpoCadernoA4, cssCadernoA4, imprimirDocumento } from '../impressao/motorImpressao';
import { barraTopo, el } from '../telas/comum';
import { comIcone, ICONE } from '../telas/iconesDoMenu';
import { separarSilabas, silabasComHifens } from '../conteudo/silabas';
import { NOMES_COM_DESENHO } from './jogosDeMesa';
import { nomesDosGrupos } from './pictogramasFolha';
import { DADOS_PRONTOS, ESCOLHER_DADOS, MEU_DADO, PALAVRAS_DO_MEU_DADO, modelosDoMeuDado, nomesDosJogosDeDados } from './dadoDePictogramas';
import { nomesParaColorir } from '../caa/pictogramasParaColorir';
import { MODELOS as MODELOS_DE_ROTINA } from './rotina';
import { NOMES_DAS_PARTES, sugerirPalavras, type ParteDaSequencia } from './sequencia';
import { obterLivro } from '../conteudo/catalogo';
import {
  NOMES_DAS_CONTAS,
  NOMES_DAS_GRADES,
  NOMES_DAS_SILABAS,
  NOMES_DA_ROTINA,
  NOMES_DAS_CAPAS,
  ESTILOS_PADRAO,
  ORNAMENTOS,
  LIVROS_DA_SEQUENCIA,
  NOMES_DA_LOGICA,
  NOMES_DA_MOTORA,
  NOMES_DA_GEOMETRIA,
  NOMES_DOS_CARTOES,
  NOMES_DO_RECORTAR,
  NOMES_DA_MATEMATICA,
  NOMES_DOS_JOGOS,
  NOMES_DO_BRAILLE,
  NOMES_DOS_PICTOGRAMAS_DA_FOLHA,
  PALAVRAS_DE_FRASE,
  NOMES_DAS_PAUTAS,
  TIPOS,
  tiposDaSecao,
  type SecaoDaOficina,
  fazerFolhas,
  lerPalavras,
  pedidoInicial,
  type Pedido,
  type Resultado,
  type TipoDeFolha,
  NOMES_PARA_QUEM,
  jogoDoPedido,
  ehDoProfessor,
  folhasPara,
  type ParaQuem,
} from './pedido';
import { NOMES_DAS_LETRAS, NOMES_DOS_ESTILOS, type Letra } from './comum';
import { codificar, decodificar, folhasComCodigo } from './codigo';
import { chaveDaPintura, folhaParaPintar } from './pintar';
import { comCasas, semear } from './comum';
import { montarTelaColorir } from '../telas/telaColorir';
import { montarTelaQuebraCabeca } from '../telas/telaQuebraCabeca';
import { montarTelaJogo } from './telaJogo';
import { CRUZADINHAS_PRONTAS, proximaPronta, textoDaPronta } from './cruzadinhasProntas';
import { NOMES_DOS_CADERNOS, NOMES_DOS_CONTEXTOS, PALAVRA_PROPRIA, opcoesDeFolha, type Caderno } from './cadernos';
import { COLECOES, ehColecao, matriz, type Colecao } from './capitulares';
import type { ParteDaCapa } from './capas';
import { MOLDURA_DA_FIGURA, encaixeDaFigura, zoomFiguraInteira } from './papeis';
import { ESTILOS_DE_MARCADOR } from './marcadores';
import { menuFolhas } from './menuFolhas';
import { ROTULOS, type FolhaAchada } from './buscaDeFolhas';

// do aparelho, não do perfil (como as pranchas): é material de quem ensina
const CHAVE = 'folhas:pedidos';
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

interface Guardado {
  tipo: TipoDeFolha;
  /** a seção da oficina aberta por último */
  secao?: SecaoDaOficina;
  letra?: Letra;
  paraQuem?: ParaQuem;
  /** imprimir o código no pé da folha do professor (desligado por padrão) */
  imprimirCodigo?: boolean;
  /** folha ampliada, para enxergar melhor (desligada por padrão) */
  ampliada?: boolean;
  /** braille como molde nas peças com palavra (desligado por padrão) */
  braille?: boolean;
  pedidos: Partial<Record<TipoDeFolha, Pedido>>;
}

function rotulado(nome: string, controle: HTMLElement, dica?: string): HTMLElement {
  const linha = el('label', 'caa-campo');
  linha.appendChild(el('span', 'caa-campo-nome', nome));
  if (controle instanceof HTMLSelectElement) {
    // O valor do select nativo é sempre de uma linha. Mostrar o mesmo texto
    // com quebra de linha, preservando a lista nativa e seu nome acessível.
    const caixa = el('span', 'folhas-escolha');
    const valor = el('span', 'folhas-valor');
    valor.setAttribute('aria-hidden', 'true');
    const sincronizar = () => { valor.textContent = controle.selectedOptions[0]?.text ?? ''; };
    controle.addEventListener('change', sincronizar);
    controle.addEventListener('input', sincronizar);
    sincronizar();
    caixa.append(valor, controle);
    linha.append(caixa);
  } else linha.append(controle);
  if (dica) linha.appendChild(el('span', 'folhas-dica', dica));
  return linha;
}

function campoTexto(valor: string, aoMudar: (v: string) => void, max = 60): HTMLInputElement {
  const e = el('input');
  e.type = 'text';
  e.value = valor;
  e.maxLength = max;
  e.addEventListener('input', () => aoMudar(e.value));
  return e;
}

function campoNumero(valor: number, aoMudar: (v: number) => void, min: number, max: number, passo = 1): HTMLInputElement {
  const e = el('input');
  e.type = 'number';
  e.value = String(valor);
  e.min = String(min);
  e.max = String(max);
  e.step = String(passo);
  e.inputMode = 'decimal';
  e.addEventListener('input', () => aoMudar(e.value === '' ? NaN : Number(e.value)));
  return e;
}

function areaDeTexto(valor: string, linhas: number, aoMudar: (v: string) => void): HTMLTextAreaElement {
  const e = el('textarea', 'folhas-area');
  e.value = valor;
  e.rows = linhas;
  e.maxLength = 3000;
  e.spellcheck = false;
  e.autocapitalize = 'characters';
  e.addEventListener('input', () => aoMudar(e.value));
  return e;
}

function lista<T extends string | number>(opcoes: Array<{ valor: T; nome: string }>, atual: T, aoMudar: (v: T) => void): HTMLSelectElement {
  const sel = el('select');
  for (const o of opcoes) {
    const op = el('option', undefined, o.nome);
    op.value = String(o.valor);
    op.selected = o.valor === atual;
    sel.appendChild(op);
  }
  sel.addEventListener('change', () => {
    const o = opcoes.find((x) => String(x.valor) === sel.value);
    if (o) aoMudar(o.valor);
  });
  return sel;
}

function botao(texto: string, aoClicar: () => void, desenho?: string): HTMLButtonElement {
  const b = el('button', 'botao-opcao', texto);
  if (desenho) comIcone(b, desenho, texto, 'solto');
  b.type = 'button';
  b.addEventListener('click', aoClicar);
  return b;
}

function opcoes<T extends string>(nomes: Record<T, string>): Array<{ valor: T; nome: string }> {
  return (Object.keys(nomes) as T[]).map((valor) => ({ valor, nome: nomes[valor] }));
}

// As três coleções têm as mesmas opções de folha. A criança compara a
// mesma letra nos três estilos sem perder a seleção nem o foco do teclado.
function escolherCapitular(
  campos: HTMLElement, colecao: Colecao, folha: string,
  aoMudar: (c: Colecao, f: string) => void,
): void {
  const caixa = el('fieldset', 'folhas-capitulares');
  caixa.appendChild(el('legend', 'caa-campo-nome', 'Escolha o desenho'));
  const grade = el('div', 'folhas-amostras');
  const resumo = el('p', 'folhas-dica');
  resumo.setAttribute('aria-live', 'polite');
  const atualizarAmostras = () => {
    const mai = /^[a-z]$/.test(folha) ? folha.toUpperCase() : folha === 'grupo:Consoantes' ? 'B' : 'A';
    for (const { familia, imagem, radio } of amostras) {
      imagem.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(matriz(familia, mai));
      radio.checked = familia === colecao;
    }
    resumo.textContent = COLECOES[colecao].nome + ' · Letra ' + mai;
  };
  const amostras = (Object.keys(COLECOES) as Colecao[]).map((familia) => {
    const opcao = el('label', 'folhas-amostra');
    const imagem = el('img');
    imagem.alt = '';
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'estilo-capitular';
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      colecao = familia;
      atualizarAmostras();
      aoMudar(colecao, folha);
    });
    opcao.append(imagem, el('span', undefined, COLECOES[familia].tema), radio);
    grade.appendChild(opcao);
    return { familia, imagem, radio };
  });
  const seletor = lista(opcoesDeFolha(colecao), folha, (v) => {
    folha = v;
    atualizarAmostras();
    aoMudar(colecao, folha);
  });
  atualizarAmostras();
  caixa.append(grade, resumo);
  campos.append(rotulado('Quais folhas', seletor), caixa);
}

function marcar(nome: string, marcado: boolean, aoMudar: (v: boolean) => void): HTMLElement {
  const linha = el('label', 'caa-marcar');
  const caixa = el('input');
  caixa.type = 'checkbox';
  caixa.checked = marcado;
  caixa.addEventListener('change', () => aoMudar(caixa.checked));
  linha.append(caixa, el('span', undefined, nome));
  return linha;
}

/** Reduz a foto no aparelho (até 1400 px, JPEG) para caber no calendário e no que se guarda. */
async function reduzirParaCalendario(arquivo: File): Promise<{ url: string; aspecto: number } | undefined> {
  if (!/^image\/(png|jpeg|webp)$/.test(arquivo.type)) return undefined;
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    // onload, e não decode(): decode() pode ficar parado com a aba em segundo plano
    await new Promise<void>((ok, falha) => {
      img.onload = () => ok();
      img.onerror = () => falha(new Error('imagem ilegível'));
      img.src = url;
    });
    const escala = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { url: canvas.toDataURL('image/jpeg', 0.85), aspecto: canvas.width / canvas.height };
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function montarTelaFolhas(raiz: HTMLElement, nav: { voltar: () => void }, retomar = false): Promise<void> {
  const guardado = (await armazenamento.obter<Guardado>(CHAVE)) ?? { tipo: 'caca', pedidos: {} };
  const pinturasGuardadas = new Set(await armazenamento.chaves('folhas:pintura:'));
  let tipo: TipoDeFolha = TIPOS.some((t) => t.tipo === guardado.tipo) ? guardado.tipo : 'caca';
  const pedidos: Partial<Record<TipoDeFolha, Pedido>> = guardado.pedidos ?? {};
  let letra: Letra = guardado.letra && guardado.letra in NOMES_DAS_LETRAS ? guardado.letra : 'atkinson';
  let paraQuem: ParaQuem = guardado.paraQuem && guardado.paraQuem in NOMES_PARA_QUEM ? guardado.paraQuem : 'duas';
  let resultado: Resultado | undefined;
  let codigoAtual = '';
  let imprimirCodigo = guardado.imprimirCodigo === true;
  // FOLHA AMPLIADA (2026-11-20): um liga/desliga a mais, que vale para todos
  // os tipos; desligada, tudo continua como sempre foi
  let ampliada = guardado.ampliada === true;
  // BRAILLE (2026-12-02): o mesmo jeito da ampliada — vai no pedido, desligado não muda nada
  let braille = guardado.braille === true;
  // a seção: a guardada, se o tipo guardado aparece nela; senão, a casa do tipo
  let secao: SecaoDaOficina =
    guardado.secao && tiposDaSecao(guardado.secao).some((t) => t.tipo === tipo)
      ? guardado.secao
      : (TIPOS.find((t) => t.tipo === tipo)?.secao ?? 'jogos');

  raiz.innerHTML = '';
  raiz.className = 'tela tela-folhas';
  // a mesma barra das outras telas (← · menu · título · A− A+ · 🎨)
  raiz.appendChild(barraTopo({ titulo: 'Fazer uma folha', aoVoltar: voltar, aoTrocarPerfil: nav.voltar }));

  const corpo = el('main', 'folhas-corpo');
  const formulario = el('section', 'folhas-formulario');
  formulario.setAttribute('aria-label', 'O que vai na folha');
  const campos = el('div', 'folhas-campos');
  const avisos = el('ul', 'folhas-avisos');
  avisos.setAttribute('aria-live', 'polite');
  const previa = el('section', 'folhas-previa');
  previa.setAttribute('aria-label', 'Prévia');
  const areaPrevia = el('div', 'area-previa');
  const irAte = (alvo: HTMLElement) => {
    alvo.focus({ preventScroll: true });
    alvo.scrollIntoView({ block: 'start' });
  };
  const verPrevia = botao('Ver prévia', () => irAte(voltarOpcoes));
  const voltarOpcoes = botao('Voltar às opções', () => irAte(verPrevia));
  const quantidade = el('p', 'folhas-quantidade');
  areaPrevia.append(voltarOpcoes, previa);

  const pedido = (): Pedido => {
    // o que foi guardado por uma versão antiga pode não servir: cai no inicial
    const p = pedidos[tipo];
    if (!p || p.tipo !== tipo) pedidos[tipo] = pedidoInicial(tipo);
    // a ampliada vai DENTRO do pedido: assim entra no código da folha (e só
    // quando ligada — desligada, o código é o mesmo de antes)
    pedidos[tipo]!.ampliada = ampliada || undefined;
    pedidos[tipo]!.braille = braille || undefined;
    return pedidos[tipo]!;
  };

  let espera: number | undefined;
  const atualizar = (jaJa = false): void => {
    window.clearTimeout(espera);
    espera = window.setTimeout(
      () => {
        try {
          resultado = fazerFolhas(pedido(), letra);
        } catch (erro) {
          resultado = { titulo: 'Folha', folhas: [], avisos: [`Não deu para fazer esta folha: ${String((erro as Error).message ?? erro)}`] };
        }
        // o código da folha: mostrado aqui e impresso na folha do professor
        const r = resultado.folhas.length ? codificar(pedido(), letra) : { erro: '' };
        codigoAtual = 'codigo' in r ? r.codigo : '';
        textoDoCodigo.textContent = codigoAtual || ('erro' in r ? r.erro : '');
        copiar.hidden = !codigoAtual;
        // impresso na folha só quando quem ensina pede (Bruno, 2026-11-18: «casos
        // bem específicos» — matemática, o que tem caminho de volta; nunca padrão)
        if (codigoAtual && imprimirCodigo) resultado = { ...resultado, folhas: folhasComCodigo(resultado.folhas, codigoAtual) };
        avisos.innerHTML = '';
        for (const a of resultado.avisos) avisos.appendChild(el('li', undefined, a));
        const n = folhasPara(resultado.folhas, paraQuem).length;
        quantidade.textContent = n === 1 ? '1 página para imprimir' : n + ' páginas para imprimir';
        imprimir.disabled = !n;
        verPrevia.disabled = resultado.folhas.length === 0;
        previa.innerHTML = '';
        for (const f of resultado.folhas) {
          const figura = el('figure', 'folhas-folha');
          const papel = el('div', 'folhas-papel');
          // O SVG é nosso: texto de quem digita entra como caminho de letra ou
          // escapado; a figura do calendário só passa se for data: de imagem.
          papel.innerHTML = f.svg;
          if (figuraArrastavel() && previa.childElementCount === 0) papel.classList.add('folhas-papel-arrastar');
          // a folha do professor leva a marca na legenda da prévia
          figura.append(papel, el('figcaption', undefined, ehDoProfessor(f) ? `${f.titulo} · professor` : f.titulo));
          // fazer no app: a mesma folha na tela de pintura (balde, pincel,
          // escrever, zoom) e no quebra-cabeça — a pintura fica guardada pelo
          // código da folha, então a mesma folha volta como foi deixada
          const indice = previa.childElementCount;
          // para pintar, a folha é refeita com as CASAS ligadas (o dia do
          // calendário, a casa do sudoku, a letra do caça-palavras viram região)
          const chaveAnterior = chaveDaPintura(codigoAtual, indice, codigoAtual ? 0 : semear(f.svg));
          const fonte = (usarArteNova = true) => {
            const arte = folhaParaPintar(comCasas(() => fazerFolhas(pedido(), letra)).folhas[indice]?.svg ?? f.svg, usarArteNova);
            return { svg: arte.svg, titulo: f.titulo, chave: arte.figurasNovas ? chaveAnterior + ':pictogramas-v1' : chaveAnterior };
          };
          const voltarParaCa = { perfis: nav.voltar, voltar: () => void montarTelaFolhas(raiz, nav, true) };
          const fazer = el('div', 'folhas-fazer');
          fazer.append(
            botao('Pintar', () => {
              window.scrollTo(0, 0);
              void montarTelaColorir(raiz, fonte(), '', voltarParaCa);
            }, ICONE.pinturas),
            botao('Quebra-cabeça', () => {
              window.scrollTo(0, 0);
              void montarTelaQuebraCabeca(raiz, fonte(), '', voltarParaCa);
            }, 'quebra-peca'),
          );
          if (pinturasGuardadas.has(chaveAnterior) && fonte().chave !== chaveAnterior) {
            fazer.append(botao('Continuar pintura anterior', () => void montarTelaColorir(raiz, fonte(false), '', voltarParaCa)));
          }
          // caça-palavras, cruzadinha, sudoku, labirinto, contas e memória: também se JOGAM na tela
          // só na primeira folha do aluno (a memória tem várias folhas de cartas e o verso)
          const jogavel = !ehDoProfessor(f) && indice === 0 ? jogoDoPedido(pedido()) : undefined;
          if (jogavel) {
            fazer.prepend(
              botao('Jogar', () => abrirJogo(pedido(), f.svg), ICONE.jogos),
            );
          }
          figura.appendChild(fazer);
          previa.appendChild(figura);
        }
        // a figura do calendário pode ser grande demais para guardar: sem ela
        const paraGuardar: Guardado = { tipo, secao, letra, paraQuem, imprimirCodigo, ampliada, braille, pedidos: { ...pedidos } };
        const cal = paraGuardar.pedidos.calendario;
        if (cal?.tipo === 'calendario' && cal.imagem) paraGuardar.pedidos.calendario = { ...cal, imagem: undefined };
        void armazenamento.definir(CHAVE, paraGuardar);
      },
      jaJa ? 0 : 180,
    );
  };

  const abrirJogo = (p: Pedido, svgDaFolha: string): void => {
    const jogavel = jogoDoPedido(p);
    if (!jogavel) return;
    const r = codificar(p, letra);
    const chave = `folhas:jogo:${'codigo' in r ? r.codigo : semear(svgDaFolha)}`;
    // sudoku, labirinto, memória e contas do app: «Outro» é a semente seguinte (na memória, a mesa embaralha de outro jeito)
    const outroSudoku =
      p.tipo === 'logica' || p.tipo === 'jogo' || (p.tipo === 'contas' && p.modelo === 'armadas' && !p.proprias?.trim())
        ? () => {
            const novo = { ...p, semente: (Number(p.semente) || 0) + 1 };
            pedidos[novo.tipo] = novo;
            void armazenamento.definir(CHAVE, { tipo, secao, letra, paraQuem, imprimirCodigo, ampliada, braille, pedidos: { ...pedidos } });
            abrirJogo(novo, svgDaFolha + novo.semente);
          }
        : undefined;
    const outra =
      outroSudoku ??
      (p.tipo === 'cruzadinha'
        ? () => {
            // a próxima pronta, em ordem; guardada como a escolha atual da tela
            const prox = proximaPronta(p.pronta);
            const novo = { ...p, pronta: prox.id, titulo: prox.tema, itens: textoDaPronta(prox) };
            pedidos.cruzadinha = novo;
            void armazenamento.definir(CHAVE, { tipo, secao, letra, paraQuem, imprimirCodigo, ampliada, braille, pedidos: { ...pedidos } });
            abrirJogo(novo, svgDaFolha + prox.id);
          }
        : undefined);
    void montarTelaJogo(raiz, jogavel, chave, { voltar: () => void montarTelaFolhas(raiz, nav, true), outra });
  };

  // a «Letra das folhas» não muda os alfabetos nem Os Números (lá a letra É o
  // desenho do livro): ali o seletor some, para não prometer o que não faz
  let campoLetra: HTMLElement | undefined;
  const mostrarLetra = (): void => {
    if (campoLetra) campoLetra.style.display = pedido().tipo === 'alfabetos' || pedido().tipo === 'numeros' ? 'none' : '';
  };

  const desenharCampos = (): void => {
    titulo.textContent = nomeAtual();
    campos.innerHTML = '';
    const p = pedido();
    mostrarLetra();
    caixaBraille.style.display = p.tipo === 'alfabetos' || p.tipo === 'numeros' ? 'none' : '';
    switch (p.tipo) {
      case 'caca': {
        campos.appendChild(rotulado('Título', campoTexto(p.titulo, (v) => ((p.titulo = v), atualizar()))));
        campos.appendChild(
          rotulado('Palavras', areaDeTexto(p.palavras, 9, (v) => ((p.palavras = v), atualizar())), 'Uma por linha. Acento e espaço não entram na grade.'),
        );
        campos.appendChild(
          rotulado(
            'Dificuldade',
            lista(
              [
                { valor: 'facil' as const, nome: 'Fácil: deitadas e em pé' },
                { valor: 'medio' as const, nome: 'Média: também na diagonal' },
                { valor: 'dificil' as const, nome: 'Difícil: todas as direções, até de trás para frente' },
              ],
              p.nivel,
              (v) => ((p.nivel = v), atualizar(true)),
            ),
          ),
        );
        const outra = el('button', 'botao-opcao', '🔀 Embaralhar de outro jeito');
        outra.type = 'button';
        outra.addEventListener('click', () => ((p.semente = (p.semente || 0) + 1), atualizar(true)));
        campos.appendChild(outra);
        campos.appendChild(marcar('Folha de respostas junto', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        // as mesmas palavras, separadas em sílabas: sugestão para conferir
        const silabas = el('details', 'folhas-silabas');
        silabas.appendChild(el('summary', undefined, 'Ver estas palavras em sílabas'));
        const texto = el('p', 'texto-sobre');
        silabas.appendChild(texto);
        silabas.appendChild(el('p', 'folhas-dica', 'É uma sugestão do app. Confira antes de ensinar.'));
        silabas.addEventListener('toggle', () => {
          texto.textContent = lerPalavras(p.palavras).map(silabasComHifens).join(' · ');
        });
        campos.appendChild(silabas);
        break;
      }
      case 'cruzadinha': {
        // PRONTAS: a criança joga sem ver as palavras (sem "cola"); «Outra»
        // passa para a próxima, em ordem
        const escolherPronta = (id: string | undefined) => {
          const pronta = CRUZADINHAS_PRONTAS.find((x) => x.id === id);
          p.pronta = pronta?.id;
          if (pronta) {
            p.titulo = pronta.tema;
            p.itens = textoDaPronta(pronta);
          }
          desenharCampos();
          atualizar(true);
        };
        campos.appendChild(
          rotulado(
            'Cruzadinha',
            lista(
              [{ valor: '', nome: 'Escrever a minha' }, ...CRUZADINHAS_PRONTAS.map((x) => ({ valor: x.id, nome: `Pronta: ${x.tema}` }))],
              p.pronta ?? '',
              (v) => escolherPronta(v || undefined),
            ),
          ),
        );
        if (p.pronta) {
          campos.appendChild(botao('🔀 Outra cruzadinha pronta', () => escolherPronta(proximaPronta(p.pronta).id)));
        }
        campos.appendChild(rotulado('Título', campoTexto(p.titulo, (v) => ((p.titulo = v), atualizar()))));
        const palavras = areaDeTexto(p.itens, 10, (v) => {
          p.itens = v;
          p.pronta = undefined; // mexeu nas palavras: virou a cruzadinha de quem escreveu
          atualizar();
        });
        if (p.pronta) {
          // escondidas, para quem vai jogar não ver as respostas
          const ver = el('details', 'folhas-silabas');
          ver.appendChild(el('summary', undefined, 'Ver as palavras (para quem ensina)'));
          ver.appendChild(palavras);
          campos.appendChild(ver);
        } else {
          campos.appendChild(rotulado('Palavras e dicas', palavras, 'Uma por linha, assim: PALAVRA: dica'));
        }
        campos.appendChild(marcar('Folha de respostas junto', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        break;
      }
      case 'jogo': {
        campos.appendChild(
          rotulado(
            'Qual jogo?',
            lista(
              (Object.keys(NOMES_DOS_JOGOS) as Array<keyof typeof NOMES_DOS_JOGOS>).map((valor) => ({ valor, nome: NOMES_DOS_JOGOS[valor] })),
              p.jogo,
              (v) => {
                // os cartões de frase começam com palavras de fazer frase (ELE QUERER ÁGUA)
                if (v === 'frases' && p.pecas === (pedidoInicial('jogo') as typeof p).pecas) p.pecas = PALAVRAS_DE_FRASE;
                p.jogo = v;
                desenharCampos();
                atualizar(true);
              },
            ),
          ),
        );
        if (p.jogo === 'memoria-braille' || p.jogo === 'frases') {
          campos.appendChild(
            el(
              'p',
              'texto-sobre',
              p.jogo === 'frases'
                ? 'Uma carta por palavra, com o desenho quando o app tem. A última folha é a tira onde a frase se monta. Ligue o braille embaixo para a palavra sair também em braille.'
                : 'Uma carta tem a figura e a palavra; a outra, só a palavra em braille, grande. Imprima também o Alfabeto braille (em Atividades) para consultar durante o jogo.',
            ),
          );
        }
        if (p.jogo === 'damas' || p.jogo === 'xadrez') {
          campos.appendChild(el('p', 'texto-sobre', 'Sai o tabuleiro numa folha e as peças de recortar em outra.'));
          break;
        }
        campos.appendChild(
          rotulado('Palavras das peças', areaDeTexto(p.pecas, 9, (v) => ((p.pecas = v), atualizar())), 'Uma por linha. Se o app tiver o desenho da palavra, ele entra na peça.'),
        );
        const desenhos = el('details', 'folhas-silabas');
        desenhos.appendChild(el('summary', undefined, 'Palavras que têm desenho'));
        desenhos.appendChild(el('p', 'texto-sobre', NOMES_COM_DESENHO.join(' · ')));
        campos.appendChild(desenhos);
        if (p.jogo === 'memoria' || p.jogo === 'memoria-leitura' || p.jogo === 'memoria-braille') {
          campos.appendChild(marcar('Folha de verso (para imprimir atrás)', p.verso, (v) => ((p.verso = v), atualizar(true))));
        }
        if (p.jogo === 'memoria' || p.jogo === 'memoria-leitura' || p.jogo === 'memoria-braille' || p.jogo === 'frases') {
          campos.appendChild(marcar('Modo otimizado: cartas menores (47 mm), 20 por folha, para aproveitar melhor a área da folha', p.economia === true, (v) => ((p.economia = v || undefined), atualizar(true))));
        }
        if (p.jogo === 'bingo') {
          campos.appendChild(
            rotulado(
              'Tamanho da cartela',
              lista(
                [
                  { valor: 3 as const, nome: '9 casas (3 por 3)' },
                  { valor: 4 as const, nome: '16 casas (4 por 4)' },
                ],
                p.lado,
                (v) => ((p.lado = v), atualizar(true)),
              ),
            ),
          );
          campos.appendChild(rotulado('Quantas cartelas', campoNumero(p.cartelas, (v) => ((p.cartelas = v), atualizar()), 1, 40)));
          const outras = el('button', 'botao-opcao', '🔀 Outras cartelas');
          outras.type = 'button';
          outras.addEventListener('click', () => ((p.semente = (p.semente || 0) + 1), atualizar(true)));
          campos.appendChild(outras);
        }
        break;
      }
      case 'matematica': {
        campos.appendChild(
          rotulado(
            'Qual folha?',
            lista(
              (Object.keys(NOMES_DA_MATEMATICA) as Array<keyof typeof NOMES_DA_MATEMATICA>).map((valor) => ({ valor, nome: NOMES_DA_MATEMATICA[valor] })),
              p.modelo,
              (v) => ((p.modelo = v), desenharCampos(), atualizar(true)),
            ),
          ),
        );
        if (p.modelo === 'ler' || p.modelo === 'marcar') {
          campos.appendChild(
            rotulado('Horas', areaDeTexto(p.horas, 7, (v) => ((p.horas = v), atualizar())), 'Uma por linha, assim: 7:15. Seis relógios por folha.'),
          );
          campos.appendChild(marcar('Folha de respostas junto', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        }
        if (p.modelo === 'reta') {
          const faixa = el('div', 'folhas-abc');
          faixa.appendChild(rotulado('De', campoNumero(p.de, (v) => ((p.de = v), atualizar()), -100, 1000)));
          faixa.appendChild(rotulado('Até', campoNumero(p.ate, (v) => ((p.ate = v), atualizar()), -100, 1000)));
          campos.appendChild(faixa);
          campos.appendChild(marcar('Deixar retas sem número, para completar', p.completar, (v) => ((p.completar = v), atualizar(true))));
        }
        break;
      }
      case 'capa': {
        campos.appendChild(rotulado('Qual capa?', lista(opcoes(NOMES_DAS_CAPAS), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo !== 'abnt') {
          campos.appendChild(rotulado('Ornamento', lista(opcoes(ORNAMENTOS), p.ornamento, (v) => ((p.ornamento = v), atualizar(true)))));
        }
        const alto = areaDeTexto(p.alto, 3, (v) => ((p.alto = v), atualizar()));
        alto.autocapitalize = 'words';
        campos.appendChild(
          rotulado(p.modelo === 'abnt' ? 'Instituição (escola, faculdade, curso)' : 'No alto (escola, turma, disciplina)', alto, 'Uma linha por linha da capa. Pode ficar vazio.'),
        );
        campos.appendChild(rotulado('Título', campoTexto(p.titulo, (v) => ((p.titulo = v), atualizar()), 120)));
        campos.appendChild(rotulado('Subtítulo', campoTexto(p.subtitulo, (v) => ((p.subtitulo = v), atualizar()), 160)));
        campos.appendChild(
          rotulado(p.modelo === 'abnt' ? 'Autor ou autores' : 'Nome', campoTexto(p.nome, (v) => ((p.nome = v), atualizar()), 120), p.modelo === 'moldura' ? 'Vazio: sai a linha para escrever o nome à mão.' : undefined),
        );
        if (p.modelo === 'leituras') {
          const itens = areaDeTexto(p.itens, 6, (v) => ((p.itens = v), atualizar()));
          itens.autocapitalize = 'sentences';
          campos.appendChild(
            rotulado('Leituras', itens, 'Uma por linha, até oito. O que vem antes do travessão (—) sai maior, em cima; o que vem depois, menor, embaixo.'),
          );
        }
        const rodape = areaDeTexto(p.rodape, 2, (v) => ((p.rodape = v), atualizar()));
        rodape.autocapitalize = 'words';
        campos.appendChild(rotulado('Embaixo (cidade, ano)', rodape));
        // negrito e itálico por parte (o padrão do modelo vem marcado)
        const partes: Array<[ParteDaCapa, string]> = [
          ['titulo', 'Título'],
          ['subtitulo', 'Subtítulo'],
          ['nome', p.modelo === 'abnt' ? 'Autor' : 'Nome'],
        ];
        if (p.modelo === 'leituras') partes.push(['cima', 'Leituras, linha de cima'], ['baixo', 'Leituras, linha de baixo']);
        const estilos = el('div', 'folhas-estilos');
        for (const [parte, nome] of partes) {
          const atual = p.estilos?.[parte] ?? ESTILOS_PADRAO[p.modelo][parte];
          estilos.appendChild(
            rotulado(nome, lista(opcoes(NOMES_DOS_ESTILOS), atual, (v) => ((p.estilos = { ...p.estilos, [parte]: v }), atualizar(true)))),
          );
        }
        campos.appendChild(rotulado('Negrito e itálico', estilos));
        break;
      }
      case 'sequencia': {
        campos.appendChild(
          rotulado(
            'Livro',
            lista(LIVROS_DA_SEQUENCIA.map((l) => ({ valor: l.id, nome: l.titulo })), p.livro, (v) => {
              p.livro = v;
              p.palavras = '';
              desenharCampos();
              atualizar(true);
            }),
          ),
        );
        const partes = el('div', 'folhas-partes');
        for (const parte of Object.keys(NOMES_DAS_PARTES) as ParteDaSequencia[]) {
          partes.appendChild(
            marcar(NOMES_DAS_PARTES[parte], p.partes?.[parte] ?? true, (v) => {
              p.partes = { ...p.partes, [parte]: v };
              atualizar(true);
            }),
          );
        }
        campos.appendChild(rotulado('O que vai no caderno', partes));
        if (p.partes?.caca ?? true) {
          const livro = obterLivro(p.livro);
          const sugeridas = livro ? sugerirPalavras(livro) : [];
          const palavras = areaDeTexto(p.palavras ?? '', 6, (v) => ((p.palavras = v), atualizar()));
          palavras.placeholder = sugeridas.join('\n');
          campos.appendChild(
            rotulado('Palavras do caça-palavras', palavras, 'Vazio: vão as que mais aparecem na história (em cinza). Troque à vontade, uma por linha.'),
          );
          campos.appendChild(
            botao('Começar das sugeridas', () => {
              p.palavras = sugeridas.join('\n');
              desenharCampos();
              atualizar(true);
            }),
          );
        }
        break;
      }
      case 'rotina': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DA_ROTINA), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        const modelos = el('div', 'folhas-botoes');
        for (const m of Object.values(MODELOS_DE_ROTINA)) {
          modelos.appendChild(
            botao(m.nome, () => {
              p.titulo = m.titulo;
              p.passos = m.passos;
              desenharCampos();
              atualizar(true);
            }),
          );
        }
        campos.appendChild(rotulado('Começar de um modelo', modelos));
        campos.appendChild(rotulado('Título', campoTexto(p.titulo, (v) => ((p.titulo = v), atualizar()))));
        const passos = areaDeTexto(p.passos, 9, (v) => ((p.passos = v), atualizar()));
        passos.autocapitalize = 'sentences';
        campos.appendChild(rotulado('Passos', passos, 'Um por linha, na ordem. A hora é opcional: 7:00 Acordar.'));
        const desenhos = el('details', 'folhas-silabas');
        desenhos.appendChild(el('summary', undefined, 'Palavras que têm desenho'));
        desenhos.appendChild(el('p', 'texto-sobre', NOMES_COM_DESENHO.join(' · ')));
        campos.appendChild(desenhos);
        campos.appendChild(marcar('Letra de forma maiúscula', p.maiusculas, (v) => ((p.maiusculas = v), atualizar(true))));
        if (p.modelo === 'cartoes' || p.modelo === 'primeiroDepois') {
          campos.appendChild(marcar('Hora nos cartões', p.hora, (v) => ((p.hora = v), atualizar(true))));
        }
        break;
      }
      case 'silabas': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DAS_SILABAS), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo === 'familias') {
          campos.appendChild(rotulado('Famílias', campoTexto(p.familias, (v) => ((p.familias = v), atualizar()), 80), 'O começo de cada família, separado por espaço: B C D, ou CH LH NH QU.'));
          campos.appendChild(marcar('Só a primeira sílaba escrita (para completar)', p.completar, (v) => ((p.completar = v), atualizar(true))));
        } else {
          const dica =
            p.modelo === 'moveis'
              ? 'Uma palavra por linha. O desenho entra se o app tiver.'
              : 'Palavras (o app separa) ou sílabas soltas: BA BE BI BO BU.';
          campos.appendChild(rotulado(p.modelo === 'moveis' ? 'Palavras' : 'Palavras ou sílabas', areaDeTexto(p.palavras, 8, (v) => ((p.palavras = v), atualizar())), dica));
        }
        if (p.modelo === 'bingo') {
          campos.appendChild(rotulado('Quantas cartelas', campoNumero(p.cartelas, (v) => ((p.cartelas = v), atualizar()), 1, 40)));
          campos.appendChild(botao('🔀 Outras cartelas', () => ((p.semente = (p.semente || 0) + 1), atualizar(true))));
        }
        break;
      }
      case 'logica': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DA_LOGICA), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo === 'labirinto') {
          campos.appendChild(
            rotulado(
              'Tamanho',
              lista(
                [
                  { valor: 'facil' as const, nome: 'Pequeno (6 × 8)' },
                  { valor: 'medio' as const, nome: 'Médio (12 × 15)' },
                  { valor: 'dificil' as const, nome: 'Grande (20 × 26)' },
                ],
                p.nivel,
                (v) => ((p.nivel = v), atualizar(true)),
              ),
            ),
          );
        }
        campos.appendChild(botao(p.modelo === 'labirinto' ? '🔀 Outro labirinto' : '🔀 Outro sudoku', () => ((p.semente = (p.semente || 0) + 1), atualizar(true))));
        campos.appendChild(marcar('Folha de respostas junto', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        break;
      }
      case 'contas': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DAS_CONTAS), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo === 'armadas') {
          campos.appendChild(
            rotulado(
              'Operação',
              lista(
                [
                  { valor: '+' as const, nome: 'Adição (+)' },
                  { valor: '-' as const, nome: 'Subtração (–)' },
                  { valor: 'x' as const, nome: 'Multiplicação (×) por um algarismo' },
                  { valor: '/' as const, nome: 'Divisão (÷) exata, por um algarismo' },
                ],
                p.operacao,
                (v) => ((p.operacao = v), desenharCampos(), atualizar(true)),
              ),
            ),
          );
          campos.appendChild(
            rotulado('Algarismos do primeiro número', lista([1, 2, 3, 4].map((v) => ({ valor: v, nome: String(v) })), p.algarismos, (v) => ((p.algarismos = v), atualizar(true)))),
          );
          if (p.operacao === '+' || p.operacao === '-') {
            campos.appendChild(marcar(p.operacao === '+' ? 'Com "vai um"' : 'Com "empresta"', p.reagrupar, (v) => ((p.reagrupar = v), atualizar(true))));
          }
          campos.appendChild(rotulado('Quantas contas', campoNumero(p.quantas, (v) => ((p.quantas = v), atualizar()), 1, 40), ampliada ? 'Seis por folha (folha ampliada).' : p.operacao === '/' ? 'Dez por folha.' : 'Doze por folha.'));
          campos.appendChild(botao('🔀 Outras contas', () => ((p.semente = (p.semente || 0) + 1), atualizar(true))));
          const proprias = areaDeTexto(p.proprias ?? '', 5, (v) => ((p.proprias = v), atualizar()));
          proprias.placeholder = '345 + 278\n502 - 167\n36 x 4\n84 ÷ 4';
          proprias.autocapitalize = 'off';
          proprias.inputMode = 'text';
          campos.appendChild(
            rotulado('Ou escreva as suas contas', proprias, 'Uma por linha (pode misturar + – × ÷). Com contas aqui, a folha usa estas; vazia, o app inventa.'),
          );
          campos.appendChild(marcar('Folha de respostas junto', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        } else {
          if (p.modelo === 'tabuada') campos.appendChild(rotulado('Tabuada do', campoNumero(p.numero, (v) => ((p.numero = v), atualizar()), 1, 20)));
          campos.appendChild(marcar('Para completar', p.completar, (v) => ((p.completar = v), atualizar(true))));
        }
        break;
      }
      case 'recortar': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DO_RECORTAR), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo === 'posicional') {
          campos.appendChild(
            rotulado(
              'Até qual ordem',
              lista(
                [
                  { valor: 3 as const, nome: 'Centena (C D U)' },
                  { valor: 4 as const, nome: 'Unidade de milhar (UM C D U)' },
                  { valor: 6 as const, nome: 'Centena de milhar (CM DM UM C D U)' },
                ],
                p.ordens,
                (v) => ((p.ordens = v), atualizar(true)),
              ),
            ),
          );
        }
        break;
      }
      case 'motora':
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DA_MOTORA), p.modelo, (v) => ((p.modelo = v), atualizar(true)))));
        break;
      case 'geometria':
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DA_GEOMETRIA), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo === 'contar') campos.appendChild(marcar('Folha de respostas junto', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        campos.appendChild(el('p', 'texto-sobre', 'As mesmas formas da pintura do app: toque em Pintar e cada forma vira uma parte para o balde.'));
        break;
      case 'cartoes': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DOS_CARTOES), p.modelo, v => {
          p.modelo = v;
          desenharCampos();
          campos.querySelector('select')?.focus({ preventScroll: true });
          atualizar(true);
        })));
        if (p.modelo === 'hq') {
          campos.appendChild(
            rotulado(
              'Quadros',
              lista([3, 4, 6].map((v) => ({ valor: v as 3 | 4 | 6, nome: `${v} quadros` })), p.quadros, (v) => ((p.quadros = v), atualizar(true))),
            ),
          );
          campos.appendChild(marcar('Linhas para escrever embaixo de cada quadro', p.linhas, (v) => ((p.linhas = v), atualizar(true))));
          break;
        }
        if (p.modelo === 'qr' || p.modelo === 'qr-pedra' || p.modelo === 'qr-os-dois') {
          campos.appendChild(el('p', 'texto-sobre', 'Oito cartões por folha, com o endereço, o desenho do app e o nome em braille. A câmera do celular abre o app. O Pedra Angular é o irmão do Historinhas: livros para ler, com letra grande e leitura em voz alta.'));
          break;
        }
        if (p.modelo === 'marcadores') {
          const estilo = lista(opcoes(ESTILOS_DE_MARCADOR), p.marcador ?? 'leitura', v => {
            p.marcador = v;
            desenharCampos();
            campos.querySelector<HTMLSelectElement>('#estilo-marcador')?.focus({ preventScroll: true });
            atualizar(true);
          });
          estilo.id = 'estilo-marcador';
          campos.append(rotulado('Estilo do marcador', estilo, 'Quatro por folha A4. Recorte nas linhas tracejadas.'));
        }
        const nomes = areaDeTexto(p.nomes, 5, (v) => ((p.nomes = v), atualizar()));
        nomes.autocapitalize = 'words';
        const decorado = p.modelo === 'marcadores' && p.marcador && ehColecao(p.marcador);
        campos.appendChild(rotulado('Nomes', nomes, decorado
          ? 'Um por linha. Até 10 letras, o nome fica na vertical. Acima disso, sai a inicial. O nome completo fica no rodapé. Deixe vazio para pintar A, B, C e D.'
          : 'Um por linha. Sem nomes, fica espaço para escrever à mão.'));
        if (p.modelo !== 'marcadores') {
          campos.appendChild(rotulado(p.modelo === 'crachas' ? 'Segunda linha (turma, escola)' : 'Turma', campoTexto(p.linha2 ?? '', (v) => ((p.linha2 = v), atualizar()), 40)));
          if (p.modelo === 'etiquetas') {
            campos.appendChild(rotulado('Matéria', campoTexto(p.materia ?? '', (v) => ((p.materia = v), atualizar()), 40), 'Vazia, fica a linha para escrever.'));
          }
        }
        break;
      }
      case 'pictogramas': {
        campos.appendChild(
          rotulado('Qual folha?', lista(opcoes(NOMES_DOS_PICTOGRAMAS_DA_FOLHA), p.modelo, (v) => {
            if (v === 'colorir') p.folha = 'arvore';
            else if (v === 'dado') p.folha = 'kit';
            else if (p.modelo === 'colorir' || p.modelo === 'dado') p.folha = 'todos';
            p.modelo = v;
            desenharCampos();
            atualizar(true);
          })),
        );
        if (p.modelo === 'colorir') {
          campos.appendChild(rotulado('Qual desenho?', lista(opcoes(nomesParaColorir), p.folha, (v) => ((p.folha = v), atualizar(true)))));
          break;
        }
        if (p.modelo === 'dado') {
          const jogos = nomesDosJogosDeDados();
          if (!(p.folha in jogos)) p.folha = 'kit';
          campos.appendChild(rotulado('Quais dados', lista(opcoes(jogos), p.folha, (v) => ((p.folha = v), desenharCampos(), atualizar(true)))));
          if (p.folha === MEU_DADO) {
            p.meuNome ??= 'INCLUSÃO';
            p.meuDado ??= PALAVRAS_DO_MEU_DADO;
            const modelos = modelosDoMeuDado();
            const escolha = el('select');
            escolha.appendChild(el('option', undefined, 'Escolha um assunto para começar…'));
            modelos.forEach((m, i) => {
              const op = el('option', undefined, m.nome);
              op.value = String(i);
              escolha.appendChild(op);
            });
            escolha.addEventListener('change', () => {
              const m = modelos[Number(escolha.value)];
              if (!m) return;
              p.meuNome = m.titulo;
              p.meuDado = m.palavras;
              desenharCampos();
              atualizar(true);
            });
            campos.appendChild(rotulado('Começar de um modelo', escolha));
            campos.appendChild(rotulado('Nome do dado', campoTexto(p.meuNome, (v) => ((p.meuNome = v), atualizar()), 30)));
            const palavras = areaDeTexto(p.meuDado, 8, (v) => ((p.meuDado = v), atualizar()));
            campos.appendChild(rotulado('Palavras', palavras, 'Uma por linha. A cada seis palavras, um dado. Palavra que o app conhece sai com o desenho.'));
          }
          if (p.folha === ESCOLHER_DADOS) {
            const marcados = new Set(p.dados ?? []);
            const caixa = el('div', 'folhas-dados');
            for (const d of DADOS_PRONTOS) {
              caixa.appendChild(
                marcar(d.descricao, marcados.has(d.id), (v) => {
                  if (v) marcados.add(d.id);
                  else marcados.delete(d.id);
                  // na ordem da lista: quem, o que faz, o quê
                  p.dados = DADOS_PRONTOS.filter((x) => marcados.has(x.id)).map((x) => x.id);
                  atualizar(true);
                }),
              );
            }
            campos.appendChild(caixa);
          }
          campos.appendChild(marcar('Colorido pela categoria (pessoas, ações, coisas…)', p.cores, (v) => ((p.cores = v), atualizar(true))));
          campos.appendChild(
            el(
              'p',
              'texto-sobre',
              'Brincadeira: um dado de QUEM, um de verbos e os de objeto que combinam com ele (comer e beber com Comidas ou Frutas; brincar e pegar com Brinquedos, Transporte ou Escola), para não cair COMER SABONETE. Escolha qual dado de objeto entra na rodada, jogue e leia o que caiu em cima: ELE · COMER · PÃO. Cada dado tem seis pictogramas diferentes. Em «Escolher dado por dado», marque quantos quiser (três por folha). Ligue o braille embaixo para a palavra sair também em braille em cada face. Com a folha ampliada, sai um dado grande por folha (faces de 6,3 cm), para baixa visão.',
            ),
          );
          break;
        }
        const grupos = nomesDosGrupos();
        campos.appendChild(rotulado('Quais pictogramas', lista(opcoes(grupos), p.folha in grupos ? p.folha : 'todos', (v) => ((p.folha = v), atualizar(true)))));
        campos.appendChild(marcar('Colorido pela categoria (pessoas, ações, coisas…)', p.cores, (v) => ((p.cores = v), atualizar(true))));
        if (p.modelo !== 'prancha') {
          campos.appendChild(marcar('Verso das cartas: a cor e o nome do monte, para separar sem virar (frente e verso)', p.verso, (v) => ((p.verso = v), atualizar(true))));
          campos.appendChild(marcar('Modo otimizado: cartas menores (47 mm), 20 por folha, para aproveitar melhor a área da folha', p.economia === true, (v) => ((p.economia = v || undefined), atualizar(true))));
          campos.appendChild(
            el(
              'p',
              'texto-sobre',
              'Brincadeira: escolha «Montar frase» em Quais pictogramas. Recorte, faça três montes (quem, o que faz, o quê) e tire uma carta de cada: ELE · QUERER · ÁGUA. Uma frase tem pelo menos três cartas. Troque uma carta e a frase fica engraçada. Depois, diga a frase na prancha do app.',
            ),
          );
        }
        break;
      }
      case 'braille': {
        campos.appendChild(rotulado('Qual folha?', lista(opcoes(NOMES_DO_BRAILLE), p.modelo, (v) => ((p.modelo = v), desenharCampos(), atualizar(true)))));
        if (p.modelo === 'molde') {
          campos.appendChild(
            rotulado('Palavras', areaDeTexto(p.palavras, 8, (v) => ((p.palavras = v), atualizar())), 'Uma por linha (pode ser uma frase curta). Maiúscula e acento saem com o sinal certo.'),
          );
        }
        campos.appendChild(
          el(
            'p',
            'texto-sobre',
            'Pontinho preto não se lê com o dedo: é um molde, para quem enxerga ver como se faz. Cole uma bolinha (miçanga, feijão, cola relevo) em cada ponto cheio, ou fure pelo avesso com a punção.',
          ),
        );
        break;
      }
      // OS CADERNOS PRONTOS (2026-11-20): as folhas dos livros, todas, um grupo ou uma só
      case 'alfabetos':
      case 'numeros':
      case 'lerOMundo': {
        const caderno: Caderno = p.tipo === 'alfabetos' ? p.caderno : p.tipo === 'numeros' ? 'numeros' : 'ler-o-mundo';
        if (p.tipo === 'alfabetos') {
          campos.appendChild(
            rotulado(
              'Qual alfabeto',
              lista(opcoes(NOMES_DOS_CADERNOS), ehColecao(p.caderno) ? 'enfeitadas' : p.caderno, (v) => {
                p.caderno = v === 'enfeitadas' ? 'vivario' : v;
                p.folha = v === 'enfeitadas' ? 'tabela' : 'grupo:Alfabeto completo';
                desenharCampos();
                campos.querySelector('select')?.focus({ preventScroll: true });
                atualizar(true);
              }),
            ),
          );
          if (ehColecao(p.caderno)) {
            escolherCapitular(campos, p.caderno, p.folha, (colecao, folha) => {
              p.caderno = colecao;
              p.folha = folha;
              atualizar(true);
            });
            break;
          }
        }
        campos.appendChild(
          rotulado(
            'Quais folhas',
            lista(opcoesDeFolha(caderno), p.folha, (v) => {
              p.folha = v;
              desenharCampos();
              atualizar(true);
            }),
            p.tipo === 'lerOMundo'
              ? 'Para jovens e adultos: sem cara de coisa de criança. Cada ficha parte de uma palavra que se vê na rua.'
              : 'As mesmas folhas do livro da estante.',
          ),
        );
        if (p.tipo === 'lerOMundo' && p.folha === PALAVRA_PROPRIA) {
          // SÍLABAS SUGERIDAS (pendência 1, 2026-11-20): o separador do app propõe
          // as partes, e quem ensina usa, corrige ou ignora. A ficha só usa o que
          // está escrito no campo — o app nunca separa sozinho na folha.
          const sugestao = el('div', 'folhas-sugestao');
          const usar = botao('', () => undefined);
          const porque = el('p', 'folhas-dica');
          sugestao.append(usar, porque);
          let partesCampo: HTMLInputElement;
          const sugerir = () => {
            const palavra = p.palavra.trim();
            if (!palavra) {
              sugestao.hidden = true;
              return;
            }
            const sep = separarSilabas(palavra.toLocaleUpperCase('pt-BR'));
            const proposta = sep.silabas.join('-');
            sugestao.hidden = proposta === p.silabas.trim().toLocaleUpperCase('pt-BR');
            usar.textContent = `✨ Usar a sugestão: ${proposta}`;
            usar.onclick = () => {
              p.silabas = proposta;
              partesCampo.value = proposta;
              sugestao.hidden = true;
              atualizar();
            };
            porque.textContent = sep.conferir.length
              ? `É uma sugestão do app. Confira: ${sep.conferir.join('; ')}.`
              : 'É uma sugestão do app. Confira antes de usar.';
          };
          campos.appendChild(
            rotulado('A palavra', campoTexto(p.palavra, (v) => ((p.palavra = v), sugerir(), atualizar()), 14), 'Uma palavra só, até 14 letras. Ex.: ÔNIBUS'),
          );
          partesCampo = campoTexto(p.silabas, (v) => ((p.silabas = v), sugerir(), atualizar()), 40);
          campos.appendChild(
            rotulado('As partes (sílabas)', partesCampo, 'Separadas por traço: Ô-NI-BUS. Em branco, a ficha mostra letra por letra.'),
          );
          campos.appendChild(sugestao);
          sugerir();
          campos.appendChild(
            rotulado('Onde ela aparece', lista(opcoes(NOMES_DOS_CONTEXTOS), p.contexto, (v) => ((p.contexto = v), atualizar(true)))),
          );
        }
        break;
      }
      case 'pauta':
        campos.appendChild(
          rotulado(
            'Tipo de pauta',
            lista(
              (Object.keys(NOMES_DAS_PAUTAS) as Array<keyof typeof NOMES_DAS_PAUTAS>).map((valor) => ({ valor, nome: NOMES_DAS_PAUTAS[valor] })),
              p.modelo,
              (v) => ((p.modelo = v), atualizar(true)),
            ),
          ),
        );
        campos.appendChild(marcar('Linha de margem à esquerda', p.margem, (v) => ((p.margem = v), atualizar(true))));
        break;
      case 'grade':
        campos.appendChild(
          rotulado(
            'Tipo de papel',
            lista(
              (Object.keys(NOMES_DAS_GRADES) as Array<keyof typeof NOMES_DAS_GRADES>).map((valor) => ({ valor, nome: NOMES_DAS_GRADES[valor] })),
              p.modelo,
              (v) => ((p.modelo = v), atualizar(true)),
            ),
          ),
        );
        break;
      case 'reguas':
        campos.appendChild(el('p', 'texto-sobre', 'Duas réguas comuns de 18 cm e uma ampliada, para recortar no tracejado.'));
        break;
      case 'plano': {
        campos.appendChild(
          rotulado(
            'Tamanho dos eixos',
            lista(
              [5, 10, 15, 20].map((v) => ({ valor: v, nome: `de –${v} a ${v}` })),
              p.alcance,
              (v) => ((p.alcance = v), atualizar(true)),
            ),
          ),
        );
        campos.appendChild(marcar('Traçar uma parábola: y = ax² + bx + c', p.curva, (v) => ((p.curva = v), desenharCampos(), atualizar(true))));
        if (p.curva) {
          const abc = el('div', 'folhas-abc');
          abc.appendChild(rotulado('a', campoNumero(p.a, (v) => ((p.a = v), atualizar()), -50, 50, 0.5)));
          abc.appendChild(rotulado('b', campoNumero(p.b, (v) => ((p.b = v), atualizar()), -50, 50, 0.5)));
          abc.appendChild(rotulado('c', campoNumero(p.c, (v) => ((p.c = v), atualizar()), -50, 50, 0.5)));
          campos.appendChild(abc);
          campos.appendChild(marcar('Folha de respostas com a conta de Bhaskara', p.respostas, (v) => ((p.respostas = v), atualizar(true))));
        }
        break;
      }
      case 'calendario': {
        campos.appendChild(
          rotulado(
            'Modelo',
            lista(
              [
                { valor: 'figura' as const, nome: 'Mês com figura no alto e números grandes' },
                { valor: 'anotar' as const, nome: 'Mês com lugar para anotar' },
                { valor: 'ano' as const, nome: 'O ano inteiro numa folha' },
              ],
              p.modelo,
              (v) => ((p.modelo = v), desenharCampos(), atualizar(true)),
            ),
          ),
        );
        if (p.modelo !== 'ano') {
          campos.appendChild(
            rotulado('Mês', lista(MESES.map((nome, i) => ({ valor: i + 1, nome })), p.mes, (v) => ((p.mes = v), atualizar(true)))),
          );
        }
        campos.appendChild(rotulado('Ano', campoNumero(p.ano, (v) => ((p.ano = v), atualizar()), 1900, 2200)));
        if (p.modelo !== 'ano') {
          campos.appendChild(marcar('Marcar os feriados nacionais', p.feriados, (v) => ((p.feriados = v), atualizar(true))));
        }
        if (p.modelo === 'figura') {
          const arquivo = el('input');
          arquivo.type = 'file';
          arquivo.accept = 'image/png,image/jpeg,image/webp';
          arquivo.addEventListener('change', async () => {
            const f = arquivo.files?.[0];
            const reduzida = f ? await reduzirParaCalendario(f) : undefined;
            p.imagem = reduzida?.url;
            p.aspecto = reduzida?.aspecto;
            p.zoom = 1;
            p.posX = 50;
            p.posY = 50;
            desenharCampos();
            atualizar(true);
          });
          campos.appendChild(rotulado('Figura do alto', arquivo, 'Uma foto ou desenho do aparelho. Sem figura, fica a moldura para desenhar ou colar.'));
          if (p.imagem) {
            if (p.aspecto) {
              const aspecto = p.aspecto;
              const tamanho = el('input');
              tamanho.type = 'range';
              tamanho.min = String(Math.round(zoomFiguraInteira(aspecto) * 100));
              tamanho.max = '300';
              tamanho.value = String(Math.round((p.zoom ?? 1) * 100));
              tamanho.addEventListener('input', () => ((p.zoom = Number(tamanho.value) / 100), atualizar(true)));
              campos.appendChild(rotulado('Tamanho da figura', tamanho, 'Para mudar o que aparece, arraste a figura na prévia ao lado.'));
              const botoes = el('div', 'folhas-botoes');
              botoes.appendChild(
                botao('Figura inteira', () => {
                  p.zoom = zoomFiguraInteira(aspecto);
                  p.posX = 50;
                  p.posY = 50;
                  tamanho.value = String(Math.round(p.zoom * 100));
                  atualizar(true);
                }),
              );
              botoes.appendChild(
                botao('Preencher a moldura', () => {
                  p.zoom = 1;
                  p.posX = 50;
                  p.posY = 50;
                  tamanho.value = '100';
                  atualizar(true);
                }),
              );
              campos.appendChild(botoes);
            }
            const tirar = el('button', 'botao-opcao', 'Tirar a figura');
            tirar.type = 'button';
            tirar.addEventListener('click', () => ((p.imagem = undefined), desenharCampos(), atualizar(true)));
            campos.appendChild(tirar);
          }
        }
        break;
      }
    }
  };

  // O catálogo mantém a busca e o foco enquanto a professora monta a folha.
  const titulo = el('h2', 'folhas-titulo');
  titulo.tabIndex = -1;
  const nomeAtual = () => {
    const p = pedido();
    if (p.tipo === 'alfabetos' && ehColecao(p.caderno)) return 'Letras enfeitadas';
    if (p.tipo === 'cartoes') return NOMES_DOS_CARTOES[p.modelo];
    return ROTULOS[tipo];
  };
  const abrir = (a?: FolhaAchada) => {
    if (a) {
      tipo = a.tipo;
      secao = a.secao;
      a.aplicar?.(pedido());
    }
    catalogo.menu.hidden = true;
    corpo.hidden = false;
    desenharCampos();
    atualizar(true);
    titulo.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  const catalogo = menuFolhas(abrir, abrirCodigo, pedidos[tipo] ? nomeAtual() : undefined);
  function trocar() {
    corpo.hidden = true;
    catalogo.retornar(nomeAtual());
  }
  function voltar() {
    if (!corpo.hidden) trocar();
    else if (!catalogo.voltar()) nav.voltar();
  }
  const navegacao = el('div', 'folhas-navegacao');
  navegacao.append(botao('Trocar folha', trocar), verPrevia);
  formulario.append(navegacao, titulo, campos);
  const seletorLetra = lista(opcoes(NOMES_DAS_LETRAS), letra, (v) => ((letra = v), atualizar(true)));
  campoLetra = rotulado('Letra das folhas', seletorLetra);
  formulario.appendChild(campoLetra);
  mostrarLetra();
  // sem a palavra "acessibilidade": é só uma folha maior, para quem quiser
  const caixaAmpliada = marcar('Folha ampliada com letras e traços mais grossos', ampliada, (v) => {
    ampliada = v;
    desenharCampos(); // as dicas do formulário mudam (seis contas por folha, não doze)
    atualizar(true);
  });
  formulario.appendChild(caixaAmpliada);
  const caixaBraille = marcar('Braille nas peças e nomes compatíveis', braille, (v) => {
    braille = v;
    atualizar(true);
  });
  formulario.appendChild(caixaBraille);
  formulario.appendChild(
    rotulado(
      'Imprimir',
      lista(opcoes(NOMES_PARA_QUEM), paraQuem, (v) => ((paraQuem = v), atualizar(true))),
      'A versão do professor são as folhas de respostas. Folha sem resposta sai igual nas duas.',
    ),
  );
  formulario.appendChild(avisos);

  const imprimir = comIcone(el('button', 'botao-grande'), ICONE.folhas, 'Imprimir ou guardar em PDF', 'solto');
  imprimir.type = 'button';
  imprimir.addEventListener('click', () => {
    if (!resultado?.folhas.length) return;
    const vao = folhasPara(resultado.folhas, paraQuem);
    if (!vao.length) return;
    const sufixo = paraQuem === 'aluno' ? ' - aluno' : paraQuem === 'professor' ? ' - professor' : '';
    imprimirDocumento(resultado.titulo + sufixo, corpoCadernoA4(vao), cssCadernoA4());
  });
  formulario.append(quantidade, imprimir);
  formulario.appendChild(
    el('p', 'folhas-dica', 'No computador, a janela de impressão tem "Salvar como PDF". Deixe a escala em 100% para as medidas saírem certas.'),
  );

  // --- o código da folha: discreto, num cantinho, fechado por padrão ---
  const caixaCodigo = el('details', 'folhas-codigo');
  caixaCodigo.appendChild(el('summary', undefined, 'Código da folha'));
  const linhaCodigo = el('div', 'folhas-botoes');
  const textoDoCodigo = el('code', 'folhas-codigo-texto');
  const copiar = botao('Copiar', () => {
    void navigator.clipboard?.writeText(codigoAtual).then(
      () => (copiar.textContent = 'Copiado'),
      () => (copiar.textContent = 'Não deu para copiar'),
    );
    window.setTimeout(() => (copiar.textContent = 'Copiar'), 1800);
  });
  linhaCodigo.append(textoDoCodigo, copiar);
  caixaCodigo.appendChild(linhaCodigo);
  caixaCodigo.appendChild(
    el('p', 'folhas-dica', 'Digitado aqui, monta a mesma folha de novo, com as respostas. Bom para matemática e para o que se quer refazer igual.'),
  );
  caixaCodigo.appendChild(
    marcar('Imprimir o código no pé da folha do professor', imprimirCodigo, (v) => ((imprimirCodigo = v), atualizar(true))),
  );
  const entradaCodigo = campoTexto('', () => undefined, 400);
  entradaCodigo.placeholder = 'H1-…';
  entradaCodigo.autocapitalize = 'characters';
  entradaCodigo.spellcheck = false;
  function abrirCodigo(codigo: string): string | undefined {
    const d = decodificar(codigo);
    if ('erro' in d) return d.erro;
    tipo = d.pedido.tipo;
    pedidos[tipo] = d.pedido;
    // o código lembra se a folha era a ampliada
    ampliada = d.pedido.ampliada === true;
    const marcador = caixaAmpliada.querySelector('input');
    if (marcador) marcador.checked = ampliada;
    braille = d.pedido.braille === true;
    const marcadorBraille = caixaBraille.querySelector('input');
    if (marcadorBraille) marcadorBraille.checked = braille;
    letra = d.letra;
    // o código pode ser de outra seção: a oficina vai até ela
    if (!tiposDaSecao(secao).some((t) => t.tipo === tipo)) secao = TIPOS.find((t) => t.tipo === tipo)?.secao ?? secao;
    seletorLetra.value = letra;
    seletorLetra.dispatchEvent(new Event('input'));
    entradaCodigo.value = '';
    abrir();
    for (const a of d.avisos) window.setTimeout(() => avisos.appendChild(el('li', undefined, a)), 50);
  }
  const montar = botao('Montar a folha', () => {
    const erro = abrirCodigo(entradaCodigo.value);
    if (erro) avisos.replaceChildren(el('li', undefined, erro));
  });
  entradaCodigo.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') montar.click();
  });
  caixaCodigo.appendChild(rotulado('Montar uma folha pelo código', entradaCodigo));
  caixaCodigo.appendChild(montar);
  formulario.appendChild(caixaCodigo);

  corpo.append(formulario, areaPrevia);

  // Arrastar a figura do calendário na prévia: muda a posição (posX/posY).
  const figuraArrastavel = (): (Pedido & { tipo: 'calendario' }) | undefined => {
    const p = pedido();
    return p.tipo === 'calendario' && p.modelo === 'figura' && p.imagem && p.aspecto ? p : undefined;
  };
  let arrasto: { x: number; y: number; posX: number; posY: number; unidade: number } | undefined;
  previa.addEventListener('pointerdown', (ev) => {
    const p = figuraArrastavel();
    const svg = previa.querySelector('svg');
    if (!p || !svg) return;
    const caixa = svg.getBoundingClientRect();
    const unidade = 800 / caixa.width; // unidades da folha por pixel da tela
    const fx = (ev.clientX - caixa.left) * unidade;
    const fy = (ev.clientY - caixa.top) * unidade;
    const m = MOLDURA_DA_FIGURA;
    if (fx < m.x || fx > m.x + m.w || fy < m.y || fy > m.y + m.h) return;
    arrasto = { x: ev.clientX, y: ev.clientY, posX: p.posX ?? 50, posY: p.posY ?? 50, unidade };
    previa.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  previa.addEventListener('pointermove', (ev) => {
    const p = figuraArrastavel();
    if (!arrasto || !p) return;
    const e = encaixeDaFigura(p.aspecto!, p.zoom);
    const m = MOLDURA_DA_FIGURA;
    // posição 0..100 ↔ a figura percorre a sobra (moldura − figura)
    const sobraX = m.w - e.w;
    const sobraY = m.h - e.h;
    const dx = (ev.clientX - arrasto.x) * arrasto.unidade;
    const dy = (ev.clientY - arrasto.y) * arrasto.unidade;
    if (Math.abs(sobraX) > 0.5) p.posX = Math.min(100, Math.max(0, arrasto.posX + (dx / sobraX) * 100));
    if (Math.abs(sobraY) > 0.5) p.posY = Math.min(100, Math.max(0, arrasto.posY + (dy / sobraY) * 100));
    atualizar(true);
  });
  const soltar = (): void => {
    arrasto = undefined;
  };
  previa.addEventListener('pointerup', soltar);
  previa.addEventListener('pointercancel', soltar);
  corpo.hidden = true;
  raiz.append(catalogo.menu, corpo);
  if (retomar) abrir();
}
