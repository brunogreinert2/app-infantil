// Tela sempre acesa enquanto o app está aberto — como no Pedra Angular
// (app-leitura, src/lib/useWakeLock.ts). Screen Wake Lock API, nativa e
// 100% local: Chrome/Android e Safari do iPhone (iOS 16.4+; no app
// instalado na tela de início, iOS 18.4+).
//
// O sistema solta o lock sozinho quando o app sai de cena (aba trocada,
// tela bloqueada); ao voltar, pedimos de novo. Além disso, se o pedido
// falhar ou o lock cair, o próximo toque da criança pede de novo — o
// Safari às vezes só concede depois de um gesto. Sem suporte ou com
// economia de bateria ligada: silêncio, nada quebra.

interface TravaDeTela {
  released: boolean;
  release(): Promise<void>;
  addEventListener(tipo: 'release', fn: () => void): void;
}

interface NavegadorComWakeLock {
  wakeLock?: { request(tipo: 'screen'): Promise<TravaDeTela> };
}

/** Liga a tela acesa. Devolve uma função que desliga (útil nos testes). */
export function manterTelaAcesa(
  nav: NavegadorComWakeLock = navigator as unknown as NavegadorComWakeLock,
  doc: Document = document,
): () => void {
  const wakeLock = nav.wakeLock;
  if (!wakeLock) return () => {};

  let trava: TravaDeTela | null = null;
  let pedindo = false;
  let ativo = true;

  const temTrava = (): boolean => trava !== null && !trava.released;

  const pedir = async (): Promise<void> => {
    if (!ativo || pedindo || temTrava() || doc.visibilityState !== 'visible') return;
    pedindo = true;
    try {
      const nova = await wakeLock.request('screen');
      if (!ativo) {
        void nova.release().catch(() => {});
        return;
      }
      trava = nova;
      nova.addEventListener('release', () => {
        if (trava === nova) trava = null;
      });
    } catch {
      trava = null; // ex.: economia de bateria — respeitar o sistema
    } finally {
      pedindo = false;
    }
  };

  const aoMudarVisibilidade = (): void => void pedir();
  const aoTocar = (): void => void pedir();

  doc.addEventListener('visibilitychange', aoMudarVisibilidade);
  doc.addEventListener('pointerdown', aoTocar, { capture: true, passive: true });
  void pedir();

  return () => {
    ativo = false;
    doc.removeEventListener('visibilitychange', aoMudarVisibilidade);
    doc.removeEventListener('pointerdown', aoTocar, { capture: true });
    void trava?.release().catch(() => {});
    trava = null;
  };
}
