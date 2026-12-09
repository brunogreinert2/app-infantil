# Fontes para gerar contornos

Os TTF Cardo são os WOFF2 de src/fontes descompactados, sem alteração dos glifos.
São usados somente na compilação (opentype.js não lê WOFF2); não entram no bundle.
Cardo Bold fornece as letras de pintar. Cardo Regular fornece grego em legendas.
Atkinson vem dos WOFF latin/latin-ext do pacote @fontsource já instalado.
O gerador falha se um caractere necessário não existir nessas fontes.
Licença Cardo: Cardo-OFL.txt. Licença Atkinson: pacote @fontsource correspondente.


`cardo-italic.ttf` (2026-11-18): copiado de `C:\Claude\oficinaontes\Cardo-Italic.ttf`, mesma Cardo de David Perry, licença OFL (`Cardo-OFL.txt`). Serve ao itálico das folhas geradas (`src/geradores/letras.json`, via `gera-glifos.mjs`).

`gentium-book-plus-cirilico-400.woff` e `-700.woff` (2026-12-09, o alfabeto
cirílico): a Cardo não tem cirílico. Gentium Book Plus (SIL International,
licença OFL, `GentiumBookPlus-OFL.txt`), a serifada clássica que combina com a
Cardo, só o subconjunto cirílico do pacote `@fontsource/gentium-book-plus` 5.3.1.
Os contornos foram fundidos (`fontTools.ttLib.removeOverlaps`): a fonte original
desenha o И, o Н e o Ж com peças sobrepostas, e a letra de pintar mostrava as
emendas por dentro. O 700 dá as letras de pintar; o 400, as legendas.
