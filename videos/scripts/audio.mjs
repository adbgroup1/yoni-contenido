// Utilidades de síntesis compartidas por musica.mjs y sfx.mjs. Todo es propio: sin licencias de terceros.
import { mkdirSync, writeFileSync } from "node:fs";
export const SR = 44100;
export const len = (s) => Math.round(s * SR);
export const midi = (m) => 440 * 2 ** ((m - 69) / 12);
// Azar con semilla: el mismo script da siempre el mismo archivo
let semilla = 7;
export const siembra = (n) => { semilla = n; };
export const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
export const ruido = (n) => Float32Array.from({ length: n }, () => azar() * 2 - 1);
export const paso = (x, fc) => { const a = Math.exp((-2 * Math.PI * fc) / SR); let y = 0; return x.map((v) => (y = (1 - a) * v + a * y)); };
export const banda = (x, fc, q = 0.6) => { let l = 0, b = 0; return x.map((v, i) => { const f = 2 * Math.sin((Math.PI * Math.min(fc(i / SR), SR / 6)) / SR); l += f * b; b += f * (v - l - q * b); return b; }); };
export const env = (x, ata, rel) => x.map((v, i) => { const t = i / SR, T = x.length / SR; return v * Math.min(1, ata ? t / ata : 1) * Math.min(1, (T - t) / rel); });
export const cae = (x, k) => x.map((v, i) => v * Math.exp((-k * i) / SR));
export const tono = (n, f, forma = Math.sin) => { let ph = 0; return Float32Array.from({ length: n }, (_, i) => { ph += (2 * Math.PI * (typeof f === "function" ? f(i / SR) : f)) / SR; return forma(ph); }); };
export const suma = (...xs) => Float32Array.from({ length: Math.max(...xs.map((x) => x.length)) }, (_, i) => xs.reduce((s, x) => s + (x[i] ?? 0), 0));
export const vol = (x, g) => x.map((v) => v * g);
// Cuerda pulsada (Karplus-Strong): pizzicato y ukelele
export const cuerda = (f, seg, brillo = 0.5, dura = 0.994) => {
  const p = Math.max(2, Math.round(SR / f)), buf = paso(ruido(p), 1200 + 6000 * brillo), out = new Float32Array(len(seg));
  for (let i = 0; i < out.length; i++) { const j = i % p; out[i] = buf[j]; buf[j] = dura * 0.5 * (buf[j] + buf[(j + 1) % p]); }
  return env(out, 0.001, 0.03);
};
export const pon = (dst, x, t, g = 1) => { const o = len(t); for (let i = 0; i < x.length && o + i < dst.length; i++) dst[o + i] += x[i] * g; };
export const wav = (ruta, x, pico = 0.89) => {
  mkdirSync(ruta.slice(0, ruta.lastIndexOf("/")), { recursive: true });
  let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v));
  const b = Buffer.alloc(44 + x.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round((v / m) * pico * 32767), 44 + i * 2));
  writeFileSync(ruta, b); console.log(`${ruta}  ${(x.length / SR).toFixed(2)} s`);
};
