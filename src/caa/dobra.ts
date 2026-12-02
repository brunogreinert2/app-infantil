// A DOBRA DA FILEIRA: quando a casa, no tamanho pedido (A+), não cabe na
// largura da tela, cada fileira da prancha se dobra em duas ou três linhas,
// na mesma ordem. Puro, para testar no Node (dobra.test.ts).

/**
 * Quantas casas por linha cabem e em quantas linhas cada fileira se dobra.
 * Dobra por igual (5 em 3+2, nunca 4+1): `porLinha` é o menor número que
 * ainda dá o mesmo total de dobras.
 */
export function dobrarFileiras(colunas: number, largura: number, lado: number, folga: number): { porLinha: number; dobras: number } {
  const cabem = Math.max(1, Math.floor((largura + folga) / (lado + folga)));
  if (cabem >= colunas) return { porLinha: colunas, dobras: 1 };
  const dobras = Math.ceil(colunas / cabem);
  return { porLinha: Math.ceil(colunas / dobras), dobras };
}

