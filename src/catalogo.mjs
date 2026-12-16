import { lineasPrecio } from './importes.mjs'

export const correo = 'rosariosgodworker@gmail.com'
export const partes = [
  {
    key: 'cruz', titulo: 'Crucifijo', prefijo: 'cr',
    intro: 'Seis modelos con acabado de plata envejecida.',
    opciones: [
      { nombre: 'Clásico', gw: true }, { nombre: 'Sencillo' },
      { nombre: 'San Benito', detalle: 'Con su medalla' },
      { nombre: 'San Damián', detalle: 'La cruz de san Francisco' },
      { nombre: 'Ornamentado' }, { nombre: 'Tradicional' }
    ]
  }, {
    key: 'centro', titulo: 'Centro', prefijo: 'ce',
    intro: 'La medalla que une las tres partes del rosario.',
    opciones: [
      { nombre: 'Sagrado Corazón de Jesús' }, { nombre: 'Inmaculado Corazón de María' },
      { nombre: 'San José con el Niño', gw: true }, { nombre: 'Milagrosa I', gw: true },
      { nombre: 'Milagrosa II' }, { nombre: 'Nuestra Señora de Guadalupe' }
    ]
  }, {
    key: 'cuentas', titulo: 'Cuentas', prefijo: 'cu',
    intro: 'Cinco maderas, cada una con su tono y su veta.',
    opciones: ['Madre de cacao', 'Roble', 'Bayong', 'Graywood', 'Ébano'].map(nombre => ({ nombre }))
  }, {
    key: 'paracord', titulo: 'Paracord', prefijo: 'pa',
    intro: 'El cordón que anudamos a mano entre las cuentas.',
    opciones: ['Negro', 'Marrón', 'Azul marino', 'Camuflaje'].map(nombre => ({ nombre }))
  }
]

export const ejemplo = { cruz: 1, centro: 0, cuentas: 0, paracord: 0 }
export const campos = [
  ['nombre', 'Nombre y apellidos', 'name', 'Escribe tu nombre y apellidos.'],
  ['email', 'Correo electrónico', 'email', 'Escribe un correo válido.'],
  ['tel', 'Teléfono', 'tel'],
  ['dir', 'Dirección', 'street-address', 'Indica la calle y el número.'],
  ['cp', 'Código postal', 'postal-code', 'Escribe las cinco cifras.'],
  ['loc', 'Localidad', 'address-level2', 'Escribe tu localidad.'],
  ['prov', 'Provincia', 'address-level1', 'Escribe tu provincia.'],
  ['nota', 'Notas para el taller', 'off']
]

export function seleccion(parte, valores) {
  return parte.opciones[valores[parte.key]]
}
export function precio(valores, precios) {
  if (!precios) return null
  const cantidad = partes.filter(parte => seleccion(parte, valores)?.gw).length
  return precios[cantidad]
}
export function leer(clave) {
  try { return JSON.parse(localStorage.getItem(clave)) } catch { return null }
}
export function guardar(clave, valor) {
  try {
    if (valor === null) localStorage.removeItem(clave)
    else localStorage.setItem(clave, JSON.stringify(valor))
    return true
  } catch { return false }
}

export function disenoGuardado(saved) {
  return Object.fromEntries(partes.map(({key, opciones}) => {
    const n = saved?.[key]
    return [key, Number.isInteger(n) && opciones[n] ? n : null]
  }))
}
export function datosGuardados(datos) {
  return Object.fromEntries(campos.map(([key]) => [key, typeof datos?.[key] === 'string' ? datos[key] : '']))
}
export function validar(datos) {
  const errores = {}
  for (const [key,,, error] of campos) {
    const valor = datos[key].trim()
    if (error && (!valor ||
        (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) ||
        (key === 'cp' && !/^\d{5}$/.test(valor)))) errores[key] = error
  }
  return errores
}
export function referencia(t = new Date()) {
  const dos = n => String(n).padStart(2, '0')
  return 'GW-' + dos(t.getFullYear() % 100) + dos(t.getMonth() + 1) + dos(t.getDate())
    + '-' + dos(t.getHours()) + dos(t.getMinutes())
}
export function ficha(diseno, d, ref, precios, envio) {
  const lineas = ['FICHA DE ROSARIO GODWORKER', 'Referencia: ' + ref, '']
  for (const parte of partes) {
    const p = seleccion(parte, diseno)
    lineas.push(parte.titulo + ': ' + p.nombre + (p.gw ? ' (fabricado para Godworker)' : ''))
  }
  lineas.push(...lineasPrecio(precio(diseno, precios), envio), '', 'DATOS DE ENVÍO',
    'Nombre: ' + d.nombre, 'Correo: ' + d.email)
  if (d.tel) lineas.push('Teléfono: ' + d.tel)
  lineas.push('Dirección: ' + d.dir, d.cp + ' ' + d.loc + ' (' + d.prov + ')')
  if (d.nota) lineas.push('', 'Notas: ' + d.nota)
  return lineas.join('\n')
}
export function mailto(texto, ref, nombre) {
  return 'mailto:' + correo + '?subject=' + encodeURIComponent('Pedido de rosario ' + ref + ' · ' + nombre)
    + '&body=' + encodeURIComponent(texto)
}
