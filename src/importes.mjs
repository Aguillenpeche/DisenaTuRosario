// Todos los cálculos se hacen en céntimos. La coma se usa solo para presentar el importe.
export function centimos(entrada, admiteCero = false) {
  const partes = /^(\d{1,6})(?:[,.](\d{1,2}))?$/.exec(String(entrada).trim())
  if (!partes) return null
  const n = Number(partes[1]) * 100 + Number((partes[2] || '').padEnd(2, '0'))
  return n > 0 || admiteCero === true ? n : null
}
export function valido(n) {
  return Number.isInteger(n) && n > 0 && n < 100000000
}
export function importe(n) {
  return (n / 100).toFixed(n % 100 ? 2 : 0).replace('.', ',')
}
export function euros(n) {
  return n == null ? 'A consultar' : importe(n) + ' €'
}
export function validarTarifa(t) {
  if (!Number.isSafeInteger(t?.version) || t.version < 1 ||
      !Array.isArray(t.precios) || t.precios.length !== 3 ||
      !t.precios.every(valido) || !valido(t.escapulario)) throw new Error('Tarifa incompleta o incorrecta.')
  if (!Array.isArray(t.envios) || !t.envios.every(v => typeof v?.nombre === 'string' &&
    typeof v.id === 'string' && (v.precio === 0 || valido(v.precio)))) throw new Error('Tarifa de envío incorrecta.')
  return { version:t.version, precios:t.precios, escapulario:t.escapulario, envios:t.envios }
}
export function etiqueta(precios, otraEspecial) {
  if (!precios) return 'Godworker'
  const n = otraEspecial ? 1 : 0
  const diferencia = precios[n + 1] - precios[n]
  if (!diferencia) return 'Godworker'
  return 'Godworker ' + (diferencia > 0 ? '+' : '−') + euros(Math.abs(diferencia))
}

export function tarifaElegida(opciones, id) {
  return opciones?.find(op => op.id === id) ?? opciones?.[0]
}

export function porte(envio) {
  if (!envio) return 'Por confirmar'
  return envio.precio === 0 ? 'Gratis' : euros(envio.precio)
}

export function lineasPrecio(base, envio) {
  const coste = ['Subtotal: ' + euros(base), 'Envío' + (envio ? ' · ' + envio.nombre : '') + ': ' + porte(envio)]
  if (envio && base != null) coste.push('Total: ' + euros(base + envio.precio))
  return coste
}
