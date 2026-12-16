import React, { useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { guardar, leer, datosGuardados, disenoGuardado, ejemplo, referencia, validar } from './catalogo.mjs'
import { leerTarifa } from './tarifas.mjs'
import { tarifaElegida } from './importes.mjs'
import Portada, { Cabecera } from './Portada.jsx'
import { Configurar, Datos, Resumen } from './Configurar.jsx'

const rutas = ['inicio','crucifijo','centro','cuentas','paracord','envio','ficha']
const guardado = leer('gw-rosario')
const anterior = leer('gw-datos')
const piezas = disenoGuardado(guardado)
const inicial = Object.fromEntries(Object.keys(piezas).map(k => [k, piezas[k] ?? ejemplo[k]]))
const empezado = Object.values(piezas).some(x => x !== null)
const ultimo = Number.isInteger(guardado?.v) && guardado.v > 0 && guardado.v <= 7
  ? Math.min(guardado.v, 6) : Number.isInteger(guardado?.ultimo) && guardado.ultimo >= 1 && guardado.ultimo <= 6 ? Number(guardado.ultimo) : 1
const refAntigua = /^GW-\d{6}-\d{4}$/.test(guardado?.ref) ? guardado.ref : ''

function seguro(paso, datos) {
  return paso === 6 && Object.keys(validar(datos)).length ? 5 : paso
}
function iniciando(datos) {
  const hash = location.hash.slice(1)
  if (hash) return seguro(Math.max(0, rutas.indexOf(hash)), datos)
  if (guardado?.v && empezado) return seguro(ultimo, datos)
  return 0
}

function useTarifa(paso) {
  const [tarifa, mostrar] = useState(null)
  const [error, avisar] = useState(false)
  const [revision, refrescar] = useState(0)
  const etapaEnvio = paso >= 5 ? paso : 0
  useEffect(() => {
    let activa = true, pendiente = false
    async function consultar() {
      if (pendiente || document.visibilityState === 'hidden') return
      pendiente = true
      try {
        const nueva = await leerTarifa()
        if (activa) {
          mostrar(prev => !prev || nueva.version > prev.version ? nueva : prev)
          avisar(false)
        }
      } catch {
        if (activa) avisar(true)
      } finally { pendiente = false }
    }
    consultar()
    const reloj = setInterval(consultar, 60000)
    document.addEventListener('visibilitychange', consultar)
    window.addEventListener('online', consultar)
    window.addEventListener('focus', consultar)
    return () => {
      activa = false
      clearInterval(reloj)
      document.removeEventListener('visibilitychange', consultar)
      window.removeEventListener('online', consultar)
      window.removeEventListener('focus', consultar)
    }
  }, [revision, etapaEnvio])
  return { tarifa:error ? null : tarifa, error, intentar:() => refrescar(n => n+1) }
}

// Mantiene la elección al recargar esta pestaña. El precio siempre procede de la tarifa vigente.
const claveEnvio = 'gw-envio'
function envioAnterior() {
  try { return sessionStorage.getItem(claveEnvio) || '' } catch { return '' }
}

function App() {
  const [diseno, actualizar] = useState(inicial)
  const [datos, actualizarDatos] = useState(() => datosGuardados(anterior))
  const [recordar, memorizar] = useState(!!anterior)
  const [paso, ir] = useState(() => iniciando(datos))
  const { tarifa, error, intentar } = useTarifa(paso)
  const precios = tarifa?.precios
  const [metodo, seleccionar] = useState(envioAnterior)
  const envios = tarifa?.envios ?? (error ? null : undefined)
  const envio = tarifaElegida(envios, metodo)
  function elegirEnvio(id) {
    seleccionar(id)
    try { sessionStorage.setItem(claveEnvio, id) } catch { /* La selección sigue en React. */ }
  }
  useEffect(() => {
    if (envios && metodo && envio?.id !== metodo) {
      seleccionar('')
      try { sessionStorage.removeItem(claveEnvio) } catch { /* Almacenamiento desactivado. */ }
    }
  }, [metodo, envio, envios])
  const transporte = { envio, envios, elegirEnvio }
  const [retomar, reanudar] = useState(ultimo)
  const [editando, editar] = useState(false)
  const [activo, activar] = useState(empezado || !!paso)
  const [ref, fijarRef] = useState(() => refAntigua || (paso === 6 ? referencia() : ''))
  const [guardadoOk, resultado] = useState(true)
  const [datosOk, resultadoDatos] = useState(true)

  useEffect(() => {
    if (activo) resultado(guardar('gw-rosario', { ...diseno, v:paso, ultimo:paso || retomar, ref }))
  }, [diseno, paso, ref, activo, retomar])
  useEffect(() => {
    resultadoDatos(guardar('gw-datos', recordar ? datos : null))
  }, [recordar, datos])

  function navegar(n, edicion = false) {
    n = seguro(n, datos)
    if (n) {
      activar(true)
      reanudar(n)
    }
    if (n === 6 && !ref) fijarRef(referencia())
    editar(edicion && n > 0 && n < 5)
    ir(n)
  }
  function cambiar(n, edicion = false) {
    n = seguro(n, datos)
    if (n === paso) return
    history.pushState({ edicion }, '', '#' + rutas[n])
    navegar(n, edicion)
  }
  useEffect(() => {
    const volver = () => navegar(Math.max(0, rutas.indexOf(location.hash.slice(1))), history.state?.edicion)
    window.addEventListener('popstate', volver)
    return () => window.removeEventListener('popstate', volver)
  })

  useLayoutEffect(() => {
    const hash = location.hash.slice(1)
    if (paso && hash !== rutas[paso]) history.replaceState(null, '', '#' + rutas[paso])
    const seccion = !paso && hash ? document.getElementById(hash) : null
    if (seccion) seccion.scrollIntoView({ behavior:'instant' })
    else window.scrollTo({ top:0, behavior:'instant' })
    if (paso) document.querySelector('main h1')?.focus({ preventScroll:true })
    document.title = (paso ? ['','Crucifijo','Centro','Cuentas','Paracord','Datos de envío','Tu ficha'][paso] : 'Diseña tu rosario') + ' · Godworker Rosaries'
  }, [paso])

  const elegir = (key,n) => actualizar(prev => ({ ...prev, [key]:n }))
  return <>
    <Cabecera paso={paso} cambiar={cambiar} empezado={activo} continuar={() => cambiar(retomar)}/>
    {error && <div className="price-error" role="status">No hemos podido comprobar los precios. <button onClick={intentar}>Reintentar</button></div>}
    {!paso && <Portada cambiar={cambiar} {...transporte} precios={precios} escapulario={tarifa?.escapulario}/>}
    {paso >= 1 && paso <= 4 && <Configurar {...{precios, paso, cambiar, diseno, elegir, editando}} guardado={guardadoOk}/>}
    {paso === 5 && <Datos {...transporte} {...{precios, cambiar, diseno, datos, recordar, memorizar}} actualizar={actualizarDatos}
      guardado={datosOk} revisar={() => cambiar(6)}/>}
    {paso === 6 && <Resumen {...transporte} {...{precios, cambiar, diseno, datos}} referencia={ref}/>}
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
