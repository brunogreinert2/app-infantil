import { describe, expect, it } from 'vitest';
import { livros, arquivosAssets } from '../conteudo/catalogo';
import { ASSUNTOS, buscarFolhas, opcoesDoTipo } from './buscaDeFolhas';
import { codificar, decodificar } from './codigo';
import { TIPOS, fazerFolhas, pedidoInicial, type Pedido } from './pedido';
import { svgMarcadoresA4 } from './cartoes';
import { folhaParaPintar } from './pintar';

describe('Catálogo da oficina', () => {
  it('oferece todos os geradores, mesmo sem pesquisar', () => {
    const tipos = new Set(ASSUNTOS.flatMap(a => a.tipos));
    expect(tipos).toEqual(new Set(TIPOS.map(t => t.tipo)));
    for (const tipo of tipos) {
      const opcoes = opcoesDoTipo(tipo);
      expect(opcoes.length).toBeGreaterThan(0);
      expect(new Set(opcoes.map(o => o.nome)).size).toBe(opcoes.length);
    }
  });

  it.each(['vivario', 'catedral', 'konigsberg'] as const)('a busca por %s abre o mesmo A a Z da estante', caderno => {
    const p = pedidoInicial('alfabetos');
    buscarFolhas('letras ' + caderno)[0].aplicar?.(p);
    expect(p).toMatchObject({ caderno, folha: 'tabela' });
    const assets = livros.find(l => l.id === 'capitulares-' + caderno)!.metadados.assets!;
    expect(assets.map(a => a.id)).toEqual(['tabela', ...'abcdefghijklmnopqrstuvwxyz']);
    expect(arquivosAssets[assets[0].arquivo_interativo!]).toBe(fazerFolhas(p).folhas[0].svg);
  });

  it('a busca pelo estilo oferece letras primeiro e encontra o marcador pelo nome', () => {
    for (const estilo of ['jardim', 'vitral', 'pena']) {
      expect(buscarFolhas(estilo)[0].tipo).toBe('alfabetos');
      expect(buscarFolhas('marcador ' + estilo)[0].tipo).toBe('cartoes');
    }
  });

  it('o atalho abre a folha completa e o cirílico continua acessível', () => {
    const p = pedidoInicial('alfabetos');
    const opcoes = opcoesDoTipo('alfabetos');
    opcoes.find(o => o.valor === 'enfeitadas')!.aplicar!(p);
    expect(p).toMatchObject({ caderno: 'vivario', folha: 'tabela' });
    buscarFolhas('cirilico').find(o => o.tipo === 'alfabetos' && o.aplicar)!.aplicar!(p);
    expect(p).toMatchObject({ caderno: 'alfabeto-cirilico' });
    expect(fazerFolhas(p).folhas).toHaveLength(1);
  });
});

describe('Marcadores de página', () => {
  const pedido: Pedido = { tipo: 'cartoes', modelo: 'marcadores', nomes: '', quadros: 3, linhas: true, linha2: '' };

  it('mantém o original como padrão e separa os nomes de quatro em quatro', () => {
    expect(svgMarcadoresA4([])).toEqual(svgMarcadoresA4([], 'leitura'));
    expect(svgMarcadoresA4(['A', 'B', 'C', 'D', 'E'], 'vivario')).toHaveLength(2);
    expect(svgMarcadoresA4([], 'vivario')[0].svg.match(/aria-label="Letra [A-D]"/g)).toHaveLength(4);
  });

  it.each(['vivario', 'catedral', 'konigsberg'] as const)('%s preserva acentos, braille e regiões distintas nas letras repetidas', marcador => {
    const p = { ...pedido, marcador, nomes: 'João\nCecília\nConceição\nAna', braille: true };
    const svg = fazerFolhas(p).folhas[0].svg;
    expect(svg).toContain('aria-label="Letra Ã"');
    expect(svg).toContain('aria-label="Letra Ç"');
    expect(svg.match(/data-braille="1"/g)).toHaveLength(4);
    const ids = folhaParaPintar(svg).svg.match(/id="regiao-[^"]+"/g)!;
    expect(new Set(ids).size).toBe(ids.length);
    expect(codificar(p, 'atkinson')).toHaveProperty('erro');
  });

  it('1648 contém as gravuras na própria folha, sem depender da rede', () => {
    const p = { ...pedido };
    buscarFolhas('1648')[0].aplicar!(p);
    expect(p).toMatchObject({ modelo: 'marcadores', marcador: 'marcgrave' });
    const svg = fazerFolhas(p).folhas[0].svg;
    expect(svg.match(/href="data:image\/(svg\+xml|png);base64,/g)).toHaveLength(16);
    expect(svg.replace(/href="data:[^"]+"/g, '')).not.toMatch(/<script|undefined|NaN/);
    const r = codificar(p, 'atkinson');
    if ('erro' in r) throw Error(r.erro);
    expect(decodificar(r.codigo)).toMatchObject({ pedido: p });
  });
});
