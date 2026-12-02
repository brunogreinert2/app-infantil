// A tela não apaga: pede o wake lock ao abrir, repede ao voltar ao app e
// no toque seguinte se o lock caiu; sem suporte, não quebra nada.

import { describe, expect, it } from 'vitest';
import { manterTelaAcesa } from './telaAcesa';

function cenario(falhar = false) {
  const ouvintes = new Map<string, Set<() => void>>();
  const doc = {
    visibilityState: 'visible',
    addEventListener: (t: string, f: () => void) => {
      if (!ouvintes.has(t)) ouvintes.set(t, new Set());
      ouvintes.get(t)!.add(f);
    },
    removeEventListener: (t: string, f: () => void) => ouvintes.get(t)?.delete(f),
  };
  const travas: { released: boolean; soltar: () => void }[] = [];
  let pedidos = 0;
  const nav = {
    wakeLock: {
      request: async () => {
        pedidos++;
        if (falhar) throw new Error('NotAllowedError');
        let aoSoltar = () => {};
        const t = {
          released: false,
          release: async () => t.soltar(),
          addEventListener: (_: 'release', f: () => void) => (aoSoltar = f),
          soltar: () => {
            t.released = true;
            aoSoltar();
          },
        };
        travas.push(t);
        return t;
      },
    },
  };
  const disparar = (t: string) => ouvintes.get(t)?.forEach((f) => f());
  return { doc: doc as unknown as Document, nav, travas, disparar, pedidos: () => pedidos, ouvintes };
}

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('manterTelaAcesa', () => {
  it('pede o lock ao abrir e não pede de novo à toa', async () => {
    const c = cenario();
    manterTelaAcesa(c.nav, c.doc);
    await tick();
    c.disparar('pointerdown');
    await tick();
    expect(c.pedidos()).toBe(1);
  });

  it('repede ao voltar ao app depois que o sistema soltou', async () => {
    const c = cenario();
    manterTelaAcesa(c.nav, c.doc);
    await tick();
    c.travas[0].soltar();
    c.disparar('visibilitychange');
    await tick();
    expect(c.pedidos()).toBe(2);
    expect(c.travas[1].released).toBe(false);
  });

  it('se o pedido falhou, o próximo toque tenta de novo', async () => {
    const c = cenario(true);
    manterTelaAcesa(c.nav, c.doc);
    await tick();
    c.disparar('pointerdown');
    await tick();
    expect(c.pedidos()).toBe(2);
  });

  it('desligar solta o lock e para de ouvir', async () => {
    const c = cenario();
    const desligar = manterTelaAcesa(c.nav, c.doc);
    await tick();
    desligar();
    expect(c.travas[0].released).toBe(true);
    expect(c.ouvintes.get('pointerdown')?.size ?? 0).toBe(0);
  });

  it('navegador sem suporte: nada quebra', () => {
    const c = cenario();
    expect(() => manterTelaAcesa({}, c.doc)()).not.toThrow();
  });
});
