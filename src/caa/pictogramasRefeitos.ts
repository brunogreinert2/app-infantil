// OS DESENHOS DA PRANCHA REFEITOS NO CHATGPT, RODADA 2 (2026-12-02).
//
// O resto da prancha no traço dos temas (pictogramasDosTemas.ts): a Início,
// as pastas, os sentimentos, lugares, comida, escola, a rotina, as Pessoas e
// as Ações. Mais as placas de atendimento preferencial, desenhadas do zero.
// Pacote: C:\Claude\pictogramas-chatgpt\rodada-2\ (retorno em volta\).
// Só o miolo de cada SVG; quem desenha é svgDoPictograma. A CHAVE não muda.

/** Os desenhos antigos refeitos: valem por cima dos de PICTOGRAMAS. */
export const DESENHOS_REFEITOS: Record<string, string> = {
  acabou:
    '<path d="M18 11 V90"/> <path d="M18 20.00 C23.67 17.91 29.33 16.00 35 16.00 L35 29.00 C29.33 29.00 23.67 30.91 18 33.00Z" fill="currentColor" stroke="none"/> <path d="M18 46.00 C23.67 43.91 29.33 42.00 35 42.00 L35 55.00 C29.33 55.00 23.67 56.91 18 59.00Z" fill="currentColor" stroke="none"/> <path d="M35 29.00 C40.67 29.00 46.33 30.91 52 33.00 L52 46.00 C46.33 43.91 40.67 42.00 35 42.00Z" fill="currentColor" stroke="none"/> <path d="M52 20.00 C57.67 22.09 63.33 24.00 69 24.00 L69 37.00 C63.33 37.00 57.67 35.09 52 33.00Z" fill="currentColor" stroke="none"/> <path d="M52 46.00 C57.67 48.09 63.33 50.00 69 50.00 L69 63.00 C63.33 63.00 57.67 61.09 52 59.00Z" fill="currentColor" stroke="none"/> <path d="M69 37.00 C74.67 37.00 80.33 35.09 86 33.00 L86 46.00 C80.33 48.09 74.67 50.00 69 50.00Z" fill="currentColor" stroke="none"/> <path d="M18 20 C23.67 17.91 29.33 16.00 35 16.00 C40.67 16.00 46.33 17.91 52 20.00 C57.67 22.09 63.33 24.00 69 24.00 C74.67 24.00 80.33 22.09 86 20.00 V59 C80.33 61.09 74.67 63.00 69 63.00 C63.33 63.00 57.67 61.09 52 59.00 C46.33 56.91 40.67 55.00 35 55.00 C29.33 55.00 23.67 56.91 18 59.00Z"/>',
  acordar:
    '<path d="M10 74 H90 M25 72 A25 25 0 0 1 75 72 M50 21 V34 M21 34 L30 44 M79 34 L70 44 M10 59 L21 61 M79 61 L90 59"/>',
  agua:
    '<path d="M24 17 H76 L69 84 H31Z"/> <path d="M28 46 Q38 40 50 45 Q62 50 73 44"/>',
  ajuda:
    '<circle cx="50" cy="50" r="37"/> <circle cx="50" cy="50" r="18"/> <path d="M23 25 L37 38 M77 25 L63 38 M23 75 L37 62 M77 75 L63 62"/>',
  banheiro:
    '<rect x="17" y="15" width="22" height="40" rx="3"/> <path d="M39 48 H86 Q86 70 64 72 H39Z M46 73 L43 86 H69 L65 72"/>',
  banho:
    '<path d="M15 87 V26 Q15 16 25 16 H48 Q55 16 55 24 V28 M39 42 Q39 27 55 27 Q70 27 72 42Z M41 53 L37 63 M56 53 V64 M71 53 L75 63 M45 70 L42 79 M63 71 L65 80"/>',
  beber:
    '<path d="M14 82 Q18 72 25 69 L26 61 Q14 57 14 42 C14 24 23 15 37 15 C48 15 54 22 54 31 L60 40 L54 42 V47 L61 49 L54 52 Q55 62 44 63 L44 72 Q50 75 55 83"/> <circle cx="46" cy="34" r="2.7" fill="currentColor" stroke="none"/> <path d="M61 48 L73 75 L90 66 L73 41Z M69 58 L81 53"/>',
  bem:
    '<circle cx="50" cy="50" r="38"/> <circle cx="36" cy="43" r="3.8" fill="currentColor" stroke="none"/> <circle cx="64" cy="43" r="3.8" fill="currentColor" stroke="none"/> <path d="M31 59 Q50 80 69 59"/>',
  bravo:
    '<circle cx="50" cy="50" r="38"/> <circle cx="36" cy="43" r="3.8" fill="currentColor" stroke="none"/> <circle cx="64" cy="43" r="3.8" fill="currentColor" stroke="none"/> <path d="M33 70 Q50 58 67 70"/> <path d="M26 30 L42 37 M74 30 L58 37"/>',
  brincar:
    '<circle cx="34" cy="24" r="10"/> <path d="M34 37 L37 55 L25 68 L18 81 M37 55 L48 65 L60 54 M35 42 L23 47 L14 39 M35 42 L47 38 L53 29" stroke-width="5.6"/> <circle cx="77" cy="70" r="14"/> <path d="M66 63 Q79 65 85 79"/>',
  caderno:
    '<rect x="23" y="12" width="57" height="76" rx="4"/> <path d="M16 24 H29 M16 40 H29 M16 56 H29 M16 73 H29 M40 33 H67 M40 47 H67 M40 61 H58"/>',
  cafe:
    '<path d="M16 43 H68 V62 Q67 80 43 80 Q17 80 16 63Z M69 48 H75 Q88 48 86 59 Q84 68 68 68 M11 88 H85 M32 33 C24 24 39 22 33 12 M48 32 C40 23 55 21 49 10"/>',
  calor:
    '<circle cx="50" cy="50" r="20"/> <path d="M50 9 V20 M50 80 V91 M9 50 H20 M80 50 H91 M21 21 L29 29 M71 71 L79 79 M21 79 L29 71 M71 29 L79 21"/>',
  cansado:
    '<circle cx="50" cy="50" r="38"/> <path d="M41 68 Q50 64 59 67"/> <path d="M24 44 Q33 51 42 44 M58 44 Q67 51 76 44"/>',
  carro:
    '<path d="M10 66 V54 Q10 47 20 46 L30 43 L39 29 Q42 24 50 24 H65 Q72 24 75 30 L82 43 Q91 47 91 54 V67 H83 M64 67 H36 M17 67 H10 M31 44 H80 M55 26 V43"/> <circle cx="26" cy="68" r="9" fill="currentColor" stroke="none"/> <circle cx="74" cy="68" r="9" fill="currentColor" stroke="none"/>',
  casa:
    '<path d="M9 48 L50 13 L91 48 M19 41 V87 H81 V41 M41 87 V60 H59 V87"/>',
  colega:
    '<circle cx="30" cy="35" r="12"/> <circle cx="70" cy="35" r="12"/> <path d="M8 79 Q8 56 29 55 Q49 55 50 79Z M54 59 Q60 55 70 55 Q91 55 92 79 H57"/>',
  comer:
    '<circle cx="63" cy="52" r="28"/> <circle cx="63" cy="52" r="17"/> <path d="M16 16 V34 M8 16 V32 Q8 43 16 43 Q24 43 24 32 V16 M16 43 V85"/>',
  comida:
    '<path d="M50 32 C35 20 17 28 17 49 C17 69 31 88 44 85 Q50 82 55 85 C69 91 84 66 83 48 C83 29 66 21 50 32Z"/> <path d="M50 32 Q49 18 62 10"/>',
  computador:
    '<rect x="10" y="19" width="80" height="50" rx="5"/> <path d="M43 70 L41 81 H59 L57 70 M31 84 H69 M12 59 H88"/>',
  descansar:
    '<path d="M10 33 V84 M10 65 H90 V84 M42 63 V47 H73 Q89 47 90 63"/> <circle cx="27" cy="53" r="9"/>',
  doce:
    '<path d="M22 48 H78 L70 86 H30Z M16 47 Q13 37 21 33 Q20 23 33 23 Q40 15 50 20 Q61 15 67 23 Q80 22 80 33 Q90 38 84 47 Q77 52 69 46 Q60 53 50 46 Q40 53 31 46 Q23 52 16 47Z M37 58 L40 75 M62 58 L59 75"/> <circle cx="50" cy="15" r="6" fill="currentColor" stroke="none"/>',
  dor:
    '<path d="M18 58 L57 19 C73 4 96 27 81 42 L42 81 C26 97 3 74 18 58Z"/> <path d="M30 46 L54 69 M46 30 L70 53"/> <circle cx="26" cy="66" r="3" fill="currentColor" stroke="none"/> <circle cx="73" cy="33" r="3" fill="currentColor" stroke="none"/>',
  dormir:
    '<path d="M53 13 C28 12 10 32 12 55 C14 79 35 92 57 86 Q77 81 85 66 C65 75 44 65 39 48 C34 33 42 20 53 13Z"/> <path d="M63 17 H83 L64 35 H84"/>',
  ela:
    '<path d="M44.44 36.04C44.44 16.28 73.56 16.28 73.56 36.04C73.56 55.8 44.44 55.8 44.44 36.04Z"/> <path d="M34.04 83.88C34.04 67.24 41.32 58.92 59 58.92C76.68 58.92 83.96 67.24 83.96 83.88H34.04Z"/> <path d="M44.44 33.96C44.44 16.28 73.56 16.28 73.56 33.96Q66.28 37.08 61.08 30.84Q54.84 37.08 44.44 33.96Z" fill="currentColor" stroke="none"/> <path d="M44.44 33.96Q39.24 43.32 41.32 56.84M73.56 33.96Q78.76 43.32 76.68 56.84"/> <path d="M9 20 L33 30 M26 18 L33 30 L20 31"/>',
  elas:
    '<path d="M29.78 37.73C29.78 23.86 50.22 23.86 50.22 37.73C50.22 51.6 29.78 51.6 29.78 37.73Z"/> <path d="M29.78 36.27C29.78 23.86 50.22 23.86 50.22 36.27Q45.11 38.46 41.46 34.08Q37.08 38.46 29.78 36.27Z" fill="currentColor" stroke="none"/> <path d="M29.78 36.27Q26.13 42.84 27.59 52.33M50.22 36.27Q53.87 42.84 52.41 52.33"/> <path d="M61.78 37.73C61.78 23.86 82.22 23.86 82.22 37.73C82.22 51.6 61.78 51.6 61.78 37.73Z"/> <path d="M61.78 36.27C61.78 23.86 82.22 23.86 82.22 36.27Q77.11 38.46 73.46 34.08Q69.08 38.46 61.78 36.27Z" fill="currentColor" stroke="none"/> <path d="M61.78 36.27Q58.13 42.84 59.59 52.33M82.22 36.27Q85.87 42.84 84.41 52.33"/> <path d="M25 77 Q25 56 40 56 Q55 56 55 77Z M58 77 Q58 56 72 56 Q87 56 87 77Z"/> <path d="M10 15 L29 24 M23 14 L29 24 L18 25"/>',
  ele:
    '<path d="M44.44 36.04C44.44 16.28 73.56 16.28 73.56 36.04C73.56 55.8 44.44 55.8 44.44 36.04Z"/> <path d="M34.04 83.88C34.04 67.24 41.32 58.92 59 58.92C76.68 58.92 83.96 67.24 83.96 83.88H34.04Z"/> <path d="M44.44 33.96C44.44 16.28 73.56 16.28 73.56 33.96Q66.28 37.08 61.08 30.84Q54.84 37.08 44.44 33.96Z" fill="currentColor" stroke="none"/> <path d="M9 20 L33 30 M26 18 L33 30 L20 31"/>',
  eles:
    '<path d="M29.78 37.73C29.78 23.86 50.22 23.86 50.22 37.73C50.22 51.6 29.78 51.6 29.78 37.73Z"/> <path d="M29.78 36.27C29.78 23.86 50.22 23.86 50.22 36.27Q45.11 38.46 41.46 34.08Q37.08 38.46 29.78 36.27Z" fill="currentColor" stroke="none"/> <path d="M61.78 37.73C61.78 23.86 82.22 23.86 82.22 37.73C82.22 51.6 61.78 51.6 61.78 37.73Z"/> <path d="M61.78 36.27C61.78 23.86 82.22 23.86 82.22 36.27Q77.11 38.46 73.46 34.08Q69.08 38.46 61.78 36.27Z" fill="currentColor" stroke="none"/> <path d="M25 77 Q25 56 40 56 Q55 56 55 77Z M58 77 Q58 56 72 56 Q87 56 87 77Z"/> <path d="M10 15 L29 24 M23 14 L29 24 L18 25"/>',
  enxaguar:
    '<path d="M10 17 H41 Q54 17 54 30 V34 H44 V30 Q44 26 38 26 H10Z M46 41 V49 M56 41 V49"/> <path d="M60.7 77.94 46.94 74.25C43.08 73.22 43.16 68.52 48.27 69.29L54.87 71.06L42.21 67.67C37.81 66.49 39.28 60.98 43.68 62.16L55.25 65.26L45.34 62.61C40.93 61.43 42.41 55.92 46.81 57.1L57.27 59.9L51.77 58.43C47.91 57.4 49.24 52.44 53.09 53.47L67.96 57.46C78.42 60.26 81.1 65.7 79.33 72.3C77.7 78.36 72.96 80.63 67.82 82.2L59.34 85.24C54.89 86.41 53.17 81.82 57.21 79.95L63.35 76.87"/> <path d="M26 55 L22 63 M31 71 L27 79"/>',
  escola:
    '<path d="M12 44 L50 20 L88 44 V86 H12Z M41 86 V63 H59 V86 M50 20 V8 H69 L65 13 L69 17 H51"/> <path d="M22 49 H30 V57 H22Z M70 49 H78 V57 H70Z"/>',
  'escovar-dentes':
    '<path d="M40.24 22.76C30.52 15.2 21.88 23.84 24.04 34.64C25.12 44.36 28.36 58.4 33.76 61.64C38.08 64.88 39.16 54.08 42.4 48.68Q44.56 44.36 47.8 50.84C51.04 60.56 53.2 65.96 57.52 59.48C62.92 50.84 67.24 31.4 64 24.92Q59.68 17.36 51.04 21.68Q45.64 24.92 40.24 22.76Z"/> <path d="M10 81 H57"/> <rect x="57" y="73" width="32" height="12" rx="4"/> <path d="M62 72 V63 M71 72 V63 M80 72 V63 M88 72 V63"/>',
  esfregar:
    '<path d="M12 62 L23 48 Q27 43 34 42 L53 35 Q59 34 60 39 Q60 42 55 44 L43 50 L67 46 Q74 46 74 52 Q74 55 69 56 L52 62 L62 60 Q69 61 65 66 L45 76 Q37 80 28 77 L23 82Z"/> <path d="M52 32 L68 26 Q74 24 80 28 L91 35 L82 47 L74 43 L65 43"/> <circle cx="25" cy="28" r="6"/> <circle cx="43" cy="18" r="4"/> <path d="M13 86 Q19 90 27 87 M68 76 Q76 74 82 66"/>',
  espera:
    '<circle cx="50" cy="50" r="37"/> <path d="M50 25 V50 L68 60"/> <circle cx="50" cy="50" r="3.2" fill="currentColor" stroke="none"/>',
  estou:
    '<path d="M22.72 36.02C22.72 16.64 51.28 16.64 51.28 36.02C51.28 55.4 22.72 55.4 22.72 36.02Z"/> <path d="M12.52 82.94C12.52 66.62 19.66 58.46 37 58.46C54.34 58.46 61.48 66.62 61.48 82.94H12.52Z"/> <path d="M69 47 H90 M69 60 H90"/>',
  eu:
    '<path d="M22.3 36.05C22.3 16.1 51.7 16.1 51.7 36.05C51.7 56 22.3 56 22.3 36.05Z"/> <path d="M11.8 84.35C11.8 67.55 19.15 59.15 37 59.15C54.85 59.15 62.2 67.55 62.2 84.35H11.8Z"/> <path d="M91 66H70M78 74 70 66 78 58" stroke-width="5.8"/>',
  familia:
    '<circle cx="26" cy="31" r="11"/> <circle cx="74" cy="31" r="11"/> <path d="M15 30 Q17 17 27 20 Q36 20 37 30 Q30 32 25 27 Q21 31 15 30Z" fill="currentColor" stroke="none"/> <path d="M61 41 Q57 15 75 17 Q91 18 88 43 M8 72 Q8 50 25 49 Q36 48 40 56 M60 56 Q66 47 76 49 Q92 50 92 72"/> <circle cx="50" cy="56" r="9"/> <path d="M34 84 Q34 68 50 68 Q66 68 66 84Z"/>',
  'fechar-torneira':
    '<path d="M15 55.7H53.5Q74.4 55.7 74.4 75.5V79.9H61.2V74.4Q61.2 67.8 53.5 67.8H15V55.7ZM38.1 54.6V42.5M26 41.4H50.2"/> <path d="M25 28 Q39 6 59 22 L66 28 M65 15 L66 28 L52 28"/>',
  feliz:
    '<circle cx="50" cy="50" r="38"/> <circle cx="36" cy="43" r="3.8" fill="currentColor" stroke="none"/> <circle cx="64" cy="43" r="3.8" fill="currentColor" stroke="none"/> <path d="M27 56 H73 Q67 74 50 75 Q33 74 27 56Z"/>',
  frio:
    '<path d="M50 50V12M43 23 50 30 57 23"/> <path d="M50 50 82.91 31M69.88 30.44 67.32 40 76.88 42.56"/> <path d="M50 50 82.91 69M76.88 57.44 67.32 60 69.88 69.56"/> <path d="M50 50V88M57 77 50 70 43 77"/> <path d="M50 50 17.09 69M30.12 69.56 32.68 60 23.12 57.44"/> <path d="M50 50 17.09 31M23.12 42.56 32.68 40 30.12 30.44"/>',
  fruta:
    '<path d="M50 32 C35 20 17 28 17 49 C17 69 31 88 44 85 Q50 82 55 85 C69 91 84 66 83 48 C83 29 66 21 50 32Z"/> <path d="M50 32 Q53 11 75 11 Q71 29 50 32Z"/>',
  gosto:
    '<path d="M50 83.28C37.76 75.12 11.92 56.08 11.92 38.4C11.92 15.28 37.76 9.84 50 30.24C63.6 9.84 88.08 16.64 88.08 38.4C88.08 57.44 63.6 75.12 50 83.28Z"/>',
  ir:
    '<path d="M12 50 H85 M60 25 L85 50 L60 75" stroke-width="7"/>',
  lanche:
    '<path d="M13 42 C14 25 29 17 50 17 C71 17 86 26 87 42Z M12 54 Q19 47 28 53 T44 54 T61 53 T77 53 Q84 57 88 53 M15 66 H85 Q82 82 65 83 H35 Q18 82 15 66Z"/> <circle cx="38" cy="29" r="2.3" fill="currentColor" stroke="none"/> <circle cx="58" cy="28" r="2.3" fill="currentColor" stroke="none"/>',
  lapis:
    '<path d="M14 84 L19 63 L67 15 Q71 11 75 15 L85 25 Q89 29 85 33 L37 80Z M19 63 L37 80 M61 21 L79 39"/> <path d="M14 84 L17 73 L24 81Z" fill="currentColor" stroke="none"/>',
  leite:
    '<path d="M26 34 L37 14 H64 L75 34 V88 H26Z M26 34 H75 M36 15 H63 M61 16 L58 34 V88"/> <path d="M34 53 H49 M34 64 H46"/>',
  ler:
    '<path d="M30 45 Q23 33 30 21 Q36 11 50 11 Q66 11 72 24 Q77 35 70 45"/> <circle cx="40" cy="34" r="2.9" fill="currentColor" stroke="none"/> <circle cx="60" cy="34" r="2.9" fill="currentColor" stroke="none"/> <path d="M50 51 Q34 39 12 42 V78 Q31 76 50 88 Q69 76 88 78 V42 Q66 39 50 51Z M50 52 V86 M20 54 Q31 53 40 58 M60 58 Q69 53 80 54"/>',
  livro:
    '<path d="M50 29 Q34 18 9 22 V78 Q31 73 50 85 Q68 73 91 78 V22 Q66 18 50 29Z M50 29 V84"/>',
  lugares:
    '<path d="M50 90 C38 75 20 53 20 35 C20 19 33 9 50 9 C67 9 80 20 80 36 C80 53 63 75 50 90Z"/> <circle cx="50" cy="35" r="11"/>',
  mais:
    '<path d="M50 17 V83 M17 50 H83" stroke-width="9"/>',
  mal:
    '<circle cx="50" cy="50" r="38"/> <circle cx="36" cy="43" r="3.8" fill="currentColor" stroke="none"/> <circle cx="64" cy="43" r="3.8" fill="currentColor" stroke="none"/> <path d="M31 71 Q50 51 69 71"/>',
  medico:
    '<rect x="13" y="20" width="74" height="63" rx="9"/> <path d="M34 20 V15 Q34 10 40 10 H60 Q66 10 66 15 V20"/> <path d="M50 36 V67 M34 52 H66" stroke-width="7"/>',
  medo:
    '<circle cx="50" cy="50" r="38"/> <path d="M43 65 C42 51 58 51 58 66 C59 80 42 80 43 65Z"/> <circle cx="36" cy="40" r="6"/> <circle cx="64" cy="40" r="6"/> <path d="M28 28 L37 24 M63 24 L72 28"/>',
  mochila:
    '<path d="M21 84 V40 Q21 23 39 22 H60 Q79 23 79 40 V84 Q50 91 21 84Z M37 22 Q37 10 50 10 Q63 10 63 22"/> <rect x="31" y="50" width="38" height="25" rx="5"/> <path d="M32 57 H68"/>',
  musica:
    '<path d="M34 72 V26 L79 15 V62 M35 36 L78 25"/> <path d="M34 69 C24 62 11 69 13 79 C16 88 34 85 34 75Z M79 59 C69 53 56 59 58 69 C61 79 79 75 79 65Z" fill="currentColor" stroke="none"/>',
  nao:
    '<path d="M23 23 L77 77 M77 23 L23 77" stroke-width="9"/>',
  nervoso:
    '<circle cx="50" cy="50" r="38"/> <circle cx="36" cy="43" r="3.8" fill="currentColor" stroke="none"/> <circle cx="64" cy="43" r="3.8" fill="currentColor" stroke="none"/> <path d="M30 66 L38 60 L47 68 L55 60 L64 68 L70 63"/> <path d="M26 33 L37 30 M63 30 L74 33"/>',
  nos:
    '<path d="M12.78 37.73C12.78 23.86 33.22 23.86 33.22 37.73C33.22 51.6 12.78 51.6 12.78 37.73Z"/> <path d="M44.78 37.73C44.78 23.86 65.22 23.86 65.22 37.73C65.22 51.6 44.78 51.6 44.78 37.73Z"/> <path d="M8 77 Q8 56 23 56 Q38 56 38 77Z M41 77 Q41 56 55 56 Q70 56 70 77Z"/> <path d="M93 68H72M80 76 72 68 80 60" stroke-width="5.8"/>',
  obrigado:
    '<path d="M50 82.46C40.82 76.34 21.44 62.06 21.44 48.8C21.44 31.46 40.82 27.38 50 42.68C60.2 27.38 78.56 32.48 78.56 48.8C78.56 63.08 60.2 76.34 50 82.46Z"/> <path d="M50 8 V18 M27 15 L32 23 M73 15 L68 23"/>',
  oi:
    '<path d="M35 58V33C35 26 43 24 44 33V45V22C44 14 54 14 54 22V43V25C54 17 64 17 64 25V44V34C64 27 73 27 73 34V61C73 80 65 87 53 87C42 87 36 80 31 72L22 59C18 52 25 47 30 53L38 62"/> <path d="M12 31 Q5 43 10 56 M87 30 Q95 44 89 57"/>',
  onde:
    '<path d="M50 90 C38 75 20 53 20 35 C20 19 33 9 50 9 C67 9 80 20 80 36 C80 53 63 75 50 90Z"/> <path d="M40 31 Q40 21 50 21 Q61 21 61 31 Q61 38 50 42 V46"/> <circle cx="50" cy="56" r="2.8" fill="currentColor" stroke="none"/>',
  onibus:
    '<rect x="8" y="21" width="84" height="52" rx="8"/> <path d="M9 52 H91 M18 52 V31 H82 V52 M39 31 V52 M60 31 V52"/> <circle cx="27" cy="75" r="9" fill="currentColor" stroke="none"/> <circle cx="73" cy="75" r="9" fill="currentColor" stroke="none"/>',
  pao:
    '<path d="M11 66 C11 45 24 26 49 25 C74 23 89 40 90 60 Q91 73 79 75 H22 Q12 75 11 66Z"/> <path d="M26 37 Q32 43 33 52 M42 30 Q49 39 49 48 M61 31 Q66 37 67 47"/>',
  parar:
    '<path d="M34 11 H66 L89 34 V66 L66 89 H34 L11 66 V34Z"/> <path d="M31 50 H69" stroke-width="8"/>',
  pasta:
    '<path d="M13 16 H56 L68 24 V36 L56 43 H13Z M68 25 H79 V36 H68 M20 18 V41 M11 80 H56"/> <rect x="56" y="73" width="33" height="12" rx="4"/> <path d="M59 72 Q59 63 65 64 Q70 53 76 61 Q87 58 87 72"/>',
  patio:
    '<path d="M41 65 C24 70 15 56 22 45 C16 33 26 24 35 25 C38 10 59 9 65 23 C79 22 88 34 81 46 C89 62 71 71 58 64"/> <path d="M49 82 V57 L39 48 M49 62 L61 48 M13 85 Q29 82 48 84 Q66 86 86 82"/>',
  pergunta:
    '<path d="M29 33 C29 7 73 7 72 34 C72 48 50 50 49 64" stroke-width="7"/> <circle cx="49" cy="82" r="5" fill="currentColor" stroke="none"/>',
  pia:
    '<path d="M10 48 H90 Q87 79 51 79 Q15 79 10 48Z M48 47 V28 Q48 17 60 17 H72 V25 H64 M43 80 V89 H57 V80"/> <circle cx="50" cy="60" r="3.4" fill="currentColor" stroke="none"/>',
  'por-favor':
    '<path d="M10 76 L24 65 Q30 56 36 36 L41 19 Q43 12 48 16 Q51 18 50 26 V62 Q47 70 38 75 L27 87Z"/> <path d="M90 76 L76 65 Q70 56 64 36 L59 19 Q57 12 52 16 Q49 18 50 26 V62 Q53 70 62 75 L73 87Z"/> <path d="M18 68 L34 81 M82 68 L66 81"/>',
  professora:
    '<rect x="48" y="13" width="42" height="34" rx="2"/> <path d="M58 24 H79 M70 53 L79 39 M22 54 C19 44 17 32 27 26 Q39 19 47 32 M16 85 Q17 60 31 59 Q41 57 51 64 L65 53 L71 60 L52 77 L43 72 V85Z"/> <circle cx="33" cy="41" r="12"/>',
  quarto:
    '<path d="M11 29 V85 M89 45 V85 M11 63 H89 V75 H11 M18 59 V50 Q18 43 25 43 H37 Q43 43 43 49 V60 M48 62 V44 H70 Q85 44 88 58"/>',
  quero:
    '<path d="M10 72 L22 56 Q28 47 39 44 L60 37 Q68 35 68 41 Q68 45 62 48 L50 54 L71 53 Q81 53 80 59 Q80 63 72 65 L61 68 Q49 76 38 77 L28 86Z"/> <circle cx="76" cy="23" r="10" fill="currentColor" stroke="none"/>',
  recreio:
    '<circle cx="50" cy="50" r="38"/> <path d="M14 40 Q50 63 86 40 M14 61 Q50 38 86 61"/>',
  refeitorio:
    '<path d="M9 56 H91 M18 56 V84 M82 56 V84 M24 50 Q26 26 50 26 Q74 26 76 50Z M50 26 V20"/> <circle cx="50" cy="18" r="3.4" fill="currentColor" stroke="none"/>',
  rua:
    '<path d="M30 11 L10 89 M70 11 L90 89 M50 13 V25 M50 39 V53 M50 69 V86"/>',
  sabonete:
    '<rect x="13" y="47" width="69" height="33" rx="13"/> <path d="M21 60 Q29 52 43 54"/> <circle cx="66" cy="31" r="8"/> <circle cx="83" cy="17" r="5"/> <circle cx="46" cy="29" r="4"/>',
  sala:
    '<rect x="12" y="15" width="76" height="46" rx="3"/> <path d="M31 61 L23 87 M69 61 L77 87 M23 31 H57 M23 44 H46"/> <path d="M70 54 H81"/>',
  sim:
    '<path d="M13 53 L38 77 L86 20" stroke-width="9"/>',
  sinto:
    '<path d="M75 22 C57 4 28 11 17 31 C5 52 16 78 38 86 C61 94 87 77 88 52 Q89 40 83 30"/> <path d="M72 33.12C68.04 30.48 59.68 24.32 59.68 18.6C59.68 11.12 68.04 9.36 72 15.96C76.4 9.36 84.32 11.56 84.32 18.6C84.32 24.76 76.4 30.48 72 33.12Z" fill="currentColor" stroke="none"/> <circle cx="36" cy="45" r="3.8" fill="currentColor" stroke="none"/> <circle cx="63" cy="45" r="3.8" fill="currentColor" stroke="none"/> <path d="M34 65 H66"/>',
  suco:
    '<path d="M25 32 H76 L69 86 H32Z M28 50 Q38 45 50 50 Q63 55 74 49 M55 32 L63 11 H78"/>',
  tchau:
    '<path d="M39.89 69.62 27.76 48.61C24.37 42.73 30.12 37.17 35.32 44.25L41.14 54.33L29.99 35.01C26.11 28.29 34.51 23.44 38.39 30.16L48.58 47.8L39.84 32.68C35.97 25.96 44.37 21.11 48.25 27.83L57.46 43.79L52.61 35.39C49.22 29.51 56.78 25.14 60.17 31.02L73.27 53.71C82.48 69.67 79.16 79.43 69.07 85.25C59.83 90.58 51.4 87.61 43.32 83.32L29.45 76.76C22.7 72.82 26.15 65.22 33.26 67.84L44.35 71.52"/> <path d="M16 22 Q24 12 36 10 M64 15 Q81 20 87 34 M77 12 Q88 17 93 24"/>',
  toalha:
    '<path d="M10 18 H90 M23 18 H75 V86 Q49 90 23 86Z M24 69 H74 M24 77 H74 M29 19 Q34 28 33 41"/>',
  torneira:
    '<path d="M10 37 H45 Q64 37 64 55 V59 H52 V54 Q52 48 45 48 H10Z M31 36 V25 M20 24 H42"/> <path d="M52 69 V77 M64 69 V77 M57 82 V89"/>',
  triste:
    '<circle cx="50" cy="50" r="38"/> <circle cx="36" cy="43" r="3.8" fill="currentColor" stroke="none"/> <circle cx="64" cy="43" r="3.8" fill="currentColor" stroke="none"/> <path d="M31 72 Q50 55 66 69"/> <path d="M70 49 Q60 61 68 63 Q77 62 70 49Z" fill="currentColor" stroke="none"/>',
  tu:
    '<path d="M49.3 36.05C49.3 16.1 78.7 16.1 78.7 36.05C78.7 56 49.3 56 49.3 36.05Z"/> <path d="M38.8 84.35C38.8 67.55 46.15 59.15 64 59.15C81.85 59.15 89.2 67.55 89.2 84.35H38.8Z"/> <path d="M8 66H29M21 58 29 66 21 74" stroke-width="5.8"/>',
  vestir:
    '<path d="M32 15 Q50 33 68 15 L89 30 L77 47 L68 41 V86 H32 V41 L23 47 L11 30Z M36 17 Q49 43 64 17"/>',
  voce:
    '<path d="M49.3 36.05C49.3 16.1 78.7 16.1 78.7 36.05C78.7 56 49.3 56 49.3 36.05Z"/> <path d="M38.8 84.35C38.8 67.55 46.15 59.15 64 59.15C81.85 59.15 89.2 67.55 89.2 84.35H38.8Z"/> <path d="M8 66H29M21 58 29 66 21 74" stroke-width="5.8"/>',
  voces:
    '<path d="M33.78 37.73C33.78 23.86 54.22 23.86 54.22 37.73C54.22 51.6 33.78 51.6 33.78 37.73Z"/> <path d="M65.78 37.73C65.78 23.86 86.22 23.86 86.22 37.73C86.22 51.6 65.78 51.6 65.78 37.73Z"/> <path d="M29 77 Q29 56 44 56 Q59 56 59 77Z M62 77 Q62 56 76 56 Q91 56 91 77Z"/> <path d="M7 68H28M20 60 28 68 20 76" stroke-width="5.8"/>',
};

/** As placas de atendimento preferencial (bancos, filas, ônibus). */
export const DESENHOS_DAS_PLACAS: Record<string, string> = {
  idoso:
    '<circle cx="52" cy="19" r="9" fill="currentColor" stroke="none"/> <path d="M47 31 Q36 33 30 48 L27 59 L40 67 L41 87 M31 58 L23 74 L16 86 M43 34 L50 49 L64 54" stroke-width="6.6"/> <path d="M61 56 Q65 48 71 54 Q74 56 74 61 V88"/>',
  gestante:
    '<circle cx="47" cy="17" r="9" fill="currentColor" stroke="none"/> <path d="M39 29 C30 34 29 44 32 56 L30 69 Q28 74 31 76 H69 C76 73 74 60 67 51 Q62 45 55 43 L54 37 Q53 30 49 29"/> <path d="M40 40 L43 51 Q49 57 58 56 M37 77 V89 M58 77 L60 89" stroke-width="5.4"/>',
  'crianca-de-colo':
    '<circle cx="36" cy="19" r="10" fill="currentColor" stroke="none"/> <path d="M20 89 V53 Q20 35 33 34 Q43 34 48 42 M26 50 L40 62 Q48 68 61 61 L70 55 M21 74 Q34 84 49 76 V89"/> <circle cx="65" cy="38" r="9"/> <path d="M60 49 Q69 46 75 51 Q82 58 74 65 L59 76 Q47 82 39 72 M54 52 L48 59"/>',
  lactante:
    '<path d="M22 87 V58 Q22 42 34 39 M26 51 Q34 43 42 47 Q46 49 47 53 M29 56 Q33 67 47 70 Q59 74 71 66 M26 76 Q37 85 62 86 H80"/> <path d="M29 35 Q22 28 26 18 Q30 9 40 12 Q50 13 52 23 L55 28 L50 29 Q49 36 43 37 Q36 39 29 35Z"/> <circle cx="55" cy="53" r="7.8"/> <path d="M59 60 Q70 54 79 58 Q88 64 81 71 Q72 78 58 73 M51 63 Q47 66 43 63"/>',
  obeso:
    '<circle cx="50" cy="17" r="9" fill="currentColor" stroke="none"/> <path d="M40 31 Q28 32 23 46 Q18 58 20 66 M60 31 Q72 32 77 46 Q82 58 80 66 M36 39 Q34 46 30 53 Q20 74 38 76 L39 89 H46 L49 75 H51 L54 89 H61 L62 76 Q80 74 70 53 Q66 46 64 39"/>',
  cadeirante:
    '<circle cx="46" cy="15" r="9" fill="currentColor" stroke="none"/> <path d="M45 30 L47 53 H66 L78 76 H87 M46 40 H65" stroke-width="6.2"/> <path d="M32 45 C17 51 13 69 21 81 C33 99 60 94 66 74"/>',
  'mobilidade-reduzida':
    '<circle cx="42" cy="18" r="9" fill="currentColor" stroke="none"/> <path d="M41 31 L38 53 L26 73 L21 88 M38 54 L52 63 L52 85 H59 M43 34 L48 45 L63 50" stroke-width="6"/> <path d="M58 30 L72 34 M60 33 L60 50 L65 61 L69 51 L72 34 M61 48 L70 50 M65 61 L62 90"/>',
  cego:
    '<circle cx="39" cy="17" r="9" fill="currentColor" stroke="none"/> <path d="M38 30 L35 52 L22 72 L17 87 M35 52 L47 66 L50 85 M40 35 L49 45 L62 48" stroke-width="5.8"/> <path d="M61 47 L88 85 M86 85 L91 87"/>',
  'baixa-visao':
    '<path d="M8 43 Q25 22 45 22 Q64 22 81 41 M9 44 Q26 64 46 63"/> <circle cx="41" cy="43" r="12"/> <circle cx="41" cy="43" r="4.7" fill="currentColor" stroke="none"/> <circle cx="65" cy="57" r="16"/> <path d="M77 70 L90 84" stroke-width="6.3"/>',
  surdo:
    '<path d="M25 46 Q19 23 38 15 C52 9 68 16 73 29 Q78 41 70 51 M59 63 Q52 69 48 78 Q44 90 35 87 Q27 85 27 78 M36 39 Q35 26 48 26 Q62 26 61 40 M40 48 Q49 46 50 52"/> <path d="M15 85 L85 15" stroke-width="6"/>',
  autismo:
    '<path d="M29 35 C26 22 36 11 50 11 C64 11 74 23 71 35 Q65 28 50 28 Q35 28 29 35Z"/> <path d="M30 24 Q27 40 42 58 L69 88 L85 72 L61 48 Q47 34 41 28"/> <path d="M69 24 Q75 36 64 49 M48 65 L31 88 L15 73 L38 48"/> <path d="M47 61 L53 55 Q50 48 56 47 Q63 46 61 53 L67 48 M24 64 L29 69 Q35 65 36 72 Q36 77 31 76 L28 80" stroke-width="3.5"/>',
  'deficiencia-oculta':
    '<path d="M50 60 V90 M48 80 Q32 82 25 67 Q40 65 48 80Z M52 73 Q60 59 76 60 Q70 74 52 75"/> <path d="M44.31 15.75 L50.00 6.00 L55.69 15.75 L65.50 10.15 L65.56 21.44 L76.85 21.50 L71.25 31.31 L81.00 37.00 L71.25 42.69 L76.85 52.50 L65.56 52.56 L65.50 63.85 L55.69 58.25 L50.00 68.00 L44.31 58.25 L34.50 63.85 L34.44 52.56 L23.15 52.50 L28.75 42.69 L19.00 37.00 L28.75 31.31 L23.15 21.50 L34.44 21.44 L34.50 10.15Z"/> <circle cx="50" cy="37" r="15"/> <circle cx="46" cy="33" r="2.3" fill="currentColor" stroke="none"/> <circle cx="55" cy="37" r="2.3" fill="currentColor" stroke="none"/> <circle cx="47" cy="43" r="2.3" fill="currentColor" stroke="none"/>',
};
