#!/usr/bin/env node
// Parte tomas largas de ElevenLabs (una por personaje, con [long pause] entre frases) en una frase por archivo.
//   node scripts/cortar-voz.mjs <ID>   lee guiones/<ID>.json → tomas[]; deja public/voz/<ID>/<frase>.wav y voz.json con el tiempo de cada palabra
// "dentro": true = voz interior de Yoni: un eco cortísimo, como si sonara dentro de la careta.
import { execFileSync } from "node:child_process"; import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const id = process.argv[2], g = JSON.parse(readFileSync(`guiones/${id}.json`, "utf8")), dir = `public/voz/${id}`, SR = 44100, OBJ = -19; mkdirSync(dir, { recursive: true });
const rms = (x) => 20 * Math.log10(Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length) + 1e-9), out = {};
for (const t of g.tomas) {
  execFileSync("npx", ["remotion", "ffmpeg", "-y", "-v", "error", "-i", t.archivo, "-ac", "1", "-ar", String(SR), "-c:a", "pcm_s16le", "out/toma.wav"]);
  const b = readFileSync("out/toma.wav"), p = b.indexOf("data") + 8, s = new Float32Array((b.length - p) >> 1); for (let i = 0; i < s.length; i++) s[i] = b.readInt16LE(p + i * 2) / 32768;
  const V = 441, env = []; for (let i = 0; i + V <= s.length; i += V) env.push(rms(s.subarray(i, i + V))); // ventanas de 10 ms
  const suena = env.map((v) => v > -40), huecos = []; let a = suena.indexOf(true); const ini = a, fin = suena.lastIndexOf(true);
  for (let i = ini; i <= fin; i++) if (!suena[i]) { let j = i; while (!suena[j]) j++; huecos.push([i, j]); i = j; }
  const cortes = huecos.sort((x, y) => y[1] - y[0] - (x[1] - x[0])).slice(0, t.frases.length - 1).sort((x, y) => x[0] - y[0]);
  t.frases.forEach(([n, texto], k) => {
    const x0 = Math.max(0, (k ? cortes[k - 1][1] : ini) - 4), x1 = Math.min(env.length, (k < cortes.length ? cortes[k][0] : fin + 1) + 10);
    let y = Float32Array.from(s.subarray(x0 * V, x1 * V)); const cola = t.dentro ? SR * 0.18 | 0 : 0, z = new Float32Array(y.length + cola); z.set(y);
    if (t.dentro) for (const [ms, m] of [[29, .3], [47, .22], [83, .13], [127, .07]]) { const d = SR * ms / 1000 | 0; for (let i = 0; i < y.length; i++) z[i + d] += y[i] * m; }
    const voz = []; for (let i = 0; i + V <= z.length; i += V) { const r = rms(z.subarray(i, i + V)); if (r > -40) voz.push(r); }
    const pot = 10 * Math.log10(voz.reduce((q, v) => q + 10 ** (v / 10), 0) / voz.length), gan = 10 ** ((OBJ - pot) / 20);
    for (let i = 0; i < z.length; i++) { const v = z[i] * gan; z[i] = Math.abs(v) < .4 ? v : Math.sign(v) * (.4 + .25 * Math.tanh((Math.abs(v) - .4) / .25)); } // limita suave
    const w = Buffer.alloc(44 + z.length * 2); w.write("RIFF"); w.writeUInt32LE(36 + z.length * 2, 4); w.write("WAVEfmt ", 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write("data", 36); w.writeUInt32LE(z.length * 2, 40);
    for (let i = 0; i < z.length; i++) w.writeInt16LE(Math.max(-1, Math.min(1, z[i])) * 32767 | 0, 44 + i * 2); writeFileSync(`${dir}/${n}.wav`, w);
    // palabras: se reparten solo sobre lo que suena, y cada signo fuerte salta al siguiente trozo hablado
    const act = []; for (let i = x0; i < x1; i++) if (env[i] > -38) act.push((i - x0) / 100); const ws = texto.split(/\s+/), pe = ws.map((q) => q.replace(/\W/g, "").length + 1.5), tot = pe.reduce((q, v) => q + v); let ac = 0;
    const palabras = ws.map((q, i) => { const i0 = act[Math.min(act.length - 1, act.length * ac / tot | 0)]; ac += pe[i]; return { t: q, inicio: +i0.toFixed(2), fin: +act[Math.min(act.length - 1, act.length * ac / tot | 0)].toFixed(2) }; });
    out[n] = { quien: t.quien, texto, archivo: `${n}.wav`, segundos: +((x1 - x0) / 100).toFixed(2), palabras };
    console.log(n.padEnd(4), out[n].segundos.toFixed(2), `${gan.toFixed(1)}x`, texto);
  });
}
writeFileSync(`${dir}/voz.json`, JSON.stringify(out, null, 1));
