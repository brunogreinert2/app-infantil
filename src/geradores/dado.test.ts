import { describe, expect, it } from 'vitest';
import { ABAS, DADOS_POR_FOLHA, dadosDoGrupo, folhasDeDados } from './dadoDePictogramas';
import { fazerFolhas, type Pedido } from './pedido';
import { MONTAR_FRASE, gruposDePictogramas } from './pictogramasFolha';

type P3 = [number, number, number];

// a dobra da escada «3 + 3»: cada face, da casa (coluna, linha) para o cubo
const DOBRA: Array<[[number, number], (x: number, y: number) => P3]> = [
  [[0, 0], (x, y) => [0, y, x]],
  [[1, 0], (x, y) => [x - 1, y, 1]],
  [[2, 0], (x, y) => [1, y, 3 - x]],
  [[2, 1], (x, y) => [2 - y, 1, 3 - x]],
  [[3, 1], (x, y) => [2 - y, 4 - x, 0]],
  [[4, 1], (x, y) => [2 - y, 0, x - 4]],
];

describe('dado de pictogramas', () => {
  it('cada aresta solta da planificação tem par, e cada par tem uma aba só', () => {
    const ocupada = (c: number, l: number) => DOBRA.some(([[a, b]]) => a === c && b === l);
    const pares = new Map<string, string[]>();
    DOBRA.forEach(([[c, l], m], k) => {
      const arestas: Array<[string, [number, number], [number, number], [number, number]]> = [
        ['cima', [c, l], [c + 1, l], [c, l - 1]],
        ['baixo', [c, l + 1], [c + 1, l + 1], [c, l + 1]],
        ['esquerda', [c, l], [c, l + 1], [c - 1, l]],
        ['direita', [c + 1, l], [c + 1, l + 1], [c + 1, l]],
      ];
      for (const [lado, a, b, viz] of arestas) {
        if (ocupada(...viz)) continue;
        const chave = [m(...a).join(), m(...b).join()].sort().join('|');
        pares.set(chave, [...(pares.get(chave) ?? []), `${k}${lado}`]);
      }
    });
    expect(pares.size).toBe(7);
    const abas = new Set(ABAS.map(([k, l]) => `${k}${l}`));
    for (const lados of pares.values()) {
      expect(lados).toHaveLength(2);
      expect(lados.filter((x) => abas.has(x))).toHaveLength(1);
    }
  });

  it('Montar frase: os três dados (quem, o que faz, o quê) numa folha só', () => {
    const dados = dadosDoGrupo(MONTAR_FRASE);
    expect(dados.map((d) => d.nome)).toEqual(['QUEM', 'O QUE FAZ', 'O QUÊ']);
    for (const d of dados) expect(new Set(d.faces.map((p) => p.figura)).size).toBe(6);
    expect(dados[1].faces[0].texto).toBe('QUERER');
    expect(folhasDeDados(MONTAR_FRASE, true)).toHaveLength(1);
  });

  it('folha cheia: todo assunto dá dados em múltiplos de três, com seis faces', () => {
    for (const g of gruposDePictogramas()) {
      const dados = dadosDoGrupo(g.id);
      expect(dados.length % DADOS_POR_FOLHA).toBe(0);
      for (const d of dados) expect(d.faces).toHaveLength(6);
    }
  });

  it('a folha cabe no A4 e leva o braille quando ligado', () => {
    const p: Pedido = { tipo: 'pictogramas', modelo: 'dado', folha: MONTAR_FRASE, cores: true, verso: false, braille: true };
    const { folhas } = fazerFolhas(p);
    const ys = [...folhas[0].svg.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((m) => Number(m[2]));
    const xs = [...folhas[0].svg.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.max(...ys)).toBeLessThanOrEqual(1131);
    expect(Math.max(...xs)).toBeLessThanOrEqual(800);
    expect(folhas[0].svg).toContain('DADO QUEM');
    const sem = fazerFolhas({ ...p, braille: false });
    expect(folhas[0].svg.length).toBeGreaterThan(sem.folhas[0].svg.length);
  });
});

describe('dados prontos por tema (roteiro Cartas que Falam)', () => {
  it('todo dado pronto tem seis faces, todas com desenho', async () => {
    const { PICTOGRAMAS } = await import('../caa/pictogramas');
    const { DADOS_PRONTOS } = await import('./dadoDePictogramas');
    for (const d of DADOS_PRONTOS) {
      expect(d.faces).toHaveLength(6);
      for (const k of d.faces) expect(PICTOGRAMAS[k], `${d.id}: ${k}`).toBeTruthy();
    }
  });

  it('cada jogo pronto é uma folha: quem, o que faz, o quê', async () => {
    const { JOGOS_DE_DADOS } = await import('./dadoDePictogramas');
    for (const j of JOGOS_DE_DADOS) {
      const dados = dadosDoGrupo(j.id);
      expect(dados).toHaveLength(3);
      expect(dados[0].nome).toBe('QUEM');
      expect(dados[1].nome).toBe('O QUE FAZ');
      expect(folhasDeDados(j.id, true)).toHaveLength(1);
    }
  });

  it('o kit tem as palavras do roteiro, verbo no infinitivo', () => {
    const [quem, faz, oque] = dadosDoGrupo('kit');
    expect(quem.faces.map((p) => p.texto)).toEqual(['EU', 'VOCÊ', 'ELE', 'ELA', 'NÓS', 'ELES']);
    expect(faz.faces.map((p) => p.texto)).toEqual(['QUERER', 'GOSTAR', 'COMER', 'DORMIR', 'VESTIR', 'IR']);
    expect(oque.faces.map((p) => p.texto)).toEqual(['LIVRO', 'ÔNIBUS', 'SABONETE', 'DOCE', 'MOCHILA', 'COMPUTADOR']);
    expect(new Set(oque.faces.map((p) => p.categoria))).toEqual(new Set(['coisa']));
  });

  it('escolher dado por dado: a folha enche repetindo os primeiros', () => {
    const dados = dadosDoGrupo('escolher', ['quem', 'faz-comer', 'oque-comidas', 'oque-frutas']);
    expect(dados).toHaveLength(6);
    expect(dados[4].faces[0].texto).toBe('EU');
    expect(dadosDoGrupo('escolher', [])).toHaveLength(0);
  });

  it('a prancha Cartas que Falam tem as mesmas 18 palavras do kit', async () => {
    const { conjuntoEssencial } = await import('../caa/padrao');
    const p = conjuntoEssencial().pranchas.find((x) => x.id === 'cartas-que-falam')!;
    expect(p.colunas).toBe(6);
    expect(p.ficar).toBe(true);
    const kit = dadosDoGrupo('kit').flatMap((d) => d.faces.map((f) => f.texto));
    expect(p.casas.map((c) => c.rotulo)).toEqual(kit);
    const temas = conjuntoEssencial().pranchas.find((x) => x.id === 'temas')!;
    expect(temas.casas.some((c) => c.abre === 'cartas-que-falam')).toBe(true);
  });
});
