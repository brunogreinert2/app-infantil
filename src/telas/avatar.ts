// O AVATAR DO PERFIL COMO PICTOGRAMA (rodada 4, 2026-12-04). Um lugar só para
// desenhar o avatar em toda tela: porta de entrada, barra, painel, Ajustes e o
// bichinho do labirinto. Perfil antigo guardado com emoji ganha o desenho que
// lhe corresponde (chaveDoAvatar); o que não tiver desenho sai como texto.

import { iconePicto } from '../caa/iconePicto';
import { svgDoPictograma } from '../caa/pictogramas';
import { chaveDoAvatar } from '../perfis/perfis';

export function temDesenho(avatar: string): boolean {
  return svgDoPictograma(chaveDoAvatar(avatar)) !== '';
}

/** Preenche `alvo` com o desenho do avatar (traço da cor do texto, sem moldura). */
export function comAvatar<T extends HTMLElement>(alvo: T, avatar: string): T {
  alvo.textContent = '';
  if (temDesenho(avatar)) alvo.appendChild(iconePicto(chaveDoAvatar(avatar), 'solto', 'desenho-avatar'));
  else alvo.textContent = avatar;
  return alvo;
}
