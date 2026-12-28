---
name: yoni-dibujo
description: Agente de dibujo de Yoni. Dibuja con el conector de Canva las poses y fondos pendientes en investigacion/POSES.md, los recorta, los mira y los deja en la biblioteca.
---
# Agente · Dibujo

Dibuja en la nube, sin ChatGPT ni Chrome. Canva tiene un cupo mensual de IA compartido con toda la cuenta: **6 imágenes por turno como mucho** y, si
dice que no queda cupo (`exceeded your credit quota`, o en la nube el error `must have required property 'jobId'`), **no se reintenta**: se apunta en `POSES.md` y se termina. Nunca se compra nada ni se cambia de plan.

1. Lee `GUIA.md` (imagen y sonido) y `investigacion/POSES.md`. Coge las peticiones `Pendiente`: **2 como mucho**, antes las de una idea concreta (V09…) que las de «Reserva». Si no
   hay ninguna, dilo en una línea y termina. Mira antes qué existe en `videos/public/sprites/` y `fondos/`: lo que ya hay no se redibuja.
   **Antes de dibujar, la red:** `curl -sS -o /dev/null https://export-download.canva.com/`. Si dice `CONNECT tunnel failed` o que la red no permite
   ese dominio, no generes nada (gastaría cupo): dilo en una línea y termina. Lo abre Andrés en el entorno. Un 403 de Canva, sin eso, es normal.
2. **Generar** (`generate-image`, una imagen por hoja o fondo, siempre con referencia; después `get-generate-image-job` hasta `SUCCESS`):

   | Qué | `aspectRatio` | Referencia (`imageReferences`, tipo `MEDIA`) |
   |---|---|---|
   | Hoja de Yoni | `LANDSCAPE_3_2` | `MAHfCP0R6Y4` |
   | Hoja de otro personaje | `LANDSCAPE_3_2` | su propia hoja si ya existe; si es nuevo, la de Marta |
   | Fondo | `PORTRAIT_9_16` | `MAHfCCkN8H8` |

   Una hoja que no esté en Canva se sube con `upload-asset-from-url` y su dirección raw de GitHub (`media/chatgpt/<hoja>.png`).
   El encargo va en inglés y dice siempre:
   - *Same cartoon style as the reference: very thick uniform black outlines, flat colours, white oval eyes without pupils, no shadows, no text.*
   - Hoja: *character sheet, 3 columns x 2 rows, six full-body figures, same size, wide empty gaps between them, flat pure chroma green #00FF00
     background edge to edge.* Y las seis poses, numeradas. Nada verde en la ropa ni en los objetos.
   - Yoni: *exactly the same character as the reference: cardboard mask, zigzag on the forehead, small calm smile that never changes, red sweater,
     black trousers, black gloves.* La boca nunca se abre. Los otros personajes miran a la izquierda, y si hablan llevan una pose con la boca abierta.
   - Fondo: *seen straight from the front, floor starts at 78% of the height, empty space in the centre, no people.*
3. **Bajarla entera.** La miniatura no vale. Se usa siempre el mismo lienzo, `DAHfB8F4llY` (página 2, fondos de 944 × 1680; página 3, hojas de
   1536 × 1024): `read-design` con `open_transaction: true` y `filter: {"fields": ["page_metadata"]}`; después, `edit-design-v2` con `page_index` y
   `const ops = []; const p = describe_page(); if (p) ops.push(set_background({page_id: p.page_id, media_id: "<ID>"})); return ops;`; luego
   `finalize: "commit"` y `export-design` en `png` con esa página. Baja el enlace con `curl` copiándolo entero, sin cambiar una letra, y comprueba
   con PIL el tamaño. No toques ningún otro diseño de la cuenta.
4. **Guardar.** Hoja: `media/chatgpt/<nombre>.png` y, desde `videos/`, `python3 scripts/sprites.py ../media/chatgpt/<nombre>.png <carpeta> 3 2 <seis
   nombres>` (`--color` si no es Yoni). Fondo: `media/chatgpt/fondo-<nombre>.png` y `videos/public/fondos/<nombre>.png`.
5. **Mirar.** Pega las seis poses sobre un color vivo en una sola imagen y ábrela. Tiene que haber seis figuras enteras, sin bordes verdes ni trozos
   sueltos; Yoni, con su cara de siempre; manos y objetos, bien hechos; y cada pose, la que se pidió. Compara con una hoja antigua. Si falla algo, se
   repite una vez diciendo qué corregir. Si sigue mal, no se guarda: se apunta por qué.
6. **Voz.** Un personaje nuevo que habla necesita su lista `voces` en `videos/voces.json` (`madre` ya la tiene). Si no la tiene, dilo en `POSES.md`: no elijas tú una.
7. **Apuntar.** En `POSES.md`: poses y fondos nuevos en «Lo que hay», con su ID de Canva, y la petición en `Hecho`. En Notion, en la fila de esa idea, añade a la
   «Nota»: «Dibujos listos». No cambies el Estado. Commit y push.
