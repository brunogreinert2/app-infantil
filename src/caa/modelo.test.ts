import { describe, expect, it } from 'vitest';
import { CORES_CAA, TINTA_CAA } from './cores';
import { htmlDoConjunto, medidasDaGrade } from './impressaoCaa';
import {
  deArquivo,
  entraNaFrase,
  falaDaCasa,
  idLivre,
  paraArquivo,
  textoDaFrase,
  trocarCasas,
  validarConjunto,
  type CasaCaa,
} from './modelo';
import { acrescentarNovidades, conjuntoEmBranco, conjuntoEssencial, VERSAO_DO_PADRAO } from './padrao';
import { TEMAS_COMUNS } from '../conteudo/assuntos';
import { CRUZADINHAS_PRONTAS } from '../geradores/cruzadinhasProntas';
import { PICTOGRAMAS, NOMES_DOS_PICTOGRAMAS, svgDoPictograma } from './pictogramas';

const CONHECIDOS = new Set(Object.keys(PICTOGRAMAS));
const casa = (rotulo: string, extra: Partial<CasaCaa> = {}): CasaCaa => ({ id: rotulo, rotulo, categoria: 'coisa', ...extra });

describe('frase', () => {
  it('casa sozinha diz a fala; sem fala, o rótulo em minúsculas', () => {
    expect(falaDaCasa(casa('ÁGUA'))).toBe('água');
    expect(falaDaCasa(casa('DOR', { fala: 'estou com dor' }))).toBe('estou com dor');
  });
  it('várias casas usam naFrase e juntam na ordem do toque', () => {
    const eu = casa('EU');
    const estou = casa('ESTOU');
    const dor = casa('DOR', { fala: 'estou com dor', naFrase: 'com dor' });
    expect(textoDaFrase([dor])).toBe('estou com dor');
    expect(textoDaFrase([eu, estou, dor])).toBe('eu estou com dor');
    expect(textoDaFrase([])).toBe('');
  });
  it('pasta e casa vazia não entram na frase', () => {
    expect(entraNaFrase(casa('LUGARES', { abre: 'lugares' }))).toBe(false);
    expect(entraNaFrase(casa(''))).toBe(false);
    expect(entraNaFrase(casa('SIM'))).toBe(true);
  });
});

describe('conjunto essencial', () => {
  const ess = conjuntoEssencial();
  it('passa pela própria validação sem nenhum aviso', () => {
    const v = validarConjunto(ess, CONHECIDOS);
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.avisos).toEqual([]);
      expect(v.conjunto).toEqual(ess);
    }
  });
  it('inicial 5 × 6 (mais PESSOAS, AÇÕES e TEMAS) e pastas que abrem pranchas que existem', () => {
    const inicio = ess.pranchas.find((p) => p.id === ess.inicial)!;
    expect(inicio.casas).toHaveLength(33);
    const pastas = inicio.casas.filter((c) => c.abre);
    // 2026-12-08: QUEM e O QUE FAZ na primeira prancha, antes das outras pastas
    expect(pastas.map((c) => c.abre)).toEqual(['pessoas', 'acoes', 'sinto', 'lugares', 'comida', 'escola', 'temas']);
    for (const p of pastas) expect(ess.pranchas.some((x) => x.id === p.abre)).toBe(true);
  });
  it('ids únicos por prancha, todo desenho existe e tem nome', () => {
    for (const p of ess.pranchas) {
      const ids = p.casas.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const c of p.casas) {
        expect(PICTOGRAMAS[c.pictograma!], c.id).toBeTruthy();
        expect(c.rotulo).toBe(c.rotulo.toLocaleUpperCase('pt-BR'));
      }
    }
    for (const k of Object.keys(PICTOGRAMAS)) expect(NOMES_DOS_PICTOGRAMAS[k], k).toBeTruthy();
  });
  it('os temas são os mesmos dos jogos: mesmas palavras, mesmos desenhos, pasta na Temas', () => {
    const temas = ess.pranchas.find((p) => p.id === 'temas')!;
    // e, no fim, a prancha da brincadeira Cartas que Falam (2026-12-07) e a Rotina e casa (2026-12-08)
    expect(temas.casas.map((c) => c.abre)).toEqual([...TEMAS_COMUNS.map((t) => t.prancha.id), 'cartas-que-falam', 'rotina']);
    for (const t of TEMAS_COMUNS) {
      const prancha = ess.pranchas.find((p) => p.id === t.prancha.id)!;
      expect(prancha, t.id).toBeTruthy();
      expect(prancha.casas.map((c) => c.pictograma)).toEqual(t.palavras.map((x) => x.pictograma));
      const jogo = CRUZADINHAS_PRONTAS.find((x) => x.id === t.id)!;
      expect(jogo.pictograma).toBe(t.pictograma);
      expect(jogo.itens.map((x) => x.palavra)).toEqual(t.palavras.filter((x) => !x.soNaPrancha).map((x) => x.palavra));
      // a casa diz a mesma palavra (COM MEDO é o MEDO da grade)
      prancha.casas.forEach((c, i) => expect(c.rotulo, c.id).toContain(t.palavras[i].palavra));
      expect(temas.casas.find((c) => c.abre === t.prancha.id)!.pictograma).toBe(t.pictograma);
    }
    // a pasta da Início e a da Temas abrem a mesma prancha com o mesmo desenho
    const inicio = ess.pranchas.find((p) => p.id === 'inicio')!;
    for (const pasta of inicio.casas.filter((c) => c.abre && c.abre !== 'temas')) {
      expect(temas.casas.find((c) => c.abre === pasta.abre)?.pictograma, pasta.abre).toBe(pasta.pictograma);
    }
  });
  it('o Essencial guardado antes dos temas recebe o que falta, uma vez, sem mexer no resto', () => {
    const antigo = conjuntoEssencial();
    antigo.pranchas = antigo.pranchas.filter((p) => ['inicio', 'sinto', 'lugares', 'comida', 'escola'].includes(p.id));
    antigo.pranchas[0].casas = antigo.pranchas[0].casas.filter((c) => !['temas', 'pessoas', 'acoes'].includes(c.abre ?? ''));
    delete antigo.padrao;
    antigo.pranchas[1].casas[0].rotulo = 'ALEGRE'; // o que a professora mudou fica
    const v = validarConjunto(JSON.parse(JSON.stringify(antigo)), new Set(Object.keys(PICTOGRAMAS)));
    if (!v.ok) throw new Error(v.motivo);
    const c = v.conjunto;
    expect(acrescentarNovidades(c)).toBe(true);
    expect(c.pranchas.map((p) => p.id)).toEqual(conjuntoEssencial().pranchas.map((p) => p.id));
    // PESSOAS e AÇÕES antes da primeira pasta, TEMAS no fim: igual à Início nova
    expect(c.pranchas[0].casas).toEqual(conjuntoEssencial().pranchas[0].casas);
    expect(c.pranchas[1].casas[0].rotulo).toBe('ALEGRE');
    // uma vez só: tirar a Temas depois não faz ela voltar
    c.pranchas = c.pranchas.filter((p) => p.id !== 'temas');
    expect(acrescentarNovidades(c)).toBe(false);
    // o número da versão sobrevive à validação (guardado e lido de novo)
    const relido = validarConjunto(JSON.parse(JSON.stringify(c)), new Set(Object.keys(PICTOGRAMAS)));
    expect(relido.ok && relido.conjunto.padrao).toBe(VERSAO_DO_PADRAO);
    // conjunto montado pela professora não é tocado
    const dela = { ...antigo, id: 'turma-a' };
    expect(acrescentarNovidades(dela)).toBe(false);
  });
  it('o Essencial da versão 5 recebe PESSOAS e AÇÕES na Início e o que faltava na prancha (2026-12-08)', () => {
    const v5 = conjuntoEssencial();
    v5.padrao = 5;
    const inicio5 = v5.pranchas[0];
    inicio5.casas = inicio5.casas.filter((c) => c.abre !== 'pessoas' && c.abre !== 'acoes');
    v5.pranchas = v5.pranchas.filter((p) => p.id !== 'rotina');
    const temas5 = v5.pranchas.find((p) => p.id === 'temas')!;
    temas5.casas = temas5.casas.filter((c) => c.abre !== 'rotina');
    const escola5 = v5.pranchas.find((p) => p.id === 'escola')!;
    escola5.casas = [...escola5.casas.filter((c) => c.id !== 'mochila'), { id: 'musica', rotulo: 'MÚSICA', categoria: 'coisa', pictograma: 'musica' }];
    const brinquedos5 = v5.pranchas.find((p) => p.id === 'brinquedos')!;
    brinquedos5.casas = brinquedos5.casas.filter((c) => c.id !== 'musica');
    const acoes5 = v5.pranchas.find((p) => p.id === 'acoes')!;
    acoes5.casas = acoes5.casas.filter((c) => !['mao', 'olho', 'espera'].includes(c.id));
    expect(acrescentarNovidades(v5)).toBe(true);
    const novo = conjuntoEssencial();
    expect(v5.pranchas.map((p) => p.id)).toEqual(novo.pranchas.map((p) => p.id));
    for (const p of novo.pranchas) expect(v5.pranchas.find((q) => q.id === p.id)!.casas.map((c) => c.id), p.id).toEqual(p.casas.map((c) => c.id));
  });
  it('tudo o que se imprime está em alguma prancha do app (2026-12-08)', async () => {
    const { DADOS_PRONTOS } = await import('../geradores/dadoDePictogramas');
    const { gruposDePictogramas } = await import('../geradores/pictogramasFolha');
    const naPrancha = new Set<string>();
    for (const p of ess.pranchas) for (const c of p.casas) if (!c.abre && p.id !== 'cartas-que-falam') naPrancha.add(`${c.pictograma}:${c.rotulo}`);
    const figuras = new Set([...naPrancha].map((x) => x.split(':')[0]));
    for (const g of gruposDePictogramas()) for (const i of g.itens) expect(figuras.has(i.figura!), `${g.id} ${i.texto}`).toBe(true);
    // a face do dado: o desenho (e, se tem, a palavra própria: PEGAR, VER)
    for (const d of DADOS_PRONTOS)
      for (const f of d.faces) {
        const [k, rotulo] = f.split(':');
        expect(figuras.has(k), f).toBe(true);
        if (rotulo) expect(naPrancha.has(`${k}:${rotulo}`), f).toBe(true);
      }
  });
  it('a busca acha a casa em qualquer prancha, sem acento e sem repetir (2026-12-08)', async () => {
    const { buscarCasas } = await import('./busca');
    expect(buscarCasas(ess, 'mochila').map((c) => c.rotulo)).toEqual(['MOCHILA']);
    expect(buscarCasas(ess, 'musica').map((c) => c.rotulo)).toEqual(['MÚSICA']);
    // EU está na Início, em Pessoas e na Cartas que Falam: uma vez só
    expect(buscarCasas(ess, 'eu').filter((c) => c.rotulo === 'EU')).toHaveLength(1);
    // a pasta também aparece, para abrir a prancha
    expect(buscarCasas(ess, 'acoes').some((c) => c.abre === 'acoes')).toBe(true);
    // o que começa com o que se escreveu vem primeiro
    expect(buscarCasas(ess, 'ba')[0].rotulo.startsWith('BA')).toBe(true);
    expect(buscarCasas(ess, '   ')).toEqual([]);
  });
  it('cópias são independentes', () => {
    const a = conjuntoEssencial();
    a.pranchas[0].casas[0].rotulo = 'MUDEI';
    expect(conjuntoEssencial().pranchas[0].casas[0].rotulo).toBe('EU');
  });
});

describe('validação do que vem de fora', () => {
  it('recusa o que não é prancha', () => {
    expect(validarConjunto(null, CONHECIDOS).ok).toBe(false);
    expect(validarConjunto({ pranchas: [] }, CONHECIDOS).ok).toBe(false);
    expect(deArquivo('não é json', CONHECIDOS).ok).toBe(false);
    expect(deArquivo('{"formato":"outro"}', CONHECIDOS).ok).toBe(false);
  });
  it('vai e volta pelo arquivo sem perder nada', () => {
    const ess = conjuntoEssencial();
    const v = deArquivo(paraArquivo(ess), CONHECIDOS);
    expect(v.ok && v.conjunto).toEqual(ess);
  });
  it('descarta figura que não é imagem, desenho desconhecido e pasta sem destino', () => {
    const v = validarConjunto(
      {
        nome: 'x',
        pranchas: [
          {
            id: 'a',
            titulo: 'A',
            colunas: 99,
            casas: [
              { id: 'b', rotulo: 'B', categoria: 'inventada', imagem: 'javascript:alert(1)' },
              { id: 'b', rotulo: 'C', pictograma: 'nao-existe', abre: 'zzz' },
              { rotulo: 'D', imagem: 'data:image/png;base64,iVBORw0KGgo=' },
              { rotulo: 'E', abre: 'a' },
            ],
          },
        ],
        ajustes: { varredura: 100, cores: 'sim' },
      },
      CONHECIDOS,
    );
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    const [b, c, d, e] = v.conjunto.pranchas[0].casas;
    expect(v.conjunto.pranchas[0].colunas).toBe(8);
    expect(b.imagem).toBeUndefined();
    expect(b.categoria).toBe('coisa');
    expect(c.id).not.toBe('b'); // id repetido ganha outro
    expect(c.pictograma).toBeUndefined();
    expect(c.abre).toBeUndefined();
    expect(d.imagem).toMatch(/^data:image\/png/);
    expect(e.abre).toBeUndefined(); // pasta que abre a si mesma
    expect(v.conjunto.ajustes.varredura).toBe(800);
    expect(v.conjunto.ajustes.cores).toBe(true);
    expect(v.avisos.length).toBeGreaterThanOrEqual(4);
  });
  it('id livre não repete e não leva acento', () => {
    expect(idLivre('Ônibus da Linha', [])).toBe('onibus-da-linha');
    expect(idLivre('casa', ['casa', 'casa-2'])).toBe('casa-3');
  });
});

describe('papel', () => {
  it('a grade cabe na folha A4 em qualquer tamanho permitido', () => {
    for (let colunas = 2; colunas <= 8; colunas++) {
      for (const n of [1, 8, 30, 64]) {
        const p = { id: 'x', titulo: 'x', colunas, casas: Array.from({ length: n }, (_, i) => casa(`C${i}`)) };
        const { altura, fileiras } = medidasDaGrade(p);
        expect(fileiras * altura + (fileiras - 1) * 3).toBeLessThanOrEqual(246.01);
      }
    }
  });
  it('uma folha por prancha, inicial primeiro, texto escapado', () => {
    const c = conjuntoEmBranco('t', '<b>Turma</b>');
    c.pranchas[0].casas[0].rotulo = '<script>';
    const { corpo } = htmlDoConjunto(c, { cores: true, recortar: false });
    expect(corpo).not.toContain('<script>');
    expect(corpo).toContain('&lt;b&gt;Turma');
    const ess = htmlDoConjunto(conjuntoEssencial(), { cores: false, recortar: true });
    expect(ess.corpo.match(/class="folha-caa"/g)).toHaveLength(conjuntoEssencial().pranchas.length);
    expect(ess.corpo.indexOf('Início')).toBeLessThan(ess.corpo.indexOf('Sinto'));
    expect(ess.css).toContain('dashed');
  });
  it('pictograma vira SVG; chave desconhecida, nada', () => {
    expect(svgDoPictograma('onibus')).toMatch(/^<svg/);
    expect(svgDoPictograma('nada')).toBe('');
  });
});

// contraste WCAG entre a tinta e cada cor de categoria (Perkins pede ≥ 7:1)
function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
describe('cores', () => {
  it('toda cor de categoria tem contraste ≥ 7:1 com a tinta', () => {
    for (const [cat, cor] of Object.entries(CORES_CAA)) {
      const razao = (luminancia(cor) + 0.05) / (luminancia(TINTA_CAA) + 0.05);
      expect(razao, cat).toBeGreaterThanOrEqual(7);
    }
  });
});

describe('casa no papel', () => {
  it('rótulo de duas palavras ocupa duas linhas e a figura encolhe; tudo cabe na altura', async () => {
    const { medidasDaCasa } = await import('./impressaoCaa');
    const um = medidasDaCasa('FRIO', 45, 50);
    const dois = medidasDaCasa('COM MEDO', 45, 50);
    expect(um.linhas).toBe(1);
    expect(dois.linhas).toBe(2);
    expect(dois.figura).toBeLessThan(um.figura);
    for (const r of ['DESCANSAR', 'OBRIGADO', 'POR FAVOR', 'COM MEDO', 'ÔNIBUS DA LINHA 10']) {
      for (const [lado, altura] of [[35.6, 39.8], [45, 50], [21.1, 23.6]]) {
        const m = medidasDaCasa(r, lado, altura);
        expect(m.figura + m.linhas * m.letra * 1.12, r).toBeLessThanOrEqual(altura - 5.9);
        const maior = Math.max(...r.split(' ').map((p) => p.length));
        expect(maior * 0.72 * m.letra, r).toBeLessThanOrEqual(lado * 0.881);
      }
    }
  });
});

describe('arrumar (arrastar no editor)', () => {
  const prancha = () => ({ id: 'p', titulo: 'P', colunas: 2, casas: [casa('A'), casa('B'), casa(''), casa('D')] });
  it('troca as duas casas e deixa as outras onde estavam', () => {
    const p = prancha();
    expect(trocarCasas(p, 0, 3)).toBe(true);
    expect(p.casas.map((c) => c.rotulo)).toEqual(['D', 'B', '', 'A']);
  });
  it('soltar sobre a vazia leva a casa e deixa o lugar vazio', () => {
    const p = prancha();
    trocarCasas(p, 1, 2);
    expect(p.casas.map((c) => c.rotulo)).toEqual(['A', '', 'B', 'D']);
  });
  it('fora da prancha ou no mesmo lugar não mexe em nada', () => {
    const p = prancha();
    for (const [de, para] of [[0, 0], [-1, 2], [1, 4], [0.5, 1]]) expect(trocarCasas(p, de, para)).toBe(false);
    expect(p.casas.map((c) => c.rotulo)).toEqual(['A', 'B', '', 'D']);
  });
});
