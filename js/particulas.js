// Partículas de pixel (só PICO-8). Cada uma é um ponto (nenhum triângulo) e tem tamanho, opacidade e balanço próprios: a poeira cresce e se desfaz, o brilho cintila,
// o cisco flutua, a folha cai em zigue-zague e a gota afina no fim. O tipo sai das cores e do peso, ou vem pronto em p.tipo.
import * as THREE from 'three';
import { materialParticulas, uniformes } from './material.js';
const MAX = 900, BRANCO = [7], TIPO = { ponto: 0, poeira: 1, brilho: 2, cisco: 3, gota: 5, folha: 4 }, DE_PO = new Set([15, 4, 5, 6, 13, 2, 1]);
function tipoDe(p, cores, tam) {
  const g = p.grav ?? 0; if (p.vida < 0.16 || cores.length < 2 || tam > 3.5 && tam < 6.5) return 0;   // miras, linhas, bolhas e riscos: o desenho deles é outro
  if (g >= 4) return 5; if (tam > 6.5) return 1; if (cores.some((c) => c === 10 || c === 14 || c === 9 || c === 8)) return 2; if (cores[0] === 11 || cores[0] === 3) return g > 0 ? 4 : 3;
  return DE_PO.has(cores[0]) || (cores[0] === 7 && cores.includes(6) && !cores.includes(12)) ? 1 : 3;
}
/** número de 0 a 1 que muda de partícula para partícula sem gastar o sorteio do jogo */
const acaso = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
export function criarParticulas(cena, chaoFn) {
  const pos = new Float32Array(MAX * 3), cor = new Float32Array(MAX), tam = new Float32Array(MAX), extra = new Float32Array(MAX * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aCor', new THREE.BufferAttribute(cor, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aTam', new THREE.BufferAttribute(tam, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aExtra', new THREE.BufferAttribute(extra, 3).setUsage(THREE.DynamicDrawUsage));
  const matP = materialParticulas(), tela = new THREE.Vector2(), pts = new THREE.Points(geo, matP); pts.onBeforeRender = (r) => { const h = (r.getRenderTarget()?.height ?? r.getDrawingBufferSize(tela).y) / 2; if (matP.uniforms.altura.value !== h) { matP.uniforms.altura.value = h; matP.uniformsNeedUpdate = true; } }; pts.frustumCulled = false; pts.renderOrder = 3; cena.add(pts); const ENVIA = [geo.attributes.position, geo.attributes.aCor, geo.attributes.aTam, geo.attributes.aExtra];
  const P = Array.from({ length: MAX }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grav: 0, tam: 1, cores: BRANCO, vida: 0, vidaMax: 1, morreNoChao: false, tipo: 0, sem: 0 }));
  let nasceu = 0, conta = 0, livre = 0, usadas = 0;   // livre: daqui para baixo está tudo ocupado; usadas: só este tanto é andado, enviado e desenhado
  function emitir(p) {
    // qualidade gráfica: deixa passar só uma parte, espalhada por igual (sem sorteio, para o jogo seguir idêntico)
    conta += uniformes.fracaoPart.value; if (conta < 0.999) return; conta -= 1;
    let i = livre; while (i < MAX && P[i].vida > 0) i++; if (i === MAX) i = 0; livre = i + 1; if (livre > usadas) usadas = livre;
    const q = P[i]; q.x = p.x; q.y = p.y; q.z = p.z; q.vx = p.vx ?? 0; q.vy = p.vy ?? 0; q.vz = p.vz ?? 0; q.grav = p.grav ?? 0; q.tam = p.tam ?? 1; q.cores = p.cores ?? BRANCO; q.vida = q.vidaMax = p.vida; q.morreNoChao = !!p.morreNoChao;
    const s = q.sem = acaso(++nasceu % 9973), t = q.tipo = p.tipo ? TIPO[p.tipo] : tipoDe(p, q.cores, q.tam);
    if (t === 1) { q.tam = p.raio ?? 0.13 + 0.06 * Math.min(4, q.tam); q.tam *= 0.7 + 0.65 * s; q.vida = q.vidaMax = p.vida * (0.85 + 0.35 * acaso(nasceu + 0.5)); } else if (t === 2) q.tam = (3.4 + 1.3 * Math.min(3, q.tam)) * (0.5 + 0.75 * s); else if (t === 3 || t === 5) q.tam *= 0.8 + 0.9 * s; else if (t === 4) q.tam = 3 + 2.2 * s;
  }
  function atualizar(dt) {
    let fim = 0; const tinha = usadas; livre = MAX;
    for (let i = 0; i < tinha; i++) {
      const p = P[i];
      if (p.vida <= 0) { tam[i] = 0; if (i < livre) livre = i; continue; }
      p.vida -= dt; p.vy -= p.grav * dt; const T = p.tipo, u = Math.min(1, 1 - p.vida / p.vidaMax), f = p.sem * 6.283; let bx = 0, bz = 0, by = 0;
      if (T > 0 && T < 5) {   // o ar freia e balança: cada uma no seu ritmo
        const freia = Math.exp(-dt * (T === 1 ? 2.2 : T === 4 ? 1.6 : 0.7)), g = T === 4 ? 0.7 : T === 1 ? 0.14 : 0.2, w = 2.2 + 2.4 * p.sem, a = u * p.vidaMax * w + f; p.vx *= freia; p.vz *= freia; if (T === 1 || T === 4) p.vy *= freia; bx = Math.sin(a) * g; bz = Math.cos(a * 0.83 + f) * g; by = T === 4 ? 0.3 * Math.sin(a * 2) : 0; }
      p.x += (p.vx + bx) * dt; p.y += (p.vy + by) * dt; p.z += (p.vz + bz) * dt;
      if (p.morreNoChao && p.y < chaoFn(p.x, p.z)) p.vida = 0;
      const k = Math.min(p.cores.length - 1, Math.floor((1 - p.vida / p.vidaMax) * p.cores.length));
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; cor[i] = p.cores[k]; let mt = p.tam, al = 1; const some = (de) => { const q = Math.max(0, Math.min(1, (1 - u) / (1 - de))); return q * q * (3 - 2 * q); };
      if (T === 1) { mt *= 0.55 + 1.15 * Math.sqrt(u); al = 0.8 * Math.min(1, u * 9) * some(0.12); }
      else if (T === 2) { const c = 0.5 + 0.5 * Math.sin(u * p.vidaMax * (7 + 6 * p.sem) + f); mt *= (0.55 + 0.45 * c) * Math.min(1, 0.4 + u * 6) * (0.45 + 0.55 * some(0.4)); al = Math.min(1, u * 8) * some(0.5) * (0.6 + 0.4 * c); }
      else if (T === 3) al = Math.min(1, u * 6) * some(0.35) * (0.6 + 0.35 * p.sem);
      else if (T) { al = some(0.6); if (T === 5) mt *= 1 - 0.45 * u; } else if (p.tam > 3.5) al = some(0.65);
      const e = i * 3; extra[e] = T === 5 ? 3 : T; extra[e + 1] = al; extra[e + 2] = T === 4 ? (p.sem + 0.18 * Math.sin(u * p.vidaMax * 5 + f)) % 1 : p.sem;
      tam[i] = p.vida > 0 ? (T === 1 ? mt : Math.max(1, mt)) : 0; if (p.vida > 0) fim = i + 1; else if (i < livre) livre = i;
    }
    usadas = fim; if (livre > fim) livre = fim; pts.visible = fim > 0; geo.setDrawRange(0, fim); if (!fim) return;
    for (const a of ENVIA) { a.clearUpdateRanges(); a.addUpdateRange(0, fim * a.itemSize); a.needsUpdate = true; }
  }
  return { emitir, atualizar };
}
