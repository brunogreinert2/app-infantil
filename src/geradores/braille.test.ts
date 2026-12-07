import { describe, expect, it } from 'vitest';
import { celas, comBraille, desenharBraille, textoDaPeca, unicodeBraille } from './braille';
import { svgAlfabetoBrailleA4, svgMoldeBrailleA4 } from './folhasBraille';
import * as jogos from './jogosDeMesa';
import { lerPecas, svgCartoesDeFraseA4, svgMemoriaA4 } from './jogosDeMesa';
import { comAmpliada } from './comum';
import { fazerFolhas, pedidoInicial, type Pedido } from './pedido';
import { codificar, decodificar } from './codigo';
import { htmlDoConjunto } from '../caa/impressaoCaa';
import { conjuntoEssencial } from '../caa/padrao';

describe('braille da língua portuguesa (grau 1)', () => {
  it('letras, maiúsculas e palavra toda em maiúsculas', () => {
    expect(unicodeBraille('casa')).toBe('⠉⠁⠎⠁');
    expect(unicodeBraille('Theo')).toBe('⠨⠞⠓⠑⠕');
    expect(unicodeBraille('CASA')).toBe('⠨⠨⠉⠁⠎⠁');
    // uma letra só, maiúscula: sinal simples
    expect(unicodeBraille('A')).toBe('⠨⠁');
  });

  it('as letras acentuadas do português e o ç', () => {
    expect(unicodeBraille('á à â ã')).toBe('⠷⠀⠫⠀⠡⠀⠜');
    expect(unicodeBraille('é ê í ó ô õ ú ü')).toBe('⠿⠀⠣⠀⠌⠀⠬⠀⠹⠀⠪⠀⠾⠀⠳');
    expect(unicodeBraille('ç')).toBe('⠯');
    expect(unicodeBraille('pão')).toBe('⠏⠜⠕');
    expect(unicodeBraille('ÁGUA')).toBe('⠨⠨⠷⠛⠥⠁');
  });

  it('números com o sinal de número, e a letra depois do número', () => {
    expect(unicodeBraille('2026')).toBe('⠼⠃⠚⠃⠋');
    expect(unicodeBraille('3,5')).toBe('⠼⠉⠂⠑');
    expect(unicodeBraille('2a')).toBe('⠼⠃⠰⠁');
    expect(unicodeBraille('7 dias')).toBe('⠼⠛⠀⠙⠊⠁⠎');
  });

  it('pontuação comum; o que não conhece fica de fora', () => {
    expect(unicodeBraille('Oi, tudo bem?')).toBe('⠨⠕⠊⠂⠀⠞⠥⠙⠕⠀⠃⠑⠍⠢');
    expect(unicodeBraille('guarda-chuva')).toBe('⠛⠥⠁⠗⠙⠁⠤⠉⠓⠥⠧⠁');
    expect(celas('🙂')).toEqual([]);
  });

  it('peça toda em maiúsculas vai em minúsculas no braille; nome próprio fica', () => {
    expect(textoDaPeca('ÁGUA')).toBe('água');
    expect(textoDaPeca('Theo')).toBe('Theo');
  });

  it('desenha no tamanho real (6 mm de cela) e encolhe só se não couber', () => {
    const real = desenharBraille('casa', 0, 0);
    // 3 celas de 6 mm + a última (2,5 + 1,5 mm) = 22 mm
    expect(real.escala).toBe(1);
    expect(real.largura).toBeCloseTo((22 * 800) / 190, 1);
    const apertado = desenharBraille('casa', 0, 0, { max: 50 });
    expect(apertado.escala).toBeLessThan(1);
    expect(apertado.largura).toBeCloseTo(50, 5);
    // ponto cheio + lugar vazio: casa tem 1+1+3+1 pontos cheios
    expect(real.svg).toContain('data-braille');
  });
});

describe('braille nas folhas', () => {
  const pecas = lerPecas('CASA\nÁGUA\nEU\nQUERO');

  it('a memória só leva braille com o liga/desliga ligado', () => {
    const sem = svgMemoriaA4(pecas);
    const com = comBraille(true, () => svgMemoriaA4(pecas));
    expect(sem[0].svg).not.toContain('data-braille');
    expect(com[0].svg).toContain('data-braille');
  });

  it('memória braille: metade das cartas só em braille', () => {
    const f = svgMemoriaA4(pecas, { par: 'braille' });
    expect((f[0].svg.match(/data-braille/g) ?? []).length).toBe(4);
  });

  it('a folha ampliada faz cartas maiores (6 por folha)', () => {
    const normal = svgMemoriaA4(lerPecas('A\nB\nC\nD\nE\nF'));
    const grande = comAmpliada(true, () => svgMemoriaA4(lerPecas('A\nB\nC\nD\nE\nF')));
    expect(normal.length).toBe(1);
    expect(grande.length).toBe(2);
  });

  it('cartões de frase: uma carta por palavra e a tira da frase no fim', () => {
    const f = svgCartoesDeFraseA4(pecas);
    expect(f.map((x) => x.titulo)).toEqual(['Cartões de frase 1 de 1', 'Tira da frase']);
  });

  it('o alfabeto e o molde saem inteiros, sem número estragado', () => {
    for (const f of [...svgAlfabetoBrailleA4(), ...svgMoldeBrailleA4(['BOLA', 'Eu quero pão', 'Theo', '2026'])]) {
      expect(f.svg).toContain('data-folha-a4="true"');
      expect(f.svg).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('o braille vai e volta pelo código; desligado, o código é o de sempre', () => {
    const p: Pedido = { ...pedidoInicial('jogo', new Date(2026, 0, 1)) };
    const antes = codificar(p);
    const com = codificar({ ...p, braille: true });
    expect('codigo' in antes && 'codigo' in com && antes.codigo !== com.codigo).toBe(true);
    const d = 'codigo' in com ? decodificar(com.codigo) : { erro: '' };
    expect('pedido' in d && d.pedido.braille).toBe(true);
    expect(fazerFolhas({ ...p, braille: true }).folhas[0].svg).toContain('data-braille');
    expect(fazerFolhas(p).folhas[0].svg).not.toContain('data-braille');
  });

  it('a folha de braille tem código', () => {
    const r = codificar({ ...(pedidoInicial('braille') as Pedido), modelo: 'molde' } as Pedido);
    expect(r).toHaveProperty('codigo');
  });

  it('a prancha impressa leva o braille só quando pedido', () => {
    const c = conjuntoEssencial();
    expect(htmlDoConjunto(c, { cores: true, recortar: false }).corpo).not.toContain('class="braille"');
    expect(htmlDoConjunto(c, { cores: true, recortar: false, braille: true }).corpo).toContain('class="braille"');
  });
});

describe('pictogramas da prancha na oficina', () => {
  it('cartas coloridas e em preto e branco, com verso; prancha por assunto', async () => {
    const { gruposDePictogramas } = await import('./pictogramasFolha');
    const grupos = gruposDePictogramas();
    expect(grupos.map((g) => g.id)).toEqual([
      'inicio', 'sinto', 'lugares', 'comida', 'escola',
      // os temas de sempre (2026-12-02), na ordem da lista
      'bichos', 'frutas', 'corpo', 'casa', 'transporte', 'natureza', 'cores', 'profissoes', 'brinquedos', 'inclusao',
      'pessoas', 'acoes', 'preferencial',
      'cartas-que-falam',
      'rotina',
    ]);
    const base = pedidoInicial('pictogramas') as Pedido & { tipo: 'pictogramas' };
    const cor = fazerFolhas(base);
    expect(cor.folhas[0].svg).toContain('#fff1a8');
    const pb = fazerFolhas({ ...base, cores: false, verso: true });
    expect(pb.folhas[0].svg).not.toContain('#fff1a8');
    // cada folha de cartas vem seguida do seu verso (frente e verso)
    expect(pb.folhas.length % 2).toBe(0);
    expect(pb.folhas[1].titulo).toMatch(/— verso$/);
    expect(pb.folhas[1].svg).toContain('QUEM');
    const prancha = fazerFolhas({ ...base, modelo: 'prancha' });
    // as pranchas se encaixam (duas de duas linhas na mesma folha), e nenhuma some
    expect(prancha.folhas.length).toBeLessThan(grupos.length);
    const nomes = prancha.folhas.flatMap((f) => f.titulo.replace('Prancha — ', '').split(' · '));
    for (const g of grupos) expect(nomes.some((x) => x.startsWith(g.nome))).toBe(true);
    for (const f of [...cor.folhas, ...prancha.folhas]) expect(f.svg).not.toMatch(/NaN|undefined|Infinity/);
    // o verso de «Montar frase»: a cor de cada monte, o nome dele, colunas espelhadas
    const frase = fazerFolhas({ ...base, folha: 'frase', verso: true });
    const titulos = frase.folhas.map((f) => f.titulo);
    expect(titulos.filter((t) => t.endsWith('— verso'))).toHaveLength(3);
    const [quem, faz, oque] = titulos.flatMap((t, i) => (t.endsWith('— verso') ? [frase.folhas[i].svg] : []));
    expect(quem).toContain('#fff1a8');
    expect(quem).toContain('QUEM');
    expect(faz).toContain('#cdeec0');
    expect(faz).toContain('O QUE FAZ');
    expect(oque).toContain('#ffdcbc');
    expect(oque).toContain('O QUÊ');
    // o verso é igual à frente (2026-12-05): o mesmo tracejado, as mesmas
    // casas de cor, sem moldura arredondada nem cor passando da carta
    const tracejado = (svg: string) => svg.match(/<path d="[^"]*" fill="none" stroke="[^"]*" stroke-width="1.6" stroke-dasharray="9 7"\/>/g);
    expect(tracejado(quem)).toEqual(tracejado(frase.folhas[0].svg));
    expect(quem).not.toMatch(/rx="/);
    const casas = (svg: string) => (svg.match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#fff1a8"/g) ?? []).sort();
    expect(casas(quem)).toEqual(casas(frase.folhas[0].svg));
    for (const f of frase.folhas) expect(f.svg).not.toMatch(/NaN|undefined|Infinity/);
    // no jogo com caixinha, uma folha em branco atrás de cada caixinha
    const jogo = fazerFolhas({ ...base, modelo: 'jogo', folha: 'frase', verso: true });
    const ate = jogo.folhas.findIndex((f) => f.titulo === 'Tira da frase');
    expect(ate % 2).toBe(0);
    const r = codificar({ ...base, modelo: 'prancha', folha: 'sinto', cores: false });
    const d = 'codigo' in r ? decodificar(r.codigo) : { erro: '' };
    expect('pedido' in d && d.pedido.tipo === 'pictogramas' && d.pedido.folha).toBe('sinto');
  });
});

describe('jogo completo: cartas e caixinha', () => {
  it('cada assunto sai com as cartas e a caixa; a caixa é um cubo para as cartas de 55 mm', async () => {
    const { medidasDaCaixa, gruposDePictogramas } = await import('./pictogramasFolha');
    expect(medidasDaCaixa(55)).toMatchObject({ lado: 58, altura: 58 });
    const grande = medidasDaCaixa(78);
    // cabe no A4 (269 mm úteis)
    expect(10 + grande.lingueta + grande.lado * 2 + grande.altura * 2).toBeLessThanOrEqual(259);
    const base = pedidoInicial('pictogramas') as Pedido & { tipo: 'pictogramas' };
    const r = fazerFolhas({ ...base, modelo: 'jogo', folha: 'sinto', braille: true });
    // Sinto tem 16: 12 numa folha e as 4 que sobram nos cantos da caixinha (mais 1 repetida)
    expect(r.folhas.map((f) => f.titulo)).toEqual(['Sinto — Cartas 1 de 1', 'Sinto — caixinha']);
    expect(r.folhas[1].svg.match(/stroke-dasharray="9 7"/g)).toHaveLength(5);
    expect(r.folhas[1].svg).toContain('data-braille');
    const todos = fazerFolhas({ ...base, modelo: 'jogo', ampliada: true, cores: false });
    expect(todos.folhas.filter((f) => f.titulo.endsWith('caixinha')).length).toBe(gruposDePictogramas().length);
    for (const f of todos.folhas) expect(f.svg).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('caixinha para pintar', () => {
  it('o desenho da tampa e dos lados guarda o giro quando vai para o fim da folha', async () => {
    const { comCasas } = await import('./comum');
    const { folhaParaPintar } = await import('./pintar');
    const base = pedidoInicial('pictogramas') as Pedido & { tipo: 'pictogramas' };
    const caixa = comCasas(() => fazerFolhas({ ...base, modelo: 'jogo', folha: 'sinto' })).folhas[1].svg;
    const { svg } = folhaParaPintar(caixa);
    // os desenhos (as partes pintáveis da figura) vêm depois de tudo; antes
    // do conserto (2026-12-04) chegavam lá sem o rotate e a figura da tampa
    // caía por cima do nome SINTO
    // (as cartas dos cantos, de 2026-12-04, também têm partes pintáveis, sem giro)
    expect(svg).toContain('data-parte="1"');
    for (const graus of ['180', '-90', '90']) expect(svg).toMatch(new RegExp(`rotate\\(${graus} [^)]*\\)"><g[^>]*>[\\s\\S]*?data-parte="1"`));
  });
});

describe('verso das cartas de pictogramas', () => {
  it('espelha as colunas para o frente e verso', async () => {
    const { versoDeCartas } = await import('./pictogramasFolha');
    const svg = versoDeCartas([{ texto: 'EU', figura: 'eu', categoria: 'pessoa' }], 'Verso', true);
    // a carta da primeira coluna na frente sai na última coluna do verso (com a sangria de 3 mm à direita)
    const m = svg.match(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"[^>]*fill="#fff1a8"/);
    expect(m).not.toBeNull();
    expect(Number(m![1]) + Number(m![2])).toBeGreaterThan(740);
  });
});

describe('modo otimizado', () => {
  it('20 cartas de 47 mm por folha; Montar frase sem folha nova por monte', () => {
    const base = pedidoInicial('pictogramas') as Pedido & { tipo: 'pictogramas' };
    const normal = fazerFolhas({ ...base, folha: 'frase' });
    const muq = fazerFolhas({ ...base, folha: 'frase', economia: true });
    // 3 folhas de cartas + tira → 2 folhas de cartas + tira
    expect(normal.folhas).toHaveLength(4);
    expect(muq.folhas).toHaveLength(3);
    expect(muq.folhas[0].svg.match(/stroke-dasharray/g)).toHaveLength(1);
    const comVerso = fazerFolhas({ ...base, folha: 'frase', economia: true, verso: true });
    expect(comVerso.folhas.map((f) => f.titulo).filter((t) => t.endsWith('— verso'))).toHaveLength(2);
    // na folha de cartas, a carta tem 47 mm
    const { gradeDeCartas, comEconomia } = jogos;
    expect(comEconomia(true, () => gradeDeCartas().porFolha)).toBe(20);
    expect(gradeDeCartas().porFolha).toBe(12);
    // na ampliada, nada muda
    const amp = fazerFolhas({ ...base, folha: 'frase', economia: true, ampliada: true });
    const ampNormal = fazerFolhas({ ...base, folha: 'frase', ampliada: true });
    expect(amp.folhas.length).toBe(ampNormal.folhas.length);
    const jogo = fazerFolhas({ ...base, modelo: 'jogo', folha: 'frase', economia: true });
    expect(jogo.folhas.map((f) => f.titulo).filter((t) => t.includes('caixinha'))).toHaveLength(3);
    expect(jogo.folhas.some((f) => f.svg.includes('Cabem as cartas de 47 mm'))).toBe(true);
    for (const f of [...muq.folhas, ...comVerso.folhas, ...jogo.folhas]) expect(f.svg).not.toMatch(/NaN|undefined|Infinity/);
    const r = codificar({ ...base, folha: 'frase', economia: true });
    const d = 'codigo' in r ? decodificar(r.codigo) : { erro: '' };
    expect('pedido' in d && d.pedido.economia).toBe(true);
  });
});

describe('folha cheia e braille do verso (2026-12-04)', () => {
  it('a última folha de cartas não tem casa em branco', () => {
    const base = pedidoInicial('pictogramas') as Pedido & { tipo: 'pictogramas' };
    const lugares = fazerFolhas({ ...base, folha: 'lugares' });
    // 8 lugares → 12 cartas (as 4 primeiras de novo)
    expect(lugares.folhas[0].svg.match(/fill="#e6dccd"/g)).toHaveLength(12);
    const muq = fazerFolhas({ ...base, folha: 'frase', economia: true });
    expect(muq.folhas[1].svg.match(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+" fill="#(?!ffffff)/g)).toHaveLength(20);
  });

  it('no verso o braille vai no alto da carta; na frente, no pé', async () => {
    const { versoDeCartas } = await import('./pictogramasFolha');
    const { face } = jogos;
    const p = { texto: 'EU', figura: 'eu', categoria: 'pessoa' as const };
    const yDoPrimeiroPonto = (svg: string) => Number(svg.match(/data-braille="1"[^>]*><path d="M[\d.]+ ([\d.]+)/)![1]);
    const frente = comBraille(true, () => face(p, 0, 112, 232, 232));
    const verso = comBraille(true, () => versoDeCartas([p], 'Verso', true));
    expect(yDoPrimeiroPonto(frente)).toBeGreaterThan(112 + 232 / 2);
    expect(yDoPrimeiroPonto(verso)).toBeLessThan(112 + 232 / 2);
  });
});
