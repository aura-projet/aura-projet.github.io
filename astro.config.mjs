import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://aura-projet.github.io/',
  output: 'static',
  publicDir: './site',
  // Un fichier par page (faq.html, equipe.html…) : les adresses et QR codes déjà diffusés restent valables.
  build: { format: 'file' },
  integrations: [react()],
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "connect-src 'self' https://formsubmit.co",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },
});
