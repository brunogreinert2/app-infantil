// Narração gravada — o roteiro e o índice.
//
//   node scripts/narracao/roteiro.mjs            → escreve scripts/narracao/roteiro.tsv
//   node scripts/narracao/roteiro.mjs --indice   → para cada voz em public/narracao/<voz>/,
//                                                  escreve indice.json com as gravações que existem
//
// O roteiro lista TODA fala do app, uma por linha: grupo, arquivo, texto.
// O arquivo sai do texto (nome legível + um carimbo curto do texto exato),
// então o mesmo texto dá sempre o mesmo arquivo e um texto mudado vira um
// arquivo novo: a gravação velha nunca toca por engano.
//
// O índice é o que o app lê: { "chave da fala": "arquivo.mp3" }, só com o
// que já foi gravado. A chave é chaveDaFala() do próprio src/tts.ts.

import { createServer } from 'vite';
import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..', '..');
const ROTEIRO = join(aqui, 'roteiro.tsv');
const PASTA_VOZES = join(raiz, 'public', 'narracao');

const servidor = await createServer({
  root: raiz,
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { chaveDaFala } = await servidor.ssrLoadModule('/src/tts.ts');

  if (process.argv.includes('--indice')) {
    escreverIndices(chaveDaFala);
  } else {
    const { todasAsFalas } = await servidor.ssrLoadModule('/scripts/narracao/fontes.ts');
    escreverRoteiro(todasAsFalas(), chaveDaFala);
  }
} finally {
  await servidor.close();
}

/** Nome legível do arquivo: sem acento, minúsculas, hífens, até 40 letras. */
function nomeLegivel(texto) {
  return (
    texto
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
      .replace(/-+$/, '') || 'fala'
  );
}

/** FNV-1a de 32 bits em base 36: um carimbo curto e estável da chave. */
function carimbo(texto) {
  let h = 0x811c9dc5;
  for (const ch of texto) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(7, '0');
}

export function arquivoDa(chave) {
  return `${nomeLegivel(chave)}-${carimbo(chave)}.mp3`;
}

/**
 * O texto que a voz LÊ (a chave continua a do app). Palavra em maiúsculas
 * vira "Telhado." — em caixa alta a voz pode soletrar como sigla, e o ponto
 * dá à palavra solta a entonação de quem termina de falar.
 */
function paraGravar(texto) {
  let t = texto.replace(/\s+/g, ' ').trim();
  if (/\p{L}/u.test(t) && t === t.toLocaleUpperCase('pt-BR')) {
    const m = t.toLocaleLowerCase('pt-BR');
    t = m.charAt(0).toLocaleUpperCase('pt-BR') + m.slice(1);
  }
  if (!/[.!?…:]$/.test(t)) t += '.';
  return t;
}

function escreverRoteiro(falas, chaveDaFala) {
  const vistas = new Map(); // chave → linha (a primeira ocorrência fica com o grupo)
  for (const { grupo, texto } of falas) {
    const chave = chaveDaFala(texto);
    if (!chave || vistas.has(chave)) continue;
    vistas.set(chave, { grupo, arquivo: arquivoDa(chave), texto: paraGravar(texto) });
  }
  const linhas = ['grupo\tarquivo\ttexto', ...[...vistas.values()].map((l) => `${l.grupo}\t${l.arquivo}\t${l.texto}`)];
  writeFileSync(ROTEIRO, linhas.join('\n') + '\n', 'utf8');

  const porGrupo = new Map();
  for (const l of vistas.values()) {
    const s = porGrupo.get(l.grupo) ?? { n: 0, letras: 0 };
    s.n++;
    s.letras += l.texto.length;
    porGrupo.set(l.grupo, s);
  }
  console.log(`roteiro: ${vistas.size} falas → ${ROTEIRO}`);
  for (const [g, s] of porGrupo) console.log(`  ${g.padEnd(48)} ${String(s.n).padStart(4)} falas  ${String(s.letras).padStart(6)} letras`);
}

function escreverIndices(chaveDaFala) {
  if (!existsSync(ROTEIRO)) throw new Error('Falta o roteiro: rode antes  node scripts/narracao/roteiro.mjs');
  if (!existsSync(PASTA_VOZES)) {
    console.log('Nenhuma voz em public/narracao/ ainda.');
    return;
  }
  const linhas = readFileSync(ROTEIRO, 'utf8').trim().split('\n').slice(1);
  const porArquivo = new Map(linhas.map((l) => {
    const [, arquivo, texto] = l.split('\t');
    return [arquivo, chaveDaFala(texto)];
  }));
  const vozes = [];
  for (const voz of readdirSync(PASTA_VOZES)) {
    const pasta = join(PASTA_VOZES, voz);
    if (!statSync(pasta).isDirectory()) continue;
    const indice = {};
    for (const arquivo of readdirSync(pasta).sort()) {
      const chave = porArquivo.get(arquivo);
      if (chave) indice[chave] = arquivo;
    }
    writeFileSync(join(pasta, 'indice.json'), JSON.stringify(indice) + '\n', 'utf8');
    vozes.push(voz);
    console.log(`${voz}: ${Object.keys(indice).length} gravações no índice`);
  }
  // a lista de vozes que o app oferece
  writeFileSync(join(PASTA_VOZES, 'vozes.json'), JSON.stringify(vozes) + '\n', 'utf8');
}
