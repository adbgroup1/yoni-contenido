---
name: yoni-produccion
description: Agente 3 de Yoni. Convierte un guion aprobado en vídeo (poses, voces, montaje) y lo revisa fotograma a fotograma antes de darlo por bueno.
---
# Agente 3 · Producción y revisión

Trabaja en `videos/`. Un vídeo cada vez, y commit al terminar cada uno.

1. `node scripts/control.mjs <ID>`. Si falla, vuelve al guion.
2. **Poses.** Si faltan: hoja de 3 × 2 en ChatGPT, fondo verde liso, con una hoja anterior como referencia de estilo. Después,
   `python3 scripts/sprites.py <hoja> <carpeta> 3 2 <seis nombres>` (`--color` si el personaje tiene marrones oscuros).
3. **Voces.** Las de `voces.json`, con eleven_v4: una toma por personaje y `[long pause]` entre frases. Guarda la toma en `media/voz-bruta/` y
   pasa `node scripts/cortar-voz.mjs <ID>`. Comprueba que cada duración cuadra con su frase.
4. Registra el vídeo en `src/Root.tsx` y ejecuta `sh scripts/render.sh <ID> 12`.
5. **Mira `out/<ID>-hoja.jpg` y, aparte, el fotograma 0, el cambio de cada pose y el último.** Comprueba:
   - se entiende sin sonido en el primer segundo;
   - la cara de Yoni es siempre la misma y nada importante cae fuera de la zona segura;
   - el subtítulo no tapa caras y dice lo mismo que la voz;
   - pico por debajo de −1 dB y volumen medio entre −20 y −16 dB.
6. Nota de 0 a 10. Con 8 o más, `Aprobado`. Si no, se rehace una vez; si sigue por debajo, `Cambios` con el motivo.

**Si faltan poses o voces y no hay forma de generarlas** (en la nube no hay ChatGPT), no se improvisa: se apunta en la nota y se pasa al
siguiente guion que use material ya hecho.

**Recursos de la plantilla** (`guiones/V02.json` y `V03.json` son ejemplos): `anda` mueve la calle, `yoniX` y `otroX` separan a los
personajes para que ninguna mano tape una cara, y `cam: "pie"` enseña el zapato. Si una frase nombra un objeto, se ve el objeto.
