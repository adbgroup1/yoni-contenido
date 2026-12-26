// node --test scripts/control.test.mjs
import test from "node:test"; import assert from "node:assert"; import { readFileSync } from "node:fs"; import { revisar } from "./control.mjs";
const g = () => JSON.parse(readFileSync("guiones/V01.json", "utf8")), falla = (cambia, re) => { const x = g(); cambia(x); assert.match(revisar(x).fallos.join("\n"), re); };
test("V01 pasa", () => assert.deepEqual(revisar(g()).fallos, []));
test("vender", () => falla((x) => (x.tomas[1].frases[0][1] = "Compra ya."), /vende/));
test("marca", () => falla((x) => (x.tomas[1].frases[0][1] = "Te hago un Bizum."), /marca/));
test("pose que no existe", () => falla((x) => (x.planos[0].yoni = "volando"), /volando/));
test("frase sin plano", () => falla((x) => x.planos.pop(), /y10 sale 0/));
test("voz antigua", () => falla((x) => (x.tomas[1].frases[0][1] = "Que no."), /y1 no corresponde/));
test("sin apuesta", () => falla((x) => delete x.APUESTA, /APUESTA/));
test("arranque mudo", () => falla((x) => delete x.planos[0].voz, /empezar hablando/));
