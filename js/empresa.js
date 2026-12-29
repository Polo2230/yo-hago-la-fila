import { cable, lienzo, quieto } from './cable.js'
const $ = s => document.querySelector(s)
/* el día: 9 líneas, de 7:00 a 17:00, siempre los mismos trámites */
let sem = 20; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647 }
for (let i = 0; i < 9; i++) az()
const TIPOS = ['Salud', 'Salud', 'Salud', 'Banco', 'Servicios públicos', 'Internet y celular', 'Caja de compensación', 'Pensión'], INI = 420, FIN = 1020
const llamadas = []
for (let f = 0; f < 9; f++) { let x = INI + 6 + az() * 70; while (x < FIN - 62) { const e = Math.round(16 + az() * 40), h = Math.round(3 + az() * 5); llamadas.push({ f, x, e, h, tipo: TIPOS[az() * TIPOS.length | 0], bien: az() > .1 }); x += e + h + 34 + az() * 120 } }
llamadas.sort((a, b) => a.x - b.x).forEach((l, i) => l.n = i + 1)
const L = lienzo($('#lienzo')), DUR = 34; let t0 = null, ahora = INI, sobre = null, visto = false
const hora = m => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`
const geo = (w, h) => { const izq = 6, der = w - 6, arr = 34, p = (h - arr - 6) / 9; return { X: m => izq + (m - INI) / (FIN - INI) * (der - izq), Y: f => arr + p * (f + .5), p } }
function pinta(n) {
  if (visto && t0 === null) t0 = n
  if (t0 !== null) ahora = quieto ? FIN : Math.min(FIN, INI + (n - t0) / 1000 / DUR * (FIN - INI))
  const [w, h] = L.m(), g = geo(w, h), t = n / 1000, c = L.c, paso = w < 620 ? 120 : 60
  c.font = '500 14px Archivo, sans-serif'; c.textBaseline = 'top'
  for (let m = INI; m <= FIN; m += paso) { const x = g.X(m); c.fillStyle = '#ffffff12'; c.fillRect(x, 26, 1, h); c.fillStyle = '#a0a9bc'; c.textAlign = m === INI ? 'left' : m === FIN ? 'right' : 'center'; c.fillText(hora(m) + (m < 720 ? ' a. m.' : ' p. m.').slice(0, w < 900 ? 0 : 6), x, 2) }
  let esp = 0, hechos = 0, vivas = 0
  for (const l of llamadas) {
    if (l.x > ahora) break
    const fe = l.x + l.e, fh = fe + l.h, y = g.Y(l.f), a = g.X(l.x), b = g.X(Math.min(fe, ahora)), d = g.X(Math.min(fh, ahora)), r = Math.min(17, g.p * .3, 5 + w * .012)
    esp += Math.min(l.e, ahora - l.x); if (ahora >= fh) hechos++; else vivas++
    const al = sobre && sobre !== l ? .35 : 1
    cable(c, { x0: a, y0: y, x1: b, y1: y, radio: r, vueltas: Math.max(1, Math.round((b - a) / (r * .72))), fase: ahora < fe && !quieto ? -t * 6 : 0, grueso: Math.max(1.7, r * .17), alfa: al })
    if (d > b) cable(c, { x0: b, y0: y, x1: d, y1: y, radio: 0, grueso: 2.6, onda: ahora < fh ? 5 : 0, t, alfa: al })
    if (ahora >= fh) { c.globalAlpha = al; c.beginPath(); c.arc(d + 7, y, 3.6, 0, 7); if (l.bien) { c.fillStyle = '#6fe0b0'; c.fill() } else { c.strokeStyle = '#f2b45a'; c.lineWidth = 2; c.stroke() } c.globalAlpha = 1 }
  }
  if (ahora < FIN) { const x = g.X(ahora), gr = c.createLinearGradient(x - 90, 0, x, 0); gr.addColorStop(0, '#3d66ff00'); gr.addColorStop(1, '#3d66ff26'); c.fillStyle = gr; c.fillRect(x - 90, 26, 90, h); c.fillStyle = '#c4d1ff'; c.fillRect(x, 26, 1.5, h) }
  $('#c1').textContent = `${Math.floor(esp / 60)} h ${String(Math.floor(esp % 60)).padStart(2, '0')}`; $('#c2').textContent = hechos; $('#c3').textContent = vivas; $('#c4').textContent = hora(ahora)
  if (!quieto) requestAnimationFrame(pinta)
}
new IntersectionObserver(e => { if (e[0].isIntersecting) { visto = true; if (quieto) requestAnimationFrame(pinta) } }, { threshold: .25 }).observe($('#dia'))
$('#rep').onclick = () => { t0 = null; ahora = INI; if (quieto) requestAnimationFrame(pinta) }
const dia = $('#dia'), tip = $('#tip')
const busca = e => {
  const b = dia.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, g = geo(b.width, b.height)
  sobre = llamadas.find(l => l.x < ahora && Math.abs(g.Y(l.f) - y) < g.p / 2 && x >= g.X(l.x) - 6 && x <= g.X(l.x + l.e + l.h) + 12) || null
  tip.classList.toggle('on', !!sobre); if (!sobre) return
  const fin = ahora >= sobre.x + sobre.e + sobre.h
  tip.innerHTML = `<b>Trámite ${sobre.n}, ${sobre.tipo.toLowerCase()}</b><span>Esperó ${Math.floor(Math.min(sobre.e, ahora - sobre.x))} min${fin ? ` y habló ${sobre.h}. ${sobre.bien ? 'Resuelto.' : 'Quedó pendiente: vuelve a llamar mañana.'}` : '. Sigue en la línea.'} Quién es: privado.</span>`
  tip.style.left = Math.min(b.width - 262, Math.max(0, x - 128)) + 'px'; tip.style.top = (y < 150 ? y + 26 : y - 112) + 'px'
}
dia.addEventListener('pointermove', busca); dia.addEventListener('pointerdown', busca); dia.addEventListener('pointerleave', () => { sobre = null; tip.classList.remove('on') })
const l1 = lienzo($('#l1')), l2 = lienzo($('#l2')); l1.m(); l2.m()
cable(l1.c, { x0: 0, y0: 10, x1: 54, y1: 10, radio: 7, vueltas: 9, grueso: 1.8 }); cable(l2.c, { x0: 0, y0: 10, x1: 54, y1: 10, radio: 0, grueso: 2.6 })

/* la cuenta */
const $$n = x => '$' + Math.round(x).toLocaleString('es-CO'), num = x => x.toLocaleString('es-CO')
const F = { e: num, t: num, m: v => v + ' min', j: v => v + ' %', h: $$n }
function cuenta() {
  const v = {}; for (const k in F) { const i = $('#' + k); v[k] = +i.value; i.previousElementSibling.lastElementChild.textContent = F[k](v[k]); i.style.setProperty('--v', (v[k] - i.min) / (i.max - i.min) * 100 + '%') }
  const horas = v.e * v.t * v.m / 60 * v.j / 100, vale = horas * v.h, cuesta = v.e * 4000, s = vale - cuesta
  $('#s1').textContent = (s < 0 ? '−' : '') + $$n(Math.abs(s))
  $('#s2').textContent = s >= 0 ? 'es lo que queda a favor cada mes, después de pagar el servicio.' : 'al mes: con estos valores el servicio cuesta más de lo que devuelve.'
  $('#s3').textContent = num(Math.round(horas)) + ' h'; $('#s4').textContent = $$n(vale); $('#s5').textContent = $$n(cuesta)
}
$('#controles').addEventListener('input', cuenta); cuenta()
if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(pinta)); else requestAnimationFrame(pinta)
