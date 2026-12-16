import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { build } from 'vite'

const plantilla = await readFile('src/index.html', 'utf8')
const estilos = await readFile('src/styles.css', 'utf8')

// Dos entradas independientes. La web pública no carga el formulario de gestión.
for (const admin of [false, true]) {
  const result = await build({
    configFile:false, define:{ 'process.env.NODE_ENV':'"production"' },
    esbuild:{ jsx:'automatic' },
    build:{
      target:['es2020','safari15'], write:false, minify:'esbuild',
      lib:{ entry:admin ? 'src/admin.jsx' : 'src/main.jsx', name:'Godworker', formats:['iife'] }
    }
  })
  const js = [result].flat()[0].output.find(item => item.type === 'chunk' && item.isEntry).code
  const css = estilos + (admin ? await readFile('src/admin.css','utf8') : '')
  let html = plantilla
    .replace('<link rel="stylesheet" href="./styles.css">', () => '<style>\n' + css + '</style>')
    .replaceAll('../media/', admin ? '../media/' : './media/')
    .replace('<script type="module" src="./main.jsx"></script>', () =>
      '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
  if (admin) {
    await mkdir('admin',{recursive:true})
    html = html.replace(/<title>.*?<\/title>/, '<title>Precios del taller · Godworker</title>')
      .replace(/<meta name="description".*?>/, '<meta name="robots" content="noindex,nofollow">')
      .replace(/<noscript>.*?<\/noscript>/, '<noscript>Activa JavaScript para entrar en Administración.</noscript>')
  }
  await writeFile(admin ? 'admin/index.html' : 'index.html', html)
}
