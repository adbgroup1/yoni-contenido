// Lienzo: fondo, escenario, cámara y temblor de rotulador. Dentro va SVG en 1080×1920.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/GochiHand";
import { ESCENARIOS, NombreEscenario, colorFondo } from "./escenarios";
import { Fondo } from "./paleta";
loadFont("normal", { weights: ["400"], subsets: ["latin"] });

export type Toma = { en: number; x?: number; y?: number; zoom?: number; corte?: boolean }; // punto al que mira la cámara
export const Lienzo: React.FC<{ escenario?: NombreEscenario; fondo?: Fondo; camara?: Toma[]; sacude?: number[]; children?: React.ReactNode }> = ({ escenario = "liso", fondo, camara = [], sacude = [], children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const E: { Detras: React.FC; Delante?: React.FC } = ESCENARIOS[escenario];
  let cx = 540, cy = 960, z = 1;
  for (const c of camara) {
    if (t < c.en) break;
    const k = c.corte || c.en === 0 ? 1 : spring({ frame: f - Math.round(c.en * fps), fps, config: { damping: 18, stiffness: 120, mass: 0.7 } });
    cx += ((c.x ?? 540) - cx) * k; cy += ((c.y ?? 960) - cy) * k; z += ((c.zoom ?? 1) - z) * k;
  }
  let sx = 0, sy = 0;
  for (const s of sacude) { const d = t - s; if (d >= 0 && d < 0.45) { const a = 26 * (1 - d / 0.45); sx += a * Math.sin(d * 90); sy += a * Math.cos(d * 74); } }
  return (
    <AbsoluteFill style={{ backgroundColor: colorFondo(escenario, fondo) }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <defs>
          <filter id="rotulador" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency={0.011} numOctaves={1} seed={1 + (Math.floor(f / 5) % 3)} />
            <feDisplacementMap in="SourceGraphic" scale={9} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#rotulador)">
          <g transform={`translate(${540 + sx} ${960 + sy}) scale(${z}) translate(${-cx} ${-cy})`}>
            <E.Detras />
            {children}
            {E.Delante && <E.Delante />}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
