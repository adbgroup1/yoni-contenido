#!/usr/bin/env node
// Música propia de Yoni, por síntesis. Cada pista es un bucle exacto.   node scripts/musica.mjs
import { SR, azar, cae, cuerda, env, len, midi, paso, pon, ruido, siembra, suma, tono, vol, wav } from "./audio.mjs";
const pista = (nombre, bpm, compases, toca, s) => {
  siembra(s); const pulso = 60 / bpm, T = pulso * 4 * compases, x = new Float32Array(len(T) + len(2));
  toca((nota, t, g) => pon(x, nota, t * pulso, g), pulso);
  const y = x.slice(0, len(T)); for (let i = 0; i < len(2); i++) y[i] += x[len(T) + i]; // la cola vuelve al principio
  wav(`public/musica/${nombre}.wav`, y, 0.7);
};
const tuba = (m, s) => env(suma(tono(len(s), midi(m)), vol(tono(len(s), midi(m) * 2), 0.45), vol(tono(len(s), midi(m) * 3), 0.2)), 0.02, 0.08);
const chasca = () => cae(ruido(len(0.05)), 90);
const pizz = (m, s = 0.5) => cuerda(midi(m), s, 0.35, 0.985);
const uke = (m, s = 0.9) => cuerda(midi(m), s, 0.8, 0.996);
const marimba = (m) => cae(suma(tono(len(0.7), midi(m)), vol(cae(tono(len(0.7), midi(m) * 4), 14), 0.35)), 7);
// 1 · travesura: tuba y pizzicato. El día normal que se va a torcer (S1, S3)
pista("travesura", 112, 8, (n) => {
  const bajos = [48, 48, 53, 55, 48, 45, 50, 55], ac = [[64, 67], [64, 67], [65, 69], [65, 71], [64, 67], [64, 69], [65, 69], [65, 71]];
  bajos.forEach((b, c) => { const t = c * 4; n(tuba(b - 12, 0.3), t, 0.55); n(tuba(b - 5 - 12, 0.3), t + 2, 0.45);
    for (const k of [1, 3]) { ac[c].forEach((m) => n(pizz(m), t + k, 0.8)); n(chasca(), t + k, 0.1); } });
  [[0, 72], [0.5, 74], [1, 76], [2.5, 79], [3, 76], [8, 77], [8.5, 76], [9, 74], [10.5, 72], [11, 69], [12, 71], [13, 74], [16, 72], [16.5, 74], [17, 76], [18.5, 79], [19, 84], [24, 81], [24.5, 79], [25, 77], [28, 74], [29, 71], [30, 67]].forEach(([t, m]) => n(pizz(m, 0.7), t, 1));
}, 11);
// 2 · documental: marimba y colchón grave. Observación de fauna (S2)
pista("documental", 84, 8, (n, p) => {
  [[45, 52, 60], [41, 48, 57], [43, 50, 59], [40, 47, 55], [45, 52, 60], [41, 48, 57], [38, 45, 53], [40, 47, 56]].forEach((a, c) => {
    a.forEach((m) => n(env(paso(suma(tono(len(4 * p + 0.6), midi(m)), vol(tono(len(4 * p + 0.6), midi(m) * 1.004), 0.8)), 900), 0.7, 0.8), c * 4, 0.2));
    [0, 1.5, 2.5].forEach((t, i) => n(marimba(a[i] + 24), c * 4 + t, 0.42)); if (c % 2) n(marimba(a[1] + 31), c * 4 + 3.25, 0.28); });
}, 23);
// 3 · cartón: ukelele suelto y palmas. Lo tierno y lo absurdo (S4)
pista("carton", 96, 8, (n) => {
  [[60, 64, 67, 72], [57, 64, 67, 72], [57, 60, 65, 69], [55, 62, 65, 71], [60, 64, 67, 72], [57, 64, 67, 72], [62, 65, 69, 74], [55, 62, 65, 71]].forEach((a, c) => {
    [0, 1, 1.5, 2.5, 3, 3.5].forEach((t, k) => (k % 2 ? [...a].reverse() : a).forEach((m, i) => n(uke(m), c * 4 + t + i * 0.025, k ? 0.42 : 0.6)));
    [1, 3].forEach((t) => n(cae(paso(ruido(len(0.12)), 2600), 38), c * 4 + t + azar() * 0.01, 0.45)); });
}, 31);
// 4 · tensión: latido que sube. Últimos golpes de la escalada
pista("tension", 120, 4, (n) => {
  for (let t = 0; t < 16; t++) { n(cae(tono(len(0.35), (s) => 48 + 60 * Math.exp(-s * 25)), 9), t, 0.8); n(pizz(57 + Math.floor(t / 4) * (t < 12 ? 1 : 2), 0.3), t + 0.5, 0.7); n(pizz(64 + Math.floor(t / 4), 0.3), t + 0.75, 0.45); }
}, 43);
