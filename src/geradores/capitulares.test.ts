import { describe, expect, it } from 'vitest';
import { LATINO } from '../conteudo/alfabetos';
import { fichasDoCaderno, opcoesDeFolha } from './cadernos';
import { COLECOES, matriz, type Colecao } from './capitulares';
import { codificar, decodificar } from './codigo';
import { fazerFolhas, type Pedido } from './pedido';
import { chaveDaPintura, folhaParaPintar } from './pintar';

const colecoes = Object.keys(COLECOES) as Colecao[];

describe('Letras enfeitadas na Oficina', () => {
  it.each(colecoes)('%s começa com o alfabeto recortável em uma única folha', (caderno) => {
    const pedido: Pedido = { tipo: 'alfabetos', caderno, folha: 'tabela' };
    const opcoes = opcoesDeFolha(caderno);
    expect(opcoes[0].valor).toBe('tabela');
    expect(new Set(opcoes.map(o => o.valor)).size).toBe(opcoes.length);
    const folhas = fazerFolhas(pedido).folhas;
    expect(folhas).toHaveLength(1);
    const { svg } = folhas[0];
    expect(svg).toContain('data-folha-a4="true"');
    expect(svg).toContain('stroke-dasharray=');
    expect(Array.from(svg.matchAll(/aria-label="Letra ([A-Z]) enfeitada"/g), m => m[1])).toEqual(LATINO.map(l => l[0]));
    for (const [mai] of LATINO) expect(svg).toContain(`id="regiao-letra-${mai}-parte-1"`);
    const ids = (s: string) => Array.from(s.matchAll(/id="(regiao-[^"]+)"/g), m => m[1]);
    const originais = ids(svg);
    expect(new Set(originais).size).toBe(originais.length);
    expect(ids(folhaParaPintar(svg).svg)).toEqual(originais);
    expect(ids(fazerFolhas({ ...pedido, ampliada: true }).folhas[0].svg)).toEqual(originais);
    const cadernoInteiro = fazerFolhas({ ...pedido, folha: 'caderno' }).folhas;
    expect(cadernoInteiro).toHaveLength(27);
    expect(cadernoInteiro[0].svg).toBe(svg);
    expect(cadernoInteiro.slice(1)).toEqual(fazerFolhas({ ...pedido, folha: '' }).folhas);
  });

  it.each(colecoes)('%s tem 26 fichas individuais, cada letra simples e a capitular recebem o balde', (caderno) => {
    const fichas = fichasDoCaderno(caderno).slice(1);
    expect(fichas).toHaveLength(26);
    for (const [i, ficha] of fichas.entries()) {
      const [mai, min, , dica] = LATINO[i];
      expect(matriz(caderno, mai)).toContain('viewBox="0 0 300 300"');
      expect(ficha.id).toBe(min);
      expect(ficha.titulo).toBe(mai + ' ' + dica);
      const { svg } = ficha;
      expect(svg).toContain('data-folha-a4="true"');
      expect(svg).toContain('aria-label="Letra ' + mai + ' enfeitada"');
      expect(svg).toContain('id="regiao-maiuscula" class="colorir-alvo"');
      expect(svg).toContain('id="regiao-minuscula" class="colorir-alvo"');
      expect(svg).toMatch(/id="regiao-f1"[^>]*class="colorir-alvo"/);
      expect(svg).not.toMatch(/<(?:text|image|script)\b|(?:NaN|Infinity|undefined)/);
      // A tela de pintura volta a preparar a folha. Os IDs precisam sobreviver.
      const ids = (s: string) => Array.from(s.matchAll(/id="(regiao-[^"]+)"/g), m => m[1]);
      const originais = ids(svg);
      expect(new Set(originais).size).toBe(originais.length);
      expect(ids(folhaParaPintar(svg).svg)).toEqual(originais);
    }
  });

  it('trocar de desenho mantém as opções e cada ficha tem uma chave de pintura própria', () => {
    const chaves = new Set<string>();
    for (const caderno of colecoes) {
      expect(opcoesDeFolha(caderno)).toEqual(opcoesDeFolha('vivario'));
      const pedido: Pedido = { tipo: 'alfabetos', caderno, folha: '' };
      expect(fazerFolhas(pedido).folhas).toHaveLength(26);
      expect(fazerFolhas({ ...pedido, folha: 'grupo:Vogais' }).folhas).toHaveLength(5);
      expect(fazerFolhas({ ...pedido, folha: 'grupo:Consoantes' }).folhas).toHaveLength(21);
      for (const folha of ['tabela', ...LATINO.map(l => l[1])]) {
        const ficha = { ...pedido, folha };
        const r = codificar(ficha);
        if ('erro' in r) throw Error(r.erro);
        chaves.add(chaveDaPintura(r.codigo, 0, 0));
        const d = decodificar(r.codigo);
        if ('erro' in d) throw Error(d.erro);
        expect(d.pedido).toEqual(ficha);
        expect(fazerFolhas(d.pedido).folhas).toHaveLength(1);
      }
    }
    expect(chaves.size).toBe(81);
  });

  it('ampliar engrossa o traço e preserva as regiões da ficha de origem', () => {
    const pedido: Pedido = { tipo: 'alfabetos', caderno: 'vivario', folha: 'a' };
    const normal = fazerFolhas(pedido).folhas[0].svg;
    const grande = fazerFolhas({ ...pedido, ampliada: true }).folhas[0].svg;
    expect(grande).not.toBe(normal);
    expect(grande.match(/id="regiao-[^"]+"/g)).toEqual(normal.match(/id="regiao-[^"]+"/g));
  });
});
