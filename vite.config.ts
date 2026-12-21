import { readFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pacote from './package.json' with { type: 'json' };

// base './' — obrigatório para o empacotamento Capacitor futuro e para o
// GitHub Pages (servido em /app-infantil/)
export default defineConfig({
  base: './',
  // A versão vem do package.json e a data é a da montagem: o "Sobre" dos
  // Ajustes mostra as duas. Antes o número estava escrito à mão no texto e
  // ficou em 0.2.0 por umas dez publicações. Agora: subiu a versão no
  // package.json, ela aparece sozinha.
  define: {
    __VERSAO__: JSON.stringify(pacote.version),
    __MONTADO_EM__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  // As gravuras também precisam funcionar quando um SVG inteiro vira imagem
  // (quebra-cabeça e compartilhamento no iOS). Um SVG assim não pode baixar
  // subimagens. Vite 5 trata ?inline de imagens como URL em desenvolvimento.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/geradores/marcgrave/')) return 'gravuras-1648';
        },
      },
    },
  },
  plugins: [
    {
      name: 'gravuras-na-folha',
      enforce: 'pre',
      async load(id) {
        const m = id.match(/\/src\/geradores\/marcgrave\/[\w-]+\.(png|svg)\?folha$/);
        if (!m) return;
        const dados = await readFile(id.split('?')[0]);
        const mime = m[1] === 'png' ? 'image/png' : 'image/svg+xml';
        return 'export default "data:' + mime + ';base64,' + dados.toString('base64') + '"';
      },
    },
    // PWA: instalável na tela do tablet e 100% offline após a primeira
    // visita (precache de tudo, incluindo fontes — princípio zero-rede).
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024, // 6 MB não cabia mais com os 84 desenhos de colorir (2026-12-02)
        // a voz da calculadora (Vosk ~6 MB + modelo ~31 MB) só vem para quem
        // tocar em «Ligar a voz», e o próprio Vosk a guarda no aparelho
        globIgnores: ['**/vosk-*.js', 'voz/**', '__teste-voz/**', 'narracao/**'],
        // a narração gravada (docs/NARRACAO.md) é grande demais para o
        // precache: cada fala fica guardada no aparelho na primeira vez que
        // toca, e o índice é conferido com a rede quando há rede
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/narracao\/.+\.mp3$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'narracao', expiration: { maxEntries: 4000 } },
          },
          {
            urlPattern: ({ url }) => /\/narracao\/.+\.json$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: { cacheName: 'narracao-indice', networkTimeoutSeconds: 3 },
          },
        ],
      },
      manifest: {
        name: 'Historinhas',
        short_name: 'Historinhas',
        description: 'Ler, pintar e pensar — histórias, alfabetos e filosofia para crianças',
        lang: 'pt-BR',
        display: 'standalone',
        orientation: 'any',
        background_color: '#fff6ec',
        theme_color: '#fff6ec',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
