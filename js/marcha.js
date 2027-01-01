// Marcha do sapo: SÓ DESENHO. A física do andar (sapo.js) continua em micro-saltos de 3,5 a 4 por segundo; copiados na
// tela, eles viravam um escorregão tremido. Aqui o corpo desenhado segue a física com uma mola (velocidade contínua, no
// chão) e as quatro patas dão passos de verdade: cada uma fica plantada no mundo enquanto apoia e depois faz um arco até
// onde o corpo vai estar. Nada daqui volta para a física: posição, velocidade, rumo e colisão são lidos, nunca escritos.
import * as THREE from 'three';

const SEGUE = 11, VIRA = 14;                    // molas (1/s) da posição e do rumo desenhados
const RITMO = [0.95, 0.75, 0.45];               // passadas por segundo: base, por m/s de velocidade, a mais virando no lugar
const NO_AR = 0.42;                             // fração da passada em que cada pata está no ar
const ACERTO = 0.24, PERTO = 0.04;              // ao parar: tempo do passo de acerto (s) e folga até a pose sentada (m)
const LONGE = 0.27;                             // uma pata apoiada nunca fica mais longe que isto do lugar dela (m)
export const ARCO = { calcanhar: 0.13, ponta: 0.1, mao: 0.105 };   // altura do arco de cada pata (m)
// dois jeitos de andar, trocados só na virada da passada (as quatro patas no chão): devagar, um arrastar curto e agachado, com os pares em
// diagonal; no passo normal, pulinhos baixos: as duas coxas empurram juntas, as mãos chegam antes e amortecem, e o corpo desce agachado
export const DEFASAGEM = { BackL: 0, FrontR: 0.94, BackR: 0.5, FrontL: 0.44 };
const PULINHOS = { BackL: 0.865, BackR: 0.85, FrontL: 0, FrontR: 0.985 };
const PULA = [0.3, 0.2];                        // quanto do dedo começa o pulinho, e abaixo de quanto ele volta a arrastar
const ALTO = 0.085, EMPURRA = 0.85;              // altura do corpo no pulinho (m); quanto do avanço fica no voo (0 = velocidade igual o tempo todo)
const AUGE = 0.3, POUSA = 0.62;                 // em que ponto da passada o corpo está no alto, e em que ponto está mais agachado
const TAU = Math.PI * 2, volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), limita = THREE.MathUtils.clamp;

export function criarMarcha(s) {
  const M = { on: false, w: 0, fase: 0, vez: 0, x: 0, y: 0, z: 0, r: 0, vx: 0, vz: 0, vr: 0, vrMundo: 0, vel: 0, t: 0, rola: 0, sobe: 0, amassa: 0, ginga: 0, lado: 0, solta: {}, patas: {}, andando: false, adianta: 1, dura: ACERTO, pula: false, p: 0, bal: 0, cab: 0, incl: 0, frente: 0 };
  let ant = null, plat = null;
  const morro = (f, c, l) => { const d = f - c - Math.round(f - c); return Math.exp(-(d * d) / (l * l)); };   // subida e descida macias em volta de um ponto da passada
  const querPular = () => !s.naLama && (s.miudo?.f ?? 1) > PULA[M.pula ? 1 : 0];
  /** mola crítica exata: devolve [posição, velocidade] */
  const mola = (x, v, alvo, w, dt) => { const d = x - alvo, k = (v + w * d) * dt, e = Math.exp(-w * dt); return [alvo + (d + k) * e, (v - w * k) * e]; };
  /** o sapo foi levado (tronco que boia, esteira do estúdio): o desenho e as patas plantadas vão junto */
  M.levar = (dx, dz) => { M.x += dx; M.z += dz; if (ant) { ant.x += dx; ant.z += dz; } for (const k in M.patas) { const m = M.patas[k]; for (const v of [m.A, m.T, m.deA, m.deT]) if (v) { v.x += dx; v.z += dz; } } };
  M.passo = (dt) => {
    const fora = s.nadando || s.estado === 'escala' || s.estado === 'banho' || !!s.grudado, l = s.sobre ?? null;
    if (l && plat?.l === l) M.levar(l.x - plat.x, l.z - plat.z);
    plat = l ? { l, x: l.x, z: l.z } : null;
    if (!(dt > 0) || !ant || Math.hypot(s.x - ant.x, s.z - ant.z) > 0.6) {
      Object.assign(M, { x: s.x, y: s.y, z: s.z, r: s.rumo, vx: 0, vz: 0, vr: 0, vrMundo: 0, vel: 0, on: false, w: 0, andando: false }); ant = { x: s.x, y: s.y, z: s.z }; return;
    }
    const ox = M.x - ant.x, oy = M.y - ant.y, oz = M.z - ant.z; ant.x = s.x; ant.y = s.y; ant.z = s.z;   // folga do desenho no quadro anterior
    const anda = !!s.miudo && !fora;
    if (anda && !M.on) { M.on = true; M.vez++; M.pula = querPular(); M.fase = M.pula ? 0.86 : 0; M.vx = M.vz = 0; }
    if (anda) M.t = 0; else if (M.on) { M.t += dt; if (fora || s.estado !== 'chao' || s.carga !== null || M.t > 0.7 || (M.t > 0.05 && M.assentou)) M.on = false; }
    M.andando = anda; M.assentou = true;
    M.adianta = THREE.MathUtils.damp(M.adianta, anda ? 1 : 0, 10, dt);   // parando, o alvo do passo recua macio até a pose sentada
    M.w = THREE.MathUtils.damp(M.w, anda ? 1 : 0, anda ? 9 : 7, dt);
    if (M.on) {
      [M.x, M.vx] = mola(M.x, M.vx, s.x, SEGUE, dt); [M.z, M.vz] = mola(M.z, M.vz, s.z, SEGUE, dt);
      M.y = THREE.MathUtils.damp(M.y, s.chaoY, 14, dt);
    } else {   // fora do andar o desenho volta para cima da física e fica lá
      const k = Math.exp(-dt * 11), dx = ox * k, dz = oz * k, dy = oy * k;
      M.x = s.x + (Math.abs(dx) < 1e-4 ? 0 : dx); M.z = s.z + (Math.abs(dz) < 1e-4 ? 0 : dz); M.y = s.y + (Math.abs(dy) < 1e-4 ? 0 : dy); M.vx = s.vx; M.vz = s.vz;
    }
    // rumo desenhado: começa e termina a virada macio (a física sai de uma vez)
    { const r0 = M.r, [d, v] = mola(volta(M.r - s.rumo), M.vr, 0, fora ? 40 : VIRA, dt); M.r = s.rumo + d; M.vr = v; M.vrMundo = volta(M.r - r0) / dt; }
    M.vel = THREE.MathUtils.damp(M.vel, M.on ? Math.hypot(M.vx, M.vz) : 0, 8, dt);
    M.p = THREE.MathUtils.damp(M.p, M.pula ? 1 : 0, 9, dt);
    M.ritmo = RITMO[0] + 0.3 + 0.2 * M.p + RITMO[1] * M.vel + RITMO[2] * Math.min(1, Math.abs(M.vrMundo) / 3);
    if (s.naLama) M.ritmo = 0.9;   // na lama, passadas lentas: cada pé de trás que pisa é um dos passos contados
    M.dura = THREE.MathUtils.damp(M.dura, anda ? NO_AR / M.ritmo : ACERTO, 10, dt);
    if (anda) { const f = M.fase + dt * M.ritmo; if (f >= 1) M.pula = querPular(); M.fase = f % 1; }
    // corpo: tomba para o lado do apoio uma vez por passada; sobe e amassa duas (uma por par de patas que pisa)
    const f = M.fase * TAU, forca = M.w * (0.65 + 0.35 * Math.min(1, M.vel / 0.7));
    const g = 1 - 0.9 * M.p, h = M.p * M.w * (0.55 + 0.45 * Math.min(1, M.vel / 0.6)), up = morro(M.fase, AUGE, 0.15), ag = morro(M.fase, POUSA, 0.12);
    M.rola = 0.06 * g * forca * Math.cos(f - TAU * NO_AR / 2); M.lado = -0.014 * g * forca * Math.cos(f - TAU * NO_AR / 2);
    M.ginga = 0.075 * g * forca * Math.sin(f - TAU * NO_AR / 2);
    M.sobe = 0.006 * g * forca * Math.cos(2 * (f - TAU * NO_AR / 2)) + h * (ALTO * up - 0.01 * ag); M.amassa = -0.02 * g * forca * Math.cos(2 * (f - TAU * NO_AR / 2) - 0.5) + h * (0.075 * ag - 0.05 * morro(M.fase, 0.12, 0.1));
    M.incl = (1 - M.p) * M.w * 0.015 * Math.sin(2 * f) + h * (0.1 * morro(M.fase, 0.46, 0.13) - 0.16 * morro(M.fase, 0.14, 0.13));   // nariz sobe no empurrão e desce para as mãos receberem
    M.frente = h * EMPURRA * M.vel / M.ritmo / TAU * Math.sin(f - TAU * (AUGE - 0.02));   // o avanço acontece no voo: agachado, o corpo quase para em cima das patas
    M.bal = M.w * ((1 - M.p) * Math.sin(2 * f) + 1.6 * h * Math.sin(TAU * AUGE - f)); M.cab = M.w * (1 - M.p) * Math.sin(2 * f) - 0.8 * h * Math.sin(TAU * AUGE - f);
    M.solta = {};
  };
  const _o = new THREE.Vector3();
  /** onde está uma pata: A0/T0 = lugar dela na pose sentada (calcanhar e ponta; mão só A0); de = onde ela estava antes
   *  de começar a andar; piso(x, z) = chão que se vê. Escreve em A e T */
  M.pata = (nome, A, T, de, piso, folga, arco, dt) => {
    let m = M.patas[nome];
    const chao = (v, f) => { v.y = piso(v.x, v.z) + f; return v; };
    if (!m || m.vez !== M.vez) m = M.patas[nome] = { vez: M.vez, ar: false, q: 0, psi: 1, A: chao((de?.A ?? A).clone(), folga), T: T ? chao((de?.T ?? T).clone(), 0.003) : null };
    const psi = (M.fase + (M.pula ? PULINHOS : DEFASAGEM)[nome]) % 1, par = nome === 'BackL' || nome === 'FrontR' ? 0 : 1;
    const erro = Math.max(Math.hypot(m.A.x - A.x, m.A.z - A.z), T ? Math.hypot(m.T.x - T.x, m.T.z - T.z) : 0);
    const sai = M.andando ? psi < m.psi && psi < 0.2 : !m.certa && erro > PERTO && !(M.voando?.[1 - par] > 0);   // parando: um passo de acerto por par, um par de cada vez
    m.psi = psi; if (M.andando) m.certa = false;
    if (!m.ar && sai) { m.ar = true; m.q = 0; m.deA = m.A.clone(); m.deT = m.T?.clone(); m.amp = M.andando ? (M.pula ? 0.55 + 0.25 * Math.min(1, M.vel / 0.6) : 0.4) : Math.min(0.8, 0.3 + erro * 3); }
    if (m.ar) {
      m.q = M.andando ? Math.max(m.q, psi < NO_AR ? psi / NO_AR : 1) : m.q + dt / ACERTO;
      const q = Math.min(1, m.q), e = THREE.MathUtils.smoothstep(q, 0.04, 1);
      // pousa meia passada à frente: com o corpo passando por cima, a pata termina o apoio meia passada atrás
      const falta = (1 - q) * M.dura + M.adianta * ((1 - NO_AR) / 2 - 0.12 * M.p) / M.ritmo, g = limita(M.vrMundo * falta, -0.6, 0.6), c = Math.cos(g), n = Math.sin(g);
      const alvo = (v, f) => { const dx = v.x - M.x, dz = v.z - M.z; return chao(_o.set(M.x + dx * c + dz * n + M.vx * falta, 0, M.z - dx * n + dz * c + M.vz * falta), f); };
      const poe = (v, de, a, f, alto, atraso) => { v.copy(de).lerp(alvo(a, f), e); v.y = Math.max(v.y, piso(v.x, v.z) + f) + alto * m.amp * Math.sin(Math.PI * Math.pow(q, atraso)); };
      poe(m.A, m.deA, A, folga, arco[0], 0.8); if (T) poe(m.T, m.deT, T, 0.003, arco[1], 1.15);   // o calcanhar sobe antes, os dedos por último
      M.solta[nome] = 0.55 * Math.sin(Math.PI * q);
      if (m.q >= 1) { m.ar = false; m.certa = !M.andando; if (M.andando && nome.startsWith('Back') && !(M.pula && nome === 'BackR')) s.eventos.push({ tipo: 'pata' }); }
    } else {
      const dx = m.A.x - A.x, dz = m.A.z - A.z, d = Math.hypot(dx, dz);   // virando demais: a pata vem junto em vez de cruzar as pernas
      if (d > LONGE) { const k = LONGE / d - 1; for (const v of [m.A, m.T]) if (v) { v.x += dx * k; v.z += dz * k; } }
      chao(m.A, folga); if (m.T) chao(m.T, 0.003);
    }
    if (m.ar || (erro > PERTO && !m.certa)) M.assentou = false;
    (M.conta ??= [0, 0])[par] += m.ar && m.q < 0.7 ? 1 : 0;
    A.copy(m.A); if (T) T.copy(m.T);
  };
  M.fimPatas = () => { M.voando = M.conta; M.conta = [0, 0]; };
  return M;
}
