---
name: yoni-guion
description: Agente 2 de Yoni. Convierte las tres mejores ideas de la semana en guiones guiones/<ID>.json que pasan el control y llegan a 8.
---
# Agente 2 · Guion

1. Lee `GUIA.md`, `investigacion/RADAR.md` y las filas `Idea`. Elige hasta 3 que no repitan situación ni remate **y que se puedan hacer con las poses y
   fondos que existen** (`investigacion/POSES.md`). Mira las imágenes antes de escribir. Si hay ya 3 en `Guion` o `Aprobado`, no escribas más.
   Mejor un guion bueno que tres justos.
2. Escribe `videos/guiones/<ID>.json` tomando `V01.json` como modelo: `titulo`, `serie`, `APUESTA`, `fondo`, `reparto`, `tomas` y `planos`.
3. **Cómo se escribe un «Por dentro»:**
   - Abre con la pregunta incómoda, ya empezada. Sin presentación.
   - Yoni piensa «no» y su cuerpo dice que sí. Tres intentos de arreglarlo, cada uno peor.
   - La derrota se nota en un dato concreto («le he dejado cinco de propina»), no en una explicación.
   - El remate contradice la frase anterior y enlaza con el principio.
   - Frases de menos de 10 palabras. Léelas en alto: si suenan a anuncio, fuera.
   - Cada frase es `[id, texto, tono]`; el tono, en inglés y corto (`whispering, panicking`), solo lo usa la voz. Al otro personaje, 3 o 4 frases;
     a Yoni, 9 o 10. `archivo`: `../media/voz-bruta/<id en minúsculas>-<quien>.mp3`. Yoni lleva `"dentro": true`.
   - Los números, con letras.
   - **Voces variadas:** la de Yoni es siempre la misma. Cada otro personaje lleva en su toma `"voz": "<nombre exacto>"`, elegida de su lista en
     `videos/voces.json` según el carácter de la escena, y distinta de las de los 3 vídeos anteriores (lo comprueba `control.mjs`). Alterna también quién
     sale con él (hay vecino, colega, marta, madre, jefe y peluquera) y el tono con el que piensa Yoni: no siempre agobiado; también digno, optimista o resignado.
4. Pide pocas poses: 6 de Yoni y 6 del otro personaje. Mira antes `videos/public/sprites/`.
5. Puntúa de 0 a 10 gancho, identificación, escalada, remate y ganas de mandarlo. La nota es la **más baja** de las cinco. Menos de 8: se rehace.
6. `cd videos && node scripts/control.mjs <ID>` tiene que salir en verde. En la nube fallará solo
   por la voz, que aún no existe: es normal. Luego, estado `Guion`.

**Contador:** si la gracia es una cifra que sube (serie «Solo una»), pon `"contador": "FOTO 40"` en los planos donde cambia, y que coincida con lo que se dice. Ejemplo: `guiones/V04.json`.
