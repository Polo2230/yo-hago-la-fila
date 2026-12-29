import { cable, roto, lienzo, quieto } from './cable.js'
import { Llamada, Sonido, CASOS, reloj } from './llamada.js'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const ico = n => `<svg class="i"><use href="img/iconos.svg#${n}"/></svg>`, espera = ms => new Promise(r => setTimeout(r, ms))
const chat = $('#chat'), micro = $('#micro'), entra = $('#entra')
let caso = 'cita', linea = null, sonido = true, toques = 0, vuelta = 0, fase = 'inicio', enSello = null, esperado = 0

/* lo que se cuenta en cada momento; cada caso cambia solo lo suyo */
const base = {
  ruta: ['Audio', 'Permiso', 'Marca', 'Espera', 'Habla', 'Pregunta', 'Resultado'], de: { inicio: 0, permiso: 1, marca: 2, espera: 3, habla: 4, titular: 4, decide: 5, cierra: 6, fin: 7 },
  ex: {
    inicio: c => `Usted es ${c.persona}. Toque el micrófono azul para mandar el audio.`,
    permiso: c => `La IA repite lo que entendió. Si ${c.persona} no la autoriza, no llama a nadie.`,
    marca: () => 'La IA oye el menú completo y marca la opción correcta.',
    espera: c => `En la vida real esto dura ${c.espera} minutos. Aquí va acelerado. ${c.persona} ya guardó el celular.`,
    habla: c => `Contestó ${c.asesor}. La IA dice de una vez que es una IA y de parte de quién llama.`,
    decide: c => `La IA no decide por ${c.persona}. Le escribió al celular y la llamada espera la respuesta.`,
    cierra: () => 'La IA pide el número y lo repite en voz alta para que quede bien anotado en la grabación.', fin: () => ''
  },
  tit: {
    inicio: () => ['La llamada empieza en el celular', 'Todavía no se ha llamado a nadie'], permiso: c => ['Falta un sí', `${c.persona} tiene que autorizar la llamada`], marca: c => [c.entidad, 'Entrando por el menú'], espera: c => [c.entidad, 'En espera'],
    habla: c => [c.entidad, `Contestó ${c.asesor}`], decide: c => [c.entidad, `${c.asesor} espera en la línea`], cierra: c => [c.entidad, 'Confirmando'], fin: c => [c.entidad, 'Llamada terminada']
  }
}
const TXT = {
  cita: {},
  cuelgan: {
    ruta: ['Primera llamada', 'Espera', 'Le cuelgan', 'Vuelve a llamar', 'Le timbra', 'Usted habla', 'Resultado'], de: { inicio: 0, marca: 0, espera: 1, habla: 2, corta: 2, vuelve: 2, marca2: 3, espera2: 3, habla2: 3, timbra: 4, sinusted: 4, aplaza: 4, usted: 5, escoge: 5, fin: 7 },
    ex: {
      inicio: () => 'María ya mandó el audio y dio el permiso. Pero esta vez, al otro lado no quieren hablar con una IA.',
      marca: () => 'La IA ya conoce el menú de esta EPS y marca de una vez.', espera: () => 'En la vida real esto duró 22 minutos. Aquí va acelerado.',
      habla: () => 'La IA se presenta: dice qué es y de parte de quién llama.', corta: () => 'Pasa. La IA no discute y tampoco se hace pasar por María.',
      vuelve: () => 'La IA no repite lo que no sirvió. Le propone a María que hable ella, sin volver a hacer la fila.',
      marca2: () => 'Segunda llamada, con otro plan.', espera2: () => 'Otros 29 minutos de música. María sigue en lo suyo.', habla2: () => 'Esta vez el saludo es corto y la IA pasa la llamada de una vez.',
      timbra: () => 'Marcela ya está en la línea. Conteste el celular.', sinusted: () => 'Si María no alcanza a contestar, la IA da las gracias y cuelga sin dejar a nadie esperando.', aplaza: () => 'Nadie pierde el turno por no contestar. María escoge otra hora y la IA vuelve a hacer la fila.',
      usted: () => 'Habla María. La IA se queda oyendo para anotar la fecha y el número.', escoge: () => 'Usted es María. Escoja en el celular qué le responde a Marcela.'
    },
    tit: {
      inicio: () => ['¿Y si le cuelgan?', 'Todavía no se ha llamado a nadie'], marca: c => [c.entidad, 'Primera llamada'], corta: c => [c.entidad, 'Marcela no quiere hablar con una IA'], vuelve: () => ['Llamada cortada', 'La IA cambia de plan'],
      marca2: c => [c.entidad, 'Segunda llamada'], espera2: c => [c.entidad, 'En espera otra vez'], habla2: c => [c.entidad, 'Contestó Marcela'], timbra: c => [c.entidad, 'Marcela espera a María'], sinusted: c => [c.entidad, 'María no contestó'], aplaza: () => ['Queda para otra hora', 'La IA vuelve a hacer la fila'],
      usted: c => [c.entidad, 'María habla con Marcela'], escoge: c => [c.entidad, 'Le toca responder a usted'], fin: c => [c.entidad, 'Llamada terminada']
    }
  },
  incapacidad: {
    ex: {
      inicio: () => 'Usted es Julián, de nómina en Muebles Modelo. Toque el micrófono azul para mandar el audio.',
      titular: () => 'Aquí no hace falta el trabajador: el trámite de cobro le toca a la empresa, y la que llama es la empresa.',
      cierra: () => 'La IA pide la fecha y la repite en voz alta para que quede en la grabación.'
    },
    tit: { titular: c => [c.entidad, 'Paola pide al titular'] }
  }
}
const di = (k, f) => (TXT[caso][k]?.[f] || base[k][f])(CASOS[caso])
function pon(f) {
  fase = f; const T = TXT[caso], de = (T.de || base.de)[f], [a, b] = di('tit', f)
  $$('#ruta li').forEach((l, i) => { l.className = i < de ? 'ya' : i === de ? 'on' : '' }); $('#explica').textContent = di('ex', f)
  $('#titulo').textContent = a; $('#estado').textContent = b
  $('#saltar').hidden = ['inicio', 'permiso', 'decide', 'vuelve', 'aplaza', 'timbra', 'escoge', 'fin'].includes(f)
}
const baja = () => chat.scrollTo({ top: chat.scrollHeight, behavior: quieto ? 'auto' : 'smooth' })
function globo(html, clase = '') { const e = document.createElement('div'); e.className = 'globo ' + clase; e.innerHTML = html; chat.append(e); baja(); return e }
function sello(t) { const e = document.createElement('div'); e.className = 'sello num'; e.textContent = t; chat.append(e); baja(); return e }
async function teclea(ms = 900) { const v = vuelta, e = globo('<i></i><i></i><i></i>', 'tecleo'); await espera(ms); e.remove(); return v === vuelta }
function pregunta(ops, alElegir, muda) {
  const d = document.createElement('div'); d.className = 'opciones'
  ops.forEach(([k, t], i) => { const b = document.createElement('button'); b.className = 'boton chico' + (i ? ' linea' : ''); b.textContent = t; b.onclick = () => { toques++; d.remove(); if (!muda) globo(t, 'mio'); alElegir(k) }; d.append(b) })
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

const notaHTML = (c, ya) => `<div class="nota"><button aria-label="Audio" tabindex="-1">${ico(ya ? 'play' : 'pausa')}</button><div class="ondas">${Array.from({ length: 26 }, (_, i) => `<i class="${ya ? 'ya' : ''}" style="height:${22 + Math.abs(Math.sin(i * 1.9) * Math.cos(i * .43)) * 78 | 0}%"></i>`).join('')}</div><span class="num">0:0${Math.round(c.notaSeg)}</span></div>`
const SIGUE = { cita: 'cuelgan', cuelgan: 'incapacidad', incapacidad: 'cita' }
function ve(x) { caso = x; history.replaceState(null, '', '#' + x); inicio() }
function inicio() {
  vuelta++; linea?.corta(); linea = null; toques = 0; enSello = null; chat.innerHTML = ''; entra.hidden = true; porAnotar.forEach(x => clearTimeout(x.id)); porAnotar = []; $('#anota').innerHTML = ''; $('#fin').classList.remove('on'); $('#reloj').textContent = '00:00'; subtitula()
  const c = CASOS[caso]; $('#ruta').innerHTML = (TXT[caso].ruta || base.ruta).map(x => `<li>${x}</li>`).join(''); pon('inicio')
  $$('#casos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === caso))
  $('#linea').textContent = 'en línea'
  if (caso === 'cuelgan') {
    micro.disabled = true; micro.classList.remove('pide'); $('#redacta').textContent = 'Audio enviado'
    globo(`${notaHTML(c, 1)}<small>${c.dicho}</small>`, 'mio'); globo(`${c.entendido} ¿Me autoriza a llamar en su nombre?`); globo('Sí, llame', 'mio')
    pregunta([['va', 'Que empiece la llamada']], llama, 1)
  } else {
    globo(`Hola, ${c.persona}. Mándeme un audio con lo que necesita y yo hago la fila.`)
    micro.disabled = false; micro.classList.add('pide'); $('#redacta').textContent = 'Toque el micrófono'
  }
}
micro.onclick = async () => {
  const v = vuelta, c = CASOS[caso]; toques++; micro.disabled = true; micro.classList.remove('pide'); $('#redacta').textContent = 'Audio enviado'; $('#explica').textContent = `${c.persona} lo dice con sus palabras. No hay formularios ni opciones para llenar.`
  Sonido.abre(); Sonido.volumen(sonido ? 1 : 0)
  const n = globo(notaHTML(c), 'mio')
  subtitula(c.persona, c.dicho, c.notaSeg); const corta = await Sonido.suena(c.nota), t0 = performance.now(), bs = $$('.ondas i', n)
  while (v === vuelta) { const k = (performance.now() - t0) / 1000 / c.notaSeg; bs.forEach((b, i) => b.classList.toggle('ya', i / 26 <= k)); if (k >= 1) break; await espera(60) }
  if (v !== vuelta) return corta(); $('use', n).setAttribute('href', 'img/iconos.svg#play')
  n.insertAdjacentHTML('beforeend', `<small>${c.dicho}</small>`); baja(); subtitula(); pon('permiso')
  if (!await teclea(1200)) return
  globo(`${c.entendido} ${c.permiso || '¿Me autoriza a llamar en su nombre?'}`); permiso()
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
  const Q = { maquina: 'Grabación de ' + c.entidad, persona: `${c.asesor}, de ${c.entidad}`, ia: 'La IA', musica: 'Música de espera', usted: 'María', linea: 'La línea' }
  linea = new Llamada(caso, { sonido, avisa: {
    fase(f, l) {
      if (f !== fase) pon(f)
      if (/^espera/.test(f) && !enSello) enSello = sello('En espera')
      if (/^habla/.test(f) && enSello) enSello.textContent = `Esperó ${esperado} min`
      if (l.paso.cuelga && enSello) { enSello.textContent = `Esperó ${esperado} min y le colgaron`; enSello.classList.add('mal') }
      if (f === 'vuelve' || f === 'aplaza') enSello = null
      $('#linea').textContent = ['vuelve', 'aplaza'].includes(f) ? 'en línea' : 'en la línea por usted'
      if (f === 'usted') enLlamada()
      else if (f !== 'escoge' && f !== 'timbra') entra.hidden = true
    },
    reloj(s, l) {
      $('#reloj').textContent = reloj(s)
      if (l.paso?.musica) { const [a, b] = l.paso.r; esperado = Math.round((b - a) / 60); if (enSello) enSello.textContent = `En espera, ${Math.max(1, Math.floor(s / 60))} min` }
      if (!entra.hidden && fase !== 'timbra') $('#en3').textContent = reloj(s - 1792)
    },
    linea({ quien, texto, seg }, l) { subtitula(Q[quien], texto, seg); anota(l.paso) },
    tecla(n) { const f = $('#flota'); $('.teclado', f).innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<span class="${x === n ? 'on' : ''}">${x}</span>`).join(''); f.classList.add('on'); subtitula('La IA', `Marca ${n}`, .4); setTimeout(() => f.classList.remove('on'), 1500) },
    pregunta(x) {
      const calla = (a, b) => { $('#habla').textContent = a; $('#texto').innerHTML = `<span class="ya">${b}</span>` }
      if (x.timbra) { calla('Le está timbrando', 'Marcela está esperando. Conteste en el celular.'); return enLlamada('timbra', x.opciones) }
      if (x.viva) { calla('Marcela espera', '¿El jueves o el viernes? Responda en el celular.'); return enLlamada('escoge', x.opciones) }
      globo(x.pregunta); calla('En pausa', x.pausa || `${x.asesor} está esperando. Responda en el celular.`)
      pregunta(x.opciones, async k => {
        const v = vuelta; globo(x.respuestas?.[k] || 'Listo, ya le digo.')
        if (x.pausa) { await espera(1500); if (v !== vuelta) return; if (k === 'manana') sello('Al otro día, 8:00 a. m.') }
        linea.decide(k)
      })
    },
    fin(r, l) { termina(r, c, l) }
  } })
  linea.empieza()
}
/* lo que la IA va anotando mientras María habla; si se adelanta la llamada, se anota de una vez */
let porAnotar = []
function anota(p) {
  const pon = ([, t, k]) => { const l = document.createElement('li'); l.textContent = t; if (k) l.dataset.k = k; $('#anota').append(l) }
  porAnotar.forEach(x => { clearTimeout(x.id); if (!x.ya) pon(x.n) })
  porAnotar = (p?.anota || []).map(n => { const x = { n }; x.id = setTimeout(() => { x.ya = 1; pon(n) }, n[0] * p.seg * 1000); return x })
}
/* la pantalla del celular cuando la llamada entra a manos de María */
function enLlamada(modo = 'habla', ops = []) {
  entra.hidden = false; entra.dataset.modo = modo; $('#en1').textContent = modo === 'timbra' ? 'Yo hago la fila' : 'Marcela, EPS Modelo'
  $('#en2').textContent = { timbra: 'Marcela, de la EPS Modelo, ya contestó', habla: 'La IA está anotando', escoge: '¿Qué le responde?' }[modo]; if (modo === 'timbra') $('#en3').textContent = ''
  const d = $('#en4'); d.innerHTML = ''
  ops.forEach(([k, t], i) => {
    const b = document.createElement('button')
    if (modo === 'timbra') { b.className = 'tel ' + (i ? 'no' : 'si'); b.innerHTML = `<i>${ico('tel')}</i>${t}` } else { b.className = 'boton' + (i ? ' linea' : ''); b.textContent = t }
    b.onclick = () => { toques++; d.innerHTML = ''; $$('#anota li[data-k]').forEach(l => l.dataset.k !== k && l.remove()); if (k === 'no') { entra.hidden = true; globo('Ahora no puedo contestar', 'mio') } linea.decide(k) }; d.append(b)
  })
  $('button', d)?.focus({ preventScroll: true })
}
const CIERRE = {
  cita: (l, c) => ({ h: 'María siguió con su día.', a: [toques, `veces tocó usted la pantalla, con un audio de ${Math.round(c.notaSeg)} segundos`], b: [reloj(l.total), `estuvo la IA en la línea, ${c.espera} minutos oyendo música`] }),
  cuelgan: l => ({ h: 'Le colgaron, y María tiene su cita.', a: ['01:22', 'habló María, cuando ya habían contestado'], b: [reloj(l.total), `estuvo la IA en la línea, en ${l.llamadas} llamadas`] }),
  incapacidad: (l, c) => ({ h: l.eleccion === 'manda' ? '$800.000 que ya tienen fecha.' : 'Julián ya sabe qué falta y hasta cuándo.', a: [toques, `veces tocó Julián la pantalla, con un audio de ${Math.round(c.notaSeg)} segundos`], b: [reloj(l.total), `estuvo la IA en la línea, ${c.espera} minutos oyendo música`] })
}
function termina(r, c, l) {
  pon('fin'); subtitula(); $('#linea').textContent = 'en línea'; linea = null; entra.hidden = true
  const f = document.createElement('div'); f.className = 'ficha vidrio' + (r.falta ? ' falta' : '')
  f.innerHTML = `<h3>${ico(r.falta ? 'cal' : 'si')}${r.titulo}</h3><dl>${r.filas.map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl><p class="suave" style="margin-top:.8rem">${r.nota}</p>${r.ics ? `<button class="boton chico" data-cal>${ico('cal')}Guardar en el calendario</button>` : ''}`
  chat.append(f); baja()
  $('[data-cal]', f)?.addEventListener('click', () => {
    const fin = r.ics.replace(/T(\d\d)/, (_, h) => 'T' + String(+h + 1).padStart(2, '0'))
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yo hago la fila//Demo//ES', 'BEGIN:VEVENT', 'UID:demo-550147@yohagolafila', `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${r.ics}`, `DTEND:${fin}`, `SUMMARY:Cita de ${r.que} (demostración)`, `LOCATION:${r.donde}`, `DESCRIPTION:Confirmación ${r.codigo}. ${r.nota}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'cita.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  })
  const v = vuelta, sig = SIGUE[caso]
  setTimeout(() => {
    if (v !== vuelta) return
    const k = CIERRE[caso](l, c), emp = caso === 'incapacidad'
    const otro = `<button class="boton${emp ? ' linea' : ''}" data-o>${{ cuelgan: 'Ver qué pasa si le cuelgan', incapacidad: 'Ver cómo cobra una empresa', cita: 'Volver a la cita de María' }[sig]}</button>`, dia = `<a class="boton${emp ? '' : ' linea'}" href="empresa.html">Ver un día de la empresa</a>`
    const html = `<h2>${k.h}</h2><div class="duelo"><div><b class="num">${k.a[0]}</b><span>${k.a[1]}</span></div><div><b class="num">${k.b[0]}</b><span>${k.b[1]}</span></div></div><div class="acciones">${emp ? dia + otro : otro + dia}</div>`
    let d = $('#fin')
    if (innerWidth <= 900) { d = document.createElement('div'); d.className = 'cierre vidrio'; chat.append(d) } else d.classList.add('on')
    d.innerHTML = html; $('[data-o]', d).onclick = () => ve(sig); if (innerWidth <= 900) d.previousElementSibling.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, 1600)
}

/* cable de la llamada */
const L = lienzo($('#hilo')); let enr = 0, amp = 0, rot = 0, une = 0
function pinta(n) {
  const t = quieto ? 5 : n / 1000, [w, h] = L.m(), y = h / 2, p = linea?.paso
  const e = /^espera/.test(fase) ? 1 : 0, v = quieto ? 1 : .12, viva = linea && p?.quien && !p.musica && !e
  enr += (e - enr) * (quieto ? 1 : .07); amp += ((viva ? 12 : ['decide', 'timbra', 'escoge'].includes(fase) ? 3 : linea ? 5 : 2) + (e ? 0 : Sonido.nivel() * 46) - amp) * .14
  rot += ((p?.cuelga || fase === 'vuelve' && linea?.antes ? 1 : 0) - rot) * v; une += ((['usted', 'escoge'].includes(fase) ? 1 : 0) - une) * (quieto ? 1 : .07)
  const r = enr * Math.min(76, h * .36)
  if (rot > .03) roto(L.c, { x0: -40, x1: w + 40, y: h * (.5 - rot * .16), k: rot, t, h: Math.min(120, h * .42), radio: Math.min(26, h * .16), grueso: 3 })
  else cable(L.c, { x0: -40, y0: y, x1: w + 40, y1: y, radio: r, vueltas: Math.max(6, Math.round(w / 34)), fase: -t * 2.6, grueso: 3 + enr * Math.min(8, h * .04), onda: r > .6 ? Sonido.nivel() * 9 * enr : amp * Math.min(1, h / 190), t })
  if (une > .03) cable(L.c, { x0: -40, y0: h + 10, x1: -40 + (w * .42 + 40) * une, y1: h + 10 - (h / 2 + 10) * une, radio: Math.min(15, h * .12), vueltas: 16, fase: -t * 1.5, grueso: 3 })
  if (!quieto) requestAnimationFrame(pinta)
}
$('#son').onclick = e => { sonido = !sonido; linea ? linea.silencio(!sonido) : (Sonido.abre(), Sonido.volumen(sonido ? 1 : 0)); $('use', e.currentTarget).setAttribute('href', `img/iconos.svg#${sonido ? 'son' : 'mudo'}`); e.currentTarget.setAttribute('aria-label', sonido ? 'Quitar el sonido' : 'Poner el sonido') }
$('#otra').onclick = inicio; $('#saltar').onclick = () => linea?.salta()
$$('#casos button').forEach(b => b.onclick = () => ve(b.dataset.c))
if (CASOS[location.hash.slice(1)]) caso = location.hash.slice(1)
inicio(); quieto ? setInterval(() => pinta(0), 200) : requestAnimationFrame(pinta)
