// OS ÍCONES DO MENU (2026-12-03, pedido do Bruno: «os ícones dos menus do app
// ainda são emoticons do sistema; é primordial que sejam pictogramas»).
//
// Um lugar só para dizer qual desenho da prancha marca cada lugar do app:
// o menu lateral, as abas da estante, a barra do alto, a porta de entrada e
// os Ajustes. Emoji muda de cara em cada aparelho (e some em alguns); o
// pictograma é o mesmo em toda tela, no papel e na prancha.
//
// Sempre a CHAVE de um desenho (PICTOGRAMAS, ICONES_DOS_JOGOS ou
// ICONES_DO_MENU). Livro sem desenho próprio cai no LIVRO; o teste
// (iconesDoMenu.test.ts) confere que toda chave daqui existe.

import { iconePicto, type JeitoDoIcone } from '../caa/iconePicto';

/** Os lugares do app que não são pasta nem livro. */
export const ICONE = {
  historinhas: 'arco-iris',
  jogos: 'brincar',
  calculadora: 'calculadora',
  pinturas: 'pinturas',
  anotacoes: 'caderno',
  todasAsAnotacoes: 'anotacoes',
  escrevendo: 'lapis',
  ensinar: 'professora',
  trocarPerfil: 'familia',
  alfinete: 'alfinete',
  aparencia: 'cores',
  ajustes: 'ajustes',
  adultos: 'cadeado',
  lerOMundo: 'mundo',
  prancha: 'prancha',
  criarPerfil: 'mais',
  guia: 'livro',
  folhas: 'impressora',
  lido: 'estrela',
  continuar: 'continuar',
  novo: 'brilho',
} as const;

/** As pastas da estante (os ids de src/conteudo/pastas.ts). */
export const ICONE_DA_PASTA: Record<string, string> = {
  historias: 'livro',
  'primeiras-aventuras': 'pato', // o Patinho; formiga ainda não tem desenho
  'bosques-castelos': 'arvore', // o bosque; castelo ainda não tem desenho
  classicos: 'flor', // a rosa do Pequeno Príncipe
  'para-pensar': 'pergunta',
  alfabetos: 'letras',
  numeros: 'numeros',
};

/**
 * A capa de cada livro, até existir arte de capa. O desenho é o de um bicho ou
 * de uma coisa da história que JÁ está na prancha. Os que não acharam o seu
 * (raposa, rato, formiga, galo, abelha, ganso, porco, urso, pássaro, castelo,
 * templo…) usam o LIVRO por enquanto: a lista do que falta desenhar está no
 * pacote do ChatGPT (rodada-3).
 */
export const ICONE_DO_LIVRO: Record<string, string> = {
  // Primeiras Aventuras
  'o-corvo-e-o-jarro': 'agua', // a água no fundo do jarro
  'a-raposa-e-a-cegonha': 'comer',
  'o-cachorro-e-o-reflexo': 'cachorro',
  'o-carvalho-e-os-juncos': 'arvore',
  'a-panela-de-mingau': 'comida',
  'os-duendes-e-o-sapateiro': 'lua',
  'a-roupa-nova-do-imperador': 'vestir',
  'o-patinho-e-seu-lugar': 'pato',
  // Entre Bosques e Castelos
  'os-musicos-de-bremen': 'cavalo',
  'o-rouxinol-e-o-imperador': 'musica',
  'a-princesa-e-a-ervilha': 'cama',
  'os-tres-porquinhos': 'casa',
  'cachinhos-e-os-tres-ursos': 'cadeira',
  'joao-e-o-pe-de-feijao': 'nuvem',
  // Clássicos
  'o-pequeno-principe': 'estrela',
  'lebre-e-tartaruga': 'coelho',
  'o-leao-e-o-ratinho': 'leao',
  'a-raposa-e-as-uvas': 'uva',
  'o-vento-e-o-sol': 'sol',
  // Para pensar
  'o-que-depende-de-mim': 'chuva',
  'o-sonho-do-menino-rene': 'dormir',
  // Alfabetos e Números
  alfabeto: 'letras',
  'alfabeto-grego': 'alfabeto-grego',
  numeros: 'numeros',
};

export const iconeDaPasta = (id: string): string => ICONE_DA_PASTA[id] ?? 'livro';
export const iconeDoLivro = (id: string): string => ICONE_DO_LIVRO[id] ?? 'livro';

/** O ícone de um texto próprio, pelo tipo. */
export const iconeDoTexto = (tipo: string): string => (tipo === 'md' ? 'livro' : tipo === 'txt' ? 'anotacoes' : 'caderno');

/** O desenho pronto para pôr num botão ou num título. */
export function icone(chave: string, jeito: JeitoDoIcone = 'pasta', classe = ''): HTMLSpanElement {
  return iconePicto(chave, jeito, classe);
}

/**
 * Texto com o desenho na frente, no lugar de "🎮 Jogos": devolve os filhos
 * para pôr num botão ou num título. O desenho é aria-hidden; o nome é o texto.
 */
export function comIcone<T extends HTMLElement>(alvo: T, chave: string, texto: string, jeito: JeitoDoIcone = 'pasta'): T {
  alvo.textContent = '';
  alvo.classList.add('com-icone');
  const nome = document.createElement('span');
  nome.className = 'texto-do-icone';
  nome.textContent = texto;
  alvo.append(iconePicto(chave, jeito, 'icone-do-texto'), nome);
  return alvo;
}
