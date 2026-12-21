import { el } from '../telas/comum';
import { comIcone, ICONE } from '../telas/iconesDoMenu';
import { ASSUNTOS, ROTULOS, buscarFolhas, opcoesDoTipo, type FolhaAchada } from './buscaDeFolhas';
import { matriz } from './capitulares';
import type { TipoDeFolha } from './pedido';

function acao(nome: string, executar: () => void, desenho?: string) {
  const b = el('button', 'botao-opcao', nome);
  b.type = 'button';
  if (desenho) comIcone(b, desenho, nome, 'solto');
  b.addEventListener('click', executar);
  return b;
}

export function menuFolhas(abrir: (a?: FolhaAchada) => void, abrirCodigo: (codigo: string) => string | undefined, ultima?: string) {
  const menu = el('main', 'menu-folhas');
  const busca = el('div', 'folhas-pesquisa');
  busca.setAttribute('role', 'search');
  const campo = el('input');
  campo.id = 'folhas-pesquisa';
  campo.type = 'search';
  campo.placeholder = 'Nome ou código da folha';
  campo.autocomplete = 'off';
  campo.spellcheck = false;
  campo.enterKeyHint = 'search';
  const rotulo = el('label', 'caa-campo-nome', 'Procurar uma folha');
  rotulo.htmlFor = campo.id;
  const contagem = el('p', 'folhas-dica');
  contagem.setAttribute('role', 'status');
  const achados = el('ul', 'folhas-achados');
  achados.setAttribute('aria-label', 'Folhas encontradas');
  busca.append(rotulo, campo, contagem, achados);

  const inicio = el('div', 'folhas-inicio');
  const recentes = acao('', () => escolher(recentes), ICONE.continuar);
  const continuar = (nome?: string) => {
    recentes.hidden = !nome;
    if (nome) comIcone(recentes, ICONE.continuar, 'Continuar · ' + nome, 'solto');
  };
  continuar(ultima);
  const atalhos = el('div', 'folhas-atalhos');
  const grupos = el('div', 'folhas-grupos');
  const lista = el('section', 'folhas-lista');
  let origem: HTMLButtonElement | undefined;
  let assunto: HTMLButtonElement | undefined;
  function escolher(b: HTMLButtonElement, a?: FolhaAchada) {
    origem = b;
    menu.hidden = true;
    abrir(a);
  }
  function opcao(a: FolhaAchada) {
    const b = acao(a.nome, () => escolher(b, a));
    return b;
  }
  function atalho(tipo: TipoDeFolha, valor: string, imagem?: string) {
    const a = opcoesDoTipo(tipo).find(o => o.valor === valor)!;
    const b = opcao(a);
    if (imagem) {
      const img = el('img');
      img.alt = '';
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(imagem);
      b.prepend(img);
    } else comIcone(b, ICONE.guia, a.nome, 'solto');
    atalhos.append(b);
  }
  atalho('alfabetos', 'enfeitadas', matriz('vivario', 'A'));
  atalho('cartoes', 'marcadores');
  inicio.append(recentes, el('h2', undefined, 'Atalhos'), atalhos, el('h2', undefined, 'Por assunto'), grupos);
  menu.append(busca, inicio, lista);

  function mostrar() {
    const texto = campo.value.trim();
    achados.replaceChildren();
    if (/^H\d-/i.test(texto)) {
      const item = el('li');
      const b = acao('Montar pelo código', () => {
        origem = b;
        const erro = abrirCodigo(texto);
        if (erro) contagem.textContent = erro;
      });
      item.append(b);
      achados.append(item);
      contagem.textContent = '';
      achados.hidden = false;
      inicio.hidden = lista.hidden = true;
      return;
    }
    const resultados = buscarFolhas(texto, Infinity);
    for (const a of resultados) {
      const item = el('li');
      const b = opcao(a);
      b.classList.add('folhas-achado');
      b.replaceChildren(el('span', 'folhas-achado-nome', a.nome), el('span', 'folhas-achado-caminho', a.caminho));
      item.append(b);
      achados.append(item);
    }
    contagem.textContent = !texto ? '' : resultados.length === 0 ? 'Não encontrei. Tente outra palavra ou escolha um assunto.'
      : resultados.length === 1 ? '1 resultado' : resultados.length + ' resultados';
    achados.hidden = !resultados.length;
    lista.hidden = Boolean(resultados.length || !assunto);
    inicio.hidden = Boolean(resultados.length || assunto);
  }
  function voltar() {
    if (campo.value) {
      campo.value = '';
      mostrar();
      campo.focus();
    } else if (assunto) {
      const b = assunto;
      assunto = undefined;
      mostrar();
      b.focus();
    } else return false;
    return true;
  }
  campo.addEventListener('input', mostrar);
  campo.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      achados.querySelector('button')?.click();
    } else if (ev.key === 'Escape' && campo.value) {
      ev.preventDefault();
      voltar();
    }
  });
  for (const { nome, desenho, tipos } of ASSUNTOS) {
    const grupo = acao(nome, () => {
      assunto = grupo;
      const titulo = el('h2', undefined, nome);
      titulo.tabIndex = -1;
      lista.replaceChildren(acao('Todos os assuntos', voltar), titulo);
      for (const tipo of tipos) {
        const itens = opcoesDoTipo(tipo);
        const parte = el('section', 'folhas-subgrupo');
        if (itens.length > 1) parte.append(el('h3', undefined, ROTULOS[tipo]));
        const grade = el('div', 'folhas-modelos');
        for (const item of itens) grade.append(opcao(item));
        parte.append(grade);
        lista.append(parte);
      }
      mostrar();
      titulo.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }, desenho);
    grupos.append(grupo);
  }
  mostrar();
  return {
    menu, voltar,
    retornar(nome: string) {
      continuar(nome);
      menu.hidden = false;
      (origem ?? recentes).focus();
    },
  };
}
