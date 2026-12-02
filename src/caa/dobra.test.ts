import { describe, expect, it } from 'vitest';
import { dobrarFileiras } from './dobra';

describe('dobrarFileiras', () => {
  it('cabe: não dobra', () => {
    expect(dobrarFileiras(5, 366, 59, 8)).toEqual({ porLinha: 5, dobras: 1 });
  });
  it('5 colunas no iPhone com A+: 3 + 2, nunca 4 + 1', () => {
    expect(dobrarFileiras(5, 366, 83, 8)).toEqual({ porLinha: 3, dobras: 2 });
  });
  it('8 colunas onde cabem 6: 4 + 4', () => {
    expect(dobrarFileiras(8, 400, 58, 8)).toEqual({ porLinha: 4, dobras: 2 });
  });
  it('casa da largura da tela: uma por linha', () => {
    expect(dobrarFileiras(5, 366, 366, 8)).toEqual({ porLinha: 1, dobras: 5 });
  });
  it('largura menor que a casa ainda dá uma por linha', () => {
    expect(dobrarFileiras(4, 40, 56, 8)).toEqual({ porLinha: 1, dobras: 4 });
  });
});
