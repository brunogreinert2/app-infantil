// Prova de Fogo do fatiador do TTS (o contorno do bug de fala longa do
// Chrome só funciona se NENHUM pedaço passar do limite).

import { describe, expect, it } from 'vitest';
import { chaveDaFala, fatiar, montarFila, ordenarVozes, registrarNarracao } from './tts';

describe('fatiar', () => {
  it('texto curto vira um pedaço só', () => {
    expect(fatiar('Oi, tudo bem?')).toEqual(['Oi, tudo bem?']);
  });

  it('capítulo longo: nenhum pedaço passa de 240 caracteres', () => {
    const capitulo = Array.from(
      { length: 60 },
      (_, i) => `Esta é a frase número ${i} da história, com um tamanho razoável para leitura.`,
    ).join(' ');
    const pedacos = fatiar(capitulo);
    expect(pedacos.length).toBeGreaterThan(5);
    for (const p of pedacos) expect(p.length).toBeLessThanOrEqual(240);
    // nada se perde: o texto remontado contém todas as frases
    expect(pedacos.join(' ')).toContain('frase número 59');
  });

  it('frase gigante sem ponto final quebra por vírgula', () => {
    const semPonto = Array.from({ length: 40 }, (_, i) => `item ${i}`).join(', ');
    const pedacos = fatiar(semPonto);
    expect(pedacos.length).toBeGreaterThan(1);
  });

  it('vazio não explode', () => {
    expect(fatiar('')).toEqual([]);
  });
});

describe('narração gravada', () => {
  it('chaveDaFala ignora caixa, espaços e pontuação das pontas', () => {
    expect(chaveDaFala('  Telhado! ')).toBe('telhado');
    expect(chaveDaFala('«Casa amarela»')).toBe('casa amarela');
    expect(chaveDaFala('Era uma vez,   um rei.')).toBe('era uma vez, um rei');
  });

  it('sem pacote registrado, tudo vai para a voz sintética', () => {
    registrarNarracao(null);
    expect(montarFila('Telhado').every((p) => !p.gravacao)).toBe(true);
  });

  it('bloco com gravação vai inteiro; o resto é fatiado e procurado frase a frase', () => {
    const mapa: Record<string, string> = {
      telhado: '/narracao/telhado.mp3',
      'era uma vez um rei': '/narracao/rei.mp3',
    };
    registrarNarracao((t) => mapa[chaveDaFala(t)]);
    expect(montarFila('Telhado!')).toEqual([{ texto: 'Telhado!', gravacao: '/narracao/telhado.mp3' }]);
    const fila = montarFila('', ['Era uma vez um rei.', 'Ele tinha um gato. Era uma vez um rei.']);
    expect(fila[0]).toEqual({ texto: 'Era uma vez um rei.', gravacao: '/narracao/rei.mp3' });
    expect(fila[1]).toEqual({ texto: 'Ele tinha um gato. Era uma vez um rei.' });
    registrarNarracao(null);
  });

  it('pacote que explode não derruba a fala', () => {
    registrarNarracao(() => {
      throw new Error('quebrou');
    });
    expect(montarFila('Telhado')).toEqual([{ texto: 'Telhado' }]);
    registrarNarracao(null);
  });
});

describe('ordenarVozes', () => {
  it('pt-BR primeiro, as melhores na frente', () => {
    const v = (name: string, lang: string, localService = true) => ({ name, lang, localService });
    const ordem = ordenarVozes([
      v('Daniel', 'en-GB'),
      v('Joana', 'pt-PT'),
      v('Luciana', 'pt-BR'),
      v('Microsoft Francisca Online (Natural)', 'pt-BR', false),
    ]).map((x) => x.name);
    expect(ordem).toEqual(['Microsoft Francisca Online (Natural)', 'Luciana', 'Joana', 'Daniel']);
  });
});
