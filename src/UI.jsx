import React, { useEffect, useRef } from 'react'

const rutas = {
  adelante: 'M3 12h17m-6-6 6 6-6 6',
  atras: 'M21 12H4m6-6-6 6 6 6',
  arriba: 'M12 20V4m-6 6 6-6 6 6',
  diagonal: 'M5 19 19 5M6 5h13v13',
  cerrar: 'M5 5l14 14M19 5 5 19',
  menu: 'M2 6.5h20M2 12h20M2 17.5h20',
  marca: 'M5 21V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17l-7-5-7 5Z',
  zoom: 'M16.4 16.4 22 22M10 6.5v7M6.5 10h7M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  check: 'm4 12 5 5L20 6',
  mas: 'M4 12h16M12 4v16',
  correo: 'M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM2 6l10 7 10-7',
  copiar: 'M8 8h13v13H8zM15 5V2H2v13h3',
  editar: 'm4 15 12-12a2.1 2.1 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-7 2 2-7ZM14 5l5 5',
  instagram: 'M8 2h8q6 0 6 6v8q0 6-6 6H8q-6 0-6-6V8q0-6 6-6Zm8.5 10a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm1-5.5h.2',
  mano: 'M2 14h4v7H2zM6 20l6 1.6c1 .2 1.8 0 2.6-.5l6.9-4.9c1.4-1.1-.1-3.1-1.8-2.2l-5.2 2.7M6 15c2.6-2.7 5.3-1.5 6-1l2.5.8c1.6.7.7 3-1 2.7L10 17m3-6.2C11.3 9.5 7.7 7 7.7 4.5a2.9 2.9 0 0 1 5.3-1.4 2.9 2.9 0 0 1 5.3 1.4c0 2.5-3.6 5-5.3 6.3Z',
  envio: 'M1 4h13v13H9M4 17H1V4m13 4h4.5l4.5 5v4h-2.5m-4.5 0h-2m4-8.5V13h4M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm11.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  reparar: 'M4 6a9 9 0 0 1 16 2l1 2m0-5v5h-5M20 18a9 9 0 0 1-16-2l-1-2m0 5v-5h5m1-3 3-3 3 3-3 4-3-4Z',
  volver: 'M3 5v6h6M3 11a9 9 0 1 1 2 7'
}

export function Icon({ name, size = 21, filled = false }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={rutas[name]} />
  </svg>
}

export const imagen = id => (import.meta.env.DEV || location.pathname.includes('/admin/') ? '../media/' : './media/') + id + '.webp'
export const dos = n => String(n).padStart(2, '0')

export function Logo({ inicio }) {
  return <a className="logo" href="#inicio" onClick={inicio} aria-label="Godworker Rosaries, inicio">
    <img alt="" width="43" height="45" src={imagen('godworker')} />
    <span>Godworker<small>Rosaries</small></span>
  </a>
}

export function Modal({ titulo, cerrar, children, clase = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    d.showModal()
    return () => {
      d.close()
      document.body.style.overflow = anterior
    }
  }, [])
  return <dialog ref={ref} className={'modal ' + clase} aria-label={titulo} onCancel={cerrar}
    onClick={event => { if (event.target === event.currentTarget) cerrar() }}>
    <div className="modal-body">
      <button className="round close" aria-label="Cerrar" onClick={cerrar}><Icon name="cerrar" /></button>
      {children}
    </div>
  </dialog>
}

export function swipe(move) {
  let pos
  return {
    onTouchStart(e) {
      if (e.touches.length !== 1) { pos = null; return }
      const { clientX, clientY } = e.touches[0]
      pos = { x: clientX, y: clientY }
    },
    onTouchEnd(e) {
      if (!pos) return
      const { clientX, clientY } = e.changedTouches[0]
      const dx = pos.x - clientX
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(pos.y - clientY)) move(Math.sign(dx))
      pos = null
    }
  }
}
