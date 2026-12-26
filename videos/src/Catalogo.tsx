// CATÁLOGO: todo lo que hay en la biblioteca, para mirarlo antes de dibujar nada nuevo.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, ESCENARIOS, Lienzo, MOVIMIENTOS, NombreEscenario, NombreMarca, NombreMov, NombreObjeto, NombrePersona, NombrePose, OBJETOS, Objeto, POSES, Persona, REPARTO, Yoni } from "./yoni";
const Rejilla: React.FC<{ nombres: string[]; cols: number; dibuja: (n: string) => React.ReactNode; vb?: string }> = ({ nombres, cols, dibuja, vb = "-600 -1180 1200 1300" }) => (
  <AbsoluteFill style={{ backgroundColor: C.papel, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, padding: 20 }}>
    {nombres.map((n) => <div key={n} style={{ textAlign: "center", fontFamily: "sans-serif", fontSize: 24, minHeight: 0, display: "flex", flexDirection: "column" }}><svg viewBox={vb} style={{ flex: 1, minHeight: 0 }}>{dibuja(n)}</svg>{n}</div>)}
  </AbsoluteFill>
);
export const CatPoses: React.FC = () => <Rejilla nombres={Object.keys(POSES)} cols={6} dibuja={(n) => <Yoni x={0} y={0} escala={1} pose={n as NombrePose} mov="ninguno" cartel={n === "cartel" ? "No sé decir que no" : undefined} manoD={({ movil: "movil", brinda: "cana", llamada: "movil" } as Record<string, NombreObjeto>)[n]} caja={n === "carga" ? "caja" : undefined} />} />;
export const CatMovimientos: React.FC = () => <Rejilla nombres={Object.keys(MOVIMIENTOS)} cols={5} dibuja={(n) => <Yoni x={0} y={0} escala={1} mov={n as NombreMov} />} />;
const MARCAS: NombreMarca[] = ["asiente", "niega", "espera", "agotado", "alegria", "sudor", "enfado", "susto", "duda", "sueno", "amor", "idea", "mareo"];
export const CatMarcas: React.FC = () => <Rejilla nombres={[...MARCAS, "mojada", "doblada", "remendada", "gafas", "pijama", "traje", "mochila"]} cols={5} vb="-600 -1260 1200 1380" dibuja={(n) => <Yoni x={0} y={0} escala={1} marca={MARCAS.includes(n as NombreMarca) ? (n as NombreMarca) : "ninguna"} careta={["mojada", "doblada", "remendada"].includes(n) ? (n as "mojada") : "normal"} gafas={n === "gafas"} ropa={n === "pijama" || n === "traje" ? n : "sudadera"} color={n === "pijama" ? C.azul : n === "traje" ? C.grisOscuro : C.rojo} mochila={n === "mochila"} />} />;
export const CatObjetos: React.FC = () => <Rejilla nombres={Object.keys(OBJETOS)} cols={6} vb="-320 -600 640 860" dibuja={(n) => <Objeto n={n as NombreObjeto} x={0} y={0} escala={1.3} />} />;
export const CatPersonas: React.FC = () => <Rejilla nombres={[...Object.keys(REPARTO), "habla", "enfadado", "yoni"]} cols={4} dibuja={(n) => n === "yoni" ? <Yoni x={0} y={0} escala={1} /> : <Persona x={0} y={0} escala={1} quien={(n in REPARTO ? n : n === "habla" ? "dani" : "madre") as NombrePersona} habla={n === "habla"} animo={n === "enfadado" ? "enfadado" : "contento"} pose={n === "habla" ? "senala" : n === "enfadado" ? "jarras" : "quieto"} />} />;
export const CatEscenario: React.FC<{ n: NombreEscenario }> = ({ n }) => <Lienzo escenario={n}><Yoni /></Lienzo>;
export const NOMBRES_ESC = Object.keys(ESCENARIOS) as NombreEscenario[];
export const CatEscenarios: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.papel }}>
    {NOMBRES_ESC.map((n, i) => <div key={n} style={{ position: "absolute", left: (i % 6) * 320, top: Math.floor(i / 6) * 360, width: 1080, height: 1920, transform: "scale(.18)", transformOrigin: "0 0" }}><AbsoluteFill><CatEscenario n={n} /></AbsoluteFill></div>)}
  </AbsoluteFill>
);
