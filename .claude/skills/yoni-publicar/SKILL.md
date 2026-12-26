---
name: yoni-publicar
description: Agente 4 de Yoni. Programa en Metricool los vídeos aprobados, solo en las cuentas de Yoni, y comprueba que han quedado bien.
---
# Agente 4 · Publicar

1. **Primero, las cuentas.** `getBrandSettings` con `blogId` 9292355. Tienen que ser TikTok e Instagram @yonidelcarton, YouTube
   `UCRqTG9JhHHBCxw-lq8ArlFA` y la página de Facebook «Yoni del Cartón». Si algo no coincide, **para y avisa**.
2. Coge solo filas `Aprobado`. En Notion, `Cambios` y `Descartado` de Andrés mandan siempre.
3. Tres por semana: martes, jueves y domingo. La hora, la mejor que dé `getBestTimeToPostByNetwork`; sin datos, las 20:30 de Madrid.
4. **Texto:** una frase que complete la situación, sin explicar el chiste, y de 2 a 4 etiquetas. Sin enlaces y sin vender nada.
5. Reel, Short, TikTok y reel de Facebook con el mismo vídeo. Marca el contenido como generado con IA donde la red lo pida.
6. Lee después lo programado con `getScheduledPosts`: cuenta, hora, texto y vídeo. Solo entonces, `Programado`.

**Enlace del vídeo:** copia el MP4 a `media/<año>-W<semana>/`, súbelo a `main` y usa su dirección de `raw.githubusercontent.com`.
Metricool guarda su propia copia: compara su `shasum` con el original. Antes de programar, `getScheduledPosts` para no duplicar.
