#!/usr/bin/env node
// Control obligatorio de un guion de Yoni. Sale con código 2 si algo incumple GUIA.md.   node scripts/control.mjs <ID>
import { existsSync, readFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
const NO = [
  [/\b(compra|comprad|descuento|oferta|enlace|link|tienda|próximamente|s[ií]gueme|s[ií]guenos|suscr[ií]bete)\b/i, "vende o pide seguir"],
  [/\b(zara|mercadona|ikea|netflix|whatsapp|tiktok|instagram|bizum|uber|glovo|amazon|primark|mcdonald'?s)\b/i, "nombra una marca"],
  [/\b(porro|coca[ií]na|droga|tabaco|cigarro|vape|apuesta deportiva|casino|borrach[oa]s?|pol[ií]tic[oa]|votar)\b/i, "tema prohibido"],
  [/\b(ustedes|platicar|chido|pana|boludo|ahorita)\b/i, "no suena a España"],
  [/cart[oó]n/i, "comenta que es de cartón (regla 4)"], ];
export function revisar(g, raiz = "public") {
  const f = [], a = [], frases = (g.tomas ?? []).flatMap((t) => (t.frases ?? []).map(([id, x]) => ({ id, x, quien: t.quien })));
  for (const k of ["id", "titulo", "serie", "APUESTA", "fondo"]) if (!String(g[k] ?? "").trim()) f.push(`falta «${k}»`);
  if (String(g.APUESTA ?? "").length < 80) f.push("APUESTA demasiado corta: patrón, a quién se lo mandan y por qué se quedan");
  if (!frases.length) f.push("no hay frases"); if (!g.planos?.length) f.push("no hay planos");
  for (const { id, x, quien } of frases) { for (const [re, por] of NO) if (re.test(x)) f.push(`${id} «${x.match(re)[0]}»: ${por}`);
    for (const s of x.split(/[.?!]+/)) if (s.trim().split(/\s+/).length > 12) a.push(`${id}: frase de más de 12 palabras`); if (quien === "narrador") f.push(`${id}: ya no hay narrador`); }
  const ids = frases.map((q) => q.id), usadas = (g.planos ?? []).filter((p) => p.voz).map((p) => p.voz);
  for (const i of ids) if (usadas.filter((u) => u === i).length !== 1) f.push(`la frase ${i} sale ${usadas.filter((u) => u === i).length} veces en los planos (debe ser 1)`);
  for (const u of usadas) if (!ids.includes(u)) f.push(`el plano usa «${u}», que no existe`);
  if (g.tomas?.length && !g.tomas.some((t) => t.quien === "yoni" && t.dentro)) f.push("no se oye la voz interior de Yoni");
  if (g.planos?.[0] && !g.planos[0].voz) f.push("el primer plano tiene que empezar hablando");
  if (g.planos?.length && !g.planos.some((p) => p.muda)) a.push("ninguna pausa con la música cortada");
  if (g.fondo && !existsSync(`${raiz}/fondos/${g.fondo}.png`)) f.push(`falta el fondo ${g.fondo}.png`);
  for (const p of g.planos ?? []) for (const lado of ["yoni", "otro"]) for (const pose of [p[lado]].flat()) if (pose && !existsSync(`${raiz}/sprites/${g.reparto?.[lado]}/${pose}.png`)) f.push(`falta la pose ${g.reparto?.[lado]}/${pose}`);
  // Variedad (desde V06): cada personaje que no es Yoni lleva una voz de su lista que no haya sonado en los 3 vídeos anteriores.
  const num = Number(/^V(\d+)$/.exec(g.id ?? "")?.[1] ?? 0); if (num >= 6) {
    const fichas = JSON.parse(readFileSync("voces.json", "utf8")).personajes, otras = (x) => (x.tomas ?? []).filter((t) => t.quien !== "yoni");
    const antes = [1, 2, 3].map((n) => `guiones/V${String(num - n).padStart(2, "0")}.json`).filter((x) => existsSync(x)).map((x) => JSON.parse(readFileSync(x)));
    const oidas = antes.flatMap((x) => otras(x).map((t) => t.voz ?? fichas[t.quien]?.voces?.[0]));
    for (const t of otras(g)) { const lista = fichas[t.quien]?.voces ?? [], libres = lista.filter((n) => !oidas.includes(n));
      if (!lista.includes(t.voz)) f.push(`«${t.quien}» necesita «voz» en su toma, de voces.json: ${libres.join(" | ")}`);
      else if (oidas.includes(t.voz) && libres.length) f.push(`la voz «${t.voz}» ya sonó en los 3 vídeos anteriores; usa: ${libres.join(" | ")}`); }
    if (antes[0] && antes[0].reparto?.otro && antes[0].reparto.otro === g.reparto?.otro) a.push(`repite personaje («${g.reparto.otro}») con el vídeo anterior: cámbialo si la idea lo permite`); }
  const v = `${raiz}/voz/${g.id}/voz.json`; if (existsSync(v)) { const z = JSON.parse(readFileSync(v)); for (const { id, x } of frases) if (z[id]?.texto !== x) f.push(`la voz de ${id} no corresponde al texto: vuelve a cortarla`);
    const s = (g.planos ?? []).reduce((t, p) => t + (p.voz ? (p.antes ?? .12) + (z[p.voz]?.segundos ?? 0) + (p.despues ?? .12) : p.seg ?? .6), 0); if (s < 20 || s > 45) f.push(`dura ${s.toFixed(1)} s (entre 20 y 45)`); }
  return { fallos: [...new Set(f)], avisos: [...new Set(a)] };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const id = process.argv[2]; if (!id) { console.error("Uso: node scripts/control.mjs <ID>"); process.exit(1); }
  const { fallos, avisos } = revisar(JSON.parse(readFileSync(`guiones/${id}.json`, "utf8")));
  avisos.forEach((x) => console.warn("aviso:", x)); if (fallos.length) { console.error(`✗ ${id} no se produce:\n- ${fallos.join("\n- ")}`); process.exit(2); } console.log(`✓ ${id} pasa el control`);
}
