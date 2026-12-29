// Teléfono descolgado y su cable en espiral. El cable es la llamada: enrollado mientras espera, tenso cuando alguien contesta.
import * as T from 'three'

const lerp = (a, b, k) => a + (b - a) * k
const suave = x => x * x * (3 - 2 * x)

function entorno(r) {
  const s = new T.Scene()
  const panel = (w, h, x, y, z, c, i) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  s.background = new T.Color(0x020306)
  panel(9, 2.4, 4, 9, 2, '#4f74ff', 9)
  panel(1.1, 12, 9, 1, 3, '#dfe7ff', 7)
  panel(.8, 9, -9, 2, -3, '#2b55e0', 12)
  panel(8, 1, -3, -8, 4, '#16224e', 3)
  panel(6, 5, -5, 5, 8, '#8fa6e8', 1.5)
  panel(5, 7, 7, -1, 9, '#5f78c8', 1.3)
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture
  p.dispose(); return t
}

function mango() {
  const N = 72, M = 28, pos = [], idx = []
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = (u - .5) * 3.3, k = Math.abs(u - .5) * 2
    const pu = Math.min(1, (1 - k) / .1), cie = Math.sqrt(1 - (1 - pu) ** 2), y = .42 * (1 - k * k) + .02, an = lerp(.27, .4, k ** 3) * cie, al = lerp(.235, .3, k ** 4) * cie
    const pend = -.8 * (u - .5) * 2 * .4 / 1.75
    for (let j = 0; j < M; j++) {
      const a = j / M * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = .78
      const z = Math.sign(c) * Math.abs(c) ** e * an, h = Math.sign(s) * Math.abs(s) ** e * al
      pos.push(x - h * Math.sin(pend), y + h * Math.cos(pend), z)
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M
    idx.push(a, b, a + M, b, b + M, a + M)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  return g
}

function capsula(boca) {
  const R = boca ? .66 : .62, p = []
  const q = [[0, .52], [.2, .52], [.36, .47], [.5, .36], [R - .06, .2], [R, .06], [R, -.16], [R - .02, -.22], [R - .07, -.26], [R - .1, -.25], [R - .13, -.2], [.3, -.17], [0, -.16]]
  const c = new T.SplineCurve(q.map(v => new T.Vector2(...v)))
  c.getPoints(70).forEach(v => p.push(new T.Vector2(Math.max(0, v.x), v.y)))
  return new T.LatheGeometry(p, 72)
}

function auricular(mat) {
  const g = new T.Group(), hueco = new T.MeshStandardMaterial({ color: 0x010203, roughness: .9 })
  g.add(new T.Mesh(mango(), mat))
  for (const [lado, boca] of [[-1, 0], [1, 1]]) {
    const c = new T.Group(); c.add(new T.Mesh(capsula(boca), mat))
    const pts = [[0, 0]]
    for (const [r, n] of [[.13, 6], [.26, 12], [.38, 18]]) for (let i = 0; i < n; i++) pts.push([Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r])
    const im = new T.InstancedMesh(new T.CylinderGeometry(.026, .026, .05, 10), hueco, pts.length), m = new T.Matrix4()
    pts.forEach((v, i) => im.setMatrixAt(i, m.makeTranslation(v[0], -.165, v[1]))); c.add(im)
    c.position.set(lado * 1.62, -.12, 0); c.rotation.z = lado * -.2; g.add(c)
  }
  const pasa = new T.Mesh(new T.CylinderGeometry(.11, .14, .34, 20), mat)
  pasa.position.set(2.2, .06, 0); pasa.rotation.z = -Math.PI / 2 - .2; g.add(pasa)
  return g
}

function cable(env) {
  const L = 2400, A = 9, t = [], a = [], ix = []
  for (let i = 0; i <= L; i++) for (let j = 0; j < A; j++) { t.push(i / L); a.push(j / A * Math.PI * 2) }
  for (let i = 0; i < L; i++) for (let j = 0; j < A; j++) {
    const p = i * A + j, q = i * A + (j + 1) % A
    ix.push(p, p + A, q, q, p + A, q + A)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(t.length * 3), 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(t.length * 3), 3))
  g.setAttribute('aT', new T.Float32BufferAttribute(t, 1)); g.setAttribute('aA', new T.Float32BufferAttribute(a, 1)); g.setIndex(ix)
  const u = { p0: { value: new T.Vector3() }, p1: { value: new T.Vector3() }, p2: { value: new T.Vector3() }, p3: { value: new T.Vector3() }, vueltas: { value: 62 }, radio: { value: .2 }, grueso: { value: .045 }, fase: { value: 0 }, luz: { value: 0 }, tiempo: { value: 0 } }
  const m = new T.MeshPhysicalMaterial({ color: 0x0b0d13, roughness: .34, metalness: .1, clearcoat: .8, clearcoatRoughness: .25, envMap: env, envMapIntensity: 1.15 })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u)
    s.vertexShader = 'attribute float aT;attribute float aA;varying float vT;uniform vec3 p0,p1,p2,p3;uniform float vueltas,radio,grueso,fase;vec3 gN;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `
        vT=aT; float t=aT,i=1.-t;
        vec3 C=i*i*i*p0+3.*i*i*t*p1+3.*i*t*t*p2+t*t*t*p3;
        vec3 D=3.*i*i*(p1-p0)+6.*i*t*(p2-p1)+3.*t*t*(p3-p2);
        vec3 Tg=normalize(D), Nn=normalize(cross(Tg,vec3(0.,.0,1.))), Bn=cross(Tg,Nn);
        float w=6.2831853*vueltas, th=w*t+fase, r=radio*smoothstep(0.,.025,t)*smoothstep(1.,.975,t);
        vec3 o=cos(th)*Nn+sin(th)*Bn;
        vec3 dP=normalize(D+r*w*(-sin(th)*Nn+cos(th)*Bn));
        vec3 e1=normalize(o-dP*dot(o,dP)), e2=cross(dP,e1);
        gN=cos(aA)*e1+sin(aA)*e2; vec3 objectNormal=gN; vec3 gP=C+r*o+grueso*gN;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=gP;')
    s.fragmentShader = 'varying float vT;uniform float luz,tiempo;\n' + s.fragmentShader
      .replace('#include <emissivemap_fragment>', `
        float on=pow(.5+.5*sin(vT*46.-tiempo*5.),6.)+pow(.5+.5*sin(vT*17.+tiempo*3.1),10.);
        totalEmissiveRadiance+=vec3(.2,.38,1.)*luz*(.35+1.7*on);`)
  }
  const k = new T.Mesh(g, m); k.frustumCulled = false; k.u = u; return k
}

export function crear(lienzo) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' })
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12
  const env = entorno(r), esc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80)
  const mat = new T.MeshPhysicalMaterial({ color: 0x141926, roughness: .24, metalness: .08, clearcoat: 1, clearcoatRoughness: .1, envMap: env, envMapIntensity: 1.5 })
  const tel = auricular(mat), giro = new T.Group(); giro.add(tel); esc.add(giro)
  const hilo = cable(env); esc.add(hilo)
  const contra = new T.DirectionalLight(0x6d8bff, 5); contra.position.set(-4, 5, -5); esc.add(contra)
  const clave = new T.DirectionalLight(0xe6ecff, 3.4); clave.position.set(5, 4, 6); esc.add(clave)
  const boca = new T.Vector3(2.38, .03, 0), v = new T.Vector3()
  let ancho = 1, alto = 1, p = 0, pv = 0, mx = 0, my = 0, sx = 0, sy = 0, t0 = performance.now(), viva = true, id = 0
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches

  const medir = () => {
    ancho = lienzo.clientWidth || innerWidth; alto = lienzo.clientHeight || innerHeight
    r.setPixelRatio(Math.min(devicePixelRatio, ancho < 700 ? 1.6 : 1.75)); r.setSize(ancho, alto, false)
    cam.aspect = ancho / alto; cam.updateProjectionMatrix()
  }
  // p: 0 colgando · 1 espiral que llena la pantalla · 2 cable tenso con voz · 3 auricular en reposo
  const pinta = ahora => {
    const s = (ahora - t0) / 1000, movil = cam.aspect < .85
    pv = quieto ? p : lerp(pv, p, .085); sx = lerp(sx, mx, .05); sy = lerp(sy, my, .05)
    const a = suave(Math.min(1, Math.max(0, pv))), b = suave(Math.min(1, Math.max(0, pv - 1))), c = suave(Math.min(1, Math.max(0, pv - 2)))
    const pend = quieto ? .1 : Math.sin(s * .82) * .085 + sx * .1, x0 = movil ? 1.05 : 2.9, y0 = movil ? 2.35 : .1
    cam.position.set(0, 0, movil ? 17 : 13.5); cam.lookAt(0, 0, 0)
    // auricular
    const cx = lerp(lerp(x0, 9.5, a), movil ? .2 : 2.6, c), cy = lerp(lerp(y0, -5, a), movil ? 2.75 : .35, c)
    const es = lerp(movil ? .78 : 1.3, movil ? .68 : 1.12, c)
    giro.position.set(cx + Math.sin(pend) * 1.6 * (1 - c), cy, 0); giro.scale.setScalar(es)
    giro.rotation.set(0, 0, pend * (1 - c))
    tel.rotation.set(lerp(.35 + sy * .15, .5 + sy * .12, c), lerp(.62 + sx * .35 + (quieto ? 0 : Math.sin(s * .5) * .16), -.42 + sx * .3, c), lerp(1.36, .12 + (quieto ? 0 : Math.sin(s * .6) * .03), c), 'ZYX')
    giro.updateMatrixWorld(true); v.copy(boca); tel.localToWorld(v)
    const u = hilo.u, alto2 = 3.9 * (movil ? 1.32 : 1), lado = 6.6 * Math.max(1, cam.aspect / 1.6)
    const mix = (o, A1, B1, C1) => { o.value.copy(A1).lerp(B1, a).lerp(C1, b) }
    const f = (x, y, z) => new T.Vector3(x, y, z)
    const inc = movil ? 2.6 : 1.5
    const H = [f(cx * .55, alto2 + 1.4, -.5), f(cx * .72, alto2 - .6, -.2), f(v.x + .1 - Math.sin(pend), v.y + 1.5, .1), v.clone()]
    const E = [f(-lado, -inc, -1), f(-lado * .35, inc * .1, 3.2), f(lado * .35, -inc * .15, 2.2), f(lado, inc, -1.5)]
    const R = [f(-lado, -.1, 0), f(-lado * .35, -.1, 0), f(lado * .35, -.1, 0), f(lado, -.1, 0)]
    mix(u.p0, H[0], E[0], R[0]); mix(u.p1, H[1], E[1], R[1]); mix(u.p2, H[2], E[2], R[2]); mix(u.p3, H[3], E[3], R[3])
    if (c > 0) { u.p2.value.lerp(f(v.x + 2, v.y + .3, 0), c); u.p3.value.lerp(v, c); u.p1.value.lerp(f(-lado * .3, -2.4, 0), c); u.p0.value.lerp(f(-lado, -2.7, 0), c) }
    u.radio.value = lerp(lerp(lerp(.17, .62, a), .0, b), .12, c); u.grueso.value = lerp(lerp(lerp(.046, .125, a), .05, b), .036, c)
    u.vueltas.value = lerp(lerp(46, 40, a), 40, b); u.fase.value = quieto ? 0 : -s * lerp(.25, 1.7, a) * (1 - c * .8)
    u.luz.value = lerp(lerp(.0, .06, a), 1.5, b) * (1 - c * .75); u.tiempo.value = quieto ? 0 : s
    r.render(esc, cam)
  }
  const bucle = n => { id = 0; if (!viva) return; pinta(n); if (!quieto) id = requestAnimationFrame(bucle) }
  const pide = () => { if (viva && !id) id = requestAnimationFrame(bucle) }
  addEventListener('resize', () => { medir(); pide() })
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1 }, { passive: true })
  medir(); pide()
  return { avance(x) { p = x; if (quieto) pide() }, activa(x) { if (x !== viva) { viva = x; pide() } }, salta(x) { p = pv = x; pinta(performance.now()) } }
}
