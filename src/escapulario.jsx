import { Desglose, Modalidades } from './Envios.jsx'
import React, { useState } from 'react'
import { correo } from './catalogo.mjs'
import { euros, lineasPrecio } from './importes.mjs'
import { Icon, Modal, imagen, swipe } from './UI.jsx'

const fotos = [
  ['carmen', 'Escapularios de la Virgen del Carmen en cuero natural sobre roble'],
  ['cordones', 'Escapularios completos con los cordones de cuero anudados'],
  ['costura', 'La Virgen con el Niño y el Sagrado Corazón junto a las agujas y el hilo']
]
export default function Escapulario({precio,envios,envio,elegirEnvio}) {
  const [indice, cambiar] = useState(0)
  const [zoom, ampliar] = useState(false)
  const [cantidad, unidades] = useState(1)
  const [foto, alt] = fotos[indice]
  const mover = paso => cambiar(i => (i + paso + fotos.length) % fotos.length)
  const pedido = cantidad === 1 ? 'un escapulario' : cantidad + ' escapularios'
  const mensaje = 'Hola, me gustaría encargar ' + pedido + ' del Carmen de cuero natural.' +
    (precio ? '\n\nPrecio por unidad: ' + euros(precio) + '\n' + lineasPrecio(precio*cantidad,envio).join('\n') +
      '\n\n¿Me confirmáis la disponibilidad y el envío?' :
      ' ¿Me podéis confirmar el precio, la disponibilidad y el envío?') + '\n\nGracias.'
  const enlace = 'mailto:' + correo + '?subject=' + encodeURIComponent('Encargo · Escapulario del Carmen') + '&body=' + encodeURIComponent(mensaje)
  const controles = <div className="scapular-choices">
    {fotos.map(([id,nombre],i) =>
      <button key={id} onClick={() => cambiar(i)} aria-pressed={i===indice} aria-label={nombre}>
        <img src={imagen(id)} loading="lazy" alt=""/>
      </button>)}
  </div>
  return <section id="escapularios" className="scapular" onKeyDown={e => {
    if (e.key === 'ArrowLeft') mover(-1)
    if (e.key === 'ArrowRight') mover(1)
  }}>
    <div className="wrap">
      <div className="scapular-copy">
        <p className="eyebrow">Escapularios en cuero</p>
        <h2>Escapulario<br/><em>del Carmen</em></h2>
        <p>La Virgen del Carmen con el Niño y el Sagrado Corazón de Jesús, grabados en cuero natural. Cosemos cada pieza a mano y la montamos en un cordón con nudos ajustables.</p>
        <div className="scapular-action">
          <div className="scapular-rate"><strong>{euros(precio)}</strong>{precio && ' por unidad'}</div>
          <Modalidades opciones={envios} elegido={envio} elegir={elegirEnvio}/>
          {(envio || cantidad>1) && <Desglose base={precio ? precio*cantidad : null} envio={envio}/>}
          <div className="scapular-order">
            <div className="quantity" role="group" aria-label="Cantidad de escapularios">
              <button onClick={()=>unidades(n=>n-1)} disabled={cantidad===1} aria-label="Quitar un escapulario">−</button>
              <output aria-label="Cantidad">{cantidad}</output>
              <button onClick={()=>unidades(n=>n+1)} disabled={cantidad>=99} aria-label="Añadir un escapulario">+</button>
            </div>
            <a className="primary" href={enlace}><Icon name="correo" size={19}/>Encargar por correo</a>
          </div>
          <p aria-live="polite">Te confirmaremos disponibilidad y envío.</p>
        </div>
      </div>
      <div className="scapular-photo" {...swipe(mover)}>
        <div className="scapular-frame">
          <img loading="lazy" key={foto} src={imagen(foto)} alt={alt}/>
          <button className="round" aria-label="Ampliar el escapulario" onClick={()=>ampliar(true)}><Icon name="zoom" size={19}/></button>
        </div>
        {controles}
      </div>
    </div>
    {zoom && <Modal clase="scapular-zoom" titulo="Escapulario del Carmen" cerrar={() => ampliar(false)}>
      <div {...swipe(mover)}>
        <img key={foto} src={imagen(foto)} alt={alt}/>
        {controles}
      </div>
    </Modal>}
  </section>
}
