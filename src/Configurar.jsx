import { Desglose, Modalidades } from './Envios.jsx'
import React, { useEffect, useRef, useState } from 'react'
import { Icon, dos, imagen } from './UI.jsx'
import { campos, partes, precio, seleccion, validar, correo, mailto, ficha } from './catalogo.mjs'
import { euros, etiqueta } from './importes.mjs'
import Vista from './Rosario.jsx'

const titulos = ['Elige el crucifijo', 'Elige el centro', 'Elige la madera', 'Elige el paracord']
const proximos = ['Centro', 'Cuentas', 'Paracord', 'Datos de envío']

function Controles({ atras, children, diseno, precios, envio }) {
  const base = precio(diseno, precios)
  return <div className="controls">
    <button className="round" onClick={atras} type="button" aria-label="Atrás"><Icon name="atras"/></button>
    <div className="cost" role="status"><small>{envio ? "Total" : "Tu rosario"}</small><strong>{euros(base == null ? null : base + (envio?.precio || 0))}</strong></div>
    {children}
  </div>
}

export function Configurar({precios, paso, cambiar, diseno, elegir, editando, guardado}) {
  const parte = partes[paso - 1]
  const otraEspecial = seleccion(partes[paso === 1 ? 1 : 0], diseno)?.gw
  return <main className="wrap designer">
    <Vista diseno={diseno} parte={parte}/>
    <div className="options-area">
      <nav className="tabs" aria-label="Piezas del rosario">
        {partes.map((p, i) => <button key={p.key} onClick={() => cambiar(i + 1, editando)}
          aria-current={paso === i + 1 ? 'step' : undefined}>
          <span>{dos(i+1)} </span>{p.titulo}
        </button>)}
      </nav>
      <section key={parte.key} className="step">
        <h1 tabIndex="-1">{titulos[paso-1]}</h1>
        <p className="sub">{parte.intro}</p>
        <div className={'choices ' + parte.key} role="radiogroup" aria-label={parte.titulo}>
          {parte.opciones.map((opcion, indice) => <label key={indice} className={'option' + (diseno[parte.key] === indice ? ' selected' : '')}>
            <input type="radio" name={parte.key} value={indice} checked={diseno[parte.key] === indice} onChange={() => elegir(parte.key, indice)}/>
            <span className="tick"><Icon name="check" size={14}/></span>
            <span className="piece"><img src={imagen(parte.prefijo + indice)} alt=""/></span>
            <b>{opcion.nombre}</b>
            {opcion.gw && <small>{etiqueta(precios, otraEspecial)}</small>}
            {opcion.detalle && <small className="description">{opcion.detalle}</small>}
          </label>)}
        </div>
        <p className="hint">{!guardado ? 'El navegador no permite guardar el diseño. Puedes continuar sin salir de la web.' :
          paso <= 2 && precios ? <>Sin piezas Godworker, {euros(precios[0])}. Con una, {euros(precios[1])}. Con dos, {euros(precios[2])}.</> :
          paso <= 2 ? 'El taller te confirmará el importe por correo.' :
          paso === 3 ? 'El tono y la veta de cada cuenta varían con la madera natural.' :
          'Si se rompe el paracord, lo reparamos gratis.'}</p>
      </section>
      <Controles precios={precios} diseno={diseno} atras={() => cambiar(editando ? 6 : paso - 1)}>
        <button className="primary" onClick={() => cambiar(editando ? 6 : paso + 1)}>
          {editando ? 'Volver a mi ficha' : proximos[paso - 1]} <Icon name="adelante" size={20}/>
        </button>
      </Controles>
    </div>
  </main>
}

export function Datos({envios, envio, elegirEnvio, precios, cambiar, diseno, datos, actualizar, recordar, memorizar, guardado, revisar}) {
  const [errores, marcar] = useState({})
  const formulario = useRef(null)
  const enviar = e => {
    e.preventDefault()
    const errores = validar(datos)
    marcar(errores)
    const primero = Object.keys(errores)[0]
    if (primero) {
      const campo = formulario.current.elements.namedItem(primero)
      campo.focus({preventScroll:true})
      campo.scrollIntoView({block:'center', behavior:'instant'})
      return
    }
    revisar()
  }
  return <main className="wrap shipping">
    <div className="delivery-image">
      <img src={imagen('w3')} alt="Rosario con la medalla de la Virgen Milagrosa sobre la mesa del taller"/>
    </div>
    <form className="step" ref={formulario} onSubmit={enviar} noValidate autoComplete="on">
      <p className="eyebrow">Envíos a toda España</p>
      <h1 tabIndex="-1">Datos de envío</h1>
      <p className="sub">Usaremos estos datos para confirmar el pedido y enviarte el rosario. Podrás revisarlos antes de abrir tu correo.</p>
      <Modalidades opciones={envios} elegido={envio} elegir={elegirEnvio}/>
      <div className="fields">
        {campos.map(([key,label,completar,requerido]) => {
          const Campo = key === 'nota' ? 'textarea' : 'input'
          return <div key={key} className={'field ' + key}>
            <label htmlFor={key}>{label}{!requerido && <span> (opcional)</span>}</label>
            <Campo id={key} name={key} autoComplete={completar} required={!!requerido} value={datos[key]}
              type={['tel','email'].includes(key) ? key : undefined} inputMode={key === 'cp' ? 'numeric' : undefined}
              maxLength={key === 'cp' ? 5 : key === 'nota' ? 400 : 150}
              placeholder={key === 'nota' ? 'Si es para un regalo o una fecha especial…' : undefined}
              onChange={event => {
                actualizar({ ...datos, [key]:event.target.value })
                marcar({ ...errores, [key]: undefined })
              }}
              aria-invalid={!!errores[key]} aria-describedby={errores[key] ? key + '-error' : undefined}/>
            {errores[key] && <span id={key + '-error'} className="error">{errores[key]}</span>}
          </div>
        })}
      </div>
      <label className="remember"><input type="checkbox" checked={recordar} onChange={e => memorizar(e.target.checked)}/>Recordar mis datos en este dispositivo</label>
      {recordar && !guardado && <p role="status" className="error">El navegador no permite guardar estos datos.</p>}
      <Desglose base={precio(diseno, precios)} envio={envio}/>
      <Controles precios={precios} diseno={diseno} envio={envio} atras={() => cambiar(4)}>
        <button type="submit" className="primary">Revisar ficha <Icon name="adelante" size={20}/></button>
      </Controles>
    </form>
  </main>
}

export function Resumen({envio, envios, elegirEnvio, precios, diseno, datos, referencia, cambiar}) {
  const d = Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, v.trim()]))
  const texto = ficha(diseno, d, referencia, precios, envio)
  const [mensaje, aviso] = useState('')
  const [manual, mostrar] = useState(false)
  const area = useRef(null)
  useEffect(() => { aviso(''); mostrar(false) }, [texto])
  useEffect(() => { if (manual) area.current.select() }, [manual])
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
      aviso('Ficha copiada.')
    } catch {
      mostrar(true)
      aviso('Selecciona el texto y pulsa «Copiar».')
    }
  }
  return <main className="wrap review">
    <div className="receipt step">
      <p className="eyebrow">{referencia}</p><h1 tabIndex="-1">Tu rosario</h1>
      <dl>
        {partes.map((p, i) => <div key={p.key}>
          <dt>{p.titulo}</dt>
          <dd><img alt="" src={imagen(p.prefijo + diseno[p.key])}/>
            <span>{seleccion(p, diseno).nombre}{seleccion(p, diseno).gw && <small>Fabricado para Godworker</small>}</span>
            <button onClick={() => cambiar(i+1, true)} aria-label={'Cambiar ' + p.titulo.toLowerCase()}><Icon name="editar" size={17}/></button>
          </dd>
        </div>)}
        <div className="address">
          <dt>Envío</dt>
          <dd><span>{d.nombre}<small>{d.dir}<br/>{d.cp} {d.loc} ({d.prov})<br/>{d.email}{d.tel && ' · ' + d.tel}</small>
            {d.nota && <small className="notes">{d.nota}</small>}</span>
            <button onClick={() => cambiar(5)} aria-label="Cambiar datos de envío"><Icon name="editar" size={17}/></button></dd>
        </div>
      </dl>
      <Modalidades opciones={envios} elegido={envio} elegir={elegirEnvio}/>
      <Desglose base={precio(diseno, precios)} envio={envio}/>
    </div>
    <div className="send">
      <Vista diseno={diseno}/>
      <h2>Envía tu ficha al taller</h2>
      <p>Abriremos un borrador con tu ficha. Pulsa «Enviar» en tu correo y te responderemos para confirmar el pedido y el envío.</p>
      <div className="send-actions">
        <a className="primary" href={mailto(texto, referencia, d.nombre)}
          onClick={() => aviso('Si ya has enviado el correo, te responderemos cuando recibamos tu ficha.')}><Icon name="correo" size={19}/>Abrir mi correo</a>
        <button className="secondary" onClick={copiar}><Icon name="copiar" size={17}/>Copiar ficha</button>
      </div>
      <div className="feedback" role="status">{mensaje}</div>
      {manual && <textarea ref={area} aria-label="Ficha para copiar" readOnly value={texto}/>}
      <p className="alternative">Si no se abre el correo, copia la ficha y envíala a <a href={'mailto:' + correo}>{correo}</a> o a <a href="https://www.instagram.com/rosariosgodworker/" target="_blank" rel="noopener noreferrer">@rosariosgodworker</a>.</p>
    </div>
  </main>
}
