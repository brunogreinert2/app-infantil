import { describe, expect, it } from 'vitest';
import { buscarFolhas, normalizar } from './buscaDeFolhas';
import { pedidoInicial } from './pedido';

describe('pesquisa em Fazer uma folha', () => {
  it('tira acento e maiúscula', () => {
    expect(normalizar('Caça-Palavras  MEMÓRIA')).toBe('caca palavras memoria');
  });

  it('«tangram» acha o Tangram primeiro e já escolhe o modelo', () => {
    const [primeiro] = buscarFolhas('tangram');
    expect(primeiro.tipo).toBe('recortar');
    expect(primeiro.nome).toBe('Tangram');
    const p = pedidoInicial('recortar');
    primeiro.aplicar?.(p);
    expect(p.tipo === 'recortar' && p.modelo).toBe('tangram');
  });

  it('acha pelo começo da palavra, sem acento', () => {
    expect(buscarFolhas('tang')[0].nome).toBe('Tangram');
    expect(buscarFolhas('caca')[0].tipo).toBe('caca');
    expect(buscarFolhas('MEMÓRIA').every((a) => a.tipo === 'jogo')).toBe(true);
    expect(buscarFolhas('relogio')[0].tipo).toBe('matematica');
  });

  it('acha pelos sinônimos de quem ensina', () => {
    expect(buscarFolhas('bhaskara')[0].tipo).toBe('plano');
    // As folhas de geometria vêm primeiro; o Tangram continua aparecendo.
    expect(buscarFolhas('geometria')[0].nome).toMatch(/^Geometria/);
    expect(buscarFolhas('geometria').some((a) => a.nome === 'Tangram')).toBe(true);
    expect(buscarFolhas('tabuada').some((a) => a.tipo === 'contas')).toBe(true);
  });

  it('várias palavras: todas precisam achar', () => {
    const r = buscarFolhas('sudoku 6');
    expect(r[0].nome).toBe('Sudoku 6 × 6');
    expect(buscarFolhas('tangram xadrez')).toEqual([]);
  });

  it('nada digitado, nada achado; palavra estranha, nada achado', () => {
    expect(buscarFolhas('   ')).toEqual([]);
    expect(buscarFolhas('zzzqq')).toEqual([]);
  });

  it('cartões de frase trazem as palavras de frase, como na tela', () => {
    const achado = buscarFolhas('montar frases').find((a) => a.tipo === 'jogo');
    const p = pedidoInicial('jogo');
    achado?.aplicar?.(p);
    expect(p.tipo === 'jogo' && p.jogo).toBe('frases');
  });

  it('pictograma para colorir escolhe um desenho', () => {
    const achado = buscarFolhas('pictograma colorir')[0];
    const p = pedidoInicial('pictogramas');
    achado.aplicar?.(p);
    expect(p.tipo === 'pictogramas' && p.modelo).toBe('colorir');
    expect(p.tipo === 'pictogramas' && p.folha).toBe('arvore');
  });
});
