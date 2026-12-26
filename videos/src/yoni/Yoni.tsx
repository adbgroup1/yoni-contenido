// YONI. La cara no cambia nunca: se expresa con pose, movimiento, mirada y marcas.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./paleta";
import { Cuerpo, Linea, M_YONI, Ropa, enLinea, usePose } from "./Cuerpo";
import { NombreMov, NombrePose, Pose } from "./poses";
import { Marca, NombreMarca } from "./marcas";
import { NombreObjeto, OBJETOS } from "./objetos";

const CONTORNO = "M1047 139 C1085 160 1111 250 1111 400 C1111 530 1030 631 904 631 C760 631 655 510 655 365 C655 285 690 240 755 208 C820 170 920 150 1047 139 Z";
export type Careta = "normal" | "mojada" | "doblada" | "remendada";

export const CaretaYoni: React.FC<{ miraX?: number; miraY?: number; estado?: Careta; gafas?: boolean }> = ({ miraX = 0, miraY = 0, estado = "normal", gafas }) => {
  const k = (v: number) => Math.max(-1, Math.min(1, v));
  const dx = k(miraX) * 34, dy = k(miraY) * 26;
  const mojada = estado === "mojada";
  const l = { fill: "none", stroke: C.tinta, strokeWidth: 26, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    // el cuello se une en (893, 628) del dibujo original
    <g transform={`translate(-893 -628)${mojada ? " translate(893 628) skewX(-7) scale(1.05 0.94) translate(-893 -628)" : ""}`}>
      <path d={CONTORNO} transform="translate(13 9)" fill={C.cartonOscuro} stroke={C.tinta} strokeWidth={28} strokeLinejoin="round" />
      <path d={CONTORNO} fill={mojada ? C.cartonMojado : C.carton} stroke={C.tinta} strokeWidth={28} strokeLinejoin="round" />
      <path d="M700 420 l26 8 M1050 330 l14 24 M735 520 l22 -6 M1010 540 l24 -10 M960 585 l20 4 M700 300 l16 -10" {...l} stroke={C.cartonOscuro} strokeWidth={7} />
      <g transform={`translate(${dx} ${dy}) translate(890 400) scale(${1 - Math.abs(k(miraX)) * 0.09} 1) translate(-890 -400)`}>
        <path d="M799 269 L849 231 L902 265 L955 226 L1013 255 L1053 238" {...l} transform={`translate(${-dx * 0.45} ${-dy * 0.6})`} />
        {[827, 978].map((x) => (
          <path key={x} d={`M${x - 50} 360 C${x - 44} 319 ${x + 44} 319 ${x + 50} 360 C${x + 44} 397 ${x - 44} 397 ${x - 50} 360 Z`} {...l} fill={gafas ? C.tinta : C.blanco} strokeWidth={24} />
        ))}
        {gafas && <path d="M755 340 L892 340 L912 340 L1050 340 L1040 400 Q980 425 920 380 L892 366 Q840 425 768 400 Z" fill={C.tinta} stroke={C.tinta} strokeWidth={16} strokeLinejoin="round" />}
        <path d="M811 490 Q884 541 953 468" {...l} />
      </g>
      {estado === "doblada" && <path d="M1047 139 L1111 330 L985 214 Z" fill={C.cartonOscuro} stroke={C.tinta} strokeWidth={20} strokeLinejoin="round" />}
      {estado === "remendada" && <path transform="translate(300 50)" d="M668 440 l96 66 l-30 42 l-96 -66 z M700 474 l20 -28 M732 496 l20 -28" fill={C.blanco} stroke={C.tinta} strokeWidth={12} strokeLinejoin="round" />}
      {mojada && <path d="M700 600 q-14 34 0 46 q14 -12 0 -46 M1010 640 q-14 34 0 46 q14 -12 0 -46 M850 672 q-12 28 0 40 q12 -12 0 -40" fill="#7CC0E8" stroke={C.tinta} strokeWidth={9} />}
    </g>
  );
};

export type PropsYoni = {
  x?: number; y?: number; escala?: number; espejo?: boolean;
  pose?: Linea<NombrePose>; mov?: Linea<NombreMov>; ajuste?: Partial<Pose>;
  marca?: Linea<NombreMarca>; careta?: Linea<Careta>; ropa?: Ropa; color?: string; gafas?: boolean; mochila?: boolean;
  manoI?: NombreObjeto; manoD?: NombreObjeto; cartel?: string; caja?: NombreObjeto; brazosDetras?: boolean;
};

export const Cartel: React.FC<{ texto: string; espejo?: boolean }> = ({ texto, espejo }) => {
  // reparte el texto en líneas de unas 12 letras y ajusta el cuerpo de letra
  const lineas: string[] = [];
  for (const pal of texto.split(" ")) {
    const u = lineas[lineas.length - 1];
    if (u !== undefined && (u + " " + pal).length <= 13) lineas[lineas.length - 1] = u + " " + pal;
    else lineas.push(pal);
  }
  const cuerpo = Math.min(112, 760 / Math.max(...lineas.map((z) => z.length)) * 1.5, 300 / lineas.length);
  return (
    <g transform={espejo ? "scale(-1 1)" : undefined}>
      <rect x={-370} y={-390} width={740} height={400} rx={6} fill={C.carton} stroke={C.tinta} strokeWidth={22} strokeLinejoin="round" />
      {lineas.map((z, i) => (
        <text key={i} x={0} y={-190 + (i - (lineas.length - 1) / 2) * cuerpo * 1.02} textAnchor="middle" dominantBaseline="central" fontFamily="'Gochi Hand', cursive" fontSize={cuerpo} fill={C.tinta}>{z}</text>
      ))}
    </g>
  );
};

export const Yoni: React.FC<PropsYoni> = ({ x = 540, y = 1380, escala = 0.8, espejo, pose, mov, ajuste, marca, careta, ropa = "sudadera", color = C.rojo, gafas, mochila, manoI, manoD, cartel, caja, brazosDetras }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const p = usePose(cartel && !pose ? "cartel" : pose, mov, ajuste);
  const m = enLinea<NombreMarca>(marca, t, "ninguna");
  return (
    <Cuerpo
      p={p} m={M_YONI} x={x} y={y} escala={escala} espejo={espejo} ropa={ropa} color={color} piel={C.carton} manoI={manoI} manoD={manoD} brazosDetras={brazosDetras}
      dosManos={cartel ? <Cartel texto={cartel} /> : caja ? <ObjetoSuelto n={caja} /> : undefined}
      espalda={mochila ? <rect x={-150} y={-246} width={300} height={200} rx={60} fill={C.azul} stroke={C.tinta} strokeWidth={22} /> : undefined}
    >
      <CaretaYoni miraX={p.miraX} miraY={p.miraY} estado={enLinea<Careta>(careta, t, "normal")} gafas={gafas} />
      <Marca n={m} />
    </Cuerpo>
  );
};
const ObjetoSuelto: React.FC<{ n: NombreObjeto }> = ({ n }) => { const O = OBJETOS[n]; return <O />; };
