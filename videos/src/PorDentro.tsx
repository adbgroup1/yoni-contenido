// Plantilla «Por dentro»: a Yoni le pasa algo incómodo; por fuera sonríe, por dentro oímos el pánico. Todo sale de guiones/<ID>.json.
import React from "react";
import { AbsoluteFill, Img, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import { Efecto, Efectos, Musica, Pista, Voz } from "./yoni";
const { fontFamily } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });
type Palabra = { t: string; inicio: number; fin: number };
export type Frase = { quien: string; texto: string; archivo: string; segundos: number; palabras: Palabra[] };
type Camara = "medio" | "pie" | "cara" | "ojo" | "mano" | "otro";
export type Plano = { contador?: string; voz?: string; antes?: number; despues?: number; seg?: number; cam: Camara; empuja?: number; yoni: string; yoniMov?: "asiente" | "tiembla" | "anda"; otro: string | [string, string]; otroMov?: "corta" | "anda"; otroDer?: boolean; anda?: boolean; otroX?: number; yoniX?: number; sfx?: [number, Efecto, number?][]; trozos?: boolean; sacude?: number; muda?: boolean; musica?: Pista };
export type Guion = { id: string; fondo: string; reparto: { yoni: string; otro: string }; suelo?: number; fondoAncho?: number; fondoY?: number; planos: Plano[] };
export const montar = (g: Guion, voz: Record<string, Frase>) => { let t = 0; return g.planos.map((p) => { const a = p.antes ?? 0.12, s = p.voz ? a + voz[p.voz].segundos + (p.despues ?? 0.12) : p.seg ?? 0.6, r = { ...p, en: t, hasta: t + s, habla: t + a }; t += s; return r; }); };
export const duracion = (g: Guion, voz: Record<string, Frase>) => montar(g, voz).at(-1)!.hasta;
const PUNTO: Record<Camara, [number, number, number]> = { medio: [540, 985, 1.02], cara: [400, 830, 2.05], ojo: [385, 800, 3.5], mano: [660, 880, 2.3], otro: [760, 960, 1.7], pie: [440, 1395, 2.7] };
/** Muñeco por poses: al cambiar de pose se aplasta y rebota; mientras, respira a saltos de dos fotogramas, como la animación de toda la vida. */
const Muneco: React.FC<{ carpeta: string; pose: string; x: number; y: number; k: number; desde: number; espejo?: boolean; mov?: string; bota?: number }> = ({ carpeta, pose, x, y, k, desde, espejo, mov, bota = 0 }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, dos = Math.floor(f / 2) * 2 / fps;
  const e = spring({ frame: f - Math.round(desde * fps), fps, config: { damping: 9, stiffness: 210, mass: 0.6 } }), golpe = 1 - e;
  let sy = 1 - 0.22 * golpe + 0.008 * Math.sin(dos * 3.2) + 0.035 * bota, rot = 0, dx = 0, dy = 0;
  if (mov === "asiente") { const n = Math.abs(Math.sin((t - desde) * 13)); sy -= 0.13 * n; }
  if (mov === "tiembla") { dx = 7 * (random(`x${f}`) - 0.5); dy = 7 * (random(`y${f}`) - 0.5); }
  if (mov === "corta") { rot = 4 * Math.sin(t * 24); dx = -14 * Math.abs(Math.sin(t * 24)); }
  if (mov === "anda") { const n = Math.sin(t * 11); dy = -26 * Math.abs(n); rot = 2.4 * n; }
  return <Img src={staticFile(`sprites/${carpeta}/${pose}.png`)} style={{ position: "absolute", left: x, top: y, height: 520 * k, transformOrigin: "50% 100%", transform: `translate(-50%,-100%) translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${(espejo ? -1 : 1) * (2 - sy)},${sy})` }} />;
};
const Trozos: React.FC<{ desde: number; n?: number }> = ({ desde, n = 16 }) => { const f = useCurrentFrame(), t = f / 30 - desde;
  return <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1080} height={1920}>{Array.from({ length: n }, (_, i) => { const s = t - i * 0.055; if (s < 0) return null; const r = (c: string) => random(c + i), vx = (r("a") - 0.45) * 900, y = 720 - (300 + 500 * r("b")) * s + 1500 * s * s; if (y > 1560) return null;
    return <path key={i} d="M-26 -14 L10 -24 L28 4 L2 22 L-20 14 Z" fill="#E8AE62" stroke="#111" strokeWidth={7} strokeLinejoin="round" transform={`translate(${470 + vx * s} ${y}) rotate(${r("d") * 360 + s * 700 * (r("e") - 0.5)}) scale(${0.7 + r("g")})`} />; })}</svg>; };
/** Subtítulos de una a cuatro palabras; la que suena salta. Blanco = lo que piensa Yoni; rosa = los demás. */
const Subtitulos: React.FC<{ frase: Frase; en: number }> = ({ frase, en }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps - en, dentro = frase.quien === "yoni";
  const grupos: Palabra[][] = [[]]; for (const p of frase.palabras) { const g = grupos.at(-1)!; g.push(p); if (g.length >= 4 || g.map((q) => q.t).join(" ").length > 14 || /[.?!,…]$/.test(p.t)) grupos.push([]); }
  const g = grupos.filter((q) => q.length); let i = 0; g.forEach((q, j) => { if (t >= q[0].inicio - 0.04) i = j; }); const G = g[i];
  const sale = spring({ frame: f - Math.round((en + G[0].inicio) * fps), fps, config: { damping: 13, stiffness: 260, mass: 0.5 } });
  return <div style={{ position: "absolute", left: 70, right: 130, top: 290, minHeight: 230, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "0 24px", fontFamily, fontSize: dentro ? 118 : 104, lineHeight: 1.04, textAlign: "center", transform: `scale(${0.82 + 0.18 * sale}) rotate(${dentro ? -1.5 : 1}deg)` }}>
    {G.map((p, j) => { const viva = t >= p.inicio && t < p.fin + 0.05; return <span key={j} style={{ color: dentro ? (viva ? "#FFD43B" : "#fff") : viva ? "#fff" : "#FFB3DA", WebkitTextStroke: "20px #111", paintOrder: "stroke fill", transform: `translateY(${viva ? -8 : 0}px)`, display: "inline-block" }}>{p.t}</span>; })}</div>;
};
/** Contador en una chapa, encima de los subtítulos: rebota cada vez que cambia. */
const Contador: React.FC<{ texto: string; desde: number }> = ({ texto, desde }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), e = spring({ frame: f - Math.round(desde * fps), fps, config: { damping: 9, stiffness: 260, mass: 0.5 } });
  return <div style={{ position: "absolute", top: 165, left: 0, right: 60, display: "flex", justifyContent: "center" }}><div style={{ fontFamily, fontSize: 74, lineHeight: 1, color: "#111", background: "#fff", border: "9px solid #111", borderRadius: 26, padding: "12px 34px", transform: `scale(${1.25 - 0.25 * e}) rotate(-2deg)` }}>{texto}</div></div>;
};
export const PorDentro: React.FC<{ guion: Guion; voz: Record<string, Frase> }> = ({ guion: g, voz }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, P = montar(g, voz), i = Math.max(0, P.findIndex((p) => t < p.hasta)), p = t >= P.at(-1)!.hasta ? P.at(-1)! : P[i];
  const prim = (campo: "yoni" | "otro") => { let j = P.indexOf(p); while (j > 0 && String(P[j - 1][campo]) === String(p[campo])) j--; return P[j].en - (j ? 0 : 1); };
  const fr = p.voz ? voz[p.voz] : undefined, d = t - p.en, k = d / (p.hasta - p.en); let [cx, cy, z] = PUNTO[p.cam]; z *= 1 + ((p.empuja ?? 1.05) - 1) * k;
  let sx = 0, sy = 0; if (p.sacude !== undefined && d >= p.sacude) { const q = d - p.sacude, a = 30 * Math.exp(-q * 5); sx = a * Math.sin(q * 85); sy = a * Math.cos(q * 71); }
  const suena = !!fr && fr.quien !== "yoni" && fr.palabras.some((w) => t - p.habla >= w.inicio && t - p.habla < w.fin), boca = suena && Math.floor(f / 3) % 3 !== 2;
  const otro = Array.isArray(p.otro) ? (p.otroMov === "corta" ? p.otro[Math.floor(f / 3) % 2] : p.otro[boca ? 1 : 0]) : p.otro, suelo = g.suelo ?? 1520;
  // anda: los personajes se quedan en el centro y es la calle la que pasa (copias del fondo en espejo, sin costuras)
  // El paseo acaba siempre en un número par de fondos: se para en el encuadre original, nunca en una costura.
  const W = g.fondoAncho ?? 1100, paseado = (h: number) => P.reduce((a, q) => a + (q.anda ? Math.max(0, Math.min(h, q.hasta) - q.en) : 0), 0), total = paseado(1e9), hayPaseo = total > 0;
  const andado = hayPaseo ? (paseado(t) / total) * 2 * W * Math.max(1, Math.round((total * 400) / (2 * W))) : 0, tramo = Math.floor(andado / W);
  const habla = P.filter((q) => q.voz).map((q) => [q.habla, q.habla + voz[q.voz!].segundos] as [number, number]), pistas = [...new Set(P.map((q) => q.musica).filter(Boolean))] as Pista[];
  const pistaDe = (j: number) => { while (j >= 0 && !P[j].musica) j--; return P[j]?.musica; };
  return <AbsoluteFill style={{ background: "#FF9890", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 + sx}px,${960 + sy}px) scale(${z}) translate(${-cx}px,${-cy}px)` }}>
      {(hayPaseo ? [tramo - 1, tramo, tramo + 1] : [0]).map((n) => <Img key={n} src={staticFile(`fondos/${g.fondo}.png`)} style={{ position: "absolute", width: W, left: (1080 - W) / 2 + n * W - andado, top: g.fondoY ?? -20, transform: n % 2 ? "scaleX(-1)" : undefined }} />)}
      <Muneco carpeta={g.reparto.otro} pose={otro} x={p.otroX ?? 790} y={suelo - 45} k={1.62} desde={prim("otro")} espejo={!p.otroDer} mov={p.otroMov} bota={suena ? Math.abs(Math.sin(t * 16)) : 0} />
      <Muneco carpeta={g.reparto.yoni} pose={p.yoni} x={p.yoniX ?? 390} y={suelo} k={1.75} desde={prim("yoni")} mov={p.yoniMov} />
      {P.map((q, j) => q.trozos && t >= q.en && t < q.en + 2 ? <Trozos key={j} desde={q.en} /> : null)}
    </div>
    {p.cam === "ojo" && <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 90px rgba(0,0,0,.55)" }} />}
    {p.contador && <Contador texto={p.contador} desde={P[P.findIndex((q, j) => j <= P.indexOf(p) && P.slice(j, P.indexOf(p) + 1).every((w) => w.contador === p.contador))].en} />}
    {fr && t >= p.habla - 0.03 && <Subtitulos frase={fr} en={p.habla} />}
    {P.filter((q) => q.voz).map((q) => <Voz key={q.voz} src={`voz/${g.id}/${voz[q.voz!].archivo}`} en={q.habla} />)}
    {pistas.map((m) => <Musica key={m} pista={m} habla={habla} calla={P.filter((q, j) => q.muda || pistaDe(j) !== m).map((q) => [q.en, q.hasta])} />)}
    <Efectos lista={P.flatMap((q) => (q.sfx ?? []).map(([a, es, fuerza]) => ({ en: q.en + a, es, fuerza })))} />
  </AbsoluteFill>;
};
