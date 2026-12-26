// OBJETOS. Origen = punto por el que se agarra (o la base, si va en el suelo). Unidades del personaje.
import React from "react";
import { C } from "./paleta";
const e = { stroke: C.tinta, strokeWidth: 14, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const L: React.FC<{ d: string; f?: string; g?: number }> = ({ d, f = "none", g = 14 }) => <path d={d} fill={f} {...e} strokeWidth={g} />;
export const OBJETOS = {
  movil: () => <g><rect x={-38} y={-116} width={76} height={136} rx={14} fill={C.tinta} {...e} /><rect x={-25} y={-100} width={50} height={98} fill="#A9D8EA" /></g>,
  cana: () => <g><L d="M-34 -96 L34 -96 L26 26 L-26 26 Z" f={C.amarillo} /><L d="M-40 -96 q0 -30 24 -26 q16 -22 34 -2 q26 -2 22 28 Z" f={C.blanco} /></g>,
  vaso: () => <L d="M-34 -84 L34 -84 L24 26 L-24 26 Z M-31 -52 L31 -52" f={C.blanco} />,
  cafe: () => <g><L d="M-32 -92 L32 -92 L24 26 L-24 26 Z" f={C.blanco} /><L d="M-38 -108 h76 v18 h-76 Z" f={C.tinta} /><L d="M-29 -54 L29 -54 L26 -14 L-26 -14 Z" f={C.carton} g={10} /></g>,
  taza: () => <g><L d="M34 -50 q38 4 0 44" /><L d="M-36 -68 h72 v72 q-36 22 -72 0 Z" f={C.azul} /></g>,
  llaves: () => <g><circle cy={18} r={20} fill="none" {...e} /><L d="M-8 38 l-14 54 M8 38 l10 58 l14 -4" /></g>,
  bolsa: () => <g><L d="M-24 0 q0 -34 24 -34 q24 0 24 34" /><L d="M-62 4 h124 l10 150 h-144 Z" f={C.verde} /></g>,
  maleta: () => <g><L d="M-24 0 v28 M24 0 v28 M-24 0 h48" /><rect x={-74} y={28} width={148} height={190} rx={16} fill={C.azul} {...e} /><L d="M-36 56 v134 M36 56 v134" g={10} /></g>,
  mochila: () => <g><L d="M-24 0 q24 -40 48 0" /><rect x={-80} y={0} width={160} height={180} rx={42} fill={C.azul} {...e} /><L d="M-80 84 h160" /></g>,
  paraguas: () => <g><L d="M0 40 V-330 M0 40 q0 34 -30 26" g={16} /><L d="M-300 -330 Q-280 -560 0 -580 Q280 -560 300 -330 Q250 -376 200 -330 Q150 -376 100 -330 Q50 -376 0 -330 Q-50 -376 -100 -330 Q-150 -376 -200 -330 Q-250 -376 -300 -330 Z" f={C.amarillo} g={18} /></g>,
  caja: () => <g><rect x={-130} y={-110} width={260} height={180} fill={C.carton} {...e} /><L d="M-130 -56 h260 M-24 -110 v54 h48 v-54" /></g>,
  cajas: () => <g><rect x={-130} y={-110} width={260} height={180} fill={C.carton} {...e} /><rect x={-100} y={-270} width={200} height={160} fill="#E4BC82" {...e} /><rect x={-76} y={-390} width={150} height={120} fill={C.carton} {...e} /></g>,
  portatil: () => <g><L d="M-104 -130 h208 v136 h-208 Z" f={C.gris} /><L d="M-132 6 h264 l0 18 h-264 Z" f={C.grisOscuro} /></g>,
  pizza: () => <g><L d="M-50 -90 L50 -90 L0 40 Z" f={C.amarillo} /><L d="M-60 -90 q60 -40 120 0" g={26} /><circle cx={-12} cy={-58} r={11} fill={C.rojo} /><circle cx={16} cy={-32} r={10} fill={C.rojo} /></g>,
  ticket: () => <g><L d="M-44 -120 h88 v190 l-22 -18 l-22 18 l-22 -18 l-22 18 Z" f={C.blanco} /><L d="M-24 -86 h48 M-24 -52 h48 M-24 -18 h28" g={9} /></g>,
  euros: () => <g><rect x={-70} y={-52} width={140} height={76} rx={6} fill={C.verde} {...e} /><circle cy={-14} r={20} fill={C.blanco} {...e} strokeWidth={9} /></g>,
  regalo: () => <g><rect x={-86} y={-100} width={172} height={150} fill={C.azul} {...e} /><L d="M0 -100 v150 M-86 -36 h172 M0 -100 q-60 -54 -56 0 M0 -100 q60 -54 56 0" g={16} /></g>,
  mando: () => <g><rect x={-24} y={-92} width={48} height={120} rx={14} fill={C.grisOscuro} {...e} /><circle cy={-66} r={8} fill={C.rojo} /></g>,
  pesa: () => <L d="M-120 0 h240 M-104 -44 v88 M-78 -60 v120 M104 -44 v88 M78 -60 v120" g={24} />,
  globo: () => <g><L d="M0 0 q18 -90 0 -180" g={8} /><ellipse cy={-270} rx={76} ry={92} fill={C.rojo} {...e} /></g>,
  cubo: () => <g><L d="M-56 0 q56 -70 112 0" /><L d="M-62 0 h124 l-16 120 h-92 Z" f={C.azul} /></g>,
  planta: () => <g><L d="M0 -60 q-70 -40 -60 -120 q60 20 60 120 q70 -40 62 -140 q-62 30 -62 140" f={C.verde} /><L d="M-46 -60 h92 l-12 84 h-68 Z" f={C.rojo} /></g>,
};
export type NombreObjeto = keyof typeof OBJETOS;
export const Objeto: React.FC<{ n: NombreObjeto; x: number; y: number; escala?: number; giro?: number }> = ({ n, x, y, escala = 1, giro = 0 }) => {
  const O = OBJETOS[n];
  return <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}><O /></g>;
};
