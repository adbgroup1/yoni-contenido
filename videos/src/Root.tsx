import React from "react";
import { Composition, Folder } from "remotion";
import { CatEscenarios, CatMarcas, CatMovimientos, CatObjetos, CatPersonas, CatPoses } from "./Catalogo";
import { Avatar, Portada } from "./Perfil";
import { duracion, PorDentro } from "./PorDentro";
import { VIDEOS } from "./videos.gen";
import { Prueba, PRUEBA_SEG } from "./Prueba";
export const Root: React.FC = () => (
  <Folder name="Catalogo">
    {Object.entries({ CatPoses, CatMovimientos, CatMarcas, CatObjetos, CatPersonas, CatEscenarios }).map(([id, c]) => (
      <Composition key={id} id={id} component={c} width={1920} height={1500} fps={30} durationInFrames={150} />
    ))}
    <Composition id="Prueba" component={Prueba} width={1080} height={1920} fps={30} durationInFrames={Math.round(PRUEBA_SEG * 30)} />
    {VIDEOS.map(([guion, voz]) => (
      <Composition key={guion.id} id={guion.id} component={PorDentro} defaultProps={{ guion, voz }} width={1080} height={1920} fps={30} durationInFrames={Math.round(duracion(guion, voz) * 30)} />
    ))}
    <Composition id="Avatar" component={Avatar} width={1080} height={1080} fps={30} durationInFrames={1} />
    <Composition id="PortadaYT" component={Portada} defaultProps={{ w: 2560, h: 1440, s: 0.9 }} width={2560} height={1440} fps={30} durationInFrames={1} />
    <Composition id="PortadaFB" component={Portada} defaultProps={{ w: 1640, h: 720, s: 1 }} width={1640} height={720} fps={30} durationInFrames={1} />
  </Folder>
);
