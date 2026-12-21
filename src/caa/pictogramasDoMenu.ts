// OS DESENHOS DO MENU (2026-12-03, pedido do Bruno: «os ícones dos menus ainda
// são emoticons do sistema; é primordial que sejam pictogramas»).
//
// Mesmo traço da prancha (caixa 100 × 100, traço da cor do texto, cheios em
// currentColor). Ficam FORA de PICTOGRAMAS, como os jogos: não são palavra de
// prancha, não aparecem no editor nem nas cartas. A primeira versão foi feita à
// mão no código; o refino veio do ChatGPT, pela mesma chave.
//
// Rodada 3 do ChatGPT (2026-12-04): os 15 do menu refeitos e 13 desenhos
// novos para as capas dos livros. As versões para pintar, com as partes
// nomeadas, moram em ./colorir/ com o mesmo nome.

export const DESENHOS_DO_MENU: Record<string, string> = {
  // Ferramentas da leitura e da pintura, no mesmo traço das abas.
  'quebra-peca': '<path d="M12 35H36C30 28 30 11 44 11S58 28 52 35H76V58C84 51 96 54 96 66S84 81 76 74V90H52C59 79 54 68 44 68S29 79 36 90H12Z"/>',
  'ler-voz': '<path d="M10 36H26L48 16V84L26 64H10Z M64 34Q78 50 64 66 M76 21Q101 50 76 79"/>',
  'sem-voz': '<path d="M10 36H26L48 16V84L26 64H10Z M65 37L90 63M90 37L65 63"/>',
  'pausar-voz': '<path d="M33 20V80M67 20V80" stroke-width="16"/>',
  'parar-voz': '<rect x="22" y="22" width="56" height="56" rx="5" fill="currentColor"/>',
  'regua-leitura': '<path d="M8 65L65 8L92 35L35 92Z M22 51L34 63 M38 35L46 43 M53 20L65 32"/>',
  'balde-tinta': '<path d="M12 51L46 17L79 50L45 84Z M13 51H77 M45 40L20 14 M85 62C67 85 100 85 85 62Z"/>',
  'trocar-tinta': '<path d="M10 41L40 11L69 40L39 70Z M11 41H68 M39 32L19 10 M12 86H84M71 74L84 86L71 97 M82 44C63 70 101 70 82 44Z"/>',
  'pincel-tinta': '<path d="M37 56L78 12Q89 4 91 18L52 67Z M37 56Q20 51 19 70Q18 80 9 85Q51 94 52 67Z"/>',
  'borracha-tinta': '<path d="M9 57L56 10L90 44L49 85H36Z M32 34L66 68 M48 85H91"/>',
  'desfazer-tinta': '<path d="M36 15L12 39L36 63M14 39H60C95 39 95 84 60 84H38"/>',
  'escolher-parte': '<path d="M34 18H15V90H85V18H66 M34 11H66V28H34Z M31 56L45 69L69 43"/>',
  // a calculadora
  calculadora:
    '<path d="M29 8 h42 q10 0 10 10 v64 q0 10 -10 10 h-42 q-10 0 -10 -10 v-64 q0 -10 10 -10Z M33 19 h34 q3 0 3 3 v12 q0 3 -3 3 h-34 q-3 0 -3 -3 v-12 q0 -3 3 -3Z"/> <path d="M28.6 51 A4.4 4.4 0 1 1 37.4 51 A4.4 4.4 0 1 1 28.6 51Z M45.6 51 A4.4 4.4 0 1 1 54.4 51 A4.4 4.4 0 1 1 45.6 51Z M62.6 51 A4.4 4.4 0 1 1 71.4 51 A4.4 4.4 0 1 1 62.6 51Z M28.6 65 A4.4 4.4 0 1 1 37.4 65 A4.4 4.4 0 1 1 28.6 65Z M45.6 65 A4.4 4.4 0 1 1 54.4 65 A4.4 4.4 0 1 1 45.6 65Z M62.6 65 A4.4 4.4 0 1 1 71.4 65 A4.4 4.4 0 1 1 62.6 65Z M28.6 79 A4.4 4.4 0 1 1 37.4 79 A4.4 4.4 0 1 1 28.6 79Z M45.6 79 A4.4 4.4 0 1 1 54.4 79 A4.4 4.4 0 1 1 45.6 79Z M62.6 79 A4.4 4.4 0 1 1 71.4 79 A4.4 4.4 0 1 1 62.6 79Z" fill="currentColor" stroke="none"/>',
  // a pasta Alfabetos: A B C
  letras:
    '<path d="M7 73 L18 27 L29 73 M11 58 H25 M40 50 V27 H48 C62 27 62 50 48 50 H40 V73 H49 C65 73 65 50 49 50 H48 M92 32 C84 20 71 27 71 49 C71 70 82 81 92 68" stroke-width="6.5"/>',
  // a pasta Números: 1 2 3
  numeros:
    '<path d="M8 37 L19 27 V73 M10 73 H27 M38 38 C39 22 59 23 59 38 C59 48 46 59 38 73 H59 M71 32 C82 19 99 32 89 45 Q85 50 78 50 C100 50 93 85 70 69" stroke-width="6.5"/>',
  // o Alfabeto Grego (Ωα)
  'alfabeto-grego':
    '<path d="M8 73 H21 C4 58 6 27 28 27 C50 27 52 58 35 73 H48 M91 41 C85 64 79 73 70 73 C55 73 55 41 70 41 C82 41 83 65 92 73" stroke-width="6.5"/>',
  // o Alfabeto Cirílico (Жж, 2026-12-09): o Jê, a letra que mais diz «cirílico»
  'alfabeto-cirilico':
    '<path d="M7 27 L26 50 L7 73 M49 27 L30 50 L49 73 M28 27 V73 M59 41 L74 57 L59 73 M95 41 L80 57 L95 73 M77 41 V73" stroke-width="6.5"/>',
  // os Ajustes: a engrenagem
  ajustes:
    '<path d="M79.94 41.98 L91.30 42.35 L91.30 57.65 L79.94 58.02 L76.85 65.50 L84.61 73.79 L73.79 84.61 L65.50 76.85 L58.02 79.94 L57.65 91.30 L42.35 91.30 L41.98 79.94 L34.50 76.85 L26.21 84.61 L15.39 73.79 L23.15 65.50 L20.06 58.02 L8.70 57.65 L8.70 42.35 L20.06 41.98 L23.15 34.50 L15.39 26.21 L26.21 15.39 L34.50 23.15 L41.98 20.06 L42.35 8.70 L57.65 8.70 L58.02 20.06 L65.50 23.15 L73.79 15.39 L84.61 26.21 L76.85 34.50Z M36 50 A14 14 0 1 1 64 50 A14 14 0 1 1 36 50Z"/>',
  // Ler o Mundo
  mundo:
    '<path d="M50 9 A41 41 0 0 0 9 50 H32 C32 31 39 15 50 9Z M32 50 C32 31 39 15 50 9 C61 15 68 31 68 50Z M50 9 A41 41 0 0 1 91 50 H68 C68 31 61 15 50 9Z M50 91 A41 41 0 0 1 9 50 H32 C32 69 39 85 50 91Z M32 50 C32 69 39 85 50 91 C61 85 68 69 68 50Z M50 91 A41 41 0 0 0 91 50 H68 C68 69 61 85 50 91Z"/>',
  // a prancha de comunicação: um balão de fala com as casas dentro
  prancha:
    '<path d="M22 10 H78 Q90 10 90 22 V63 Q90 75 78 75 H46 L25 91 V75 H22 Q10 75 10 63 V22 Q10 10 22 10Z M31 21 h10 q3 0 3 3 v10 q0 3 -3 3 h-10 q-3 0 -3 -3 v-10 q0 -3 3 -3Z M59 21 h10 q3 0 3 3 v10 q0 3 -3 3 h-10 q-3 0 -3 -3 v-10 q0 -3 3 -3Z M31 48 h10 q3 0 3 3 v10 q0 3 -3 3 h-10 q-3 0 -3 -3 v-10 q0 -3 3 -3Z"/> <path d="M59 48 h10 q3 0 3 3 v10 q0 3 -3 3 h-10 q-3 0 -3 -3 v-10 q0 -3 3 -3Z" fill="currentColor" stroke="none"/>',
  // deixar o menu sempre aberto
  alfinete:
    '<path d="M31 10 h38 q5 0 5 5 v3 q0 5 -5 5 h-38 q-5 0 -5 -5 v-3 q0 -5 5 -5Z M37 23 H63 V40 C63 49 78 50 78 62 H22 C22 50 37 49 37 40Z"/> <path d="M46.5 62 H53.5 L52.5 84 L50 94 L47.5 84Z" fill="currentColor" stroke="none"/>',
  // Minhas pinturas: um quadro na moldura
  pinturas:
    '<path d="M16 14 h68 q8 0 8 8 v56 q0 8 -8 8 h-68 q-8 0 -8 -8 v-56 q0 -8 8 -8Z M19 25 h62 q0 0 0 0 v50 q0 0 0 0 h-62 q0 0 0 0 v-50 q0 0 0 0Z M19 70 L40 45 L57 65 L66 55 L81 71 V75 H19Z"/> <path d="M56.5 40 A6.5 6.5 0 1 1 69.5 40 A6.5 6.5 0 1 1 56.5 40Z" fill="currentColor" stroke="none"/>',
  // o Historinhas
  'arco-iris':
    '<path d="M12 66 C12 5 88 5 88 66 Q84 64 83 65 Q81 57 77 56 C71 24 29 24 23 56 Q19 57 17 65 Q16 64 12 66Z M23 56 C29 24 71 24 77 56 Q70 54 66 61 C64 37 36 37 34 61 Q30 54 23 56Z M12 66 Q16 64 17 65 Q19 57 23 56 Q30 54 34 61 L35 64 C46 65 45 80 35 80 H15 C6 80 5 70 12 66Z M88 66 Q84 64 83 65 Q81 57 77 56 Q70 54 66 61 L65 64 C54 65 55 80 65 80 H85 C94 80 95 70 88 66Z"/>',
  // a Área dos adultos
  cadeado:
    '<path d="M29 40 V30 A21 21 0 0 1 71 30 V40Z M28 40 h44 q11 0 11 11 v28 q0 11 -11 11 h-44 q-11 0 -11 -11 v-28 q0 -11 11 -11Z"/> <path d="M46 67 A9 9 0 1 1 54 67 L55 75 Q55 77 53 77 H47 Q45 77 45 75Z" fill="currentColor" stroke="none"/>',
  // todas as anotações: as folhas empilhadas
  anotacoes:
    '<path d="M30 22 H22 Q16 22 16 28 V85 Q16 91 22 91 H65 Q71 91 71 85 V78 H36 Q30 78 30 72Z M36 9 h42 q6 0 6 6 v57 q0 6 -6 6 h-42 q-6 0 -6 -6 v-57 q0 -6 6 -6Z"/> <path d="M42 28 H72 M42 43 H72 M42 58 H61"/>',
  // Fazer uma folha
  impressora:
    '<path d="M27 33 V11 H73 V33Z M27 70 H17 Q8 70 8 61 V42 Q8 33 17 33 H83 Q92 33 92 42 V61 Q92 70 83 70 H73 V56 H27Z M27 56 h46 q0 0 0 0 v33 q0 0 0 0 h-46 q0 0 0 0 v-33 q0 0 0 0Z"/> <path d="M38 72 H62"/> <path d="M74.2 45 A3.8 3.8 0 1 1 81.8 45 A3.8 3.8 0 1 1 74.2 45Z" fill="currentColor" stroke="none"/>',
  // Novo: o brilho de quatro pontas
  brilho:
    '<path d="M47 11 Q50 0 53 11 C58 35 65 42 89 47 Q100 50 89 53 C65 58 58 65 53 89 Q50 100 47 89 C42 65 35 58 11 53 Q0 50 11 47 C35 42 42 35 47 11Z" fill="currentColor" stroke="none"/>',
  // Continuar
  continuar:
    '<path d="M21 16 Q21 6 30 11 L84 44 Q94 50 84 56 L30 89 Q21 94 21 84Z" fill="currentColor" stroke="none"/>',

  // --- as CAPAS dos livros que não acharam desenho na prancha
  // A Raposa e a Cegonha, A Raposa e as Uvas
  raposa:
    '<path d="M19 45 Q14 28 15 10 Q31 17 38 30 Q25 33 19 45Z M81 45 Q86 28 85 10 Q69 17 62 30 Q75 33 81 45Z M19 45 Q25 33 38 30 Q50 27 62 30 Q75 33 81 45 Q84 52 92 56 Q70 56 50 81 Q30 56 8 56 Q16 52 19 45Z M8 56 Q30 56 50 81 Q70 56 92 56 Q81 69 57 86 Q50 92 43 86 Q19 69 8 56Z"/> <path d="M31.8 49 A4.2 4.2 0 1 1 40.2 49 A4.2 4.2 0 1 1 31.8 49Z M59.8 49 A4.2 4.2 0 1 1 68.2 49 A4.2 4.2 0 1 1 59.8 49Z M42 76 C42 71 58 71 58 76 Q56 82 50 84 Q44 82 42 76Z" fill="currentColor" stroke="none"/>',
  // O Rato do Campo e o Rato da Cidade, Os Ratinhos e o Sino
  rato:
    '<path d="M20 49 C-4 42 7 11 23 12 Q39 12 40 32 Q25 36 20 49Z M80 49 C104 42 93 11 77 12 Q61 12 60 32 Q75 36 80 49Z M20 49 Q25 36 40 32 Q50 29 60 32 Q75 36 80 49 C86 67 63 87 50 88 C37 87 14 67 20 49Z"/> <path d="M44 76 Q50 80 56 76 M9 59 L31 64 M11 75 L31 72 M91 59 L69 64 M89 75 L69 72"/> <path d="M32.8 51 A4.2 4.2 0 1 1 41.2 51 A4.2 4.2 0 1 1 32.8 51Z M58.8 51 A4.2 4.2 0 1 1 67.2 51 A4.2 4.2 0 1 1 58.8 51Z M43 66 A7 5 0 1 1 57 66 A7 5 0 1 1 43 66Z" fill="currentColor" stroke="none"/>',
  // A Formiga e a Pomba; a pasta Primeiras Aventuras
  formiga:
    '<path d="M59 53 C68 34 90 40 92 58 C95 73 71 79 59 64 Q62 58 59 53Z M42 48 Q54 43 59 53 Q62 58 59 64 Q51 73 37 61 Q42 56 42 48Z M42 48 Q42 56 37 61 C27 69 8 63 8 50 C8 29 41 23 42 48Z"/> <path d="M18 34 Q17 22 9 19 M30 32 Q32 18 42 15 M39 63 L30 82 H24 M49 68 V85 H43 M56 66 L66 82 H72 M10 55 Q16 58 20 55"/> <path d="M18.2 45 A3.8 3.8 0 1 1 25.8 45 A3.8 3.8 0 1 1 18.2 45Z" fill="currentColor" stroke="none"/>',
  // (a outra metade da Formiga e a Pomba)
  pomba:
    '<path d="M44 38 Q35 23 40 9 Q53 24 60 26 Q51 32 44 38Z M19 40 L6 49 L20 55Z M19 40 C22 32 34 28 44 38 C30 54 43 65 61 58 L93 66 L83 85 L62 73 C37 85 23 70 20 55Z M44 38 Q51 32 60 26 Q74 18 84 10 Q85 24 75 34 L83 33 Q80 49 61 58 C43 65 30 54 44 38Z"/> <path d="M25.5 45 A3.5 3.5 0 1 1 32.5 45 A3.5 3.5 0 1 1 25.5 45Z" fill="currentColor" stroke="none"/>',
  // O Corvo e o Jarro, O Rouxinol e o Imperador
  passaro:
    '<path d="M20 30 L7 37 L20 43Z M20 43 V30 C20 10 48 6 57 26 C61 36 65 42 73 46 L93 38 Q84 72 49 73 Q20 72 20 43Z M40 53 C34 39 50 35 65 54 Q48 67 40 53Z"/> <path d="M42 72 L40 86 M56 73 L54 86 M26 86 H71"/> <path d="M29.8 30 A4.2 4.2 0 1 1 38.2 30 A4.2 4.2 0 1 1 29.8 30Z" fill="currentColor" stroke="none"/>',
  // O Galo e a Pérola
  galo:
    '<path d="M29 39 C11 29 17 9 33 20 C33 3 50 4 54 19 C68 6 79 19 67 34 Q46 20 29 39Z M28 58 C10 72 21 88 33 79 Q36 69 28 58Z M29 39 Q16 41 9 56 Q17 54 28 58Z M29 39 Q46 20 67 34 C85 47 73 65 90 81 Q79 84 69 79 L61 91 L49 82 Q40 89 30 90 L33 79 Q36 69 28 58Z"/> <path d="M39.3 46 A4.7 4.7 0 1 1 48.7 46 A4.7 4.7 0 1 1 39.3 46Z" fill="currentColor" stroke="none"/>',
  // A Rainha das Abelhas
  abelha:
    '<path d="M41 41 C24 14 51 4 57 26 L51 41Z M51 41 L57 26 C69 3 94 23 68 43 Q62 41 51 41Z M41 41 C3 37 3 83 41 83 Q51 62 41 41Z M51 41 Q62 41 68 43 Q78 62 68 81 Q62 83 51 83 Q62 62 51 41Z"/> <path d="M15 68 Q21 71 25 67 M21 45 L10 35 M30 42 L23 27"/> <path d="M41 41 H51 Q62 62 51 83 H41 Q51 62 41 41Z M68 43 C90 49 90 75 68 81 Q78 62 68 43Z" fill="currentColor"/> <path d="M83 56 L95 62 L83 68Z M23.9 56 A4.1 4.1 0 1 1 32.1 56 A4.1 4.1 0 1 1 23.9 56Z" fill="currentColor" stroke="none"/>',
  // O Ganso de Ouro
  ganso:
    '<path d="M23 22 L8 30 Q12 37 24 34Z M23 22 C24 5 48 4 50 21 C52 38 39 48 50 54 Q73 56 92 46 C89 72 74 90 50 90 C29 90 18 77 22 58 L29 35 L24 34Z M43 69 Q51 61 74 65 C64 83 43 79 43 69Z"/> <path d="M32.3 22 A3.7 3.7 0 1 1 39.7 22 A3.7 3.7 0 1 1 32.3 22Z" fill="currentColor" stroke="none"/>',
  // Os Três Porquinhos
  porco:
    '<path d="M15 47 Q6 35 10 15 Q26 15 34 25 Q20 31 15 47Z M85 47 Q94 35 90 15 Q74 15 66 25 Q80 31 85 47Z M15 47 Q20 31 34 25 Q50 19 66 25 Q80 31 85 47 C94 73 76 87 50 87 C24 87 6 73 15 47Z M30 63 A20 14 0 1 1 70 63 A20 14 0 1 1 30 63Z"/> <path d="M30.8 41 A4.2 4.2 0 1 1 39.2 41 A4.2 4.2 0 1 1 30.8 41Z M60.8 41 A4.2 4.2 0 1 1 69.2 41 A4.2 4.2 0 1 1 60.8 41Z M39.3 63 A3.7 3.7 0 1 1 46.7 63 A3.7 3.7 0 1 1 39.3 63Z M53.3 63 A3.7 3.7 0 1 1 60.7 63 A3.7 3.7 0 1 1 53.3 63Z" fill="currentColor" stroke="none"/>',
  // Cachinhos e os Três Ursos
  urso:
    '<path d="M17 42 C-4 25 23 1 34 23 Q22 28 17 42Z M83 42 C104 25 77 1 66 23 Q78 28 83 42Z M17 42 Q22 28 34 23 Q50 16 66 23 Q78 28 83 42 C94 73 76 87 50 87 C24 87 6 73 17 42Z M31 63 A19 15 0 1 1 69 63 A19 15 0 1 1 31 63Z"/> <path d="M44 68 Q50 72 56 68"/> <path d="M27.8 42 A4.2 4.2 0 1 1 36.2 42 A4.2 4.2 0 1 1 27.8 42Z M63.8 42 A4.2 4.2 0 1 1 72.2 42 A4.2 4.2 0 1 1 63.8 42Z M42 57 C42 53 58 53 58 57 Q57 62 50 64 Q43 62 42 57Z" fill="currentColor" stroke="none"/>',
  // a pasta Entre Bosques e Castelos
  castelo:
    '<path d="M10 89 V35 H34 V89Z M66 89 V35 H90 V89Z M6 35 L22 11 L38 35Z M62 35 L78 11 L94 35Z M34 54 H44 V44 H56 V54 H66 V89 H34Z M42 89 V73 A8 8 0 0 1 58 73 V89Z"/> <path d="M22 47 h0 q4 0 4 4 v7 q0 4 -4 4 h0 q-4 0 -4 -4 v-7 q0 -4 4 -4Z M78 47 h0 q4 0 4 4 v7 q0 4 -4 4 h0 q-4 0 -4 -4 v-7 q0 -4 4 -4Z" fill="currentColor" stroke="none"/>',
  // Sócrates e as Duas Cestas
  templo:
    '<path d="M8 34 L50 10 L92 34Z M13 34 h11 q0 0 0 0 v42 q0 0 0 0 h-11 q0 0 0 0 v-42 q0 0 0 0Z M34 34 h11 q0 0 0 0 v42 q0 0 0 0 h-11 q0 0 0 0 v-42 q0 0 0 0Z M55 34 h11 q0 0 0 0 v42 q0 0 0 0 h-11 q0 0 0 0 v-42 q0 0 0 0Z M76 34 h11 q0 0 0 0 v42 q0 0 0 0 h-11 q0 0 0 0 v-42 q0 0 0 0Z M10 76 h80 q2 0 2 2 v9 q0 2 -2 2 h-80 q-2 0 -2 -2 v-9 q0 -2 2 -2Z"/>',
  // Os Ratinhos e o Sino
  sino:
    '<path d="M41 24 V18 A9 9 0 0 1 59 18 V24 Q50 21 41 24Z M41 24 Q50 21 59 24 C78 31 71 54 81 65 H19 C29 54 22 31 41 24Z M18 65 h64 q6 0 6 6 v1 q0 6 -6 6 h-64 q-6 0 -6 -6 v-1 q0 -6 6 -6Z M37 78 A13 13 0 0 0 63 78Z"/>',
};

/** O nome de cada um, para a lista do «Pintar um pictograma». */
export const NOMES_DO_MENU: Record<string, string> = {
  calculadora: 'calculadora',
  letras: 'letras (ABC)',
  numeros: 'números (123)',
  'alfabeto-grego': 'alfabeto grego',
  'alfabeto-cirilico': 'alfabeto cirílico',
  ajustes: 'engrenagem',
  mundo: 'mundo',
  prancha: 'prancha de comunicação',
  alfinete: 'alfinete',
  pinturas: 'quadro',
  'arco-iris': 'arco-íris',
  cadeado: 'cadeado',
  anotacoes: 'folhas',
  impressora: 'impressora',
  brilho: 'brilho',
  continuar: 'continuar',
  abelha: 'abelha',
  castelo: 'castelo',
  formiga: 'formiga',
  galo: 'galo',
  ganso: 'ganso',
  passaro: 'pássaro',
  pomba: 'pomba',
  porco: 'porco',
  raposa: 'raposa',
  rato: 'rato',
  sino: 'sino',
  templo: 'templo',
  urso: 'urso',
};
