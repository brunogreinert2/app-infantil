import { describe, expect, it } from 'vitest';
import { ABAS, CRUZ, DADOS_POR_FOLHA, dadosDoGrupo, folhasDeDados } from './dadoDePictogramas';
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
  it('todo dado pronto tem seis pictogramas diferentes, todos com desenho', async () => {
    const { PICTOGRAMAS } = await import('../caa/pictogramas');
    const { DADOS_PRONTOS, dadoPronto } = await import('./dadoDePictogramas');
    for (const d of DADOS_PRONTOS) {
      const faces = dadoPronto(d.id)!.faces;
      expect(faces).toHaveLength(6);
      expect(new Set(faces.map((p) => p.texto)).size, d.id).toBe(6);
      expect(new Set(faces.map((p) => p.figura)).size, d.id).toBe(6);
      for (const p of faces) expect(PICTOGRAMAS[p.figura!], `${d.id}: ${p.figura}`).toBeTruthy();
    }
  });

  it('cada jogo pronto enche as folhas (três dados por folha), com QUEM e O QUE FAZ', async () => {
    const { JOGOS_DE_DADOS } = await import('./dadoDePictogramas');
    for (const j of JOGOS_DE_DADOS) {
      const dados = dadosDoGrupo(j.id);
      expect(dados.length % 3, j.id).toBe(0);
      expect(dados.some((d) => d.nome === 'QUEM'), j.id).toBe(true);
      expect(dados.some((d) => d.nome === 'O QUE FAZ'), j.id).toBe(true);
      expect(folhasDeDados(j.id, true)).toHaveLength(dados.length / 3);
    }
    const comer = dadosDoGrupo('comer').find((d) => d.nome === 'O QUE FAZ')!;
    expect(comer.faces.map((p) => p.texto)).toEqual(['QUERER', 'GOSTAR', 'COMER', 'BEBER', 'PEGAR', 'ESPERAR']);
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
    // um verbo e dois objetos: não há número fixo de dados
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

describe('dado grande (folha ampliada)', () => {
  // a dobra da cruz: T em cima, F frente (no plano), L, R, B, K
  const DOBRA_CRUZ: Array<(x: number, y: number) => P3> = [
    (x, y) => [x - 1, 0, y],
    (x, y) => [x - 1, y - 1, 1],
    (x, y) => [0, y - 1, x],
    (x, y) => [1, y - 1, 3 - x],
    (x, y) => [x - 1, 1, 3 - y],
    (x, y) => [x - 1, 4 - y, 0],
  ];

  it('a cruz cola certo: 7 pares, uma aba em cada, e as abas não saem da largura', () => {
    const casas = CRUZ.casas;
    const ocupada = (c: number, l: number) => casas.some(([a, b]) => a === c && b === l);
    const pares = new Map<string, string[]>();
    casas.forEach(([c, l], k) => {
      const m = DOBRA_CRUZ[k];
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
    const abas = new Set(CRUZ.abas.map(([k, l]) => `${k}${l}`));
    for (const lados of pares.values()) expect(lados.filter((x) => abas.has(x))).toHaveLength(1);
    // nenhuma aba para fora dos lados da cruz (a largura é a da folha)
    for (const [k, l] of CRUZ.abas) {
      if (l === 'esquerda') expect(casas[k][0]).toBeGreaterThan(0);
      if (l === 'direita') expect(casas[k][0]).toBeLessThan(2);
    }
    expect(3 * CRUZ.ladoMm).toBeLessThanOrEqual(190);
    expect(4 * CRUZ.ladoMm + CRUZ.abaMm).toBeLessThanOrEqual(268);
  });

  it('na folha ampliada sai um dado grande por folha, sem dado repetido para encher', () => {
    const p: Pedido = { tipo: 'pictogramas', modelo: 'dado', folha: 'escolher', dados: ['quem', 'faz-comer', 'oque-comidas', 'oque-frutas'], cores: true, verso: false, ampliada: true, braille: true };
    const { folhas } = fazerFolhas(p);
    expect(folhas).toHaveLength(4);
    expect(folhas[0].titulo).toMatch(/^Dado grande QUEM/);
    for (const f of folhas) expect(f.svg).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('o meu dado (escrever as palavras)', () => {
  it('seis palavras, um dado com o nome; palavra conhecida ganha o desenho', async () => {
    const { dadosDasPalavras, PALAVRAS_DO_MEU_DADO } = await import('./dadoDePictogramas');
    const { dados, avisos } = dadosDasPalavras('Inclusão', PALAVRAS_DO_MEU_DADO);
    expect(dados).toHaveLength(3); // folha cheia: três cópias
    expect(dados[0].nome).toBe('INCLUSÃO');
    expect(dados[0].faces.map((p) => p.texto)).toEqual(['INCLUSÃO', 'IGUALDADE', 'DIVERSIDADE', 'EQUIDADE', 'ACESSIBILIDADE', 'PERTENCIMENTO']);
    for (const p of dados[0].faces) expect(p.figura).toBeTruthy();
    expect(avisos).toHaveLength(0);
  });

  it('sete palavras: dois dados, o segundo completa e avisa; sem desenho também vale', async () => {
    const { dadosDasPalavras } = await import('./dadoDePictogramas');
    const { dados, avisos } = dadosDasPalavras('', 'bola\npipa\npião\nboneca\npeteca\nioiô\nTHEO', 1);
    expect(dados).toHaveLength(2);
    expect(dados[1].faces).toHaveLength(6);
    expect(dados[1].faces[0].texto).toBe('THEO');
    expect(avisos.join(' ')).toMatch(/THEO/);
    expect(avisos.join(' ')).toMatch(/Escreva mais 5/);
  });

  it('sai na folha (e no dado grande) e entra no código da folha', async () => {
    const p: Pedido = { tipo: 'pictogramas', modelo: 'dado', folha: 'meu', cores: true, verso: false, braille: true, meuNome: 'Meu', meuDado: 'eu\nvocê\nbola\nágua\nsim\nnão' };
    const r = fazerFolhas(p);
    expect(r.folhas).toHaveLength(1);
    expect(r.folhas[0].svg).toContain('DADO MEU');
    expect(fazerFolhas({ ...p, ampliada: true }).folhas).toHaveLength(1);
    const { codificar, decodificar } = await import('./codigo');
    const c = codificar(p);
    expect('codigo' in c).toBe(true);
    const volta = decodificar((c as { codigo: string }).codigo);
    expect('pedido' in volta && (volta.pedido as Pedido & { meuDado?: string }).meuDado).toBe(p.meuDado);
  });
});

it('o app se conhece: HISTORINHAS sai com o arco-íris', async () => {
  const { dadosDasPalavras } = await import('./dadoDePictogramas');
  const { dados, avisos } = dadosDasPalavras('', 'historinhas\nigualdade\ndiversidade\nequidade\ninclusão\npertencimento');
  expect(dados[0].faces[0].figura).toBe('arco-iris');
  expect(avisos.join(' ')).not.toMatch(/HISTORINHAS/);
  const p: Pedido = { tipo: 'pictogramas', modelo: 'dado', folha: 'meu', cores: false, verso: false, meuNome: 'x', meuDado: 'historinhas' };
  expect(fazerFolhas(p).folhas[0].svg).toContain('C12 5 88 5 88 66');
});

describe('QR code do Historinhas', () => {
  it('o QR tem 25 × 25 módulos com os três quadrados de canto', async () => {
    const { APPS_DO_QR } = await import('./cartoes');
    for (const { qr: QR_DO_APP } of Object.values(APPS_DO_QR)) {
      expect(QR_DO_APP).toHaveLength(25);
      for (const linha of QR_DO_APP) expect(linha).toMatch(/^[01]{25}$/);
      const canto = ['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111'];
      canto.forEach((l, i) => {
        expect(QR_DO_APP[i].slice(0, 7)).toBe(l);
        expect(QR_DO_APP[i].slice(18)).toBe(l);
        expect(QR_DO_APP[18 + i].slice(0, 7)).toBe(l);
      });
    }
  });

  it('a folha sai com oito cartões, arco-íris e braille', async () => {
    const { pedidoInicial } = await import('./pedido');
    const base = pedidoInicial('cartoes');
    if (base.tipo !== 'cartoes') throw new Error('tipo');
    const r = fazerFolhas({ ...base, modelo: 'qr' });
    expect(r.folhas).toHaveLength(1);
    const svg = r.folhas[0].svg;
    expect(svg.match(/shape-rendering="crispEdges"/g)).toHaveLength(8);
    expect(svg.match(/data-braille="1"/g)).toHaveLength(8);
    const dois = fazerFolhas({ ...base, modelo: 'qr-os-dois' }).folhas[0].svg;
    expect(dois.match(/shape-rendering="crispEdges"/g)).toHaveLength(8);
    expect(dois).toContain('Pedra Angular');
    expect(dois).toContain('fill="currentColor" stroke="none"');
  });
});
