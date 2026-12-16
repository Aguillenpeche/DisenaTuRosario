import React, { useId, useState } from 'react'
import { Icon, Modal, imagen } from './UI.jsx'
import { seleccion } from './catalogo.mjs'

// Curvas en el plano del montaje. Se reparametrizan por distancia para que
// las cuentas queden juntas incluso en las curvas de radio pequeño.
function hilo(origen, tramos) {
  const puntos = [{ x: origen[0], y: origen[1], s: 0 }]
  let longitud = 0
  for (const [bx, by, cx, cy, dx, dy] of tramos) {
    const a = puntos.at(-1)
    for (let i = 1; i <= 160; i++) {
      const t = i / 160, u = 1 - t
      const x = u**3*a.x + 3*u*u*t*bx + 3*u*t*t*cx + t**3*dx
      const y = u**3*a.y + 3*u*u*t*by + 3*u*t*t*cy + t**3*dy
      const prev = puntos.at(-1)
      longitud += Math.hypot(x - prev.x, y - prev.y)
      puntos.push({ x, y, s: longitud })
    }
  }
  return {
    d: 'M' + origen.join(' ') + tramos.map(c => ' C' + c.join(' ')).join(''),
    longitud,
    en(s) {
      const b = puntos.findIndex(p => p.s >= Math.min(longitud, Math.max(.001, s)))
      const p = puntos[b - 1], q = puntos[b]
      const a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI
      return 'translate(' + q.x.toFixed(2) + ' ' + q.y.toFixed(2) + ') rotate(' + a.toFixed(2) + ')'
    }
  }
}

const vuelta = hilo([286,232], [
  [269,131,202,110,198,190], [194,243,272,347,216,426],
  [173,487,69,440,48,281], [25,114,101,41,241,38],
  [398,34,586,49,593,192], [599,308,478,325,450,224], [414,90,351,180,334,232]
])
const tramo = hilo([310,306], [[324,404,492,337,517,419]])
const colores = ['#22201d','#4d3423','#193951','#615940']

// El lazo tiene cinco decenas y cuatro separadores. En el tramo inferior
// hay tres avemarías entre dos padrenuestros.
function ensartar(curva, grupos, margen) {
  const piezas = []
  const unidades = grupos.reduce((n, cantidad) => n + (cantidad === 1 ? 2.4 : cantidad), 0)
  const paso = (curva.longitud - margen * 2) / unidades
  let s = margen
  for (const grupo of grupos) {
    const grande = grupo === 1
    const diametro = grande ? 37 : 31.7
    const distancia = (grande ? 2.4 : 1) * paso
    for (let i=0; i<grupo; i++) {
      piezas.push({ transform: curva.en(s + distancia / 2), grande, diametro })
      s += distancia
    }
  }
  return piezas
}
const cuentas = [
  ...ensartar(vuelta, [10,1,10,1,10,1,10,1,10], 34),
  ...ensartar(tramo, [1,3,1], 10)
]

function Montaje({diseno}) {
  const id = 'hilo' + useId().replace(/[^a-zA-Z0-9]/g,'')
  const madera = imagen('cu' + diseno.cuentas)
  const cordon = imagen('pa' + diseno.paracord)
  const color = colores[diseno.paracord]
  return <svg className="assembly" viewBox="0 0 640 610" role="img" aria-label="Simulación de tu rosario de cinco misterios">
    <defs>
      <pattern id={id} width="12" height="140" patternUnits="userSpaceOnUse">
        <rect width="12" height="140" fill={color}/>
        <image href={cordon} width="12" height="160" y="-10" preserveAspectRatio="none"/>
      </pattern>
      <linearGradient id={id + 'aro'} x2="0" y2="100%">
        <stop stopColor="#38332c"/><stop offset=".32" stopColor="#fffef0"/><stop offset=".72" stopColor="#a49e90"/><stop offset="1" stopColor="#463d35"/>
      </linearGradient>
    </defs>
    <g className="sombra">
      <path d={vuelta.d + ' ' + tramo.d} stroke={'url(#' + id + ')'} strokeWidth="9" strokeLinecap="round" fill="none"/>
      {cuentas.map(({transform,grande,diametro},i) => <g key={i} transform={transform}>
        {grande && [-1,1].map(lado => <g key={lado} transform={'scale(' + lado + ' 1)'}>
          <rect x="17" y="-8" width="7" height="16" fill={'url(#' + id + 'aro)'}/>
          {[25,29,33,37].map(x => <rect x={x-2.5} key={x} y="-7.4" width="5.6" height="14.8" rx="2.6"
            stroke="#140e0b" strokeOpacity=".53" fill={'url(#' + id + ')'}/>)}
        </g>)}
        <image href={madera} x={-diametro/2} y={-diametro/2} width={diametro} height={diametro} transform="rotate(90)"/>
      </g>)}
      <image href={imagen('ce' + diseno.centro)} width="68" height="94" x="276" y="224"/>
      <image href={imagen('cr' + diseno.cruz)} width="128" height="167" x="-64" y="-10" transform="translate(517 425) rotate(19)"/>
      <path d="M284 217l2 15m51-14-3 14m-24 76 4 14m201 92 2 11" stroke={'url(#' + id + ')'} fill="none" strokeLinecap="round" strokeWidth="7"/>
    </g>
  </svg>
}

export default function Vista({diseno, parte}) {
  const [ampliado, ampliar] = useState(false)
  const [pieza, verPieza] = useState(false)
  const detalle = parte && pieza
  const contenido = detalle
    ? <img className={'large-piece ' + parte.key} alt={seleccion(parte, diseno).nombre} src={imagen(parte.prefijo + diseno[parte.key])}/>
    : <Montaje diseno={diseno}/>
  const opciones = parte && <div className="switch">
    <button aria-pressed={!pieza} onClick={() => verPieza(false)}>Rosario</button>
    <button aria-pressed={pieza} onClick={() => verPieza(true)}>Pieza</button>
  </div>
  return <div className="viewer stone">
    <div className="viewer-img">{contenido}</div>
    <div className="viewer-controls">{opciones}
      <small>{detalle ? seleccion(parte, diseno).nombre : 'Vista orientativa'}</small>
      <button className="round expand" aria-label="Ampliar vista" onClick={() => ampliar(true)}><Icon name="zoom" size={19}/></button>
    </div>
    {ampliado && <Modal cerrar={() => ampliar(false)} titulo="Detalle del diseño" clase="preview-modal">
      <div className="viewer-img">{contenido}</div>
      {opciones}
      <p>{detalle ? seleccion(parte, diseno).nombre : 'Vista orientativa'}</p>
    </Modal>}
  </div>
}
