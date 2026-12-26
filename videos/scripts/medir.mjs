#!/usr/bin/env node
// Volumen de música y efectos → src/yoni/niveles.json (el kit iguala con esto). Pásalo al añadir un sonido.   node scripts/medir.mjs
//   node scripts/medir.mjs <archivo de audio o vídeo>  → volumen por segundo, para revisar la mezcla
import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";
const pcm = (f) => { const b = execFileSync("npx", ["remotion", "ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", "-f", "wav", "-"], { maxBuffer: 1e9 }); const p = b.indexOf("data") + 8; return new Int16Array(b.buffer.slice(b.byteOffset + p, b.byteOffset + p + ((b.length - p) & ~1))); };
const db = (x) => +(20 * Math.log10(Math.max(1e-5, x))).toFixed(1);
const rms = (x) => { let s = 0; for (const v of x) s += (v / 32768) ** 2; return Math.sqrt(s / Math.max(1, x.length)); };
const sonoro = (x) => { const t = []; for (let i = 0; i < x.length; i += 2205) t.push(rms(x.subarray(i, i + 2205))); const m = Math.max(...t), v = t.filter((y) => y > m * 0.1); return db(Math.sqrt(v.reduce((a, b) => a + b * b, 0) / v.length)); };
if (process.argv[2]) {
  const x = pcm(process.argv[2]); let p = 0; for (const v of x) p = Math.max(p, Math.abs(v) / 32768);
  const s = []; for (let i = 0; i < x.length; i += 22050) s.push(`${(i / 44100).toFixed(1)}s ${db(rms(x.subarray(i, i + 22050)))}`);
  console.log(`pico ${db(p)} dB · medio ${sonoro(x)} dB\n${s.join(" | ")}`);
} else {
  const r = {}; for (const d of ["musica", "sfx"]) { r[d] = {}; for (const f of readdirSync(`public/${d}`).filter((y) => /\.(wav|mp3)$/.test(y)).sort()) r[d][f.replace(/\.\w+$/, "")] = { archivo: `${d}/${f}`, ...(() => { const x = pcm(`public/${d}/${f}`); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v) / 32768); return { db: sonoro(x), pico: db(m) }; })() }; }
  writeFileSync("src/yoni/niveles.json", JSON.stringify(r, null, 1) + "\n"); console.log(JSON.stringify(r));
}
