# Yo hago la fila

Demostración de un servicio: usted manda un audio, la IA llama a su EPS, espera en la línea y vuelve con la cita. A una empresa le cobra las incapacidades que la EPS no le ha pagado.

- `index.html`: el servicio y el paso a paso.
- `persona.html`: demo 1, tres llamadas con voces: `#cita`, `#cuelgan` (le cuelgan a la IA y vuelve a llamar) e `#incapacidad` (una empresa cobra).
- `empresa.html`: demo 2, un martes de una empresa cobrando incapacidades y la cuenta para la suya.

Es un sitio estático: no llama a nadie, no guarda datos y no necesita servidor. Las personas, la empresa, la EPS, los valores y los tiempos son inventados.

## Para verlo en el computador

```
python -m http.server 8787
```

La escena 3D sale de `src/escena.js`, empaquetada con esbuild y three.js en `js/escena.js`.

Créditos: tipografía Archivo (licencia OFL), three.js (licencia MIT). Las voces son generadas y la música de espera es propia.
