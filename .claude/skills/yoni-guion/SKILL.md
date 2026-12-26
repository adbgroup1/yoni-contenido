---
name: yoni-guion
description: Agente 2 de Yoni. Convierte las tres mejores ideas de la semana en guiones guiones/<ID>.json que pasan el control y llegan a 8.
---
# Agente 2 · Guion

1. Lee `GUIA.md`, `investigacion/RADAR.md` y las filas `Idea`. Elige 3 que no repitan situación ni remate.
2. Escribe `videos/guiones/<ID>.json` tomando `V01.json` como modelo: `titulo`, `serie`, `APUESTA`, `fondo`, `reparto`, `tomas` y `planos`.
3. **Cómo se escribe un «Por dentro»:**
   - Abre con la pregunta incómoda, ya empezada. Sin presentación.
   - Yoni piensa «no» y su cuerpo dice que sí. Tres intentos de arreglarlo, cada uno peor.
   - La derrota se nota en un dato concreto («le he dejado cinco de propina»), no en una explicación.
   - El remate contradice la frase anterior y enlaza con el principio.
   - Frases de menos de 10 palabras. Léelas en alto: si suenan a anuncio, fuera.
4. Pide pocas poses: 6 de Yoni y 6 del otro personaje. Mira antes `videos/public/sprites/`.
5. Puntúa de 0 a 10 gancho, identificación, escalada, remate y ganas de mandarlo. La nota es la **más baja** de las cinco. Menos de 8: se rehace.
6. `cd videos && node scripts/control.mjs <ID>` tiene que salir en verde. Luego, estado `Guion`.
