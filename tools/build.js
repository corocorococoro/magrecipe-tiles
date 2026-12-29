import { build } from 'esbuild'
import { cp, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

// Never include abandoned scripts or removed photographs in the offline manifest.
const root = fileURLToPath(new URL('../', import.meta.url))
process.chdir(root)
const bundle = await build({
  entryPoints: { app: 'src/main.js', style: 'src/style.css' },
  bundle: true,
  outdir: 'dist',
  target: ['safari15.4', 'chrome100', 'firefox100'],
  format: 'iife',
  charset: 'utf8',
  external: ['*.woff'],
  write: false,
})
await rm('dist', { recursive: true, force: true })
await cp('public', 'dist', { recursive: true })
await Promise.all(bundle.outputFiles.map((file) => writeFile(file.path, file.contents)))
await import('./offline-assets.cjs')
