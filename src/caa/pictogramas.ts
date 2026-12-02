// PICTOGRAMAS DA PRANCHA DE CAA — desenhos NOSSOS, geométricos e provisórios.
//
// Cada um vive numa caixa de 100 × 100, em traço (o desenho recebe
// fill="none" e stroke da cor do texto de quem o usa). Partes cheias usam
// fill="currentColor", para seguirem a mesma cor do traço na tela e no papel.
//
// A arte é para trocar depois (decisão 4 de docs/LER_O_MUNDO.md): o motor só
// conhece a CHAVE. Trocar o desenho de "quero" não mexe em nenhuma prancha
// guardada. Chave publicada não se renomeia — prancha de alguém aponta para ela.

const busto = (cx: number) =>
  `<circle cx="${cx}" cy="30" r="16"/><path d="M${cx - 32} 90 Q${cx - 32} 56 ${cx} 56 Q${cx + 32} 56 ${cx + 32} 90 Z"/>`;
const olhos = '<circle cx="36" cy="40" r="4" fill="currentColor"/><circle cx="64" cy="40" r="4" fill="currentColor"/>';
const rosto = (boca: string, extra = '', comOlhos = true) =>
  `<circle cx="50" cy="50" r="40"/>${comOlhos ? olhos : ''}<path d="${boca}"/>${extra}`;
const grosso = (d: string, n = 10) => `<path d="${d}" stroke-width="${n}"/>`;
const octogono = (r: number) =>
  `M${Array.from({ length: 8 }, (_, i) => {
    const a = ((22.5 + i * 45) * Math.PI) / 180;
    return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(' L')} Z`;
const maoAberta = (giro: number) =>
  `<g transform="rotate(${giro} 50 60)">` +
  '<rect x="30" y="18" width="10" height="40" rx="5"/><rect x="41" y="12" width="10" height="44" rx="5"/>' +
  '<rect x="52" y="14" width="10" height="42" rx="5"/><rect x="63" y="22" width="10" height="36" rx="5"/>' +
  '<path d="M30 50 V74 Q30 92 50 92 Q73 92 73 74 V50 Z"/><path d="M30 70 L16 56 Q12 50 18 47 L30 56" />' +
  '</g>';
const alfinete = '<path d="M50 92 C30 64 22 50 22 38 A28 28 0 0 1 78 38 C78 50 70 64 50 92 Z"/>';

const FRUTA = '<path d="M50 32 C28 20 12 40 18 62 C24 84 40 92 50 86 C60 92 76 84 82 62 C88 40 72 20 50 32 Z"/>' + '<path d="M50 30 Q56 10 74 12 Q70 28 50 30 Z" fill="currentColor"/>';
const QUARTO = grosso('M10 30 V86 M90 58 V86', 7) + '<path d="M10 62 H90 V76 H10 Z"/><path d="M14 62 Q14 44 32 44 H44 V62"/>';
const SOL = '<circle cx="50" cy="50" r="18"/>' + grosso('M50 6 V20 M50 80 V94 M6 50 H20 M80 50 H94 M19 19 L29 29 M71 71 L81 81 M81 19 L71 29 M29 71 L19 81', 6);
const CARRO =
    '<path d="M8 66 V52 Q8 46 14 44 L26 42 L36 26 Q38 22 44 22 H66 Q72 22 75 27 L84 42 Q92 44 92 52 V66 Z"/>' +
    '<path d="M32 42 L41 30 H54 V42 Z"/><path d="M60 42 V30 H70 L77 42 Z"/>' +
    '<circle cx="28" cy="68" r="10"/><circle cx="72" cy="68" r="10"/>' +
    '<circle cx="28" cy="68" r="3" fill="currentColor"/><circle cx="72" cy="68" r="3" fill="currentColor"/>' +
    grosso('M86 52 H92 M8 54 H12', 4);
const DENTE = 'M28 26 Q28 10 42 12 Q50 16 58 12 Q72 10 72 26 Q72 42 66 56 Q62 66 58 56 L54 44 Q50 40 46 44 L42 56 Q38 66 34 56 Q28 42 28 26 Z';
const NUVEM = 'M24 56 Q8 56 8 42 Q8 28 24 28 Q28 10 48 12 Q62 4 72 18 Q92 18 92 38 Q92 56 74 56 Z';
const ARVORE =
  '<path d="M30 62 Q10 60 12 42 Q12 26 28 24 Q32 6 50 8 Q68 6 72 24 Q88 26 88 42 Q90 60 70 62 Z"/>' +
  '<path d="M42 62 V94 H58 V62"/>';
const CHAPEU_DE_COZINHA =
  '<path d="M30 34 Q16 34 18 20 Q20 6 36 10 Q42 0 52 4 Q62 0 68 10 Q84 6 84 20 Q84 34 70 34 Z"/><rect x="30" y="34" width="40" height="10"/>';
/** Estrela de `pontas` pontas (raio de fora `r1`, de dentro `r2`), com a ponta para cima. */
function estrela(pontas: number, r1: number, r2: number, cy = 50, cx = 50): string {
  return `M${Array.from({ length: pontas * 2 }, (_, i) => {
    const r = i % 2 ? r2 : r1;
    const a = -Math.PI / 2 + (i * Math.PI) / pontas;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' L')} Z`;
}
/** A mancha de tinta das CORES: contorno no traço de sempre, miolo na cor. */
const tinta = (cor: string) =>
  `<path d="M50 8 Q62 22 76 12 Q80 32 94 40 Q80 52 90 70 Q70 66 62 88 Q50 76 36 90 Q30 68 10 68 Q22 52 6 40 Q22 32 22 12 Q38 22 50 8 Z" fill="${cor}"/>`;
// O SAPATO da analogia da inclusão (igualdade, diversidade, equidade…)
const sapato = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M4 36 V12 Q4 4 12 4 H24 Q30 18 50 22 Q70 26 72 36 Z"/><path d="M4 36 H72"/></g>`;
// Bolinhas do círculo da inclusão (o desenho que a ONU e as escolas usam).
const bolinha = (x: number, y: number, cheia: boolean, r = 4.5) =>
  cheia
    ? `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`
    : `<circle cx="${x}" cy="${y}" r="${r + 1}" stroke-width="2.5"/>`;
/** O miolo encolhido para o círculo menor (centro 42,42, raio 36). */
const MIOLO_MENOR = (): string =>
  MIOLO.map(([x, y]) => bolinha(+(42 + (x - 50) * 0.86).toFixed(1), +(42 + (y - 50) * 0.86).toFixed(1), true, 4)).join('');
/** As bolinhas de dentro do círculo (centro 50,50). */
const MIOLO: Array<[number, number]> = [
  [38, 26], [56, 24], [28, 42], [46, 40], [64, 38], [74, 54], [32, 58], [50, 56], [66, 70], [42, 72], [58, 84], [28, 72],
];
const roda = '<circle cx="50" cy="50" r="40"/>';
const pessoinha = (x: number, alto: number, base = 92) =>
  `<circle cx="${x}" cy="${base - alto}" r="7"/><path d="M${x - 9} ${base} V${base - alto + 20} Q${x - 9} ${base - alto + 10} ${x} ${base - alto + 10} Q${x + 9} ${base - alto + 10} ${x + 9} ${base - alto + 20} V${base}"/>`;

export const PICTOGRAMAS: Record<string, string> = {
  // ---- essenciais (o piloto do Fable, 16/11/2026) ----
  eu: busto(42) + grosso('M98 74 H72 M82 64 L72 74 L82 84', 6),
  voce: busto(66) + grosso('M2 60 H28 M18 50 L28 60 L18 70', 6),
  sim: grosso('M16 54 L40 78 L86 22', 12),
  nao: grosso('M22 22 L78 78 M78 22 L22 78', 12),
  quero: '<circle cx="50" cy="30" r="15"/>' + grosso('M12 58 Q50 104 88 58', 8) + grosso('M50 50 V66 M43 60 L50 67 L57 60', 4),
  gosto: '<path d="M50 86 C8 56 12 18 35 18 C46 18 50 28 50 34 C50 28 54 18 65 18 C88 18 92 56 50 86 Z"/>',
  mais: grosso('M50 16 V84 M16 50 H84', 13),
  acabou:
    grosso('M24 10 V92', 6) +
    '<path d="M24 14 H82 V54 H24 Z"/><path d="M24 14 H53 V34 H24 Z M53 34 H82 V54 H53 Z" fill="currentColor"/>',
  ajuda:
    '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="17"/>' +
    '<path d="M22 22 L38 38 M78 22 L62 38 M22 78 L38 62 M78 78 L62 62"/>',
  espera: '<circle cx="50" cy="50" r="40"/>' + grosso('M50 50 V24 M50 50 L68 62', 6),
  parar: `<path d="${octogono(43)}"/>` + grosso('M28 50 H72', 10),
  ir: grosso('M12 50 H86 M62 26 L86 50 L62 74', 11),
  banheiro: '<path d="M20 12 H44 V54 H20 Z"/><path d="M44 46 H88 Q88 76 60 78 H44 Z"/><path d="M50 78 V92 H74 V77"/>',
  agua: '<path d="M26 14 H74 L66 90 H34 Z"/><path d="M29 42 H71"/>',
  comer:
    '<circle cx="60" cy="54" r="30"/><circle cx="60" cy="54" r="17"/>' +
    grosso('M16 14 V90 M8 14 V32 Q8 42 16 42 Q24 42 24 32 V14', 5),
  descansar: grosso('M8 34 V88 M8 68 H92 V88', 7) + '<path d="M40 68 V52 H78 Q92 52 92 68"/><circle cx="25" cy="55" r="10"/>',
  dor:
    '<g transform="rotate(-35 50 50)"><rect x="6" y="34" width="88" height="32" rx="16"/><rect x="36" y="34" width="28" height="32"/>' +
    '<circle cx="20" cy="50" r="2.5" fill="currentColor"/><circle cx="80" cy="50" r="2.5" fill="currentColor"/></g>',
  bem: rosto('M30 58 Q50 80 70 58'),
  mal: rosto('M30 72 Q50 54 70 72'),
  // "?" desenhado em traço (o piloto usava o glifo da letra; aqui não há fonte)
  pergunta: grosso('M32 34 Q32 14 50 14 Q68 14 68 32 Q68 44 50 50 V64', 11) + '<circle cx="50" cy="84" r="7" fill="currentColor"/>',

  // ---- núcleo ampliado (2026-11-16) ----
  estou: busto(40) + grosso('M74 44 H96 M74 60 H96', 6),
  onde: alfinete + grosso('M40 34 Q40 24 50 24 Q60 24 60 33 Q60 40 50 43 V50', 6) + '<circle cx="50" cy="60" r="4" fill="currentColor"/>',
  // mão ABERTA, quatro dedos quase da mesma altura e o polegar ao lado.
  // Nunca um dedo sobrando acima dos outros: lido como gesto obsceno.
  oi: maoAberta(0) + grosso('M8 30 Q2 44 8 58 M16 34 Q12 44 16 54', 4),
  tchau: maoAberta(-14) + grosso('M92 30 Q98 44 92 58 M84 34 Q88 44 84 54', 4),
  obrigado: '<path d="M50 88 C14 62 16 26 38 26 C46 26 50 34 50 38 C50 34 54 26 62 26 C84 26 86 62 50 88 Z"/>' +
    grosso('M50 4 V16 M28 8 L34 18 M72 8 L66 18', 4),
  'por-favor': '<path d="M20 90 L34 36 Q40 24 50 34 L50 90 Z"/><path d="M80 90 L66 36 Q60 24 50 34"/>' + grosso('M50 8 V18 M36 12 L41 20 M64 12 L59 20', 4),

  // ---- pastas (a casa que abre outra prancha) ----
  sinto: rosto('M32 64 H68') + '<path d="M70 16 C60 8 52 16 60 24 L70 32 L80 24 C88 16 80 8 70 16 Z" fill="currentColor"/>',
  lugares: alfinete + '<circle cx="50" cy="38" r="11"/>',
  comida: '<path d="M50 30 C26 18 12 40 18 62 C24 84 40 92 50 84 C60 92 76 84 82 62 C88 40 74 18 50 30 Z"/>' + grosso('M50 30 Q50 16 60 8', 5),
  escola: '<path d="M12 90 V44 L50 20 L88 44 V90 Z"/><path d="M40 90 V64 H60 V90"/>' + grosso('M50 20 V4', 4) + '<path d="M50 4 H68 V14 H50" fill="currentColor"/>',

  // ---- sentimentos ----
  feliz: rosto('M28 56 Q50 84 72 56 Z'),
  triste: rosto('M30 72 Q50 54 70 72') + '<path d="M66 50 Q62 58 66 62 Q70 58 66 50 Z" fill="currentColor"/>',
  bravo: rosto('M32 70 Q50 60 68 70', grosso('M26 28 L44 36 M74 28 L56 36', 6)),
  cansado: rosto('M38 66 Q50 72 62 66', grosso('M28 42 Q36 48 44 42 M56 42 Q64 48 72 42', 5), false),
  medo: rosto('', '<circle cx="36" cy="40" r="8"/><circle cx="64" cy="40" r="8"/><circle cx="36" cy="40" r="3" fill="currentColor"/><circle cx="64" cy="40" r="3" fill="currentColor"/><ellipse cx="50" cy="68" rx="9" ry="12"/>', false),
  nervoso: rosto('M28 66 L36 60 L44 68 L52 60 L60 68 L68 60 L72 64'),
  calor: SOL,
  frio: grosso('M50 8 V92 M14 29 L86 71 M86 29 L14 71', 6) + grosso('M40 14 L50 24 L60 14 M40 86 L50 76 L60 86', 4),

  // ---- lugares ----
  casa: '<path d="M14 48 L50 16 L86 48"/><path d="M24 40 V88 H76 V40"/><path d="M42 88 V62 H58 V88"/>',
  sala: '<path d="M10 14 H90 V58 H10 Z"/>' + grosso('M22 30 H60 M22 44 H48', 5) + grosso('M30 58 L20 90 M70 58 L80 90', 5),
  patio: '<circle cx="50" cy="34" r="24"/>' + grosso('M50 58 V90 M24 90 H76', 7),
  refeitorio: '<path d="M8 50 H92"/>' + grosso('M20 50 V88 M80 50 V88', 6) + '<path d="M30 50 Q30 26 50 26 Q70 26 70 50"/>' + grosso('M50 26 V18', 5),
  onibus:
    '<rect x="6" y="20" width="88" height="56" rx="10"/><path d="M6 46 H94"/>' +
    '<path d="M16 28 H34 V46 H16 Z M40 28 H58 V46 H40 Z M64 28 H84 V46 H64 Z"/>' +
    '<circle cx="26" cy="80" r="9" fill="currentColor"/><circle cx="74" cy="80" r="9" fill="currentColor"/>',
  rua: '<path d="M30 8 L8 92 M70 8 L92 92"/>' + grosso('M50 12 V24 M50 38 V52 M50 66 V82', 6),
  medico: '<rect x="10" y="10" width="80" height="80" rx="14"/>' + grosso('M50 26 V74 M26 50 H74', 13),
  quarto: QUARTO,

  // ---- comida ----
  suco: '<path d="M28 30 H72 L66 90 H34 Z"/>' + grosso('M56 30 L64 6 H76', 5) + '<path d="M31 48 H69"/>',
  lanche: '<path d="M12 40 Q12 18 50 18 Q88 18 88 40 Z"/><path d="M10 52 H90"/><path d="M12 64 H88 Q88 84 50 84 Q12 84 12 64 Z"/>',
  fruta: FRUTA,
  pao: '<path d="M10 70 Q10 30 50 30 Q90 30 90 70 Z"/>' + grosso('M32 40 L40 56 M50 36 L56 54 M66 40 L70 56', 4),
  leite: '<path d="M32 30 L40 12 H60 L68 30 V90 H32 Z"/><path d="M32 30 H68"/>' + grosso('M42 52 H58 M42 64 H58', 4),
  doce: '<path d="M20 44 H80 L70 90 H30 Z"/><path d="M14 44 Q14 22 50 22 Q86 22 86 44 Z"/><circle cx="50" cy="14" r="6" fill="currentColor"/>',

  // ---- escola ----
  professora: busto(50) + '<path d="M70 4 H96 V24 H70 Z"/>',
  colega: '<circle cx="30" cy="30" r="13"/><circle cx="70" cy="30" r="13"/><path d="M4 90 Q4 52 30 52 Q56 52 56 90 Z"/><path d="M44 90 Q44 52 70 52 Q96 52 96 90"/>',
  lapis: '<g transform="rotate(-40 50 50)"><path d="M10 40 H74 L92 50 L74 60 H10 Z"/><path d="M74 40 V60"/><path d="M84 46 L92 50 L84 54 Z" fill="currentColor"/></g>',
  caderno: '<rect x="20" y="8" width="64" height="84" rx="6"/>' + grosso('M20 22 H12 M20 38 H12 M20 54 H12 M20 70 H12', 5) + grosso('M34 30 H72 M34 46 H72 M34 62 H64', 3),
  livro: '<path d="M50 24 Q30 12 8 18 V84 Q30 78 50 90 Q70 78 92 84 V18 Q70 12 50 24 Z"/><path d="M50 24 V90"/>',
  recreio: '<circle cx="50" cy="50" r="38"/><path d="M14 40 Q50 56 86 40 M14 60 Q50 44 86 60"/>',
  computador: '<rect x="10" y="12" width="80" height="54" rx="6"/>' + grosso('M50 66 V80 M28 86 H72', 6),
  musica: grosso('M38 76 V16 L80 8 V66', 6) + '<ellipse cx="28" cy="78" rx="12" ry="9" fill="currentColor"/><ellipse cx="70" cy="68" rx="12" ry="9" fill="currentColor"/>',

  // --- rotina e higiene (2026-11-18): agenda visual e "passo a passo" ---
  acordar:
    '<path d="M8 74 H92"/><path d="M26 74 A24 24 0 0 1 74 74"/>' +
    grosso('M50 40 V26 M26 50 L16 40 M74 50 L84 40 M18 66 H6 M82 66 H94', 5),
  dormir:
    '<path d="M46 14 A36 36 0 1 0 86 64 A28 28 0 1 1 46 14 Z"/>' + grosso('M64 14 H80 L64 30 H80', 4),
  banho:
    grosso('M16 92 V14 H52 V24', 6) +
    '<path d="M38 24 H66 L74 38 H30 Z"/>' +
    grosso('M36 50 L33 60 M52 50 V60 M68 50 L71 60 M42 70 L39 80 M60 70 L63 80', 4),
  'escovar-dentes':
    `<path d="${DENTE}"/>` +
    grosso('M10 84 H58', 8) +
    '<rect x="58" y="76" width="32" height="14" rx="4"/>' +
    grosso('M64 76 V68 M71 76 V68 M78 76 V68 M85 76 V68', 3),
  vestir:
    '<path d="M32 14 L12 28 L22 44 L32 38 V88 H68 V38 L78 44 L88 28 L68 14 Q62 26 50 26 Q38 26 32 14 Z"/>',
  cafe:
    '<path d="M18 42 H70 V62 Q70 84 44 84 Q18 84 18 62 Z"/>' +
    '<path d="M70 50 Q88 50 88 61 Q88 72 70 70"/>' +
    grosso('M10 92 H80', 5) +
    '<path d="M34 32 Q28 24 34 16 Q40 8 34 2 M52 32 Q46 24 52 16 Q58 8 52 2"/>',
  mochila:
    '<path d="M22 30 Q22 18 50 18 Q78 18 78 30 V88 H22 Z"/>' +
    '<path d="M40 18 Q40 6 50 6 Q60 6 60 18"/>' +
    '<path d="M32 54 H68 V80 H32 Z"/><path d="M32 54 Q50 46 68 54"/>',
  torneira:
    grosso('M6 30 H46 Q62 30 62 46 V54', 10) +
    grosso('M30 30 V16 M18 16 H42', 6) +
    grosso('M58 66 V76 M66 66 V76 M58 86 V94 M66 86 V94', 4),
  'fechar-torneira':
    grosso('M6 46 H46 Q62 46 62 62 V70', 10) +
    grosso('M30 46 V32 M18 32 H42', 6) +
    '<path d="M16 22 A16 16 0 0 1 46 18"/>' +
    '<path d="M46 18 L46 6 M46 18 L34 18" stroke-width="5"/>',
  sabonete:
    '<rect x="10" y="52" width="62" height="34" rx="15"/>' +
    '<circle cx="72" cy="34" r="11"/><circle cx="86" cy="14" r="7"/><circle cx="54" cy="24" r="7"/>',
  esfregar:
    '<g transform="translate(14 12) scale(0.72)">' + maoAberta(0) + '</g>' +
    '<circle cx="12" cy="30" r="7"/><circle cx="88" cy="26" r="8"/><circle cx="84" cy="54" r="6"/><circle cx="14" cy="60" r="5"/>' +
    grosso('M6 84 Q16 76 26 84 M74 84 Q84 76 94 84', 4),
  enxaguar:
    grosso('M4 10 H34 Q46 10 46 22', 8) +
    grosso('M42 32 V44 M50 32 V44', 4) +
    '<g transform="translate(20 34) scale(0.62)">' + maoAberta(0) + '</g>',
  toalha:
    grosso('M8 14 H92', 7) +
    '<path d="M24 14 V88 H76 V14"/>' +
    grosso('M24 70 H76 M24 78 H76', 3) +
    '<path d="M24 30 H76"/>',
  pasta:
    '<path d="M8 22 H54 L64 30 V38 L54 46 H8 Z"/><rect x="64" y="28" width="10" height="12" rx="2"/>' +
    '<path d="M8 22 V46" stroke-width="7"/>' +
    grosso('M10 86 H56', 8) +
    '<rect x="56" y="78" width="34" height="14" rx="4"/>' +
    '<path d="M60 78 Q60 66 70 68 Q78 60 86 70 Q90 74 88 78" fill="currentColor"/>',
  carro: CARRO,
  pia:
    '<path d="M8 44 H92 Q92 84 50 84 Q8 84 8 44 Z"/>' +
    '<circle cx="50" cy="68" r="4" fill="currentColor"/>' +
    grosso('M50 44 V20 Q50 12 60 12 H70', 6) +
    grosso('M50 96 V84', 6),

  // --- os TEMAS de sempre (2026-12-02): os mesmos assuntos nos jogos e na
  // prancha (src/conteudo/assuntos.ts). Quem vê SINTO na prancha vê o mesmo
  // desenho em Sentimentos nos jogos. Uma palavra, um desenho: SOL é o mesmo
  // sol de CALOR, MAÇÃ a mesma fruta de FRUTA, CAMA a mesma cama de QUARTO.
  temas:
    '<rect x="10" y="10" width="36" height="36" rx="8"/><rect x="54" y="10" width="36" height="36" rx="8"/>' +
    '<rect x="10" y="54" width="36" height="36" rx="8"/><rect x="54" y="54" width="36" height="36" rx="8"/>' +
    '<circle cx="28" cy="28" r="7" fill="currentColor"/><path d="M72 18 L82 36 H62 Z" fill="currentColor"/>' +
    '<rect x="21" y="65" width="14" height="14" fill="currentColor"/><path d="M72 64 L74 70 H80 L75 74 L77 80 L72 76 L67 80 L69 74 L64 70 H70 Z" fill="currentColor"/>',

  // bichos
  gato:
    '<path d="M22 42 L20 12 L40 28 Q50 24 60 28 L80 12 L78 42 Q86 56 78 72 Q68 88 50 88 Q32 88 22 72 Q14 56 22 42 Z"/>' +
    '<circle cx="38" cy="50" r="4.5" fill="currentColor"/><circle cx="62" cy="50" r="4.5" fill="currentColor"/>' +
    '<path d="M45 62 H55 L50 68 Z" fill="currentColor"/>' +
    grosso('M4 60 L32 64 M6 74 L32 70 M96 60 L68 64 M94 74 L68 70 M50 68 V74', 3),
  cachorro:
    '<ellipse cx="50" cy="52" rx="26" ry="32"/>' +
    '<path d="M28 30 Q10 30 8 54 Q8 74 22 72 Q26 56 28 44 Z" fill="currentColor"/>' +
    '<path d="M72 30 Q90 30 92 54 Q92 74 78 72 Q74 56 72 44 Z" fill="currentColor"/>' +
    '<circle cx="40" cy="46" r="4.5" fill="currentColor"/><circle cx="60" cy="46" r="4.5" fill="currentColor"/>' +
    '<ellipse cx="50" cy="62" rx="7" ry="5" fill="currentColor"/>' + grosso('M50 66 V74 M42 76 Q50 80 58 76', 4),
  pato:
    '<circle cx="36" cy="28" r="15"/><path d="M22 24 L4 29 L22 35 Z" fill="currentColor"/>' +
    '<circle cx="38" cy="25" r="3.5" fill="currentColor"/>' +
    '<path d="M30 43 Q20 52 20 64 Q20 86 54 86 Q86 86 94 56 Q78 64 62 60 Q48 56 46 42"/>' +
    '<path d="M44 68 Q60 56 78 66 Q62 78 44 68 Z"/>',
  vaca:
    '<rect x="28" y="20" width="44" height="38" rx="14"/>' +
    '<ellipse cx="50" cy="72" rx="24" ry="14"/>' +
    '<circle cx="41" cy="72" r="3.5" fill="currentColor"/><circle cx="59" cy="72" r="3.5" fill="currentColor"/>' +
    grosso('M32 22 Q20 16 20 4 M68 22 Q80 16 80 4', 6) +
    '<path d="M28 32 L8 28 L14 42 Z M72 32 L92 28 L86 42 Z"/>' +
    '<circle cx="40" cy="40" r="4" fill="currentColor"/><circle cx="60" cy="40" r="4" fill="currentColor"/>' +
    '<path d="M54 21 Q66 24 66 34 Q56 34 54 21 Z" fill="currentColor"/>',
  leao:
    `<path d="${estrela(16, 46, 34)}"/>` +
    '<circle cx="50" cy="52" r="24"/>' +
    '<circle cx="41" cy="46" r="3.5" fill="currentColor"/><circle cx="59" cy="46" r="3.5" fill="currentColor"/>' +
    '<path d="M44 56 H56 L50 62 Z" fill="currentColor"/>' + grosso('M50 62 V66 M42 68 Q50 72 58 68', 3),
  coelho:
    '<ellipse cx="38" cy="22" rx="8" ry="20"/><ellipse cx="62" cy="22" rx="8" ry="20"/>' +
    '<circle cx="50" cy="64" r="24"/>' +
    '<circle cx="41" cy="58" r="3.5" fill="currentColor"/><circle cx="59" cy="58" r="3.5" fill="currentColor"/>' +
    '<path d="M46 66 H54 L50 70 Z" fill="currentColor"/><path d="M45 74 H55 V82 H45 Z M50 74 V82"/>',
  peixe:
    '<path d="M12 50 Q40 16 72 50 Q40 84 12 50 Z"/><path d="M72 50 L94 30 V70 Z"/>' +
    '<circle cx="30" cy="46" r="4.5" fill="currentColor"/>' + grosso('M46 36 Q54 50 46 64', 4),
  cavalo:
    '<path d="M26 94 Q28 62 34 42 Q36 26 40 16 L44 4 L52 16 Q70 22 84 44 Q92 56 82 62 Q72 66 62 56 Q58 76 62 94"/>' +
    grosso('M36 40 Q20 46 18 66 M38 26 Q24 28 18 42', 6) +
    '<circle cx="56" cy="32" r="4.5" fill="currentColor"/><circle cx="80" cy="52" r="3" fill="currentColor"/>',

  // frutas
  banana: '<path d="M20 22 Q16 80 86 78 L90 68 Q44 66 34 20 Z"/>' + grosso('M27 22 L25 10', 6) + '<path d="M22 40 Q28 62 50 70"/>',
  maca: FRUTA,
  uva:
    [[32, 30], [50, 30], [68, 30], [41, 46], [59, 46], [32, 62], [50, 62], [68, 62], [41, 78], [59, 78], [50, 92]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y - 4}" r="8.5"/>`).join('') +
    grosso('M50 18 Q50 8 58 4', 5) + '<path d="M54 12 Q70 2 84 10 Q72 20 54 12 Z" fill="currentColor"/>',
  laranja:
    '<circle cx="50" cy="56" r="36"/>' + grosso('M50 20 V12', 5) +
    '<path d="M52 16 Q66 2 84 8 Q74 24 52 16 Z" fill="currentColor"/>' +
    '<circle cx="38" cy="48" r="2.5" fill="currentColor"/><circle cx="62" cy="44" r="2.5" fill="currentColor"/>' +
    '<circle cx="54" cy="66" r="2.5" fill="currentColor"/><circle cx="34" cy="70" r="2.5" fill="currentColor"/><circle cx="70" cy="68" r="2.5" fill="currentColor"/>',
  melancia:
    '<path d="M6 34 A44 44 0 0 0 94 34 Z"/><path d="M16 34 A34 34 0 0 0 84 34"/>' +
    [[34, 48], [50, 54], [66, 48], [42, 64], [58, 64]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="currentColor"/>`).join(''),
  morango:
    '<path d="M50 94 Q12 62 18 38 Q24 26 50 30 Q76 26 82 38 Q88 62 50 94 Z"/>' +
    '<path d="M26 32 L36 14 L46 26 L50 10 L54 26 L64 14 L74 32 Q50 22 26 32 Z" fill="currentColor"/>' +
    [[38, 48], [54, 46], [66, 56], [44, 62], [58, 70], [50, 80], [32, 60]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3.2" fill="currentColor"/>`).join(''),
  abacaxi:
    '<ellipse cx="50" cy="66" rx="24" ry="30"/>' +
    '<path d="M36 38 L26 8 L42 24 L50 2 L58 24 L74 8 L64 38" fill="currentColor"/>' +
    grosso('M32 54 L41 62 L50 54 L59 62 L68 54 M30 70 L40 78 L50 70 L60 78 L70 70 M36 86 L43 91 L50 86 L57 91 L64 86', 3),
  limao:
    '<path d="M12 50 Q12 24 50 22 Q88 24 88 50 Q88 76 50 78 Q12 76 12 50 Z"/>' + grosso('M12 50 H4 M88 50 H96', 6) +
    '<path d="M54 22 Q62 6 80 6 Q76 22 54 22 Z" fill="currentColor"/>' + grosso('M30 40 Q36 32 46 32', 4),

  // o corpo
  mao: maoAberta(0),
  olho:
    '<path d="M4 50 Q50 6 96 50 Q50 94 4 50 Z"/><circle cx="50" cy="50" r="18"/><circle cx="50" cy="50" r="8" fill="currentColor"/>',
  nariz:
    '<path d="M46 10 Q44 42 30 60 Q22 74 38 78 Q44 80 50 74 Q56 80 62 78 Q78 74 70 60 Q56 42 54 10"/>' +
    '<ellipse cx="40" cy="68" rx="4" ry="3" fill="currentColor"/><ellipse cx="60" cy="68" rx="4" ry="3" fill="currentColor"/>',
  boca:
    '<path d="M6 50 Q28 22 50 36 Q72 22 94 50 Q72 82 50 80 Q28 82 6 50 Z"/>' + grosso('M6 50 Q50 60 94 50', 5),
  orelha:
    '<path d="M36 14 Q76 4 78 40 Q80 60 62 70 Q54 76 54 84 Q52 96 38 94 Q28 92 30 82"/>' +
    '<path d="M44 30 Q62 26 62 44 Q62 54 52 58"/>',
  joelho:
    grosso('M30 6 V46 Q30 68 52 70 L84 94 M52 6 V42 Q52 50 60 54 L94 78', 6) + '<path d="M34 52 Q40 62 50 60"/>',
  cabeca:
    '<circle cx="50" cy="54" r="34"/>' +
    '<path d="M16 50 Q16 16 50 16 Q84 16 84 50 Q74 32 50 32 Q26 32 16 50 Z" fill="currentColor"/>' +
    '<circle cx="38" cy="54" r="4" fill="currentColor"/><circle cx="62" cy="54" r="4" fill="currentColor"/>' +
    '<path d="M38 70 Q50 80 62 70"/>',
  barriga:
    '<path d="M26 6 Q16 50 26 94 H74 Q84 50 74 6"/>' + '<circle cx="50" cy="60" r="4.5" fill="currentColor"/>' +
    '<path d="M32 40 Q50 52 68 40"/>',

  // a casa
  cama: QUARTO,
  mesa: grosso('M6 38 H94', 9) + grosso('M18 38 V92 M82 38 V92', 7) + '<path d="M18 52 H82"/>',
  cadeira: grosso('M30 6 V92 M30 56 H76 M74 56 V92', 8) + '<path d="M30 18 H44 V56 M30 34 H44"/>',
  porta:
    '<rect x="24" y="6" width="52" height="88" rx="3"/><rect x="34" y="16" width="32" height="26" rx="2"/>' +
    '<rect x="34" y="50" width="32" height="34" rx="2"/><circle cx="68" cy="50" r="4" fill="currentColor"/>',
  janela:
    '<rect x="12" y="12" width="76" height="76" rx="3"/>' + grosso('M50 12 V88 M12 50 H88', 6) +
    grosso('M4 92 H96', 6),
  sofa:
    '<path d="M18 48 V36 Q18 24 30 24 H70 Q82 24 82 36 V48"/>' +
    '<rect x="6" y="46" width="88" height="28" rx="10"/><path d="M50 50 V74"/>' + grosso('M16 74 V86 M84 74 V86', 7),
  telhado: '<path d="M4 54 L50 12 L96 54 Z" fill="currentColor"/><path d="M18 54 V92 H82 V54"/><path d="M42 92 V70 H58 V92"/>',
  cozinha:
    '<rect x="12" y="30" width="76" height="64" rx="6"/><path d="M12 46 H88"/>' +
    '<circle cx="28" cy="38" r="3" fill="currentColor"/><circle cx="42" cy="38" r="3" fill="currentColor"/>' +
    '<circle cx="58" cy="38" r="3" fill="currentColor"/><circle cx="72" cy="38" r="3" fill="currentColor"/>' +
    '<rect x="24" y="56" width="52" height="28" rx="4"/>' +
    '<path d="M36 22 Q30 14 36 6 M50 22 Q44 14 50 6 M64 22 Q58 14 64 6"/>',

  // transporte
  bicicleta:
    '<circle cx="22" cy="66" r="18"/><circle cx="78" cy="66" r="18"/>' +
    grosso('M22 66 L40 36 H66 L78 66 M40 36 L50 66 L66 36 M22 66 H50', 5) +
    grosso('M32 28 H48 M66 36 L62 24 H74', 6),
  aviao:
    '<path d="M50 4 Q58 4 58 18 V78 L70 90 H30 L42 78 V18 Q42 4 50 4 Z"/>' +
    '<path d="M42 38 L4 60 V70 L42 58 M58 38 L96 60 V70 L58 58"/>',
  barco:
    '<path d="M6 58 H94 L78 82 H22 Z"/>' + grosso('M50 58 V6', 5) + '<path d="M55 10 L86 50 H55 Z" fill="currentColor"/>' +
    grosso('M4 94 Q14 88 24 94 T44 94 T64 94 T84 94 T104 94', 4),
  trem:
    '<rect x="8" y="40" width="62" height="34" rx="3"/><rect x="44" y="16" width="26" height="24"/>' +
    '<path d="M50 22 H64 V34 H50 Z"/><rect x="14" y="22" width="12" height="18"/>' +
    '<path d="M70 50 H86 L92 74 H70"/>' +
    '<circle cx="22" cy="80" r="8" fill="currentColor"/><circle cx="46" cy="80" r="8" fill="currentColor"/><circle cx="76" cy="80" r="8" fill="currentColor"/>' +
    grosso('M4 94 H96', 5),
  moto:
    '<circle cx="20" cy="68" r="16"/><circle cx="80" cy="68" r="16"/>' +
    grosso('M20 68 L36 46 H64 L80 68', 6) + '<rect x="40" y="50" width="20" height="16" rx="3" fill="currentColor"/>' +
    grosso('M32 38 H54 M64 46 L70 28 H82', 7),
  caminhao:
    '<rect x="4" y="18" width="58" height="52" rx="3"/><path d="M62 34 H80 L94 52 V70 H62 Z"/>' +
    '<path d="M68 40 H78 L86 52 H68 Z"/>' +
    '<circle cx="20" cy="76" r="9" fill="currentColor"/><circle cx="44" cy="76" r="9" fill="currentColor"/><circle cx="80" cy="76" r="9" fill="currentColor"/>',

  // natureza
  sol: SOL,
  lua: '<path d="M58 8 A42 42 0 1 0 92 70 A32 32 0 1 1 58 8 Z"/>',
  chuva:
    `<path d="${NUVEM}"/>` +
    [[26, 64], [50, 64], [74, 64], [38, 80], [62, 80]]
      .map(([x, y]) => `<path d="M${x} ${y} Q${x - 6} ${y + 9} ${x} ${y + 11} Q${x + 6} ${y + 9} ${x} ${y} Z" fill="currentColor"/>`).join(''),
  arvore: ARVORE,
  flor:
    [0, 60, 120, 180, 240, 300]
      .map((a) => `<circle cx="${(50 + 18 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(34 + 18 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="10"/>`)
      .join('') +
    '<circle cx="50" cy="34" r="8" fill="currentColor"/>' + grosso('M50 54 V96', 6) +
    '<path d="M50 80 Q32 64 20 72 Q32 90 50 84 Z" fill="currentColor"/>',
  rio:
    '<path d="M26 4 Q6 34 34 52 Q62 70 44 96"/><path d="M64 4 Q44 34 72 52 Q100 70 82 96"/>' +
    grosso('M40 24 Q46 20 52 24 M50 50 Q56 46 62 50 M56 78 Q62 74 68 78', 4),
  nuvem: `<path d="${NUVEM}" transform="translate(0 10)"/>`,
  estrela: `<path d="${estrela(5, 46, 19, 52)}"/>`,

  // cores (a mancha de tinta é a ÚNICA parte com cor própria: o tema é a cor)
  cores:
    '<path d="M50 8 Q92 8 94 46 Q96 68 74 66 Q60 64 60 78 Q60 94 42 92 Q6 88 6 50 Q6 8 50 8 Z"/>' +
    '<circle cx="30" cy="38" r="7" fill="currentColor"/><circle cx="50" cy="24" r="7" fill="currentColor"/>' +
    '<circle cx="72" cy="34" r="7" fill="currentColor"/><circle cx="28" cy="62" r="7" fill="currentColor"/>',
  azul: tinta('#1f5fd6'),
  verde: tinta('#2e9e3e'),
  amarelo: tinta('#ffd21f'),
  vermelho: tinta('#e0262b'),
  branco: tinta('#ffffff'),
  preto: tinta('#111111'),
  rosa: tinta('#ff8fc0'),
  marrom: tinta('#8a5126'),

  // profissões
  bombeiro:
    '<path d="M14 62 Q14 22 50 20 Q86 22 86 62 Z"/>' + grosso('M4 64 H96', 9) +
    '<path d="M42 30 H58 V44 L50 52 L42 44 Z" fill="currentColor"/>' + grosso('M50 20 V12', 6),
  padeiro: CHAPEU_DE_COZINHA + '<path d="M18 92 Q18 62 50 62 Q82 62 82 92 Z"/>' + grosso('M36 70 L40 82 M50 68 L52 82 M64 70 L62 82', 4),
  motorista:
    '<circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="9" fill="currentColor"/>' +
    grosso('M50 59 V92 M41 48 L9 42 M59 48 L91 42', 7),
  dentista:
    `<path d="${DENTE}" transform="matrix(1.28 0 0 1.28 -14 4)"/>` +
    grosso('M84 8 V24 M76 16 H92', 4),
  carteiro:
    '<rect x="8" y="22" width="84" height="58" rx="4"/>' + '<path d="M8 26 L50 58 L92 26"/>',
  cozinheiro:
    CHAPEU_DE_COZINHA + '<circle cx="50" cy="66" r="22"/>' +
    '<circle cx="42" cy="62" r="3.5" fill="currentColor"/><circle cx="58" cy="62" r="3.5" fill="currentColor"/>' +
    '<path d="M42 74 Q50 80 58 74"/>',
  agricultor:
    '<path d="M6 66 Q50 84 94 66 Q82 60 72 58 Q72 26 50 26 Q28 26 28 58 Q18 60 6 66 Z"/>' +
    '<path d="M29 50 Q50 58 71 50 L72 58 Q50 66 28 58 Z" fill="currentColor"/>' +
    grosso('M50 26 V14 M44 18 Q50 6 58 10', 4),

  // brinquedos
  bola:
    '<circle cx="50" cy="50" r="42"/>' + `<path d="${estrela(5, 14, 14 * Math.cos(Math.PI / 5), 50, 50)}" fill="currentColor"/>` +
    grosso('M50 36 V8 M63 46 L90 37 M58 61 L75 85 M42 61 L25 85 M37 46 L10 37', 4),
  pipa:
    '<path d="M50 4 L84 38 L50 80 L16 38 Z"/>' + grosso('M50 4 V80 M16 38 H84', 3) +
    grosso('M50 80 Q38 88 48 94 Q58 98 50 100', 3) +
    '<path d="M38 86 L46 90 L38 94 Z M58 92 L52 96 L58 100 Z" fill="currentColor"/>',
  boneca:
    '<circle cx="50" cy="22" r="14"/><circle cx="33" cy="16" r="7" fill="currentColor"/><circle cx="67" cy="16" r="7" fill="currentColor"/>' +
    '<path d="M36 18 Q50 4 64 18" stroke-width="7"/>' +
    '<path d="M50 38 L24 82 H76 Z"/>' + grosso('M40 50 L24 64 M60 50 L76 64 M42 82 V96 M58 82 V96', 6),
  carrinho: `<g transform="translate(12 10) scale(0.86)">${CARRO}</g>` + grosso('M12 62 Q2 44 8 28 L2 22', 3),
  peteca:
    '<path d="M34 72 Q34 94 50 94 Q66 94 66 72 Z" fill="currentColor"/>' +
    [-28, 0, 28].map((g) => `<g transform="rotate(${g} 50 70)"><ellipse cx="50" cy="38" rx="10" ry="28"/><path d="M50 66 V14"/></g>`).join(''),
  ioio:
    '<circle cx="50" cy="64" r="30"/><circle cx="50" cy="64" r="10" fill="currentColor"/>' +
    grosso('M50 54 V12', 3) + '<circle cx="50" cy="8" r="5"/>' + grosso('M14 40 Q8 50 14 60 M86 40 Q92 50 86 60', 4),
  piao:
    '<path d="M50 94 L22 52 Q22 30 50 30 Q78 30 78 52 Z"/>' + grosso('M50 30 V10', 8) +
    grosso('M26 54 H74 M34 66 H66', 4) + grosso('M8 80 Q4 70 10 62 M92 80 Q96 70 90 62', 4),
  balanco: grosso('M8 94 L24 8 H76 L92 94', 7) + grosso('M40 8 V66 M60 8 V66', 3) + grosso('M32 68 H68', 9),

  // inclusão (pedido do Bruno, 2026-12-02: o tema da apresentação)
  // O círculo de bolinhas da ONU (Comentário Geral nº 4), a imagem que o Bruno
  // trouxe: bolinhas cheias são a turma; as VAZADAS, os estudantes com deficiência.
  exclusao:
    '<circle cx="42" cy="42" r="36"/>' + MIOLO_MENOR() +
    bolinha(80, 82, false) + bolinha(92, 72, false) + bolinha(92, 92, false),
  segregacao:
    '<circle cx="42" cy="42" r="36"/>' + MIOLO_MENOR() +
    '<circle cx="82" cy="82" r="15"/>' + bolinha(76, 77, false, 4.5) + bolinha(88, 79, false, 4.5) + bolinha(82, 89, false, 4.5),
  integracao:
    roda + MIOLO.filter(([x, y]) => Math.hypot(x - 66, y - 66) > 21).map(([x, y]) => bolinha(x, y, true)).join('') +
    '<circle cx="66" cy="66" r="15"/>' + bolinha(60, 61, false, 4.5) + bolinha(72, 63, false, 4.5) + bolinha(66, 73, false, 4.5),
  inclusao: roda + MIOLO.map(([x, y], i) => bolinha(x, y, ![2, 6, 10].includes(i))).join(''),
  igualdade: sapato(10, 8, 1.1) + sapato(10, 52, 1.1),
  diversidade:
    '<circle cx="28" cy="28" r="18"/><path d="M72 10 L90 44 H54 Z"/>' +
    '<rect x="12" y="58" width="32" height="32" rx="3"/>' + `<path d="${estrela(5, 20, 8, 74, 72)}"/>`,
  equidade:
    pessoinha(18, 70, 92) + pessoinha(50, 58, 80) + pessoinha(82, 46, 68) +
    '<path d="M38 80 H62 V94 H38 Z M70 68 H94 V94 H70 Z"/>' + grosso('M4 94 H96', 4),
  acessibilidade:
    '<circle cx="44" cy="12" r="8" fill="currentColor"/>' + grosso('M44 26 V54 H70 L80 78 M30 38 H58', 8) +
    '<path d="M30 44 A26 26 0 1 0 70 72"/>',
  pertencimento:
    '<path d="M50 94 C4 64 6 22 30 20 C42 20 50 30 50 36 C50 30 58 20 70 20 C94 22 96 64 50 94 Z"/>' +
    '<circle cx="36" cy="44" r="6"/><circle cx="50" cy="42" r="6" fill="currentColor"/><circle cx="64" cy="44" r="6"/>' +
    grosso('M28 66 Q28 54 36 54 Q42 54 50 52 Q58 54 64 54 Q72 54 72 66', 5),
};

/**
 * Os JOGOS da tela Jogos, no mesmo traço. Ficam FORA de PICTOGRAMAS de
 * propósito: não são palavra de prancha (não aparecem no editor nem nas cartas).
 */
export const ICONES_DOS_JOGOS: Record<string, string> = {
  'jogo-caca':
    '<circle cx="40" cy="40" r="28"/>' + grosso('M60 60 L88 88', 13) + grosso('M30 52 L40 26 L50 52 M34 44 H46', 5),
  'jogo-cruzadinha':
    [[8, 40], [27, 40], [46, 40], [65, 40], [46, 3], [46, 21], [46, 59], [46, 77]]
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="19" height="19"/>`).join('') +
    '<rect x="8" y="40" width="19" height="19" fill="currentColor"/>',
  'jogo-sudoku':
    '<rect x="8" y="8" width="84" height="84" rx="3"/>' + '<path d="M36 8 V92 M64 8 V92 M8 36 H92 M8 64 H92"/>' +
    '<circle cx="22" cy="22" r="8" fill="currentColor"/><path d="M50 42 L58 58 H42 Z" fill="currentColor"/>' +
    '<rect x="71" y="71" width="14" height="14" fill="currentColor"/><circle cx="78" cy="22" r="8"/><path d="M22 70 L30 86 H14 Z"/>',
  'jogo-labirinto':
    grosso('M8 8 H92 V92 H20 V20 H80 V80 H32 V32 H68 V68 H48', 6) + '<circle cx="48" cy="56" r="6" fill="currentColor"/>',
  'jogo-contas': grosso('M12 30 H44 M28 14 V46 M56 30 H88 M14 58 L42 86 M42 58 L14 86 M56 66 H88 M56 80 H88', 8),
  'jogo-memoria':
    '<g transform="rotate(-12 30 50)"><rect x="8" y="16" width="44" height="64" rx="6" fill="currentColor"/></g>' +
    '<rect x="46" y="20" width="44" height="64" rx="6"/>' +
    '<path d="M68 68 C52 58 52 42 61 42 C65 42 68 46 68 48 C68 46 71 42 75 42 C84 42 84 58 68 68 Z" fill="currentColor"/>',
};

/** Nome que aparece no seletor do editor (a professora lê isto). */
export const NOMES_DOS_PICTOGRAMAS: Record<string, string> = {
  eu: 'eu', voce: 'você', sim: 'sim', nao: 'não', quero: 'quero', gosto: 'gosto', mais: 'mais',
  acabou: 'acabou', ajuda: 'ajuda', espera: 'espera', parar: 'parar', ir: 'ir', banheiro: 'banheiro',
  agua: 'água', comer: 'comer', descansar: 'descansar', dor: 'dor', bem: 'bem', mal: 'mal',
  pergunta: 'pergunta', estou: 'estou', onde: 'onde', oi: 'oi', tchau: 'tchau', obrigado: 'obrigado',
  'por-favor': 'por favor', sinto: 'sinto', lugares: 'lugares', comida: 'comida', escola: 'escola',
  feliz: 'feliz', triste: 'triste', bravo: 'bravo', cansado: 'cansado', medo: 'medo', nervoso: 'nervoso',
  calor: 'calor', frio: 'frio', casa: 'casa', sala: 'sala de aula', patio: 'pátio', refeitorio: 'refeitório',
  onibus: 'ônibus', rua: 'rua', medico: 'médico', quarto: 'quarto', suco: 'suco', lanche: 'lanche',
  fruta: 'fruta', pao: 'pão', leite: 'leite', doce: 'doce', professora: 'professora', colega: 'colega',
  lapis: 'lápis', caderno: 'caderno', livro: 'livro', recreio: 'recreio', computador: 'computador',
  musica: 'música',
  acordar: 'acordar', dormir: 'dormir', banho: 'tomar banho', 'escovar-dentes': 'escovar os dentes',
  vestir: 'vestir a roupa', cafe: 'café da manhã', mochila: 'mochila', torneira: 'abrir a torneira',
  'fechar-torneira': 'fechar a torneira', sabonete: 'sabonete', esfregar: 'esfregar as mãos',
  enxaguar: 'enxaguar as mãos', toalha: 'secar com a toalha', pasta: 'pasta na escova', pia: 'cuspir na pia',
  carro: 'carro',
  temas: 'temas',
  gato: 'gato', cachorro: 'cachorro', pato: 'pato', vaca: 'vaca', leao: 'leão', coelho: 'coelho', peixe: 'peixe',
  cavalo: 'cavalo', banana: 'banana', maca: 'maçã', uva: 'uva', laranja: 'laranja', melancia: 'melancia',
  morango: 'morango', abacaxi: 'abacaxi', limao: 'limão', mao: 'mão', olho: 'olho', nariz: 'nariz', boca: 'boca',
  orelha: 'orelha', joelho: 'joelho', cabeca: 'cabeça', barriga: 'barriga', cama: 'cama', mesa: 'mesa',
  cadeira: 'cadeira', porta: 'porta', janela: 'janela', sofa: 'sofá', telhado: 'telhado', cozinha: 'cozinha',
  bicicleta: 'bicicleta', aviao: 'avião', barco: 'barco', trem: 'trem', moto: 'moto', caminhao: 'caminhão',
  sol: 'sol', lua: 'lua', chuva: 'chuva', arvore: 'árvore', flor: 'flor', rio: 'rio', nuvem: 'nuvem',
  estrela: 'estrela', cores: 'cores', azul: 'azul', verde: 'verde', amarelo: 'amarelo', vermelho: 'vermelho',
  branco: 'branco', preto: 'preto', rosa: 'rosa', marrom: 'marrom', bombeiro: 'bombeiro', padeiro: 'padeiro',
  motorista: 'motorista', dentista: 'dentista', carteiro: 'carteiro', cozinheiro: 'cozinheiro',
  agricultor: 'agricultor', bola: 'bola', pipa: 'pipa', boneca: 'boneca', carrinho: 'carrinho', peteca: 'peteca',
  ioio: 'ioiô', piao: 'pião', balanco: 'balanço', exclusao: 'exclusão', segregacao: 'segregação',
  integracao: 'integração', inclusao: 'inclusão', igualdade: 'igualdade', diversidade: 'diversidade',
  equidade: 'equidade', acessibilidade: 'acessibilidade', pertencimento: 'pertencimento',
};

/** O desenho como SVG pronto, em traço da cor do texto (`currentColor`). */
export function svgDoPictograma(chave: string, traco = 5): string {
  const desenho = PICTOGRAMAS[chave] ?? ICONES_DOS_JOGOS[chave];
  if (!desenho) return '';
  return (
    `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ` +
    `stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">${desenho}</svg>`
  );
}
