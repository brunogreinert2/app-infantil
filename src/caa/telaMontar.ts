// MONTAR PRANCHAS — a área da professora (sempre atrás da trava dos adultos).
//
// Duas vistas:
//   lista  → os conjuntos do aparelho: usar, montar, imprimir, guardar
//            arquivo, duplicar, excluir; criar (da essencial ou em branco) e
//            trazer de um arquivo.
//   montar → um conjunto: nome, ajustes, pranchas e, casa por casa, palavra,
//            fala, categoria, figura (desenho nosso ou foto do aparelho) e se
//            ela abre outra prancha.
// Cada mudança se guarda sozinha (sem botão "salvar" para esquecer).

import { entregarArquivo } from '../armazenamento/copiaNoAparelho';
import { cssCadernoA4, fatorDoPapel, imprimirDocumento } from '../impressao/motorImpressao';
import { barraTopo, el } from '../telas/comum';
import { falar } from '../tts';
import { reduzirFigura } from './figura';
import {
  PICTOGRAMAS_CONHECIDOS,
  definirAtivo,
  duplicarConjunto,
  excluirConjunto,
  guardarImportado,
  idDoAtivo,
  listarConjuntos,
  novoConjunto,
  salvarConjunto,
} from './guardar';
import { htmlDoConjunto } from './impressaoCaa';
import {
  CATEGORIAS,
  LIMITES,
  deArquivo,
  falaDaCasa,
  idLivre,
  nomeDoArquivo,
  paraArquivo,
  pranchaInicial,
  trocarCasas,
  type CasaCaa,
  type ConjuntoCaa,
  type PranchaCaa,
} from './modelo';
import { NOMES_DOS_PICTOGRAMAS, PICTOGRAMAS, svgDoPictograma } from './pictogramas';
import { desenharCasa } from './telaPrancha';

export interface NavMontar {
  voltar: () => void;
  /** abre a prancha do conjunto; `voltar` traz de volta a esta tela */
  experimentar: (conjunto: ConjuntoCaa, voltar: () => void) => void;
}

// a mesma barra das outras telas (2026-11-20)
const barra = (titulo: string, aoVoltar: () => void): HTMLElement => barraTopo({ titulo, aoVoltar, aoTrocarPerfil: aoVoltar });

// ----------------------------------------------------------------- imprimir --

export function imprimirConjunto(conjunto: ConjuntoCaa, cores: boolean, recortar: boolean, braille = false): void {
  const fator = fatorDoPapel(navigator.userAgent, navigator.maxTouchPoints ?? 0);
  const { corpo, css } = htmlDoConjunto(conjunto, { cores, recortar, fator, braille });
  // cssCadernoA4 traz o @page e a cor fiel; o resto é da prancha
  imprimirDocumento(`Prancha - ${conjunto.nome}`, corpo, cssCadernoA4(fator) + css);
}

function opcoesDeImpressao(conjunto: ConjuntoCaa): HTMLElement {
  const caixa = el('div', 'caa-imprimir');
  const cores = caixa.appendChild(caixaDeMarcar('Com as cores das categorias', conjunto.ajustes.cores));
  const recortar = caixa.appendChild(caixaDeMarcar('Casas tracejadas, para recortar (velcro, chaveiro)', false));
  // braille como molde (2026-12-02): pontinho preto não se lê com o dedo, mas mostra como se faz
  const braille = caixa.appendChild(caixaDeMarcar('⠃ A palavra também em braille (molde para colar ou furar)', false));
  const ir = el('button', 'botao-grande', '🖨️ Imprimir');
  ir.addEventListener('click', () =>
    imprimirConjunto(
      conjunto,
      cores.querySelector('input')!.checked,
      recortar.querySelector('input')!.checked,
      braille.querySelector('input')!.checked,
    ),
  );
  caixa.appendChild(ir);
  caixa.appendChild(
    el('p', 'texto-sobre', `Sai uma folha A4 por prancha (${conjunto.pranchas.length}). Na impressora, escolha "ajustar à página" se cortar.`),
  );
  return caixa;
}

function caixaDeMarcar(rotulo: string, marcado: boolean, aoMudar?: (v: boolean) => void): HTMLElement {
  const linha = el('label', 'caa-marcar');
  const caixa = el('input');
  caixa.type = 'checkbox';
  caixa.checked = marcado;
  if (aoMudar) caixa.addEventListener('change', () => aoMudar(caixa.checked));
  linha.append(caixa, el('span', undefined, rotulo));
  return linha;
}

function escolha<T extends string | number>(
  rotulo: string,
  opcoes: { valor: T; nome: string }[],
  atual: T,
  aoMudar: (v: T) => void,
): HTMLElement {
  const linha = el('label', 'caa-campo');
  linha.appendChild(el('span', 'caa-campo-nome', rotulo));
  const sel = el('select');
  for (const o of opcoes) {
    const op = el('option', undefined, o.nome);
    op.value = String(o.valor);
    if (o.valor === atual) op.selected = true;
    sel.appendChild(op);
  }
  sel.addEventListener('change', () => {
    const o = opcoes.find((x) => String(x.valor) === sel.value);
    if (o) aoMudar(o.valor);
  });
  linha.appendChild(sel);
  return linha;
}

function campo(rotulo: string, valor: string, max: number, aoMudar: (v: string) => void, dica?: string): HTMLElement {
  const linha = el('label', 'caa-campo');
  linha.appendChild(el('span', 'caa-campo-nome', rotulo));
  const entrada = el('input');
  entrada.type = 'text';
  entrada.value = valor;
  entrada.maxLength = max;
  if (dica) entrada.placeholder = dica;
  entrada.addEventListener('input', () => aoMudar(entrada.value));
  linha.appendChild(entrada);
  return linha;
}

// -------------------------------------------------------------------- lista --

export async function montarTelaPranchasAdultos(raiz: HTMLElement, nav: NavMontar): Promise<void> {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-config tela-caa-montar';
  window.scrollTo(0, 0);
  const recarregar = () => montarTelaPranchasAdultos(raiz, nav);
  raiz.appendChild(barra('💬 Pranchas de comunicação', nav.voltar));

  const corpo = el('div', 'corpo-config');
  raiz.appendChild(corpo);
  // ---- criar ----
  const criar = el('div', 'caa-criar');
  const nome = el('input');
  nome.type = 'text';
  nome.maxLength = LIMITES.nome;
  nome.placeholder = 'Nome da prancha (ex.: o nome do aluno)';
  nome.setAttribute('aria-label', 'Nome da nova prancha');
  const daEssencial = el('button', 'botao-grande', '+ Nova, a partir da essencial');
  const emBranco = el('button', 'botao-opcao', '+ Nova, em branco');
  const criarCom = async (como: 'essencial' | 'branco') => {
    const c = await novoConjunto(nome.value.trim() || 'Nova prancha', como);
    montarEditor(raiz, c, nav);
  };
  daEssencial.addEventListener('click', () => void criarCom('essencial'));
  emBranco.addEventListener('click', () => void criarCom('branco'));
  criar.append(nome, daEssencial, emBranco);
  corpo.appendChild(criar);

  // ---- trazer de arquivo ----
  const aviso = el('p', 'aviso-trava', '');
  aviso.setAttribute('role', 'status');
  const seletor = el('input');
  seletor.type = 'file';
  seletor.accept = '.json,application/json';
  seletor.hidden = true;
  seletor.addEventListener('change', async () => {
    const arquivo = seletor.files?.[0];
    seletor.value = '';
    if (!arquivo) return;
    if (arquivo.size > 20 * 1024 * 1024) {
      aviso.textContent = 'Arquivo grande demais para ser uma prancha.';
      return;
    }
    const v = deArquivo(await arquivo.text(), PICTOGRAMAS_CONHECIDOS);
    if (!v.ok) {
      aviso.textContent = v.motivo;
      return;
    }
    const guardado = await guardarImportado(v.conjunto);
    await recarregar();
    const msg = raiz.querySelector('.aviso-trava');
    if (msg) {
      msg.textContent =
        `Prancha "${guardado.nome}" trazida.` + (v.avisos.length ? ` Atenção: ${v.avisos.join(' ')}` : '');
    }
  });
  const trazer = el('button', 'botao-opcao', '📂 Trazer de um arquivo…');
  trazer.addEventListener('click', () => seletor.click());
  corpo.append(trazer, seletor, aviso);

  // ---- os conjuntos ----
  corpo.appendChild(el('h2', 'titulo-secao', 'Neste aparelho'));
  const lista = await listarConjuntos();
  const ativo = await idDoAtivo();
  for (const conjunto of lista) {
    const cartao = el('section', 'caa-cartao');
    const casas = conjunto.pranchas.reduce((n, p) => n + p.casas.filter((c) => c.rotulo).length, 0);
    const cab = el('h3', 'caa-cartao-nome', conjunto.nome);
    cartao.appendChild(cab);
    const resumo = el(
      'p',
      'texto-sobre',
      `${conjunto.pranchas.length} ${conjunto.pranchas.length === 1 ? 'prancha' : 'pranchas'}, ${casas} casas` +
        (conjunto.id === ativo ? ' · é a que abre no botão "Prancha de comunicação"' : ''),
    );
    const botoes = el('div', 'caa-cartao-botoes');
    const botao = (rotulo: string, classe: string, acao: () => void) => {
      const b = el('button', classe, rotulo);
      b.addEventListener('click', acao);
      botoes.appendChild(b);
      return b;
    };
    if (conjunto.id !== ativo) {
      botao('✓ Abrir esta no botão', 'botao-opcao', async () => {
        await definirAtivo(conjunto.id);
        await recarregar();
      });
    }
    botao('✏️ Montar', 'botao-opcao', () => montarEditor(raiz, conjunto, nav));
    botao('▶ Experimentar', 'botao-opcao', () => nav.experimentar(conjunto, recarregar));
    const imprimir = botao('🖨️ Imprimir…', 'botao-opcao', () => {
      imprimir.replaceWith(opcoesDeImpressao(conjunto));
    });
    botao('💾 Guardar arquivo', 'botao-opcao', () => {
      const arquivo = new File([paraArquivo(conjunto)], nomeDoArquivo(conjunto), { type: 'application/json' });
      void entregarArquivo(arquivo);
    });
    botao('⧉ Duplicar', 'botao-opcao', async () => {
      await duplicarConjunto(conjunto);
      await recarregar();
    });
    if (lista.length > 1) {
      const excluir = botao('🗑️ Excluir', 'botao-opcao botao-perigo', () => {
        const confirma = el('div', 'caa-confirma');
        confirma.appendChild(el('p', undefined, `Excluir "${conjunto.nome}" deste aparelho? Não dá para desfazer (a não ser que haja um arquivo guardado).`));
        const sim = el('button', 'botao-grande', 'Excluir');
        sim.addEventListener('click', async () => {
          await excluirConjunto(conjunto.id);
          await recarregar();
        });
        const nao = el('button', 'botao-opcao', 'Deixar');
        nao.addEventListener('click', () => confirma.replaceWith(excluir));
        confirma.append(sim, nao);
        excluir.replaceWith(confirma);
      });
    }
    cartao.appendChild(botoes);
    cartao.appendChild(resumo);
    corpo.appendChild(cartao);
  }

  // as explicações vêm DEPOIS dos botões (pedido do Bruno, 2026-12-02: texto
  // demais antes deles); quem já sabe usar não precisa passar por elas
  corpo.appendChild(el('h2', 'titulo-secao', 'Como funciona'));
  corpo.appendChild(
    el(
      'p',
      'texto-sobre',
      'Monte uma prancha para cada pessoa: comece pela essencial e troque, tire ou acrescente casas, com desenho ou com foto. ' +
        'Ela fica guardada neste aparelho. Para levar a outro (o tablet do aluno, o celular da família), use "Guardar arquivo" aqui e "Trazer de um arquivo" lá.',
    ),
  );
  corpo.appendChild(
    el(
      'p',
      'texto-sobre',
      'A essencial é ponto de partida, não receita: prancha de comunicação se monta para a pessoa, de preferência com quem a acompanha (família, fonoaudióloga).',
    ),
  );
}

// ------------------------------------------------------------------- montar --
//
// O EDITOR (refeito em 2026-12-02, pedido do Bruno: "tinha que ter um jeito de
// editar a prancha clicando e movendo os ícones; hoje esse menu tá complexo
// demais"). A prancha aparece como ela é, e se mexe nela direto:
//   · ARRASTAR uma casa troca de lugar com a casa onde ela cai (ou ocupa a
//     vazia). No toque, segura um instante e arrasta (assim o dedo ainda rola
//     a página); no mouse, é só arrastar.
//   · TOCAR numa casa abre uma folha por cima com a palavra e o desenho; o
//     resto (voz diferente, cor, pasta, trocar com a vizinha) fica em "Mais".
//   · O que é da prancha inteira e do conjunto mora fechado no fim da tela.
// Cada mudança se guarda sozinha, como antes.

/** Abre o editor de um conjunto (a lista de conjuntos é o "voltar"). */
export function montarEditor(raiz: HTMLElement, conjunto: ConjuntoCaa, nav: NavMontar): void {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-config tela-caa-montar';
  window.scrollTo(0, 0);
  const voltarLista = () => void montarTelaPranchasAdultos(raiz, nav);

  let prancha: PranchaCaa = pranchaInicial(conjunto);
  let selecionada: CasaCaa | null = null;
  let espera: number | undefined;
  const guardar = () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => void salvarConjunto(conjunto), 300);
  };
  const guardarJa = async () => {
    clearTimeout(espera);
    await salvarConjunto(conjunto);
  };
  const sair = async (depois: () => void) => {
    soltarOuvintes();
    if (folha.open) folha.close();
    await guardarJa();
    depois();
  };

  raiz.appendChild(barra(`Montar: ${conjunto.nome}`, () => void sair(voltarLista)));
  const corpo = el('div', 'corpo-config caa-editor');
  raiz.appendChild(corpo);

  // ---- os botões primeiro (pedido do Bruno: menos texto antes dos botões) ----
  const acoes = el('div', 'caa-linha caa-editor-acoes');
  const experimentar = el('button', 'botao-grande', '▶ Experimentar');
  experimentar.addEventListener('click', () =>
    void sair(() => nav.experimentar(conjunto, () => montarEditor(raiz, conjunto, nav))),
  );
  const maisCasa = el('button', 'botao-opcao', '+ Casa');
  maisCasa.addEventListener('click', () => {
    if (prancha.casas.length >= LIMITES.casasPorPrancha) {
      avisar(`Esta prancha já tem o máximo de ${LIMITES.casasPorPrancha} casas.`);
      return;
    }
    prancha.casas.push({ id: idLivre('casa', prancha.casas.map((c) => c.id)), rotulo: '', categoria: 'coisa' });
    guardar();
    desenharGrade();
    avisar('Casa vazia no fim da prancha: toque nela para preencher, ou arraste outra casa para lá.');
  });
  acoes.append(experimentar, maisCasa);
  corpo.appendChild(acoes);

  // ---- qual prancha: abas ----
  const abas = el('div', 'caa-editor-abas');
  abas.setAttribute('role', 'group');
  abas.setAttribute('aria-label', 'Pranchas deste conjunto');
  corpo.appendChild(abas);

  corpo.appendChild(
    el('p', 'texto-sobre caa-editor-dica', '✋ Segure e arraste para trocar de lugar. Toque para mudar.'),
  );

  const grade = el('div', 'caa-grade caa-grade-editor');
  corpo.appendChild(grade);
  const aviso = el('p', 'caa-editor-aviso');
  aviso.setAttribute('role', 'status');
  corpo.appendChild(aviso);
  let tempoAviso: number | undefined;
  function avisar(texto: string): void {
    aviso.textContent = texto;
    clearTimeout(tempoAviso);
    tempoAviso = window.setTimeout(() => (aviso.textContent = ''), 6000);
  }

  // ---- o resto, fechado no fim ----
  const daPrancha = el('details', 'caa-ajustes caa-editor-secao');
  const resumoPrancha = el('summary');
  daPrancha.appendChild(resumoPrancha);
  const dadosPrancha = el('div');
  daPrancha.appendChild(dadosPrancha);
  corpo.appendChild(daPrancha);
  corpo.appendChild(secaoDoConjunto());
  const papel = el('details', 'caa-ajustes caa-editor-secao');
  papel.appendChild(el('summary', undefined, '🖨️ Imprimir'));
  papel.appendChild(opcoesDeImpressao(conjunto));
  corpo.appendChild(papel);

  function secaoDoConjunto(): HTMLElement {
    const sec = el('details', 'caa-ajustes caa-editor-secao');
    sec.appendChild(el('summary', undefined, '⚙️ Nome e jeito de funcionar'));
    sec.appendChild(
      campo('Nome', conjunto.nome, LIMITES.nome, (v) => {
        conjunto.nome = v.trim() || 'Prancha';
        raiz.querySelector('.titulo-barra')!.textContent = `Montar: ${conjunto.nome}`;
        guardar();
      }),
    );
    const aj = conjunto.ajustes;
    const marcar = (rotulo: string, chave: 'cores' | 'falarAoTocar' | 'montarFrase' | 'voltarAoInicio') =>
      sec.appendChild(
        caixaDeMarcar(rotulo, aj[chave], (v) => {
          aj[chave] = v;
          guardar();
          desenharGrade();
        }),
      );
    marcar('A voz diz a palavra a cada toque', 'falarAoTocar');
    marcar('As palavras tocadas se juntam numa frase no alto', 'montarFrase');
    marcar('Cor de fundo por categoria (a palavra continua escrita)', 'cores');
    marcar('Depois de escolher numa prancha de assunto, volta ao Início', 'voltarAoInicio');
    sec.appendChild(
      escolha(
        'Toque repetido na mesma casa',
        [
          { valor: 0, nome: 'vale sempre' },
          { valor: 400, nome: 'ignorado por meio segundo' },
          { valor: 1000, nome: 'ignorado por 1 segundo' },
          { valor: 2000, nome: 'ignorado por 2 segundos' },
        ],
        aj.esperaEntreToques,
        (v) => {
          aj.esperaEntreToques = v;
          guardar();
        },
      ),
    );
    sec.appendChild(
      escolha(
        'Varredura (para quem usa um só gesto)',
        [
          { valor: 0, nome: 'desligada' },
          { valor: 1500, nome: '1,5 segundo em cada casa' },
          { valor: 2500, nome: '2,5 segundos em cada casa' },
          { valor: 4000, nome: '4 segundos em cada casa' },
        ],
        aj.varredura,
        (v) => {
          aj.varredura = v;
          guardar();
        },
      ),
    );
    sec.appendChild(
      el(
        'p',
        'texto-sobre',
        'Na varredura, um destaque passeia pelas casas e qualquer toque na tela (ou a barra de espaço, ou um acionador que imite tecla) escolhe a casa destacada.',
      ),
    );
    return sec;
  }

  function desenharAbas(): void {
    abas.innerHTML = '';
    for (const p of conjunto.pranchas) {
      const b = el('button', 'caa-editor-aba', p.id === conjunto.inicial ? `⌂ ${p.titulo}` : p.titulo);
      b.setAttribute('aria-pressed', String(p === prancha));
      b.addEventListener('click', () => {
        if (p === prancha) return;
        prancha = p;
        desenharTudo();
      });
      abas.appendChild(b);
    }
    const nova = el('button', 'caa-editor-aba caa-editor-aba-nova', '+ Assunto');
    nova.setAttribute('aria-label', 'Nova prancha de assunto');
    nova.addEventListener('click', () => {
      if (conjunto.pranchas.length >= LIMITES.pranchas) {
        avisar(`Um conjunto tem no máximo ${LIMITES.pranchas} pranchas.`);
        return;
      }
      const p: PranchaCaa = {
        id: idLivre('assunto', conjunto.pranchas.map((x) => x.id)),
        titulo: 'Novo assunto',
        colunas: 4,
        casas: Array.from({ length: 8 }, (_, i) => ({ id: `casa-${i + 1}`, rotulo: '', categoria: 'coisa' as const })),
      };
      conjunto.pranchas.push(p);
      prancha = p;
      guardar();
      desenharTudo();
      daPrancha.open = true;
      avisar('Prancha nova. Para chegar a ela, toque numa casa de outra prancha e, em "Mais", diga que ela abre esta.');
    });
    abas.appendChild(nova);
  }

  function desenharDadosPrancha(): void {
    resumoPrancha.textContent = `📋 Esta prancha: ${prancha.titulo}`;
    dadosPrancha.innerHTML = '';
    dadosPrancha.appendChild(
      campo('Título', prancha.titulo, LIMITES.rotulo, (v) => {
        prancha.titulo = v.trim() || 'Prancha';
        resumoPrancha.textContent = `📋 Esta prancha: ${prancha.titulo}`;
        desenharAbas();
        guardar();
      }),
    );
    const [min, max] = LIMITES.colunas;
    dadosPrancha.appendChild(
      escolha(
        'Casas por linha',
        Array.from({ length: max - min + 1 }, (_, i) => ({ valor: min + i, nome: String(min + i) })),
        prancha.colunas,
        (v) => {
          prancha.colunas = v;
          guardar();
          desenharGrade();
        },
      ),
    );
    if (prancha.id !== conjunto.inicial) {
      const tirar = el('button', 'botao-opcao botao-perigo', '🗑️ Tirar esta prancha');
      tirar.addEventListener('click', () => {
        const confirma = el('div', 'caa-confirma');
        confirma.appendChild(el('p', undefined, `Tirar a prancha "${prancha.titulo}" e todas as casas dela?`));
        const sim = el('button', 'botao-grande', 'Tirar');
        sim.addEventListener('click', () => {
          const saindo = prancha;
          conjunto.pranchas = conjunto.pranchas.filter((p) => p !== saindo);
          for (const p of conjunto.pranchas) for (const c of p.casas) if (c.abre === saindo.id) delete c.abre;
          prancha = pranchaInicial(conjunto);
          guardar();
          desenharTudo();
          avisar(`Prancha "${saindo.titulo}" tirada.`);
        });
        const nao = el('button', 'botao-opcao', 'Deixar');
        nao.addEventListener('click', () => confirma.replaceWith(tirar));
        confirma.append(sim, nao);
        tirar.replaceWith(confirma);
      });
      dadosPrancha.appendChild(tirar);
    }
  }

  // ------------------------------------------------------------ a grade --

  function desenharGrade(): void {
    grade.innerHTML = '';
    grade.setAttribute('aria-label', `Casas da prancha ${prancha.titulo}`);
    grade.style.setProperty('--colunas', String(prancha.colunas));
    // a largura do conteúdo do corpo (sem o recuo dos lados)
    const estilo = getComputedStyle(corpo);
    const recuo = (parseFloat(estilo.paddingLeft) || 0) + (parseFloat(estilo.paddingRight) || 0);
    const largura = Math.min((corpo.clientWidth || window.innerWidth) - recuo, 900);
    grade.style.setProperty('--lado', `${Math.floor(Math.max(48, Math.min(120, (largura - 8 * (prancha.colunas - 1)) / prancha.colunas)))}px`);
    prancha.casas.forEach((casa, i) => {
      // no editor até a casa vazia é botão: é tocando nela que se preenche
      const vazia = !casa.rotulo.trim();
      const no = vazia ? el('button', 'casa-caa vazia', '+') : desenharCasa(casa, conjunto, conjunto.ajustes.cores);
      no.dataset.indice = String(i);
      if (vazia) no.setAttribute('aria-label', 'Casa vazia: tocar para preencher');
      else no.setAttribute('aria-label', `${no.getAttribute('aria-label') ?? casa.rotulo}. Tocar para mudar; segurar e arrastar para trocar de lugar`);
      if (casa === selecionada) no.classList.add('escolhida');
      no.querySelectorAll('img').forEach((img) => (img.draggable = false));
      no.addEventListener('click', () => abrirCasa(casa, no));
      grade.appendChild(no);
    });
  }

  // ARRASTAR. Eventos de ponteiro (servem a dedo, caneta e mouse). No toque, a
  // casa só "levanta" depois de o dedo ficar parado um instante: se ele se
  // mexer antes, é a página rolando, e o arrasto nem começa. Depois de
  // levantada, o toque não rola mais a página (o touchmove é barrado), e a
  // página rola sozinha quando o dedo chega perto da beira da tela.
  interface Arrasto {
    ponteiro: number;
    de: number;
    no: HTMLElement;
    x0: number;
    y0: number;
    x: number;
    y: number;
    dx: number;
    dy: number;
    erguido: boolean;
    relogio?: number;
    fantasma?: HTMLElement;
    alvo?: HTMLElement | null;
    quadro?: number;
  }
  let arrasto: Arrasto | null = null;
  let engolirClique = false;
  const SEGURAR_MS = 260;
  const FOLGA_PX = 8;

  grade.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0 || arrasto || !ev.isPrimary) return;
    const no = (ev.target as Element).closest<HTMLElement>('.casa-caa[data-indice]');
    if (!no || !grade.contains(no)) return;
    const de = Number(no.dataset.indice);
    if (!prancha.casas[de]?.rotulo.trim()) return; // casa vazia é lugar de chegar, não de sair
    engolirClique = false;
    const r = no.getBoundingClientRect();
    arrasto = {
      ponteiro: ev.pointerId,
      de,
      no,
      x0: ev.clientX,
      y0: ev.clientY,
      x: ev.clientX,
      y: ev.clientY,
      dx: ev.clientX - r.left,
      dy: ev.clientY - r.top,
      erguido: false,
    };
    if (ev.pointerType !== 'mouse') arrasto.relogio = window.setTimeout(erguer, SEGURAR_MS);
    window.addEventListener('pointermove', aoMover, { passive: false });
    window.addEventListener('pointerup', aoSoltar);
    window.addEventListener('pointercancel', aoCancelar);
    document.addEventListener('touchmove', barrarRolagem, { passive: false });
  });
  // o toque longo não abre menu nem seleciona texto; a figura não sai voando
  grade.addEventListener('contextmenu', (ev) => {
    if ((ev.target as Element).closest('.casa-caa')) ev.preventDefault();
  });
  grade.addEventListener('dragstart', (ev) => ev.preventDefault());
  // o clique que vem no fim de um arrasto não abre a folha da casa
  grade.addEventListener(
    'click',
    (ev) => {
      if (!engolirClique) return;
      engolirClique = false;
      ev.preventDefault();
      ev.stopPropagation();
    },
    true,
  );

  function barrarRolagem(ev: TouchEvent): void {
    if (arrasto?.erguido && ev.cancelable) ev.preventDefault();
  }

  function erguer(): void {
    const a = arrasto;
    if (!a || a.erguido || !a.no.isConnected) return;
    a.erguido = true;
    const r = a.no.getBoundingClientRect();
    const f = a.no.cloneNode(true) as HTMLElement;
    f.classList.remove('escolhida');
    f.classList.add('caa-fantasma');
    f.removeAttribute('data-indice');
    f.setAttribute('aria-hidden', 'true');
    f.style.setProperty('--lado', `${r.width}px`);
    document.body.appendChild(f);
    a.fantasma = f;
    a.no.classList.add('caa-origem');
    grade.classList.add('caa-arrastando');
    document.body.classList.add('caa-arrastando-corpo');
    posicionar();
    acharAlvo();
    navigator.vibrate?.(12);
    const rolar = () => {
      if (arrasto !== a || !a.erguido) return;
      const beira = 72;
      const topo = (raiz.querySelector('.barra-topo')?.getBoundingClientRect().bottom ?? 0) + beira;
      let passo = 0;
      if (a.y < topo) passo = -Math.ceil((topo - a.y) / 6);
      else if (a.y > window.innerHeight - beira) passo = Math.ceil((a.y - (window.innerHeight - beira)) / 6);
      if (passo) {
        window.scrollBy(0, passo);
        acharAlvo();
      }
      a.quadro = requestAnimationFrame(rolar);
    };
    a.quadro = requestAnimationFrame(rolar);
  }

  function posicionar(): void {
    const a = arrasto;
    if (!a?.fantasma) return;
    a.fantasma.style.transform = `translate(${a.x - a.dx}px, ${a.y - a.dy}px) scale(1.08)`;
  }

  function acharAlvo(): void {
    const a = arrasto;
    if (!a) return;
    const sob = document.elementFromPoint(a.x, a.y)?.closest<HTMLElement>('.casa-caa[data-indice]') ?? null;
    const alvo = sob && grade.contains(sob) && sob !== a.no ? sob : null;
    if (alvo === a.alvo) return;
    a.alvo?.classList.remove('caa-alvo');
    alvo?.classList.add('caa-alvo');
    a.alvo = alvo;
  }

  function aoMover(ev: PointerEvent): void {
    const a = arrasto;
    if (!a || ev.pointerId !== a.ponteiro) return;
    a.x = ev.clientX;
    a.y = ev.clientY;
    if (!a.erguido) {
      if (Math.hypot(a.x - a.x0, a.y - a.y0) <= FOLGA_PX) return;
      if (ev.pointerType === 'mouse') erguer();
      else return terminarArrasto(); // o dedo andou antes da hora: é rolagem
    }
    ev.preventDefault();
    posicionar();
    acharAlvo();
  }

  function aoSoltar(ev: PointerEvent): void {
    const a = arrasto;
    if (!a || ev.pointerId !== a.ponteiro) return;
    if (!a.erguido) return terminarArrasto(); // foi um toque: o clique abre a casa
    engolirClique = true;
    window.setTimeout(() => (engolirClique = false), 400);
    const para = a.alvo ? Number(a.alvo.dataset.indice) : -1;
    const levada = prancha.casas[a.de];
    const ocupada = para >= 0 ? prancha.casas[para] : undefined;
    terminarArrasto();
    if (!levada || !ocupada || !trocarCasas(prancha, a.de, para)) return;
    guardar();
    desenharGrade();
    grade.querySelector<HTMLElement>(`[data-indice="${para}"]`)?.classList.add('caa-pousou');
    avisar(
      ocupada.rotulo.trim()
        ? `${levada.rotulo} e ${ocupada.rotulo} trocaram de lugar.`
        : `${levada.rotulo} mudou de lugar.`,
    );
  }

  function aoCancelar(ev: PointerEvent): void {
    if (arrasto && ev.pointerId === arrasto.ponteiro) terminarArrasto();
  }

  function terminarArrasto(): void {
    const a = arrasto;
    arrasto = null;
    if (a) {
      clearTimeout(a.relogio);
      if (a.quadro) cancelAnimationFrame(a.quadro);
      a.fantasma?.remove();
      a.no.classList.remove('caa-origem');
      a.alvo?.classList.remove('caa-alvo');
    }
    grade.classList.remove('caa-arrastando');
    document.body.classList.remove('caa-arrastando-corpo');
    soltarOuvintes();
  }

  function soltarOuvintes(): void {
    window.removeEventListener('pointermove', aoMover);
    window.removeEventListener('pointerup', aoSoltar);
    window.removeEventListener('pointercancel', aoCancelar);
    document.removeEventListener('touchmove', barrarRolagem);
  }

  // ------------------------------------------------- a folha de uma casa --
  // Um <dialog> por cima da prancha: a grade continua à vista atrás e muda
  // junto. Esc, tocar fora ou "Pronto" fecham.

  const folha = el('dialog', 'caa-editor-folha');
  folha.setAttribute('aria-label', 'Mudar a casa');
  const miolo = el('div', 'caa-editor-folha-miolo');
  folha.appendChild(miolo);
  raiz.appendChild(folha);
  let quemAbriu: HTMLElement | null = null;
  folha.addEventListener('click', (ev) => {
    if (ev.target === folha) folha.close(); // tocou no fundo, fora da folha
  });
  folha.addEventListener('close', () => {
    selecionada = null;
    const i = quemAbriu?.dataset.indice;
    desenharGrade();
    if (i !== undefined) grade.querySelector<HTMLElement>(`[data-indice="${i}"]`)?.focus();
  });

  function abrirCasa(casa: CasaCaa, no: HTMLElement): void {
    selecionada = casa;
    quemAbriu = no;
    grade.querySelectorAll('.escolhida').forEach((x) => x.classList.remove('escolhida'));
    no.classList.add('escolhida');
    desenharFolha();
    if (!folha.open) folha.showModal();
    miolo.scrollTop = 0;
  }

  function desenharFolha(): void {
    miolo.innerHTML = '';
    const casa = selecionada;
    if (!casa) return;
    const mudou = () => {
      guardar();
      desenharGrade();
    };
    const nomeDaCasa = () => (casa.rotulo.trim() ? casa.rotulo : 'Casa vazia');

    const topo = el('div', 'caa-editor-folha-topo');
    const titulo = el('h2', 'caa-cartao-nome', nomeDaCasa());
    const pronto = el('button', 'botao-grande', '✓ Pronto');
    pronto.addEventListener('click', () => folha.close());
    topo.append(pronto, titulo);
    miolo.appendChild(topo);

    const palavra = campo(
      'Palavra escrita',
      casa.rotulo,
      LIMITES.rotulo,
      (v) => {
        casa.rotulo = v;
        titulo.textContent = nomeDaCasa();
        mudou();
      },
      'ex.: ÔNIBUS',
    );
    miolo.appendChild(palavra);

    const linha = el('div', 'caa-linha');
    const ouvir = el('button', 'botao-opcao', '🔊 Ouvir');
    ouvir.addEventListener('click', () => falar(falaDaCasa(casa)));
    const foto = el('input');
    foto.type = 'file';
    foto.accept = 'image/*';
    foto.hidden = true;
    const avisoFoto = el('p', 'aviso-trava', '');
    foto.addEventListener('change', async () => {
      const arq = foto.files?.[0];
      foto.value = '';
      if (!arq) return;
      try {
        casa.imagem = await reduzirFigura(arq);
        delete casa.pictograma;
        mudou();
        marcarDesenho();
        avisoFoto.textContent = 'Foto posta na casa.';
      } catch (e) {
        avisoFoto.textContent = e instanceof Error ? e.message : 'Não deu para usar esta imagem.';
      }
    });
    const botaoFoto = el('button', 'botao-opcao', '📷 Foto');
    botaoFoto.addEventListener('click', () => foto.click());
    const semFigura = el('button', 'botao-opcao', 'Sem figura');
    semFigura.addEventListener('click', () => {
      delete casa.imagem;
      delete casa.pictograma;
      mudou();
      marcarDesenho();
    });
    linha.append(ouvir, botaoFoto, semFigura, foto);
    miolo.append(linha, avisoFoto);

    const desenhos = el('div', 'caa-desenhos');
    desenhos.setAttribute('role', 'group');
    desenhos.setAttribute('aria-label', 'Desenhos');
    const botoesDesenho = new Map<string, HTMLButtonElement>();
    for (const chave of Object.keys(PICTOGRAMAS)) {
      const b = el('button', 'caa-desenho');
      b.innerHTML = svgDoPictograma(chave);
      b.appendChild(el('span', undefined, NOMES_DOS_PICTOGRAMAS[chave] ?? chave));
      b.addEventListener('click', () => {
        casa.pictograma = chave;
        delete casa.imagem;
        mudou();
        marcarDesenho();
      });
      botoesDesenho.set(chave, b);
      desenhos.appendChild(b);
    }
    function marcarDesenho(): void {
      for (const [chave, b] of botoesDesenho) b.setAttribute('aria-pressed', String(!casa!.imagem && casa!.pictograma === chave));
    }
    marcarDesenho();
    miolo.appendChild(desenhos);

    // ---- o que se usa pouco ----
    const mais = el('details', 'caa-ajustes');
    mais.appendChild(el('summary', undefined, 'Mais: voz, cor, abrir prancha, lugar'));
    mais.appendChild(
      campo('O que a voz diz (se for diferente)', casa.fala ?? '', LIMITES.fala, (v) => {
        if (v.trim()) casa.fala = v;
        else delete casa.fala;
        guardar();
      }, 'ex.: eu quero ir de ônibus'),
    );
    mais.appendChild(
      campo('Dentro de uma frase, a voz diz', casa.naFrase ?? '', LIMITES.fala, (v) => {
        if (v.trim()) casa.naFrase = v;
        else delete casa.naFrase;
        guardar();
      }, 'ex.: DOR sozinha diz "estou com dor"; na frase, "com dor"'),
    );
    mais.appendChild(
      escolha('Categoria (dá a cor)', CATEGORIAS.map((c) => ({ valor: c.id, nome: c.nome })), casa.categoria, (v) => {
        casa.categoria = v;
        mudou();
      }),
    );
    mais.appendChild(
      escolha(
        'Ao tocar, abre outra prancha?',
        [
          { valor: '', nome: 'não: é uma palavra' },
          ...conjunto.pranchas.filter((p) => p.id !== prancha.id).map((p) => ({ valor: p.id, nome: `sim: abre "${p.titulo}"` })),
        ],
        casa.abre ?? '',
        (v) => {
          if (v) casa.abre = v;
          else delete casa.abre;
          mudou();
        },
      ),
    );
    // para quem não arrasta (teclado, leitor de tela): trocar com a vizinha
    const lugar = el('div', 'caa-linha');
    lugar.appendChild(el('span', 'caa-campo-nome', 'Trocar com a vizinha:'));
    const vizinha = (rotulo: string, passo: number, nome: string) => {
      const b = el('button', 'botao-opcao', rotulo);
      b.setAttribute('aria-label', nome);
      const i = prancha.casas.indexOf(casa);
      b.disabled = i + passo < 0 || i + passo >= prancha.casas.length;
      b.addEventListener('click', () => {
        const j = prancha.casas.indexOf(casa);
        if (!trocarCasas(prancha, j, j + passo)) return;
        mudou();
        quemAbriu = grade.querySelector<HTMLElement>(`[data-indice="${j + passo}"]`);
        quemAbriu?.classList.add('escolhida');
        const aberto = mais.open;
        desenharFolha();
        miolo.querySelector('details')!.open = aberto;
      });
      lugar.appendChild(b);
    };
    vizinha('◀', -1, 'Trocar com a casa anterior');
    vizinha('▶', 1, 'Trocar com a casa seguinte');
    mais.appendChild(lugar);
    miolo.appendChild(mais);

    const fim = el('div', 'caa-linha');
    const esvaziar = el('button', 'botao-opcao', 'Esvaziar (guarda o lugar)');
    esvaziar.addEventListener('click', () => {
      casa.rotulo = '';
      delete casa.fala;
      delete casa.naFrase;
      delete casa.imagem;
      delete casa.pictograma;
      delete casa.abre;
      guardar();
      folha.close();
    });
    const tirar = el('button', 'botao-opcao botao-perigo', 'Tirar a casa');
    tirar.addEventListener('click', () => {
      prancha.casas.splice(prancha.casas.indexOf(casa), 1);
      quemAbriu = null;
      guardar();
      folha.close();
      avisar('Casa tirada. As que vinham depois dela andaram uma casa para trás.');
    });
    fim.append(esvaziar, tirar);
    miolo.appendChild(fim);
    miolo.appendChild(
      el('p', 'texto-sobre', 'Quem já usa a prancha aprende onde cada casa fica: para não confundir, prefira esvaziar a tirar.'),
    );
  }

  function desenharTudo(): void {
    desenharAbas();
    desenharDadosPrancha();
    desenharGrade();
  }
  desenharTudo();
  // a largura do corpo só é certa depois do primeiro desenho
  requestAnimationFrame(() => {
    if (grade.isConnected && !arrasto) desenharGrade();
  });
}
