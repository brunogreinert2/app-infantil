// 🔊 Voz — seção dos Ajustes (2026-12-02). Modelo: o seletor do Pedra Angular
// (pedraangular.app.br). A voz é do APARELHO: cada um tem as suas, e a
// escolhida vale para tudo que o app fala (história, jogos, prancha, Ler o
// Mundo). A narração gravada, quando houver, vem antes da voz sintética.

import {
  aoMudarVozes,
  definirAjusteDeVoz,
  ehOnline,
  falar,
  obterAjusteDeVoz,
  suportaTTS,
  vozEmUso,
  vozesDoAparelho,
} from '../tts';
import {
  aoMudarNarracao,
  escolherNarrador,
  narradorEscolhido,
  narradores,
  quantasGravadas,
} from '../narracao';
import { el } from './comum';

const EXEMPLO = 'Olá! Eu sou a voz das historinhas. Vamos ler juntos?';

const ehIphone = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ehWindows = (): boolean => /Windows/.test(navigator.userAgent);
const ehEdge = (): boolean => /Edg\//.test(navigator.userAgent);

export function secaoVoz(): HTMLElement {
  const secao = el('section', 'secao-voz');
  secao.appendChild(el('h2', 'titulo-secao', '🔊 Voz'));

  if (!suportaTTS()) {
    secao.appendChild(el('p', 'texto-sobre', 'Este navegador não tem leitura em voz alta.'));
    return secao;
  }

  secao.appendChild(
    el('p', 'texto-sobre', 'A voz que lê as histórias e fala as palavras dos jogos e da prancha. Vale para este aparelho.'),
  );

  // ---------- qual voz ----------
  const rotuloVoz = el('label', 'campo-voz-rotulo', 'Voz');
  const seletor = el('select', 'campo-faixa campo-voz');
  rotuloVoz.appendChild(seletor);
  secao.appendChild(rotuloVoz);

  const preencher = () => {
    const vozes = vozesDoAparelho();
    const escolhida = obterAjusteDeVoz().voz;
    const emUso = vozEmUso();
    seletor.innerHTML = '';
    const automatica = el('option', undefined, `✨ Automática${emUso && !escolhida ? ` (${emUso.name})` : ''}`);
    automatica.value = '';
    seletor.appendChild(automatica);
    for (const v of vozes) {
      const op = el('option', undefined, `${v.name}${ehOnline(v) ? ' 🌐 (online)' : ''}`);
      op.value = v.voiceURI;
      seletor.appendChild(op);
    }
    seletor.value = escolhida && vozes.some((v) => v.voiceURI === escolhida) ? escolhida : '';
  };
  preencher();
  // a lista de vozes do Chrome chega depois; quando os Ajustes saem da tela,
  // o próximo aviso solta este ouvinte
  let esteveNaTela = false;
  const desligar = aoMudarVozes(() => {
    if (secao.isConnected) {
      esteveNaTela = true;
      preencher();
    } else if (esteveNaTela) desligar();
  });
  requestAnimationFrame(() => (esteveNaTela = secao.isConnected));

  seletor.addEventListener('change', async () => {
    await definirAjusteDeVoz({ voz: seletor.value || null });
    falar(EXEMPLO);
  });

  // ---------- velocidade ----------
  const rotuloVel = el('label', 'campo-voz-rotulo');
  const textoVel = el('span');
  const velocidade = el('input', 'campo-voz-velocidade');
  velocidade.type = 'range';
  velocidade.min = '0.5';
  velocidade.max = '1.6';
  velocidade.step = '0.05';
  velocidade.value = String(obterAjusteDeVoz().velocidade);
  const mostrarVel = () =>
    (textoVel.textContent = `Velocidade ${Number(velocidade.value).toFixed(2).replace('.', ',')}×`);
  mostrarVel();
  velocidade.addEventListener('input', mostrarVel);
  velocidade.addEventListener('change', async () => {
    await definirAjusteDeVoz({ velocidade: Number(velocidade.value) });
    falar(EXEMPLO);
  });
  rotuloVel.append(textoVel, velocidade);
  secao.appendChild(rotuloVel);

  // ---------- ouvir ----------
  const ouvir = el('button', 'botao-grande', '▶ Ouvir um exemplo');
  ouvir.addEventListener('click', () => falar(EXEMPLO));
  secao.appendChild(ouvir);

  // ---------- narração gravada ----------
  const rotuloGravada = el('label', 'campo-voz-marcar');
  const gravada = el('input');
  gravada.type = 'checkbox';
  gravada.checked = obterAjusteDeVoz().gravada;
  gravada.addEventListener('change', () => void definirAjusteDeVoz({ gravada: gravada.checked }));
  rotuloGravada.append(gravada, ' Usar a narração gravada (voz de príncipe e de princesa) quando houver');
  secao.appendChild(rotuloGravada);

  // ---------- quem narra (só aparece quando o pacote de gravações chegou) ----------
  const rotuloNarrador = el('label', 'campo-voz-rotulo', 'Quem narra');
  const narrador = el('select', 'campo-faixa campo-voz');
  rotuloNarrador.appendChild(narrador);
  secao.appendChild(rotuloNarrador);
  const NOMES: Record<string, string> = { princesa: '👸 Princesa', principe: '🤴 Príncipe' };
  const nomeDe = (v: string) => NOMES[v] ?? v.charAt(0).toLocaleUpperCase('pt-BR') + v.slice(1);
  const preencherNarrador = () => {
    const vozes = narradores();
    rotuloNarrador.hidden = vozes.length === 0;
    narrador.disabled = !gravada.checked;
    narrador.innerHTML = '';
    const qualquer = el('option', undefined, '✨ Qualquer uma');
    qualquer.value = '';
    narrador.appendChild(qualquer);
    for (const v of vozes) {
      const op = el('option', undefined, `${nomeDe(v)} (${quantasGravadas(v)} ${quantasGravadas(v) === 1 ? "fala gravada" : "falas gravadas"})`);
      op.value = v;
      narrador.appendChild(op);
    }
    const escolhido = narradorEscolhido();
    narrador.value = escolhido && vozes.includes(escolhido) ? escolhido : '';
  };
  preencherNarrador();
  let narradorNaTela = false;
  const desligarNarracao = aoMudarNarracao(() => {
    if (secao.isConnected) {
      narradorNaTela = true;
      preencherNarrador();
    } else if (narradorNaTela) desligarNarracao();
  });
  narrador.addEventListener('change', async () => {
    await escolherNarrador(narrador.value || null);
    falar(EXEMPLO);
  });
  gravada.addEventListener('change', () => (narrador.disabled = !gravada.checked));

  // ---------- dicas do aparelho ----------
  if (ehIphone()) {
    secao.appendChild(
      el(
        'p',
        'texto-sobre',
        '📱 No iPhone, a voz que vem de fábrica é fraca. Para uma melhor: Ajustes do iPhone → Acessibilidade → Conteúdo Falado → Vozes → Português (Brasil) → baixe a «Luciana (Melhorada)» ou a «Felipe (Melhorada)». Depois volte aqui e escolha a voz nova.',
      ),
    );
    secao.appendChild(el('p', 'texto-sobre', '🔇 Sem som? Confira se o iPhone não está no modo silencioso.'));
  } else if (ehWindows()) {
    secao.appendChild(
      el(
        'p',
        'texto-sobre',
        ehEdge()
          ? '💻 As vozes 🌐 (online), como a Francisca e o Antonio, são as mais naturais. Elas precisam de internet; sem internet, escolha uma sem 🌐.'
          : '💻 No Windows, o navegador Edge traz vozes 🌐 (online) muito mais naturais, como a Francisca e o Antonio.',
      ),
    );
  }

  return secao;
}
