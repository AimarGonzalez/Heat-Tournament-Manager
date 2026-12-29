import { copyFileSync, mkdirSync } from 'node:fs'
import { build } from 'esbuild'

const footer = [
  'function doGet(e) { return globalThis.doGet(e); }',
  'function doPost(e) { return globalThis.doPost(e); }',
  'function onOpen(e) { return globalThis.onOpen(e); }',
  'function forcePublishNow() { return globalThis.forcePublishNow(); }',
].join('\n')

mkdirSync('backend/dist', { recursive: true })

await build({
  entryPoints: ['backend/src/main.ts'],
  outfile: 'backend/dist/Code.js',
  bundle: true,
  format: 'iife',
  target: 'es2019',
  footer: { js: footer },
  alias: { '@shared': './shared' },
})

copyFileSync('backend/appsscript.json', 'backend/dist/appsscript.json')
copyFileSync('apps-script/setup.gs', 'backend/dist/setup.gs')
