// Marcas dibujadas alrededor de la cabeza (origen = unión con el cuello; la careta va de y = -490 a 0).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./paleta";
const l = { fill: "none", stroke: C.tinta, strokeWidth: 20, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export type NombreMarca = "ninguna" | "asiente" | "niega" | "espera" | "agotado" | "alegria" | "sudor" | "enfado" | "susto" | "duda" | "sueno" | "amor" | "idea" | "mareo";
export const Marca: React.FC<{ n: NombreMarca }> = ({ n }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps; const pulso = 1 + 0.06 * Math.sin(t * 9);
  switch (n) {
    case "asiente": return <path d="M-90 -545 q38 34 76 4 M22 -556 q38 34 76 4" {...l} />;
    case "niega": return <path d="M-292 -330 q-36 62 0 124 M-334 -312 q-26 44 0 88 M268 -330 q36 62 0 124 M310 -312 q26 44 0 88" {...l} />;
    case "espera": return <g fill={C.tinta}>{[0, 1, 2].map((i) => (t * 2.2) % 4 > i + 0.4 && <circle key={i} cx={285 + i * 58} cy={-260} r={15} />)}</g>;
    case "agotado": return <path d="M-270 -120 l-8 66 M-316 -150 l-8 52 M268 -110 l8 66 M314 -140 l8 52" {...l} />;
    case "alegria": return <g transform={`translate(0 -250) scale(${pulso}) translate(0 250)`}><path d="M-190 -500 l-42 -52 M-70 -550 l-18 -64 M70 -560 l14 -64 M200 -500 l44 -48" {...l} /></g>;
    case "sudor": return <g transform={`translate(0 ${((t * 70) % 60)})`}><path d="M262 -420 q-34 54 0 72 q34 -18 0 -72 M-272 -360 q-30 48 0 64 q30 -16 0 -64" fill="#7CC0E8" stroke={C.tinta} strokeWidth={12} /></g>;
    case "enfado": return <g transform={`translate(262 -470) scale(${pulso})`}><path d="M-34 -12 q24 0 24 -26 M12 -38 q0 26 26 26 M38 12 q-26 0 -26 26 M-10 38 q0 -26 -24 -26" {...l} stroke={C.rojo} /></g>;
    case "susto": return <g transform={`translate(0 -250) scale(${pulso}) translate(0 250)`}><path d="M-300 -430 l-62 -34 M-316 -340 l-70 -8 M282 -430 l62 -34 M298 -340 l70 -8 M-20 -560 l0 -72" {...l} /></g>;
    case "duda": return <g transform={`translate(292 -440) rotate(${8 * Math.sin(t * 4)})`}><path d="M-30 -40 q2 -44 38 -42 q42 4 34 44 q-6 26 -34 38 l0 26" {...l} strokeWidth={24} /><circle cx={8} cy={66} r={15} fill={C.tinta} /></g>;
    case "sueno": return <g>{[0, 1, 2].map((i) => { const k = ((t * 0.5 + i / 3) % 1); const e = 0.6 + k * 0.8; return <path key={i} transform={`translate(${240 + k * 130} ${-400 - k * 200}) scale(${e})`} opacity={k > 0.88 ? 0 : 1} d="M-26 -26 L26 -26 L-26 26 L26 26" {...l} />; })}</g>;
    case "amor": return <g>{[0, 1, 2].map((i) => { const k = ((t * 0.6 + i / 3) % 1); return <path key={i} transform={`translate(${[-262, 262, 330][i]} ${-380 - k * 190}) scale(${0.7 + k * 0.5})`} opacity={k > 0.88 ? 0 : 1} d="M0 34 C-60 -8 -34 -50 0 -18 C34 -50 60 -8 0 34 Z" fill={C.rojo} stroke={C.tinta} strokeWidth={12} />; })}</g>;
    case "idea": return <g transform={`translate(0 -640) scale(${pulso})`}><path d="M-46 -20 a46 46 0 1 1 92 0 q0 28 -24 48 l0 26 l-44 0 l0 -26 q-24 -20 -24 -48 Z" fill={C.amarillo} stroke={C.tinta} strokeWidth={15} strokeLinejoin="round" /></g>;
    case "mareo": return <g transform={`translate(0 -560) scale(1 .4) rotate(${t * 200})`}>{[0, 120, 240].map((a) => <circle key={a} cx={190 * Math.cos((a * Math.PI) / 180)} cy={190 * Math.sin((a * Math.PI) / 180)} r={22} fill={C.amarillo} stroke={C.tinta} strokeWidth={12} />)}</g>;
    default: return null;
  }
};
