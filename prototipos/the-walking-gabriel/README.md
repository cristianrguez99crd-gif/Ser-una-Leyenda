# The Walking Gabriel: prototipos

Cómic animado en 3D (three.js desde CDN). Abre los archivos en un navegador con conexión.

- `comic.html`: capítulo 1, "La taza", cuatro viñetas animadas. Cada viñeta es un objeto de `PAGE`; los bocadillos van en el HTML.
- `personaje.html`: visor de Don Gabriel con cinco estilos (el elegido es "Aventura"), cinco escenas y ajustes.
- `gabriel.js`: motor común. Materiales en `mat()`, posturas en `POSE`, mundo en `meadow()`.
- `elenco.js`: alumnos (lápiz y goma) y atrezo, compartidos por el cómic y el vídeo.

- `isabel.js`: Isabel, con su salto lunar (`E.saltito`), melena, bigote y brazos peludos.

## Vídeo vertical (`video/`)

Necesita Node con Playwright, Python con `numpy` y `piper-tts`, y ffmpeg.

1. `npm install`
2. Descargar en `voces/` los modelos `es_ES-davefx-medium` y `es_ES-sharvard-medium` (`.onnx` y `.onnx.json`) de huggingface.co/rhasspy/piper-voices.
3. `python3 cap2.py piper`: genera voces, efectos, tiempos y apertura de boca a partir de `cap2.json` (guion).
4. Borrar `salida/cap2/f` si existe y ejecutar `node render.js cap2 1080 4`. El resultado queda en `salida/cap2/reel.mp4`.

Capítulos: `cap1` (La taza, planos en `video.html`) y `cap2` (Isabel, planos en `cap2.js`). Lo común del sonido está en `sonido.py`.
