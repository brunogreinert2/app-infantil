# Narração gravada (príncipe, princesa)

O app fala com voz GRAVADA quando ela existe, e com a voz sintética do
aparelho quando não existe. As vozes são feitas no VoiceStudio do PC do Bruno
(local, sem crédito). Começou em 2026-12-02.

## Como funciona no app

- `falar()` em `src/tts.ts` é a porta única da fala. Para cada pedaço, pergunta
  a `procurarGravacao()` (de `src/narracao.ts`) se há gravação; se há, toca o
  MP3; se não há, ou se o MP3 falha, fala com o TTS. Primeiro procura o bloco
  inteiro (o parágrafo), depois cada fatia de `fatiar()`.
- A procura é pela **chave da fala**, `chaveDaFala(texto)`: minúsculas, sem
  pontuação nas pontas, espaços simples. "TELHADO", "Telhado!" e "telhado"
  acham a mesma gravação.
- No servidor:
  ```
  public/narracao/vozes.json             ["princesa", "principe"]
  public/narracao/<voz>/indice.json      {"telhado": "telhado-1w90i5g.mp3", ...}
  public/narracao/<voz>/<nome>-<carimbo>.mp3
  ```
  O nome do arquivo é o começo do texto sem acento + um carimbo do texto
  exato. Texto mudou → arquivo novo; a gravação velha nunca toca errada.
- Qual voz conta: `aparelho:narrador` (como a voz sintética, é do aparelho).
  Se a escolhida ainda não gravou aquela fala, vale a outra voz gravada antes
  do TTS.
- O service worker NÃO põe a narração no precache (seria grande demais): cada
  MP3 fica guardado no aparelho na primeira vez que toca (cache `narracao`).
  A pasta `voz/` é do Vosk (calculadora): não usar.

## Como gravar (no PC, com o VoiceStudio aberto)

```powershell
node scripts/narracao/roteiro.mjs                                   # 1. o roteiro: toda fala do app
.\scripts\narracao\gravar.ps1 -Voz Princesa -Grupos 'jogos-*' -Simular  # 2. ver o que vai gravar
.\scripts\narracao\gravar.ps1 -Voz Princesa -Grupos 'jogos-*'           # 3. gravar
```

- `roteiro.tsv` (grupo, arquivo, texto) sai das MESMAS listas que as telas
  usam (`scripts/narracao/fontes.ts`). Tela nova que fala → a lista dela entra
  em `fontes.ts`.
- Grupos: `jogos-<tema>` (caça-palavras e cruzadinha), `jogos-memoria`,
  `ler-o-mundo-<grupo>`, `ler-o-mundo-silabas`, `cores`, `historia-<livro>`.
- `gravar.ps1` é retomável (pula o que já existe), guarda o WAV original em
  `C:\Claude\SUNO\vozes\<voz>\app-wav\` e põe no app um MP3 mono 48 kbps, sem
  silêncio nas pontas e com volume igualado.
- **Conferência:** cada gravação é transcrita pelo próprio VoiceStudio e
  comparada com o texto. Palavra solta tem de bater exata; frase, 85% das
  palavras. Errou → grava de novo com outra semente (até 3). Nenhuma serviu →
  fica sem gravação (o app usa o TTS) e entra em `app-wav\revisar.tsv`.
- No fim, ele refaz `indice.json` e `vozes.json`.

## Tamanho e tempo (medidos em 2026-12-02, RTX 4050)

- 798 falas no roteiro: ~390 palavras e sílabas, ~83 nomes de cor, ~600
  fatias de 28 histórias.
- Voz salva (clone VoxCPM2): ~3–5 s por fala, mais ~2 s da conferência.
  O roteiro inteiro: por volta de 1 h 30 por voz.
- Uma palavra ≈ 5 KB; uma fatia de história ≈ 30–60 KB.

## Regras da casa (de `C:\Claude\SUNO\vozes\LEIA-ME.md`)

- Só gerar depois do OK do Bruno. Idioma sempre Portuguese.
- A voz tem de estar SALVA no VoiceStudio (`voices clone` com o texto exato
  do áudio de referência) para soar igual em todas as falas.
