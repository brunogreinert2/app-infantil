// Livros de alfabeto (latino, grego e cirílico) GERADOS por código: uma página de
// colorir por letra e fichas complementares, a partir dos mesmos dados.
// Idealizado pelo Davi (9): "bastante coisa para pintar e aprender grego".
//
// Importante: a geração produz markdown + assets normais e passa pelo MESMO
// pipeline (carregarLivro + registro de assets). O parser continua burro;
// nenhuma regra nova foi criada.

import { carregarLivro } from '../motor/frontmatter';
import type { Livro } from '../motor/tipos';
import { svgLetraA4, svgTabelaA4, svgQuadrosA4, svgComplementoA4 } from './alfabetoArte';
import { DIGRAFOS, DITONGOS_GREGOS, DITONGOS_PORTUGUES, EXTRAS_GREGOS, EXTRAS_PORTUGUES, EXTRAS_CIRILICOS, type Complemento } from './alfabetoComplementos';
import { DICAS_GREGO, DICAS_CIRILICO, BRINCADEIRAS_PORTUGUES } from './alfabetoBrincadeiras';

/** As três escritas dos cadernos. */
export type Escrita = 'latino' | 'grego' | 'cirilico';

// [maiúscula, minúscula, nome, dica de som, nome secundário p/ tabela impressa]
// No grego, o 5º campo é o nome da letra escrito EM GREGO (Αλφα, Βητα...).
export type DadoLetra = [string, string, string, string, string?];

export const GREGO: DadoLetra[] = [
  ['Α', 'α', 'Alfa', 'faz o som de "a", como em amigo', 'Αλφα'],
  ['Β', 'β', 'Beta', 'faz o som de "b", como em bola', 'Βητα'],
  ['Γ', 'γ', 'Gama', 'faz o som de "g", como em gato', 'Γαμμα'],
  ['Δ', 'δ', 'Delta', 'faz o som de "d", como em dado', 'Δελτα'],
  ['Ε', 'ε', 'Épsilon', 'faz o som de "é" bem curtinho', 'Εψιλον'],
  ['Ζ', 'ζ', 'Zeta', 'é lido aqui como a sequência "zd"; outras tradições usam "dz"', 'Ζητα'],
  ['Η', 'η', 'Eta', 'representa um "é" longo nesta leitura', 'Ητα'],
  ['Θ', 'θ', 'Teta', 'é lido como "t" seguido de uma pequena saída de ar', 'Θητα'],
  ['Ι', 'ι', 'Iota', 'faz o som de "i", como em ilha', 'Ιωτα'],
  ['Κ', 'κ', 'Capa', 'faz o som de "k", como em kiwi', 'Καππα'],
  ['Λ', 'λ', 'Lambda', 'faz o som de "l", como em leão', 'Λαμβδα'],
  ['Μ', 'μ', 'Mi', 'faz o som de "m", como em macaco', 'Μυ'],
  ['Ν', 'ν', 'Ni', 'faz o som de "n", como em navio', 'Νυ'],
  ['Ξ', 'ξ', 'Csi', 'faz a sequência "ks", como em táxi', 'Ξι'],
  ['Ο', 'ο', 'Ômicron', 'faz o som de "ó" bem curtinho', 'Ομικρον'],
  ['Π', 'π', 'Pi', 'faz o som de "p" — é o famoso número π da matemática!', 'Πι'],
  ['Ρ', 'ρ', 'Rô', 'é lido com a ponta da língua vibrando; escute o modelo da professora', 'Ρω'],
  ['Σ', 'σ', 'Sigma', 'faz o som de "s", como em sapo. No fim da palavra ele se veste diferente: ς', 'Σιγμα'],
  ['Τ', 'τ', 'Tau', 'faz o som de "t", como em tatu', 'Ταυ'],
  ['Υ', 'υ', 'Úpsilon', 'é lido como um "i" com os lábios arredondados', 'Υψιλον'],
  ['Φ', 'φ', 'Fi', 'é lido como "p" seguido de uma pequena saída de ar', 'Φι'],
  ['Χ', 'χ', 'Qui', 'é lido como "k" seguido de uma pequena saída de ar', 'Χι'],
  ['Ψ', 'ψ', 'Psi', 'faz o som de "ps", como em psiu!', 'Ψι'],
  ['Ω', 'ω', 'Ômega', 'representa um "ó" longo nesta leitura e é a última letra do alfabeto', 'Ωμεγα'],
];

export const LATINO: DadoLetra[] = [
  ['A', 'a', 'A', 'de abelha'],
  ['B', 'b', 'B', 'de bola'],
  ['C', 'c', 'C', 'de casa'],
  ['D', 'd', 'D', 'de dado'],
  ['E', 'e', 'E', 'de elefante'],
  ['F', 'f', 'F', 'de foca'],
  ['G', 'g', 'G', 'de gato'],
  ['H', 'h', 'H', 'de hipopótamo'],
  ['I', 'i', 'I', 'de ilha'],
  ['J', 'j', 'J', 'de jacaré'],
  ['K', 'k', 'K', 'de kiwi'],
  ['L', 'l', 'L', 'de leão'],
  ['M', 'm', 'M', 'de macaco'],
  ['N', 'n', 'N', 'de navio'],
  ['O', 'o', 'O', 'de ovo'],
  ['P', 'p', 'P', 'de pato'],
  ['Q', 'q', 'Q', 'de queijo'],
  ['R', 'r', 'R', 'de rato'],
  ['S', 's', 'S', 'de sapo'],
  ['T', 't', 'T', 'de tatu'],
  ['U', 'u', 'U', 'de uva'],
  ['V', 'v', 'V', 'de vaca'],
  ['W', 'w', 'W', 'de wi-fi'],
  ['X', 'x', 'X', 'de xícara'],
  ['Y', 'y', 'Y', 'de yoga'],
  ['Z', 'z', 'Z', 'de zebra'],
];

// O ALFABETO CIRÍLICO (pedido do Bruno, 2026-12-09, depois da Mostra: um colega
// de esposa bielorrussa viu o grego e disse «tem que botar o Cirílico aí»).
// As 33 letras do russo de hoje, na ordem; o nome vem escrito como se fala em
// português (Bê, Vê, Tchê), para a voz do aparelho ler direito. O 5º campo é o
// nome em russo. A pronúncia é aproximada: ver docs/ALFABETOS_A4.md.
export const CIRILICO: DadoLetra[] = [
  ['А', 'а', 'A', 'faz o som de "a", como em amigo', 'а'],
  ['Б', 'б', 'Bê', 'faz o som de "b", como em bola', 'бэ'],
  ['В', 'в', 'Vê', 'parece um B, mas faz o som de "v", como em vaca', 'вэ'],
  ['Г', 'г', 'Guê', 'faz o som de "g", como em gato', 'гэ'],
  ['Д', 'д', 'Dê', 'faz o som de "d", como em dado', 'дэ'],
  ['Е', 'е', 'Iê', 'faz "ie", com um i escondido no começo', 'е'],
  ['Ё', 'ё', 'Iô', 'faz "io", como no começo de iogurte', 'ё'],
  ['Ж', 'ж', 'Jê', 'faz o som de "j", como em jacaré', 'жэ'],
  ['З', 'з', 'Zê', 'parece um 3, mas faz o som de "z", como em zebra', 'зэ'],
  ['И', 'и', 'I', 'parece um N ao contrário, mas faz o som de "i", como em ilha', 'и'],
  ['Й', 'й', 'I breve', 'é um "i" bem curtinho, como o i de pai', 'и краткое'],
  ['К', 'к', 'Ka', 'faz o som de "k", como em kiwi', 'ка'],
  ['Л', 'л', 'El', 'faz o som de "l", como em leão', 'эль'],
  ['М', 'м', 'Em', 'faz o som de "m", como em macaco', 'эм'],
  ['Н', 'н', 'En', 'parece um H, mas faz o som de "n", como em navio', 'эн'],
  ['О', 'о', 'O', 'faz o som de "o", como em ovo', 'о'],
  ['П', 'п', 'Pê', 'faz o som de "p", como em pato', 'пэ'],
  ['Р', 'р', 'Er', 'parece um P, mas faz um "r" vibrado, com a ponta da língua', 'эр'],
  ['С', 'с', 'Es', 'parece um C, mas faz o som de "s", como em sapo', 'эс'],
  ['Т', 'т', 'Tê', 'faz o som de "t", como em tatu', 'тэ'],
  ['У', 'у', 'U', 'parece um Y, mas faz o som de "u", como em uva', 'у'],
  ['Ф', 'ф', 'Ef', 'faz o som de "f", como em foca', 'эф'],
  ['Х', 'х', 'Rá', 'parece um X, mas faz um "r" de garganta, como o R de rato', 'ха'],
  ['Ц', 'ц', 'Tsê', 'faz "ts", como em tsunami', 'цэ'],
  ['Ч', 'ч', 'Tchê', 'faz "tch", como em tchau', 'че'],
  ['Ш', 'ш', 'Chá', 'faz o som de "ch", como em chuva', 'ша'],
  ['Щ', 'щ', 'Chiá', 'faz um "ch" comprido e macio, com um sorriso', 'ща'],
  ['Ъ', 'ъ', 'Sinal duro', 'não tem som: separa os sons, como um pulinho', 'твёрдый знак'],
  ['Ы', 'ы', 'Ery', 'faz um "i" lá do fundo, com a língua puxada para trás', 'ы'],
  ['Ь', 'ь', 'Sinal brando', 'não tem som: deixa a letra de antes mais macia', 'мягкий знак'],
  ['Э', 'э', 'É', 'faz o som de "é", como em é mesmo', 'э'],
  ['Ю', 'ю', 'Iu', 'faz "iu", como em iupi', 'ю'],
  ['Я', 'я', 'Iá', 'faz "iá", como em Iara, e é a última letra', 'я'],
];

// As duas que o bielorrusso tem e o russo não. Entram na tabela (fecham as 35
// casas) e têm ficha própria nos complementos, não contam entre as 33.
export const BIELORRUSSAS: DadoLetra[] = [
  ['Ў', 'ў', 'U breve', 'é um "u" bem curtinho, como o u de pau', 'у нескладовае'],
  ['І', 'і', 'I', 'faz o som de "i": no bielorrusso, é ela que faz o papel do И', 'і'],
];

// IDs de livros, assets e regiões publicados são preservados.
export interface FichaAlfabeto { id: string; arquivo: string; titulo: string; svg: string; grupo: string; }

const ESCRITA_DO_LIVRO: Record<string, Escrita> = { alfabeto: 'latino', 'alfabeto-grego': 'grego', 'alfabeto-cirilico': 'cirilico' };
export const LIVROS_DE_ALFABETO = Object.keys(ESCRITA_DO_LIVRO);
const TITULO_DO_LIVRO: Record<Escrita, string> = { latino: 'O Alfabeto', grego: 'O Alfabeto Grego', cirilico: 'O Alfabeto Cirílico' };

function complementosDe(escrita: Escrita): Complemento[] {
  return escrita === 'grego' ? [...DITONGOS_GREGOS,...EXTRAS_GREGOS]
    : escrita === 'cirilico' ? EXTRAS_CIRILICOS
    : [...DIGRAFOS,...DITONGOS_PORTUGUES,...EXTRAS_PORTUGUES];
}

export function gerarCadernoAlfabeto(id: string): FichaAlfabeto[] {
  const escrita = ESCRITA_DO_LIVRO[id];
  if (!escrita) return [];
  if (escrita === 'cirilico') return gerarCadernoCirilico(id);
  const grego = escrita === 'grego', dados = grego ? GREGO : LATINO;
  const titulo = TITULO_DO_LIVRO[escrita];
  const fichas: FichaAlfabeto[] = [];
  const add = (assetId: string, nome: string, svg: string, grupo: string) => fichas.push({id:assetId,arquivo:`${id}_${assetId}.svg`,titulo:nome,svg,grupo});
  add('tabela', titulo, svgTabelaA4(titulo,dados,escrita), 'Alfabeto completo');
  const grupos = grego ? [
    { titulo:'Vogais: observe a duração', itens:[
      {simbolos:'ε',rotulo:'breve',id:1},{simbolos:'ο',rotulo:'breve',id:2},
      {simbolos:'η',rotulo:'longa',id:3},{simbolos:'ω',rotulo:'longa',id:4},
      {simbolos:'α',rotulo:'breve ou longa',id:5},{simbolos:'ι',rotulo:'breve ou longa',id:6},{simbolos:'υ',rotulo:'breve ou longa',id:7},
    ]},
    { titulo:'Combinações estudadas como ditongos',itens:DITONGOS_GREGOS.map((c,i)=>({simbolos:c.simbolos,rotulo:[...c.simbolos].join(' + '),id:i+8}))},
  ] : [
    { titulo:'As cinco letras vogais',itens:LATINO.filter(l=>'AEIOU'.includes(l[0])).map((l,i)=>({simbolos:l[0]+l[1],rotulo:l[3].slice(3),id:i+1}))},
    { titulo:'Dígrafos: duas letras para um som',itens:DIGRAFOS.map((c,i)=>({simbolos:c.simbolos,rotulo:c.exemplo.split(',')[0],id:i+6}))},
  ];
  add('vogais', grego?'Vogais e ditongos gregos':'Vogais e dígrafos', svgQuadrosA4(grego?'Vogais e ditongos gregos':'Vogais e dígrafos',grego?'Grego antigo · consulta':'Português · consulta',grupos,
    grego?'Leitura de base ática: ει e ου podem representar vogais longas. A duração é diferente da intensidade da voz.':'Nos exemplos QUEIJO e GUERRA, o U não é pronunciado. Dígrafos e ditongos são grupos diferentes.'),'Consulta');
  dados.forEach((l,i)=>add(`letra${String(i+1).padStart(2,'0')}`,grego?l[2]:`${l[0]} ${l[3]}`,svgLetraA4(l,i,dados,escrita),'Letras'));
  if(!grego) add('ditongos','Ditongos do português',svgQuadrosA4('Ditongos do português','Português · consulta',[
    {titulo:'Vogal e semivogal na mesma sílaba',itens:DITONGOS_PORTUGUES.map(c=>({simbolos:c.simbolos,rotulo:c.exemplo}))}
  ],'São exemplos para começar. A fala varia: OU pode soar como O. Ouça as palavras com a professora.'),'Consulta');
  complementosDe(escrita).forEach(c=>add(c.id,c.titulo,svgComplementoA4(c),c.categoria));
  return fichas;
}

/** O caderno cirílico: tabela, vogais e letras que enganam, 33 letras, as duas bielorrussas e extras. */
function gerarCadernoCirilico(id: string): FichaAlfabeto[] {
  const titulo = TITULO_DO_LIVRO.cirilico;
  const fichas: FichaAlfabeto[] = [];
  const add = (assetId: string, nome: string, svg: string, grupo: string) => fichas.push({id:assetId,arquivo:`${id}_${assetId}.svg`,titulo:nome,svg,grupo});
  add('tabela', titulo, svgTabelaA4(titulo,[...CIRILICO,...BIELORRUSSAS],'cirilico'), 'Alfabeto completo');
  // oito e oito: as duas fileiras de cada grupo saem cheias (folha sem casa vazia)
  const pares: Array<[string,string]> = [['ая','a · iá'],['эе','é · iê'],['ыи','ery · i'],['оё','o · iô'],['ую','u · iu'],['йЙ','i breve'],['ъЪ','separa'],['ьЬ','amacia']];
  const enganam: Array<[string,string]> = [['Вв','faz v'],['Нн','faz n'],['Рр','faz r'],['Сс','faz s'],['Уу','faz u'],['Хх','r de rato'],['Зз','faz z'],['Ее','faz iê']];
  add('vogais','Vogais e letras que enganam',svgQuadrosA4('Vogais e letras que enganam','Russo · consulta',[
    { titulo:'Vogais em pares (a da direita tem um i escondido) e três especiais', itens:pares.map(([simbolos,rotulo],i)=>({simbolos,rotulo,id:i+1})) },
    { titulo:'Parecem nossas, mas o som é outro', itens:enganam.map(([simbolos,rotulo],i)=>({simbolos,rotulo,id:i+9})) },
  ],'Russo de hoje, em leitura aproximada para o português. Ъ e Ь não têm som próprio: Ъ separa, Ь amacia a letra de antes.'),'Consulta');
  CIRILICO.forEach((l,i)=>add(`letra${String(i+1).padStart(2,'0')}`,l[2],svgLetraA4(l,i,CIRILICO,'cirilico'),'Letras'));
  BIELORRUSSAS.forEach((l,i)=>add(`bielorrussa${i+1}`,`${l[2]} (bielorrusso)`,svgLetraA4(l,i,[...BIELORRUSSAS,...CIRILICO],'cirilico'),'Letras do bielorrusso'));
  complementosDe('cirilico').forEach(c=>add(c.id,c.titulo,svgComplementoA4(c),c.categoria));
  return fichas;
}

interface LivroGerado { livro: Livro; arquivos: Record<string,string>; }
function gerarLivro(id: string): LivroGerado {
  if (ESCRITA_DO_LIVRO[id] === 'cirilico') return gerarLivroCirilico(id);
  const grego=id==='alfabeto-grego',titulo=grego?'O Alfabeto Grego':'O Alfabeto';
  const fichas=gerarCadernoAlfabeto(id), arquivos=Object.fromEntries(fichas.map(f=>[f.arquivo,f.svg]));
  const linhas=['---',`titulo: "${titulo}"`,`faixa_etaria: "${grego?'8-12':'5-8'}"`,'nivel_leitura: "iniciante"','licenca: "CC0"',`tema_padrao: "${grego?'espaco':'arco-iris'}"`,'assets:'];
  for(const f of fichas) linhas.push(`  - id: "${f.id}"`,'    tipo: "colorir"',`    arquivo_interativo: "${f.arquivo}"`);
  linhas.push('quiz:',`  - pergunta: "${grego?'Qual é a ÚLTIMA letra do alfabeto grego?':'Quantas letras tem o nosso alfabeto?'}"`,
    `    alternativas: ${grego?'["Alfa", "Ômega", "Beta"]':'["26", "20", "30"]'}`,
    `    correta: ${grego?1:0}`,'    nivel: "capitulo"',
    `    explicacao: "${grego?'Ômega é a última letra. Do alfa ao ômega, do começo ao fim!':'São 26 letras, de A até Z!'}"`,'---','',`# ${titulo}`,'',
    grego?'Vamos passear por 24 letras do grego antigo! Algumas parecem nossas conhecidas; outras vieram de roupa diferente. Escolha uma, brinque com o som e invente suas cores. Do alfa ao ômega, a aventura é sua!':'Temos 26 letras e um montão de histórias para inventar! Tem abelha, gato, navio e até um ovo misterioso. Escolha uma letra para pintar, dizer em voz alta ou transformar num desenho.','');
  const dados = grego ? GREGO : LATINO;
  const complementos = complementosDe(grego ? 'grego' : 'latino');
  fichas.forEach(f=>{
    linhas.push(`## ${f.titulo}`,'');
    // O texto continua disponível para a leitura em voz alta do app.
    if (f.grupo === 'Letras') {
      const l = dados[Number(f.id.slice(5))-1];
      linhas.push(grego ? DICAS_GREGO[l[0]] : `${l[2]} ${l[3]}. ${BRINCADEIRAS_PORTUGUES[l[0]]}`,'');
    } else {
      const c = complementos.find(c=>c.id===f.id);
      if(c) {
        const convite = grego && f.id.startsWith('ditongo-')
          ? `${c.explicacao} Duas letras saíram juntas para passear! ${f.id==='ditongo-ei'?'Aqui, ει faz um e fechado comprido: eeee!':f.id==='ditongo-ou'?'Aqui, ου faz um u comprido: uuuu!':'Que tal encontrar cada uma na tabela?'} Escolha uma cor para cada letra.`
          : `${c.explicacao} ${c.exemplo} Que tal pintar, contornar ou inventar um desenho para lembrar?`;
        linhas.push(convite,'');
      }
    }
    linhas.push(`{{img:${f.id}}}`,'');
  });
  return {livro:carregarLivro(id,linhas.join('\n')),arquivos};
}
// O que a voz lê nas folhas extras do cirílico: o texto da folha, sem letra
// cirílica no meio (a voz do aparelho, em português, a pularia).
const CONVITES_CIRILICOS: Record<string, string> = {
  'bielorrusso-u-breve': 'O bielorrusso tem uma letra que o russo não tem: o U com uma tigelinha em cima. Ele faz um u bem curtinho, como o u de pau. Pinte a tigelinha de uma cor e o U de outra!',
  'bielorrusso-i': 'No bielorrusso, o som de i é escrito com um I igualzinho ao nosso, com pontinho. O russo escreve o mesmo som com aquele I que parece um N ao contrário. Compare os dois e diga: i!',
  'io-pontinhos': 'O Iô é o Iê com dois pontinhos em cima. Muitos livros russos escrevem sem os pontinhos, e quem lê já sabe que ali é io. Pinte os pontinhos de uma cor bem forte!',
  'primeira-palavra': 'Com duas letras já dá para escrever uma palavra: Em e A. Juntas, fazem mama, que quer dizer mamãe, no russo e no bielorrusso. Pinte cada letra e diga a palavra em voz alta!',
};

/** O livro do cirílico: o mesmo molde, com a leitura em voz alta de cada letra. */
function gerarLivroCirilico(id: string): LivroGerado {
  const titulo=TITULO_DO_LIVRO.cirilico;
  const fichas=gerarCadernoAlfabeto(id), arquivos=Object.fromEntries(fichas.map(f=>[f.arquivo,f.svg]));
  const linhas=['---',`titulo: "${titulo}"`,'faixa_etaria: "8-12"','nivel_leitura: "iniciante"','licenca: "CC0"','tema_padrao: "espaco"','assets:'];
  for(const f of fichas) linhas.push(`  - id: "${f.id}"`,'    tipo: "colorir"',`    arquivo_interativo: "${f.arquivo}"`);
  linhas.push('quiz:','  - pergunta: "Quantas letras tem o alfabeto russo?"','    alternativas: ["33", "26", "24"]','    correta: 0','    nivel: "capitulo"',
    '    explicacao: "São 33 letras, do A até o Iá! O bielorrusso tem mais duas que o russo não tem: o U breve e o I de pontinho."','---','',`# ${titulo}`,'',
    'Vamos passear pelas 33 letras do russo! Algumas parecem nossas, mas fazem outro som: o Er parece um P e faz r! Outras são novidade, como o Jê, que parece um besouro de pernas abertas. No fim, duas letras do bielorrusso vêm dizer oi. Escolha uma, brinque com o som e invente suas cores.','');
  const todas=[...CIRILICO,...BIELORRUSSAS];
  fichas.forEach(f=>{
    linhas.push(`## ${f.titulo}`,'');
    // O texto continua disponível para a leitura em voz alta do app.
    if (f.id.startsWith('letra')) linhas.push(DICAS_CIRILICO[CIRILICO[Number(f.id.slice(5))-1][0]],'');
    else if (f.id.startsWith('bielorrussa')) linhas.push(DICAS_CIRILICO[BIELORRUSSAS[Number(f.id.slice(11))-1][0]],'');
    else if (f.id==='tabela') linhas.push(`Aqui estão todas juntas: ${todas.length} casas para pintar. As duas últimas são do bielorrusso.`,'');
    else if (f.id==='vogais') linhas.push('As vogais andam em pares. A da direita começa com um i escondido: a vira iá, u vira iu. E cuidado com as letras que parecem nossas: o En parece um H, mas faz n!','');
    else if (CONVITES_CIRILICOS[f.id]) linhas.push(CONVITES_CIRILICOS[f.id],'');
    linhas.push(`{{img:${f.id}}}`,'');
  });
  return {livro:carregarLivro(id,linhas.join('\n')),arquivos};
}

export function gerarAlfabetos(): LivroGerado[] { return [gerarLivro('alfabeto-grego'),gerarLivro('alfabeto'),gerarLivro('alfabeto-cirilico')]; }
