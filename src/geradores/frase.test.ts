import { describe, expect, it } from 'vitest';
import { MONTAR_FRASE, gruposDaFrase, montesDaFrase, nomesDosGrupos, svgCartasDePictogramasA4, folhasDoJogoDePictogramas } from './pictogramasFolha';
import { fazerFolhas } from './pedido';
import { acrescentarNovidades, conjuntoEssencial, VERSAO_DO_PADRAO } from '../caa/padrao';
import { PICTOGRAMAS } from '../caa/pictogramas';

describe('montar frase: quem + o que faz + o quê (2026-12-02)', () => {
  it('os três montes têm doze cartas cada, todas com desenho', () => {
    const montes = montesDaFrase();
    expect(montes.map((m) => m.id)).toEqual(['quem', 'faz', 'oque']);
    for (const m of montes) {
      expect(m.itens, m.id).toHaveLength(12);
      for (const p of m.itens) expect(PICTOGRAMAS[p.figura!], p.texto).toBeTruthy();
    }
    expect(montes[0].itens.map((p) => p.texto)).toContain('ELE');
    expect(montes[1].itens.map((p) => p.texto)).toContain('BRINCAR');
  });
  it('os grupos da frase juntam todas as pessoas, ações e coisas, sem repetir', () => {
    const [quem, faz, oque] = gruposDaFrase();
    expect(quem.itens.every((p) => p.categoria === 'pessoa')).toBe(true);
    expect(quem.itens.map((p) => p.texto)).toEqual(expect.arrayContaining(['EU', 'VOCÊ', 'PROFESSORA', 'COLEGA', 'BOMBEIRO']));
    expect(faz.itens.map((p) => p.figura)).toEqual(expect.arrayContaining(['quero', 'comer', 'acordar', 'vestir']));
    expect(oque.itens.map((p) => p.figura)).toEqual(expect.arrayContaining(['agua', 'gato', 'bola', 'mochila']));
    for (const g of [quem, faz, oque]) expect(new Set(g.itens.map((p) => p.figura)).size).toBe(g.itens.length);
    const nomes = nomesDosGrupos();
    expect(Object.keys(nomes).slice(0, 5)).toEqual(['todos', MONTAR_FRASE, 'quem', 'faz', 'oque']);
  });
  it('as cartas da frase: um monte por folha e a tira de três casas no fim', () => {
    const folhas = svgCartasDePictogramasA4(MONTAR_FRASE, { cores: true });
    expect(folhas.map((f) => f.titulo)).toEqual(['Quem (pessoas) 1 de 1', 'O que faz (ações) 1 de 1', 'O quê (coisas) 1 de 1', 'Tira da frase']);
    const tira = folhas[3].svg;
    for (const t of ['QUEM', 'FAZ', 'O QUÊ']) expect(tira).toContain(t);
    const jogo = folhasDoJogoDePictogramas(MONTAR_FRASE, { cores: false });
    expect(jogo.filter((f) => f.titulo.endsWith('caixinha'))).toHaveLength(3);
    expect(jogo[jogo.length - 1].titulo).toBe('Tira da frase');
  });
  it('cartões de frase com menos de três palavras avisam', () => {
    const r = fazerFolhas({ tipo: 'jogo', jogo: 'frases', pecas: 'EU\nQUERER' } as never);
    expect(r.avisos.join(' ')).toContain('pelo menos três cartas');
  });
});

describe('Pessoas e Ações chegam ao Essencial já guardado (padrão 2)', () => {
  it('as pranchas novas e as pastas delas no fim da Temas, uma vez', () => {
    const c = conjuntoEssencial();
    const novos = ['pessoas', 'acoes', 'preferencial'];
    c.pranchas = c.pranchas.filter((p) => !novos.includes(p.id));
    const temas = c.pranchas.find((p) => p.id === 'temas')!;
    temas.casas = temas.casas.filter((x) => !novos.includes(x.abre!) && x.abre !== 'bichos');
    c.padrao = 1;
    expect(acrescentarNovidades(c)).toBe(true);
    expect(c.padrao).toBe(VERSAO_DO_PADRAO);
    expect(c.pranchas.map((p) => p.id)).toEqual(expect.arrayContaining(novos));
    const abre = c.pranchas.find((p) => p.id === 'temas')!.casas.map((x) => x.abre);
    expect(abre.slice(-3)).toEqual(novos);
    // a pasta que a professora tirou de um tema antigo não volta
    expect(abre).not.toContain('bichos');
    expect(acrescentarNovidades(c)).toBe(false);
  });
});

describe('rodada 2 do ChatGPT (2026-12-02)', () => {
  it('os refeitos trocam só chaves que já existiam; as placas têm nome', async () => {
    const { DESENHOS_REFEITOS, DESENHOS_DAS_PLACAS } = await import('../caa/pictogramasRefeitos');
    const { NOMES_DOS_PICTOGRAMAS } = await import('../caa/pictogramas');
    expect(Object.keys(DESENHOS_REFEITOS)).toHaveLength(87);
    for (const k of Object.keys(DESENHOS_REFEITOS)) expect(PICTOGRAMAS[k], k).toBe(DESENHOS_REFEITOS[k]);
    expect(PICTOGRAMAS.maca).toBe(DESENHOS_REFEITOS.fruta);
    for (const k of Object.keys(DESENHOS_DAS_PLACAS)) expect(NOMES_DOS_PICTOGRAMAS[k], k).toBeTruthy();
    for (const d of [...Object.values(DESENHOS_REFEITOS), ...Object.values(DESENHOS_DAS_PLACAS)]) {
      expect(d).not.toMatch(/<(text|image|script|svg)\b/);
    }
  });
});

describe('verbos no infinitivo e o símbolo da ONU (2026-12-03)', () => {
  it('O QUE FAZ vem no infinitivo, nos montes e em «todos»', () => {
    const conjugados = ['QUERO', 'GOSTO', 'ESTOU', 'ESPERA', 'AJUDA', 'SINTO'];
    const faz = montesDaFrase().find((m) => m.id === 'faz')!.itens.map((p) => p.texto);
    expect(faz).toEqual(expect.arrayContaining(['QUERER', 'GOSTAR', 'AJUDAR']));
    const todos = gruposDaFrase().find((g) => g.id === 'faz')!.itens.map((p) => p.texto);
    expect(todos).toEqual(expect.arrayContaining(['QUERER', 'GOSTAR', 'ESTAR', 'ESPERAR', 'AJUDAR']));
    for (const t of [...faz, ...todos]) expect(conjugados, t).not.toContain(t);
  });
  it('a prancha Ações fala no infinitivo; a Início segue em primeira pessoa', () => {
    const c = conjuntoEssencial();
    const acoes = c.pranchas.find((p) => p.id === 'acoes')!.casas.map((x) => x.rotulo);
    expect(acoes.slice(0, 2)).toEqual(['QUERER', 'GOSTAR']);
    const inicio = c.pranchas.find((p) => p.id === 'inicio')!.casas.map((x) => x.rotulo);
    expect(inicio).toEqual(expect.arrayContaining(['QUERO', 'GOSTO', 'ESTOU']));
  });
  it('cartões de frase acham o desenho de QUERER e de GOSTAR', () => {
    const r = fazerFolhas({ tipo: 'jogo', jogo: 'frases', pecas: 'ELE\nQUERER\nÁGUA\nGOSTAR' } as never);
    expect(r.avisos.join(' ')).not.toContain('sem desenho');
  });
  it('Inclusão tem o símbolo da ONU, só na prancha', () => {
    const inclusao = conjuntoEssencial().pranchas.find((p) => p.id === 'inclusao')!;
    expect(inclusao.casas.map((x) => x.pictograma)).toEqual(expect.arrayContaining(['acessibilidade', 'acessibilidade-onu']));
  });
  it('o Essencial guardado ganha o símbolo da ONU e os rótulos novos, uma vez', () => {
    const c = conjuntoEssencial();
    const inclusao = c.pranchas.find((p) => p.id === 'inclusao')!;
    inclusao.casas = inclusao.casas.filter((x) => x.id !== 'acessibilidade-onu');
    const acoes = c.pranchas.find((p) => p.id === 'acoes')!;
    acoes.casas.find((x) => x.id === 'quero')!.rotulo = 'QUERO';
    const gosto = acoes.casas.find((x) => x.id === 'gosto')!;
    gosto.rotulo = 'GOSTO';
    gosto.fala = 'eu gosto'; // a professora mexeu: fica como está
    c.padrao = 2;
    expect(acrescentarNovidades(c)).toBe(true);
    expect(inclusao.casas[inclusao.casas.length - 1].id).toBe('acessibilidade-onu');
    expect(acoes.casas.find((x) => x.id === 'quero')!.rotulo).toBe('QUERER');
    expect(gosto.rotulo).toBe('GOSTO');
    expect(acrescentarNovidades(c)).toBe(false);
  });
});

describe('folha cheia (2026-12-05)', () => {
  it('três tiras da frase por folha, com e sem modo otimizado', async () => {
    const { svgTiraDaFrase } = await import('./pictogramasFolha');
    const { comEconomia, svgCartoesDeFraseA4 } = await import('./jogosDeMesa');
    // três tiras × três casas (QUEM · FAZ · O QUÊ)
    const conta = (svg: string) => (svg.match(/rx="14"/g) ?? []).length;
    expect(conta(svgTiraDaFrase(true))).toBe(9);
    expect(comEconomia(true, () => conta(svgTiraDaFrase(false)))).toBe(9);
    const pecas = ['EU', 'QUERER', 'ÁGUA', 'VOCÊ', 'GOSTAR'].map((texto) => ({ texto }));
    const folhas = svgCartoesDeFraseA4(pecas);
    const tira = folhas[folhas.length - 1].svg;
    // três tiras de três casas
    expect((tira.match(/rx="14"/g) ?? []).length).toBe(9);
  });
});
