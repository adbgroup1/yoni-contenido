# Poses y fondos

Los dibuja en la nube el agente de dibujo (skill `yoni-dibujo`), los lunes. Aquí se ve qué hay y se pide lo que falta.

## Lo que hay

| Carpeta | Poses |
|---|---|
| Yoni `calle` | saluda, camina, movil (al oído), zapato (agachado), quieto, planta (escondido detrás de una maceta) |
| Yoni `fiesta` | vaso, abrazo, nuca, ofrece (tiende un móvil), mira (un móvil), boda (corbata y ramo) |
| Yoni `peluqueria` | entero, corte1, corte1-pulgar, corte2, corte2-pulgar, hundido (sentado, con capa de peluquería: solo sirve allí) |
| Yoni `base` | quieto, hombros, pulgar, llama, panico, sofa |
| Yoni `mojado` (lluvia) | quieto, doblada (careta algo doblada), muy-doblada, encogido (se abraza de frío), arriba (mira arriba, palma abierta), movil (Canva `MAHfCP0R6Y4`) |
| `vecino` (señor con bigote, voz del vecino) | camina, saluda, saluda-habla, senala, espera, espera-habla |
| `colega` (rubio, camisa hawaiana, voz del colega) | alegre, alegre-habla, abrazo, cruzado, cruzado-habla, movil |
| `peluquera` | corta-a, corta-b, habla, espejo, agenda, orgullo |
| `marta` (melena negra, sudadera morada, voz de marta) | quieta, habla, movil, paraguas, senala, cruzada |
| Fondos | peluqueria, calle-acera, fiesta-piso, **calle-lluvia** (portal, charcos; Canva `MAHfCCkN8H8`), **salon** (sofá verde de frente, de noche; Canva `MAHfB4FnAic`) |

`reparto.yoni` admite una sola carpeta por vídeo. Las parejas se pueden mezclar: el colega puede salir en la calle y el vecino, en la fiesta.

## Peticiones

| Fecha | Para qué idea | Poses o fondo | Estado |
|---|---|---|---|
| 28 dic 2026 | V07 Llueve y eres de cartón | **Yoni mojado (6):** quieto con gotas, careta algo doblada, careta muy doblada, caminando encogido, mirando arriba, mirando un móvil. **Marta (6):** quieta, habla, móvil, paraguas, señala, brazos cruzados. **Fondo:** calle con portal y cielo gris | Hecho |
| 28 dic 2026 | V06 «Ya salgo», desde el sofá | **Fondo:** salón de casa con un sofá (el único interior que hay es una fiesta, y la pose `base/sofa` queda sentada en el aire) | Hecho |
| 28 dic 2026 | Reserva: cualquier idea de comida o cañas | **Yoni bar (6):** asiente, se ríe falso con la mano en la tripa, brazos caídos de derrota, manos en la cabeza, se despide con la mano, paga con una tarjeta. **Fondo:** interior de un bar español, con barra y taburetes | Pendiente |

## Bloqueo de descarga (28 dic 2026)

La petición del bar sigue `Pendiente`: los dibujos están hechos en Canva, pero no se han podido bajar. Error exacto:

```
curl: (22) The requested URL returned error: 403
export-download.canva.com:443 — connect_rejected, HTTP 403 (this session's network settings don't allow this host)
```

- **Qué falta:** permitir `export-download.canva.com` en la red del entorno de la nube (lo hace Andrés).
- **No hay que volver a generarlos de entrada:** hoja de Yoni `bar`, Canva `MAHfCAd_VCw`; fondo `bar`, Canva `MAHfCL370mY`. Con la red abierta, se sigue
  desde el paso 3 de la skill.
- **Vistos solo en miniatura, falta mirarlos enteros:** Yoni parece el de siempre y están las seis poses (asiente sale con el pulgar arriba). A
  revisar: una mancha oscura en el jersey, junto a la mano de la tripa (pose 2), y el suelo del fondo, que empieza al 60 % y no al 78 % (en `salon` está
  parecido).
