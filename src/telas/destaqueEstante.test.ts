import { describe, expect, it } from 'vitest';
import { escolherDestaque, type Progresso } from './destaqueEstante';

describe('destaque por perfil, na ordem da coleção', () => {
  const atual: Progresso = { abertoEm: 200, status: 'em_andamento', posicaoAtual: 'p4' };
  const antigo: Progresso = { posicaoAtual: 'p3' };
  const lido: Progresso = { abertoEm: 300, status: 'concluido' };

  it('oferece o primeiro livro na primeira visita e não inventa um livro numa pasta vazia', () => {
    expect(escolherDestaque(new Map([['corvo', null], ['raposa', null]]))).toBe('corvo');
    expect(escolherDestaque(new Map())).toBeUndefined();
  });

  it('prioriza a última leitura em andamento sem alterar o progresso', () => {
    const perfil = new Map<string, Progresso | null>([
      ['corvo', null], ['raposa', atual], ['rato', { abertoEm: 100 }], ['formiga', lido],
    ]);
    expect(escolherDestaque(perfil)).toBe('raposa');
    expect(perfil.get('raposa')?.posicaoAtual).toBe('p4');
  });

  it('aceita posições sem data e resolve empates pela posição na estante', () => {
    expect(escolherDestaque(new Map([['a', null], ['b', antigo], ['c', antigo]]))).toBe('b');
    expect(escolherDestaque(new Map([['a', antigo], ['b', atual]]))).toBe('b');
  });

  it('oferece a próxima história por ler e, depois de todas lidas, a primeira', () => {
    expect(escolherDestaque(new Map([['a', lido], ['b', null]]))).toBe('b');
    expect(escolherDestaque(new Map([['a', lido], ['b', lido]]))).toBe('a');
  });
});
