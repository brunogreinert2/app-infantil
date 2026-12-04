// PICTOGRAMAS DA PRANCHA DE CAA — desenhos NOSSOS, geométricos e provisórios.
//
// Cada um vive numa caixa de 100 × 100, em traço (o desenho recebe
// fill="none" e stroke da cor do texto de quem o usa). Partes cheias usam
// fill="currentColor", para seguirem a mesma cor do traço na tela e no papel.
//
// A arte é para trocar depois (decisão 4 de docs/LER_O_MUNDO.md): o motor só
// conhece a CHAVE. Trocar o desenho de "quero" não mexe em nenhuma prancha
// guardada. Chave publicada não se renomeia — prancha de alguém aponta para ela.

import { DESENHOS_DOS_JOGOS, DESENHOS_DOS_TEMAS } from './pictogramasDosTemas';
import { DESENHOS_DO_MENU } from './pictogramasDoMenu';
import { DESENHOS_RODADA_4 } from './pictogramasRodada4';
import { DESENHOS_DAS_PLACAS, DESENHOS_REFEITOS } from './pictogramasRefeitos';
import { DESENHOS_SENTIMENTOS } from './pictogramasSentimentos';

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
// a MÃO do traço novo (a mesma de MÃO, refeita no Codex/GPT): OI e TCHAU acenam com ela
const MAO_ABERTA =
  '<path d="M27 53 V28 C27 19 38 18 39 27 V45 V16 C39 7 51 7 52 16 V43 V20 C52 10 64 10 65 20 V45 V29 C65 20 77 20 78 29 V62 C78 82 68 91 51 91 C39 91 31 84 25 74 L13 55 C8 46 17 40 23 47 L33 59"/>';
const alfinete = '<path d="M50 92 C30 64 22 50 22 38 A28 28 0 0 1 78 38 C78 50 70 64 50 92 Z"/>';

// PESSOAS (2026-12-02, tema Pessoas): gente menor, para caber duas ou três.
// cabelo: 'curto' (ele), 'longo' (ela) ou nada (qualquer um).
const gente = (cx: number, cy: number, r: number, cabelo: '' | 'curto' | 'longo' = '') => {
  const ombro = r * 1.75;
  const base = cy + r * 4.2;
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<path d="M${cx - ombro} ${base} Q${cx - ombro} ${cy + r * 1.9} ${cx} ${cy + r * 1.9} Q${cx + ombro} ${cy + r * 1.9} ${cx + ombro} ${base}"/>`;
  if (cabelo === 'curto') s += `<path d="M${cx - r} ${cy - 1} Q${cx - r} ${cy - r - 4} ${cx} ${cy - r - 3} Q${cx + r} ${cy - r - 4} ${cx + r} ${cy - 1}" fill="currentColor"/>`;
  if (cabelo === 'longo') s += `<path d="M${cx - r - 1} ${cy + r * 1.5} Q${cx - r - 5} ${cy - r - 4} ${cx} ${cy - r - 3} Q${cx + r + 5} ${cy - r - 4} ${cx + r + 1} ${cy + r * 1.5}"/>`;
  return s;
};
// a seta que aponta para quem a palavra quer dizer (a mesma de EU e VOCÊ)
const setaDaDireita = (y: number) => grosso(`M98 ${y} H76 M86 ${y - 10} L76 ${y} L86 ${y + 10}`, 6);
const setaDaEsquerda = (y: number) => grosso(`M2 ${y} H24 M14 ${y - 10} L24 ${y} L14 ${y + 10}`, 6);
// a mão que aponta para outra pessoa (ELE, ELA, ELES, ELAS): longe de quem fala
const apontaLa = grosso('M4 20 H22', 5) + grosso('M14 12 L22 20 L14 28', 5);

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

export const PICTOGRAMAS: Record<string, string> = {
  // ---- essenciais (o piloto do Fable, 16/11/2026) ----
  eu: busto(42) + grosso('M98 74 H72 M82 64 L72 74 L82 84', 6),
  voce: busto(66) + grosso('M2 60 H28 M18 50 L28 60 L18 70', 6),
  sim: grosso('M16 54 L40 78 L86 22', 12),
  nao: grosso('M22 22 L78 78 M78 22 L22 78', 12),
  // QUERO (2026-12-02): a pessoa estica o braço e a mão para a coisa que quer.
  // O de antes (cabeça, braços em U e seta para baixo) lia como ♀ e ♂.
  quero:
    '<g transform="translate(84 22) rotate(90) scale(0.86)">' + MAO_ABERTA + '</g>' +
    '<circle cx="86" cy="20" r="10" fill="currentColor" stroke="none"/>',
  gosto: '<path d="M50 86 C8 56 12 18 35 18 C46 18 50 28 50 34 C50 28 54 18 65 18 C88 18 92 56 50 86 Z"/>',
  mais: grosso('M50 16 V84 M16 50 H84', 13),
  // ACABOU (2026-12-02): a bandeira quadriculada da linha de chegada, 4 × 3
  acabou:
    grosso('M18 8 V94', 7) +
    '<path d="M18 12 H88 V60 H18 Z"/>' +
    '<path d="M18 12 H35.5 V28 H18 Z M53 12 H70.5 V28 H53 Z M35.5 28 H53 V44 H35.5 Z M70.5 28 H88 V44 H70.5 Z M18 44 H35.5 V60 H18 Z M53 44 H70.5 V60 H53 Z" fill="currentColor" stroke="none"/>',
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
  // OI e TCHAU (2026-12-02): a mão do traço novo. OI: a mão parada, de frente,
  // com o aceno dos dois lados. TCHAU: a mão inclinada, balançando para o lado.
  oi: '<g transform="translate(13 6) scale(0.86)">' + MAO_ABERTA + '</g>' + '<path d="M8 30 Q2 42 8 54 M92 30 Q98 42 92 54"/>',
  tchau:
    '<g transform="rotate(-22 50 60) translate(10 6) scale(0.86)">' + MAO_ABERTA + '</g>' +
    '<path d="M12 18 Q4 30 8 44 M88 34 Q96 46 90 60"/>',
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

  // --- PESSOAS (2026-12-02): o tema dos sujeitos da frase (quem) ---
  tu: busto(66) + grosso('M2 60 H28 M18 50 L28 60 L18 70', 6),
  ele: apontaLa + gente(58, 34, 15, 'curto'),
  ela: apontaLa + gente(58, 34, 15, 'longo'),
  nos: gente(24, 34, 12) + gente(52, 34, 12) + setaDaDireita(70),
  voces: setaDaEsquerda(70) + gente(48, 34, 12) + gente(76, 34, 12),
  eles: apontaLa + gente(42, 40, 11, 'curto') + gente(74, 40, 11, 'curto'),
  elas: apontaLa + gente(42, 40, 11, 'longo') + gente(74, 40, 11, 'longo'),
  familia: gente(24, 26, 11, 'curto') + gente(76, 26, 11, 'longo') + gente(50, 52, 8),
  // --- AÇÕES (2026-12-02): o tema dos verbos da frase (o que faz) ---
  // BEBER: o copo de ÁGUA inclinado e a água caindo na boca aberta
  beber:
    '<g transform="translate(66 46) rotate(-58)"><path d="M-17 -30 H17 L11 28 H-11 Z"/><path d="M-15 -12 H15"/></g>' +
    '<path d="M36 30 Q26 44 26 60"/>' +
    '<path d="M10 72 Q26 62 42 72 Q26 90 10 72 Z"/>',
  // BRINCAR: a criança pulando, de braços para cima, e a BOLA
  brincar:
    '<circle cx="36" cy="22" r="11"/>' + grosso('M36 34 V62 M36 42 L20 26 M36 42 L52 26 M36 62 L24 84 M36 62 L50 82', 6) +
    '<circle cx="76" cy="70" r="16"/><path d="M62 64 Q76 72 90 64 M70 55 Q78 70 72 86"/>',
  // LER: o LIVRO aberto e os olhos em cima, lendo
  ler:
    '<circle cx="38" cy="18" r="5" fill="currentColor" stroke="none"/><circle cx="62" cy="18" r="5" fill="currentColor" stroke="none"/>' +
    '<path d="M50 44 Q32 34 10 40 V90 Q32 84 50 94 Q68 84 90 90 V40 Q68 34 50 44 Z"/><path d="M50 44 V94"/>' +
    grosso('M20 56 H40 M20 68 H40 M60 56 H80 M60 68 H80', 3),

  // --- os TEMAS de sempre (2026-12-02): os mesmos assuntos nos jogos e na
  // prancha (src/conteudo/assuntos.ts). Os desenhos novos moram em
  // pictogramasDosTemas.ts (refeitos no Codex/GPT). Uma palavra, um desenho:
  // SOL é o mesmo sol de CALOR, MAÇÃ a mesma fruta de FRUTA, CAMA a mesma
  // cama de QUARTO.
  ...DESENHOS_DOS_TEMAS,

  // --- RODADA 2 DO CHATGPT (2026-12-02): os desenhos acima, da Início à
  // rotina, refeitos no traço dos temas, valem POR CIMA dos de cima (que ficam
  // como o histórico do piloto). Uma palavra, um desenho: MAÇÃ continua a
  // mesma fruta de FRUTA, CAMA a de QUARTO, SOL o de CALOR.
  ...DESENHOS_REFEITOS,
  maca: DESENHOS_REFEITOS.fruta,
  cama: DESENHOS_REFEITOS.quarto,
  sol: DESENHOS_REFEITOS.calor,
  // as placas de atendimento preferencial (tema Atendimento preferencial)
  ...DESENHOS_DAS_PLACAS,
  // mais sentimentos (2026-12-04): a prancha Sinto passa a 16 casas
  ...DESENHOS_SENTIMENTOS,
};

/**
 * Os JOGOS da tela Jogos, no mesmo traço. Ficam FORA de PICTOGRAMAS de
 * propósito: não são palavra de prancha (não aparecem no editor nem nas cartas).
 */
export const ICONES_DOS_JOGOS: Record<string, string> = { ...DESENHOS_DOS_JOGOS
};

/**
 * Os ícones do MENU, das abas e das barras (2026-12-03): também fora de
 * PICTOGRAMAS, pelo mesmo motivo. Pastas, livros e lugares que já têm palavra
 * na prancha usam o desenho dela (LIVRO, CADERNO, PROFESSORA…); estes são os
 * que não têm.
 */
export const ICONES_DO_MENU: Record<string, string> = { ...DESENHOS_DO_MENU, ...DESENHOS_RODADA_4 };

/** Nome que aparece no seletor do editor (a professora lê isto). */
export const NOMES_DOS_PICTOGRAMAS: Record<string, string> = {
  eu: 'eu', voce: 'você', sim: 'sim', nao: 'não', quero: 'querer', gosto: 'gostar', mais: 'mais',
  acabou: 'acabou', ajuda: 'ajudar', espera: 'esperar', parar: 'parar', ir: 'ir', banheiro: 'banheiro',
  agua: 'água', comer: 'comer', descansar: 'descansar', dor: 'dor', bem: 'bem', mal: 'mal',
  pergunta: 'pergunta', estou: 'estar', onde: 'onde', oi: 'oi', tchau: 'tchau', obrigado: 'obrigado',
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
  equidade: 'equidade', acessibilidade: 'acessibilidade', 'acessibilidade-onu': 'acessibilidade (símbolo da ONU)',
  pertencimento: 'pertencimento',
  tu: 'tu', ele: 'ele', ela: 'ela', nos: 'nós', voces: 'vocês', eles: 'eles', elas: 'elas', familia: 'família',
  beber: 'beber', brincar: 'brincar', ler: 'ler',
  idoso: 'idoso', gestante: 'gestante', 'crianca-de-colo': 'criança de colo', lactante: 'lactante', obeso: 'obeso',
  cadeirante: 'cadeirante', 'mobilidade-reduzida': 'mobilidade reduzida', cego: 'cego', 'baixa-visao': 'baixa visão',
  surdo: 'surdo', autismo: 'autismo', 'deficiencia-oculta': 'deficiência oculta',
  nojo: 'nojo', saudade: 'saudade', vergonha: 'vergonha', frustracao: 'frustração', surpresa: 'surpresa',
  calma: 'calma', orgulho: 'orgulho', carinho: 'carinho',
};

/** O desenho como SVG pronto, em traço da cor do texto (`currentColor`). */
export function svgDoPictograma(chave: string, traco = 5): string {
  const desenho = PICTOGRAMAS[chave] ?? ICONES_DOS_JOGOS[chave] ?? ICONES_DO_MENU[chave];
  if (!desenho) return '';
  return (
    `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ` +
    `stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">${desenho}</svg>`
  );
}
