import React from 'react'
import { Icon } from './UI.jsx'
import { euros, porte } from './importes.mjs'

export function Modalidades({opciones, elegido, elegir}) {
  if (opciones === undefined) return <p className="pending" role="status">Consultando tarifas de envío…</p>
  if (opciones === null) return <p className="pending">No se han podido consultar los gastos de envío.</p>
  if (!opciones.length) return <p className="pending">Gastos de envío pendientes de confirmar por el taller.</p>
  return <fieldset className="methods">
    <legend>{opciones.length > 1 ? 'Elige la tarifa de envío' : 'Tarifa de envío'}</legend>
    {opciones.map(op => {
      const activa = op.id === elegido?.id
      return <button key={op.id} type="button" className="shipping-rate" aria-pressed={activa}
        onClick={() => elegir(op.id)}>
        <span className="rate-check" aria-hidden="true">{activa && <Icon name="check" size={16}/>}</span>
        <span className="rate-name">{op.nombre}</span>
        <b>{porte(op)}</b>
      </button>
    })}
  </fieldset>
}

export function Desglose({base, envio}) {
  return <div className="breakdown" aria-live="polite">
    <div><span>Subtotal</span><b>{euros(base)}</b></div>
    <div><span>Envío{envio && ' · ' + envio.nombre}</span><b>{porte(envio)}</b></div>
    {envio && base!=null && <div className="sum"><span>Total</span><strong>{euros(base+envio.precio)}</strong></div>}
  </div>
}
