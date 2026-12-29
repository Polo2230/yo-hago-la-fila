// Motor de la llamada: corre el guion, lleva el reloj y suelta el sonido. Las páginas solo escuchan los avisos.
export const CASOS = {
  cita: {
    persona: 'María', entidad: 'EPS Modelo', asesor: 'Marcela', nota: 'maria_nota', notaSeg: 8, espera: 37,
    dicho: 'Hola, buenas. Necesito una cita con dermatología. Puedo el jueves o el viernes, ojalá en la mañana. Muchas gracias.',
    entendido: 'Entendido, María. Cita con dermatología en la EPS Modelo, jueves o viernes, ojalá en la mañana.',
    pregunta: 'Contestó Marcela, de la EPS. Hay jueves 14 a las 10:20 a. m. o viernes 15 a las 3:00 p. m. ¿Cuál le sirve?',
    opciones: [['jueves', 'Jueves 10:20 a. m.'], ['viernes', 'Viernes 3:00 p. m.']],
    guion: [
      { fase: 'marca', audio: 'timbre', seg: 3.2, r: [0, 8] },
      { fase: 'marca', quien: 'maquina', audio: 'ivr_menu', seg: 7, r: [8, 30], texto: 'Bienvenido a la línea de citas de EPS Modelo. Para pedir una cita médica, marque dos.' },
      { fase: 'marca', tecla: 2, audio: 'tecla2', seg: 1, r: [30, 34] },
      { fase: 'espera', quien: 'maquina', audio: 'ivr_espera', seg: 9.1, r: [34, 50], texto: 'En este momento, todos nuestros asesores están ocupados. Su llamada es muy importante para nosotros. Por favor, permanezca en la línea.' },
      { fase: 'espera', musica: 1, r: [50, 2270] },
      { fase: 'habla', quien: 'persona', audio: 'm_saludo', seg: 3.9, r: [2270, 2284], texto: 'Gracias por esperar, habla con Marcela. ¿En qué le puedo ayudar?' },
      { fase: 'habla', quien: 'ia', audio: 'a_presenta', seg: 10.2, r: [2284, 2318], texto: 'Buenos días, Marcela. Soy un asistente de inteligencia artificial y llamo de parte de María Restrepo, con su autorización. Ella necesita una cita con dermatología.' },
      { fase: 'habla', quien: 'persona', audio: 'm_opciones', seg: 11.7, r: [2318, 2362], texto: 'Ah, bueno, con mucho gusto. Deme un momentico y reviso. Tengo el jueves catorce a las diez y veinte de la mañana, o el viernes quince a las tres de la tarde.' },
      { fase: 'habla', quien: 'ia', audio: 'a_permitame', seg: 3.4, r: [2362, 2370], texto: 'Permítame un segundo, Marcela. Le confirmo con María.' },
      { fase: 'decide', pregunta: 1, r: [2370, 2410] },
      { fase: 'cierra', quien: 'ia', audio: { jueves: 'a_jueves', viernes: 'a_viernes' }, seg: 5.9, r: [2410, 2428], texto: { jueves: 'Listo. El jueves a las diez y veinte le sirve. ¿Me regala el número de confirmación, por favor?', viernes: 'Listo. El viernes a las tres de la tarde le sirve. ¿Me regala el número de confirmación, por favor?' } },
      { fase: 'cierra', quien: 'persona', audio: 'm_codigo', seg: 8, r: [2428, 2458], texto: 'Claro que sí. Anote, por favor: cinco, cinco, cero, uno, cuatro, siete. Y que lleve la orden del médico.' },
      { fase: 'cierra', quien: 'ia', audio: 'a_cierre', seg: 7, r: [2458, 2480], texto: 'Cinco, cinco, cero, uno, cuatro, siete, y que lleve la orden. Muchas gracias, Marcela. Que tenga un buen día.' }
    ],
    fin: {
      jueves: { titulo: 'Cita confirmada', filas: [['Dermatología', 'Jueves 14 de enero, 10:20 a. m.'], ['Dónde', 'EPS Modelo, sede Centro'], ['Número de confirmación', '550147']], nota: 'Lleve la orden del médico.', ics: '20270114T102000', que: 'Dermatología', cuando: 'Jueves 14 de enero, 10:20 a. m.', donde: 'EPS Modelo, sede Centro', codigo: '550147' },
      viernes: { titulo: 'Cita confirmada', filas: [['Dermatología', 'Viernes 15 de enero, 3:00 p. m.'], ['Dónde', 'EPS Modelo, sede Centro'], ['Número de confirmación', '550147']], nota: 'Lleve la orden del médico.', ics: '20270115T150000', que: 'Dermatología', cuando: 'Viernes 15 de enero, 3:00 p. m.', donde: 'EPS Modelo, sede Centro', codigo: '550147' }
    }
  },
  cuelgan: {
    persona: 'María', entidad: 'EPS Modelo', asesor: 'Marcela', nota: 'maria_nota', notaSeg: 8,
    dicho: 'Hola, buenas. Necesito una cita con dermatología. Puedo el jueves o el viernes, ojalá en la mañana. Muchas gracias.',
    entendido: 'Entendido, María. Cita con dermatología en la EPS Modelo, jueves o viernes, ojalá en la mañana.',
    guion: [
      { fase: 'marca', audio: 'timbre', seg: 3.2, r: [0, 8] },
      { fase: 'marca', tecla: 2, audio: 'tecla2', seg: 1, r: [8, 12] },
      { fase: 'espera', musica: 1, seg: 7, r: [12, 1332] },
      { fase: 'habla', quien: 'persona', audio: 'm_saludo', seg: 3.9, r: [1332, 1346], texto: 'Gracias por esperar, habla con Marcela. ¿En qué le puedo ayudar?' },
      { fase: 'habla', quien: 'ia', audio: 'a_presenta', seg: 4.95, r: [1346, 1352], texto: 'Buenos días, Marcela. Soy un asistente de inteligencia artificial y llamo de parte de...' },
      { fase: 'corta', quien: 'persona', audio: 'm_cuelga', seg: 4.1, r: [1352, 1357], texto: 'Ay, no, yo con robots no hablo. Que me llame la titular.' },
      { fase: 'corta', quien: 'linea', cuelga: 1, suma: 1, audio: 'cuelga', seg: 2.7, r: [1357, 1357], texto: 'Colgaron.' },
      { fase: 'vuelve', pregunta: 1, r: [0, 0], mensaje: 'Contestó Marcela y colgó. Pide que la llame usted. Vuelvo a llamar y, cuando contesten, le timbro para que hable. ¿Cuándo puede?', pausa: 'Marcela colgó. La IA cambia de plan.',
        opciones: [['ya', 'En la próxima hora', 'otra'], ['manana', 'Mañana a las 8', 'otra']], respuestas: { ya: 'Listo. Tenga el celular a la mano, que vuelvo a marcar.', manana: 'Listo. Mañana a las 8 vuelvo a marcar y le timbro.' } },
      { id: 'otra', fase: 'marca2', audio: 'timbre', seg: 3.2, r: [0, 8] },
      { fase: 'marca2', tecla: 2, audio: 'tecla2', seg: 1, r: [8, 12] },
      { fase: 'espera2', musica: 1, seg: 7, r: [12, 1752] },
      { fase: 'habla2', quien: 'persona', audio: 'm_saludo', seg: 3.9, r: [1752, 1764], texto: 'Gracias por esperar, habla con Marcela. ¿En qué le puedo ayudar?' },
      { fase: 'habla2', quien: 'ia', audio: 'a_paso', seg: 4.8, r: [1764, 1772], texto: 'Hola, Marcela. Soy el asistente virtual de María Restrepo. Ya se la paso.' },
      { fase: 'timbra', pregunta: 1, timbra: 1, audio: 'llaman', r: [1772, 1792], opciones: [['contesta', 'Contestar', 'usted'], ['no', 'No puedo', 'no']] },
      { id: 'usted', fase: 'usted', quien: 'usted', audio: 'ma_pide', seg: 7.4, r: [1792, 1802], texto: 'Buenos días, Marcela. Habla con María Restrepo. Necesito una cita con dermatología, jueves o viernes, por favor.' },
      { fase: 'usted', quien: 'persona', audio: 'm_opciones', seg: 11.7, anota: [[.6, 'Jueves 14, 10:20 a. m.', 'jueves'], [.9, 'Viernes 15, 3:00 p. m.', 'viernes']], r: [1802, 1828], texto: 'Ah, bueno, con mucho gusto. Deme un momentico y reviso. Tengo el jueves catorce a las diez y veinte de la mañana, o el viernes quince a las tres de la tarde.' },
      { fase: 'escoge', pregunta: 1, viva: 1, r: [1828, 1840], opciones: [['jueves', 'El jueves me queda bien'], ['viernes', 'El viernes a las tres']] },
      { fase: 'usted', quien: 'usted', audio: { jueves: 'ma_jueves', viernes: 'ma_viernes' }, seg: 4.2, r: [1840, 1848], texto: { jueves: 'El jueves me queda bien. ¿Me da el número de confirmación, por favor?', viernes: 'El viernes a las tres me queda bien. ¿Me da el número de confirmación, por favor?' } },
      { fase: 'usted', quien: 'persona', audio: 'm_codigo2', seg: 8.5, anota: [[.62, 'Confirmación 550147'], [.92, 'Llevar la orden del médico']], r: [1848, 1868], texto: 'Claro que sí, doña María. Anote, por favor: cinco, cinco, cero, uno, cuatro, siete. Y me lleva la orden del médico.' },
      { fase: 'usted', quien: 'usted', audio: 'ma_gracias', seg: 3.2, r: [1868, 1874], va: 'fin', texto: 'Listo, ya lo anoté. Muchas gracias, Marcela.' },
      { id: 'no', fase: 'sinusted', quien: 'ia', suma: 1, audio: 'a_nocontesta', seg: 5.8, r: [1792, 1800], texto: 'Qué pena, Marcela, María no alcanzó a contestar. La volvemos a llamar. Muchas gracias.' },
      { fase: 'aplaza', pregunta: 1, r: [0, 0], mensaje: 'Le di las gracias a Marcela y colgué. ¿A qué hora le timbro?', pausa: 'La llamada terminó bien. Falta la hora de María.',
        opciones: [['ya', 'En una hora', 'otra'], ['manana', 'Mañana a las 8', 'otra']], respuestas: { ya: 'Listo. En una hora vuelvo a marcar.', manana: 'Listo. Mañana a las 8 vuelvo a marcar y le timbro.' } }
    ],
    fin: {
      jueves: { titulo: 'Cita confirmada', filas: [['Dermatología', 'Jueves 14 de enero, 10:20 a. m.'], ['Dónde', 'EPS Modelo, sede Centro'], ['Número de confirmación', '550147']], nota: 'Lleve la orden del médico. Lo anoté mientras usted hablaba.', ics: '20270114T102000', que: 'Dermatología', donde: 'EPS Modelo, sede Centro', codigo: '550147' },
      viernes: { titulo: 'Cita confirmada', filas: [['Dermatología', 'Viernes 15 de enero, 3:00 p. m.'], ['Dónde', 'EPS Modelo, sede Centro'], ['Número de confirmación', '550147']], nota: 'Lleve la orden del médico. Lo anoté mientras usted hablaba.', ics: '20270115T150000', que: 'Dermatología', donde: 'EPS Modelo, sede Centro', codigo: '550147' }
    }
  },
  incapacidad: {
    persona: 'Julián', entidad: 'EPS Modelo', asesor: 'Paola', nota: 'j_nota', notaSeg: 7.4, espera: 52,
    dicho: 'Buenas. La EPS no nos ha pagado la incapacidad de Carlos Ruiz, la de octubre. Averígüeme en qué va, por favor.',
    entendido: 'Entendido, Julián. En su lista está: Carlos Ruiz, 12 días de octubre, radicado 880231. Averiguo por qué la EPS Modelo no la ha pagado.',
    permiso: '¿Me autoriza a llamar a nombre de Muebles Modelo?',
    pregunta: 'Contestó Paola. La incapacidad está aprobada por $800.000, pero falta la certificación bancaria de la empresa. Usted ya me la había dejado. ¿La mando?',
    opciones: [['manda', 'Sí, mándela'], ['luego', 'Yo la mando después']], respuestas: { manda: 'Listo, la mando.', luego: 'Listo. Pregunto hasta cuándo la reciben.' },
    guion: [
      { fase: 'marca', audio: 'timbre', seg: 3.2, r: [0, 8] },
      { fase: 'marca', quien: 'maquina', audio: 'ivr3_menu', seg: 7, r: [8, 26], texto: 'Bienvenido a la línea para empresas de EPS Modelo. Si llama por una incapacidad, marque cuatro.' },
      { fase: 'marca', tecla: 4, audio: 'tecla4', seg: 1, r: [26, 30] },
      { fase: 'espera', quien: 'maquina', audio: 'ivr_espera', seg: 9.1, r: [30, 46], texto: 'En este momento, todos nuestros asesores están ocupados. Su llamada es muy importante para nosotros. Por favor, permanezca en la línea.' },
      { fase: 'espera', musica: 1, r: [46, 3166] },
      { fase: 'habla', quien: 'persona', audio: 'p2_saludo', seg: 4.8, r: [3166, 3180], texto: 'Buenos días, habla con Paola, de EPS Modelo. ¿En qué le puedo ayudar?' },
      { fase: 'habla', quien: 'ia', audio: 'a3_presenta', seg: 7.5, r: [3180, 3196], texto: 'Hola, Paola. Soy el asistente de inteligencia artificial de Muebles Modelo. Llamo por una incapacidad que está sin pagar.' },
      { fase: 'titular', quien: 'persona', audio: 'p2_titular', seg: 4.2, r: [3196, 3206], texto: 'Ay, qué pena, pero esa información solo se la puedo dar al titular.' },
      { fase: 'titular', quien: 'ia', audio: 'a3_empresa', seg: 8.5, r: [3206, 3226], texto: 'Claro. El que cobra es el empleador, y yo llamo de la empresa. El radicado es ocho, ocho, cero, dos, tres, uno.' },
      { fase: 'titular', quien: 'persona', audio: 'p2_estado', seg: 8.6, r: [3226, 3256], texto: 'Ah, bueno, si es la empresa, sí. Ya la vi. Está aprobada por ochocientos mil pesos, pero falta la certificación bancaria.' },
      { fase: 'titular', quien: 'ia', audio: 'a3_permitame', seg: 3.7, r: [3256, 3264], texto: 'Gracias, Paola. Deme un segundo y le consulto a Julián.' },
      { fase: 'decide', pregunta: 1, r: [3264, 3300] },
      { fase: 'cierra', quien: 'ia', audio: { manda: 'a3_manda', luego: 'a3_luego' }, seg: 4.1, r: [3300, 3316], texto: { manda: 'Listo, Paola, ya se la mandé al correo. ¿Para cuándo queda el pago?', luego: 'Julián se la manda más tarde. ¿Hasta cuándo la reciben?' } },
      { fase: 'cierra', quien: 'persona', audio: { manda: 'p2_pago', luego: 'p2_plazo' }, seg: 5.1, r: [3316, 3340], texto: { manda: 'Sí, aquí me llegó. El pago queda para el viernes veintidós de enero.', luego: 'Hasta el viernes quince de enero. Si llega después, toca radicar otra vez.' } },
      { fase: 'cierra', quien: 'ia', audio: { manda: 'a3_cierra', luego: 'a3_cierra2' }, seg: 4.6, r: [3340, 3352], texto: { manda: 'Viernes veintidós de enero. Muchas gracias, Paola. Que esté muy bien.', luego: 'Viernes quince de enero. Muchas gracias, Paola. Que esté muy bien.' } }
    ],
    fin: {
      manda: { titulo: 'Pago con fecha', filas: [['Incapacidad de Carlos Ruiz', '$800.000'], ['La EPS paga', 'Viernes 22 de enero'], ['Radicado', '880231']], nota: 'Ese viernes le pregunto si entró la plata. Si no entró, vuelvo a llamar.' },
      luego: { titulo: 'Falta un papel', falta: 1, filas: [['Incapacidad de Carlos Ruiz', '$800.000, aprobada'], ['Certificación bancaria', 'La reciben hasta el viernes 15 de enero'], ['Radicado', '880231']], nota: 'Se lo recuerdo el martes 12 a las 8:00 a. m.' }
    }
  }
}

let ctx, sal, medidor, datos; const bufs = {}
export const Sonido = {
  abre() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return
      ctx = new A(); sal = ctx.createGain(); medidor = ctx.createAnalyser(); medidor.fftSize = 512; datos = new Uint8Array(512)
      medidor.connect(sal); sal.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume()
  },
  carga(n) { return bufs[n] ||= fetch(`audio/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null) },
  async suena(n, { bucle = false, vol = 1 } = {}) {
    this.abre(); if (!ctx) return () => {}
    let para = false, f, g; const b = await this.carga(n)
    if (b && !para) { f = ctx.createBufferSource(); g = ctx.createGain(); g.gain.value = vol; f.buffer = b; f.loop = bucle; f.connect(g); g.connect(medidor); f.start() }
    return (fin = .12) => { para = true; if (f) { g.gain.setTargetAtTime(0, ctx.currentTime, fin / 3); try { f.stop(ctx.currentTime + fin) } catch {} } }
  },
  volumen(v) { if (sal) sal.gain.setTargetAtTime(v, ctx.currentTime, .06) },
  nivel() { if (!medidor) return 0; medidor.getByteTimeDomainData(datos); let s = 0; for (const x of datos) s += (x - 128) ** 2; return Math.min(1, Math.sqrt(s / 512) / 34) }
}

export const reloj = s => { s = Math.floor(s); return (s < 3600 ? '' : Math.floor(s / 3600) + ':') + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') }

export class Llamada {
  constructor(caso, { espera = 13, sonido = true, avisa = {} } = {}) { Object.assign(this, { caso: CASOS[caso], espera, sonido, avisa, i: -1, turno: 0, seg: 0, antes: 0, llamadas: 1, eleccion: null, viva: true, corte: null }) }
  di(n, d) { this.avisa[n]?.(d, this) }
  get total() { return this.antes + this.seg }
  empieza() {
    Sonido.abre(); Sonido.volumen(this.sonido ? 1 : 0)
    if (ctx) { this.caso.guion.forEach(p => [p.audio].flatMap(a => a && typeof a === 'object' ? Object.values(a) : a || []).forEach(a => Sonido.carga(a))); Sonido.carga('musica') }
    this.sigue(); this.pulso = setInterval(() => this.tic(), 60)
  }
  /* cada paso sigue al siguiente, salvo que diga a cuál va */
  async sigue(destino) {
    this.corte?.(); this.corte = null
    const g = this.caso.guion, va = destino || this.paso?.va, n = ++this.turno
    if (this.paso?.suma) { this.antes += this.paso.r[1]; this.llamadas++ }
    this.i = va === 'fin' ? g.length : va ? g.findIndex(p => p.id === va) : this.i + 1
    const p = g[this.i]
    if (!p) { clearInterval(this.pulso); this.seg = this.paso.r[1]; this.di('reloj', this.seg); this.viva = false; return this.di('fin', this.caso.fin[this.eleccion]) }
    const de = x => x && typeof x === 'object' ? x[this.eleccion] : x
    this.paso = p; this.dur = p.pregunta ? Infinity : p.musica ? p.seg || this.espera : p.seg; this.t0 = performance.now()
    this.di('fase', p.fase)
    if (p.tecla) this.di('tecla', p.tecla)
    this.di('linea', { quien: p.quien || (p.musica ? 'musica' : null), texto: de(p.texto) || '', seg: this.dur })
    if (p.pregunta) this.di('pregunta', { ...this.caso, ...p, pregunta: p.mensaje || this.caso.pregunta })
    const a = p.musica ? 'musica' : de(p.audio)
    if (a) { const c = await Sonido.suena(a, { bucle: !!(p.musica || p.timbra), vol: p.musica ? .62 : 1 }); if (this.turno === n && this.viva) this.corte = c; else c() }
  }
  tic() {
    if (!this.viva || !this.paso) return
    const s = (performance.now() - this.t0) / 1000, [a, b] = this.paso.r
    this.seg = this.paso.pregunta ? Math.min(b, a + s) : a + (b - a) * Math.min(1, s / this.dur)
    this.di('reloj', this.seg)
    if (s >= this.dur) this.sigue()
  }
  decide(x) { const p = this.paso; if (!this.viva || !p?.pregunta) return; this.eleccion = x; this.di('eleccion', x); this.sigue((p.opciones || this.caso.opciones).find(o => o[0] === x)?.[2]) }
  salta() { if (this.viva && !this.paso?.pregunta) this.sigue() }
  silencio(x) { this.sonido = !x; Sonido.abre(); Sonido.volumen(x ? 0 : 1) }
  corta() { this.viva = false; this.turno++; clearInterval(this.pulso); this.corte?.() }
}
