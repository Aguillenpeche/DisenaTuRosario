import Escapulario from './escapulario.jsx'
import React, { useEffect, useRef, useState } from 'react'
import { euros } from './importes.mjs'
import { correo, partes } from './catalogo.mjs'
import { Icon, Logo, Modal, dos, imagen, swipe } from './UI.jsx'

const fotos = [
  ['g1', 'Rosario de cuentas negras con San José y el Niño'],
  ['g4', 'Rosario de madera rojiza con la Virgen Milagrosa'],
  ['g3', 'Rosario de madera clara y cordón azul marino'],
  ['g2', 'Rosario de cuentas oscuras con la Virgen Milagrosa'],
  ['g5', 'Rosario de cuentas de madera clara y cordón negro'],
  ['g6', 'Rosario de cuentas verdes con la Virgen Milagrosa']
]

function Galeria() {
  const [indice, setIndice] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [foto, alt] = fotos[indice]
  const mover = paso => setIndice(i => (i + paso + fotos.length) % fotos.length)
  function teclas(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.stopPropagation()
      mover(e.key === 'ArrowRight' ? 1 : -1)
    }
  }
  const controles = <div className="slide-controls">
    <button className="round" onClick={() => mover(-1)} aria-label="Rosario anterior"><Icon name="atras"/></button>
    <div className="position" aria-live="polite" aria-atomic="true">
      <span>{dos(indice + 1)}</span>
      <span className="rail"><i style={{transform: 'translateX(' + indice * 100 + '%)'}} /></span>
      <span>{dos(fotos.length)}</span>
      <span className="sr">{alt}</span>
    </div>
    <button className="round" onClick={() => mover(1)} aria-label="Rosario siguiente"><Icon name="adelante"/></button>
  </div>
  const producto = <img className="object" src={imagen(foto)} alt={alt} key={foto} fetchPriority="high" />
  return <section className="showcase" aria-label="Rosarios del taller" aria-roledescription="carrusel" onKeyDown={teclas}>
    <div className="stage" {...swipe(mover)}>
      {producto}
      <button className="round expand" aria-label="Ampliar la fotografía" onClick={() => setZoom(true)}><Icon name="zoom" size={20}/></button>
    </div>
    {controles}
    {zoom && <Modal cerrar={() => setZoom(false)} titulo="Rosarios del taller" clase="lightbox">
      <div className="zoom-stage" {...swipe(mover)}>{producto}</div>
      {controles}
    </Modal>}
  </section>
}

const enlaces = [['inicio', 'Inicio'], ['piezas', 'Las piezas'], ['escapularios', 'Escapularios'], ['taller', 'El taller'], ['preguntas', 'Preguntas']]
export function Cabecera({ paso, cambiar, empezado, continuar }) {
  const [menu, setMenu] = useState(false)
  const [actual, setActual] = useState('inicio')
  const boton = useRef(null)
  const cabecera = useRef(null)
  useEffect(() => {
    if (!menu) return
    const cerrar = e => { if (!cabecera.current.contains(e.target)) setMenu(false) }
    const teclado = e => {
      if (e.key === 'Escape') { setMenu(false); boton.current.focus() }
    }
    document.addEventListener('pointerdown', cerrar)
    document.addEventListener('focusin', cerrar)
    document.addEventListener('keydown', teclado)
    return () => {
      document.removeEventListener('pointerdown', cerrar)
      document.removeEventListener('focusin', cerrar)
      document.removeEventListener('keydown', teclado)
    }
  }, [menu])
  useEffect(() => {
    if (paso) return
    const marcar = () => {
      const act = enlaces.filter(([id]) => document.getElementById(id)?.getBoundingClientRect().top <= 135)
      setActual(act.at(-1)?.[0] || 'inicio')
    }
    marcar()
    window.addEventListener('scroll', marcar, { passive: true })
    return () => window.removeEventListener('scroll', marcar)
  }, [paso])
  return <header ref={cabecera} className="header"><div className="wrap head-inner">
    <Logo inicio={e => {
      setMenu(false)
      if (paso) { e.preventDefault(); cambiar(0) }
    }}/>
    {paso ? <button className="exit" onClick={() => cambiar(0)}><Icon name="atras" size={18}/> Volver al inicio</button> : <>
      <nav id="nav" className={menu ? 'nav open' : 'nav'} aria-label="Principal">
        {enlaces.map(([id, label]) => <a href={'#' + id} key={id} onClick={() => setMenu(false)}
          aria-current={actual === id ? 'location' : undefined}>{label}</a>)}
        <a className="mobile-only" href="#contacto" onClick={() => setMenu(false)}>Contacto</a>
      </nav>
      <div className="head-actions">
        <button className="my-design" onClick={() => { setMenu(false); continuar() }} aria-label={empezado ? 'Continuar mi diseño' : 'Mi diseño'}>
          <Icon name="marca" size={18} filled={empezado}/><span>Mi diseño</span>
        </button>
        <button className="burger mobile-only" aria-label={menu ? 'Cerrar el menú' : 'Abrir el menú'} aria-expanded={menu} aria-controls="nav" ref={boton} onClick={() => setMenu(!menu)}>
          <Icon name={menu ? 'cerrar' : 'menu'} size={24}/>
        </button>
      </div>
    </>}
  </div></header>
}

const motivos = [
  ['mano', 'Hecho a mano', 'Una hora y media por rosario'],
  ['envio', 'Envíos a toda España', 'Desde nuestro taller'],
  ['reparar', 'Reparación gratuita', 'Si se rompe el paracord']
]
const muestras = [['cr2', 'cr0','cr3'], ['ce3','ce2','ce0'], ['cu0','cu1','cu4','cu2','cu3'], ['pa0','pa1','pa2','pa3']]
function PrecioExplicado({precios}) {
  if (!precios) return <>Escríbenos a <a href={'mailto:' + correo}>{correo}</a> para consultar la tarifa del taller.</>
  return <>El crucifijo Clásico y los centros San José con el Niño y Milagrosa I se fabrican para Godworker.
    El rosario cuesta <b>{euros(precios[0])}</b> si no eliges ninguna de estas piezas,
    {' '}<b>{euros(precios[1])}</b> con una y <b>{euros(precios[2])}</b> con dos.
    La madera y el color del paracord no cambian el precio.</>
}

const preguntas = precios => [
  ['¿Cuánto cuesta mi rosario?', <PrecioExplicado precios={precios}/>],
  ['¿Cómo hago el pedido?', 'Combina las cuatro piezas, completa los datos de envío y revisa la ficha. Al pulsar «Abrir mi correo» aparecerá un borrador. Envíalo y te responderemos para confirmar el pedido y el envío. El pago se acuerda con el taller.'],
  ['¿Puedo guardar mi diseño?', 'Tu selección se guarda en este navegador si tienes habilitado el almacenamiento local. Vuelve a «Mi diseño» para continuar donde lo dejaste. Puedes elegir si quieres recordar también los datos de envío.'],
  ['¿A dónde enviáis?', 'Enviamos a toda España. Si necesitas el rosario para una fecha concreta, indícalo en las notas de tu pedido para que podamos confirmártela.'],
  ['¿Qué hago si se rompe el cordón?', <>Reparamos el paracord gratis. Escríbenos a <a href={'mailto:' + correo}>{correo}</a> y te explicaremos cómo hacérnoslo llegar.</>]
]

function Piezas({cambiar}) {
  return <section id="piezas" className="wrap padded parts">
    <p className="eyebrow">Cuatro elecciones</p>
    <h2>Tu rosario, <em>pieza a pieza</em></h2>
    <div className="samples">
      {partes.map((parte, i) => <button key={parte.key} className={'sample ' + parte.key} onClick={() => cambiar(i + 1)} aria-label={'Elegir ' + parte.titulo.toLowerCase()}>
        <span className="sample-img stone">{muestras[i].map(id => <img loading="lazy" alt="" key={id} src={imagen(id)}/>)}</span>
        <span className="part-name"><small>0{i + 1}</small>{parte.titulo}<Icon name="diagonal" size={21}/></span>
      </button>)}
    </div>
  </section>
}

function Taller({empezar}) {
  const [i, elegir] = useState(0)
  const tomas = ['w1', 'w2', 'w3']
  return <section id="taller" className="workshop">
    <div className="wrap">
      <div className="work-photo" {...swipe(dir => elegir((i + dir + tomas.length) % tomas.length))}>
        <img key={i} src={imagen(tomas[i])} alt="Rosario terminado en el taller de Godworker" loading="lazy"/>
        <div className="thumbnails">
          {tomas.map((id, j) => <button key={id} aria-label={'Ver foto ' + (j + 1)} aria-pressed={i === j} onClick={() => elegir(j)}>
            <img src={imagen(id)} alt="" loading="lazy"/>
          </button>)}
        </div>
      </div>
      <div className="story"><p className="eyebrow">El taller Godworker</p>
        <h2>Cuenta a cuenta,<br/><em>nudo a nudo.</em></h2>
        <p>En el taller dedicamos una hora y media a cada rosario. Pasamos las cuentas de madera por el cordón, ajustamos los nudos y unimos el centro con el crucifijo.</p>
        <p>El Clásico, San José con el Niño y la Milagrosa I son las tres piezas que se fabrican especialmente para Godworker.</p>
        <button onClick={empezar} className="text-link">Diseñar mi rosario <Icon name="adelante"/></button>
      </div>
    </div>
  </section>
}

export default function Portada({cambiar, precios, escapulario, ...transporte}) {
  return <>
    <main>
      <section id="inicio" className="hero stone">
        <div className="light" aria-hidden="true"/>
        <div className="wrap hero-inner">
          <div className="intro">
            <p className="eyebrow">Rosarios artesanales</p>
            <h1>Diseña tu <br/><em>rosario</em></h1>
            <p className="lead">Elige el crucifijo, la medalla, la madera y el cordón. Nosotros lo anudamos a mano para ti.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => cambiar(1)}>Diseñar mi rosario <Icon name="adelante" size={23}/></button>
              {precios && <span className="from">Desde <strong>{euros(Math.min(...precios))}</strong></span>}
            </div>
          </div>
          <Galeria />
        </div>
      </section>
      <div className="benefits"><div className="wrap">
        {motivos.map(([icono,titulo,sub]) => <div key={icono}><Icon name={icono} size={33}/><div><b>{titulo}</b><span>{sub}</span></div></div>)}
      </div></div>
      <Piezas cambiar={cambiar}/>
      <Escapulario precio={escapulario} {...transporte}/>
      <Taller empezar={() => cambiar(1)}/>
      <section className="wrap padded faq" id="preguntas">
        <div><p className="eyebrow">Antes de encargarlo</p><h2>Preguntas<br/> <em>frecuentes</em></h2></div>
        <div>{preguntas(precios).map(([q, a]) => <details key={q}><summary>{q}<Icon name="mas" size={20}/></summary><p>{a}</p></details>)}</div>
      </section>
    </main>
    <footer id="contacto"><div className="wrap">
      <Logo/>
      <a href={'mailto:' + correo}><Icon name="correo" size={18}/>{correo}</a>
      <a href="https://www.instagram.com/rosariosgodworker/" target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={18}/>@rosariosgodworker</a>
      <a className="admin-link" href={import.meta.env.DEV ? '../admin/' : './admin/'}>Administración</a>
      <a className="round" href="#inicio" aria-label="Volver arriba"><Icon name="arriba"/></a>
    </div></footer>
  </>
}
