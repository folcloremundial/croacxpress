// Controle: o joystick fica TRAVADO no canto de baixo à esquerda (de fábrica); destravado nas opções, ele nasce onde o dedo encosta na metade esquerda; metade direita = arrastar gira
// a câmera; toques nos botões não viram nem um nem outro. Teclado para teste: WASD/setas, Espaço = pulo alto,
// C = cantar, Q/E giram a câmera.
// Duas zonas bem separadas: o miolo inteiro (até `anda`) é ANDAR; dali até a borda (`fora`), PULINHOS cada vez mais compridos.
// Entra em pular um pouco depois do risco e só volta a andar um pouco antes dele: no meio-termo o dedo não fica trocando.
const TAMANHOS = [{ anda: 20, fora: 35 }, { anda: 24, fora: 44 }, { anda: 30, fora: 54 }], ZONA_MORTA = 2;
export function criarControle(tela) {
  const c = { tam: 1, travado: true, j: null, cam: null, teclas: new Set(), giro: 0, reserva: null, toques: [], presos: new Map() };
  // computador (o ponteiro principal é o mouse): sem joystick nem botões de toque. Tocar na tela de um notebook os traz de volta, e o teclado ou o
  // clique os guarda de novo. No celular e no tablet eles ficam sempre
  const PC = !!window.matchMedia?.('(pointer: fine)').matches; c.toque = !PC;
  const guardar = () => { if (PC && !c.j && !c.presos.size) c.toque = false; };
  /** o lugar do joystick travado: no canto, livre da borda do aparelho */
  c.lugar = () => { const M = tela.margem ?? { e: 0, b: 0 }, r = TAMANHOS[c.tam].fora; return { x: M.e + r + 14, y: tela.alt - M.b - r - 15 }; };
  // o dedo que começa na borda do aparelho é do sistema (puxar as notificações, voltar): o jogo não segura o gesto nem gira a câmera com ele
  const daBorda = (e) => { const D = window.__deitado, t = e.changedTouches?.[0] ?? e; return !!D?.naBorda && (e.pointerType === 'touch' || !!e.changedTouches) && D.naBorda(t.clientX, t.clientY); };
  let sistema = false;   // o toque de agora nasceu na borda
  const bloquear = (e) => { if (e.type === 'touchstart') sistema = daBorda(e); if (e.cancelable && !(sistema && e.type.startsWith('touch'))) e.preventDefault(); };
  window.addEventListener('pointerdown', (e) => {
    const borda = daBorda(e), p = tela.paraLogico(e.clientX, e.clientY);
    if (borda && (e.clientY < 10 || e.clientY > innerHeight - 6)) return;   // bem na beirada: nem os botões
    if (e.pointerType === 'touch') c.toque = true; else if (e.pointerType === 'mouse') guardar();
    if (!borda) { bloquear(e); c.toques.push(p); }
    const r = c.reserva?.(p); if (borda && !r) return; if (r) { if (typeof r === 'function') c.presos.set(e.pointerId, r); return; }   // botão segurado: avisa quando soltar
    // travado, vale encostar nele ou logo em volta (o polegar não precisa acertar o meio); mais longe que isso o dedo gira a câmera
    const L = c.travado ? c.lugar() : p;
    if (c.toque && !c.j && p.x < tela.larg * 0.5 && Math.hypot(p.x - L.x, p.y - L.y) < TAMANHOS[c.tam].fora * 1.45 + 6) c.j = { id: e.pointerId, cx: L.x, cy: L.y, px: p.x, py: p.y, fixo: c.travado };
    else if (!c.cam) c.cam = { id: e.pointerId, ux: p.x, uy: p.y };
    try { e.target.setPointerCapture?.(e.pointerId); } catch {}
  }, { passive: false });
  window.addEventListener('pointermove', (e) => {
    const p = tela.paraLogico(e.clientX, e.clientY);
    if (c.j && e.pointerId === c.j.id) {
      c.j.px = p.x; c.j.py = p.y;
      // o dedo passou da borda: o círculo vem junto (virar para trás responde na hora)
      const dx = p.x - c.j.cx, dy = p.y - c.j.cy, d = Math.hypot(dx, dy), m = TAMANHOS[c.tam].fora * 1.15; if (d > m && !c.j.fixo) { c.j.cx += dx * (1 - m / d); c.j.cy += dy * (1 - m / d); }
    }
    else if (c.cam && e.pointerId === c.cam.id) {
      // medido em pontos de tela (o tamanho de verdade do dedo), não em pixels do jogo: o mesmo arrasto gira igual em qualquer tela.
      // Devagar é preciso, rápido rende mais; e o dedo que vai de lado um pouquinho torto não sobe nem desce a câmera
      const k = (tela.fator ?? 1) / (tela.dpr ?? 1), dx = (p.x - c.cam.ux) * k, dy = (p.y - c.cam.uy) * k, d = Math.hypot(dx, dy), t = performance.now(), v = d / Math.max(8, t - (c.cam.t ?? t - 16));
      c.cam.v = (c.cam.v ?? 0) * 0.7 + v * 0.3; c.cam.t = t; c.cam.ax = (c.cam.ax ?? 0) * 0.85 + Math.abs(dx); c.cam.ay = (c.cam.ay ?? 0) * 0.85 + Math.abs(dy);
      const g = (0.8 + Math.min(0.7, c.cam.v * 0.45)) * (c.sens ?? 1), reto = Math.min(1, Math.max(0.12, (c.cam.ay / (c.cam.ax + c.cam.ay + 1e-6) - 0.18) / 0.27));
      c.giro -= dx * 0.0098 * g; c.inclina = (c.inclina ?? 0) + dy * 0.0056 * g * reto * (c.inverter ? -1 : 1);   // arrastar para a direita olha para a direita
      c.cam.ux = p.x; c.cam.uy = p.y; c.ultimoGiro = t;
    }
  }, { passive: true });   // quem segura a rolagem da página é o touchmove, logo abaixo
  const soltar = (e) => { const f = c.presos.get(e.pointerId); if (f) { c.presos.delete(e.pointerId); f(e.type === 'pointercancel'); }   // true: o sistema tomou o dedo, não foi uma soltura de verdade
    if (c.j && e.pointerId === c.j.id) c.j = null; if (c.cam && e.pointerId === c.cam.id) c.cam = null; };
  window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
  for (const ev of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(ev, bloquear, { passive: false });
  const MAPA = { ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'c', KeyW: 'c', ArrowDown: 'b', KeyS: 'b', Space: 'pulo', KeyC: 'canto', KeyF: 'lingua', KeyV: 'carta', KeyQ: 'ge', KeyE: 'gd' };
  window.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = MAPA[e.code]; if (k) { guardar(); if (!c.teclas.has(k)) c.toques.push({ tecla: k }); c.teclas.add(k); e.preventDefault(); } });
  window.addEventListener('keyup', (e) => { const k = MAPA[e.code]; if (k) { c.teclas.delete(k); c.toques.push({ tecla: k, solta: true }); } });
  window.addEventListener('blur', () => { c.teclas.clear(); c.j = null; c.cam = null; for (const f of c.presos.values()) f(true); c.presos.clear(); });
  /** direção na tela (x direita, y para cima = frente) e força 0–1 */
  c.ler = () => {
    if (c.j) {
      const dx = c.j.px - c.j.cx, dy = c.j.py - c.j.cy, d = Math.hypot(dx, dy);
      if (d < ZONA_MORTA) return { x: 0, y: 0, f: 0 };
      const T = TAMANHOS[c.tam], volta = T.anda * 0.84;
      if (d > T.anda * 1.06) c.j.pula = true; else if (d < volta) c.j.pula = false;
      const f = c.j.pula ? 0.5 + 0.5 * Math.min(1, Math.max(0, (d - volta) / (T.fora * 0.96 - volta))) : 0.15 + 0.33 * Math.min(1, d / T.anda);
      return { x: (dx / d) * f, y: (-dy / d) * f, f };
    }
    let x = 0, y = 0;
    if (c.teclas.has('e')) x -= 1; if (c.teclas.has('d')) x += 1; if (c.teclas.has('c')) y += 1; if (c.teclas.has('b')) y -= 1;
    const d = Math.hypot(x, y); return d ? { x: x / d, y: y / d, f: 1 } : { x: 0, y: 0, f: 0 };
  };
  c.anel = () => { if (!c.j) { if (!c.travado || !c.toque) return null; const L = c.lugar(), T = TAMANHOS[c.tam]; return { anda: T.anda, r: T.fora, cx: L.x, cy: L.y, bx: L.x, by: L.y, pula: false, mexe: false, solto: true }; } const dx = c.j.px - c.j.cx, dy = c.j.py - c.j.cy, d = Math.hypot(dx, dy), T = TAMANHOS[c.tam], k = d > T.fora ? T.fora / d : 1; return { anda: T.anda, pula: !!c.j.pula, mexe: d >= ZONA_MORTA, cx: c.j.cx, cy: c.j.cy, bx: c.j.cx + dx * k, by: c.j.cy + dy * k, r: T.fora }; };
  c.reservar = (fn) => { c.reserva = fn; };
  return c;
}
