// OS DESENHOS DOS TEMAS, REFEITOS NO CODEX/GPT (2026-12-02).
//
// Os 83 pictogramas que entraram com os temas de sempre (src/conteudo/assuntos.ts)
// foram desenhados aqui primeiro, depois redesenhados no ChatGPT/Codex com o
// pacote de C:\Claude\pictogramas-chatgpt\ (referência de estilo da prancha,
// mesma chave, viewBox 100 × 100, traço currentColor). Este arquivo só guarda
// o miolo de cada SVG; quem desenha é svgDoPictograma (pictogramas.ts).
//
// Para trocar um desenho: o SVG novo vai em C:\Claude\pictogramas-chatgpt\volta\
// com o nome da chave, e o miolo substitui a entrada daqui. A CHAVE não muda.

/** As palavras dos temas e as pastas: entram em PICTOGRAMAS. */
export const DESENHOS_DOS_TEMAS: Record<string, string> = {
  abacaxi:
    '<path d="M39 38 Q28 28 24 15 Q38 20 44 27 L49 8 Q57 14 58 27 Q68 16 77 15 Q73 28 63 38"/> <path d="M50 35 C30 35 23 48 24 65 C24 81 34 91 50 91 C68 91 78 78 77 61 C76 45 68 35 50 35Z"/> <path d="M33 52 L41 58 L49 51 M52 66 L60 72 L68 65 M34 73 L41 79 L48 73"/>',
  acessibilidade:
    '<circle cx="44" cy="17" r="9" fill="currentColor" stroke="none"/> <path d="M43 32 L46 54 H66 L78 77 H86"/> <path d="M45 40 H64"/> <path d="M32 46 C15 53 12 73 24 85 C38 98 62 91 66 73"/>',
  agricultor:
    '<path d="M25 53 L31 31 Q33 22 41 24 L49 28 L58 24 Q67 21 69 31 L76 53"/> <path d="M27 45 Q50 52 73 45 M25 53 Q48 61 76 53 C84 49 91 51 91 56 C90 66 73 71 50 71 C28 71 10 65 9 57 Q8 49 18 51Z"/> <path d="M39 20 Q34 16 35 10 Q43 11 46 20"/>',
  amarelo:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#ffd21f"/>',
  arvore:
    '<path d="M39 64 C25 69 11 61 12 48 Q12 35 25 32 C24 20 35 12 46 15 C54 5 72 11 73 25 C85 25 91 34 88 44 C96 59 80 71 65 64"/> <path d="M34 51 L43 62 Q43 78 36 89 H62 Q53 78 54 63 L65 48"/>',
  aviao:
    '<path d="M44 35 V21 C44 13 47 7 50 7 C54 7 57 14 57 21 V35 L90 56 V66 L57 53 V70 L69 81 V88 L50 82 L31 88 V81 L44 70 V53 L10 66 V56Z"/>',
  azul:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#1f5fd6"/>',
  balanco:
    '<path d="M10 89 L24 12 H76 L90 89 M35 14 V62 M65 14 V62"/> <rect x="28" y="62" width="44" height="10" rx="4"/>',
  banana:
    '<path d="M21 23 L29 20 L32 28 C36 49 56 64 77 62 Q85 61 90 57 L92 64 C79 81 59 86 40 78 C20 69 11 48 20 29Z"/> <path d="M21 23 L17 15 L24 12 L29 20 M26 45 Q37 69 63 71"/>',
  barco:
    '<path d="M9 61 H91 L77 79 H24Z M49 59 V12 M42 20 L17 51 H42Z M57 18 Q72 30 80 51 H57Z M12 89 Q20 82 28 87 T44 87 T60 87 T76 87 Q83 83 89 87"/>',
  barriga:
    '<path d="M29 11 L27 26 Q32 42 25 57 C20 69 21 78 26 89 M71 11 L73 26 Q68 42 75 57 C80 69 79 78 74 89 M27 26 Q50 33 73 26 M23 77 Q50 86 77 77"/> <circle cx="50" cy="61" r="3.6" fill="currentColor" stroke="none"/>',
  bicicleta:
    '<circle cx="23" cy="66" r="16"/> <circle cx="77" cy="66" r="16"/> <path d="M23 66 L38 40 L51 66 H23 M38 40 H66 L51 66 M78 66 L63 30 Q61 25 68 25 H74 M38 40 L34 31 M27 30 H43"/>',
  boca:
    '<path d="M8 48 C22 42 29 26 42 30 Q47 31 50 35 Q55 28 62 30 C73 31 81 44 92 48 Q77 76 51 77 Q25 77 8 48Z"/> <path d="M10 48 Q22 52 34 49 Q42 46 50 50 Q58 46 66 49 Q78 52 90 48"/>',
  bola:
    '<circle cx="50" cy="50" r="39"/> <path d="M50 35 L65 45 L59 63 H41 L35 45Z" fill="currentColor" stroke="none"/> <path d="M50 36 V21 L39 13 M64 45 L79 40 L85 31 M59 62 L69 75 L66 85 M41 62 L31 75 L34 85 M36 45 L21 40 L15 31"/>',
  bombeiro:
    '<path d="M17 59 Q18 32 38 25 M62 25 Q82 33 83 59 M38 28 V22 Q50 17 62 22 V28"/> <path d="M11 59 Q50 53 87 59 L92 66 Q77 68 71 76 Q46 68 13 70 Q7 70 8 65Z"/> <path d="M42 33 Q50 36 58 33 V42 Q58 48 50 52 Q42 48 42 42Z"/>',
  boneca:
    '<path d="M34 20 Q29 12 22 17 Q16 21 20 34 Q29 32 34 26 M66 20 Q71 12 78 17 Q84 21 80 34 Q72 33 66 26"/> <circle cx="50" cy="25" r="16"/> <path d="M35 22 Q46 24 52 16 Q58 23 65 23"/> <circle cx="44" cy="28" r="2.5" fill="currentColor" stroke="none"/> <circle cx="56" cy="28" r="2.5" fill="currentColor" stroke="none"/> <path d="M42 43 L33 49 L20 62 Q19 68 25 67 L37 59 L29 77 Q50 84 71 77 L63 59 L75 67 Q81 68 80 62 L67 49 L58 43Z M41 82 V91 H34 M59 82 V91 H66"/>',
  branco:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#ffffff"/>',
  cabeca:
    '<path d="M22 44 C18 26 31 11 49 11 C69 10 82 24 78 45 C88 44 85 61 77 62 C73 79 62 89 50 89 C37 88 26 78 23 62 C14 62 13 44 22 44Z"/> <path d="M22 44 Q28 36 29 29 Q46 36 57 22 Q63 34 78 39"/> <circle cx="38" cy="50" r="3.8" fill="currentColor" stroke="none"/> <circle cx="62" cy="50" r="3.8" fill="currentColor" stroke="none"/> <path d="M41 68 Q50 75 59 68"/>',
  cachorro:
    '<path d="M30 26 Q39 18 50 18 Q61 18 70 26 M26 53 C26 69 34 83 50 83 C66 83 74 69 74 53"/> <path d="M30 26 C22 22 12 32 9 47 C6 60 9 69 15 69 C23 70 26 59 29 45 Q32 33 30 26 Z"/> <path d="M70 26 C78 22 88 32 91 47 C94 60 91 69 85 69 C77 70 74 59 71 45 Q68 33 70 26 Z"/> <circle cx="39" cy="45" r="3.6" fill="currentColor" stroke="none"/> <circle cx="61" cy="45" r="3.6" fill="currentColor" stroke="none"/> <path d="M42 56 C42 51 58 51 58 56 Q58 61 50 65 Q42 61 42 56Z" fill="currentColor" stroke="none"/> <path d="M50 64 V68 M40 69 Q45 74 50 68 Q55 74 60 69"/>',
  cadeira:
    '<path d="M25 85 V16 Q25 13 29 13 H38 V51 H73 Q78 51 78 56 V61 H26 M35 62 V85 M71 62 V85 M26 30 H38"/>',
  caminhao:
    '<rect x="7" y="24" width="49" height="43" rx="3"/> <path d="M56 36 H70 Q74 36 77 40 L92 56 V68 H86 M56 67 H66 M73 39 V54 H89"/> <circle cx="24" cy="72" r="9" fill="currentColor" stroke="none"/> <circle cx="76" cy="72" r="9" fill="currentColor" stroke="none"/>',
  carrinho:
    '<path d="M22 56 L32 40 Q36 35 44 35 H58 Q64 35 68 41 L77 54 L87 58 Q92 60 92 66 V72 H83 M63 73 H46 M26 72 H19 V61 Q19 57 22 56Z M24 55 H75 M50 36 V54"/> <circle cx="36" cy="73" r="8" fill="currentColor" stroke="none"/> <circle cx="73" cy="73" r="8" fill="currentColor" stroke="none"/> <path d="M18 64 C11 63 13 48 14 37 Q15 29 8 27"/>',
  carteiro:
    '<rect x="10" y="26" width="80" height="49" rx="4"/> <path d="M12 29 L44 53 Q50 57 56 53 L88 29 M13 72 L36 53 M87 72 L64 53"/>',
  cavalo:
    '<path d="M18 87 Q25 72 26 54 L14 59 Q16 46 28 35 L17 37 Q21 24 38 21 Q38 15 40 8 Q50 12 54 22 C62 22 67 28 70 35 L86 51 Q92 58 87 65 L84 69 Q78 76 68 71 L58 66 Q54 77 59 88"/> <path d="M38 22 Q42 29 53 30"/> <circle cx="59" cy="38" r="3.6" fill="currentColor" stroke="none"/> <circle cx="78" cy="57" r="3.4" fill="currentColor" stroke="none"/>',
  chuva:
    '<path d="M25 53 C8 53 8 31 24 29 C25 14 44 10 54 22 C64 15 78 21 79 33 C94 33 95 53 80 53Z"/> <path d="M30 65 L23 76 M52 65 L45 76 M74 65 L67 76 M37 81 L33 88 M60 81 L56 88"/>',
  coelho:
    '<path d="M32 49 C23 36 18 13 26 9 C35 4 44 29 45 43 Q50 41 55 43 C56 29 65 4 74 9 C82 13 77 36 68 49 C76 55 80 64 78 74 C76 86 64 91 50 91 C36 91 24 86 22 74 C20 64 24 55 32 49Z"/> <circle cx="39" cy="61" r="4" fill="currentColor" stroke="none"/> <circle cx="61" cy="61" r="4" fill="currentColor" stroke="none"/> <path d="M43 70 Q50 67 57 70 Q56 75 50 78 Q44 75 43 70Z" fill="currentColor" stroke="none"/> <path d="M41 80 Q46 84 50 78 Q54 84 59 80"/>',
  cores:
    '<path d="M48 11 C26 11 10 27 10 50 C10 74 28 89 48 89 C61 89 64 80 59 72 C53 63 58 56 68 58 C80 61 91 55 90 44 C88 24 69 11 48 11Z"/> <circle cx="30" cy="39" r="5.6" fill="currentColor" stroke="none"/> <circle cx="49" cy="27" r="5.6" fill="currentColor" stroke="none"/> <circle cx="69" cy="34" r="5.6" fill="currentColor" stroke="none"/> <circle cx="26" cy="59" r="5.6" fill="currentColor" stroke="none"/>',
  cozinha:
    '<rect x="16" y="40" width="68" height="49" rx="5"/> <rect x="26" y="61" width="48" height="19" rx="3"/> <path d="M17 54 H83 M24 39 V34 M69 39 V34 M34 39 H61 M34 38 Q31 35 31 29 V26 H64 V29 Q64 34 61 38 M28 26 H67 M42 18 Q38 13 43 8 M54 18 Q50 13 55 8"/> <circle cx="29" cy="47" r="2.3" fill="currentColor" stroke="none"/> <circle cx="40" cy="47" r="2.3" fill="currentColor" stroke="none"/>',
  cozinheiro:
    '<path d="M30 36 C14 35 15 17 28 15 Q33 14 37 17 C41 6 57 5 63 16 C81 8 91 31 71 36 V46 H30Z M31 37 H69"/> <path d="M32 47 V58 C23 53 24 69 32 68 C35 82 43 89 51 89 C62 88 68 80 70 68 C78 68 79 54 70 58 V47"/> <circle cx="42" cy="59" r="3.2" fill="currentColor" stroke="none"/> <circle cx="59" cy="59" r="3.2" fill="currentColor" stroke="none"/> <path d="M43 74 Q50 79 58 74"/>',
  dentista:
    '<path d="M46 28 C31 18 16 23 17 43 C18 57 23 76 29 84 C34 91 39 83 41 72 C43 61 48 58 52 69 C56 82 60 91 66 82 C73 69 79 49 77 37 Q76 28 68 25 M46 28 Q53 32 59 31"/> <path d="M73 8 Q74 19 85 21 Q75 23 73 33 Q71 23 61 21 Q71 19 73 8Z"/>',
  diversidade:
    '<circle cx="28" cy="28" r="16"/> <path d="M72 11 L89 43 H55Z"/> <path d="M13 58 H44 V88 H13Z"/> <path d="M72 54 L78 66 L91 68 L81 77 L83 90 L72 84 L60 90 L62 77 L52 68 L66 66Z"/>',
  equidade:
    '<circle cx="20" cy="23" r="7"/> <circle cx="50" cy="23" r="7"/> <circle cx="80" cy="23" r="7"/> <path d="M11 85 V47 Q11 37 20 37 Q29 37 29 47 V85 M41 72 V47 Q41 37 50 37 Q59 37 59 47 V72 M71 59 V47 Q71 37 80 37 Q89 37 89 47 V59"/> <path d="M36 85 V72 H65 V59 H94 V85 M7 85 H94"/>',
  estrela:
    '<path d="M50 9 L62 36 L91 39 L69 59 L75 89 L50 74 L25 89 L31 59 L9 39 L38 36Z"/>',
  exclusao:
    '<circle cx="41" cy="42" r="31"/> <circle cx="31" cy="31" r="6" fill="currentColor" stroke="none"/> <circle cx="51" cy="32" r="6" fill="currentColor" stroke="none"/> <circle cx="30" cy="51" r="6" fill="currentColor" stroke="none"/> <circle cx="51" cy="53" r="6" fill="currentColor" stroke="none"/> <circle cx="81" cy="66" r="4.6" stroke-width="3.4"/> <circle cx="68" cy="82" r="4.6" stroke-width="3.4"/>',
  flor:
    '<path d="M39 25 C32 10 52 4 57 18 C70 10 80 27 66 34 C79 42 68 58 56 50 C52 65 33 60 36 46 C20 50 15 31 29 26 Q34 24 39 25Z"/> <circle cx="48" cy="34" r="6"/> <path d="M48 57 V90 M47 81 Q29 82 24 67 Q40 66 47 81Z M50 72 Q58 59 72 60 Q68 72 50 74"/>',
  gato:
    '<path d="M19 49 Q16 35 17 15 Q29 20 38 30 Q50 26 62 30 Q72 20 83 15 Q84 34 81 49 C88 67 74 84 50 85 C26 84 12 67 19 49Z"/> <circle cx="37" cy="48" r="4" fill="currentColor" stroke="none"/> <circle cx="63" cy="48" r="4" fill="currentColor" stroke="none"/> <path d="M43 58 Q50 55 57 58 Q55 63 50 66 Q45 63 43 58Z" fill="currentColor" stroke="none"/> <path d="M50 65 V70 M40 71 Q45 75 50 70 Q55 75 60 71"/> <path d="M8 55 L28 59 M8 71 L28 66 M92 55 L72 59 M92 71 L72 66"/>',
  igualdade:
    '<path d="M18 16 q6 0 12 4 q4 2 8 -2 l7 -5 q6 10 17 15 l14 4 q8 2 8 11 H17 v-21 q0 -6 1 -6Z"/> <path d="M18 59 q6 0 12 4 q4 2 8 -2 l7 -5 q6 10 17 15 l14 4 q8 2 8 11 H17 v-21 q0 -6 1 -6Z"/>',
  inclusao:
    '<circle cx="50" cy="50" r="40"/> <circle cx="36" cy="30" r="7" fill="currentColor" stroke="none"/> <circle cx="50" cy="50" r="7" fill="currentColor" stroke="none"/> <circle cx="71" cy="55" r="7" fill="currentColor" stroke="none"/> <circle cx="45" cy="73" r="7" fill="currentColor" stroke="none"/> <circle cx="61" cy="31" r="8.3" stroke-width="5.6"/> <circle cx="28" cy="53" r="8.3" stroke-width="5.6"/>',
  integracao:
    '<circle cx="50" cy="50" r="41"/> <circle cx="34" cy="32" r="6" fill="currentColor" stroke="none"/> <circle cx="54" cy="27" r="6" fill="currentColor" stroke="none"/> <circle cx="27" cy="52" r="6" fill="currentColor" stroke="none"/> <circle cx="36" cy="72" r="6" fill="currentColor" stroke="none"/> <circle cx="62" cy="56" r="18"/> <circle cx="55" cy="53" r="4.6" stroke-width="3.4"/> <circle cx="69" cy="59" r="4.6" stroke-width="3.4"/>',
  ioio:
    '<path d="M33 9 V40"/> <path d="M51 35 C34 31 21 44 21 61 C21 79 33 90 48 87"/> <ellipse cx="56" cy="61" rx="24" ry="27"/> <circle cx="56" cy="61" r="6.5" fill="currentColor" stroke="none"/>',
  janela:
    '<rect x="15" y="15" width="70" height="67" rx="3"/> <path d="M50 16 V81 M16 49 H84 M9 87 H91"/>',
  joelho:
    '<path d="M26 12 L24 44 Q23 60 38 67 L73 89 M51 12 L49 39 Q48 44 54 48 L87 68"/> <path d="M31 46 Q31 56 42 59"/>',
  laranja:
    '<circle cx="49" cy="58" r="32"/> <path d="M48 26 Q47 18 44 12 M50 25 Q57 7 76 12 Q71 26 50 25Z"/> <circle cx="28" cy="59" r="2.7" fill="currentColor" stroke="none"/> <circle cx="34" cy="69" r="2.7" fill="currentColor" stroke="none"/> <circle cx="39" cy="56" r="2.7" fill="currentColor" stroke="none"/>',
  leao:
    '<path d="M50 13 C57 4 68 7 71 17 C82 13 90 21 86 32 C98 37 96 48 89 54 C98 63 90 74 80 74 C81 87 70 93 60 86 C53 96 43 94 38 86 C27 93 17 85 19 74 C7 73 4 63 11 54 C2 46 5 36 15 32 C11 21 20 13 30 17 C34 7 43 6 50 13Z"/> <path d="M29 42 C26 32 33 28 40 34 Q50 30 60 34 C68 28 74 34 71 42 C77 60 67 75 50 76 C33 75 23 60 29 42Z"/> <circle cx="40" cy="47" r="3.5" fill="currentColor" stroke="none"/> <circle cx="60" cy="47" r="3.5" fill="currentColor" stroke="none"/> <path d="M43 55 Q50 52 57 55 Q55 61 50 63 Q45 61 43 55Z" fill="currentColor" stroke="none"/> <path d="M50 62 V66 M42 66 Q46 70 50 66 Q54 70 58 66"/>',
  limao:
    '<path d="M22 41 C30 28 53 22 68 29 Q75 33 81 30 C88 27 92 34 88 40 Q85 44 85 50 C83 67 61 79 44 77 Q32 77 24 69 Q20 65 15 67 C7 69 5 59 11 55 Q17 52 22 41Z"/> <path d="M47 30 Q45 13 63 10 Q65 23 54 29 M28 49 Q34 40 43 39"/>',
  lua:
    '<path d="M63 12 C42 4 20 18 13 40 C5 67 26 88 50 88 Q76 89 89 65 C72 72 55 66 47 53 C37 36 46 19 63 12Z"/>',
  mao:
    '<path d="M27 53 V28 C27 19 38 18 39 27 V45 V16 C39 7 51 7 52 16 V43 V20 C52 10 64 10 65 20 V45 V29 C65 20 77 20 78 29 V62 C78 82 68 91 51 91 C39 91 31 84 25 74 L13 55 C8 46 17 40 23 47 L33 59"/>',
  marrom:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#8a5126"/>',
  melancia:
    '<path d="M10 31 L91 25 C94 53 76 78 55 80 C32 83 14 64 10 31Z"/> <path d="M12 41 C25 81 73 86 91 36"/> <path d="M31 42 l3 6 M50 41 v7 M70 39 l-3 7"/>',
  mesa:
    '<rect x="9" y="30" width="82" height="12" rx="3"/> <path d="M18 43 V84 H26 V43 M74 43 V84 H82 V43 M27 51 H73"/>',
  morango:
    '<path d="M34 29 C18 28 13 39 17 53 C21 69 41 89 50 91 C61 88 80 68 84 51 C87 37 79 28 66 29"/> <path d="M49 24 Q47 13 54 9 M50 25 Q40 18 29 18 L36 31 L26 38 Q39 40 49 32 Q55 41 66 43 L61 32 L74 29 Q64 21 50 25Z"/> <circle cx="34" cy="51" r="2.7" fill="currentColor" stroke="none"/> <circle cx="52" cy="51" r="2.7" fill="currentColor" stroke="none"/> <circle cx="67" cy="56" r="2.7" fill="currentColor" stroke="none"/> <circle cx="43" cy="65" r="2.7" fill="currentColor" stroke="none"/> <circle cx="55" cy="75" r="2.7" fill="currentColor" stroke="none"/>',
  moto:
    '<circle cx="21" cy="68" r="13"/> <circle cx="79" cy="68" r="13"/> <path d="M12 46 L26 43 L34 47 H42 Q45 34 55 34 Q62 34 66 41 L59 51 H34Z"/> <path d="M34 52 L40 64 H54 L62 52Z" fill="currentColor" stroke="none"/> <path d="M22 67 L35 55 M28 72 H55 Q62 72 65 66 M79 67 L66 34 L61 24 H52"/> <path d="M69 37 Q74 32 79 34 V42 Q73 43 69 40Z"/>',
  motorista:
    '<circle cx="50" cy="50" r="39"/> <circle cx="50" cy="51" r="8"/> <path d="M13 40 Q31 39 43 47 M57 47 Q69 39 87 40 M43 55 Q32 49 14 50 M57 55 Q68 49 86 50 M45 58 L43 87 M55 58 L57 87"/>',
  nariz:
    '<path d="M44 12 C44 31 39 45 31 55 C21 67 25 81 38 81 Q44 81 49 76 Q56 84 64 81 C76 79 80 67 71 58 Q63 50 62 39"/> <path d="M34 71 Q38 67 42 71 M57 71 Q61 67 66 71"/>',
  nuvem:
    '<path d="M27 73 C3 73 4 43 24 42 C24 27 36 19 48 22 Q60 23 66 34 C79 29 90 38 87 50 C98 58 91 73 78 73Z"/>',
  olho:
    '<path d="M7 50 Q25 25 50 25 Q75 25 93 50 Q75 75 50 75 Q25 75 7 50Z"/> <circle cx="50" cy="50" r="18"/> <circle cx="50" cy="50" r="8" fill="currentColor" stroke="none"/>',
  orelha:
    '<path d="M24 47 C18 27 29 12 46 10 C65 7 80 19 79 38 C79 54 69 62 60 71 Q53 78 51 84 C47 94 30 94 28 81"/> <path d="M36 39 C33 25 49 19 59 28 C65 33 64 42 59 49 Q55 54 48 57 M39 46 Q52 46 50 56 Q49 62 43 65"/>',
  padeiro:
    '<path d="M32 39 Q19 37 22 26 Q25 16 36 20 C39 8 56 6 63 17 C78 11 86 29 73 36 Q70 39 66 39 V49 H32Z M34 40 H64"/> <path d="M12 77 C15 61 35 55 52 55 C69 54 86 61 89 75 Q91 85 79 86 H23 Q10 86 12 77Z"/> <path d="M33 65 L38 73 M49 62 L55 70 M65 63 L71 71"/>',
  pato:
    '<path d="M75 31 C74 18 64 13 54 16 C40 20 36 35 43 46 C34 53 22 54 11 47 C10 66 24 82 46 84 C67 86 80 75 80 64 Q80 56 71 48 Q68 44 71 41"/> <path d="M74 31 Q82 35 91 32 Q90 43 72 42"/> <circle cx="63" cy="28" r="3.7" fill="currentColor" stroke="none"/> <path d="M28 64 Q41 68 56 58 C58 69 43 78 28 64Z"/>',
  peixe:
    '<path d="M9 51 C22 30 40 23 57 31 Q67 35 74 44 L91 31 Q88 49 91 70 L74 58 C58 79 31 83 9 51Z"/> <path d="M34 32 Q49 51 34 70"/> <circle cx="26" cy="48" r="3.8" fill="currentColor" stroke="none"/> <path d="M51 54 Q52 45 63 44 Q61 53 51 54Z"/>',
  pertencimento:
    '<path d="M50 89 C33 78 9 59 9 36 C9 16 32 7 45 23 L50 29 L55 23 C68 7 91 16 91 36 C91 59 67 78 50 89Z"/> <circle cx="39" cy="44" r="7"/> <circle cx="61" cy="44" r="7"/> <path d="M28 63 Q29 55 39 55 Q46 55 50 60 Q54 55 61 55 Q71 55 72 63"/>',
  peteca:
    '<path d="M28 56 Q22 44 22 30 L27 32 L25 18 Q37 23 42 34"/> <path d="M36 58 Q31 39 45 21 L46 29 Q52 15 66 9 Q69 25 62 37 L57 37 L57 44"/> <path d="M42 62 Q48 45 61 38 L60 45 Q73 32 89 32 Q83 48 75 51 L68 50 L70 55 Q61 61 49 66Z"/> <path d="M28 55 L53 71 L47 79 L22 64Z"/> <path d="M22 64 L47 80 C39 94 25 94 16 84 Q10 74 22 64Z" fill="currentColor" stroke="none"/>',
  piao:
    '<path d="M44 29 V18 Q44 13 50 13 Q56 13 56 18 V29 M20 47 C21 35 35 28 50 28 C67 28 80 36 81 47 C79 59 64 72 54 80 L52 87 Q50 92 47 87 L45 80 Q24 62 20 47Z M21 47 Q50 60 80 47 M29 62 Q50 70 72 61"/>',
  pipa:
    '<path d="M44 9 L77 34 L48 74 L16 36Z M44 10 L48 73 M18 36 L76 34 M48 74 Q55 83 64 79 Q74 74 83 88"/> <path d="M58 81 L52 89 L51 81Z M71 78 L74 68 L78 75Z" fill="currentColor" stroke="none"/>',
  porta:
    '<path d="M14 90 H86 M23 88 V12 H77 V88 M32 89 V21 H68 V89"/> <circle cx="58" cy="57" r="3.5" fill="currentColor" stroke="none"/>',
  preto:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#111111"/>',
  rio:
    '<path d="M31 10 C16 24 26 35 47 42 C71 50 69 59 49 68 Q29 77 22 90 M62 10 C45 21 53 27 70 35 C95 46 89 62 73 71 Q58 80 54 90"/> <path d="M36 26 Q38 32 46 34 M61 80 L65 77 M38 82 L43 77"/>',
  rosa:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#ff8fc0"/>',
  segregacao:
    '<circle cx="34" cy="35" r="26"/> <circle cx="25" cy="26" r="6" fill="currentColor" stroke="none"/> <circle cx="44" cy="26" r="6" fill="currentColor" stroke="none"/> <circle cx="24" cy="44" r="6" fill="currentColor" stroke="none"/> <circle cx="43" cy="45" r="6" fill="currentColor" stroke="none"/> <circle cx="74" cy="72" r="18"/> <circle cx="67" cy="70" r="4.6" stroke-width="3.4"/> <circle cx="81" cy="74" r="4.6" stroke-width="3.4"/>',
  sofa:
    '<path d="M16 52 V39 Q16 23 32 23 H68 Q84 23 84 39 V52 M50 25 V53"/> <path d="M25 55 Q25 44 16 44 Q8 44 8 54 V68 Q8 75 16 75 H84 Q92 75 92 68 V54 Q92 44 84 44 Q75 44 75 55 V61 H25Z M18 76 V84 M82 76 V84"/>',
  telhado:
    '<path d="M25 34 H75 L92 71 Q86 80 77 71 Q68 80 59 71 Q50 80 41 71 Q32 80 23 71 Q15 79 8 71Z"/> <path d="M55 33 V16 H69 V33 M34 45 L23 71 M44 45 L41 71 M56 45 L59 71 M66 45 L77 71"/>',
  temas:
    '<rect x="13" y="13" width="32" height="32" rx="5"/> <rect x="55" y="13" width="32" height="32" rx="5"/> <rect x="13" y="55" width="32" height="32" rx="5"/> <rect x="55" y="55" width="32" height="32" rx="5"/> <circle cx="29" cy="29" r="6" fill="currentColor" stroke="none"/> <path d="M71 21 L79 35 H63Z" fill="currentColor" stroke="none"/> <rect x="23" y="65" width="12" height="12" rx="2" fill="currentColor" stroke="none"/> <path d="M71 81 C54 71 64 61 71 68 C78 61 88 71 71 81Z" fill="currentColor" stroke="none"/>',
  trem:
    '<path d="M11 61 V43 Q11 38 16 38 H53 V21 H82 V65 H16 Q11 65 11 61Z M49 21 H85 M19 37 V25 H30 V37 M17 25 H32"/> <rect x="60" y="29" width="15" height="16" rx="2"/> <circle cx="23" cy="72" r="6.5" fill="currentColor" stroke="none"/> <circle cx="46" cy="72" r="6.5" fill="currentColor" stroke="none"/> <circle cx="71" cy="72" r="6.5" fill="currentColor" stroke="none"/> <path d="M9 85 H90"/>',
  uva:
    '<path d="M48 32 Q48 18 58 11 M53 23 Q62 7 80 13 Q72 29 53 23Z"/> <path d="M35 33 C22 22 10 40 20 50 Q23 54 28 54 M61 33 C74 23 87 39 77 50 Q74 54 70 54"/> <circle cx="48" cy="42" r="12"/> <circle cx="34" cy="62" r="12"/> <circle cx="61" cy="62" r="12"/> <path d="M36 75 Q36 88 48 89 Q61 88 60 75"/>',
  vaca:
    '<path d="M32 27 Q21 23 23 10 Q31 19 39 20 M68 27 Q79 23 77 10 Q69 19 61 20"/> <path d="M26 37 Q17 28 7 34 Q11 48 24 49 M74 37 Q83 28 93 34 Q89 48 76 49"/> <path d="M30 66 C23 57 22 43 26 32 C30 22 41 20 50 21 C60 20 70 22 74 32 C78 43 77 57 70 66"/> <path d="M46 21 C47 34 57 39 62 34 Q66 29 63 24 Q56 20 46 21Z" fill="currentColor" stroke="none"/> <circle cx="37" cy="46" r="3.9" fill="currentColor" stroke="none"/> <circle cx="63" cy="46" r="3.9" fill="currentColor" stroke="none"/> <path d="M50 60 C64 60 74 64 74 73 C74 83 63 89 50 89 C37 89 26 83 26 73 C26 64 36 60 50 60Z"/> <circle cx="39" cy="73" r="3.5" fill="currentColor" stroke="none"/> <circle cx="61" cy="73" r="3.5" fill="currentColor" stroke="none"/>',
  verde:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#2e9e3e"/>',
  vermelho:
    '<path d="M34 29 C34 18 38 9 47 11 C56 12 55 24 62 26 C68 28 74 18 81 23 C89 30 75 39 81 45 C87 50 95 51 91 60 C88 69 76 64 71 70 C66 75 73 86 62 89 C52 92 49 78 42 79 C35 79 28 91 20 84 C12 77 26 66 21 60 C17 55 7 57 8 47 C9 37 22 41 27 38 Q34 37 34 29Z" fill="#e0262b"/>',
  // o símbolo da ONU, a mais (pedido do Bruno): a cadeira de rodas segue em ACESSIBILIDADE
  'acessibilidade-onu':
    '<path d="M14 29 A42 42 0 0 1 86 29 M92 49 A42 42 0 0 1 81 78 M63 90 A42 42 0 0 1 37 90 M19 78 A42 42 0 0 1 8 49"/> <path d="M13 42 Q50 61 87 42 M30 81 L50 52 L70 81"/> <circle cx="50" cy="30" r="10.8"/> <circle cx="10" cy="39" r="4.9" stroke-width="3.6"/> <circle cx="90" cy="39" r="4.9" stroke-width="3.6"/> <circle cx="28" cy="85" r="4.9" stroke-width="3.6"/> <circle cx="72" cy="85" r="4.9" stroke-width="3.6"/>',
};

/** Os seis jogos da tela Jogos: entram em ICONES_DOS_JOGOS. */
export const DESENHOS_DOS_JOGOS: Record<string, string> = {
  'jogo-caca':
    '<circle cx="41" cy="41" r="28"/> <path d="M61 62 L66 58 L88 80 Q94 87 86 91 Q83 92 79 87L58 66Z"/> <path d="M25 49 L46 28 Q50 24 54 28 Q58 32 54 36 L33 57 Q29 61 25 57 Q21 53 25 49Z"/> <circle cx="28" cy="31" r="2.8" fill="currentColor" stroke="none"/> <circle cx="48" cy="53" r="2.8" fill="currentColor" stroke="none"/>',
  'jogo-contas':
    '<path d="M13 28 H42 M27 14 V42 M58 28 H87 M16 59 L39 82 M39 59 L16 82 M58 64 H87 M58 78 H87"/>',
  'jogo-cruzadinha':
    '<path d="M46 10 H66 V35 H86 V55 H66 V88 H46 V55 H9 V35 H46Z"/> <path d="M46 25 H66 M46 35 H66 M46 55 H66 M46 71 H66 M46 35 V55 M66 35 V55 M27 35 V55"/> <rect x="10" y="36" width="16" height="18" rx="0" fill="currentColor" stroke="none"/>',
  'jogo-labirinto':
    '<path d="M10 32 V11 H89 V89 H67 M49 89 H11 V50 M29 11 V40 H48 V25 M67 11 V42 H88 M11 69 H30 V55 M49 89 V69 H70 V55 H48"/> <circle cx="18" cy="41" r="3.3" fill="currentColor" stroke="none"/>',
  'jogo-memoria':
    '<path d="M41 73 L24 77 Q20 78 19 73 L9 29 Q8 24 13 23 L42 16 Q47 15 49 20 L51 26"/> <path d="M38 55 Q28 51 24 43 C22 36 29 34 33 39 Q35 33 40 35"/> <rect x="42" y="27" width="47" height="57" rx="5"/> <path d="M65 68 Q53 60 52 52 C51 44 61 42 65 50 C70 42 79 44 79 51 Q79 58 65 68Z" fill="currentColor" stroke="none"/>',
  'jogo-sudoku':
    '<rect x="11" y="11" width="78" height="78" rx="4"/> <path d="M37 12 V88 M63 12 V88 M12 37 H88 M12 63 H88"/> <circle cx="24" cy="24" r="6" fill="currentColor" stroke="none"/> <path d="M50 43 L57 56 H43Z" fill="currentColor" stroke="none"/> <rect x="70" y="70" width="12" height="12" rx="1" fill="currentColor" stroke="none"/>',
};
