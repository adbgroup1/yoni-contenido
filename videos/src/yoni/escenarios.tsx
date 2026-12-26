// ESCENARIOS (1080×1920, suelo en y = 1380). Pocas formas, planas, y un objeto que diga dónde estamos.
// «delante» se dibuja por encima de los personajes (mesas, barras, mantas).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONDOS, Fondo } from "./paleta";
export const SUELO = 1380;
const e = { stroke: C.tinta, strokeWidth: 13, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const R: React.FC<{ x: number; y: number; w: number; h: number; f?: string; r?: number }> = ({ x, y, w, h, f = "none", r = 4 }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={f} {...e} />;
const P: React.FC<{ d: string; f?: string; g?: number; c?: string }> = ({ d, f = "none", g = 13, c = C.tinta }) => <path d={d} fill={f} {...e} stroke={c} strokeWidth={g} />;
const Suelo: React.FC<{ f: string }> = ({ f }) => <><rect x={-300} y={SUELO} width={1680} height={900} fill={f} /><P d={`M-300 ${SUELO} H1380`} /></>;
const useT = () => useCurrentFrame() / useVideoConfig().fps;

type Esc = { fondo: Fondo; Detras: React.FC; Delante?: React.FC };
const Lluvia: React.FC = () => { const t = useT(); return <g>{Array.from({ length: 34 }, (_, i) => { const x = (i * 197) % 1200 - 40, v = 1500 + ((i * 53) % 500); const y = ((i * 311 + t * v) % 2100) - 120; return <path key={i} d={`M${x} ${y} l-14 74`} stroke="#4E8FC7" strokeWidth={9} strokeLinecap="round" />; })}</g>; };
const Edificios: React.FC<{ c1: string; c2: string; v: string }> = ({ c1, c2, v }) => (
  <g>
    <R x={-60} y={620} w={330} h={760} f={c1} /><R x={820} y={760} w={340} h={620} f={c2} />
    {[700, 880, 1060].map((y) => <g key={y}><R x={10} y={y} w={80} h={100} f={v} /><R x={140} y={y} w={80} h={100} f={v} /></g>)}
    {[840, 1020].map((y) => <g key={y}><R x={880} y={y} w={76} h={96} f={v} /><R x={1000} y={y} w={76} h={96} f={v} /></g>)}
  </g>
);
export const ESCENARIOS = {
  liso: { fondo: "amarillo", Detras: () => <Suelo f="#F2CB5C" /> },
  vacio: { fondo: "papel", Detras: () => null },
  habitacion: {
    fondo: "melocoton",
    Detras: () => <><Suelo f="#C98F62" /><R x={90} y={640} w={250} h={270} f="#A9D8EA" /><P d="M215 640 V910 M90 775 H340" /><P d="M700 -20 V520" /><P d="M668 520 h64 l14 46 a46 46 0 1 1 -92 0 Z" f={C.amarillo} /><R x={640} y={1090} w={560} h={150} f={C.blanco} r={30} /><R x={600} y={1200} w={620} h={120} f={C.azul} r={18} /><P d="M640 1320 V1380 M1040 1320 V1380" g={22} /></>,
  },
  cama: {
    fondo: "noche",
    Detras: () => <><Suelo f="#22264A" /><circle cx={860} cy={640} r={70} fill={C.papel} {...e} /><R x={60} y={1130} w={960} h={170} f={C.blanco} r={24} /><P d="M110 1300 V1380 M970 1300 V1380" g={24} /><P d="M60 880 V1300" g={30} /><R x={90} y={1070} w={250} h={110} f={C.papel} r={44} /></>,
    Delante: () => <P d="M430 1130 Q700 1030 1020 1130 V1310 H430 Z" f={C.azul} />,
  },
  salon: {
    fondo: "menta",
    Detras: () => <><Suelo f="#8FBF9E" /><R x={690} y={620} w={240} h={180} f={C.papel} /><P d="M700 780 l70 -80 l50 50 l40 -40 l60 70" /><R x={90} y={980} w={900} h={260} f={C.morado} r={50} /><R x={40} y={1090} w={130} h={260} f={C.morado} r={40} /><R x={910} y={1090} w={130} h={260} f={C.morado} r={40} /><R x={150} y={1190} w={780} h={140} f="#9A7BC0" r={24} /></>,
  },
  cocina: {
    fondo: "amarillo",
    Detras: () => <><Suelo f="#E2B84B" /><R x={700} y={700} w={320} h={680} f={C.blanco} r={18} /><P d="M700 960 H1020 M740 800 v90 M740 1010 v110" /><R x={-40} y={1080} w={560} h={300} f={C.verde} /><R x={-40} y={1050} w={600} h={44} f={C.papel} /><P d="M240 1094 V1380" /><R x={60} y={620} w={360} h={190} f={C.papel} /><P d="M240 620 V810" /></>,
  },
  calle: {
    fondo: "cielo",
    Detras: () => <><Edificios c1={C.rosa} c2="#F8CDA4" v={C.papel} /><Suelo f="#CFCAC0" /><P d="M700 1380 V700 h-110" g={20} /><P d="M560 700 h60 l14 50 h-88 Z" f={C.amarillo} /></>,
  },
  calleNoche: {
    fondo: "noche",
    Detras: () => <><circle cx={560} cy={560} r={60} fill={C.papel} {...e} /><Edificios c1="#41467A" c2="#393E6E" v={C.amarillo} /><Suelo f="#55598A" /><P d="M700 1380 V700 h-110" g={20} /><P d="M560 700 h60 l14 50 h-88 Z" f={C.amarillo} /></>,
  },
  lluvia: { fondo: "gris", Detras: () => <><Edificios c1="#A8B3BC" c2="#9AA6B0" v="#D9E2E8" /><Suelo f="#8FA3B3" /><ellipse cx={300} cy={1470} rx={170} ry={24} fill="#6FA0C8" {...e} /></>, Delante: Lluvia },
  portal: { fondo: "rosa", Detras: () => <><Suelo f="#D99AA3" /><R x={620} y={640} w={360} h={740} f={C.verde} /><R x={680} y={710} w={240} h={250} f="#A9D8EA" /><circle cx={680} cy={1060} r={18} fill={C.amarillo} {...e} /><R x={440} y={900} w={110} h={170} f={C.gris} /><P d="M470 940 h50 M470 980 h50 M470 1020 h50" g={9} /></> },
  metro: {
    fondo: "papel",
    Detras: () => { const t = useT(); return <><R x={-60} y={600} w={1200} h={780} f="#D7DCE0" /><R x={60} y={700} w={270} h={330} f={C.noche} r={30} /><R x={750} y={700} w={270} h={330} f={C.noche} r={30} />{[90, 780].map((x) => <P key={x} d={`M${x + ((t * 700) % 180)} 790 h40 M${x + ((t * 700 + 90) % 180)} 910 h50`} c={C.amarillo} />)}<R x={390} y={660} w={300} h={720} f="#C1C8CE" /><P d="M540 660 V1380" /><P d="M-60 640 H1140" g={18} c={C.rojo} /><Suelo f="#8D959C" /></>; },
  },
  bar: {
    fondo: "melocoton",
    Detras: () => <><Suelo f="#B5774A" /><R x={90} y={620} w={900} h={40} f={C.carton} /><R x={90} y={810} w={900} h={40} f={C.carton} />{[150, 250, 350, 700, 800, 900].map((x, i) => <R key={x} x={x} y={500 + (i % 2) * 20} w={46} h={120 - (i % 2) * 20} f={[C.verde, C.rojo, C.azul, C.amarillo, C.morado, C.verde][i]} r={12} />)}{[180, 300, 720, 860].map((x, i) => <R key={x} x={x} y={710} w={50} h={100} f={[C.azul, C.amarillo, C.rojo, C.verde][i]} r={12} />)}</>,
    Delante: () => <><R x={-60} y={1210} w={1200} h={50} f={C.papel} /><R x={-60} y={1260} w={1200} h={700} f="#9C5E36" /></>,
  },
  fiesta: {
    fondo: "noche",
    Detras: () => { const t = useT(); return <><Suelo f="#41467A" /><P d="M540 -20 V500" /><circle cx={540} cy={560} r={74} fill={C.gris} {...e} /><P d="M470 540 H610 M470 584 H610 M540 488 V632" g={8} />{[C.rojo, C.amarillo, C.verde, C.azul].map((c, i) => <path key={i} d={`M540 600 L${-100 + i * 320 + 120 * Math.sin(t * 3 + i)} 1380 h150 Z`} fill={c} opacity={0.34} />)}</>; },
  },
  aula: {
    fondo: "menta",
    Detras: () => <><Suelo f="#C9A06C" /><R x={110} y={600} w={860} h={390} f="#2F6B4C" /><P d="M180 700 h260 M180 770 h180 M600 860 q80 -140 200 -20" c={C.papel} g={9} /></>,
    Delante: () => <><R x={200} y={1180} w={680} h={46} f={C.carton} /><P d="M250 1226 V1400 M830 1226 V1400" g={22} /></>,
  },
  oficina: {
    fondo: "gris",
    Detras: () => <><Suelo f="#A39C90" /><R x={90} y={600} w={380} h={290} f="#A9D8EA" /><P d="M280 600 V890" /><circle cx={820} cy={680} r={82} fill={C.blanco} {...e} /><P d="M820 680 V628 M820 680 L856 706" /></>,
    Delante: () => <><R x={60} y={1190} w={960} h={46} f={C.papel} /><R x={90} y={1236} w={240} h={230} f={C.blanco} /><P d="M960 1236 V1470" g={22} /><P d="M610 1024 h260 v160 h-260 Z M740 1184 v0" f={C.grisOscuro} /></>,
  },
  super: {
    fondo: "papel",
    Detras: () => <><Suelo f="#D8D2C4" />{[600, 800, 1000].map((y, j) => <g key={y}><R x={40} y={y + 150} w={1000} h={30} f={C.gris} />{Array.from({ length: 9 }, (_, i) => <R key={i} x={64 + i * 108} y={y + 40 + ((i + j) % 3) * 16} w={78} h={110 - ((i + j) % 3) * 16} f={[C.rojo, C.amarillo, C.verde, C.azul, C.morado][(i * 2 + j) % 5]} r={8} />)}</g>)}</>,
  },
  gimnasio: { fondo: "lila", Detras: () => <><Suelo f="#6F6A62" /><R x={80} y={620} w={420} h={430} f="#A9D8EA" /><P d="M620 1380 V820 M960 1380 V820 M560 900 H1020" g={22} /><P d="M590 820 v160 M560 850 v100 M990 820 v160 M1020 850 v100" g={26} /></> },
  playa: { fondo: "cielo", Detras: () => <><circle cx={850} cy={620} r={90} fill={C.amarillo} {...e} /><rect x={-60} y={1010} width={1200} height={400} fill="#5FB3D4" /><P d="M-60 1010 H1140" /><P d="M120 1100 q30 -24 60 0 q30 24 60 0 M620 1170 q30 -24 60 0 q30 24 60 0" /><Suelo f="#F2D596" /></> },
  bano: { fondo: "cielo", Detras: () => <><Suelo f="#8FC4D8" /><R x={620} y={620} w={300} h={340} f={C.blanco} r={150} /><R x={600} y={1080} w={340} h={90} f={C.blanco} r={40} /><P d="M770 1170 V1380 M770 1080 v-60 h-50" g={24} /></>, Delante: undefined },
} satisfies Record<string, Esc>;
export type NombreEscenario = keyof typeof ESCENARIOS;
export const colorFondo = (n: NombreEscenario, f?: Fondo) => FONDOS[f ?? ESCENARIOS[n].fondo];
