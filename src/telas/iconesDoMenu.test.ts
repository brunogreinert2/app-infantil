import { describe, expect, it } from 'vitest';
import { svgDoPictograma } from '../caa/pictogramas';
import { livros } from '../conteudo/catalogo';
import { todasAsPastas } from '../conteudo/pastas';
import { ICONE, ICONE_DA_PASTA, ICONE_DO_LIVRO, iconeDaPasta, iconeDoLivro } from './iconesDoMenu';

// Toda chave do menu tem desenho: um nome errado viraria um quadrado vazio.
describe('ícones do menu', () => {
  const chaves = [...Object.values(ICONE), ...Object.values(ICONE_DA_PASTA), ...Object.values(ICONE_DO_LIVRO)];
  it.each(chaves)('%s tem desenho', (chave) => {
    expect(svgDoPictograma(chave)).toContain('<svg');
  });

  it('toda pasta e todo livro têm um ícone que existe', () => {
    for (const p of todasAsPastas()) expect(svgDoPictograma(iconeDaPasta(p.id))).toContain('<svg');
    for (const l of livros) expect(svgDoPictograma(iconeDoLivro(l.id))).toContain('<svg');
  });

  it('nenhum livro ou pasta do mapa sumiu do catálogo', () => {
    const ids = new Set(livros.map((l) => l.id));
    for (const id of Object.keys(ICONE_DO_LIVRO)) expect(ids.has(id)).toBe(true);
    const pastas = new Set(todasAsPastas().map((p) => p.id));
    for (const id of Object.keys(ICONE_DA_PASTA)) expect(pastas.has(id)).toBe(true);
  });
});
