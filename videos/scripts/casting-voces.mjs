#!/usr/bin/env node
// Casting: prueba voces de España de la biblioteca de ElevenLabs, Gemini las puntúa y se queda la mejor.
//   node scripts/casting-voces.mjs narrador --n 6 [--aplicar]     (roles: narrador, dani, marta, madre, jefe)
// Necesita ELEVENLABS_API_KEY y GEMINI_API_KEY: solo en la nube. Muestras en ../media/casting/<rol>/ para que Andrés las oiga.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const a = process.argv.slice(2), rol = a[0], N = a.includes("--n") ? Number(a[a.indexOf("--n") + 1]) : 6;
const ROLES = {
  narrador: { gender: "male", use_cases: "narrative_story", texto: "El joven español ante una llamada desconocida. Se queda inmóvil. Espera a que pare. Después, busca el número en internet. No era nadie. Nunca es nadie.", perfil: "narrador de documental de naturaleza, hombre, seco, tranquilo y serio, con humor porque NO se ríe; que no suene a anuncio ni a robot" },
  dani: { gender: "male", age: "young", texto: "Tío, una y nos vamos. En serio. Una. ¿Cuándo te he mentido yo?", perfil: "chico de veinte años, liante, simpático y con energía" },
  marta: { gender: "female", age: "young", texto: "No vas a volver a las doce. Llévate las llaves. Y una chaqueta.", perfil: "chica de veintitantos, sensata, irónica y con paciencia justa" },
  madre: { gender: "female", age: "middle_aged", texto: "Hijo, ¿has comido? No me cuelgues. ¿Qué has comido? Eso no es comer.", perfil: "madre española de cincuenta y tantos, cariñosa e insistente" },
  jefe: { gender: "male", age: "middle_aged", texto: "¿Tienes un minuto? Es una tontería. Lo necesito para hoy.", perfil: "jefe de oficina de unos cincuenta, amable en apariencia y pesado" },
}[rol];
if (!ROLES) { console.error("Rol: narrador, dani, marta, madre o jefe"); process.exit(1); }
const KEY = process.env.ELEVENLABS_API_KEY, GEM = process.env.GEMINI_API_KEY, MODELO = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
if (!KEY || !GEM) throw new Error("Faltan ELEVENLABS_API_KEY o GEMINI_API_KEY (están en el entorno de la nube).");
const H = { "xi-api-key": KEY, "Content-Type": "application/json" }, API = "https://api.elevenlabs.io/v1";
const voces = JSON.parse(readFileSync("voces.json", "utf8")), dir = `../media/casting/${rol}`; mkdirSync(dir, { recursive: true });
const { texto, perfil, ...filtro } = ROLES, vistas = new Map();
if (voces.personajes[rol].id) vistas.set(voces.personajes[rol].id, { voice_id: voces.personajes[rol].id, name: voces.personajes[rol].nombre });
for (const sort of ["trending", "cloned_by_count"]) for (const f of [filtro, { gender: filtro.gender, age: filtro.age }]) {
  const u = new URL(`${API}/shared-voices`); Object.entries({ page_size: 50, language: "es", accent: "peninsular", sort, ...f }).forEach(([k, v]) => v && u.searchParams.set(k, v));
  const r = await fetch(u, { headers: H }); if (!r.ok) { console.warn(`Biblioteca ${r.status}`); continue; }
  for (const v of (await r.json()).voices ?? []) if (v.language === "es" && v.accent === "peninsular" && !vistas.has(v.voice_id)) vistas.set(v.voice_id, v);
}
const prompt = `Eres director de casting de animación en España. Se busca: ${perfil}. Escucha y puntúa de 1 a 10 con criterio duro: acento (¿es claramente de España?), papel (¿encaja con lo que se busca?), natural (¿parece una persona y no una locución?), gracia (¿tiene gracia sin forzarla?). Devuelve SOLO JSON: {"acento":n,"papel":n,"natural":n,"gracia":n,"comentario":"una línea"}`;
const puntua = async (b) => { for (let k = 0; k < 3; k++) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": GEM }, signal: AbortSignal.timeout(120000),
    body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: "audio/mpeg", data: b.toString("base64") } }, { text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.2 } }) }).catch((e) => ({ ok: false, status: e.name }));
  if (r.ok) try { return JSON.parse((await r.json()).candidates[0].content.parts[0].text); } catch { return null; }
  console.warn(`Gemini ${r.status}`); await new Promise((s) => setTimeout(s, 8000)); } return null; };
const filas = [];
for (const v of [...vistas.values()].slice(0, N)) {
  const tts = () => fetch(`${API}/text-to-speech/${v.voice_id}?output_format=mp3_44100_128`, { method: "POST", headers: H, body: JSON.stringify({ text: texto, model_id: voces.modelo, voice_settings: voces.ajustes }) });
  const f = `${dir}/${v.voice_id}.mp3`; let b;
  if (existsSync(f)) b = readFileSync(f); else {
    let r = await tts(); if (!r.ok && v.public_owner_id) { await fetch(`${API}/voices/add/${v.public_owner_id}/${v.voice_id}`, { method: "POST", headers: H, body: JSON.stringify({ new_name: `YONI · ${v.name}`.slice(0, 60) }) }); r = await tts(); }
    if (!r.ok) { console.warn(`${v.name}: ${r.status}`); continue; } b = Buffer.from(await r.arrayBuffer()); writeFileSync(f, b); }
  const n = await puntua(b), nota = n ? +(n.papel * 0.4 + n.natural * 0.25 + n.gracia * 0.2 + n.acento * 0.15).toFixed(2) : null;
  filas.push({ id: v.voice_id, nombre: v.name, nota, ...n }); console.log(`${v.name}: ${nota ?? "sin nota"} ${n?.comentario ?? ""}`);
}
filas.sort((x, y) => (y.nota ?? 0) - (x.nota ?? 0)); writeFileSync(`${dir}/ranking.json`, JSON.stringify(filas, null, 1) + "\n");
const g = filas[0];
if (a.includes("--aplicar") && g?.nota >= 7.5 && g.acento >= 8) { voces.personajes[rol] = { ...voces.personajes[rol], id: g.id, nombre: g.nombre, nota: g.nota }; delete voces.personajes[rol].provisional; writeFileSync("voces.json", JSON.stringify(voces, null, 1) + "\n"); console.log(`Elegida: ${g.nombre} (${g.nota})`); }
else console.log("No se cambia voces.json.");
