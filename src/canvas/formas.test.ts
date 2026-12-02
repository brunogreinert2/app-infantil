import { describe, expect, it } from 'vitest';
import leao from '../conteudo/assets/colecao01-leao.svg?raw';
import {
  ORDEM_DAS_FORMAS,
  caixaDoArrasto,
  caixaNoPonto,
  caminhoDaForma,
  colocarFormas,
  formasValidas,
  proximoIdDeForma,
  type Forma,
} from './formas';
import { contornoPreto } from '../impressao/folhaPintada';

const quadrado: Forma = { id: 'forma-1', tipo: 'quadrado', x: 100, y: 100, w: 200, h: 200 };
const estrela: Forma = { id: 'forma-2', tipo: 'estrela', x: 400, y: 100, w: 200, h: 190, frente: true };

describe('formas geométricas na pintura', () => {
  it('toda forma tem um caminho fechado', () => {
    for (const tipo of ORDEM_DAS_FORMAS) expect(caminhoDaForma(tipo, 0, 0, 100, 100)).toMatch(/^M.*Z$/);
  });

  it('o triângulo tem 3 cantos, o hexágono 6 e a estrela 10', () => {
    const cantos = (d: string) => d.split(/[ML]/).filter(Boolean).length;
    expect(cantos(caminhoDaForma('triangulo', 0, 0, 100, 100))).toBe(3);
    expect(cantos(caminhoDaForma('hexagono', 0, 0, 100, 100))).toBe(6);
    expect(cantos(caminhoDaForma('estrela', 0, 0, 100, 100))).toBe(10);
  });

  it('quadrado e círculo não deformam ao arrastar; retângulo segue o dedo', () => {
    expect(caixaDoArrasto('quadrado', 10, 10, 110, 50)).toEqual({ x: 10, y: 10, w: 100, h: 100 });
    expect(caixaDoArrasto('circulo', 110, 110, 10, 90)).toEqual({ x: 10, y: 10, w: 100, h: 100 });
    expect(caixaDoArrasto('retangulo', 10, 10, 110, 50)).toEqual({ x: 10, y: 10, w: 100, h: 40 });
  });

  it('um toque sem arrastar põe uma forma de bom tamanho centrada no ponto', () => {
    const c = caixaNoPonto('quadrado', 500, 350, 1000, 700);
    expect(c.x + c.w / 2).toBeCloseTo(500);
    expect(c.y + c.h / 2).toBeCloseTo(350);
    expect(c.w).toBeGreaterThan(100);
  });

  it('as de trás entram logo depois do fundo; as da frente, no fim', () => {
    const svg = colocarFormas(leao, [quadrado, estrela]);
    const fimDoFundo = svg.indexOf('</rect>', svg.indexOf('id="regiao-fundo"')) + '</rect>'.length;
    expect(svg.indexOf('id="forma-1"')).toBe(fimDoFundo + '<path '.length);
    expect(svg.indexOf('id="forma-1"')).toBeLessThan(svg.indexOf('id="regiao-chao"'));
    expect(svg.trimEnd().endsWith('</svg>')).toBe(true);
    expect(svg.indexOf('id="forma-2"')).toBeGreaterThan(svg.lastIndexOf('id="regiao-'));
  });

  it('o fundo de uma folha (grupo com retângulo) também serve de ponto', () => {
    const folha =
      '<svg viewBox="0 0 800 1131"><g id="regiao-fundo" class="colorir-alvo" fill="#fff"><rect x="0" y="0" width="800" height="1131"/></g><rect id="regiao-a" class="colorir-alvo" x="1" y="1" width="9" height="9"/></svg>';
    const svg = colocarFormas(folha, [quadrado]);
    expect(svg).toContain('</g><path id="forma-1"');
  });

  it('folha gerada: o primeiro retângulo que cobre tudo é o fundo', () => {
    const folha =
      '<svg viewBox="0 0 800 1131"><rect id="regiao-f1" x="0" y="0" width="800" height="1131" class="colorir-alvo" fill="#ffffff"/><rect id="regiao-f2" class="colorir-alvo" x="10" y="10" width="9" height="9"/></svg>';
    expect(colocarFormas(folha, [quadrado])).toContain('fill="#ffffff"/><path id="forma-1"');
  });

  it('com `depoisDe`, a forma de trás entra acima da região que a contém, e a mais nova por cima', () => {
    const folha =
      '<svg viewBox="0 0 800 1131"><g id="regiao-fundo" class="colorir-alvo"><rect x="0" y="0" width="800" height="1131"/></g>' +
      '<g transform="translate(10 10)"><rect id="moldura" class="colorir-alvo" x="40" y="300" width="700" height="700"/></g><rect id="regiao-z" class="colorir-alvo" x="1" y="1" width="9" height="9"/></svg>';
    const a: Forma = { ...quadrado, id: 'forma-1', depoisDe: 'moldura' };
    const b: Forma = { ...quadrado, id: 'forma-2', tipo: 'circulo', depoisDe: 'moldura' };
    const svg = colocarFormas(folha, [a, b]);
    // fora do grupo com transform, depois dele, antes da região de dentro
    expect(svg).toMatch(/<\/g><path id="forma-1"[^>]*\/><path id="forma-2"[^>]*\/><rect id="regiao-z"/);
    // âncora que não existe mais: volta para depois do fundo
    expect(colocarFormas(folha, [{ ...a, depoisDe: 'sumiu' }])).toContain('</rect></g><path id="forma-1"'.replace('</rect>', '/>'));
  });

  it('sem formas, a arte não muda', () => {
    expect(colocarFormas(leao, [])).toBe(leao);
  });

  it('na camada de linhas da impressão, a forma de trás não risca por cima do desenho', () => {
    const linhas = contornoPreto(colocarFormas(leao, [quadrado, estrela]));
    expect(linhas).toMatch(/id="forma-1"[^>]*stroke="none"/);
    expect(linhas).toMatch(/id="forma-2"[^>]*stroke="#000000"/);
  });

  it('do armazenamento só passa forma de verdade', () => {
    const lidas = formasValidas([
      quadrado,
      { ...quadrado }, // id repetido
      { id: 'forma-9', tipo: 'dragao', x: 0, y: 0, w: 1, h: 1 },
      { id: 'x', tipo: 'circulo', x: 0, y: 0, w: 1, h: 1 },
      { id: 'forma-3', tipo: 'circulo', x: 0, y: 0, w: 0, h: 1 },
      null,
      estrela,
    ]);
    expect(lidas.map((f) => f.id)).toEqual(['forma-1', 'forma-2']);
    expect(formasValidas('lixo')).toEqual([]);
    expect(proximoIdDeForma(lidas)).toBe('forma-3');
    expect(proximoIdDeForma([])).toBe('forma-1');
  });
});
