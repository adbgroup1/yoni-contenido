---
name: yoni-produccion
description: Agente 3 de Yoni. Convierte un guion aprobado en vídeo (poses, voces, montaje) y lo revisa fotograma a fotograma antes de darlo por bueno.
---
# Agente 3 · Producción y revisión

Trabaja en `videos/`. Un vídeo cada vez, y commit al terminar cada uno.

**Lo primero, los atascados:** una fila en `Cambios` cuya «Nota» diga «Falta comprobar las voces» y con «Tu decisión» vacía ya está montada.
Pasa `node scripts/oir.mjs <ID>` (sin `npm ci`): si da el visto bueno, `Aprobado`; si una frase falla, rehaz esa voz y el render. Eso no gasta
el vídeo del día: sigue con el `Guion` más antiguo.

1. `node scripts/control.mjs <ID>`. Si falla, vuelve al guion.
2. **Poses.** Si faltan: hoja de 3 × 2 en ChatGPT, fondo verde liso, con una hoja anterior como referencia de estilo. Después,
   `python3 scripts/sprites.py <hoja> <carpeta> 3 2 <seis nombres>` (`--color` si el personaje tiene marrones oscuros).
3. **Voces** (en la nube): `node scripts/tomas.mjs <ID>`, `node scripts/cortar-voz.mjs <ID>` y `node scripts/oir.mjs <ID>`. Nadie más las va a oír:
   si `oir.mjs` falla, `tomas.mjs <ID> --rehacer <personaje>` y otra vez, dos intentos como mucho. Sin su visto bueno, el vídeo no se aprueba.
   Nunca se cambia una voz por otra parecida. Si `oir.mjs` sale con 3 (nadie contesta), deja el vídeo montado y subido en `Cambios` con la nota
   «Falta comprobar las voces»: el siguiente turno lo retoma.
4. `sh scripts/render.sh <ID> 18`. El vídeo se registra solo.
5. **Mira `out/<ID>-hoja.jpg` y, aparte, el fotograma 0, el cambio de cada pose y el último.** Comprueba:
   - se entiende sin sonido en el primer segundo;
   - la cara de Yoni es siempre la misma y nada importante cae fuera de la zona segura;
   - el subtítulo no tapa caras y dice lo mismo que la voz;
   - pico por debajo de −1 dB y volumen medio entre −20 y −16 dB.
6. Nota de 0 a 10. Con 8 o más, copia el MP4 a `media/<AAAA-Wsemana>/<ID>-<titulo-corto>.mp4`, súbelo, comprueba con `curl -sI` que su
   dirección raw responde 200, ponla en «Enlace vídeo» y marca `Aprobado`. Si no, se rehace una vez; si sigue por debajo, `Cambios` con el motivo.

**Si faltan poses o voces y no hay forma de generarlas** (en la nube no hay ChatGPT), no se improvisa: se apunta en la nota y se pasa al
siguiente guion que use material ya hecho.

**Recursos de la plantilla** (`guiones/V02.json`, `V03.json` y `V04.json` son ejemplos): `contador` dibuja una cifra que escala («FOTO 312»), `anda` mueve la calle, `yoniX` y `otroX` separan a los
personajes para que ninguna mano tape una cara, y `cam: "pie"` enseña el zapato. Si una frase nombra un objeto, se ve el objeto.
