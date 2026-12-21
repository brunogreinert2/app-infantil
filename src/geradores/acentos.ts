// Sinais das Oficinas do Vivário e Gótica (1798). A matriz tem 300 × 342
// com acento e 300 × 300 sem ele. A cedilha ocupa a faixa inferior.
const sinais: Record<'vivario' | 'gotica', Record<number, string>> = {
  vivario: {
    768: 'M179 38L137 6Q128 1 117 13L162 38Z',
    769: 'M121 38L163 6Q172 1 183 13L138 38Z',
    770: 'M113 36L142 6H158L187 36H170L150 22L130 36Z',
    771: 'M108 32Q116 0 145 12Q171 26 180 7L193 11Q180 46 151 30Q129 17 121 36Z',
    776: 'M134 22a10 10 0 1 1-20 0a10 10 0 1 1 20 0ZM186 22a10 10 0 1 1-20 0a10 10 0 1 1 20 0Z',
    807: 'M145 298H161L155 306C192 308 177 348 124 336L127 326C157 333 172 315 137 317Z'
  },
  gotica: {
    768: 'M176 35L137 5L119 15L161 35Z',
    769: 'M124 35L163 5L181 15L139 35Z',
    770: 'M104 36L141 5H159L196 36L173 32L150 21L127 32Z',
    771: 'M105 34Q111 -3 152 12Q177 24 187 5L197 9Q186 46 152 31Q125 19 113 38Z',
    776: 'M125 6l16 15 -16 15 -16 -15ZM175 6l16 15 -16 15 -16 -15Z',
    807: 'M145 302H160L155 309Q182 308 174 326Q169 340 122 337L127 328Q170 330 152 318L137 319Z'
  }
};

export function sinal(colecao: string, letra: string): string | undefined {
  const marca = letra.normalize('NFD').codePointAt(1);
  return marca ? sinais[colecao === 'vivario' ? 'vivario' : 'gotica'][marca] : undefined;
}
