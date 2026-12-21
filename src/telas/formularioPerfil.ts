// Formulário de perfil — nome, avatar e faixa etária.
//
// Vive em módulo próprio porque tem DOIS chamadores, e eles são bem
// diferentes: os ajustes (atrás da trava parental, criando e editando) e a
// porta de entrada do app, onde quem chega pela primeira vez cria o primeiro
// leitor. Um formulário só; duas cópias divergiriam na primeira mudança.

import { iconePicto } from '../caa/iconePicto';
import { NOMES_DOS_PICTOGRAMAS } from '../caa/pictogramas';
import { ALFABETO_ATICO, NOMES_RODADA_4 } from '../caa/pictogramasRodada4';
import { AVATARES, avatarEhGrego, chaveDoAvatar, FAIXAS, type Perfil } from '../perfis/perfis';
import { el } from './comum';

export function formularioPerfil(
  existente: Perfil | null,
  aoSalvar: (nome: string, avatar: string, faixa: string) => void,
  aoCancelar: () => void,
): HTMLElement {
  const form = el('div', 'form-perfil');

  const nome = el('input', 'campo-nome') as HTMLInputElement;
  const rotuloNome = el('label', 'campo-perfil', 'Nome ou apelido');
  const aviso = el('span', 'erro-nome');
  aviso.id = 'aviso-nome-' + (existente?.id ?? 'novo');
  aviso.setAttribute('role', 'alert');
  nome.setAttribute('aria-describedby', aviso.id);
  nome.required = true;
  nome.addEventListener('input', () => {
    nome.removeAttribute('aria-invalid');
    aviso.textContent = '';
  });
  nome.maxLength = 20;
  nome.value = existente?.nome ?? '';
  rotuloNome.appendChild(nome);
  form.append(rotuloNome, aviso);

  let avatarEscolhido = chaveDoAvatar(existente?.avatar ?? AVATARES[0]);
  const marcar = () => {
    form.querySelectorAll<HTMLElement>('[data-avatar]').forEach((b) => {
      const ativa = b.dataset.avatar === avatarEscolhido || (b === porta && avatarEhGrego(avatarEscolhido));
      b.classList.toggle('ativa', ativa);
      b.setAttribute('aria-pressed', String(ativa));
    });
    // a porta do grego mostra a letra escolhida; sem letra, o Ωα
    porta.replaceChildren(iconePicto(avatarEhGrego(avatarEscolhido) ? avatarEscolhido : 'alfabeto-grego', 'solto', 'desenho-avatar'));
  };
  const escolher = (chave: string) => {
    avatarEscolhido = chave;
    marcar();
  };

  const grade = el('div', 'grade-avatares');
  // O alfabeto grego (pedido do Bruno, 2026-12-04): um botão só na grade,
  // que abre as 24 letras áticas, maiúscula e minúscula, para escolher uma.
  const porta = el('button', 'poco-avatar porta-grego');
  porta.dataset.avatar = 'alfabeto-grego';
  porta.setAttribute('aria-label', 'Letras gregas');
  const letras = el('div', 'grade-grego');
  letras.id = `letras-gregas-${existente?.id ?? 'novo'}`;
  porta.setAttribute('aria-controls', letras.id);
  const abrirLetras = (aberto: boolean) => {
    letras.hidden = !aberto;
    porta.setAttribute('aria-expanded', String(aberto));
  };
  porta.addEventListener('click', () => abrirLetras(letras.hidden));

  for (const av of AVATARES) {
    if (av === 'alfabeto-grego') {
      grade.appendChild(porta);
      continue;
    }
    const botao = el('button', 'poco-avatar');
    botao.dataset.avatar = av;
    botao.setAttribute('aria-label', NOMES_RODADA_4[av] ?? NOMES_DOS_PICTOGRAMAS[av] ?? av);
    botao.appendChild(iconePicto(av, 'solto', 'desenho-avatar'));
    botao.addEventListener('click', () => escolher(av));
    grade.appendChild(botao);
  }

  for (const letra of ALFABETO_ATICO) {
    // cada letra junta as suas formas (Α α; Σ σ ς): o par não se parte na quebra
    const par = el('div', 'par-grego');
    par.setAttribute('role', 'group');
    par.setAttribute('aria-label', letra.nome);
    letras.appendChild(par);
    for (const forma of letra.formas) {
      const botao = el('button', 'poco-avatar');
      botao.dataset.avatar = forma.chave;
      botao.setAttribute('aria-label', NOMES_RODADA_4[forma.chave] ?? forma.letra);
      botao.appendChild(iconePicto(forma.chave, 'solto', 'desenho-avatar'));
      botao.addEventListener('click', () => escolher(forma.chave));
      par.appendChild(botao);
    }
  }
  grade.setAttribute('role', 'group');
  grade.setAttribute('aria-label', 'Escolha seu símbolo');
  form.append(el('span', 'rotulo-perfil', 'Escolha seu símbolo'), grade, letras);
  // quem já é uma letra grega abre o formulário com o alfabeto à vista
  abrirLetras(avatarEhGrego(avatarEscolhido));
  marcar();

  const faixa = el('select', 'campo-faixa') as HTMLSelectElement;
  for (const f of FAIXAS) {
    const opcao = document.createElement('option');
    opcao.value = f;
    opcao.textContent = `${f} anos`;
    if (f === (existente?.faixaEtaria ?? '6-8')) opcao.selected = true;
    faixa.appendChild(opcao);
  }
  const idade = el('label', 'campo-perfil', 'Idade');
  idade.appendChild(faixa);
  form.appendChild(idade);

  const linha = el('div', 'botoes-imagem');
  const salvar = el('button', 'botao-grande', 'Salvar');
  salvar.addEventListener('click', () => {
    const n = nome.value.trim();
    if (n) aoSalvar(n, avatarEscolhido, faixa.value);
    else {
      aviso.textContent = 'Escreva seu nome ou apelido para salvar.';
      nome.setAttribute('aria-invalid', 'true');
      nome.focus();
    }
  });
  const cancelar = el('button', 'botao-extra', 'Cancelar');
  cancelar.addEventListener('click', aoCancelar);
  linha.append(salvar, cancelar);
  form.appendChild(linha);

  return form;
}
