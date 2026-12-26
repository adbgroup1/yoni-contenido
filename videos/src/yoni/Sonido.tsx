// Sonido: la voz manda, la música se agacha cuando alguien habla y se corta en seco en las pausas.
import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import niveles from "./niveles.json";
export type Pista = keyof typeof niveles.musica; export type Efecto = keyof typeof niveles.sfx;
export type Tramo = [number, number]; // segundos
const gana = (tiene: number, quiere: number, tope = 1) => Math.min(tope, 10 ** ((quiere - tiene) / 20));
const MUSICA = -29, MUSICA_CON_VOZ = -37, EFECTO = -21, PICO = -9; // ningún efecto pasa de PICO, aunque se le suba la fuerza
// // la voz va sobre -18
export const Musica: React.FC<{ pista: Pista; habla?: Tramo[]; calla?: Tramo[]; nivel?: number }> = ({ pista, habla = [], calla = [], nivel = 1 }) => {
  const { fps, durationInFrames: d } = useVideoConfig(), n = niveles.musica[pista];
  return <Audio src={staticFile(n.archivo)} loop loopVolumeCurveBehavior="extend" volume={(f) => {
    const t = f / fps; if (calla.some(([a, b]) => t >= a && t < b)) return 0;
    const cerca = Math.max(0, ...habla.map(([a, b]) => interpolate(t, [a - 0.15, a, b, b + 0.3], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
    return gana(n.db, MUSICA + (MUSICA_CON_VOZ - MUSICA) * cerca) * nivel * interpolate(f, [d - 4, d - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }} />;
};
/** Un efecto, o varios: [{ en: 1.2, es: "pop" }]. fuerza en dB de más o de menos. */
export const Efectos: React.FC<{ lista: { en: number; es: Efecto; fuerza?: number }[] }> = ({ lista }) => {
  const { fps } = useVideoConfig();
  return <>{lista.map((e, i) => <Sequence key={i} from={Math.round(e.en * fps)} layout="none"><Audio src={staticFile(niveles.sfx[e.es].archivo)} volume={gana(niveles.sfx[e.es].db, EFECTO + (e.fuerza ?? 0), Math.min(3, 10 ** ((PICO - niveles.sfx[e.es].pico) / 20)))} /></Sequence>)}</>;
};
export const Voz: React.FC<{ src: string; en: number }> = ({ src, en }) => { const { fps } = useVideoConfig(); return <Sequence from={Math.round(en * fps)} layout="none"><Audio src={staticFile(src)} /></Sequence>; };
