# Yo hago la fila

Demostración de un servicio: usted manda un audio, la IA llama a su EPS o a su banco, espera en la línea y vuelve con la cita.

- `index.html`: el servicio y el paso a paso.
- `persona.html`: demo 1, la llamada completa con voces.
- `empresa.html`: demo 2, un día en una empresa de 220 personas y la cuenta para la suya.

Es un sitio estático: no llama a nadie, no guarda datos y no necesita servidor. Las personas, la EPS, el operador y los tiempos son inventados.

## Para verlo en el computador

```
python -m http.server 8787
```

La escena 3D sale de `src/escena.js`, empaquetada con esbuild y three.js en `js/escena.js`.

Créditos: tipografía Archivo (licencia OFL), three.js (licencia MIT). Las voces son generadas y la música de espera es propia.
