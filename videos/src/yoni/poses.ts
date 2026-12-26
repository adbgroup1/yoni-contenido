// POSES: ángulos en grados. 0 = hacia abajo; positivo = hacia fuera del cuerpo (en los dos lados).
// Una pose nueva es una línea aquí: no hace falta dibujar nada.
export type Pose = {
  inclina: number; // tronco (+ = a la derecha de la pantalla)
  cabeza: number; // inclinación de la cabeza
  miraX: number; miraY: number; // hacia dónde mira, de -1 a 1
  bi1: number; bi2: number; biL: number; // brazo izquierdo de la pantalla: hombro, codo, largo
  bd1: number; bd2: number; bdL: number;
  pi1: number; pi2: number; pieI: number; // pierna: cadera, rodilla, punta del pie (1 fuera, -1 dentro)
  pd1: number; pd2: number; pieD: number;
  giro: number; sube: number; dx: number; aplasta: number; // todo el cuerpo
};
const Q: Pose = {
  inclina: 0, cabeza: 0, miraX: 0, miraY: 0, bi1: 14, bi2: 0, biL: 1, bd1: 14, bd2: 0, bdL: 1,
  pi1: 3, pi2: 0, pieI: 1, pd1: 3, pd2: 0, pieD: 1, giro: 0, sube: 0, dx: 0, aplasta: 1,
};
const p = (x: Partial<Pose>): Pose => ({ ...Q, ...x });
const SENTADO = { pi1: -86, pi2: 86, pieI: -1, pd1: 86, pd2: -86, pieD: 1 };

export const POSES = {
  quieto: Q,
  saluda: p({ bd1: 128, bd2: 30, bdL: 1.35, cabeza: 4 }),
  celebra: p({ bi1: 132, bi2: 25, biL: 1.4, bd1: 132, bd2: 25, bdL: 1.4, pi1: 14, pd1: 14 }),
  cartel: p({ bi1: 128, bi2: 52, biL: 3.75, bd1: 128, bd2: 52, bdL: 3.75, pi1: 7, pd1: 7 }),
  movil: p({ bd1: 48, bd2: 72, cabeza: 6, miraX: 0.5, miraY: 0.5 }),
  llamada: p({ bd1: 98, bd2: 48, bdL: 1.25, cabeza: 7 }),
  encoge: p({ bi1: 40, bi2: 62, bd1: 40, bd2: 62, cabeza: 9 }),
  piensa: p({ bd1: 34, bd2: -172, cabeza: -8, miraX: 0.4, miraY: -0.6 }),
  jarras: p({ bi1: 52, bi2: -98, bd1: 52, bd2: -98, pi1: 9, pd1: 9 }),
  cruzados: p({ bi1: 24, bi2: -112, bd1: 24, bd2: -112, cabeza: -4 }),
  senala: p({ bd1: 88, bd2: 0, bdL: 1.35, inclina: 4, miraX: 0.8 }),
  ofrece: p({ bi1: -30, bi2: -48, biL: 1.2, bd1: 62, bd2: 22, bdL: 1.2, miraX: 0.6 }),
  carga: p({ bi1: 26, bi2: -76, bd1: 26, bd2: -76, inclina: -4, cabeza: -3 }),
  panico: p({ bi1: 112, bi2: 42, biL: 1.6, bd1: 112, bd2: 42, bdL: 1.6, pi1: 16, pi2: -22, pd1: 16, pd2: -22 }),
  agotado: p({ inclina: 9, cabeza: 15, miraY: 0.7, bi1: -3, bd1: 12, pi1: 7, pi2: -8, pd1: 7, pd2: -8 }),
  timido: p({ bi1: 10, bi2: -48, bd1: 10, bd2: -48, cabeza: -10, pieI: -1, pieD: -1, miraX: -0.5, miraY: 0.4 }),
  chulo: p({ bi1: 46, bi2: -92, bd1: 14, inclina: -5, cabeza: -9, pi1: 12, pd1: 5, miraY: -0.3 }),
  brinda: p({ bd1: 104, bd2: 38, bdL: 1.3, cabeza: 5 }),
  abraza: p({ bi1: 74, bi2: -28, biL: 1.2, bd1: 74, bd2: -28, bdL: 1.2 }),
  reverencia: p({ inclina: 38, cabeza: 18, bi1: -30, bd1: 40, miraY: 1 }),
  agachado: p({ pi1: 42, pi2: -84, pd1: 42, pd2: -84, bi1: 20, bd1: 20, cabeza: 4 }),
  bolita: p({ pi1: 62, pi2: -124, pd1: 62, pd2: -124, bi1: 30, bi2: -70, bd1: 30, bd2: -70, miraY: 0.8, aplasta: 0.94 }),
  zancada: p({ inclina: 9, pi1: 34, pi2: -30, pd1: 38, pd2: -34, pieI: -1, bi1: 46, bi2: -40, bd1: 40, bd2: 34, miraX: 0.8 }),
  sentado: p({ ...SENTADO, bi1: 12, bd1: 12 }),
  sentadoPerfil: p({ ...SENTADO, pd1: 80, pd2: -80, bi1: -34, bi2: -22, bd1: 38, bd2: 24, miraX: 0.7 }),
  teclea: p({ ...SENTADO, bi1: -26, bi2: -58, bd1: 26, bd2: 58, miraX: 0.6, miraY: 0.5, inclina: 5 }),
  hundido: p({ ...SENTADO, inclina: -14, cabeza: -10, bi1: 34, bd1: 8, miraY: 0.4 }),
  tumbado: p({ giro: -90, sube: 236, bi1: 10, bd1: 10, dx: 420 }),
  estrellado: p({ giro: 82, sube: 210, bi1: 96, bd1: 60, pi1: 18, pd1: 24, dx: -420 }),
};
export type NombrePose = keyof typeof POSES;

export const mezcla = (a: Pose, b: Pose, t: number): Pose => {
  const r = {} as Pose;
  for (const k of Object.keys(a) as (keyof Pose)[]) r[k] = a[k] + (b[k] - a[k]) * t;
  return r;
};

// MOVIMIENTOS: se suman a la pose. t en segundos; devuelve lo que cambia.
const s = (t: number, hz: number, f = 0) => Math.sin(2 * Math.PI * (hz * t + f));
export const MOVIMIENTOS = {
  ninguno: () => ({}),
  respira: (t: number) => ({ aplasta: 0.008 * s(t, 0.45), bi1: 1.5 * s(t, 0.45), bd1: 1.5 * s(t, 0.45), cabeza: 0.8 * s(t, 0.22) }),
  camina: (t: number) => ({
    pi1: -24 * s(t, 1.5), pd1: -24 * s(t, 1.5), pi2: 18 * Math.max(0, s(t, 1.5, 0.25)), pd2: -22 * Math.max(0, s(t, 1.5, 0.75)),
    bi1: 24 * s(t, 1.5), bd1: 24 * s(t, 1.5), sube: 12 * Math.abs(s(t, 1.5)), cabeza: 3 * s(t, 1.5), pieI: -2,
  }),
  corre: (t: number) => ({
    pi1: -48 * s(t, 2.7), pd1: -48 * s(t, 2.7), pi2: 52 * Math.max(0, s(t, 2.7, 0.25)), pd2: -60 * Math.max(0, s(t, 2.7, 0.75)),
    bi1: 52 * s(t, 2.7), bd1: 52 * s(t, 2.7), bi2: -50, bd2: 50, sube: 38 * Math.abs(s(t, 2.7)), inclina: 11, cabeza: 4 * s(t, 5.4), pieI: -2, miraX: 0.8,
  }),
  asiente: (t: number) => ({ miraY: 0.75 * Math.max(0, s(t, 1.8)), cabeza: 2.5 * s(t, 1.8) }),
  niega: (t: number) => ({ miraX: 0.95 * s(t, 1.6), cabeza: 3 * s(t, 1.6) }),
  saluda: (t: number) => ({ bd2: 24 * s(t, 2.4) }),
  tiembla: (t: number) => ({ dx: 5 * s(t, 13), cabeza: 1.4 * s(t, 11), bi1: 3 * s(t, 12), bd1: 3 * s(t, 12, 0.3) }),
  baila: (t: number) => ({
    dx: 34 * s(t, 1), cabeza: 11 * s(t, 1, 0.1), inclina: -7 * s(t, 1), bi1: 42 + 38 * s(t, 1), bd1: 42 - 38 * s(t, 1), bi2: 48, bd2: 48,
    pi2: -16 * Math.abs(s(t, 1)), pd2: -16 * Math.abs(s(t, 1)), pi1: 12, pd1: 12, aplasta: 0.03 * s(t, 2),
  }),
  salta: (t: number) => {
    const h = Math.abs(s(t, 0.9));
    return { sube: 170 * h, aplasta: h < 0.2 ? -0.1 * (1 - h / 0.2) : 0.04 * h, pi2: -34 * h, pd2: -34 * h, pi1: 14 * h, pd1: 14 * h };
  },
  teclea: (t: number) => ({ bi2: 9 * s(t, 5), bd2: 9 * s(t, 5, 0.5), cabeza: 1.5 * s(t, 1.2) }),
  cabecea: (t: number) => {
    // se duerme: cae despacio y se recupera de golpe
    const f = (t % 2.4) / 2.4; const k = f < 0.8 ? f / 0.8 : 1 - (f - 0.8) / 0.2;
    return { cabeza: 24 * k * k, miraY: 0.8 * k, inclina: 5 * k };
  },
  vibra: (t: number) => ({ dx: 9 * s(t, 9) * Math.max(0, s(t, 0.8)) }),
  tambalea: (t: number) => ({ inclina: 9 * s(t, 0.6), cabeza: -13 * s(t, 0.6, 0.12), dx: 26 * s(t, 0.6), bi1: 16 * s(t, 0.6), bd1: -16 * s(t, 0.6) }),
} satisfies Record<string, (t: number) => Partial<Pose>>;
export type NombreMov = keyof typeof MOVIMIENTOS;
