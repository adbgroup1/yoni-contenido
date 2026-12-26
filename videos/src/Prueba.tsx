import React from "react";
import { Efectos, Lienzo, Musica, Persona, Voz, Yoni } from "./yoni";
import voz from "../public/voz/PRUEBA/voz.json";
// Prueba de mezcla: voz, música que se agacha, pausa muda y remate.
const s = (id: string) => voz.escenas.find((e) => e.id === id)!;
const A = 0.1, B = A + s("a").segundos + 0.15, C = B + s("b").segundos + 0.1, D = C + 1.2, FIN = D + s("d").segundos + 0.5;
export const PRUEBA_SEG = FIN;
export const Prueba: React.FC = () => (
  <>
    <Lienzo escenario="calle" camara={[{ en: 0 }, { en: C, x: 400, y: 900, zoom: 1.45, corte: true }, { en: D, corte: true }]} sacude={[D]}>
      <Persona quien="dani" x={800} escala={0.7} espejo pose={[{ en: 0, es: "quieto" }, { en: B, es: "senala" }]} habla={[{ en: B, es: true }, { en: C, es: false }]} animo="contento" />
      <Yoni x={360} escala={0.65} pose={[{ en: 0, es: "quieto" }, { en: D, es: "tumbado" }]} />
    </Lienzo>
    {(["a", "b", "d"] as const).map((k, i) => <Voz key={k} src={`voz/PRUEBA/${s(k).archivo}`} en={[A, B, D][i]} />)}
    <Musica pista="travesura" habla={[[A, A + s("a").segundos], [B, C - 0.1], [D, FIN - 0.5]]} calla={[[C, D]]} />
    <Efectos lista={[{ en: B, es: "entra" }, { en: C, es: "rayon" }, { en: C + 0.5, es: "parpadeo" }, { en: D, es: "golpe" }]} />
  </>
);
