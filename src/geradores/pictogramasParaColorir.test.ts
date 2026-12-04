import { describe, expect, it } from 'vitest';
import { nomesParaColorir } from '../caa/pictogramasParaColorir';
import { comCasas } from './comum';
import { face } from './jogosDeMesa';
import { fazerFolhas } from './pedido';
import { folhaParaPintar } from './pintar';
import { aplicarPintura, contornoPreto } from '../impressao/folhaPintada';

describe('pictogramas para colorir', () => {
  it('cada desenho grande tem partes brancas, fechadas, nomeadas e exclusivas', () => {
    expect(Object.keys(nomesParaColorir)).toHaveLength(262);
    for (const folha of Object.keys(nomesParaColorir)) {
      const pedido = { tipo: 'pictogramas', modelo: 'colorir', folha, cores: false, verso: false } as const;
      const pagina = fazerFolhas(pedido).folhas[0];
      const { svg } = folhaParaPintar(pagina.svg);
      const partes = [...svg.matchAll(/<path id="(regiao-[^"]+)" class="colorir-alvo"[^>]*>/g)];
      expect(partes.length, folha).toBeGreaterThan(0);
      expect(new Set(partes.map(m => m[1])).size).toBe(partes.length);
      for (const [tag] of partes) {
        expect(tag).toContain('aria-label=');
        expect(tag).toContain('fill="#ffffff"');
        expect(tag).toMatch(/d="[^"]*[zZ]"/);
      }
    }
  });

  it('duas cartas da árvore guardam cores independentes na tela e no papel', () => {
    const carta = (x: number) => face({ texto: 'Árvore', figura: 'arvore' }, x, 0, 100, 120);
    const original = () => '<svg>' + carta(0) + carta(120) + '</svg>';
    expect(original()).not.toContain('colorir-alvo');
    const entrada = comCasas(original);
    const nova = folhaParaPintar(entrada);
    const anterior = folhaParaPintar(entrada, false);
    expect(nova.figurasNovas).toBe(true);
    expect(anterior.figurasNovas).toBe(false);
    expect(anterior.svg).not.toContain('regiao-arvore-1-copa');
    const ids = [...nova.svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    expect(new Set(ids)).toEqual(new Set(['regiao-arvore-1-tronco','regiao-arvore-1-copa','regiao-arvore-2-tronco','regiao-arvore-2-copa']));
    const folhaPintada = aplicarPintura(nova.svg, { 'regiao-arvore-2-copa': '#12ab34' });
    expect(folhaPintada.match(/#12ab34/g)).toHaveLength(1);
    expect(contornoPreto(folhaPintada)).not.toContain('#12ab34');
  });
});
