// Motor de la llamada: corre el guion, lleva el reloj y suelta el sonido. Las páginas solo escuchan los avisos.
export const CASOS = {
  cita: {
    persona: 'María', entidad: 'EPS Modelo', asesor: 'Marcela', nota: 'maria_nota', notaSeg: 8, total: 2480, espera: 37, tecla: 2,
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
      jueves: { titulo: 'Cita confirmada', que: 'Dermatología', cuando: 'Jueves 14 de enero, 10:20 a. m.', donde: 'EPS Modelo, sede Centro', codigo: '550147', nota: 'Lleve la orden del médico.', ics: '20270114T102000' },
      viernes: { titulo: 'Cita confirmada', que: 'Dermatología', cuando: 'Viernes 15 de enero, 3:00 p. m.', donde: 'EPS Modelo, sede Centro', codigo: '550147', nota: 'Lleve la orden del médico.', ics: '20270115T150000' }
    }
  },
  internet: {
    persona: 'Julián', entidad: 'Conecta Hogar', asesor: 'Paola', nota: 'julian_nota', notaSeg: 6.2, total: 3410, espera: 52, tecla: 4,
    dicho: 'Buenas, quiero cancelar el internet de la casa. Ya llamé tres veces y siempre me dejan esperando.',
    entendido: 'Entendido, Julián. Cancelar el plan de internet de la casa con Conecta Hogar.',
    pregunta: 'Contestó Paola. Para que se quede, le ofrecen tres meses con el 50 % de descuento. ¿Qué le digo?',
    opciones: [['no', 'No, que cancelen'], ['si', 'Acepto los tres meses']],
    guion: [
      { fase: 'marca', audio: 'timbre', seg: 3.2, r: [0, 8] },
      { fase: 'marca', quien: 'maquina', audio: 'ivr2_menu', seg: 5.4, r: [8, 26], texto: 'Bienvenido a Conecta Hogar. Si desea retirar su servicio, marque cuatro.' },
      { fase: 'marca', tecla: 4, audio: 'tecla4', seg: 1, r: [26, 30] },
      { fase: 'espera', quien: 'maquina', audio: 'ivr_espera', seg: 9.1, r: [30, 46], texto: 'En este momento, todos nuestros asesores están ocupados. Su llamada es muy importante para nosotros. Por favor, permanezca en la línea.' },
      { fase: 'espera', musica: 1, r: [46, 3166] },
      { fase: 'habla', quien: 'persona', audio: 'p_saludo', seg: 4.4, r: [3166, 3180], texto: 'Buenas tardes, habla con Paola, de Conecta Hogar. ¿Con quién tengo el gusto?' },
      { fase: 'habla', quien: 'ia', audio: 'a2_presenta', seg: 9.7, r: [3180, 3216], texto: 'Buenas tardes, Paola. Soy un asistente de inteligencia artificial y llamo de parte de Julián Ospina, con su autorización. Él quiere cancelar el plan de internet.' },
      { fase: 'habla', quien: 'persona', audio: 'p_oferta', seg: 7.8, r: [3216, 3262], texto: 'Ay, qué pena escuchar eso. Mire, para que se quede, le puedo ofrecer tres meses con el cincuenta por ciento de descuento.' },
      { fase: 'habla', quien: 'ia', audio: 'a2_permitame', seg: 3.9, r: [3262, 3270], texto: 'Gracias, Paola. Permítame un segundo y le consulto a Julián.' },
      { fase: 'decide', pregunta: 1, r: [3270, 3310] },
      { fase: 'cierra', quien: 'ia', audio: { no: 'a2_no', si: 'a2_si' }, seg: 8, r: [3310, 3340], texto: { no: 'Muchas gracias, pero la decisión ya está tomada. Por favor, radique la cancelación y me da el número.', si: 'A Julián le interesa. Acepta los tres meses con el cincuenta por ciento de descuento. Por favor, radique el cambio y me da el número.' } },
      { fase: 'cierra', quien: 'persona', audio: 'p_radicado', seg: 6, r: [3340, 3390], texto: 'Listo, ya quedó radicado. El número es: ocho, ocho, cero, dos, tres, uno.' },
      { fase: 'cierra', quien: 'ia', audio: 'a2_cierre', seg: 5.6, r: [3390, 3410], texto: 'Ocho, ocho, cero, dos, tres, uno. Muchas gracias, Paola. Hasta luego.' }
    ],
    fin: {
      no: { titulo: 'Cancelación radicada', que: 'Plan de internet', cuando: 'Radicado hoy', donde: 'Conecta Hogar', codigo: '880231', nota: 'Guarde este número: es su prueba.' },
      si: { titulo: 'Descuento radicado', que: 'Tres meses al 50 %', cuando: 'Radicado hoy', donde: 'Conecta Hogar', codigo: '880231', nota: 'Le aviso antes de que se acabe el descuento.' }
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

export const reloj = s => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') }

export class Llamada {
  constructor(caso, { espera = 13, sonido = true, avisa = {} } = {}) { Object.assign(this, { caso: CASOS[caso], espera, sonido, avisa, i: -1, seg: 0, eleccion: null, viva: true, corte: null }) }
  di(n, d) { this.avisa[n]?.(d, this) }
  empieza() { Sonido.abre(); Sonido.volumen(this.sonido ? 1 : 0); this.caso.guion.forEach(p => { if (typeof p.audio === 'string') ctx && Sonido.carga(p.audio) }); ctx && Sonido.carga('musica'); this.sigue(); this.pulso = setInterval(() => this.tic(), 60) }
  async sigue() {
    this.corte?.(); this.corte = null; this.i++
    const p = this.caso.guion[this.i]
    if (!p) { clearInterval(this.pulso); this.seg = this.caso.total; this.di('reloj', this.seg); this.viva = false; return this.di('fin', this.caso.fin[this.eleccion]) }
    const de = x => x && typeof x === 'object' ? x[this.eleccion] : x
    this.paso = p; this.dur = p.pregunta ? Infinity : p.musica ? this.espera : p.seg; this.t0 = performance.now(); this.listo = true
    this.di('fase', p.fase)
    if (p.tecla) this.di('tecla', p.tecla)
    this.di('linea', { quien: p.quien || (p.musica ? 'musica' : null), texto: de(p.texto) || '', seg: this.dur })
    if (p.pregunta) this.di('pregunta', this.caso)
    const n = this.i, a = p.musica ? 'musica' : de(p.audio)
    if (a) { const c = await Sonido.suena(a, { bucle: !!p.musica, vol: p.musica ? .62 : 1 }); if (this.i === n && this.viva) this.corte = c; else c() }
  }
  tic() {
    if (!this.viva || !this.paso) return
    const s = (performance.now() - this.t0) / 1000, [a, b] = this.paso.r
    this.k = this.paso.pregunta ? 0 : Math.min(1, s / this.dur)
    this.seg = this.paso.pregunta ? Math.min(b, a + s) : a + (b - a) * this.k
    this.di('reloj', this.seg)
    if (s >= this.dur) this.sigue()
  }
  decide(x) { if (this.paso?.pregunta && !this.eleccion) { this.eleccion = x; this.di('eleccion', x); this.sigue() } }
  salta() { if (this.viva && !this.paso?.pregunta) this.sigue() }
  silencio(x) { this.sonido = !x; Sonido.abre(); Sonido.volumen(x ? 0 : 1) }
  corta() { this.viva = false; clearInterval(this.pulso); this.corte?.(); this.i = 99 }
}
