// Prova de Fogo do fatiador do TTS (o contorno do bug de fala longa do
// Chrome só funciona se NENHUM pedaço passar do limite).

import { describe, expect, it } from 'vitest';
import {
  chaveDaFala,
  esperaAntesDoSom,
  fatiar,
  montarFila,
  ordenarVozes,
  registrarNarracao,
  RESPIRO_DEPOIS_DO_MICROFONE,
} from './tts';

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

describe('microfone → voz (início da fala cortado)', () => {
  const fechado = { aberto: false, desde: 0, respiroAte: 0 };
  it('nada tocando e sem microfone: a voz sai na hora, dentro do toque', () => {
    expect(esperaAntesDoSom(1000, fechado, false, true)).toBe(0);
  });
  it('cancelou uma fala sintética: 120 ms contra a trava do Chrome', () => {
    expect(esperaAntesDoSom(1000, fechado, true, true)).toBe(120);
    // gravação não passa pela fila do Chrome: sai na hora
    expect(esperaAntesDoSom(1000, fechado, true, false)).toBe(0);
  });
  it('microfone aberto: a resposta espera ele fechar', () => {
    expect(esperaAntesDoSom(1000, { aberto: true, desde: 900, respiroAte: 0 }, false, true)).toBe('microfone');
  });
  it('microfone acabou de fechar: espera o respiro inteiro', () => {
    const m = { aberto: false, desde: 0, respiroAte: 1000 + RESPIRO_DEPOIS_DO_MICROFONE };
    expect(esperaAntesDoSom(1000, m, false, true)).toBe(RESPIRO_DEPOIS_DO_MICROFONE);
    expect(esperaAntesDoSom(1000 + RESPIRO_DEPOIS_DO_MICROFONE + 1, m, false, true)).toBe(0);
  });
  it('microfone esquecido aberto não cala o app para sempre', () => {
    expect(esperaAntesDoSom(60_000, { aberto: true, desde: 0, respiroAte: 0 }, false, true)).toBe(0);
  });
});
