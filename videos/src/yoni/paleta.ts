// Colores planos de Yoni. Un color de fondo por escena; nada de degradados.
export const C = {
  tinta: "#141210", papel: "#F2EBDD", blanco: "#FFFDF7",
  carton: "#D9A867", cartonOscuro: "#B07E42", cartonMojado: "#A97C49",
  rojo: "#E5432D", amarillo: "#F7C531", verde: "#3E9B63", morado: "#7D5BA6", azul: "#3D7DD8",
  rosa: "#F2A7B5", gris: "#B9B2A6", grisOscuro: "#6F6A62", piel: "#F3CDA8", noche: "#2B2F55",
};
export const FONDOS = {
  papel: C.papel, cielo: "#A9D8EA", menta: "#B9DFC4", melocoton: "#F8CDA4", rosa: "#F6C6CC",
  lila: "#CDBFE6", amarillo: "#F9DC82", noche: C.noche, gris: "#CFCAC0",
};
export type Fondo = keyof typeof FONDOS;
