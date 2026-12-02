// O TAMANHO DAS CASAS DA PRANCHA NA TELA. Puro, para testar no Node
// (medidas.test.ts); quem mede a tela é ajustarLado, em telaPrancha.ts.
//
// Pedidos do Bruno, 2026-12-02:
//   - a prancha usa a TELA TODA: no notebook (e na TV de 50" da sala) sobrava
//     muito espaço dos lados, porque a casa era sempre quadrada e a altura
//     mandava. Agora a casa pode ser mais larga que alta (até RAZAO_LARGA).
//   - com A+, nada de rolagem para os lados, e a grade fica UNIFORME: a
//     tentativa anterior dobrava cada fileira de 5 em 3+2, e a prancha ficava
//     3, 2, 3, 2… Quando as casas não cabem mais na largura, a grade perde
//     colunas e as casas seguem na mesma ordem de leitura.
//
// Planejamento motor (regra 1 em modelo.ts): no tamanho normal (zoom 1) as
// colunas são as da prancha sempre que a casa tiver pelo menos MINIMO de
// largura. Só o A+ (ou uma tela estreita demais) muda o número de colunas.

/** alvo de toque mínimo (px) */
export const MINIMO = 48;
/** a casa pode ser até este tanto mais larga que alta */
export const RAZAO_LARGA = 2.6;
/** e até este tanto mais alta que larga (1 / 0,8 = 1,25) antes de perder coluna */
export const RAZAO_ALTA = 0.8;

export interface Medidas {
  /** colunas que vão para a tela */
  colunas: number;
  /** largura e altura de cada casa, em px inteiros */
  largura: number;
  altura: number;
}

export interface Espaco {
  /** colunas da prancha */
  colunas: number;
  /** quantas casas */
  casas: number;
  /** largura disponível para a grade */
  largura: number;
  /** altura disponível para a grade, sem rolar */
  altura: number;
  /** espaço entre as casas */
  folga: number;
  /** 1 = cabe na tela; maior = A+ */
  zoom: number;
  /** a altura da casa no zoom 1 (o A+ cresce a partir dela) */
  alturaNoZoom1?: number;
}

const larguraCom = (e: Espaco, c: number) => (e.largura - e.folga * (c - 1)) / c;

export function medirGrade(e: Espaco): Medidas {
  if (e.zoom <= 1) {
    // cabe na tela: as colunas da prancha, enquanto a casa tiver MINIMO
    let c = Math.max(1, e.colunas);
    while (c > 1 && larguraCom(e, c) < MINIMO) c--;
    const fileiras = Math.max(1, Math.ceil(e.casas / c));
    const w = larguraCom(e, c);
    const porAltura = (e.altura - e.folga * (fileiras - 1)) / fileiras;
    // nunca mais alta que larga (tablet em pé: a casa não vira um poste)
    const h = Math.max(MINIMO, Math.min(porAltura, w));
    return arredondar(c, Math.min(w, h * RAZAO_LARGA), h);
  }
  // A+: a casa fica mais ALTA a cada degrau; a largura acompanha enquanto
  // houver colunas que caibam, e depois a grade perde colunas por igual
  const alta = Math.max(MINIMO, e.alturaNoZoom1 ?? MINIMO) * e.zoom;
  let c = Math.max(1, e.colunas);
  while (c > 1 && larguraCom(e, c) < alta * RAZAO_ALTA) c--;
  const w = Math.min(larguraCom(e, c), alta * RAZAO_LARGA);
  const h = Math.min(alta, w / RAZAO_ALTA);
  return arredondar(c, w, h);
}

function arredondar(colunas: number, largura: number, altura: number): Medidas {
  return { colunas, largura: Math.floor(largura), altura: Math.floor(altura) };
}
