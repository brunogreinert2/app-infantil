// Tela de leitura: renderiza os nós do parser, quiz zero-gate inline
// (spec 4 e 8.5), ouvir/parar por parágrafo, preview do desenho com as
// cores que a criança já pintou, e conclusão explícita do livro
// ("Terminei!") que concede insígnia fixa e previsível.

import { icone, ICONE, comIcone } from './iconesDoMenu';
import { ligarRealce } from './realceLeitura';
import {
  ROTULO_DA_REGUA,
  definirRegua,
  modoDaRegua,
  mostrarRegua,
  proximoModo,
  temPonteiro,
} from './reguaLeitura';
import { abrirSecaoDe, tornarRecolhivel } from './secoesRecolhiveis';
import { armazenamento } from '../armazenamento/armazenamento';
import { registrarLivroConcluido, listarConquistas } from '../conquistas/insignias';
import { arquivosAssets, arquivosImagens } from '../conteudo/catalogo';
import { derivarContornoPB } from '../canvas/camadaBase';
import { colocarFormas, formasValidas } from '../canvas/formas';
import { soltarConfetes } from '../efeitos/confete';
import type { Livro, PerguntaQuiz } from '../motor/tipos';
import { perfilAtivo } from '../perfis/perfis';
import { botoesTabelas } from '../impressao/tabelas';
import { toHtml } from 'hast-util-to-html';
import type { Element } from 'hast';
import { falar, pararFala, suportaTTS, textoFalando } from '../tts';
import { barraTopo, el } from './comum';
import type { Progresso } from './destaqueEstante';

export async function montarTelaLeitura(
  raiz: HTMLElement,
  livro: Livro,
  nav: {
    perfis: () => void;
    estante: () => void;
    aparencia: () => void;
    colorir: (assetId: string) => void;
    quebraCabeca: (assetId: string) => void;
  },
  // Um texto da própria criança (Minhas anotações) também se lê aqui, com
  // voz, régua e espaço entre linhas — mas não é livro da estante: não ganha
  // "Terminei" nem insígnia, e tem um botão para editar.
  textoProprio?: {
    editar: () => void;
    /** campos do front matter, para a caixa "Detalhes" */
    detalhes?: Array<[string, string]>;
    /** o front matter cru, quando o YAML não se leu */
    detalhesBrutos?: string | null;
  },
): Promise<void> {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-leitura';
  pararFala();

  raiz.appendChild(
    barraTopo({
      titulo: livro.metadados.titulo,
      aoVoltar: nav.estante,
      aoTrocarPerfil: nav.perfis,
      aoAparencia: nav.aparencia,
    }),
  );

  // barra de extras: ouvir a história inteira + tabelas imprimíveis
  const barraExtras = el('div', 'barra-extras');
  const botaoHistoria = botaoOuvirHistoria(livro);
  if (botaoHistoria) barraExtras.appendChild(botaoHistoria);
  for (const b of botoesTabelas(livro.id)) {
    const botao = comIcone(el('button', 'botao-extra'), ICONE.folhas, b.rotulo.replace(/^🖨️?\s*/u, ''), 'solto');
    botao.addEventListener('click', b.acao);
    barraExtras.appendChild(botao);
  }
  if (textoProprio) {
    const editar = el('button', 'botao-extra', '✏️ Editar');
    editar.setAttribute('aria-label', 'Editar este texto');
    editar.addEventListener('click', textoProprio.editar);
    barraExtras.appendChild(editar);
  }
  // 📏 régua de leitura: liga e desliga aqui mesmo, e fica guardada por perfil
  let regua = await modoDaRegua();
  const botaoRegua = el('button', 'botao-extra');
  const marcarRegua = () => {
    comIcone(botaoRegua, 'regua-leitura', ROTULO_DA_REGUA[regua], 'solto');
    botaoRegua.setAttribute('aria-pressed', String(regua !== 'desligada'));
    botaoRegua.classList.toggle('ativa', regua !== 'desligada');
    botaoRegua.title = 'Uma faixa clara mostra a linha que você está lendo. Tocar muda o jeito.';
    mostrarRegua(raiz, regua);
  };
  botaoRegua.addEventListener('click', async () => {
    regua = proximoModo(regua, temPonteiro());
    await definirRegua(regua);
    marcarRegua();
  });
  barraExtras.appendChild(botaoRegua);
  raiz.appendChild(barraExtras);
  marcarRegua();

  const p = perfilAtivo();
  const chaveProgresso = `${p.id}:progresso:${livro.id}`;
  const progresso: Progresso =
    (await armazenamento.obter<Progresso>(chaveProgresso)) ?? {};

  if (!textoProprio && progresso.status !== 'concluido') {
    progresso.status = 'em_andamento';
    progresso.abertoEm = Date.now();
    // Com o armazenamento cheio, ainda é possível abrir e ler o livro.
    await armazenamento.definir(chaveProgresso, progresso).catch(() => undefined);
  }

  const artigo = el('article', 'leitura');
  // Front matter de um texto próprio: numa caixa "Detalhes" fechada no alto,
  // como no Pedra Angular — fica à mão, mas não no meio da leitura.
  if (textoProprio && (textoProprio.detalhes?.length || textoProprio.detalhesBrutos)) {
    const caixa = el('details', 'detalhes-texto');
    caixa.appendChild(el('summary', undefined, 'Detalhes'));
    if (textoProprio.detalhes?.length) {
      const lista = el('dl');
      for (const [chave, valor] of textoProprio.detalhes) {
        lista.append(el('dt', undefined, chave), el('dd', undefined, valor));
      }
      caixa.appendChild(lista);
    }
    if (textoProprio.detalhesBrutos) caixa.appendChild(el('pre', undefined, textoProprio.detalhesBrutos));
    artigo.appendChild(caixa);
  }
  const perguntas = livro.metadados.quiz ?? [];

  // texto de cada capítulo (do cabeçalho até o próximo) p/ o 🔊 do cabeçalho
  const textoDoCapitulo = new Map<string, string[]>();
  {
    let cabecalhoAberto: string | null = null;
    let acumulado: string[] = [];
    const fechar = () => {
      if (cabecalhoAberto && acumulado.length > 0) {
        textoDoCapitulo.set(cabecalhoAberto, acumulado);
      }
      acumulado = [];
    };
    for (const no of livro.nos) {
      if (no.tipo === 'cabecalho') {
        fechar();
        cabecalhoAberto = no.id;
      } else if (no.tipo === 'paragrafo' || no.tipo === 'bloco') {
        acumulado.push(no.texto);
      }
    }
    fechar();
  }

  // O título mais alto do texto vira <h2> (o <h1> é o da barra). Um texto que
  // começa em `##` — comum nos .md trazidos de fora — pulava do h1 para o h3,
  // e quem navega por títulos com leitor de tela achava um degrau faltando.
  const niveis = livro.nos.filter((n) => n.tipo === 'cabecalho').map((n) => (n as { nivel: number }).nivel);
  const nivelMinimo = niveis.length ? Math.max(1, Math.min(...niveis)) : 1;
  for (const no of livro.nos) {
    if (no.tipo === 'cabecalho') {
      // profundidade arbitrária preservada: nível vira atributo,
      // o elemento HTML só limita a tag, nunca o dado
      const tag = `h${Math.min(no.nivel - nivelMinimo + 2, 6)}` as keyof HTMLElementTagNameMap;
      const cab = el(tag, 'cabecalho', no.texto);
      cab.dataset.nivel = String(no.nivel);
      cab.id = `no-${no.id}`;
      // 🔊 do capítulo: lê tudo até o próximo cabeçalho, sem clique por parágrafo
      const textoCap = textoDoCapitulo.get(no.id);
      if (textoCap && suportaTTS()) {
        const bloco = el('div', 'cabecalho-bloco');
        bloco.append(
          cab,
          botaoOuvir(`${no.texto}. ${textoCap.join(' ')}`, 'Ouvir este capítulo', [no.texto, ...textoCap]),
        );
        artigo.appendChild(bloco);
        continue;
      }
      artigo.appendChild(cab);
    } else if (no.tipo === 'paragrafo' || no.tipo === 'bloco') {
      // `bloco` (citação, lista, caixa de nota, fórmula…) tem o mesmo lugar
      // de um parágrafo: o mesmo nome (p1..), o mesmo 🔊, o mesmo "parei aqui"
      const bloco = el('div', 'paragrafo');
      bloco.id = `no-${no.id}`;
      bloco.appendChild(no.hast ? desenhar(no.hast) : el('p', undefined, no.texto));
      if (suportaTTS() && no.texto) bloco.appendChild(botaoOuvir(no.texto));
      artigo.appendChild(bloco);
    } else {
      artigo.appendChild(cartaoImagem(no.assetId, livro, nav));
    }

    // quiz ancorado neste nó — inline, logo após (spec 4)
    perguntas
      .filter((q) => q.nivel === 'paragrafo' && q.ancora === no.id)
      .forEach((q) => artigo.appendChild(blocoQuiz(q, livro, perguntas.indexOf(q))));
  }

  // quiz de capítulo ao final
  const deCapitulo = perguntas.filter((q) => q.nivel === 'capitulo');
  if (deCapitulo.length > 0) {
    artigo.appendChild(el('h2', 'titulo-fim', 'Para pensar'));
    deCapitulo.forEach((q) => artigo.appendChild(blocoQuiz(q, livro, perguntas.indexOf(q))));
  }

  if (!textoProprio) artigo.appendChild(await rodapeConclusao(livro, progresso, chaveProgresso));
  raiz.appendChild(artigo);
  // títulos `##` abrem e recolhem o capítulo (começam abertos nos livros)
  tornarRecolhivel(artigo, { fechadas: false });
  // o trecho que a voz está lendo fica marcado na tela
  ligarRealce(artigo);

  // restaurar posição de leitura + "você parou aqui" visível
  if (progresso.posicaoAtual) {
    const alvo = document.getElementById(`no-${progresso.posicaoAtual}`);
    if (alvo) {
      abrirSecaoDe(alvo);
      alvo.tabIndex = -1;
      alvo.focus({ preventScroll: true });
      alvo.scrollIntoView({ block: 'start' });
      alvo.classList.add('retomada');
      setTimeout(() => alvo.classList.remove('retomada'), 5000);
    }
  }

  // salvar posição conforme rola (debounce), preservando o status
  let temporizador: number | undefined;
  const aoRolar = () => {
    clearTimeout(temporizador);
    if (!artigo.isConnected) {
      window.removeEventListener('scroll', aoRolar);
      return;
    }
    temporizador = window.setTimeout(() => {
      if (!artigo.isConnected) return;
      const blocos = artigo.querySelectorAll<HTMLElement>('.paragrafo');
      for (const b of blocos) {
        if (b.getBoundingClientRect().bottom > 90) {
          progresso.posicaoAtual = b.id.replace('no-', '');
          if (!progresso.status) progresso.status = 'em_andamento';
          armazenamento.definir(chaveProgresso, progresso);
          break;
        }
      }
    }, 400);
  };
  window.addEventListener('scroll', aoRolar, { passive: true });
}

// "Ouvir a história": narração GRAVADA (campo narracao no front matter)
// quando o livro tiver uma; senão, TTS do texto inteiro (até a seção dos
// adultos, que fica de fora da leitura corrida).
function botaoOuvirHistoria(livro: Livro): HTMLElement | null {
  const assetNarracao = livro.metadados.assets?.find((a) => a.id === livro.metadados.narracao);
  const urlNarracao = assetNarracao?.arquivo ? arquivosImagens[assetNarracao.arquivo] : undefined;

  if (urlNarracao) {
    const audio = new Audio(urlNarracao);
    const botao = comIcone(el('button', 'botao-extra'), 'ler-voz', 'Ouvir a história', 'solto');
    botao.addEventListener('click', () => {
      if (audio.paused) {
        pararFala();
        audio.play();
        comIcone(botao, 'pausar-voz', 'Pausar a história', 'solto');
      } else {
        audio.pause();
        comIcone(botao, 'ler-voz', 'Ouvir a história', 'solto');
      }
    });
    audio.addEventListener('ended', () => (comIcone(botao, 'ler-voz', 'Ouvir a história', 'solto')));
    return botao;
  }

  if (!suportaTTS()) return null;
  const partes: string[] = [];
  for (const no of livro.nos) {
    if (no.tipo === 'cabecalho') {
      if (no.texto === 'Para os adultos que leem junto') break;
      partes.push(no.texto);
    } else if (no.tipo === 'paragrafo' || no.tipo === 'bloco') {
      partes.push(no.texto);
    }
  }
  if (partes.length === 0) return null;
  const textoTodo = partes.join(' ');

  const botao = comIcone(el('button', 'botao-extra'), 'ler-voz', 'Ouvir a história', 'solto');
  botao.addEventListener('click', () => {
    if (textoFalando() === textoTodo) {
      pararFala();
      comIcone(botao, 'ler-voz', 'Ouvir a história', 'solto');
    } else {
      comIcone(botao, 'parar-voz', 'Parar a história', 'solto');
      falar(textoTodo, () => (comIcone(botao, 'ler-voz', 'Ouvir a história', 'solto')), partes);
    }
  });
  return botao;
}

// O desenho que o motor do ecossistema fez (negrito, grego com lang,
// fórmula, caixa de nota…). Passa por HTML de propósito: é o próprio
// navegador, lendo HTML, que põe a fórmula (MathML) no lugar certo — montar
// <math> elemento por elemento o deixaria como HTML comum, sem desenho.
// O texto vem dos livrinhos empacotados no app, e o motor já filtra HTML cru.
function desenhar(hast: Element): HTMLElement {
  const molde = document.createElement('template');
  molde.innerHTML = toHtml(hast);
  return (molde.content.firstElementChild as HTMLElement | null) ?? el('p');
}

// 🔊 vira ⏹ enquanto fala — e volta sozinho quando a fala termina
function botaoOuvir(texto: string, nome = 'Ouvir este parágrafo', partes?: string[]): HTMLElement {
  const botao = el('button', 'botao-ouvir');
  botao.title = nome;
  const marcarVoz = (b: HTMLButtonElement, falando: boolean) => {
    b.replaceChildren(icone(falando ? 'parar-voz' : 'ler-voz', 'solto'));
    b.setAttribute('aria-label', falando ? 'Parar de ouvir' : b.title);
  };
  marcarVoz(botao, false);
  botao.addEventListener('click', () => {
    if (textoFalando() === texto) {
      pararFala();
      marcarVoz(botao, false);
    } else {
      // reseta qualquer outro botão que estivesse em modo ⏹
      document
        .querySelectorAll<HTMLButtonElement>('.botao-ouvir')
        .forEach((b) => (marcarVoz(b, false)));
      marcarVoz(botao, true);
      falar(texto, () => (marcarVoz(botao, false)), partes);
    }
  });
  return botao;
}

function cartaoImagem(
  assetId: string,
  livro: Livro,
  nav: { colorir: (assetId: string) => void; quebraCabeca: (assetId: string) => void },
): HTMLElement {
  const asset = livro.metadados.assets?.find((a) => a.id === assetId);
  const cartao = el('div', 'cartao-imagem');

  if (!asset) {
    cartao.appendChild(el('p', 'aviso-asset', `⚠ asset "${assetId}" não declarado no front matter`));
    return cartao;
  }

  const arquivo = asset.arquivo_interativo ?? asset.arquivo;
  const svg = arquivo ? arquivosAssets[arquivo] : undefined;
  const url = arquivo ? arquivosImagens[arquivo] : undefined;

  if (asset.tipo === 'colorir' && svg) {
    const moldura = el('div', 'previa-svg');
    // preview = contorno + cores já pintadas pela criança (se houver).
    // Regiões não pintadas ficam BRANCAS (não transparentes): sem isso,
    // a cor da região de trás vazava — nuvem branca aparecia azul-céu.
    moldura.innerHTML = derivarContornoPB(svg);
    moldura
      .querySelectorAll<SVGElement>('.colorir-alvo')
      .forEach((r) => r.setAttribute('fill', '#ffffff'));
    /* A PRÓPRIA IMAGEM ABRE A PINTURA. A criança toca no desenho porque quer
       o desenho — pedir que ela ache um botão embaixo é uma etapa que só
       existia por causa de como o código foi escrito, não por causa dela.

       Vira <button> de verdade, e não uma <div> com clique: assim ganha foco
       por teclado, atalho por Enter e nome falado para leitor de tela — de
       graça, sem escrever nada disso à mão. O botão "🎨 Pintar" continua
       embaixo: ele é quem ENSINA que dá para pintar, e some o rótulo se ficar
       só a imagem. */
    const atalho = el('button', 'atalho-pintar');
    /* O nome do livro, e não o id do asset: "il01" não é nome de coisa
       nenhuma para quem ouve a tela. */
    atalho.setAttribute('aria-label', `Pintar o desenho de ${livro.metadados.titulo}`);
    atalho.appendChild(moldura);
    atalho.addEventListener('click', () => nav.colorir(assetId));
    cartao.appendChild(atalho);
    aplicarCoresSalvas(moldura, livro.id, assetId, svg);

    const botoes = el('div', 'botoes-imagem');
    const pintar = comIcone(el('button', 'botao-grande'), ICONE.pinturas, 'Pintar', 'solto');
    pintar.addEventListener('click', () => nav.colorir(assetId));
    const montar = comIcone(el('button', 'botao-grande'), 'quebra-peca', 'Quebra-cabeça', 'solto');
    montar.addEventListener('click', () => nav.quebraCabeca(assetId));
    botoes.append(pintar, montar);
    cartao.appendChild(botoes);
  } else if (svg) {
    // ilustração/capa em SVG: mostra a arte como ela é, sem contorno
    const moldura = el('div', 'previa-svg');
    moldura.innerHTML = svg;
    cartao.appendChild(moldura);
  } else if (url && asset.tipo === 'audio') {
    // áudio empacotado (mp3/ogg) — mesmo pipeline de asset das imagens
    const audio = el('audio', 'midia-audio') as HTMLAudioElement;
    audio.src = url;
    audio.controls = true;
    audio.preload = 'metadata';
    cartao.appendChild(audio);
  } else if (url && asset.tipo === 'video') {
    // vídeo empacotado (mp4/webm) — controles nativos, sem autoplay
    const video = el('video', 'midia-video') as HTMLVideoElement;
    video.src = url;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    cartao.appendChild(video);
  } else if (url) {
    // ilustração raster (PNG/JPG) registrada em arquivosImagens
    const img = el('img', 'imagem-ilustracao') as HTMLImageElement;
    img.src = url;
    img.alt = asset.id;
    cartao.appendChild(img);
  }
  return cartao;
}

async function aplicarCoresSalvas(
  moldura: HTMLElement,
  livroId: string,
  assetId: string,
  svgFonte: string,
): Promise<void> {
  const chave = `${perfilAtivo().id}:colorir:${livroId}:${assetId}`;
  const estado = await armazenamento.obter<{ regioes: Record<string, string>; formas?: unknown }>(chave);
  if (!estado) return;
  // as formas geométricas que a criança pôs aparecem também aqui; sem cor,
  // a forma é só o contorno (não tapa o desenho)
  const formas = formasValidas(estado.formas);
  const atual = moldura.querySelector('svg');
  if (formas.length && atual) {
    const molde = document.createElement('div');
    molde.innerHTML = derivarContornoPB(colocarFormas(svgFonte, formas));
    const nova = molde.querySelector('svg');
    if (nova) {
      nova.querySelectorAll<SVGElement>('.colorir-alvo').forEach((r) => r.setAttribute('fill', r.hasAttribute('data-forma') ? 'none' : '#ffffff'));
      atual.replaceWith(nova);
    }
  }
  for (const [regiaoId, cor] of Object.entries(estado.regioes)) {
    moldura.querySelector(`#${CSS.escape(regiaoId)}`)?.setAttribute('fill', cor);
  }
}

// Encerramento explícito: a criança marca "Terminei!" — vira status
// concluido, solta confetes e concede a insígnia fixa daquele livro.
async function rodapeConclusao(
  livro: Livro,
  progresso: Progresso,
  chaveProgresso: string,
): Promise<HTMLElement> {
  const rodape = el('div', 'rodape-livro');

  if (progresso.status === 'concluido') {
    const conquistas = await listarConquistas(perfilAtivo().id);
    rodape.appendChild(el('p', 'fim-livro', '⭐ Você já leu este livro inteiro!'));
    if (conquistas.length > 0) {
      rodape.appendChild(
        el('p', 'insignias-linha', conquistas.map((c) => c.emoji).join(' ')),
      );
    }
    return rodape;
  }

  const botao = el('button', 'botao-grande botao-terminei', '✓ Terminei este livro!');
  botao.addEventListener('click', async () => {
    progresso.status = 'concluido';
    await armazenamento.definir(chaveProgresso, progresso);

    const r = botao.getBoundingClientRect();
    soltarConfetes({ x: r.x + r.width / 2, y: r.y });

    const novas = await registrarLivroConcluido(perfilAtivo().id, livro.id);
    botao.remove();
    rodape.appendChild(el('p', 'fim-livro', '🎉 Parabéns! Você leu o livro inteiro!'));
    for (const insignia of novas) {
      const cartao = el('div', 'cartao-insignia');
      cartao.appendChild(el('span', 'insignia-emoji', insignia.emoji));
      cartao.appendChild(el('span', 'insignia-titulo', `Você ganhou a insígnia "${insignia.titulo}"!`));
      rodape.appendChild(cartao);
    }
  });
  rodape.appendChild(botao);
  return rodape;
}

// Quiz zero-gate (spec 8.5, decisão final): qualquer alternativa pode ser
// tocada; o app sempre revela a correta com explicação e nada trava o
// avanço. Tentativas/acertos gravados em silêncio — nunca nota pra criança.
function blocoQuiz(q: PerguntaQuiz, livro: Livro, indice: number): HTMLElement {
  const caixa = el('div', 'quiz');
  // A pergunta e as respostas também se ouvem — quem ainda não lê sozinho
  // ouvia a história inteira e ficava de fora justamente da brincadeira.
  // A voz diz "Primeira… Segunda…" e nunca qual é a certa.
  const ORDINAIS = ['Primeira', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta'];
  const falaDaPergunta =
    `${q.pergunta} ` +
    q.alternativas.map((alt, i) => `${ORDINAIS[i] ?? `Opção ${i + 1}`}: ${alt}.`).join(' ');
  const cabeca = el('div', 'quiz-cabeca');
  cabeca.appendChild(el('p', 'quiz-pergunta', q.pergunta));
  if (suportaTTS()) cabeca.appendChild(botaoOuvir(falaDaPergunta, 'Ouvir a pergunta e as respostas'));
  caixa.appendChild(cabeca);

  const lista = el('div', 'quiz-alternativas');
  let respondido = false;

  q.alternativas.forEach((alt, i) => {
    const botao = el('button', 'quiz-alternativa', alt);
    botao.addEventListener('click', async () => {
      if (respondido) return;
      respondido = true;

      // símbolo + cor, nunca cor sozinha (protanomalia/daltonismo — o
      // verde-certo e o vermelho-errado podem ser indistinguíveis)
      const botoes = lista.querySelectorAll<HTMLButtonElement>('button');
      botoes.forEach((b, j) => {
        b.disabled = true;
        if (j === q.correta) {
          b.classList.add('correta');
          b.textContent = `✓ ${q.alternativas[j]}`;
        } else if (j === i) {
          b.classList.add('errada');
          b.textContent = `✗ ${q.alternativas[j]}`;
        }
      });

      if (i === q.correta) {
        const r = botao.getBoundingClientRect();
        soltarConfetes({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
      }

      if (q.explicacao) {
        const linha = el('div', 'quiz-cabeca');
        linha.appendChild(el('p', 'quiz-explicacao', q.explicacao));
        if (suportaTTS()) {
          linha.appendChild(
            botaoOuvir(
              `A resposta é: ${q.alternativas[q.correta]}. ${q.explicacao}`,
              'Ouvir a resposta e a explicação',
            ),
          );
        }
        caixa.appendChild(linha);
      }

      // registro silencioso (spec 8.5) — nunca vira placar
      const chave = `${perfilAtivo().id}:quiz:${livro.id}:q${indice}`;
      const anterior = await armazenamento.obter<{ tentativas: number; acertou: boolean }>(chave);
      await armazenamento.definir(chave, {
        tentativas: (anterior?.tentativas ?? 0) + 1,
        acertou: (anterior?.acertou ?? false) || i === q.correta,
      });
    });
    lista.appendChild(botao);
  });

  caixa.appendChild(lista);
  return caixa;
}
