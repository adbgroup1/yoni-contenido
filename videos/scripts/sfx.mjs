#!/usr/bin/env node
// Efectos de Yoni por síntesis.   node scripts/sfx.mjs
import { azar, banda, cae, cuerda, env, len, midi, paso, pon, ruido, siembra, suma, tono, vol, wav } from "./audio.mjs";
siembra(5); const w = (n, x) => wav(`public/sfx/${n}.wav`, x); const lienzo = (s) => new Float32Array(len(s));
w("fuera", env(banda(ruido(len(0.45)), (t) => 500 + 3600 * Math.sin((Math.PI * t) / 0.45)), 0.2, 0.22)); // cambio de plano
w("entra", env(banda(ruido(len(0.24)), (t) => 900 + 5000 * (t / 0.24)), 0.1, 0.12));
w("pop", cae(tono(len(0.16), (t) => 380 + 900 * Math.exp(-t * 40)), 28));
w("contador", cae(suma(tono(len(0.3), 880), vol(tono(len(0.3), 1320), 0.5)), 16)); // sube el contador de «Solo una»
w("golpe", suma(cae(tono(len(0.7), (t) => 45 + 120 * Math.exp(-t * 30)), 6), vol(cae(paso(ruido(len(0.7)), 300), 9), 2)));
w("caida", env(tono(len(0.7), (t) => 900 - 1050 * t), 0.02, 0.05)); // silbido hacia abajo
w("muelle", cae(tono(len(0.7), (t) => 220 + 160 * Math.sin(2 * Math.PI * 11 * t) * Math.exp(-t * 3)), 4));
w("parpadeo", (() => { const x = lienzo(0.22); [0, 0.1].forEach((t) => pon(x, cae(tono(len(0.06), 1500 - t * 3000), 60), t)); return x; })());
w("carton", (() => { const x = lienzo(0.4); for (let i = 0; i < 16; i++) pon(x, cae(banda(ruido(len(0.05)), () => 700 + azar() * 1500), 70), azar() * 0.32, 0.4 + azar()); return x; })()); // careta que cruje
w("toc", cae(suma(tono(len(0.14), 210), vol(tono(len(0.14), 530), 0.5), vol(paso(ruido(len(0.14)), 1800), 0.8)), 45)); // golpe en cartón
w("pasos", (() => { const x = lienzo(1.2); for (let i = 0; i < 4; i++) pon(x, cae(paso(ruido(len(0.09)), 500), 50), i * 0.3, i % 2 ? 0.8 : 1); return x; })());
w("lluvia", env(suma(vol(banda(ruido(len(4)), () => 3800, 1.2), 0.5), (() => { const x = lienzo(4); for (let i = 0; i < 90; i++) pon(x, cae(tono(len(0.03), 900 + azar() * 2200), 160), azar() * 3.9, azar() * 0.6); return x; })()), 0.2, 0.3));
w("rayon", cae(banda(ruido(len(0.4)), (t) => 1400 + 1300 * Math.sin(2 * Math.PI * 9 * t), 0.25), 5)); // la música se corta
w("triste", (() => { const x = lienzo(1.7); [[0, 67], [0.35, 66], [0.7, 65], [1.05, 64]].forEach(([t, m], i) => pon(x, env(tono(len(i < 3 ? 0.32 : 0.62), (s) => midi(m) * (1 + 0.012 * Math.sin(2 * Math.PI * 6 * s)), (p) => Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.33 * Math.sin(3 * p)), 0.03, 0.1), t)); return x; })());
w("remate", suma(cae(paso(ruido(len(0.9)), 5000), 7), (() => { const x = lienzo(0.9); pon(x, cae(tono(len(0.2), 160), 20), 0); pon(x, cae(tono(len(0.2), 120), 20), 0.14); return x; })()));
w("grillos", (() => { const x = lienzo(2); for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) pon(x, env(tono(len(0.035), 4300), 0.008, 0.015), 0.1 + c * 0.62 + k * 0.05); return x; })());
w("timbre", (() => { const x = lienzo(1.3); pon(x, cae(tono(len(0.7), 660), 5), 0); pon(x, cae(tono(len(0.8), 523), 5), 0.45); return x; })());
w("vibra", (() => { const x = lienzo(1.3); [0, 0.7].forEach((t) => pon(x, env(tono(len(0.45), 155, (p) => Math.sign(Math.sin(p)) * 0.4 + Math.sin(p)), 0.02, 0.05), t)); return x; })()); // móvil
w("cuerda", cuerda(midi(60), 0.8, 0.9)); w("alegre", (() => { const x = lienzo(1.1); [60, 64, 67, 72].forEach((m, i) => pon(x, cuerda(midi(m), 0.7, 0.8, 0.996), i * 0.09)); return x; })());
