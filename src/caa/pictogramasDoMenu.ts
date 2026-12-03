// OS DESENHOS DO MENU (2026-12-03, pedido do Bruno: «os ícones dos menus ainda
// são emoticons do sistema; é primordial que sejam pictogramas»).
//
// Mesmo traço da prancha (caixa 100 × 100, traço da cor do texto, cheios em
// currentColor). Ficam FORA de PICTOGRAMAS, como os jogos: não são palavra de
// prancha, não aparecem no editor nem nas cartas. São provisórios, feitos à
// mão no código; o refino vem do ChatGPT (pacote rodada-3), pela mesma chave.

const grosso = (d: string, n = 10) => `<path d="${d}" stroke-width="${n}"/>`;

// a engrenagem dos Ajustes: 8 dentes em volta de um furo
const engrenagem = (() => {
  const pontos: string[] = [];
  for (let i = 0; i < 8; i++) {
    const meio = (i * 45 * Math.PI) / 180;
    const abre = (11 * Math.PI) / 180; // meia largura do dente
    const fora = 42;
    const dentro = 31;
    const p = (r: number, a: number) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
    pontos.push(p(dentro, meio - abre * 2), p(fora, meio - abre), p(fora, meio + abre), p(dentro, meio + abre * 2));
  }
  return `<path d="M${pontos.join(' L')} Z"/><circle cx="50" cy="50" r="12"/>`;
})();

export const DESENHOS_DO_MENU: Record<string, string> = {
  // a calculadora (🧮)
  calculadora:
    '<rect x="22" y="8" width="56" height="84" rx="8"/><rect x="32" y="18" width="36" height="18" rx="2"/>' +
    [52, 66, 80]
      .flatMap((y) => [36, 50, 64].map((x) => `<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor" stroke="none"/>`))
      .join(''),
  // a pasta Alfabetos (🔤): A B C
  letras:
    '<g stroke-width="7"><path d="M6 78 L20 24 L34 78 M11 60 H29"/>' +
    '<path d="M42 24 V78 M42 24 H52 Q64 24 64 37 Q64 50 52 50 H42 M52 50 Q68 50 68 64 Q68 78 52 78 H42"/>' +
    '<path d="M95 32 Q91 24 85 24 Q74 24 74 51 Q74 78 85 78 Q91 78 95 70"/></g>',
  // a pasta Números (🔢): 1 2 3
  numeros:
    '<g stroke-width="7"><path d="M10 34 L22 24 V78 M10 78 H34"/>' +
    '<path d="M40 34 Q42 24 52 24 Q64 24 64 37 Q64 48 40 78 H66"/>' +
    '<path d="M72 30 Q76 24 83 24 Q95 24 95 37 Q95 50 82 50 Q95 50 95 64 Q95 78 83 78 Q75 78 71 72"/></g>',
  // o Alfabeto Grego (Ωα)
  'alfabeto-grego':
    '<g stroke-width="7"><path d="M8 78 H24 Q10 66 10 50 Q10 24 31 24 Q52 24 52 50 Q52 66 38 78 H54"/>' +
    '<path d="M95 46 Q87 78 75 78 Q62 78 62 63 Q62 48 75 48 Q87 48 93 78"/></g>',
  // ⚙️ Ajustes
  ajustes: engrenagem,
  // 🌎 Ler o Mundo
  mundo:
    '<circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="17" ry="40"/>' +
    '<path d="M10 50 H90 M16 30 Q50 38 84 30 M16 70 Q50 62 84 70"/>',
  // 💬 a prancha de comunicação: um balão de fala com as casas dentro
  prancha:
    '<path d="M14 10 H86 Q92 10 92 16 V64 Q92 70 86 70 H42 L22 90 V70 H14 Q8 70 8 64 V16 Q8 10 14 10 Z"/>' +
    '<rect x="20" y="21" width="26" height="16" rx="3"/><rect x="54" y="21" width="26" height="16" rx="3"/>' +
    '<rect x="20" y="44" width="26" height="16" rx="3"/><rect x="54" y="44" width="26" height="16" rx="3" fill="currentColor"/>',
  // 📌 deixar o menu sempre aberto
  alfinete:
    '<path d="M34 10 H66 M40 10 V40 L26 56 H74 L60 40 V10"/>' + grosso('M50 56 V92', 7),
  // 🖼️ Minhas pinturas: um quadro na moldura
  pinturas:
    '<rect x="8" y="14" width="84" height="72" rx="4"/><rect x="19" y="25" width="62" height="50"/>' +
    '<path d="M19 75 L39 51 L53 65 L62 56 L81 75"/><circle cx="64" cy="39" r="6"/>',
  // 🌈 o Historinhas
  'arco-iris':
    '<path d="M8 76 A42 42 0 0 1 92 76 M22 76 A28 28 0 0 1 78 76 M36 76 A14 14 0 0 1 64 76"/>' +
    '<path d="M4 84 H30 M70 84 H96"/>',
  // 🔒 Área dos adultos
  cadeado:
    '<rect x="18" y="44" width="64" height="46" rx="7"/><path d="M31 44 V30 Q31 11 50 11 Q69 11 69 30 V44"/>' +
    '<circle cx="50" cy="63" r="6" fill="currentColor"/>' + grosso('M50 66 V77', 7),
  // 🗂️ todas as anotações: as folhas empilhadas
  anotacoes:
    '<path d="M20 22 V90 H72"/><rect x="30" y="8" width="56" height="70" rx="4"/>' +
    '<path d="M40 26 H76 M40 40 H76 M40 54 H66"/>',
  // 🖨️ Fazer uma folha
  impressora:
    '<rect x="26" y="8" width="48" height="26" rx="2"/>' +
    '<path d="M26 70 H14 Q8 70 8 64 V40 Q8 34 14 34 H86 Q92 34 92 40 V64 Q92 70 86 70 H74"/>' +
    '<rect x="26" y="56" width="48" height="36" rx="2"/>' +
    '<path d="M34 68 H66 M34 80 H58"/><circle cx="78" cy="46" r="4" fill="currentColor" stroke="none"/>',
  // ✨ Novo: o brilho de quatro pontas
  brilho:
    '<path d="M50 6 Q54 46 94 50 Q54 54 50 94 Q46 54 6 50 Q46 46 50 6 Z" fill="currentColor"/>',
  // ▶ Continuar
  continuar: '<path d="M28 14 L84 50 L28 86 Z" fill="currentColor"/>',
};
