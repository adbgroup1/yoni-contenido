#!/usr/bin/env node
// Escribe src/videos.gen.ts con todos los guiones que ya tienen voz. Lo llama render.sh: nadie toca Root.tsx para añadir un vídeo.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
const ids = readdirSync("guiones").filter((f) => /^V\d+\.json$/.test(f)).map((f) => f.slice(0, -5)).filter((i) => existsSync(`public/voz/${i}/voz.json`)).sort();
writeFileSync("src/videos.gen.ts", `// Generado por scripts/registrar.mjs: no editar.\nimport type { Frase, Guion } from "./PorDentro";\n${ids.map((i) => `import g${i} from "../guiones/${i}.json";\nimport v${i} from "../public/voz/${i}/voz.json";`).join("\n")}\nexport const VIDEOS = [${ids.map((i) => `[g${i}, v${i}]`).join(", ")}] as unknown as [Guion, Record<string, Frase>][];\n`);
console.log("registrados:", ids.join(" "));
