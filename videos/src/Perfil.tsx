import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont } from "@remotion/google-fonts/GochiHand";
import { C, CaretaYoni, Persona, Yoni } from "./yoni";
loadFont("normal", { weights: ["400"], subsets: ["latin"] });
// Imágenes de los perfiles. El avatar cabe entero en un círculo. En la portada de YouTube solo se ve siempre el centro (1235×338).
export const Avatar: React.FC = () => <AbsoluteFill style={{ background: C.amarillo }}><svg viewBox="0 0 1080 1080" width="100%" height="100%"><g transform="translate(552 940) scale(1.5)">
  <path d="M-150 140 L-150 40 Q-140 -20 -60 -24 L60 -24 Q140 -20 150 40 L150 140 Z" fill={C.rojo} stroke={C.tinta} strokeWidth={26} strokeLinejoin="round" /><CaretaYoni /></g></svg></AbsoluteFill>;
const Fila: React.FC<{ s: number }> = ({ s }) => <>
  <Persona quien="marta" x={-820 * s} y={0} escala={0.62 * s} mov="ninguno" pose="cruzados" /><Persona quien="dani" x={-540 * s} y={0} escala={0.62 * s} mov="ninguno" pose="senala" animo="contento" />
  <Yoni x={0} y={0} escala={0.62 * s} mov="ninguno" pose="quieto" />
  <Persona quien="madre" espejo x={530 * s} y={0} escala={0.62 * s} mov="ninguno" pose="llamada" /><Persona quien="jefe" x={830 * s} y={0} escala={0.62 * s} mov="ninguno" pose="jarras" /></>;
export const Portada: React.FC<{ w: number; h: number; s: number }> = ({ w, h, s }) => <AbsoluteFill style={{ background: "#A9D8EA" }}><svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%">
  <rect x={-20} y={h / 2 + 160 * s} width={w + 40} height={h} fill="#CFCAC0" stroke={C.tinta} strokeWidth={9} /><g transform={`translate(${w / 2} ${h / 2 + 165 * s})`}><Fila s={s * 0.62} /></g></svg></AbsoluteFill>;
