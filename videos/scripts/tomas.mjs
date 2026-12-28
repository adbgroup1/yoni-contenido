#!/usr/bin/env node
// Genera por API las tomas de voz de un guion (una por personaje). Solo en la nube: necesita ELEVENLABS_API_KEY, que nunca se imprime.
//   node scripts/tomas.mjs <ID> [--rehacer yoni]     después: node scripts/cortar-voz.mjs <ID> && node scripts/oir.mjs <ID>
// Cada frase es [id, texto, tono?]; el tono va en inglés («whispering, panicking») y no sale en los subtítulos.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"; import { dirname } from "node:path";
const [id, op, solo] = process.argv.slice(2), KEY = process.env.ELEVENLABS_API_KEY;
if (!id) { console.error("Uso: node scripts/tomas.mjs <ID> [--rehacer <personaje>]"); process.exit(1); }
if (!KEY) throw new Error("Falta ELEVENLABS_API_KEY (solo está en la nube). En el Mac, las voces se hacen en la web de ElevenLabs.");
const API = "https://api.elevenlabs.io", H = { "xi-api-key": KEY, "Content-Type": "application/json" };
const g = JSON.parse(readFileSync(`guiones/${id}.json`, "utf8")), voces = JSON.parse(readFileSync("voces.json", "utf8"));
const pide = async (ruta, o = {}) => { const r = await fetch(API + ruta, { headers: H, signal: AbortSignal.timeout(120000), ...o }); if (!r.ok) throw new Error(`ElevenLabs ${r.status} en ${ruta.split("?")[0]}: ${(await r.text()).slice(0, 300)}`); return r; };
const buscar = async (nombre) => { // por nombre exacto: primero en la cuenta y luego en la biblioteca
  const q = encodeURIComponent(nombre.split(" - ")[0]), igual = (v) => v.name.trim().toLowerCase() === nombre.trim().toLowerCase();
  const mia = (await (await pide(`/v2/voices?page_size=100&search=${q}`)).json()).voices?.find(igual); if (mia) return { id: mia.voice_id };
  const v = (await (await pide(`/v1/shared-voices?page_size=100&language=es&search=${q}`)).json()).voices?.find(igual); if (!v) throw new Error(`No encuentro la voz «${nombre}»: no uses otra parecida, apúntalo y para.`);
  return { id: v.voice_id, dueno: v.public_owner_id };
};
for (const t of g.tomas) {
  if (existsSync(t.archivo) && !(op === "--rehacer" && solo === t.quien)) { console.log(`${t.quien}: ya hay toma`); continue; }
  const ficha = voces.personajes[t.quien], nombre = t.voz ?? ficha?.nombre ?? ficha?.voces?.[0]; if (!nombre) throw new Error(`«${t.quien}» no tiene voz en voces.json`);
  const p = { ...ficha, nombre, id: voces.ids?.[nombre] };
  let dueno; if (!p.id) { const v = await buscar(p.nombre); p.id = v.id; dueno = v.dueno; }
  const text = t.frases.map(([, x, tono]) => `${tono ? `[${tono}] ` : ""}${x}`).join(" [long pause] ");
  const body = JSON.stringify({ text, model_id: p.modelo ?? voces.modelo, voice_settings: { ...voces.ajustes, ...p.ajustes } });
  const habla = () => pide(`/v1/text-to-speech/${p.id}?output_format=mp3_44100_128`, { method: "POST", body }); let r;
  try { r = await habla(); } catch (e) { if (!dueno) throw e; // una voz de la biblioteca puede pedir que se añada antes a la cuenta
    const j = await (await pide(`/v1/voices/add/${dueno}/${p.id}`, { method: "POST", body: JSON.stringify({ new_name: `YONI · ${p.nombre}`.slice(0, 60) }) })).json(); p.id = j.voice_id ?? p.id; r = await habla(); }
  mkdirSync(dirname(t.archivo), { recursive: true }); const b = Buffer.from(await r.arrayBuffer()); writeFileSync(t.archivo, b); console.log(`${t.quien} (${nombre}): ${text.length} caracteres, ${(b.length / 16000).toFixed(1)} s`);
  (voces.ids ??= {})[nombre] = p.id; writeFileSync("voces.json", JSON.stringify(voces, null, 1) + "\n");
}
