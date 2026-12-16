import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Logo, Icon } from './UI.jsx'
import { euros, centimos, importe } from './importes.mjs'
import { administrar } from './tarifas.mjs'

const campos = [
  ['Rosario base', 'Sin piezas exclusivas de Godworker', 'cr1','ce0'],
  ['Una pieza Godworker', 'Crucifijo o centro exclusivo', 'cr0','ce0'],
  ['Dos piezas Godworker', 'Crucifijo y centro exclusivos', 'cr0','ce2'],
  ['Escapulario del Carmen', 'Precio por unidad', 'carmen']
]
const valores = t => [...t.precios, t.escapulario]
const valoresCampo = t => valores(t).map(importe)
const paraEditar = t => t.envios.map(v=>({...v, precio:importe(v.precio)}))
const paraPublicar = lista => lista.map(v => ({
  id:v.id,nombre:v.nombre.trim().normalize('NFC'),precio:centimos(v.precio,true),activo:v.activo
}))
const comparar = (a,b) => JSON.stringify(a) === JSON.stringify(b)
const fecha = t => !t.fecha ? 'Tarifa inicial' : new Intl.DateTimeFormat('es-ES', {
  dateStyle:'medium', timeStyle:'short', timeZone:'Europe/Madrid'
}).format(t.fecha*1000)
const foto = id => '../media/' + id + '.webp'

function Acceso({entrar, mensaje}) {
  const [mostrar, ver] = useState(false)
  const [ocupado, enviar] = useState(false)
  const [fallo, avisar] = useState(mensaje)
  async function submit(event) {
    event.preventDefault()
    if (ocupado) return
    const campo = event.currentTarget.elements.namedItem('clave')
    enviar(true)
    avisar('')
    try {
      const datos = await administrar('entrar', null, {codigo:campo.value})
      campo.value = ''
      entrar(datos)
    } catch (e) {
      avisar(e.status === 401 ? 'Comprueba la contraseña de Administración de Familias.' : e.message)
      campo.select()
    } finally { enviar(false) }
  }
  return <main className="access wrap">
    <div className="access-image stone"><img src={foto('g1')} alt="Rosario con la medalla de San José"/></div>
    <div className="access-copy">
      <p className="eyebrow">Acceso privado</p>
      <h1>Precios <em>del taller</em></h1>
      <p>Entra con tu contraseña de Administración de Familias.</p>
      <form onSubmit={submit} method="post">
        <input hidden readOnly name="username" value="Administración" autoComplete="username"/>
        <label htmlFor="clave">Contraseña</label>
        <div className="password">
          <input type={mostrar ? 'text' : 'password'} required maxLength={512} id="clave" name="clave"
            autoComplete="current-password" autoCapitalize="none" spellCheck="false" defaultValue=""/>
          <button type="button" onClick={()=>ver(!mostrar)} aria-pressed={mostrar}>{mostrar ? 'Ocultar':'Mostrar'}</button>
        </div>
        {fallo && <p className="danger" role="alert">{fallo}</p>}
        <button className="primary" type="submit" disabled={ocupado}>
          {ocupado ? 'Comprobando…' : 'Entrar'} <Icon name="adelante"/>
        </button>
      </form>
    </div>
  </main>
}

function EnviosEditor({lista, cambiar, bloqueado}) {
  const ref = useRef(null)
  const insertar = () => {
    cambiar([...lista, { id:crypto.randomUUID(), nombre:'', precio:'', activo:true }])
    requestAnimationFrame(() => ref.current?.querySelectorAll('input[name=modalidad]')[lista.length]?.focus())
  }
  const modificar = (i, datos) => cambiar(lista.map((v,j) => i===j ? {...v,...datos} : v))
  return <section className="shipping-edit" ref={ref}>
    <h2>Gastos de envío</h2>
    <p>Un importe por pedido. Escribe 0 para ofrecer envío gratuito.</p>
    {!lista.some(v=>v.activo) && <p className="no-rate">Sin opciones activas, el envío queda por confirmar.</p>}
    {lista.map((v,i) => <fieldset disabled={bloqueado} key={v.id}>
      <legend className="sr">Envío {i+1}</legend>
      <label>Modalidad o destino
        <input name="modalidad" type="text" maxLength={64} placeholder="Nombre del envío" autoComplete="off"
          value={v.nombre} onChange={e=>modificar(i,{nombre:e.target.value})}/>
      </label>
      <label>Precio
        <span className="money">
          <input type="text" name="porte" value={v.precio} inputMode="decimal" autoComplete="off" placeholder="0,00"
            onChange={e=>modificar(i,{precio:e.target.value})}/>
          <span aria-hidden="true">€</span>
        </span>
      </label>
      <label className="show-rate"><input type="checkbox" checked={v.activo} onChange={e=>modificar(i,{activo:e.target.checked})}/> Visible en la web</label>
      <button type="button" className="remove" onClick={()=>cambiar(lista.filter((_,j)=>i!==j))}>Quitar</button>
    </fieldset>)}
    <button className="add-rate" type="button" disabled={bloqueado||lista.length>=30} onClick={insertar}>
      <Icon name="mas" size={18}/>Añadir envío
    </button>
  </section>
}

function descargar(historial) {
  const copia = {actual:historial[0], copias:historial.slice(1)}
  const data = new Blob([JSON.stringify(copia,null,2)],{type:'application/json'})
  const url = URL.createObjectURL(data)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = 'godworker-tarifa-v'+copia.actual.version+'.json'
  enlace.click()
  setTimeout(()=>URL.revokeObjectURL(url),12000)
}

function Editor({sesion, terminar}) {
  const [historial, lista] = useState(sesion.historial)
  const [val, escribir] = useState(() => valoresCampo(sesion.historial[0]))
  const [envios, ponerEnvios] = useState(() => paraEditar(sesion.historial[0]))
  const [mensaje, estado] = useState('')
  const [fallo, aviso] = useState('')
  const [ocupado, esperar] = useState(false)
  const [choque, conflicto] = useState(false)
  const inicio = useRef(null)
  const actual = historial[0]
  const publicados = valores(actual)
  const importes = val.map(centimos)
  const transporte = paraPublicar(envios)
  const unicos = new Set(transporte.map(t=>t.nombre.toLocaleLowerCase('es-ES'))).size === transporte.length
  const envioValido = transporte.every(v=>v.nombre && v.precio !== null) && unicos
  const importeValido = importes.every(n => n !== null)
  const validos = envioValido && importeValido
  const cambios = !comparar(transporte,actual.envios) || !comparar(importes,publicados)
  function editar(i, entrada) {
    escribir(prev => prev.map((v,j) => i === j ? entrada : v))
    estado('')
    if (!choque) aviso('')
  }
  function recuperar(t) {
    escribir(valoresCampo(t))
    ponerEnvios(paraEditar(t))
    estado(t === actual ? 'Has descartado los cambios.' : 'Tarifa cargada. Revisa los importes y pulsa «Publicar cambios» para recuperarla.')
    if (!choque) aviso('')
    inicio.current.scrollIntoView({block:'start'})
  }
  async function enviar(e) {
    e.preventDefault()
    if (ocupado || !validos || !cambios || choque) return
    esperar(true)
    estado('')
    aviso('')
    try {
      const r = await administrar('guardar',sesion.token,{
        version:actual.version, precios:importes.slice(0,3), escapulario:importes[3], envios:transporte
      })
      lista(r.historial)
      escribir(valoresCampo(r.historial[0]))
      ponerEnvios(paraEditar(r.historial[0]))
      if (comparar(r.historial[0].envios,transporte) && comparar(valores(r.historial[0]),importes)) estado('Precios publicados en la web.')
      else aviso('Se ha publicado otra tarifa. Revisa los importes actuales.')
    } catch (err) {
      if (err.status === 401 || err.status === 403) return terminar('La sesión ha caducado. Vuelve a entrar.')
      if (err.status === 409) conflicto(true)
      aviso(err.message)
    } finally { esperar(false) }
  }
  async function sincronizar() {
    esperar(true)
    try {
      const r = await administrar('leer',sesion.token)
      lista(r.historial)
      escribir(valoresCampo(r.historial[0]))
      ponerEnvios(paraEditar(r.historial[0]))
      conflicto(false)
      aviso('')
      estado('Ya estás viendo la tarifa más reciente.')
    } catch(err) {
      if (err.status === 401) return terminar('Vuelve a entrar con tu contraseña.')
      aviso(err.message)
    } finally { esperar(false) }
  }
  return <main className="editor wrap" ref={inicio}>
    <p className="eyebrow">Administración</p>
    <h1>Precios <em>del taller</em></h1>
    <p className="editor-note">Escribe el precio final de cada artículo. Puedes usar céntimos.</p>
    <div className="price-layout">
      <form onSubmit={enviar}>
        <div className="price-lines">
          {campos.map(([titulo, detalle, img, medalla],i) =>
            <div className="price-line" key={titulo}>
              <label htmlFor={'importe'+i}>
                <span className={'pair' + (medalla ? '' : ' leather')}><img alt="" src={foto(img)}/>{medalla && <img alt="" src={foto(medalla)}/>}</span>
                <span><b>{titulo}</b><small>{detalle}</small></span>
              </label>
              <span className="money">
                <input type="text" inputMode="decimal" id={'importe'+i} value={val[i]} autoComplete="off"
                  aria-label={titulo + ' en euros'} disabled={ocupado || choque} aria-invalid={importes[i] === null}
                  onFocus={e => e.currentTarget.select()} onChange={e => editar(i,e.target.value)}/>
                <span aria-hidden="true">€</span>
              </span>
            </div>)}
        </div>
        <p className="help-price">Las piezas Godworker son el crucifijo Clásico y los centros San José con el Niño y Milagrosa I.</p>
        <EnviosEditor lista={envios} bloqueado={ocupado||choque}
          cambiar={n=>{ponerEnvios(n);estado('');aviso('')}}/>
        <div className="price-actions">
          <button className="primary" type="submit" disabled={!validos || !cambios || ocupado || choque}>
            {ocupado ? 'Un momento…':'Publicar cambios'} <Icon name="check" size={20}/>
          </button>
          <button type="button" className="undo" disabled={!cambios || ocupado || choque} onClick={() => recuperar(actual)}>Descartar</button>
        </div>
        {!envioValido && <p className="danger" role="alert">{unicos ? 'Completa el nombre y el precio de cada envío.' : 'Usa nombres diferentes para los envíos.'}</p>}
        {!importeValido && <p className="danger" role="alert">Escribe importes positivos con un máximo de dos decimales.</p>}
        {fallo && <p className="danger" role="alert">{fallo}</p>}
        {choque && <button className="text-link" type="button" disabled={ocupado} onClick={sincronizar}>Cargar precios actuales</button>}
        <p className="success" role="status">{mensaje}</p>
      </form>
      <aside className="price-preview" aria-label="Resumen de precios">
        <div className="mini-product stone"><img alt="" src={foto('g4')}/></div>
        <div className="mini-copy">
          <h2>{cambios ? 'Antes de publicar' : 'En la web'}</h2>
          <p>{cambios ? 'Compara los precios actuales con los nuevos.' : fecha(actual)}</p>
          <dl>{['Rosario base','Una pieza','Dos piezas','Escapulario'].map((nombre,i) =>
            <div key={i}><dt>{nombre}</dt><dd>
              {publicados[i]!==importes[i] && <del>{euros(publicados[i])}</del>}
              <strong>{importes[i] === null ? '—' : euros(importes[i])}</strong>
            </dd></div>)}</dl>
          <div className="mini-shipping"><b>Envíos visibles</b>
            {!transporte.some(v=>v.activo) && <span>Por confirmar</span>}
            {transporte.filter(v=>v.activo).map(v=><span key={v.id}>{v.nombre || 'Nuevo envío'} · {v.precio===0 ? 'Gratis' : euros(v.precio)}</span>)}
          </div>
          <a href="../#inicio" target="_blank" rel="noopener noreferrer">Ver la web <Icon name="diagonal" size={16}/></a>
        </div>
      </aside>
    </div>
    <details className="price-history">
      <summary>Historial de precios<Icon name="mas" size={19}/></summary>
      {historial.length === 1 && <p>Aquí aparecerán las tarifas anteriores cuando publiques un cambio.</p>}
      {historial.slice(1).map(t =>
        <div key={t.version} className="past">
          <div><b>{fecha(t)}</b><span>Rosarios · {t.precios.map(euros).join(' / ')}<br/>Escapulario · {euros(t.escapulario)}<br/>Envíos · {t.envios.map(v => v.nombre + ' ' + euros(v.precio) + (v.activo ? '' : ' (oculto)')).join(' / ') || 'Por confirmar'}</span></div>
          <button type="button" className="secondary" disabled={ocupado||choque} onClick={()=>recuperar(t)}>Recuperar</button>
        </div>)}
    </details>
    <button className="backup" type="button" onClick={() => descargar(historial)}>Descargar copia de la tarifa publicada (.json)</button>
  </main>
}

function Panel(){
  const [sesion, entrar] = useState(null)
  const [mensaje, avisar] = useState('')
  function terminar(motivo = '') {
    entrar(null)
    avisar(motivo)
    window.scrollTo({top:0,behavior:'instant'})
  }
  function salir() {
    const actual = sesion
    terminar('Sesión cerrada en este dispositivo.')
    administrar('salir', actual.token).catch(() => avisar('Sesión cerrada en este dispositivo. No se pudo confirmar la salida en el servidor.'))
  }
  useEffect(() => {
    if (!sesion) return
    const queda = () => sesion.fin*1000 - Date.now()
    const comprobar = () => { if (queda() <= 0) terminar('La sesión ha caducado. Vuelve a entrar.') }
    const timer = setTimeout(comprobar, Math.max(0,queda()) + 100)
    document.addEventListener('visibilitychange', comprobar)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', comprobar) }
  },[sesion])
  return <>
    <header className="header"><div className="wrap head-inner">
      <Logo inicio={e => { e.preventDefault(); location.assign('../#inicio') }}/>
      {sesion ? <button className="exit" onClick={salir}>Cerrar sesión</button> : <a className="exit" href="../#inicio"><Icon name="atras" size={17}/>Ver la web</a>}
    </div></header>
    {sesion ? <Editor sesion={sesion} terminar={terminar}/> : <Acceso entrar={entrar} mensaje={mensaje}/>}
  </>
}

createRoot(document.getElementById('root')).render(<Panel/>)
