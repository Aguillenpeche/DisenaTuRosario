import { validarTarifa } from './importes.mjs'

const api = 'https://familias-el-berrueco.pages.dev/api/rosarios/'

async function consulta(ruta, ajustes) {
  const cancelar = new AbortController()
  const alarma = setTimeout(() => cancelar.abort(), 15000)
  try {
    const res = await fetch(api + ruta, {
      signal:cancelar.signal, cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer',
      redirect:'error', ...ajustes
    })
    let datos
    try { datos = await res.json() } catch { datos = null }
    if (!res.ok || !datos) {
      const texto = typeof datos?.error === 'string' ? datos.error : 'No se ha podido comprobar la tarifa. Vuelve a intentarlo.'
      throw Object.assign(new Error(texto), { status:res.status })
    }
    return datos
  } catch (e) {
    if (e.status) throw e
    throw new Error('No se ha podido conectar con el taller. Comprueba la conexión y vuelve a intentarlo.')
  } finally { clearTimeout(alarma) }
}

export async function leerTarifa() {
  return validarTarifa(await consulta('precios'))
}

export async function administrar(accion, token, valores = {}) {
  const headers = { 'Content-Type':'application/json', 'X-Rosarios':'1' }
  if (token) headers['X-Rosarios-Sesion'] = token
  const respuesta = await consulta('admin', {
    method:'POST', headers, body:JSON.stringify({ ...valores, accion })
  })
  if (accion === 'salir') return respuesta
  if (accion === 'entrar' && (!respuesta.token || !Number.isInteger(respuesta.fin))) throw new Error('Vuelve a entrar en Administración.')
  if (!respuesta.historial?.length) throw new Error('No se ha podido consultar el historial del taller.')
  return { ...respuesta, historial:respuesta.historial.map(t => ({ ...validarTarifa(t), fecha:t.fecha })) }
}
