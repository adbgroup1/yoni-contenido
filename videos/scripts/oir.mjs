#!/usr/bin/env node
// «Oye» las frases ya cortadas: Gemini transcribe cada una y puntúa la interpretación. Sale con código 2 si una frase no dice lo que debe.
//   node scripts/oir.mjs <ID>      Necesita GEMINI_API_KEY (solo en la nube).
import { readFileSync } from "node:fs";
const id = process.argv[2], KEY = process.env.GEMINI_API_KEY, MODELO = process.env.GEMINI_MODEL ?? "gemini-3.8-flash"; if (!id) { console.error("Uso: node scripts/oir.mjs <ID>"); process.exit(1); } if (!KEY) throw new Error("Falta GEMINI_API_KEY (solo está en la nube).");
const dir = `public/voz/${id}`, voz = JSON.parse(readFileSync(`${dir}/voz.json`, "utf8")), ids = Object.keys(voz);
const limpia = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
const parecido = (a, b) => { const x = limpia(a), y = limpia(b), n = x.filter((w) => y.includes(w)).length; return (2 * n) / (x.length + y.length || 1); };
const parts = ids.flatMap((i) => [{ text: `Audio ${i}:` }, { inline_data: { mime_type: "audio/wav", data: readFileSync(`${dir}/${voz[i].archivo}`).toString("base64") } }]);
parts.push({ text: `Son frases sueltas de un corto de humor en español de España. Para CADA audio devuelve lo que se oye, palabra por palabra, sin corregirlo, y puntúa de 1 a 10 si suena a persona de España y no a robot. SOLO JSON: {"<id>":{"dice":"…","natural":n,"cortada":true|false}}` });
let j; for (let k = 0; k < 4 && !j; k++) { if (k) await new Promise((s) => setTimeout(s, 10000));
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": KEY }, signal: AbortSignal.timeout(90000), body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", temperature: 0 } }) }).catch((e) => ({ ok: false, status: e.name }));
  if (r.ok) try { j = JSON.parse((await r.json()).candidates[0].content.parts[0].text); } catch { console.warn("respuesta ilegible"); } else console.warn(`Gemini ${r.status}`); }
if (!j) { console.error("✗ no se ha podido oír: el vídeo no se aprueba sin esta comprobación"); process.exit(3); }
let mal = 0; for (const i of ids) { const q = j[i] ?? { dice: "" }, p = parecido(voz[i].texto, q.dice), falla = p < 0.75 || q.cortada || q.natural < 6; mal += falla; console.log(`${falla ? "✗" : "✓"} ${i} ${(p * 100).toFixed(0)}% natural ${q.natural ?? "?"}${q.cortada ? " CORTADA" : ""}${falla ? ` · oye «${q.dice}», debe decir «${voz[i].texto}»` : ""}`); }
process.exit(mal ? 2 : 0);
