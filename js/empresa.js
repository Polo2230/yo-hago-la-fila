import { cable, lienzo, quieto } from './cable.js'
const $ = s => document.querySelector(s)
/* el día: 9 líneas, de 7:00 a 17:00, siempre los mismos cobros */
let sem = 20; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647 }
for (let i = 0; i < 9; i++) az()
const INI = 420, FIN = 1020, PAPELES = ['la certificación bancaria', 'el soporte de los aportes', 'la incapacidad transcrita', 'la copia de la cédula'], FECHAS = ['15 de enero', '22 de enero', '29 de enero', '5 de febrero']
/* la EPS paga desde el tercer día; vale = días pagados por dos tercios del salario diario */
const llamadas = []
for (let f = 0; f < 9; f++) {
  let x = INI + 6 + az() * 70
  while (x < FIN - 62) {
    const e = Math.round(16 + az() * 40), q = az(), fin = q > .36 ? 'pago' : q > .12 ? 'papel' : 'cuelga', h = fin === 'cuelga' ? 2 : Math.round(3 + az() * 5), dias = 4 + (az() ** 2.4 * 27 | 0)
    llamadas.push({ f, x, e, h, fin, dias, vale: Math.round((dias - 2) * (62 + az() * 50)) * 1000, papel: PAPELES[az() * 4 | 0], fecha: FECHAS[az() * 4 | 0] }); x += e + h + 34 + az() * 120
  }
}
llamadas.sort((a, b) => a.x - b.x).forEach((l, i) => l.n = i + 1)
const $$n = x => '$' + Math.round(x).toLocaleString('es-CO').replace(/\u00a0/g, ''), num = x => x.toLocaleString('es-CO')
const L = lienzo($('#lienzo')), DUR = 34; let t0 = null, ahora = INI, sobre = null, visto = false
const hora = m => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`
const geo = (w, h) => { const izq = 6, der = w - 6, arr = 34, p = (h - arr - 6) / 9; return { X: m => izq + (m - INI) / (FIN - INI) * (der - izq), Y: f => arr + p * (f + .5), p } }
function pinta(n) {
  if (visto && t0 === null) t0 = n
  if (t0 !== null) ahora = quieto ? FIN : Math.min(FIN, INI + (n - t0) / 1000 / DUR * (FIN - INI))
  const [w, h] = L.m(), g = geo(w, h), t = n / 1000, c = L.c, paso = w < 620 ? 120 : 60
  c.font = '500 14px Archivo, sans-serif'; c.textBaseline = 'top'
  for (let m = INI; m <= FIN; m += paso) { const x = g.X(m); c.fillStyle = '#ffffff12'; c.fillRect(x, 26, 1, h); c.fillStyle = '#a0a9bc'; c.textAlign = m === INI ? 'left' : m === FIN ? 'right' : 'center'; c.fillText(hora(m) + (m < 720 ? ' a. m.' : ' p. m.').slice(0, w < 900 ? 0 : 6), x, 2) }
  let esp = 0, hechos = 0, plata = 0
  for (const l of llamadas) {
    if (l.x > ahora) break
    const fe = l.x + l.e, fh = fe + l.h, y = g.Y(l.f), a = g.X(l.x), b = g.X(Math.min(fe, ahora)), d = g.X(Math.min(fh, ahora)), r = Math.min(17, g.p * .3, 5 + w * .012)
    esp += Math.min(l.e, ahora - l.x); if (ahora >= fh) { hechos++; if (l.fin === 'pago') plata += l.vale }
    const al = sobre && sobre !== l ? .35 : 1
    cable(c, { x0: a, y0: y, x1: b, y1: y, radio: r, vueltas: Math.max(1, Math.round((b - a) / (r * .72))), fase: ahora < fe && !quieto ? -t * 6 : 0, grueso: Math.max(1.7, r * .17), alfa: al })
    if (d > b) cable(c, { x0: b, y0: y, x1: d, y1: y, radio: 0, grueso: 2.6, onda: ahora < fh ? 5 : 0, t, alfa: al })
    if (ahora >= fh) { c.globalAlpha = al; c.beginPath(); c.lineCap = 'round'
      if (l.fin === 'cuelga') { const cola = w > 620; if (cola) cable(c, { x0: d, y0: y, x1: d + r * .8, y1: y + r * 1.25, radio: r * .3, vueltas: 4, grueso: 1.5 }); const u = cola ? d + r * 1.1 + 5 : d + 7; c.moveTo(u - 4, y - 4); c.lineTo(u + 4, y + 4); c.moveTo(u + 4, y - 4); c.lineTo(u - 4, y + 4); c.strokeStyle = '#ff8a62'; c.lineWidth = 2.2; c.stroke() }
      else { c.arc(d + 7, y, 3.6, 0, 7); if (l.fin === 'pago') { c.fillStyle = '#6fe0b0'; c.fill() } else { c.strokeStyle = '#f2b45a'; c.lineWidth = 2; c.stroke() } }
      c.globalAlpha = 1
    }
  }
  if (ahora < FIN) { const x = g.X(ahora), gr = c.createLinearGradient(x - 90, 0, x, 0); gr.addColorStop(0, '#3d66ff00'); gr.addColorStop(1, '#3d66ff26'); c.fillStyle = gr; c.fillRect(x - 90, 26, 90, h); c.fillStyle = '#c4d1ff'; c.fillRect(x, 26, 1.5, h) }
  $('#c1').textContent = $$n(plata); $('#c3').textContent = `${Math.floor(esp / 60)} h ${String(Math.floor(esp % 60)).padStart(2, '0')}`; $('#c2').textContent = hechos; $('#c4').textContent = hora(ahora)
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
  const R = { pago: `Paga el ${sobre.fecha}.`, papel: `Falta ${sobre.papel}.`, cuelga: 'Colgaron. Mañana la IA vuelve a llamar y le timbra a Julián.' }
  tip.innerHTML = `<b class="num">Cobro ${sobre.n}: ${sobre.dias} días, ${$$n(sobre.vale)}</b><span>Esperó ${Math.floor(Math.min(sobre.e, ahora - sobre.x))} min${fin ? `. ${R[sobre.fin]}` : ahora < sobre.x + sobre.e ? '. Sigue en la línea.' : '. Ya contestaron.'}</span>`
  tip.style.left = Math.min(b.width - 262, Math.max(0, x - 128)) + 'px'; tip.style.top = (y < 150 ? y + 26 : y - 112) + 'px'
}
dia.addEventListener('pointermove', busca); dia.addEventListener('pointerdown', busca); dia.addEventListener('pointerleave', () => { sobre = null; tip.classList.remove('on') })
const l1 = lienzo($('#l1')), l2 = lienzo($('#l2')); l1.m(); l2.m()
cable(l1.c, { x0: 0, y0: 10, x1: 54, y1: 10, radio: 7, vueltas: 9, grueso: 1.8 }); cable(l2.c, { x0: 0, y0: 10, x1: 54, y1: 10, radio: 0, grueso: 2.6 })

/* el mensaje de las cinco sale de las mismas llamadas del tablero */
const de = f => llamadas.filter(l => l.fin === f), suma = a => a.reduce((x, l) => x + l.vale, 0), pagos = de('pago'), papeles = de('papel'), cortes = de('cuelga')
const pide = PAPELES.map(p => [p, papeles.filter(l => l.papel === p).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])
$('#recado').innerHTML = `<div class="globo">Buenas tardes, Julián. Hoy hice ${llamadas.length} llamadas.</div>
<div class="globo"><b class="num">${$$n(suma(pagos))} con fecha de pago</b>Son ${pagos.length} incapacidades. El día que toca le pregunto si entró cada una.</div>
<div class="globo"><b class="num">${papeles.length} necesitan un papel</b>${pide.map(([p, n]) => `${p[0].toUpperCase() + p.slice(1)}: ${n}`).join('<br>')}</div>
<div class="globo"><b class="num">En ${cortes.length} colgaron</b>Mañana vuelvo a llamar desde las 8. Cuando contesten, le timbro.</div>`

/* la cuenta */
const F = { n: num, v: $$n, p: v => v + ' %', t: v => num(v) + ' h' }
function cuenta() {
  const v = {}; for (const k in F) { const i = $('#' + k); v[k] = +i.value; i.previousElementSibling.lastElementChild.textContent = F[k](v[k]); i.style.setProperty('--v', (v[k] - i.min) / (i.max - i.min) * 100 + '%') }
  const debe = v.n * v.v, paga = debe * v.p / 100
  const s1 = $('#s1'); s1.textContent = $$n(paga * .9); s1.style.fontSize = `min(clamp(3rem, 7vw, 6rem), ${(58 / s1.textContent.length).toFixed(2)}rem, ${(165 / s1.textContent.length).toFixed(1)}vw)`; $('#s2').textContent = $$n(debe); $('#s3').textContent = $$n(paga); $('#s4').textContent = $$n(paga * .1); $('#s5').textContent = num(v.n * v.t) + ' h'
}
$('#controles').addEventListener('input', cuenta); cuenta()
if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(pinta)); else requestAnimationFrame(pinta)
