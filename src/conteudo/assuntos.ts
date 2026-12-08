// OS TEMAS DE SEMPRE (pedido do Bruno, 2026-12-02): uma lista só, dois lugares.
//
// Cada tema existe nos JOGOS (caça-palavras e cruzadinha) e na PRANCHA (uma
// prancha-filha, aberta pela pasta TEMAS), com as MESMAS palavras e os MESMOS
// desenhos. Quem vê SINTO na prancha vê o mesmo rosto em Sentimentos nos
// jogos; quem acha GATO no caça-palavras toca o mesmo gato na prancha.
//
// Daqui saem:
//   - CRUZADINHAS_PRONTAS (src/geradores/cruzadinhasProntas.ts): palavra + dica;
//   - as pranchas-filhas do Essencial (src/caa/padrao.ts): rótulo, categoria e
//     desenho de cada casa, e a pasta de cada tema na prancha Temas.
//
// REGRAS QUE NÃO SE QUEBRAM
//   - SÓ ACRESCENTAR NO FIM. O `id` do tema pode estar guardado num aparelho
//     (progresso da criança) e é o id da prancha-filha.
//   - Sinto, Lugares, Comida e Escola já eram pranchas antes desta lista: as
//     casas delas continuam com o mesmo id e na mesma ordem (a criança que usa
//     prancha aprende a POSIÇÃO). Palavra nova entra no fim.
//   - `palavra` é o que vai na grade: uma palavra só, sem espaço. Quando a
//     prancha escreve diferente (COM MEDO), o rótulo vai em `casa.rotulo`.

import type { CategoriaCaa } from '../caa/modelo';

export interface PalavraDoTema {
  /** a palavra da grade, em maiúsculas */
  palavra: string;
  /** a dica da cruzadinha */
  dica: string;
  /** chave em PICTOGRAMAS */
  pictograma: string;
  /** o que a casa da prancha tem de diferente da palavra */
  casa?: { id?: string; rotulo?: string; fala?: string; naFrase?: string; categoria?: CategoriaCaa };
  /**
   * só na prancha, fora dos jogos: a palavra curta demais para a grade (EU,
   * IR) ou que mora dentro de outra (ELE em ELES), que o caça-palavras não
   * consegue esconder sozinha. Na prancha ela faz falta; no jogo, não.
   */
  soNaPrancha?: true;
}

export interface TemaComum {
  /** id do tema nos jogos (eterno) */
  id: string;
  /** o nome nos jogos e no título da folha impressa */
  nome: string;
  /** o desenho do tema: o botão dos jogos e a pasta da prancha */
  pictograma: string;
  /** a cor das casas na prancha (chave de Fitzgerald) */
  categoria: CategoriaCaa;
  /** a prancha-filha: id, título e o que vai escrito na pasta */
  prancha: { id: string; titulo: string; pasta: string };
  palavras: PalavraDoTema[];
}

const p = (palavra: string, pictograma: string, dica: string, casa?: PalavraDoTema['casa']): PalavraDoTema =>
  casa ? { palavra, dica, pictograma, casa } : { palavra, dica, pictograma };
/** uma palavra que fica só na prancha (ver `soNaPrancha`) */
const sp = (palavra: string, pictograma: string, dica: string): PalavraDoTema => ({ palavra, dica, pictograma, soNaPrancha: true });

/** SÓ ACRESCENTAR NO FIM. */
export const TEMAS_COMUNS: TemaComum[] = [
  {
    id: 'bichos',
    nome: 'Bichos',
    pictograma: 'cachorro',
    categoria: 'coisa',
    prancha: { id: 'bichos', titulo: 'Bichos', pasta: 'BICHOS' },
    palavras: [
      p('GATO', 'gato', 'Mia e gosta de leite.'),
      p('CACHORRO', 'cachorro', 'Late e abana o rabo.'),
      p('PATO', 'pato', 'Nada na lagoa e faz quá-quá.'),
      p('VACA', 'vaca', 'Dá leite e faz muuu.'),
      p('LEÃO', 'leao', 'Tem juba e é chamado de rei.'),
      p('COELHO', 'coelho', 'Tem orelhas compridas e pula.'),
      p('PEIXE', 'peixe', 'Vive na água e tem escamas.'),
      p('CAVALO', 'cavalo', 'Corre rápido e tem crina.'),
    ],
  },
  {
    id: 'frutas',
    nome: 'Frutas',
    pictograma: 'uva',
    categoria: 'coisa',
    prancha: { id: 'frutas', titulo: 'Frutas', pasta: 'FRUTAS' },
    palavras: [
      p('BANANA', 'banana', 'Amarela, o macaco adora.'),
      p('MAÇÃ', 'maca', 'Vermelha e redonda, boa de morder.'),
      p('UVA', 'uva', 'Pequena, vem em cacho.'),
      p('LARANJA', 'laranja', 'Dá suco e tem gomos.'),
      p('MELANCIA', 'melancia', 'Verde por fora e vermelha por dentro.'),
      p('MORANGO', 'morango', 'Vermelho, cheio de pontinhos.'),
      p('ABACAXI', 'abacaxi', 'Tem coroa e casca que espeta.'),
      p('LIMÃO', 'limao', 'Verde e bem azedinho.'),
    ],
  },
  {
    id: 'corpo',
    nome: 'O corpo',
    pictograma: 'mao',
    categoria: 'coisa',
    prancha: { id: 'corpo', titulo: 'O corpo', pasta: 'CORPO' },
    palavras: [
      p('MÃO', 'mao', 'Tem cinco dedos.'),
      p('OLHO', 'olho', 'Com ele a gente vê.'),
      p('NARIZ', 'nariz', 'Com ele a gente sente o cheiro.'),
      p('BOCA', 'boca', 'Com ela a gente come e fala.'),
      p('ORELHA', 'orelha', 'Com ela a gente ouve.'),
      p('JOELHO', 'joelho', 'Dobra no meio da perna.'),
      p('CABEÇA', 'cabeca', 'Fica em cima do pescoço.'),
      p('BARRIGA', 'barriga', 'Ronca quando dá fome.'),
    ],
  },
  {
    id: 'casa',
    nome: 'A casa',
    pictograma: 'casa',
    categoria: 'coisa',
    prancha: { id: 'casa', titulo: 'A casa', pasta: 'CASA' },
    palavras: [
      p('CAMA', 'cama', 'Onde a gente dorme.'),
      p('MESA', 'mesa', 'Onde a gente come.'),
      p('CADEIRA', 'cadeira', 'Onde a gente senta.'),
      p('PORTA', 'porta', 'Abre para a gente entrar.'),
      p('JANELA', 'janela', 'Deixa a luz e o vento entrarem.'),
      p('SOFÁ', 'sofa', 'Banco macio da sala.'),
      p('TELHADO', 'telhado', 'Cobre a casa lá em cima.'),
      p('COZINHA', 'cozinha', 'Onde se faz a comida.'),
      // 2026-12-08 (revisão de onde cada desenho mora): o QUARTO é da casa
      sp('QUARTO', 'quarto', 'Onde fica a cama da gente.'),
    ],
  },
  {
    // já era prancha: as casas mantêm o id e a ordem
    id: 'escola',
    nome: 'A escola',
    pictograma: 'escola',
    categoria: 'coisa',
    prancha: { id: 'escola', titulo: 'Escola', pasta: 'ESCOLA' },
    palavras: [
      p('PROFESSORA', 'professora', 'Quem ensina a turma.', { categoria: 'pessoa' }),
      p('COLEGA', 'colega', 'Quem estuda na mesma turma.', { categoria: 'pessoa' }),
      p('LÁPIS', 'lapis', 'Escreve e pode ser apagado.'),
      p('CADERNO', 'caderno', 'Onde a gente escreve na aula.'),
      p('LIVRO', 'livro', 'Tem páginas e histórias.'),
      p('COMPUTADOR', 'computador', 'Tem tela e teclado.'),
      p('RECREIO', 'recreio', 'Hora de brincar e lanchar.'),
      // 2026-12-08 (Bruno: "música dentro de escola, nada a ver"): a MOCHILA
      // entra no lugar da MÚSICA, que foi para Brinquedos
      p('MOCHILA', 'mochila', 'Leva o caderno e o lanche para a escola.'),
    ],
  },
  {
    id: 'transporte',
    nome: 'Transporte',
    pictograma: 'onibus',
    categoria: 'coisa',
    prancha: { id: 'transporte', titulo: 'Transporte', pasta: 'TRANSPORTE' },
    palavras: [
      p('ÔNIBUS', 'onibus', 'Leva muita gente pela cidade.'),
      p('CARRO', 'carro', 'Tem quatro rodas e volante.'),
      p('BICICLETA', 'bicicleta', 'Tem duas rodas e pedal.'),
      p('AVIÃO', 'aviao', 'Voa lá no céu.'),
      p('BARCO', 'barco', 'Anda na água.'),
      p('TREM', 'trem', 'Anda nos trilhos.'),
      p('MOTO', 'moto', 'Tem duas rodas e motor.'),
      p('CAMINHÃO', 'caminhao', 'Leva carga pesada na estrada.'),
    ],
  },
  {
    id: 'natureza',
    nome: 'Natureza',
    pictograma: 'arvore',
    categoria: 'coisa',
    prancha: { id: 'natureza', titulo: 'Natureza', pasta: 'NATUREZA' },
    palavras: [
      p('SOL', 'sol', 'Brilha e esquenta de dia.'),
      p('LUA', 'lua', 'Aparece no céu à noite.'),
      p('CHUVA', 'chuva', 'Água que cai das nuvens.'),
      p('ÁRVORE', 'arvore', 'Tem tronco, galhos e folhas.'),
      p('FLOR', 'flor', 'Tem pétalas e perfume.'),
      p('RIO', 'rio', 'Água que corre até o mar.'),
      p('NUVEM', 'nuvem', 'Branca, flutua no céu.'),
      p('ESTRELA', 'estrela', 'Pisca no céu à noite.'),
    ],
  },
  {
    id: 'cores',
    nome: 'Cores',
    pictograma: 'cores',
    categoria: 'estado',
    prancha: { id: 'cores', titulo: 'Cores', pasta: 'CORES' },
    palavras: [
      p('AZUL', 'azul', 'A cor do céu sem nuvens.'),
      p('VERDE', 'verde', 'A cor da grama.'),
      p('AMARELO', 'amarelo', 'A cor do sol nos desenhos.'),
      p('VERMELHO', 'vermelho', 'A cor do morango.'),
      p('BRANCO', 'branco', 'A cor da nuvem.'),
      p('PRETO', 'preto', 'A cor da noite sem lua.'),
      p('ROSA', 'rosa', 'A cor do algodão-doce.'),
      p('MARROM', 'marrom', 'A cor do chocolate.'),
    ],
  },
  {
    id: 'profissoes',
    nome: 'Profissões',
    pictograma: 'bombeiro',
    categoria: 'pessoa',
    prancha: { id: 'profissoes', titulo: 'Profissões', pasta: 'PROFISSÕES' },
    palavras: [
      p('MÉDICO', 'medico', 'Cuida de quem está doente.'),
      p('BOMBEIRO', 'bombeiro', 'Apaga o fogo.'),
      p('PADEIRO', 'padeiro', 'Faz o pão.'),
      p('MOTORISTA', 'motorista', 'Dirige o ônibus.'),
      p('DENTISTA', 'dentista', 'Cuida dos dentes.'),
      p('CARTEIRO', 'carteiro', 'Entrega as cartas.'),
      p('COZINHEIRO', 'cozinheiro', 'Faz a comida do restaurante.'),
      p('AGRICULTOR', 'agricultor', 'Planta e colhe na roça.'),
    ],
  },
  {
    // já era prancha (Comida): as casas mantêm o id e a ordem
    id: 'comidas',
    nome: 'Comida',
    pictograma: 'comida',
    categoria: 'coisa',
    prancha: { id: 'comida', titulo: 'Comida', pasta: 'COMIDA' },
    palavras: [
      p('ÁGUA', 'agua', 'Mata a sede e não tem gosto.', { id: 'agua-comida' }),
      p('SUCO', 'suco', 'Feito de fruta espremida.'),
      p('LEITE', 'leite', 'Branco, vem da vaca.'),
      p('LANCHE', 'lanche', 'Comida no meio da tarde.'),
      p('FRUTA', 'fruta', 'Doce, nasce no pé: banana, maçã, uva.'),
      p('PÃO', 'pao', 'Sai quentinho da padaria.'),
      p('ALMOÇO', 'comer', 'A comida do meio do dia.', { id: 'almoco' }),
      p('DOCE', 'doce', 'Bala, bolo e brigadeiro.'),
      // 2026-12-08: o CAFÉ DA MANHÃ é refeição, como o ALMOÇO
      sp('CAFÉ DA MANHÃ', 'cafe', 'A primeira comida do dia.'),
    ],
  },
  {
    id: 'brinquedos',
    nome: 'Brinquedos',
    pictograma: 'pipa',
    categoria: 'coisa',
    prancha: { id: 'brinquedos', titulo: 'Brinquedos', pasta: 'BRINQUEDOS' },
    palavras: [
      p('BOLA', 'bola', 'Redonda, a gente chuta.'),
      p('PIPA', 'pipa', 'Voa no vento, presa na linha.'),
      p('BONECA', 'boneca', 'Tem roupa, cabelo e nome.'),
      p('CARRINHO', 'carrinho', 'Pequeno, a gente empurra no chão.'),
      p('PETECA', 'peteca', 'Tem penas e se bate com a mão.'),
      p('IOIÔ', 'ioio', 'Sobe e desce no barbante.'),
      p('PIÃO', 'piao', 'Gira, gira no chão.'),
      p('BALANÇO', 'balanco', 'Vai e vem no parquinho.'),
      // 2026-12-08: a MÚSICA saiu da Escola e veio brincar aqui
      sp('MÚSICA', 'musica', 'A gente canta e dança com ela.'),
    ],
  },
  {
    // já era prancha (Sinto): as casas mantêm o id e a ordem
    id: 'sentimentos',
    nome: 'Sentimentos',
    pictograma: 'sinto',
    categoria: 'estado',
    prancha: { id: 'sinto', titulo: 'Sinto', pasta: 'SINTO' },
    palavras: [
      p('FELIZ', 'feliz', 'Com um sorriso no rosto.'),
      p('TRISTE', 'triste', 'Com vontade de chorar.'),
      p('BRAVO', 'bravo', 'Com raiva de alguma coisa.'),
      p('CANSADO', 'cansado', 'Precisando descansar.'),
      p('MEDO', 'medo', 'O que se sente no escuro.', { rotulo: 'COM MEDO' }),
      p('NERVOSO', 'nervoso', 'Sem sossego, com o coração apertado.'),
      p('CALOR', 'calor', 'O que se sente no sol forte.', { fala: 'estou com calor', naFrase: 'com calor' }),
      p('FRIO', 'frio', 'O que se sente no inverno sem casaco.', { fala: 'estou com frio', naFrase: 'com frio' }),
      // mais sentimentos (2026-12-04, desenhos do ChatGPT): a prancha fica 4 × 4
      p('NOJO', 'nojo', 'O que se sente com cheiro ruim ou comida estragada.', { fala: 'estou com nojo', naFrase: 'com nojo' }),
      p('SAUDADE', 'saudade', 'Vontade de ver alguém que está longe.', { fala: 'estou com saudade', naFrase: 'com saudade' }),
      p('VERGONHA', 'vergonha', 'Vontade de esconder o rosto.', { fala: 'estou com vergonha', naFrase: 'com vergonha' }),
      p('FRUSTRAÇÃO', 'frustracao', 'Quando a gente tenta e não dá certo.', { fala: 'sinto frustração', naFrase: 'frustração' }),
      p('SURPRESA', 'surpresa', 'Quando acontece o que ninguém esperava.', { fala: 'que surpresa', naFrase: 'surpresa' }),
      p('CALMA', 'calma', 'Tranquilo, respirando devagar.', { fala: 'sinto calma', naFrase: 'calma' }),
      p('ORGULHO', 'orgulho', 'Alegria por uma coisa bem feita.', { fala: 'sinto orgulho', naFrase: 'orgulho' }),
      p('CARINHO', 'carinho', 'Vontade de abraçar quem a gente gosta.', { fala: 'sinto carinho', naFrase: 'carinho' }),
    ],
  },
  {
    // já era prancha (Lugares): as casas mantêm o id e a ordem
    id: 'lugares',
    nome: 'Lugares',
    pictograma: 'lugares',
    categoria: 'lugar',
    prancha: { id: 'lugares', titulo: 'Lugares', pasta: 'LUGARES' },
    palavras: [
      p('CASA', 'casa', 'Onde a família mora.'),
      p('ESCOLA', 'escola', 'Onde a gente estuda.', { id: 'escola-lugar' }),
      p('SALA', 'sala', 'Onde a turma tem aula.'),
      p('PÁTIO', 'patio', 'Lugar aberto da escola para brincar.'),
      p('REFEITÓRIO', 'refeitorio', 'Onde a turma come a merenda.'),
      p('ÔNIBUS', 'onibus', 'Leva muita gente pela cidade.'),
      p('RUA', 'rua', 'Por onde passam os carros.'),
      p('MÉDICO', 'medico', 'Aonde a gente vai quando está doente.'),
    ],
  },
  {
    // o tema da apresentação de 2026-12 (brincadeira inclusiva). As dicas vêm
    // do Comentário Geral nº 4 da ONU e da analogia dos sapatos.
    id: 'inclusao',
    nome: 'Inclusão',
    pictograma: 'inclusao',
    categoria: 'social',
    prancha: { id: 'inclusao', titulo: 'Inclusão', pasta: 'INCLUSÃO' },
    palavras: [
      p('EXCLUSÃO', 'exclusao', 'Quando alguém fica de fora.'),
      p('SEGREGAÇÃO', 'segregacao', 'Quando um grupo fica separado, num lugar só dele.'),
      p('INTEGRAÇÃO', 'integracao', 'Está junto, mas num cantinho à parte.'),
      p('INCLUSÃO', 'inclusao', 'Todo mundo junto, cada um do seu jeito.'),
      p('IGUALDADE', 'igualdade', 'Todo mundo ganha o mesmo par de sapatos.'),
      p('DIVERSIDADE', 'diversidade', 'Existem muitos tipos de sapato.'),
      p('EQUIDADE', 'equidade', 'Cada um ganha o sapato do tamanho do seu pé.'),
      p('ACESSIBILIDADE', 'acessibilidade', 'Rampa, braille e letra grande: todo mundo chega.'),
      p('PERTENCIMENTO', 'pertencimento', 'Chegar com ou sem sapatos, sem medo de ser julgado.'),
      // o símbolo da ONU (2026-12-03, pedido do Bruno): a segunda casa de
      // ACESSIBILIDADE, ao lado da cadeira de rodas. Só na prancha: no
      // caça-palavras a palavra já está, e não se esconde a mesma duas vezes.
      { ...sp('ACESSIBILIDADE', 'acessibilidade-onu', 'O símbolo da ONU: uma pessoa de braços abertos.'), casa: { id: 'acessibilidade-onu' } },
    ],
  },
  {
    // QUEM (2026-12-02, pedido do Bruno): os sujeitos da frase, todo mundo
    // que é gente. Com AÇÕES (o que faz) e um tema de coisas (o quê), dá a
    // frase inteira: ELE · QUERER · ÁGUA.
    id: 'pessoas',
    nome: 'Pessoas',
    pictograma: 'nos',
    categoria: 'pessoa',
    prancha: { id: 'pessoas', titulo: 'Pessoas', pasta: 'PESSOAS' },
    palavras: [
      sp('EU', 'eu', 'Quem está falando.'),
      sp('TU', 'tu', 'Com quem eu falo, como se diz no Sul.'),
      p('VOCÊ', 'voce', 'A pessoa com quem eu falo.'),
      p('ELE', 'ele', 'Um menino ou um homem de quem a gente fala.'),
      p('ELA', 'ela', 'Uma menina ou uma mulher de quem a gente fala.'),
      p('NÓS', 'nos', 'Eu e mais alguém.'),
      sp('VOCÊS', 'voces', 'As pessoas com quem eu falo.'),
      sp('ELES', 'eles', 'Os meninos de quem a gente fala.'),
      sp('ELAS', 'elas', 'As meninas de quem a gente fala.'),
      p('PROFESSORA', 'professora', 'Ensina a turma na escola.'),
      p('COLEGA', 'colega', 'Estuda na mesma turma.'),
      p('FAMÍLIA', 'familia', 'Quem mora junto e cuida da gente.'),
    ],
  },
  {
    // O QUE FAZ (2026-12-02): os verbos da frase, os mesmos desenhos da Início.
    // Todos no INFINITIVO (2026-12-03, decisão do Bruno): QUERER combina com
    // qualquer QUEM (EU, ELE, NÓS + QUERER + ÁGUA). A Início segue com QUERO,
    // GOSTO e ESTOU: lá é a fala da própria criança, em primeira pessoa.
    id: 'acoes',
    nome: 'Ações',
    pictograma: 'brincar',
    categoria: 'acao',
    prancha: { id: 'acoes', titulo: 'Ações', pasta: 'AÇÕES' },
    palavras: [
      p('QUERER', 'quero', 'Desejar uma coisa.'),
      p('GOSTAR', 'gosto', 'Achar bom, sentir alegria com uma coisa.'),
      sp('IR', 'ir', 'Sair de um lugar para outro.'),
      p('COMER', 'comer', 'O que a gente faz no almoço.'),
      p('BEBER', 'beber', 'O que a gente faz com a água.'),
      p('BRINCAR', 'brincar', 'O que a gente mais gosta de fazer no recreio.'),
      p('LER', 'ler', 'O que a gente faz com um livro.'),
      p('DORMIR', 'dormir', 'O que a gente faz na cama, de noite.'),
      p('ACORDAR', 'acordar', 'Abrir os olhos de manhã.'),
      p('VESTIR', 'vestir', 'Pôr a roupa.'),
      p('AJUDAR', 'ajuda', 'Dar uma mão a quem precisa.'),
      p('PARAR', 'parar', 'Não andar mais.'),
      // 2026-12-08: os verbos dos dados (PEGAR, VER, ESPERAR) também na prancha
      sp('PEGAR', 'mao', 'Segurar uma coisa com a mão.'),
      sp('VER', 'olho', 'O que a gente faz com os olhos.'),
      sp('ESPERAR', 'espera', 'Ficar até chegar a vez.'),
    ],
  },
  {
    // AS PLACAS DO ATENDIMENTO PREFERENCIAL (2026-12-02, pedido do Bruno): as
    // de bancos, filas e ônibus, desenhadas no ChatGPT no traço da prancha.
    // Quem tem prioridade e por quê, para conversar sobre inclusão.
    id: 'preferencial',
    nome: 'Atendimento preferencial',
    pictograma: 'idoso',
    categoria: 'pessoa',
    prancha: { id: 'preferencial', titulo: 'Atendimento preferencial', pasta: 'PREFERENCIAL' },
    palavras: [
      p('IDOSO', 'idoso', 'Pessoa com 60 anos ou mais.'),
      p('GESTANTE', 'gestante', 'Mulher que espera um bebê.'),
      p('COLO', 'crianca-de-colo', 'Quem carrega uma criança pequena no ___.', { rotulo: 'CRIANÇA DE COLO' }),
      p('LACTANTE', 'lactante', 'Mãe que dá de mamar ao bebê.'),
      p('OBESO', 'obeso', 'Pessoa com obesidade: também tem a vez dela.'),
      p('CADEIRANTE', 'cadeirante', 'Quem anda de cadeira de rodas.'),
      p('MOBILIDADE', 'mobilidade-reduzida', 'Quem anda com dificuldade tem ___ reduzida.', { rotulo: 'MOBILIDADE REDUZIDA' }),
      p('CEGO', 'cego', 'Quem não enxerga e anda com a bengala.'),
      p('VISÃO', 'baixa-visao', 'Baixa ___: quem enxerga pouco, mesmo de óculos.', { rotulo: 'BAIXA VISÃO' }),
      p('SURDO', 'surdo', 'Quem não ouve.'),
      p('AUTISMO', 'autismo', 'Um jeito diferente de sentir e se comunicar; a placa tem a fita de quebra-cabeça.'),
      p('OCULTA', 'deficiencia-oculta', 'Deficiência que não se vê; a placa tem um girassol.', { rotulo: 'DEFICIÊNCIA OCULTA' }),
    ],
  },
];

/** O tema pelo nome (o título da folha impressa) ou pelo id. */
export function temaComum(nomeOuId: string | undefined): TemaComum | undefined {
  if (!nomeOuId) return undefined;
  const alvo = nomeOuId.trim().toLocaleLowerCase('pt-BR');
  return TEMAS_COMUNS.find((t) => t.id === alvo || t.nome.toLocaleLowerCase('pt-BR') === alvo);
}
