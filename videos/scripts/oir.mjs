#!/usr/bin/env node
// «Oye» las frases ya cortadas: Gemini transcribe cada una y puntúa la interpretación. Sale con código 2 si una frase no dice lo que debe.
//   node scripts/oir.mjs <ID>      Necesita GEMINI_API_KEY (solo en la nube).
import { readFileSync } from "node:fs";
const id = process.argv[2], KEY = process.env.GEMINI_API_KEY, MODELOS = (process.env.GEMINI_MODEL ?? "gemini-3.8-flash,gemini-flash-latest,gemini-flash-lite-latest").split(","); if (!id) { console.error("Uso: node scripts/oir.mjs <ID>"); process.exit(1); } if (!KEY) throw new Error("Falta GEMINI_API_KEY (solo está en la nube).");
const dir = `public/voz/${id}`, voz = JSON.parse(readFileSync(`${dir}/voz.json`, "utf8")), ids = Object.keys(voz);
const limpia = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
const parecido = (a, b) => { const x = limpia(a), y = limpia(b), n = x.filter((w) => y.includes(w)).length; return (2 * n) / (x.length + y.length || 1); };
const parts = ids.flatMap((i) => [{ text: `Audio ${i}:` }, { inline_data: { mime_type: "audio/wav", data: readFileSync(`${dir}/${voz[i].archivo}`).toString("base64") } }]);
parts.push({ text: `Son frases sueltas de un corto de humor en español de España. Para CADA audio devuelve lo que se oye, palabra por palabra, sin corregirlo, y puntúa de 1 a 10 si suena a persona de España y no a robot. SOLO JSON: {"<id>":{"dice":"…","natural":n,"cortada":true|false}}` });
let j; for (let k = 0; k < MODELOS.length * 2 && !j; k++) { const m = MODELOS[k % MODELOS.length]; if (k && k % MODELOS.length === 0) await new Promise((s) => setTimeout(s, 20000)); // si un modelo está saturado, prueba el siguiente
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": KEY }, signal: AbortSignal.timeout(60000), body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", temperature: 0 } }) }).catch((e) => ({ ok: false, status: e.name }));
  if (r.ok) try { j = JSON.parse((await r.json()).candidates[0].content.parts[0].text); console.log(`oído con ${m}`); } catch { console.warn(`${m}: respuesta ilegible`); } else console.warn(`${m}: ${r.status}`); }
// Último recurso: ElevenLabs transcribe. Comprueba las palabras, no la naturalidad.
if (!j && process.env.ELEVENLABS_API_KEY) { const t = {}; let bien = true;
  for (const i of ids) { const f = new FormData(); f.append("model_id", "scribe_v2"); f.append("language_code", "es"); f.append("file", new Blob([readFileSync(`${dir}/${voz[i].archivo}`)]), voz[i].archivo);
    const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY }, body: f, signal: AbortSignal.timeout(60000) }).catch((e) => ({ ok: false, status: e.name }));
    if (!r.ok) { console.warn(`ElevenLabs ${r.status}`); bien = false; break; } t[i] = { dice: (await r.json()).text }; }
  if (bien) { j = t; console.log("oído con ElevenLabs: solo palabras, naturalidad sin puntuar"); } }
if (!j) { console.error("✗ no se ha podido oír: el vídeo no se aprueba sin esta comprobación"); process.exit(3); }
let mal = 0; for (const i of ids) { const q = j[i] ?? { dice: "" }, p = parecido(voz[i].texto, q.dice), falla = p < 0.75 || q.cortada || q.natural < 6; mal += falla; console.log(`${falla ? "✗" : "✓"} ${i} ${(p * 100).toFixed(0)}% natural ${q.natural ?? "?"}${q.cortada ? " CORTADA" : ""}${falla ? ` · oye «${q.dice}», debe decir «${voz[i].texto}»` : ""}`); }
process.exit(mal ? 2 : 0);
