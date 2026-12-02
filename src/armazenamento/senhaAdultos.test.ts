import { describe, expect, it } from 'vitest';
import { prepararSenha, problemaDaSenha, senhaConfere, senhaValida } from './senhaAdultos';

describe('senha dos adultos', () => {
  it('a senha certa abre, a errada não', async () => {
    const g = await prepararSenha('2412');
    expect(await senhaConfere('2412', g)).toBe(true);
    expect(await senhaConfere('2413', g)).toBe(false);
    expect(await senhaConfere('', g)).toBe(false);
  });

  it('a senha não fica guardada, só o resumo com sal', async () => {
    const a = await prepararSenha('girafa');
    const b = await prepararSenha('girafa');
    expect(JSON.stringify(a)).not.toContain('girafa');
    expect(a.resumo).not.toBe(b.resumo); // sal diferente, resumo diferente
    expect(await senhaConfere('girafa', b)).toBe(true);
  });

  it('dica vazia não é guardada', async () => {
    expect((await prepararSenha('1234', '   ')).dica).toBeUndefined();
    expect((await prepararSenha('1234', ' aniversário ')).dica).toBe('aniversário');
  });

  it('diz o que falta numa senha nova', () => {
    expect(problemaDaSenha('123', '123')).toMatch(/pelo menos 4/);
    expect(problemaDaSenha('1234', '1235')).toMatch(/não são iguais/);
    expect(problemaDaSenha('1234', '1234')).toBeNull();
  });

  it('o que não tem o formato conta como sem senha', async () => {
    expect(senhaValida(null)).toBe(false);
    expect(senhaValida({ versao: 1, sal: 'x' })).toBe(false);
    expect(senhaValida('1234')).toBe(false);
    expect(senhaValida(await prepararSenha('1234'))).toBe(true);
  });
});
