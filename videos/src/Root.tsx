import React from "react";
import { Composition, Folder } from "remotion";
import { CatEscenarios, CatMarcas, CatMovimientos, CatObjetos, CatPersonas, CatPoses } from "./Catalogo";
import { Avatar, Portada } from "./Perfil";
import { duracion, Frase, Guion, PorDentro } from "./PorDentro";
import g01 from "../guiones/V01.json";
import v01 from "../public/voz/V01/voz.json";
import { Prueba, PRUEBA_SEG } from "./Prueba";
export const Root: React.FC = () => (
  <Folder name="Catalogo">
    {Object.entries({ CatPoses, CatMovimientos, CatMarcas, CatObjetos, CatPersonas, CatEscenarios }).map(([id, c]) => (
      <Composition key={id} id={id} component={c} width={1920} height={1500} fps={30} durationInFrames={150} />
    ))}
    <Composition id="Prueba" component={Prueba} width={1080} height={1920} fps={30} durationInFrames={Math.round(PRUEBA_SEG * 30)} />
    <Composition id="V01" component={PorDentro} defaultProps={{ guion: g01 as unknown as Guion, voz: v01 as Record<string, Frase> }} width={1080} height={1920} fps={30} durationInFrames={Math.round(duracion(g01 as unknown as Guion, v01 as Record<string, Frase>) * 30)} />
    <Composition id="Avatar" component={Avatar} width={1080} height={1080} fps={30} durationInFrames={1} />
    <Composition id="PortadaYT" component={Portada} defaultProps={{ w: 2560, h: 1440, s: 0.9 }} width={2560} height={1440} fps={30} durationInFrames={1} />
    <Composition id="PortadaFB" component={Portada} defaultProps={{ w: 1640, h: 720, s: 1 }} width={1640} height={720} fps={30} durationInFrames={1} />
  </Folder>
);
