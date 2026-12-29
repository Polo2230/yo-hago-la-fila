import { cable, lienzo, quieto } from './cable.js'
import { Llamada, Sonido, reloj } from './llamada.js'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const ico = n => `<svg class="i"><use href="img/iconos.svg#${n}"/></svg>`
const entre = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)))

/* escena 3D ligada al recorrido */
let escena = null
import('./escena.js').then(m => { try { escena = m.crear($('#escena')); recorre() } catch { $('#escena').remove() } })
const fijo = $('.fijo'), frases = $$('.frase'), final = $('#fin')
const tramos = [[.0, .2], [.24, .44], [.48, .66], [.72, 1.2], [.82, 1.2]]
function recorre() {
  const h = innerHeight, y = scrollY, f = fijo.offsetTop, L = fijo.offsetHeight - h, k = (y - f) / L
  const fi = final.getBoundingClientRect().top
  let p = entre(y, h * .15, f + h * .05)
  if (k > 0) p = 1 + entre(k, .68, .8)
  if (fi < h * 1.3) p = 3
  if (escena) { escena.activa(y < f + fijo.offsetHeight || fi < h * 1.2); escena.avance(p) }
  frases.forEach((e, i) => {
    const [a, b] = tramos[i], o = Math.min(entre(k, a - .05, a + .03), 1 - entre(k, b - .02, b + .05))
    e.style.opacity = i > 2 ? entre(k, a, a + .08) : o; e.style.transform = `translateY(${(1 - entre(k, a - .05, a + .05)) * 40 - entre(k, b - .02, b + .05) * (i < 3 ? 40 : 0)}px)`
  })
}
addEventListener('scroll', recorre, { passive: true }); addEventListener('resize', recorre); recorre()

/* reparto de los 41 minutos */
const rep = lienzo($('#reparto')), hilo = lienzo($('#hilo'))
function pintaReparto(t = 0) {
  const [w, h] = rep.m(), y = h / 2, a = w * .012, b = w * (.012 + 37 / 41.3), r = Math.min(24, h * .34)
  rep.c.fillStyle = '#fff'; rep.c.shadowColor = '#7c98ff'; rep.c.shadowBlur = 18; rep.c.beginPath(); rep.c.arc(5, y, 5, 0, 7); rep.c.fill(); rep.c.shadowBlur = 0
  cable(rep.c, { x0: a + 4, y0: y, x1: b, y1: y, radio: r, vueltas: Math.round((b - a) / (r * .78)), fase: -t * 1.6, grueso: w < 600 ? 2.4 : 4 })
  cable(rep.c, { x0: b, y0: y, x1: w - 6, y1: y, radio: 0, grueso: 2.6, onda: 7, t })
}
function pintaHilo(t = 0) {
  const [w, h] = hilo.m(), base = $('.pasos').getBoundingClientRect().top, x = w / 2, r = w * .3
  const L = $('.paso.larga').getBoundingClientRect(), a = L.top - base + 26, b = L.bottom - base - 26
  cable(hilo.c, { x0: x, y0: 8, x1: x, y1: a, radio: 0, grueso: 2.4 })
  cable(hilo.c, { x0: x, y0: a, x1: x, y1: b, radio: r, vueltas: Math.round((b - a) / (r * .85)), fase: -t * 1.6, grueso: w < 60 ? 2.6 : 4.4 })
  cable(hilo.c, { x0: x, y0: b, x1: x, y1: h - 8, radio: 0, grueso: 2.4 })
  hilo.c.fillStyle = '#c4d1ff'
  $$('.paso').forEach(p => { if (p.classList.contains('larga')) return; const y = p.getBoundingClientRect().top - base + p.offsetHeight / 2; hilo.c.beginPath(); hilo.c.arc(x, y, 7, 0, 7); hilo.c.fillStyle = '#08090c'; hilo.c.fill(); hilo.c.lineWidth = 2.4; hilo.c.strokeStyle = '#c4d1ff'; hilo.c.stroke() })
}

/* el cable se suelta cuando cuelgan y se vuelve a conectar en otro plan */
const plan = lienzo($('#plan')), planes = $$('.plan li'), punta = { x: -1, y: 0, u: 0, v: 0 }; let cual = 0, suelto = false, encima = -1, tp = 0
function pintaPlan(t = 0) {
  const [w, h] = plan.m(), o = $('#plan').getBoundingClientRect(), chico = w < 860, dt = quieto || !tp ? .05 : Math.min(.05, t - tp); tp = t
  const js = planes.map(l => { const a = $('h3', l).getBoundingClientRect(), b = l.getBoundingClientRect(); return [b.left - o.left + 11, a.top - o.top + 15] })
  if (encima < 0) { const m = innerHeight * .4; cual = js.reduce((q, [, y], i) => Math.abs(y + o.top - m) < Math.abs(js[q][1] + o.top - m) ? i : q, 0) }
  const i = encima < 0 ? cual : encima, [jx, jy] = js[i], bx = suelto ? (chico ? jx + 26 : jx * .62) : jx - (chico ? 0 : 9), by = suelto ? (chico ? Math.max(26, js[0][1] * .5) : h * .9) : jy - (chico ? 9 : 0)
  if (punta.x < 0 || quieto) Object.assign(punta, { x: bx, y: by, u: 0, v: 0 })
  for (let n = 0; n < 4; n++) { const d = dt / 4, K = suelto ? 60 : 110, F = suelto ? 5 : 13; punta.u += ((bx - punta.x) * K - punta.u * F) * d; punta.v += ((by - punta.y) * K - punta.v * F) * d; punta.x += punta.u * d; punta.y += punta.v * d }
  planes.forEach((l, k) => l.classList.toggle('on', !suelto && k === i))
  const x0 = chico ? js[0][0] : -30, y0 = chico ? -20 : h * .46, L = Math.hypot(punta.x - x0, punta.y - y0)
  cable(plan.c, { x0, y0, x1: punta.x, y1: punta.y, radio: chico ? 7 : 17, vueltas: chico ? Math.max(3, Math.round(js[i][1] / 11)) : 24, fase: -t * 1.4, grueso: chico ? 2 : 3.4 })
  js.forEach(([x, y], k) => { const a = !suelto && k === i && Math.hypot(punta.x - bx, punta.y - by) < 14; plan.c.beginPath(); plan.c.arc(x, y, 8, 0, 7); plan.c.fillStyle = a ? '#c4d1ff' : '#08090c'; plan.c.fill(); plan.c.lineWidth = 2; plan.c.strokeStyle = a ? '#c4d1ff' : '#5a6684'; plan.c.stroke() })
}
planes.forEach((l, i) => { l.onpointerenter = e => { if (e.pointerType === 'mouse') encima = i }; l.onpointerleave = () => { encima = -1 } })

/* vistas de las demos */
const v1 = lienzo($('#v1')), v2 = lienzo($('#v2'))
function pintaV1(t) {
  const [w, h] = v1.m(), k = t % 13, y = h * (w < 420 ? .48 : .62)
  const s = k < 2 ? k * 17 : k < 8 ? 34 + (k - 2) / 6 * 2236 : 2270 + (k - 8) / 5 * 210
  $('#v1r').textContent = reloj(s)
  $('#v1t').textContent = k < 2 ? 'Marcando a la EPS Modelo' : k < 8 ? 'Todos nuestros asesores están ocupados' : k < 11 ? 'Contestó Marcela' : 'Jueves 14, 10:20 a. m. Confirmada'
  const e = entre(k, 1.6, 2.6) * (1 - entre(k, 7.7, 8.3))
  cable(v1.c, { x0: -20, y0: y, x1: w + 20, y1: y, radio: e * Math.min(34, h * (w < 420 ? .075 : .1)), vueltas: Math.round(w / 24), fase: -t * 3, grueso: 3 + e * 2.6, onda: e > .02 ? 0 : 12, t })
}
function semilla(n) { let a = n; return () => (a = Math.imul(a ^ a >>> 15, a | 1), a ^= a + Math.imul(a ^ a >>> 7, a | 61), ((a ^ a >>> 14) >>> 0) / 4294967296) }
const filas = (() => { const r = semilla(41); return Array.from({ length: 9 }, () => { const f = []; let x = r() * .16; while (x < .95) { const e = .06 + r() * .15, h = .025 + r() * .03; f.push([x, e, h]); x += e + h + .03 + r() * .1 } return f }) })()
function pintaV2(t) {
  const [w, h] = v2.m(), ahora = .12 + (t % 14) / 14 * .95, pad = 28, W = w - pad * 2, p = (h - 60) / 9
  filas.forEach((f, j) => f.forEach(([x, e, c]) => {
    if (x > ahora) return
    const y = 34 + p * (j + .5), a = pad + x * W, b = pad + Math.min(x + e, ahora) * W, d = pad + Math.min(x + e + c, ahora) * W
    cable(v2.c, { x0: a, y0: y, x1: b, y1: y, radio: p * .27, vueltas: Math.max(1, Math.round((b - a) / 7)), fase: ahora < x + e ? -t * 4 : 0, grueso: 1.7 })
    if (d > b) cable(v2.c, { x0: b, y0: y, x1: d, y1: y, radio: 0, grueso: 2, onda: ahora < x + e + c ? 3 : 0, t })
    if (ahora >= x + e + c) { const q = x * 97 % 1, k = v2.c, u = d + 7; k.beginPath(); k.lineWidth = 1.8; k.lineCap = 'round'; if (q < .2) { k.moveTo(u - 3, y - 3); k.lineTo(u + 3, y + 3); k.moveTo(u + 3, y - 3); k.lineTo(u - 3, y + 3); k.strokeStyle = '#ff8a62'; k.stroke() } else { k.arc(u, y, 3, 0, 7); if (q < .4) { k.strokeStyle = '#f2b45a'; k.stroke() } else { k.fillStyle = '#6fe0b0'; k.fill() } } }
  }))
  v2.c.fillStyle = '#c4d1ff55'; v2.c.fillRect(pad + Math.min(1, ahora) * W, 18, 1, h - 36)
}

/* dibuja solo lo que se ve */
const dibujos = [['#reparto', pintaReparto], ['#hilo', pintaHilo], ['#plan', pintaPlan], ['#v1', pintaV1], ['#v2', pintaV2]], vistos = new Set()
const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target.id) : vistos.delete(e.target.id)); if (quieto) pinta(6000) })
dibujos.forEach(([s]) => io.observe($(s)))
function pinta(n) { for (const [s, f] of dibujos) if (vistos.has(s.slice(1))) f(n / 1000); if (vivoLinea) pintaVivo(n / 1000); if (!quieto) requestAnimationFrame(pinta) }

/* notas de voz y botones de oír */
let calla = null
export function arma(nota) {
  const o = $('.ondas', nota), r = semilla(nota.dataset.seg * 97 | 0 || 7)
  o.innerHTML = Array.from({ length: 30 }, (_, i) => `<i style="height:${(18 + r() * 62 * (.45 + .55 * Math.sin(i / 30 * 9.4) ** 2) + r() * 18).toFixed(0)}%"></i>`).join('')
}
const usa = (e, n) => $('use', e).setAttribute('href', 'img/iconos.svg#' + n)
async function oye(btn, son, seg, avanza) {
  const mismo = calla?.btn === btn; calla?.(); if (mismo) return
  Sonido.abre(); Sonido.volumen(1); usa(btn, 'pausa')
  const corta = await Sonido.suena(son), t0 = performance.now(), bs = avanza ? $$('.ondas i', avanza) : []
  const id = setInterval(() => { const k = (performance.now() - t0) / 1000 / seg; bs.forEach((b, i) => b.classList.toggle('ya', i / bs.length < k && k < 1)); if (k >= 1) calla?.() }, 60)
  calla = () => { clearInterval(id); corta(); usa(btn, 'play'); bs.forEach(b => b.classList.remove('ya')); calla = null; if (linea) Sonido.volumen(linea.sonido ? 1 : 0) }; calla.btn = btn
}
$$('[data-nota]').forEach(n => { arma(n); $('button', n).onclick = e => oye(e.currentTarget, n.dataset.nota, +n.dataset.seg, n) })
const corte = $('#corte'); let relojes = []
corte.onclick = () => {
  const para = calla?.btn === corte; relojes.forEach(clearTimeout); suelto = false; oye(corte, 'cuelgan', 6.8)
  if (!para) relojes = [setTimeout(() => { suelto = true; if (quieto) pinta(6000) }, 4150), setTimeout(() => { suelto = false; if (quieto) pinta(6000) }, 6900)]
}
$$('[data-son]').forEach(b => b.onclick = () => oye(b, b.dataset.son, +b.dataset.max || 10))

/* la llamada corre mientras la persona lee */
const vivo = $('#vivo'); let linea = null, vivoLinea = null, onda = 0, enr = 0
function pintaVivo(t) {
  const [w, h] = vivoLinea.m(), f = linea?.paso, e = f?.musica || f?.fase === 'espera' ? 1 : 0
  enr += (e - enr) * .08; onda += ((f?.quien && !e ? 6 : 1.5) - onda) * .1
  cable(vivoLinea.c, { x0: 2, y0: h / 2, x1: w - 2, y1: h / 2, radio: enr * 10, vueltas: 12, fase: -t * 4, grueso: 1.9, onda: enr > .05 ? 0 : onda, t })
}
function barra(titulo, detalle) {
  vivo.classList.remove('llama')
  vivo.innerHTML = `<div class="fila"><canvas></canvas><div class="que"><b>${titulo}</b><span class="num">${detalle}</span></div><button class="redondo" aria-label="Oír la llamada">${ico(linea?.sonido ? 'son' : 'mudo')}</button></div>`
  vivoLinea = lienzo($('canvas', vivo))
  $('button', vivo).onclick = e => { linea.silencio(linea.sonido); usa(e.currentTarget, linea.sonido ? 'son' : 'mudo') }
}
const lanzar = $('#lanzar')
lanzar.onclick = async () => {
  if (linea) return; lanzar.disabled = true; calla?.()
  $('span', lanzar).textContent = 'María está hablando'
  Sonido.abre(); Sonido.volumen(1); await Sonido.suena('maria_nota')
  $('#pista').textContent = '“Necesito una cita con dermatología. Puedo el jueves o el viernes, ojalá en la mañana.”'
  await new Promise(r => setTimeout(r, 8100))
  $('span', lanzar).textContent = 'La IA ya está llamando'; $('#pista').textContent = 'Siga bajando. Cuando contesten, le aviso aquí mismo.'
  const T = { marca: 'Marcando a la EPS', espera: 'En espera con la EPS', habla: 'Contestó Marcela', cierra: 'Confirmando la cita' }
  linea = new Llamada('cita', { espera: 34, sonido: false, avisa: {
    fase(f) { if (T[f] && f !== vivo.dataset.f) { vivo.dataset.f = f; barra(T[f], '00:00') } },
    reloj(s) { const e = $('.que span', vivo); if (e) e.textContent = `${reloj(s)} de llamada` },
    pregunta(c) {
      vivoLinea = null; vivo.classList.add('llama')
      vivo.innerHTML = `<div class="aviso"><p>${c.pregunta}</p><div class="opciones">${c.opciones.map(([k, t]) => `<button class="boton chico" data-k="${k}">${t}</button>`).join('')}</div></div>`
      $$('[data-k]', vivo).forEach(b => b.onclick = () => linea.decide(b.dataset.k))
    },
    fin(r) {
      vivoLinea = null; linea = null
      vivo.innerHTML = `<div class="aviso"><p><b>${r.titulo}: ${r.cuando}</b><br><span class="suave">La IA estuvo 41 minutos en la línea. Usted estuvo leyendo.</span></p><div class="opciones"><a class="boton chico" href="persona.html">Ver la llamada completa</a><button class="boton chico linea">Cerrar</button></div></div>`
      $('button', vivo).onclick = () => vivo.classList.remove('on'); vivo.classList.add('llama')
      lanzar.disabled = false; $('span', lanzar).textContent = 'Mandar el audio de María'
    }
  } })
  linea.empieza(); vivo.classList.add('on')
}
if (quieto) { pinta(6000) } else requestAnimationFrame(pinta)
