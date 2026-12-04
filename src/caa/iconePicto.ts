// O PICTOGRAMA COMO ÍCONE fora da prancha (2026-12-02, pedido do Bruno: uma
// identidade só). Onde antes havia emoji do sistema — que muda de cara em cada
// aparelho — fica o desenho da prancha, com a mesma moldura:
//   - 'pasta': fundo azul-marinho e traço branco, como as pastas da prancha
//     (SINTO, COMIDA…). É o jeito dos TEMAS nos jogos: o mesmo botão que abre
//     a prancha-filha.
//   - uma categoria: fundo da cor da categoria e traço #111, como uma casa.
//   - 'solto' (2026-12-03): só o traço, na cor do texto de quem o usa, sem
//     moldura. É o dos botões pequenos da barra (aparência, alfinete) e do
//     título: segue o tema do app, e o contraste é o do próprio texto.

import { CORES_CAA, TINTA_CAA } from './cores';
import type { CategoriaCaa } from './modelo';
import { svgDoPictograma } from './pictogramas';

export type JeitoDoIcone = 'pasta' | 'solto' | CategoriaCaa;

export function iconePicto(chave: string, jeito: JeitoDoIcone = 'pasta', classe = ''): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = `icone-picto${jeito === 'pasta' || jeito === 'solto' ? ` ${jeito}` : ''}${classe ? ` ${classe}` : ''}`;
  if (jeito !== 'pasta' && jeito !== 'solto') {
    span.style.setProperty('--cor-icone', CORES_CAA[jeito]);
    span.style.setProperty('--tinta-icone', TINTA_CAA);
  }
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = svgDoPictograma(chave, 7); // desenho nosso, nunca texto de fora
  return span;
}
