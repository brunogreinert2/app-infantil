// Tela de ajustes — SEMPRE atrás da trava parental (spec 8.5/8.6:
// a trava vale para configurações e exclusão de dados, NUNCA para
// troca de perfil no dia a dia).
// v1: gestão de perfis (criar/editar/excluir) + sobre o app.

import { comIcone, ICONE, icone } from './iconesDoMenu';
import { textoSobre } from './sobre';
import { entregarArquivo, fazerCopia, lerCopia, restaurarCopia } from '../armazenamento/copiaNoAparelho';
import {
  atualizarPerfil,
  criarPerfil,
  excluirPerfil,
  listarPerfis,
  type Perfil,
} from '../perfis/perfis';
import { barraTopo, el } from './comum';
import { formularioPerfil } from './formularioPerfil';
import {
  apagarSenha,
  gravarSenha,
  definirPortaAberta,
  lerSenha,
  portaAberta,
  problemaDaSenha,
  senhaConfere,
  senhaDisponivel,
  TAMANHO_MINIMO,
  type SenhaGuardada,
} from '../armazenamento/senhaAdultos';
import { secaoVoz } from './secaoVoz';
import { comAvatar } from './avatar';

// A porta da área dos adultos. Sem senha criada, um desafio de
// multiplicação: uma criança de 7 anos não resolve de cabeça na hora, um
// adulto sim. Proporcional ao risco (spec 8.5). Com senha criada nos Ajustes
// (2026-12-02), a porta pede a senha — e "Esqueci a senha" leva a uma conta
// mais difícil que, resolvida, APAGA a senha: quem entra por ali não passa
// despercebido, porque da próxima vez a porta volta a ser a conta.
// Todas as portas (Ajustes, 🖨️ Para quem ensina, ✏️ da prancha, #folhas)
// passam por aqui: mudou a porta, mudou para todas.
export function montarTravaParental(
  raiz: HTMLElement,
  aoPassar: () => void,
  aoCancelar: () => void,
): void {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-trava';
  // a barra de sempre também aqui: dá para voltar e aumentar a letra da conta
  raiz.appendChild(barraTopo({ titulo: 'Área dos adultos', icone: ICONE.adultos, aoVoltar: aoCancelar, aoTrocarPerfil: aoCancelar }));

  const caixa = el('div', 'caixa-trava');
  raiz.appendChild(caixa);

  // a mesma tela pode ter sido trocada enquanto a senha era lida
  void Promise.all([portaAberta(), lerSenha()]).then(([aberta, senha]) => {
    if (!caixa.isConnected) return;
    // porta aberta nos Ajustes: entra direto, sem conta nem senha
    if (aberta) aoPassar();
    else if (senha) portaComSenha(caixa, senha, aoPassar, aoCancelar);
    else portaComConta(caixa, { minimo: 6, maximo: 9 }, aoPassar, aoCancelar);
  });
}

function sortear(minimo: number, maximo: number): number {
  return minimo + Math.floor(Math.random() * (maximo - minimo + 1));
}

function portaComConta(
  caixa: HTMLElement,
  faixa: { minimo: number; maximo: number },
  aoPassar: () => void,
  aoCancelar: () => void,
  explicacao?: string,
): void {
  caixa.innerHTML = '';
  const a = sortear(faixa.minimo, faixa.maximo);
  const b = sortear(faixa.minimo, faixa.maximo);

  // o título da tela (<h1>) agora está na barra; aqui, o da caixa
  caixa.appendChild(comIcone(el('h2', 'titulo-trava'), ICONE.adultos, 'Área dos adultos', 'solto'));
  if (explicacao) caixa.appendChild(el('p', 'texto-trava', explicacao));
  caixa.appendChild(el('p', undefined, `Quanto é ${a} × ${b}?`));

  const campo = el('input', 'campo-trava') as HTMLInputElement;
  campo.type = 'number';
  campo.inputMode = 'numeric';
  campo.setAttribute('aria-label', 'Resposta');
  caixa.appendChild(campo);

  const aviso = el('p', 'aviso-trava', '');
  aviso.setAttribute('role', 'status');
  caixa.appendChild(aviso);

  const linha = el('div', 'botoes-imagem');
  const entrar = el('button', 'botao-grande', 'Entrar');
  const conferir = () => {
    if (Number(campo.value) === a * b) aoPassar();
    else {
      aviso.textContent = 'Hmm, não foi dessa vez. Tente de novo!';
      campo.value = '';
      campo.focus();
    }
  };
  entrar.addEventListener('click', conferir);
  campo.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') conferir();
  });
  const voltar = el('button', 'botao-extra', 'Voltar');
  voltar.addEventListener('click', aoCancelar);
  linha.append(entrar, voltar);
  caixa.appendChild(linha);
  campo.focus();
}

function portaComSenha(
  caixa: HTMLElement,
  senha: SenhaGuardada,
  aoPassar: () => void,
  aoCancelar: () => void,
): void {
  caixa.innerHTML = '';
  caixa.appendChild(comIcone(el('h2', 'titulo-trava'), ICONE.adultos, 'Área dos adultos', 'solto'));
  caixa.appendChild(el('p', undefined, 'Digite a senha dos adultos'));

  const campo = campoDeSenha('Senha dos adultos', 'current-password');
  campo.input.placeholder = 'Senha';
  caixa.appendChild(campo.linha);

  const aviso = el('p', 'aviso-trava', '');
  aviso.setAttribute('role', 'status');
  caixa.appendChild(aviso);

  const linha = el('div', 'botoes-imagem');
  const entrar = el('button', 'botao-grande', 'Entrar');
  let conferindo = false;
  const conferir = async () => {
    if (conferindo) return;
    conferindo = true;
    const ok = await senhaConfere(campo.input.value, senha);
    conferindo = false;
    if (ok) aoPassar();
    else {
      aviso.textContent = 'Senha errada. Tente de novo.';
      campo.input.value = '';
      campo.input.focus();
    }
  };
  entrar.addEventListener('click', () => void conferir());
  campo.input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') void conferir();
  });
  const voltar = el('button', 'botao-extra', 'Voltar');
  voltar.addEventListener('click', aoCancelar);
  linha.append(entrar, voltar);
  caixa.appendChild(linha);

  const ajuda = el('div', 'ajuda-trava');
  if (senha.dica) {
    const verDica = el('button', 'botao-link', 'Ver a dica');
    verDica.addEventListener('click', () => {
      verDica.replaceWith(el('p', 'texto-trava', `Dica: ${senha.dica}`));
    });
    ajuda.appendChild(verDica);
  }
  const esqueci = el('button', 'botao-link', 'Esqueci a senha');
  esqueci.addEventListener('click', () => {
    portaComConta(
      caixa,
      { minimo: 12, maximo: 29 },
      async () => {
        await apagarSenha();
        aoPassar();
      },
      aoCancelar,
      'Sem a senha, resolva esta conta. Ao entrar, a senha é apagada e a porta volta a ser uma conta; crie outra senha nos Ajustes.',
    );
  });
  ajuda.appendChild(esqueci);
  caixa.appendChild(ajuda);

  campo.input.focus();
}

/** Campo de senha com o botão 👁 para mostrar o que se digitou. */
function campoDeSenha(rotulo: string, autocompletar: 'current-password' | 'new-password'): { linha: HTMLElement; input: HTMLInputElement } {
  const linha = el('div', 'linha-senha');
  const input = el('input', 'campo-trava') as HTMLInputElement;
  input.type = 'password';
  input.autocomplete = autocompletar;
  input.setAttribute('aria-label', rotulo);
  input.placeholder = rotulo;
  const mostrar = el('button', 'botao-olho', '👁');
  mostrar.type = 'button';
  mostrar.setAttribute('aria-label', 'Mostrar a senha');
  mostrar.setAttribute('aria-pressed', 'false');
  mostrar.addEventListener('click', () => {
    const visivel = input.type === 'password';
    input.type = visivel ? 'text' : 'password';
    mostrar.setAttribute('aria-pressed', String(visivel));
    mostrar.setAttribute('aria-label', visivel ? 'Esconder a senha' : 'Mostrar a senha');
    input.focus();
  });
  linha.append(input, mostrar);
  return { linha, input };
}

// ---------- seção "Senha dos adultos" dos Ajustes ----------
async function secaoSenha(recarregar: () => void): Promise<HTMLElement> {
  const secao = el('div', 'secao-senha');
  const senha = await lerSenha();
  const aberta = await portaAberta();

  const status = el('p', 'texto-sobre');
  status.setAttribute('role', 'status');

  const mostrarResumo = () => {
    secao.innerHTML = '';
    if (aberta) {
      secao.appendChild(
        el(
          'p',
          'texto-sobre',
          '🔓 A porta está aberta: neste aparelho, os Ajustes, o Para quem ensina e o ✏️ da prancha abrem sem conta nem senha. Qualquer pessoa entra, inclusive as crianças.',
        ),
      );
      const fechar = el('button', 'botao-grande', senha ? '🔒 Voltar a pedir a senha' : '🔒 Voltar a pedir a conta');
      fechar.addEventListener('click', async () => {
        await definirPortaAberta(false);
        recarregar();
      });
      secao.appendChild(fechar);
      return;
    }
    secao.appendChild(
      el(
        'p',
        'texto-sobre',
        senha
          ? '🔑 A porta dos adultos pede a sua senha. Esqueceu? Na própria porta há o "Esqueci a senha": uma conta mais difícil, que apaga a senha ao entrar.'
          : 'Hoje a porta dos adultos pede uma conta de multiplicação. Se as crianças já sabem a tabuada, crie uma senha só sua (pai, mãe ou professor). Ela fica só neste aparelho.',
      ),
    );
    const semCripto = !senhaDisponivel();
    if (semCripto) {
      secao.appendChild(el('p', 'texto-sobre', '⚠ Este endereço não deixa guardar senha (só em https). A porta continua sendo a conta.'));
    }
    const criar = el('button', 'botao-grande', senha ? '🔑 Trocar a senha' : '🔑 Criar uma senha');
    criar.addEventListener('click', mostrarFormulario);
    if (!semCripto) secao.appendChild(criar);
    if (senha) {
      const tirar = el('button', 'botao-opcao', 'Tirar a senha (a porta volta a ser a conta)');
      tirar.addEventListener('click', async () => {
        await apagarSenha();
        recarregar();
      });
      secao.appendChild(tirar);
    }
    // para o aparelho que é só do adulto: nem conta, nem senha
    const abrir = el('button', 'botao-opcao', '🔓 Tirar a trava neste aparelho');
    abrir.addEventListener('click', async () => {
      await definirPortaAberta(true);
      recarregar();
    });
    secao.appendChild(abrir);
    secao.appendChild(status);
  };

  const mostrarFormulario = () => {
    secao.innerHTML = '';
    const form = el('div', 'form-perfil');
    const nova = campoDeSenha('Senha nova', 'new-password');
    const repetida = campoDeSenha('Repita a senha', 'new-password');
    const dica = el('input', 'campo-nome') as HTMLInputElement;
    dica.maxLength = 60;
    dica.placeholder = 'Dica para lembrar (opcional)';
    dica.setAttribute('aria-label', 'Dica para lembrar (opcional)');
    form.appendChild(nova.linha);
    form.appendChild(repetida.linha);
    form.appendChild(dica);
    form.appendChild(el('p', 'texto-sobre', `Pelo menos ${TAMANHO_MINIMO} letras ou números. A dica aparece na porta, para qualquer um: não escreva a própria senha nela.`));

    const aviso = el('p', 'aviso-trava', '');
    aviso.setAttribute('role', 'status');
    form.appendChild(aviso);

    const linha = el('div', 'botoes-imagem');
    const salvar = el('button', 'botao-grande', 'Salvar a senha');
    salvar.addEventListener('click', async () => {
      const problema = problemaDaSenha(nova.input.value, repetida.input.value);
      if (problema) {
        aviso.textContent = problema;
        return;
      }
      if (dica.value.trim() && dica.value.includes(nova.input.value)) {
        aviso.textContent = 'A dica tem a própria senha dentro. Escreva outra dica.';
        return;
      }
      await gravarSenha(nova.input.value, dica.value);
      recarregar();
    });
    const cancelar = el('button', 'botao-extra', 'Cancelar');
    cancelar.addEventListener('click', mostrarResumo);
    linha.append(salvar, cancelar);
    form.appendChild(linha);
    secao.appendChild(form);
    nova.input.focus();
  };

  mostrarResumo();
  return secao;
}

export async function montarTelaConfiguracoes(
  raiz: HTMLElement,
  nav: { perfis: () => void; guia?: () => void; pranchas?: () => void; folhas?: () => void },
): Promise<void> {
  raiz.innerHTML = '';
  raiz.className = 'tela tela-config';

  raiz.appendChild(barraTopo({ titulo: 'Ajustes', icone: ICONE.ajustes, aoVoltar: nav.perfis, aoTrocarPerfil: nav.perfis }));

  const corpo = el('div', 'corpo-config');
  raiz.appendChild(corpo);

  const recarregar = () => montarTelaConfiguracoes(raiz, nav);

  // ---------- guia ----------
  if (nav.guia) {
    corpo.appendChild(el('h2', 'titulo-secao', 'Para quem ensina'));
    corpo.appendChild(
      el('p', 'texto-sobre', 'Por que a letra tem espaço, como pintar sem toque fino, como usar as folhas de letras e de números — e o que o app ainda não faz bem.'),
    );
    const abrirGuia = comIcone(el('button', 'botao-grande'), ICONE.guia, 'Guia de quem ensina', 'solto');
    abrirGuia.addEventListener('click', nav.guia);
    corpo.appendChild(abrirGuia);
  }
  if (nav.pranchas) {
    if (!nav.guia) corpo.appendChild(el('h2', 'titulo-secao', 'Para quem ensina'));
    corpo.appendChild(
      el('p', 'texto-sobre', 'Prancha de comunicação alternativa (CAA): montar para cada pessoa, com desenho ou foto, levar de um aparelho a outro e imprimir.'),
    );
    const abrirPranchas = comIcone(el('button', 'botao-grande'), ICONE.prancha, 'Pranchas de comunicação', 'solto');
    abrirPranchas.addEventListener('click', nav.pranchas);
    corpo.appendChild(abrirPranchas);
  }
  if (nav.folhas) {
    corpo.appendChild(
      el('p', 'texto-sobre', 'Caça-palavras, cruzadinha, folha pautada (comum e ampliada), quadriculado, régua, plano cartesiano e calendário: feitos na hora, para imprimir.'),
    );
    const abrirFolhas = comIcone(el('button', 'botao-grande'), ICONE.folhas, 'Fazer uma folha', 'solto');
    abrirFolhas.addEventListener('click', nav.folhas);
    corpo.appendChild(abrirFolhas);
  }

  // ---------- voz ----------
  corpo.appendChild(secaoVoz());

  // ---------- perfis ----------
  corpo.appendChild(el('h2', 'titulo-secao', 'Perfis'));
  const lista = await listarPerfis();

  for (const p of lista) {
    corpo.appendChild(linhaPerfil(p, lista.length, recarregar));
  }

  const novo = el('button', 'botao-grande', '+ Novo perfil');
  novo.addEventListener('click', () => {
    novo.replaceWith(
      formularioPerfil(null, async (nome, avatar, faixa) => {
        await criarPerfil(nome, avatar, faixa);
        recarregar();
      }, recarregar),
    );
  });
  corpo.appendChild(novo);

  // ---------- senha dos adultos ----------
  corpo.appendChild(el('h2', 'titulo-secao', 'Porta dos adultos'));
  corpo.appendChild(await secaoSenha(recarregar));

  // ---------- cópia de segurança ----------
  corpo.appendChild(el('h2', 'titulo-secao', 'Cópia de segurança'));
  corpo.appendChild(
    el('p', 'texto-sobre', 'Pinturas, insígnias, anotações e perfis ficam guardados só neste aparelho. Guarde uma cópia num arquivo para levar a outro aparelho, ou para não perder nada se o navegador for limpo.'),
  );
  const avisoCopia = el('p', 'texto-sobre');
  avisoCopia.setAttribute('role', 'status');

  const guardar = el('button', 'botao-grande', '💾 Guardar uma cópia');
  guardar.addEventListener('click', async () => {
    const { arquivo, quantos } = await fazerCopia();
    await entregarArquivo(arquivo);
    avisoCopia.textContent = `Cópia feita: ${arquivo.name} (${quantos} itens). Guarde o arquivo num lugar seguro.`;
  });

  const campoArquivo = el('input');
  campoArquivo.type = 'file';
  campoArquivo.accept = 'application/json,.json';
  campoArquivo.hidden = true;
  const trazer = el('button', 'botao-opcao', '📂 Trazer de uma cópia…');
  trazer.addEventListener('click', () => campoArquivo.click());
  const confirmacao = el('div', 'caixa-apagar');
  confirmacao.hidden = true;

  campoArquivo.addEventListener('change', async () => {
    const arquivo = campoArquivo.files?.[0];
    campoArquivo.value = '';
    confirmacao.hidden = true;
    confirmacao.innerHTML = '';
    if (!arquivo) return;
    const lida = await lerCopia(arquivo);
    if (!lida.ok) {
      avisoCopia.textContent = `⚠ ${lida.motivo}`;
      return;
    }
    avisoCopia.textContent = '';
    const quando = lida.copia.feitaEm ? new Date(lida.copia.feitaEm).toLocaleDateString('pt-BR') : 'data desconhecida';
    const quem = lida.perfis.length ? lida.perfis.join(', ') : 'nenhum perfil';
    confirmacao.appendChild(
      el('p', 'aviso-apagar', `Cópia de ${quando}, com: ${quem}. Trazer esta cópia TROCA tudo o que está neste aparelho agora (${lista.length} ${lista.length === 1 ? 'perfil' : 'perfis'}) pelo que está no arquivo. Não dá para desfazer.`),
    );
    const sim = el('button', 'botao-grande', '✓ Trocar tudo pela cópia');
    sim.addEventListener('click', async () => {
      await restaurarCopia(lida.copia);
      nav.perfis(); // os perfis são outros agora
    });
    const nao = el('button', 'botao-opcao', 'Deixar como está');
    nao.addEventListener('click', () => {
      confirmacao.hidden = true;
      trazer.focus();
    });
    confirmacao.append(sim, nao);
    confirmacao.hidden = false;
    nao.focus(); // o foco cai no "não": trocar tudo pede um gesto a mais
  });
  corpo.append(guardar, trazer, campoArquivo, avisoCopia, confirmacao);

  // ---------- sobre ----------
  corpo.appendChild(el('h2', 'titulo-secao', 'Sobre'));
  corpo.appendChild(
    el('p', 'texto-sobre', textoSobre()),
  );
  corpo.appendChild(
    el('p', 'texto-sobre', 'Atualizar o app NUNCA apaga as pinturas, insígnias e progresso — eles ficam guardados neste aparelho. (Limpar os dados do navegador apaga: por isso existe a cópia de segurança.)'),
  );

  // PWA guarda tudo em cache pra funcionar offline; este botão força a
  // busca de versão nova (lição aprendida no pedraangular.app.br)
  const atualizar = el('button', 'botao-grande', '🔄 Procurar atualização');
  atualizar.addEventListener('click', async () => {
    atualizar.disabled = true;
    atualizar.textContent = '🔄 Procurando...';
    try {
      if ('serviceWorker' in navigator) {
        const registros = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registros.map((r) => r.update()));
      }
    } finally {
      setTimeout(() => window.location.reload(), 800);
    }
  });
  corpo.appendChild(atualizar);
}

function linhaPerfil(p: Perfil, totalPerfis: number, recarregar: () => void): HTMLElement {
  const linha = el('div', 'linha-perfil');
  linha.appendChild(comAvatar(el('span', 'avatar-linha'), p.avatar));
  linha.appendChild(el('span', 'nome-linha', `${p.nome} (${p.faixaEtaria})`));

  const editar = el('button', 'botao-icone');
  editar.appendChild(icone('lapis', 'solto', 'icone-da-barra'));
  editar.setAttribute('aria-label', `Editar ${p.nome}`);
  editar.addEventListener('click', () => {
    linha.replaceWith(
      formularioPerfil(p, async (nome, avatar, faixa) => {
        await atualizarPerfil({ ...p, nome, avatar, faixaEtaria: faixa });
        recarregar();
      }, recarregar),
    );
  });
  linha.appendChild(editar);

  // exclusão em dois toques (sem diálogo bloqueante), some se for o último perfil
  if (totalPerfis > 1) {
    const excluir = el('button', 'botao-icone botao-perigo');
    const lixeira = () => excluir.replaceChildren(icone('lixeira', 'solto', 'icone-da-barra'));
    lixeira();
    excluir.setAttribute('aria-label', `Excluir ${p.nome}`);
    let armado = false;
    excluir.addEventListener('click', async () => {
      if (!armado) {
        armado = true;
        excluir.textContent = 'Excluir tudo?';
        setTimeout(() => {
          armado = false;
          lixeira();
        }, 4000);
        return;
      }
      await excluirPerfil(p.id);
      recarregar();
    });
    linha.appendChild(excluir);
  }
  return linha;
}
