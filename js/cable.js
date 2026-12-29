// El cable en 2D: el mismo dibujo sirve para la llamada, el paso a paso y el tablero de la empresa.
export function cable(c, o) {
  const { x0, y0, x1, y1, radio = 12, vueltas = 20, fase = 0, grueso = 3, onda = 0, t = 0, claro = '#c4d1ff', medio = '#3d66ff', oscuro = '#26398c', alfa = 1 } = o
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 1) return
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux
  c.save(); c.globalAlpha *= alfa; c.lineCap = c.lineJoin = 'round'
  if (radio < .6) {
    c.beginPath()
    const n = Math.max(2, Math.min(260, L / 4 | 0))
    for (let i = 0; i <= n; i++) {
      const k = i / n, s = k * L, e = Math.sin(k * Math.PI)
      const h = onda * e * (Math.sin(s * .045 + t * 9) * .55 + Math.sin(s * .11 - t * 13) * .3 + Math.sin(s * .021 + t * 4) * .35)
      const x = x0 + ux * s + nx * h, y = y0 + uy * s + ny * h
      i ? c.lineTo(x, y) : c.moveTo(x, y)
    }
    if (grueso > 1.6) { c.strokeStyle = medio; c.globalAlpha *= .22; c.lineWidth = grueso * 4.5; c.stroke(); c.globalAlpha /= .22 }
    c.strokeStyle = claro; c.lineWidth = grueso; c.stroke(); c.restore(); return
  }
  const atras = new Path2D(), frente = new Path2D(), brillo = new Path2D(), pv = radio > 6 ? 26 : 14, n = Math.ceil(vueltas * pv)
  let antes = null, lado = null
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = k * vueltas * 6.28318 + fase, r = radio * Math.min(1, k * 14, (1 - k) * 14)
    const s = k * L - Math.sin(a) * r * .5, h = -Math.cos(a) * r + onda * Math.sin(k * 9 + t * 5)
    const x = x0 + ux * s + nx * h, y = y0 + uy * s + ny * h, f = Math.sin(a) > 0, p = f ? frente : atras
    if (f !== lado) { if (antes) p.moveTo(...antes); else p.moveTo(x, y); lado = f; if (f) brillo.moveTo(x, y) }
    p.lineTo(x, y); if (f && Math.cos(a) > -.35) brillo.lineTo(x, y); else if (f) brillo.moveTo(x, y)
    antes = [x, y]
  }
  c.strokeStyle = oscuro; c.lineWidth = grueso; c.stroke(atras)
  c.strokeStyle = '#05070d'; c.lineWidth = grueso * 1.7; c.stroke(frente)
  c.strokeStyle = medio; c.lineWidth = grueso; c.stroke(frente)
  c.strokeStyle = claro; c.lineWidth = Math.max(.6, grueso * .34); c.stroke(brillo)
  c.restore()
}

// El cable partido: dos puntas que se recogen y cuelgan. k va de 0 (entero) a 1 (roto).
export function roto(c, { x0, x1, y, k, t = 0, h = 60, radio = 12, grueso = 3 }) {
  const m = (x0 + x1) / 2, g = k * Math.min(120, (x1 - x0) * .16), l = Math.min(110, (x1 - x0) * .2) * k, cae = k * h * (1 + Math.sin(t * 5) * .06)
  for (const s of [-1, 1]) {
    const p = m + s * (g + l), q = m + s * g, y1 = y + cae * (s > 0 ? .72 : 1)
    cable(c, { x0: s < 0 ? x0 : x1, y0: y, x1: p, y1: y, radio: 0, grueso, alfa: 1 - k * .35 })
    if (l > 6) cable(c, { x0: p, y0: y, x1: q, y1, radio: radio * k, vueltas: 7, fase: s * t * 2, grueso: Math.max(1.6, grueso * .8) })
  }
}

export function lienzo(el) {
  const c = el.getContext('2d'), m = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight
    if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d) }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return [w, h]
  }
  return { c, m }
}
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
