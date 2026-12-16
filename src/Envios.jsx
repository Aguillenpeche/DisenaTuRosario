import React from 'react'
import { euros, porte } from './importes.mjs'

export function Modalidades({opciones, elegido, elegir}) {
  if (!opciones.length) return <p className="pending">Gastos de envío pendientes de confirmar por el taller.</p>
  return <fieldset className="methods">
    <legend>Gastos de envío</legend>
    {opciones.map(op => <label key={op.id} className={op.id===elegido?.id ? 'chosen' : ''}>
      <input type="radio" name="transporte" checked={op.id===elegido?.id} onChange={()=>elegir(op.id)}/>
      <span>{op.nombre}</span><b>{porte(op)}</b>
    </label>)}
  </fieldset>
}

export function Desglose({base, envio}) {
  return <div className="breakdown" aria-live="polite">
    <div><span>Subtotal</span><b>{euros(base)}</b></div>
    <div><span>Envío{envio && ' · ' + envio.nombre}</span><b>{porte(envio)}</b></div>
    {envio && base!=null && <div className="sum"><span>Total</span><strong>{euros(base+envio.precio)}</strong></div>}
  </div>
}
