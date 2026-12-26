// Secundarios: mismo esqueleto, cabeza pequeña, un solo rasgo. Ellos sí hablan (habla=true mueve la boca) y tienen cejas.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./paleta";
import { Cuerpo, Linea, M_OTROS, Ropa, usePose, enLinea } from "./Cuerpo";
import { NombreMov, NombrePose, Pose } from "./poses";
import { NombreObjeto } from "./objetos";

export const REPARTO = {
  dani: { ropa: "camiseta" as Ropa, color: C.amarillo, pelo: "pua", tono: "#3A2A1C" },
  marta: { ropa: "jersey" as Ropa, color: C.verde, pelo: "melena", tono: "#8A4B2A" },
  madre: { ropa: "jersey" as Ropa, color: C.morado, pelo: "mono", tono: "#5A4636" },
  jefe: { ropa: "traje" as Ropa, color: C.grisOscuro, pelo: "calvo", tono: "#8D877D" },
  gente: { ropa: "camiseta" as Ropa, color: C.gris, pelo: "nada", tono: C.grisOscuro },
};
export type NombrePersona = keyof typeof REPARTO;
export type Animo = "normal" | "contento" | "enfadado" | "triste" | "sorpresa";

const Pelo: React.FC<{ tipo: string; tono: string; detras?: boolean }> = ({ tipo, tono, detras }) => {
  const e = { fill: tono, stroke: C.tinta, strokeWidth: 16, strokeLinejoin: "round" as const };
  if (detras) {
    if (tipo === "melena") return <path d="M-118 -110 C-140 -250 140 -250 118 -110 L138 60 L70 60 L70 -60 L-70 -60 L-70 60 L-138 60 Z" {...e} />;
    if (tipo === "mono") return <circle cx={0} cy={-228} r={50} {...e} />;
    return null;
  }
  if (tipo === "pua") return <path d="M-104 -124 L-96 -214 L-54 -176 L-28 -240 L8 -184 L46 -238 L60 -176 L104 -204 L102 -120 Q0 -196 -104 -124 Z" {...e} />;
  if (tipo === "melena") return <path d="M-108 -96 C-120 -220 120 -220 108 -96 Q70 -160 6 -164 Q-70 -160 -108 -96 Z" {...e} />;
  if (tipo === "mono") return <path d="M-100 -132 C-100 -218 100 -218 100 -132 Q0 -196 -100 -132 Z" {...e} />;
  if (tipo === "calvo") return <path d="M-100 -104 q-36 -6 -30 40 q18 8 34 0 Z M100 -104 q36 -6 30 40 q-18 8 -34 0 Z" {...e} />;
  return null;
};

export type PropsPersona = {
  quien: NombrePersona; x?: number; y?: number; escala?: number; espejo?: boolean; pose?: Linea<NombrePose>; mov?: Linea<NombreMov>;
  ajuste?: Partial<Pose>; animo?: Linea<Animo>; habla?: Linea<boolean>; manoI?: NombreObjeto; manoD?: NombreObjeto; color?: string;
};
export const Persona: React.FC<PropsPersona> = ({ quien, x = 800, y = 1380, escala = 0.8, espejo, pose, mov, ajuste, animo, habla, manoI, manoD, color }) => {
  const f = useCurrentFrame(); const t = f / useVideoConfig().fps;
  const r = REPARTO[quien]; const p = usePose(pose, mov, ajuste);
  const an = enLinea<Animo>(animo, t, "normal"), ha = enLinea<boolean>(habla, t, false);
  const abre = ha ? [6, 26, 14, 32, 10, 20][Math.floor(f / 3) % 6] : 0;
  const cj = { normal: 0, contento: 4, enfadado: 16, triste: -16, sorpresa: -10 }[an];
  const alza = an === "sorpresa" ? -14 : an === "contento" ? -8 : 0;
  const l = { fill: "none", stroke: C.tinta, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const dx = Math.max(-1, Math.min(1, p.miraX)) * 26, dy = Math.max(-1, Math.min(1, p.miraY)) * 16;
  return (
    <Cuerpo p={p} m={M_OTROS} x={x} y={y} escala={escala} espejo={espejo} ropa={r.ropa} color={color ?? r.color} piel={quien === "gente" ? C.papel : C.piel} manoI={manoI} manoD={manoD}>
      <Pelo tipo={r.pelo} tono={r.tono} detras />
      <circle cx={0} cy={-88} r={106} fill={quien === "gente" ? C.papel : C.piel} stroke={C.tinta} strokeWidth={24} />
      <Pelo tipo={r.pelo} tono={r.tono} />
      <g transform={`translate(${dx} ${dy})`}>
        <circle cx={-38} cy={-92} r={13} fill={C.tinta} /><circle cx={38} cy={-92} r={13} fill={C.tinta} />
        {quien !== "gente" && <path d={`M-60 ${-126 - cj + alza} L-20 ${-126 + cj + alza} M60 ${-126 - cj + alza} L20 ${-126 + cj + alza}`} {...l} strokeWidth={12} />}
        {ha ? <ellipse cx={0} cy={-38} rx={28} ry={abre} fill={C.tinta} stroke={C.tinta} strokeWidth={8} />
          : an === "sorpresa" ? <circle cx={0} cy={-38} r={16} fill={C.tinta} />
          : <path d={an === "enfadado" || an === "triste" ? "M-28 -30 Q0 -54 28 -30" : an === "contento" ? "M-34 -50 Q0 -8 34 -50" : "M-22 -40 L22 -40"} {...l} strokeWidth={13} />}
      </g>
    </Cuerpo>
  );
};
