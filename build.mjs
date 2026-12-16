import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Solo se escribe la portada generada. GitHub Pages sirve media/ sin duplicar imágenes.
const result = await build({
  configFile: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  esbuild: { jsx: 'automatic' },
  build: {
    target: ['es2020', 'safari15'],
    write: false,
    minify: 'esbuild',
    lib: { entry: 'src/main.jsx', name: 'Godworker', formats: ['iife'] }
  }
})
const js = [result].flat()[0].output.find(item => item.type === 'chunk' && item.isEntry).code
const css = await readFile('src/styles.css', 'utf8')
const html = (await readFile('src/index.html', 'utf8'))
  .replace('<link rel="stylesheet" href="./styles.css">', () => '<style>\n' + css + '</style>')
  .replaceAll('../media/', './media/')
  .replace('<script type="module" src="./main.jsx"></script>', () =>
    '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
await writeFile('index.html', html)
console.log('Portada compilada en index.html')
