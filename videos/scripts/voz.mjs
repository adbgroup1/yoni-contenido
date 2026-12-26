#!/usr/bin/env node
// Voz de un vídeo, frase a frase, con el tiempo de cada palabra.
//   node scripts/voz.mjs <ID>          → ElevenLabs (necesita ELEVENLABS_API_KEY)
//   node scripts/voz.mjs <ID> --say    → voces de macOS: solo para probar, NUNCA para publicar
// Lee   guiones/<ID>.json → { "escenas": [ { "id", "texto"?, "quien"? } ] }   (sin texto = escena muda; quien: narrador si falta)
// Deja  public/voz/<ID>/<escena>.(mp3|wav) y voz.json. Lo que no ha cambiado no se vuelve a generar: no gasta créditos.
// Los números se escriben con letras. Yoni no habla nunca: si el guion le da una frase, se para.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [id, ...op] = process.argv.slice(2);
if (!id) { console.error("Uso: node scripts/voz.mjs <ID> [--say]"); process.exit(1); }
const prueba = op.includes("--say"), KEY = process.env.ELEVENLABS_API_KEY;
const guion = JSON.parse(readFileSync(`guiones/${id}.json`, "utf8")), voces = JSON.parse(readFileSync("voces.json", "utf8"));
const con = guion.escenas.filter((e) => e.texto?.trim()), dir = join("public", "voz", id);
for (const e of con) {
  const q = e.quien ?? "narrador";
  if (q === "yoni") throw new Error(`${e.id}: Yoni no habla nunca (GUIA.md).`);
  if (!voces.personajes[q]) throw new Error(`${e.id}: «${q}» no está en voces.json.`);
  if (/\d/.test(e.texto)) throw new Error(`${e.id}: escribe los números con letras: «${e.texto}»`);
  if (!prueba && !voces.personajes[q].id) throw new Error(`«${q}» no tiene voz todavía: pasa scripts/casting-voces.mjs ${q}.`);
}
if (!prueba && !KEY) throw new Error("Falta ELEVENLABS_API_KEY (solo está en la nube). Para probar en el Mac: --say");
mkdirSync(dir, { recursive: true });
const segundos = (f) => {
  if (f.endsWith(".wav")) { const b = readFileSync(f), p = b.indexOf("data"); return b.readUInt32LE(p + 4) / b.readUInt32LE(28); }
  const a = ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f];
  try { return Number(execFileSync("ffprobe", a, { stdio: ["ignore", "pipe", "ignore"] })); } catch { return Number(execFileSync("npx", ["remotion", "ffprobe", ...a])); }
};
const estimadas = (texto, s) => { // sin tiempos reales: según lo larga que es cada palabra
  const ws = texto.split(/\s+/), p = ws.map((w) => w.length + 2 + (/[.,;:?!…]$/.test(w) ? 4 : 0)), tot = p.reduce((a, b) => a + b); let t = s * 0.03;
  return ws.map((w, i) => { const d = (p[i] / tot) * s * 0.92, r = { t: w, inicio: +t.toFixed(3), fin: +(t + d).toFixed(3) }; t += d; return r; });
};
const deLetras = (al) => { const r = []; let w = null; al.characters.forEach((c, i) => { if (/\s/.test(c)) { w = null; return; } if (!w) r.push((w = { t: "", inicio: al.character_start_times_seconds[i], fin: 0 })); w.t += c; w.fin = al.character_end_times_seconds[i]; }); return r; };
const previo = existsSync(join(dir, "voz.json")) ? JSON.parse(readFileSync(join(dir, "voz.json"), "utf8")).escenas : [];
const escenas = [];
for (const [i, e] of con.entries()) {
  const quien = e.quien ?? "narrador", v = voces.personajes[quien], modelo = v.modelo ?? voces.modelo, ajustes = { ...voces.ajustes, ...v.ajustes };
  const huella = createHash("md5").update(JSON.stringify([e.texto, prueba ? v.say : [v.id, modelo, ajustes]])).digest("hex").slice(0, 10);
  const ya = previo.find((x) => x.id === e.id && x.huella === huella);
  if (ya && existsSync(join(dir, ya.archivo))) { escenas.push(ya); console.log(`${e.id}: sin cambios`); continue; }
  const archivo = `${e.id}.${prueba ? "wav" : "mp3"}`, f = join(dir, archivo); let palabras;
  if (prueba) execFileSync("say", ["-v", v.say, "-r", "175", "--file-format=WAVE", "--data-format=LEI16@44100", "-o", f, e.texto]);
  else {
    const vecino = (d) => (con[i + d] && (con[i + d].quien ?? "narrador") === quien ? con[i + d].texto : undefined);
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}/with-timestamps`, { method: "POST", headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ text: e.texto, model_id: modelo, previous_text: vecino(-1), next_text: vecino(1), voice_settings: ajustes }) });
    if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const j = await r.json(); writeFileSync(f, Buffer.from(j.audio_base64, "base64")); if (j.alignment) palabras = deLetras(j.alignment);
  }
  const s = segundos(f); if (!(s > 0.1)) throw new Error(`${e.id}: el audio ha salido vacío.`);
  escenas.push({ id: e.id, quien, texto: e.texto, archivo, segundos: +s.toFixed(3), huella, palabras: palabras ?? estimadas(e.texto, s) });
  console.log(`${e.id} (${quien}): ${s.toFixed(2)} s`);
}
writeFileSync(join(dir, "voz.json"), JSON.stringify({ id, prueba, escenas }, null, 1) + "\n");
