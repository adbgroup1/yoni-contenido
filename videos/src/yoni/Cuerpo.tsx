// Esqueleto común de Yoni y de los secundarios. Todo en unidades propias (Yoni entero mide unas 1.000) y con el
// origen en el suelo, entre los pies. Los pies se apoyan solos en el suelo sea cual sea la pose.
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MOVIMIENTOS, NombreMov, NombrePose, POSES, Pose, mezcla } from "./poses";
import { C } from "./paleta";
import { OBJETOS, NombreObjeto } from "./objetos";

export type Paso<T> = { en: number; es: T };
export type Linea<T> = T | Paso<T>[]; // un valor fijo, o cambios con su segundo: [{en: 0, es: "quieto"}, …]
const G = 24;
const rad = (g: number) => (g * Math.PI) / 180;

export const enLinea = <T,>(l: Linea<T> | undefined, t: number, defecto: T): T => {
  if (l === undefined) return defecto;
  if (!Array.isArray(l)) return l;
  let r = defecto;
  for (const x of l as Paso<T>[]) if (t >= x.en) r = x.es;
  return r;
};

export const usePose = (pose: Linea<NombrePose> = "quieto", mov: Linea<NombreMov> = "respira", ajuste: Partial<Pose> = {}): Pose => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  let r: Pose;
  if (Array.isArray(pose)) {
    const orden = [...pose].sort((a, b) => a.en - b.en);
    r = POSES[orden[0].es];
    for (const x of orden.slice(1)) {
      if (t < x.en) break;
      r = mezcla(r, POSES[x.es], spring({ frame: f - Math.round(x.en * fps), fps, config: { damping: 13, stiffness: 190, mass: 0.6 } }));
    }
  } else r = POSES[pose];
  r = { ...r };
  const suma = (d: Partial<Pose>, k: number) => {
    for (const c of Object.keys(d) as (keyof Pose)[]) r[c] += (d[c] ?? 0) * k;
  };
  if (Array.isArray(mov)) {
    mov.forEach((x, i) => {
      const fin = mov[i + 1]?.en ?? Infinity;
      const k = Math.min(1, Math.max(0, (t - x.en) / 0.15 + (x.en === 0 ? 1 : 0))) * (1 - Math.min(1, Math.max(0, (t - fin) / 0.15)));
      if (k > 0) suma(MOVIMIENTOS[x.es](Math.max(0, t - x.en)), k);
    });
  } else suma(MOVIMIENTOS[mov](t), 1);
  suma(ajuste, 1);
  return r;
};

type Medidas = { torsoW: number; torsoH: number; brazo: number; pierna: number; cuello: number };
export const M_YONI: Medidas = { torsoW: 166, torsoH: 250, brazo: 100, pierna: 104, cuello: 44 };
export const M_OTROS: Medidas = { torsoW: 200, torsoH: 330, brazo: 142, pierna: 158, cuello: 44 };
export type Ropa = "sudadera" | "camiseta" | "pijama" | "traje" | "jersey";

const extremidad = (x: number, y: number, lado: number, a1: number, a2: number, l: number) => {
  const cx = x + lado * Math.sin(rad(a1)) * l, cy = y + Math.cos(rad(a1)) * l;
  const mx = cx + lado * Math.sin(rad(a1 + a2)) * l, my = cy + Math.cos(rad(a1 + a2)) * l;
  return { cx, cy, mx, my, a: a1 + a2 };
};

const Mano: React.FC<{ x: number; y: number; a: number; lado: number; color: string }> = ({ x, y, a, lado, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${-lado * a})`} stroke={C.tinta} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-20 -6 L-22 18 M0 8 L0 34 M20 -6 L22 18" fill="none" strokeWidth={15} />
    <circle r={20} fill={color} />
  </g>
);

export const Cuerpo: React.FC<{
  p: Pose; m: Medidas; x: number; y: number; escala: number; espejo?: boolean; ropa: Ropa; color: string; colorPierna?: string; piel: string;
  manoI?: NombreObjeto; manoD?: NombreObjeto; dosManos?: React.ReactNode; brazosDetras?: boolean; espalda?: React.ReactNode; children: React.ReactNode;
}> = ({ p, m, x, y, escala, espejo, ropa, color, colorPierna, piel, manoI, manoD, dosManos, brazosDetras, espalda, children }) => {
  const cad = m.torsoW * 0.26;
  const pi = extremidad(-cad, 0, -1, p.pi1, p.pi2, m.pierna);
  const pd = extremidad(cad, 0, 1, p.pd1, p.pd2, m.pierna);
  const cadera = -Math.max(pi.my, pd.my, 24) - 12; // apoya el pie más bajo en el suelo
  const w = m.torsoW / 2, h = m.torsoH;
  const bi = extremidad(-w + 6, -h + 34, -1, p.bi1, p.bi2, m.brazo * p.biL);
  const bd = extremidad(w - 6, -h + 34, 1, p.bd1, p.bd2, m.brazo * p.bdL);
  const linea = { fill: "none", stroke: C.tinta, strokeWidth: G, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const ObjI = manoI ? OBJETOS[manoI] : null, ObjD = manoD ? OBJETOS[manoD] : null;
  const manga = (x0: number, y0: number, b: typeof bi) => (
    <>
      <path d={`M${x0} ${y0} L${b.cx} ${b.cy} L${b.mx} ${b.my}`} {...linea} strokeWidth={G + 24} />
      <path d={`M${x0} ${y0} L${b.cx} ${b.cy} L${b.mx} ${b.my}`} {...linea} stroke={color} strokeWidth={G} />
    </>
  );
  const brazos = (
    <g>
      {manga(-w + 6, -h + 34, bi)}
      {manga(w - 6, -h + 34, bd)}
      {ObjI && <g transform={`translate(${bi.mx} ${bi.my})${espejo ? " scale(-1 1)" : ""}`}><ObjI /></g>}
      {ObjD && <g transform={`translate(${bd.mx} ${bd.my})${espejo ? " scale(-1 1)" : ""}`}><ObjD /></g>}
      <Mano x={bi.mx} y={bi.my} a={bi.a} lado={-1} color={piel} />
      <Mano x={bd.mx} y={bd.my} a={bd.a} lado={1} color={piel} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${espejo ? -escala : escala} ${escala})`}>
      <g transform={`translate(${p.dx} ${-p.sube}) rotate(${p.giro}) scale(${2 - p.aplasta} ${p.aplasta}) translate(0 ${cadera})`}>
        {[{ q: pi, s: -1, pie: p.pieI }, { q: pd, s: 1, pie: p.pieD }].map(({ q, s, pie }) => (
          <g key={s}>
            {colorPierna && <path d={`M${s * cad} -10 L${q.cx} ${q.cy} L${q.mx} ${q.my}`} {...linea} strokeWidth={G + 22} />}
            <path d={`M${s * cad} -10 L${q.cx} ${q.cy} L${q.mx} ${q.my}`} {...linea} stroke={colorPierna ?? C.tinta} strokeWidth={colorPierna ? G : G} />
            <path d={`M${q.mx} ${q.my} l${s * Math.max(-1, Math.min(1, pie)) * 46} 0`} {...linea} />
          </g>
        ))}
        <g transform={`rotate(${p.inclina})`}>
          {espalda}
          {brazosDetras && brazos}
          <path d={`M-18 ${-h + 6} L-18 ${-h - m.cuello - 20} M18 ${-h + 6} L18 ${-h - m.cuello - 20}`} {...linea} />
          <rect x={-w} y={-h} width={m.torsoW} height={h} rx={16} fill={color} stroke={C.tinta} strokeWidth={G} strokeLinejoin="round" />
          {ropa === "sudadera" && <path d={`M${-w * 0.52} ${-h * 0.14} L${-w * 0.36} ${-h * 0.42} L${w * 0.36} ${-h * 0.42} L${w * 0.52} ${-h * 0.14} M-20 ${-h + 22} l-4 52 M20 ${-h + 22} l4 44`} {...linea} strokeWidth={11} />}
          {ropa === "pijama" && <path d={[0.25, 0.5, 0.75].map((k) => `M${-w + 14} ${-h * k} L${w - 14} ${-h * k}`).join(" ")} {...linea} stroke={C.blanco} strokeWidth={16} />}
          {ropa === "traje" && (
            <g>
              <path d={`M-34 ${-h + 12} L0 ${-h * 0.58} L34 ${-h + 12} Z`} fill={C.blanco} stroke={C.tinta} strokeWidth={10} strokeLinejoin="round" />
              <path d={`M-11 ${-h + 14} L11 ${-h + 14} L16 ${-h * 0.42} L0 ${-h * 0.32} L-16 ${-h * 0.42} Z`} fill={C.rojo} stroke={C.tinta} strokeWidth={9} strokeLinejoin="round" />
            </g>
          )}
          {ropa === "jersey" && <path d={`M${-w + 14} ${-34} L${w - 14} ${-34} M-34 ${-h + 14} Q0 ${-h + 44} 34 ${-h + 14}`} {...linea} strokeWidth={11} />}
          <g transform={`translate(0 ${-h - m.cuello}) rotate(${p.cabeza})`}>{children}</g>
          {!brazosDetras && brazos}
          {dosManos && <g transform={`translate(${(bi.mx + bd.mx) / 2} ${(bi.my + bd.my) / 2})${espejo ? " scale(-1 1)" : ""}`}>{dosManos}</g>}
        </g>
      </g>
    </g>
  );
};
