import { describe, expect, it } from 'vitest';
import { RAZAO_LARGA, medirGrade, type Espaco } from './medidas';

const ZOOMS = [1, 1.25, 1.5, 2, 2.5, 3];
// a essencial: 5 colunas, 30 casas (6 fileiras)
const iphone: Espaco = { colunas: 5, casas: 30, largura: 366, altura: 430, folga: 8, zoom: 1 };
const notebook: Espaco = { colunas: 5, casas: 30, largura: 1870, altura: 840, folga: 8, zoom: 1 };

function degraus(e: Espaco) {
  const base = medirGrade(e).altura;
  return ZOOMS.map((zoom) => medirGrade({ ...e, zoom, alturaNoZoom1: base }));
}

describe('medirGrade', () => {
  it('zoom 1 no iPhone: as 5 colunas da prancha, cabendo na largura', () => {
    const m = medirGrade(iphone);
    expect(m.colunas).toBe(5);
    expect(5 * m.largura + 4 * 8).toBeLessThanOrEqual(366);
  });

  it('zoom 1 no notebook: a casa alarga e a grade ocupa a tela', () => {
    const m = medirGrade(notebook);
    expect(m.colunas).toBe(5);
    expect(m.largura).toBeGreaterThan(m.altura);
    expect(m.largura).toBeLessThanOrEqual(Math.ceil(m.altura * RAZAO_LARGA));
    expect(6 * m.altura + 5 * 8).toBeLessThanOrEqual(840);
  });

  it('nunca passa da largura da tela, em nenhum degrau', () => {
    for (const e of [iphone, notebook, { ...iphone, largura: 296 }]) {
      for (const m of degraus(e)) expect(m.colunas * m.largura + (m.colunas - 1) * 8).toBeLessThanOrEqual(e.largura);
    }
  });

  it('o A+ só aumenta: a altura da casa nunca diminui de um degrau ao próximo', () => {
    for (const e of [iphone, notebook]) {
      const d = degraus(e);
      for (let i = 1; i < d.length; i++) expect(d[i].altura).toBeGreaterThanOrEqual(d[i - 1].altura);
    }
  });

  it('o A+ no notebook mantém as 5 colunas', () => {
    expect(degraus(notebook).map((m) => m.colunas)).toEqual([5, 5, 5, 5, 5, 5]);
  });

  it('o A+ no iPhone perde colunas por igual, nunca volta a ganhar', () => {
    const c = degraus(iphone).map((m) => m.colunas);
    expect(c[0]).toBe(5);
    for (let i = 1; i < c.length; i++) expect(c[i]).toBeLessThanOrEqual(c[i - 1]);
    expect(c[c.length - 1]).toBeLessThan(5);
  });

  it('tela estreita demais no zoom 1: perde coluna em vez de casa menor que 48', () => {
    const m = medirGrade({ ...iphone, colunas: 8, largura: 296 });
    expect(m.largura).toBeGreaterThanOrEqual(48);
    expect(m.colunas).toBeLessThan(8);
  });
});
