import { cable, lienzo, quieto } from './cable.js'
import { Llamada, Sonido, CASOS, reloj } from './llamada.js'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const ico = n => `<svg class="i"><use href="img/iconos.svg#${n}"/></svg>`, espera = ms => new Promise(r => setTimeout(r, ms))
const chat = $('#chat'), micro = $('#micro'), R = { inicio: 0, permiso: 1, marca: 2, espera: 3, habla: 4, decide: 5, cierra: 6, fin: 7 }
let caso = 'cita', linea = null, sonido = true, toques = 0, vuelta = 0, fase = 'inicio', enSello = null

const EX = {
  inicio: c => `Usted es ${c.persona}. Toque el micrófono azul para mandar el audio.`,
  permiso: c => `La IA repite lo que entendió. Si ${c.persona} no la autoriza, no llama a nadie.`,
  marca: () => 'La IA oye el menú completo y marca la opción correcta.',
  espera: c => `En la vida real esto dura ${c.espera} minutos. Aquí va acelerado. ${c.persona} ya guardó el celular.`,
  habla: c => `Contestó ${c.asesor}. La IA dice de una vez que es una IA y de parte de quién llama.`,
  decide: c => `La IA no decide por ${c.persona}. Le escribió al celular y la llamada espera la respuesta.`,
  cierra: () => 'La IA pide el número y lo repite en voz alta para que quede bien anotado en la grabación.',
  fin: () => ''
}
function pon(f) {
  fase = f; const c = CASOS[caso]
  $$('#ruta li').forEach((l, i) => { l.className = i < R[f] ? 'ya' : i === R[f] ? 'on' : '' }); $('#explica').textContent = EX[f](c)
  const T = { inicio: ['La llamada empieza en el celular', 'Todavía no se ha llamado a nadie'], permiso: ['Falta un sí', `${c.persona} tiene que autorizar la llamada`], marca: [c.entidad, 'Entrando por el menú'], espera: [c.entidad, 'En espera'], habla: [c.entidad, `Contestó ${c.asesor}`], decide: [c.entidad, `${c.asesor} espera en la línea`], cierra: [c.entidad, 'Confirmando'], fin: [c.entidad, 'Llamada terminada'] }[f]
  $('#titulo').textContent = T[0]; $('#estado').textContent = T[1]
  $('#saltar').hidden = !['marca', 'espera', 'habla', 'cierra'].includes(f)
}
const baja = () => chat.scrollTo({ top: chat.scrollHeight, behavior: quieto ? 'auto' : 'smooth' })
function globo(html, clase = '') { const e = document.createElement('div'); e.className = 'globo ' + clase; e.innerHTML = html; chat.append(e); baja(); return e }
function sello(t) { const e = document.createElement('div'); e.className = 'sello num'; e.textContent = t; chat.append(e); baja(); return e }
async function teclea(ms = 900) { const v = vuelta, e = globo('<i></i><i></i><i></i>', 'tecleo'); await espera(ms); e.remove(); return v === vuelta }
function pregunta(ops, alElegir) {
  const d = document.createElement('div'); d.className = 'opciones'
  ops.forEach(([k, t], i) => { const b = document.createElement('button'); b.className = 'boton chico' + (i ? ' linea' : ''); b.textContent = t; b.onclick = () => { toques++; d.remove(); globo(t, 'mio'); alElegir(k) }; d.append(b) })
  chat.append(d); baja()
}
function subtitula(quien, texto, seg) {
  $('#habla').textContent = quien || ''
  const p = $('#texto'); p.innerHTML = ''; clearInterval(subtitula.id); if (!texto) return
  const ps = texto.split(' '), pesos = ps.map(x => x.length + 1.5 + (/[.,?:]$/.test(x) ? 5 : 0)), tot = pesos.reduce((a, b) => a + b); let ac = 0
  const m = ps.map((x, i) => { const s = document.createElement('span'); s.textContent = x + ' '; p.append(s); const e = [ac / tot * seg * .95, s]; ac += pesos[i]; return e }), t0 = performance.now()
  const f = () => { const t = (performance.now() - t0) / 1000; m.forEach(([a, s]) => s.classList.toggle('ya', t >= a)); if (t > seg) clearInterval(subtitula.id) }
  f(); subtitula.id = setInterval(f, 70)
}

function inicio() {
  vuelta++; linea?.corta(); linea = null; toques = 0; enSello = null; chat.innerHTML = ''; $('#fin').classList.remove('on'); $('#reloj').textContent = '00:00'; subtitula()
  const c = CASOS[caso]; pon('inicio')
  globo(`Hola, ${c.persona}. Mándeme un audio con lo que necesita y yo hago la fila.`)
  const o = caso === 'cita' ? 'internet' : 'cita', d = document.createElement('div'); d.className = 'opciones'; d.id = 'cambio'
  d.innerHTML = `<button class="boton chico linea">${o === 'internet' ? 'Cambiar a Julián: cancelar el internet' : 'Cambiar a María: pedir una cita'}</button>`
  d.firstChild.onclick = () => { caso = o; inicio() }; chat.append(d)
  micro.disabled = false; micro.classList.add('pide'); $('#redacta').textContent = 'Toque el micrófono'; $('#linea').textContent = 'en línea'
}
micro.onclick = async () => {
  const v = vuelta, c = CASOS[caso]; toques++; micro.disabled = true; micro.classList.remove('pide'); $('#cambio')?.remove(); $('#redacta').textContent = 'Audio enviado'; $('#explica').textContent = `${c.persona} lo dice con sus palabras. No hay formularios ni opciones para llenar.`
  Sonido.abre(); Sonido.volumen(sonido ? 1 : 0)
  const n = globo(`<div class="nota"><button aria-label="Audio" tabindex="-1">${ico('pausa')}</button><div class="ondas">${Array.from({ length: 26 }, (_, i) => `<i style="height:${22 + Math.abs(Math.sin(i * 1.9) * Math.cos(i * .43)) * 78 | 0}%"></i>`).join('')}</div><span class="num">0:0${Math.round(c.notaSeg)}</span></div>`, 'mio')
  subtitula(c.persona, c.dicho, c.notaSeg); const corta = await Sonido.suena(c.nota), t0 = performance.now(), bs = $$('.ondas i', n)
  while (v === vuelta) { const k = (performance.now() - t0) / 1000 / c.notaSeg; bs.forEach((b, i) => b.classList.toggle('ya', i / 26 <= k)); if (k >= 1) break; await espera(60) }
  if (v !== vuelta) return corta(); $('use', n).setAttribute('href', 'img/iconos.svg#play')
  n.insertAdjacentHTML('beforeend', `<small>${c.dicho}</small>`); baja(); subtitula(); pon('permiso')
  if (!await teclea(1200)) return
  globo(`${c.entendido} ¿Me autoriza a llamar en su nombre?`); permiso()
}
function permiso() {
  pregunta([['si', 'Sí, llame'], ['no', 'Todavía no']], async k => {
    if (k === 'si') return llama()
    if (!await teclea(700)) return
    globo('Listo, no llamo. Su audio se borra en 24 horas. Cuando quiera, me dice que sí y arranco.'); pregunta([['si', 'Sí, llame']], llama)
  })
}
async function llama() {
  const c = CASOS[caso]; if (!await teclea(700)) return
  globo('Ya estoy marcando. Guarde el celular, yo le escribo cuando contesten.'); $('#linea').textContent = 'en la línea por usted'
  const Q = { maquina: 'Grabación de ' + c.entidad, persona: `${c.asesor}, de ${c.entidad}`, ia: 'La IA', musica: 'Música de espera' }
  linea = new Llamada(caso, { sonido, avisa: {
    fase(f) { if (f !== fase) pon(f); if (f === 'espera' && !enSello) enSello = sello('En espera'); if (f === 'habla' && enSello) enSello.textContent = `Esperó ${c.espera} min` },
    reloj(s, l) { $('#reloj').textContent = reloj(s); if (enSello && l.paso?.musica) enSello.textContent = `En espera, ${Math.max(1, Math.floor(s / 60))} min` },
    linea({ quien, texto, seg }) { subtitula(Q[quien], texto, seg) },
    tecla(n) { const f = $('#flota'); $('.teclado', f).innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<span class="${x === n ? 'on' : ''}">${x}</span>`).join(''); f.classList.add('on'); subtitula('La IA', `Marca ${n}`, .4); setTimeout(() => f.classList.remove('on'), 1500) },
    pregunta(x) { enSello.textContent = `Esperó ${x.espera} min`; globo(x.pregunta); $('#habla').textContent = 'En pausa'; $('#texto').innerHTML = `<span class="ya">${x.asesor} está esperando. Responda en el celular.</span>`; pregunta(x.opciones, k => { globo('Listo, ya le digo.'); linea.decide(k) }) },
    fin(r) { termina(r, c) }
  } })
  linea.empieza()
}
function termina(r, c) {
  pon('fin'); subtitula(); $('#linea').textContent = 'en línea'; linea = null
  const f = document.createElement('div'); f.className = 'ficha vidrio'
  f.innerHTML = `<h3>${ico('si')}${r.titulo}</h3><dl><div><dt>${r.que}</dt><dd>${r.cuando}</dd></div><div><dt>${r.ics ? 'Dónde' : 'Con'}</dt><dd>${r.donde}</dd></div><div><dt>${r.ics ? 'Número de confirmación' : 'Número de radicado'}</dt><dd class="num">${r.codigo}</dd></div></dl><p class="suave" style="margin-top:.8rem">${r.nota}</p>${r.ics ? `<button class="boton chico" data-cal>${ico('cal')}Guardar en el calendario</button>` : ''}`
  chat.append(f); baja()
  $('[data-cal]', f)?.addEventListener('click', () => {
    const fin = r.ics.replace(/T(\d\d)/, (_, h) => 'T' + String(+h + 1).padStart(2, '0'))
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yo hago la fila//Demo//ES', 'BEGIN:VEVENT', 'UID:demo-550147@yohagolafila', `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${r.ics}`, `DTEND:${fin}`, `SUMMARY:Cita de ${r.que} (demostración)`, `LOCATION:${r.donde}`, `DESCRIPTION:Confirmación ${r.codigo}. ${r.nota}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'cita.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  })
  const v = vuelta, o = caso === 'cita' ? 'internet' : 'cita'
  setTimeout(() => {
    if (v !== vuelta) return
    const html = `<h2>${c.persona} siguió con su día.</h2><div class="duelo"><div><b class="num">${toques}</b><span>veces tocó usted la pantalla, con un audio de ${Math.round(c.notaSeg)} segundos</span></div><div><b class="num">${reloj(c.total)}</b><span>estuvo la IA en la línea, ${c.espera} minutos oyendo música</span></div></div><div class="acciones"><a class="boton" href="empresa.html">Ver la demo de la empresa</a><button class="boton linea" data-o>${o === 'internet' ? 'Probar el caso de Julián' : 'Probar el caso de María'}</button></div>`
    let d = $('#fin')
    if (innerWidth <= 900) { d = document.createElement('div'); d.className = 'cierre vidrio'; chat.append(d) } else d.classList.add('on')
    d.innerHTML = html; $('[data-o]', d).onclick = () => { caso = o; inicio() }; if (innerWidth <= 900) d.previousElementSibling.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, 1600)
}

/* cable de la llamada */
const L = lienzo($('#hilo')); let enr = 0, amp = 0
function pinta(n) {
  const t = quieto ? 5 : n / 1000, [w, h] = L.m(), y = h / 2, p = linea?.paso
  const e = fase === 'espera' ? 1 : 0, viva = linea && p?.quien && !p.musica && !e
  enr += (e - enr) * (quieto ? 1 : .07); amp += ((viva ? 12 : fase === 'decide' ? 3 : linea ? 5 : 2) + (e ? 0 : Sonido.nivel() * 46) - amp) * .14
  const r = enr * Math.min(76, h * .36)
  cable(L.c, { x0: -40, y0: y, x1: w + 40, y1: y, radio: r, vueltas: Math.max(6, Math.round(w / 34)), fase: -t * 2.6, grueso: 3 + enr * Math.min(8, h * .04), onda: r > .6 ? Sonido.nivel() * 9 * enr : amp * Math.min(1, h / 190), t })
  if (!quieto) requestAnimationFrame(pinta)
}
$('#son').onclick = e => { sonido = !sonido; linea ? linea.silencio(!sonido) : (Sonido.abre(), Sonido.volumen(sonido ? 1 : 0)); $('use', e.currentTarget).setAttribute('href', `img/iconos.svg#${sonido ? 'son' : 'mudo'}`); e.currentTarget.setAttribute('aria-label', sonido ? 'Quitar el sonido' : 'Poner el sonido') }
$('#otra').onclick = inicio; $('#saltar').onclick = () => linea?.salta()
if (location.hash === '#internet') caso = 'internet'
inicio(); quieto ? setInterval(() => pinta(0), 200) : requestAnimationFrame(pinta)
