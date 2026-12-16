import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { partes, precio, disenoGuardado, datosGuardados, validar, referencia, ficha, mailto } from '../src/catalogo.mjs'

import { centimos, lineasPrecio, tarifaElegida } from '../src/importes.mjs'
const iniciales = [5000,6000,7000]

test('Las 21 piezas tienen fotografía', () => {
  assert.deepEqual(partes.map(p => p.opciones.length), [6, 6, 5, 4])
  for (const { opciones, prefijo } of partes) {
    opciones.forEach((opcion, i) => assert.ok(existsSync('media/' + prefijo + i + '.webp'), opcion.nombre))
  }
})

test('Las 720 combinaciones respetan los precios del taller', () => {
  const precios = { 50:0, 60:0, 70:0 }
  for (let cruz=0; cruz<6; cruz++)
    for (let centro=0; centro<6; centro++)
      for (let cuentas=0; cuentas<5; cuentas++)
        for (let paracord=0; paracord<4; paracord++) {
          const p = precio({ cruz, centro, cuentas, paracord }, iniciales) / 100
          assert.equal(p, 50 + (cruz === 0 ? 10 : 0) + ([2,3].includes(centro) ? 10 : 0))
          precios[p]++
        }
  assert.deepEqual(precios, { 50:400, 60:280, 70:40 })
})

test('Admite un diseño de la versión anterior y descarta índices fuera de catálogo', () => {
  const normal = { cruz:0, centro:4, cuentas:2, paracord:0 }
  assert.deepEqual(disenoGuardado({ ...normal, v:3, ref:'' }), normal)
  assert.deepEqual(disenoGuardado({ cruz:-1, centro:30, cuentas:2 }), { cruz:null, centro:null, cuentas:2, paracord:null })
})

const d = datosGuardados({ nombre:'Prueba Ñ', email:'prueba@example.org', dir:'Calle del Sol 1', cp:'01001', loc:'Vitoria',prov:'Álava', nota:'A + B & C' })
test('Exige los datos esenciales, comprueba el CP y admite omitir teléfono y notas', () => {
  assert.deepEqual(validar({ ...d, nota:'' }), {})
  assert.deepEqual(Object.keys(validar({ ...d, email:'prueba@', cp:'42', loc:'  ' })), ['email','cp','loc'])
  assert.equal(Object.keys(validar(datosGuardados(null))).length, 6)
})

test('El correo respeta la selección, la referencia, las tildes y los símbolos', () => {
  const ref = referencia(new Date(2026, 0, 3, 5, 8))
  assert.equal(ref, 'GW-260103-0508')
  const texto = ficha({ cruz:0, centro:3, cuentas:4, paracord:2 }, d, ref, iniciales)
  const url = new URL(mailto(texto, ref, d.nombre))
  assert.equal(url.pathname, 'rosariosgodworker@gmail.com')
  assert.equal(url.searchParams.get('subject'), 'Pedido de rosario GW-260103-0508 · Prueba Ñ')
  assert.equal(url.searchParams.get('body'), texto)
  for (const valor of ['Clásico','Milagrosa I','Ébano','Azul marino','70 €', d.nota]) assert.ok(texto.includes(valor))
  assert.ok(!texto.includes('Teléfono'))
})

test('El taller puede ajustar en céntimos cada precio y el importe del envío', () => {
  assert.equal(centimos("4,50"), 450)
  assert.equal(centimos("0.001"), null)
  assert.equal(centimos("0"), null)
  assert.equal(centimos("0", true), 0)
  assert.equal(precio({ cruz:0, centro:3 }, [5100,6310,7590]), 7590)
  assert.deepEqual(lineasPrecio(1500), ['Subtotal: 15 €', 'Envío: Por confirmar'])
  assert.deepEqual(lineasPrecio(1500, { nombre:'Oficina', precio:0 }), ['Subtotal: 15 €', 'Envío · Oficina: Gratis', 'Total: 15 €'])
  assert.deepEqual(lineasPrecio(1500, { nombre:'Domicilio', precio:385 }), ['Subtotal: 15 €', 'Envío · Domicilio: 3,85 €', 'Total: 18,85 €'])
})

test('El pedido conserva el envío por identificador y relee su precio al actualizar las tarifas', () => {
  const general = { id:'base', nombre:'General', precio:490 }
  const urgente = { id:'rapido', nombre:'Urgente', precio:1800 }
  assert.equal(tarifaElegida([], 'rapido'), undefined)
  assert.equal(tarifaElegida(null, 'rapido'), undefined)
  assert.equal(tarifaElegida([general, urgente], ''), general)
  assert.equal(tarifaElegida([general, urgente], 'rapido'), urgente)
  assert.equal(tarifaElegida([urgente, general], 'rapido'), urgente)
  assert.equal(tarifaElegida([general], 'rapido'), general)
  const nueva = tarifaElegida([general, {...urgente,precio:1790}], 'rapido')
  assert.equal(nueva.precio, 1790)
  const fichaFinal = ficha({ cruz:1, centro:0, cuentas:0, paracord:0 }, d, 'GW-test', iniciales, nueva)
  assert.ok(fichaFinal.includes('Envío · Urgente: 17,90 €'))
  assert.ok(fichaFinal.includes('Total: 67,90 €'))
})
