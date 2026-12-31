// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://rawatasr.github.io',
  base: '/ASR-Portfolio-Website',
  vite: { plugins: [tailwindcss()] },
});
