import { describe, expect, it } from 'vitest';
import { folhasDeGeometria, ladosEVertices } from './geometria';
import { folhaParaPintar } from './pintar';
import { ehDoProfessor } from './pedido';

describe('geometria básica', () => {
  it('lados e vértices de cada forma', () => {
    expect(ladosEVertices('triangulo')).toBe('3 lados · 3 vértices');
    expect(ladosEVertices('quadrado')).toBe('4 lados iguais · 4 vértices');
    expect(ladosEVertices('circulo')).toBe('Sem lados e sem vértices');
  });

  it('as quatro folhas saem em A4, e a de respostas só quando pedida', () => {
    for (const modelo of ['conhecer', 'contar', 'pintar', 'desenhar'] as const) {
      const folhas = folhasDeGeometria(modelo);
      expect(folhas).toHaveLength(1);
      expect(folhas[0].svg).toContain('viewBox="0 0 800 1131"');
    }
    const comRespostas = folhasDeGeometria('contar', true);
    expect(comRespostas.map(ehDoProfessor)).toEqual([false, true]);
  });

  it('no app, cada forma da folha vira uma parte para o balde', () => {
    const { svg } = folhaParaPintar(folhasDeGeometria('pintar')[0].svg);
    // 4 da legenda + 27 do desenho, fora o fundo
    expect((svg.match(/class="colorir-alvo"/g) ?? []).length).toBeGreaterThan(30);
  });
});
