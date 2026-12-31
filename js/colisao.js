// Colisão do mundo: tudo o que é construído (árvores, pedras, moitas, troncos caídos, casas, caixas de correio, toco
// do correio, pedestal, cogumelos) vira um cilindro vertical (x, z, raio, base, topo) numa grade de 4 m.
// · bloqueia: o que é mais alto que um degrau empurra o sapo (e as bolotas) para fora, deslizando pela borda;
// · telhado: em vez do topo reto, a superfície desenhada (as próprias telhas viram uma grade de alturas): o piso segue a inclinação que se vê;
// · dá apoio: o que é mais baixo que o degrau, ou o topo onde o sapo cai de um pulo, vira chão.
const CEL = 4;
/** altura do triângulo mais alto da lista (x, y, z × 3) na vertical de (x, z) */
function naFace(F, x, z) {
  let m = -Infinity;
  for (let i = 0; i < F.length; i += 9) {
    const ax = F[i], az = F[i + 2], bx = F[i + 3] - ax, bz = F[i + 5] - az, cx = F[i + 6] - ax, cz = F[i + 8] - az, D = bx * cz - bz * cx; if (Math.abs(D) < 1e-9) continue;
    const px = x - ax, pz = z - az, u = (px * cz - pz * cx) / D, v = (bx * pz - bz * px) / D; if (u < -1e-4 || v < -1e-4 || u + v > 1.0002) continue;
    const y = F[i + 1] + u * (F[i + 4] - F[i + 1]) + v * (F[i + 7] - F[i + 1]); if (y > m) m = y;
  }
  return m;
}
const PASSO = 0.12;
/** grade de alturas de umas geometrias já no lugar do mundo: em cada ponto, a face mais alta. { x, z, r, base, sup(x, z) }; sup = -Infinity fora do desenho */
export function relevoDe(geos) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, base = Infinity;
  for (const g of geos) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); base = Math.min(base, p[i + 1]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]); } }
  const nx = Math.ceil((x1 - x0) / PASSO) + 1, nz = Math.ceil((z1 - z0) / PASSO) + 1, H = new Float32Array(nx * nz).fill(-Infinity);
  for (const g of geos) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 9) {
    const ax = p[i], az = p[i + 2], bx = p[i + 3] - ax, bz = p[i + 5] - az, cx = p[i + 6] - ax, cz = p[i + 8] - az, D = bx * cz - bz * cx; if (Math.abs(D) < 1e-7) continue;
    const i0 = Math.ceil((Math.min(ax, p[i + 3], p[i + 6]) - x0) / PASSO - 1e-3), i1 = Math.floor((Math.max(ax, p[i + 3], p[i + 6]) - x0) / PASSO + 1e-3), j0 = Math.ceil((Math.min(az, p[i + 5], p[i + 8]) - z0) / PASSO - 1e-3), j1 = Math.floor((Math.max(az, p[i + 5], p[i + 8]) - z0) / PASSO + 1e-3);
    for (let j = Math.max(0, j0); j <= Math.min(nz - 1, j1); j++) for (let k = Math.max(0, i0); k <= Math.min(nx - 1, i1); k++) { const px = x0 + k * PASSO - ax, pz = z0 + j * PASSO - az, u = (px * cz - pz * cx) / D, v = (bx * pz - bz * px) / D; if (u < -1e-3 || v < -1e-3 || u + v > 1.002) continue; const y = p[i + 1] + u * (p[i + 4] - p[i + 1]) + v * (p[i + 7] - p[i + 1]); if (y > H[j * nx + k]) H[j * nx + k] = y; }
  } }
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  return { x, z, r: Math.hypot(x1 - x0, z1 - z0) / 2, base, sup(px, pz) {
    const a = (px - x0) / PASSO, b = (pz - z0) / PASSO, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return -Infinity; let s = 0, w = 0; const u = a - i, v = b - j, q = j * nx + i;
    for (let k = 0; k < 4; k++) { const h = H[q + (k & 1) + (k >> 1) * nx], f = (k & 1 ? u : 1 - u) * (k >> 1 ? v : 1 - v); if (h > -1e9) { s += h * f; w += f; } } return w > 0.45 ? s / w : -Infinity; } };
}
export function criarColisao() {
  const grade = new Map(), copas = new Map(), todos = [], rochas = [];
  const chave = (i, j) => i * 1000 + j;
  function adicionar(s) {
    // s: { x, z, r, base, topo, tipo, rampa }. rampa: só para coisa mais fina que o raio que a câmera enxerga (rMin), a barraca do Cais e os rochedos do
    // Pedregal: ela passa por cima, sem chegar perto do sapo. { folga em volta, alto = quanto passa acima do topo, ladeira = de que distância começa a subir }, em metros. O sapo não percebe
    todos.push(s); if (s.rampa) rochas.push(s);
    const i0 = Math.floor((s.x - s.r) / CEL), i1 = Math.floor((s.x + s.r) / CEL);
    const j0 = Math.floor((s.z - s.r) / CEL), j1 = Math.floor((s.z + s.r) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = chave(i, j); let l = grade.get(k); if (!l) grade.set(k, (l = [])); l.push(s);
    }
    if (s.soApoio && s.tipo === 'copa') {   // as folhas passam do disco onde se pisa: grade própria, só para a câmera
      const R = s.r + Math.min(1.3, s.r); for (let i = Math.floor((s.x - R) / CEL); i <= Math.floor((s.x + R) / CEL); i++) for (let j = Math.floor((s.z - R) / CEL); j <= Math.floor((s.z + R) / CEL); j++) { const k = chave(i, j); if (!copas.has(k)) copas.set(k, []); copas.get(k).push(s); }
    }
    return s;
  }
  /** tira um sólido (o provisório, que só guardava o lugar durante o plantio) */
  function remover(s) { const k = todos.indexOf(s); if (k < 0) return; todos.splice(k, 1); for (const l of grade.values()) { const i = l.indexOf(s); if (i >= 0) l.splice(i, 1); } }
  const VAZIO = [], FUNDO = 0.75;   // até este tanto abaixo das telhas, quem está no vão do telhado sobe para cima delas
  /** telhado com o formato desenhado: r = relevoDe(...) ou { x, z, r, base (o beiral), sup(x, z) } */
  function telhado(r, tipo = 'telhado') { return adicionar({ topo: -Infinity, ...r, tipo, soApoio: true }); }
  /** a altura das telhas em (x, z) para quem está com os pés em yPe; -Infinity se não é chão para ele (ex.: embaixo do beiral) */
  const telhas = (s, x, z, yPe, degrau) => { const h = s.sup(x, z); return h <= yPe + degrau || yPe > s.base - 0.05 && h < yPe + FUNDO ? h : -Infinity; };
  const perto = (x, z) => grade.get(chave(Math.floor(x / CEL), Math.floor(z / CEL))) ?? VAZIO;
  /** topo mais alto que dá apoio em (x, z) para quem está com os pés em yPe (sobe até `degrau`); -Infinity se nenhum */
  function apoio(x, z, yPe, raio = 0, degrau = 0.3) {
    let m = -Infinity;
    for (const s of perto(x, z)) {
      if (s.sup) { const h = telhas(s, x, z, yPe, degrau); if (h > m) m = h; continue; }
      if (s.topo > yPe + degrau || s.topo <= m) continue;
      if (Math.hypot(x - s.x, z - s.z) < s.r + raio * 0.35) m = s.topo;
    }
    return m;
  }
  /** altura do que está embaixo de UMA pata em (x, z): só o que se vê (rv = raio desenhado; faces = triângulos da
   *  pedra; perfil = lombo de raiz e de tronco deitado). yPe = altura do corpo: o que passa de um degrau acima dele não é chão. -Infinity se não há nada */
  function sobPata(x, z, yPe, degrau = 0.34) {
    let m = -Infinity;
    for (const s of perto(x, z)) {
      if (s.sup) { const h = telhas(s, x, z, yPe, degrau); if (h > m) m = h; continue; }
      if (s.topo > yPe + degrau || s.topo <= m) continue;
      const d = Math.hypot(x - s.x, z - s.z), p = s.perfil;
      if (!p) { if (d < (s.rv ?? s.r)) m = s.faces ? Math.max(m, naFace(s.faces, x, z)) : s.topo; continue; }
      if (d >= p.rb) continue;
      const h = s.topo - (d <= p.rt ? 0 : d <= p.ro ? p.qo * (d - p.rt) / (p.ro - p.rt) : p.qo + (p.qb - p.qo) * (d - p.ro) / (p.rb - p.ro));
      if (h > m) m = h;
    }
    return m;
  }
  /** o sólido que segura quem está em cima de (x, z) na altura y (o corpo pode estar um pouco para fora da beirada) */
  function qualApoio(x, z, y, folga = 0.26) { let m = null; for (const s of perto(x, z)) if (s.sup) { if (Math.abs(s.sup(x, z) - y) < 0.12 && !m) m = s; } else if (Math.abs(s.topo - y) < 0.12 && Math.hypot(x - s.x, z - s.z) < s.r + folga && (!m || s.r > m.r)) m = s; return m; }
  /** empurra um círculo (raio) com os pés em yPe para fora dos sólidos que ele não consegue subir. Devolve {x,z,bateu,nx,nz} */
  function empurrar(x, z, raio, yPe, degrau = 0.3, altura = 0.6, rMin = 0) {
    let bateu = false, nx = 0, nz = 0, solido = null;
    for (let it = 0; it < 2; it++) for (const s of perto(x, z)) {
      if (s.sup) {   // de lado, contra as telhas: escorrega para fora, descendo a água do telhado
        if (rMin > 1) continue; const h = s.sup(x, z), f = h - yPe - degrau; if (!(f > 0 && f < FUNDO && yPe > s.base - 0.05)) continue; const e = 0.13, v = (a, b) => { const q = s.sup(a, b); return q > -1e9 ? q : s.base; }, gx = (v(x + e, z) - v(x - e, z)) / (2 * e), gz = (v(x, z + e) - v(x, z - e)) / (2 * e), g = Math.hypot(gx, gz); if (g < 0.15) continue;
        const p = Math.min(0.12, f / g); nx = -gx / g; nz = -gz / g; x += nx * p; z += nz * p; bateu = true; solido = s; continue;
      }
      if (s.soApoio || s.topo <= yPe + degrau || s.base > yPe + altura || s.r < rMin) continue;   // copa: só chão, não parede
      const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), min = s.r + raio;
      if (d >= min) continue;
      const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0;
      x = s.x + ux * min; z = s.z + uz * min; bateu = true; nx = ux; nz = uz; solido = s;
    }
    return { x, z, bateu, nx, nz, solido };
  }
  /** o círculo encosta em algum sólido? (mesma conta do empurrar, sem montar resposta: a câmera pergunta muito por quadro) */
  function bate(x, z, raio, yPe, degrau = 0.3, altura = 0.6, rMin = 0, semToco = false) {
    for (const s of perto(x, z)) {
      if (semToco && s.tipo === 'toco') continue;   // baixinho: não esconde o sapo
      if (s.sup) { const h = s.sup(x, z); if (h > yPe + degrau && s.base < yPe + altura) return true; continue; }
      if (s.soApoio || s.topo <= yPe + degrau || s.base > yPe + altura || s.r < rMin) continue;
      const min = s.r + raio; if (Math.hypot(x - s.x, z - s.z) < min) return true;
    }
    return false;
  }
  /** altura mínima da câmera em (x, z) para passar por cima dos rochedos e da barraca: uma ladeira, sem degrau. -Infinity longe de todos */
  function rampa(x, z) {
    let m = -Infinity; for (const s of rochas) { const dx = x - s.x, dz = z - s.z, R = s.r + s.rampa.folga + s.rampa.ladeira; if (dx > R || dx < -R || dz > R || dz < -R) continue; const k = Math.min(1, (R - Math.hypot(dx, dz)) / (s.rampa.ladeira - 0.2)); if (k <= 0) continue; const y = s.base + (s.topo + s.rampa.alto - s.base) * k * k * (3 - 2 * k); if (y > m) m = y; }
    return m;
  }
  /** o ponto está dentro da folhagem de uma copa? (só a câmera pergunta) */
  function folhagem(x, y, z) {
    for (const s of copas.get(chave(Math.floor(x / CEL), Math.floor(z / CEL))) ?? VAZIO) if (y > s.base - 0.6 && y < s.topo + Math.min(1.9, s.r * 1.4) && Math.hypot(x - s.x, z - s.z) < s.r + Math.min(1.3, s.r)) return true;
    return false;
  }
  /** a altura para a câmera em (x, y, z) passar por cima do que é baixo (moita, pedra, toco, caixote): sobe numa ladeirinha, sem degrau. -Infinity se não há nada.
   *  O que passa mais de 1,5 m acima dela é tronco ou parede: ali quem resolve é o pontilhado */
  function porCima(x, y, z) {
    let m = -Infinity; const F = 0.7;
    for (const s of perto(x, z)) { if (s.sup || s.soApoio || s.base > y + 0.4 || s.topo > y + 1.5 || s.r < 0.25) continue; const k = (s.r + F - Math.hypot(x - s.x, z - s.z)) / F; if (k <= 0) continue; const h = s.topo + 0.35 - (1 - Math.min(1, k)) * 0.8; if (h > m) m = h; }
    return m;
  }
  /** a câmera em (x, y, z), olhando para (mx, mz), está dentro de um tronco ou de um toco alto, ou colada na casca? Devolve a que distância da mira ela sai
   *  pela frente e por trás da madeira, em metros no chão; null se está livre. O que é baixo ela passa por cima (porCima) */
  const GRUDA = 0.75, ANTES = 0.3, _m = [0, 0, 0];   // [frente, trás, quanto já vale: vai de 0 a 1 nos últimos ANTES metros até encostar]
  function madeira(mx, mz, x, y, z) {
    const D = Math.hypot(x - mx, z - mz) || 1, ux = (x - mx) / D, uz = (z - mz) / D; let achou = false;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of perto(x + i * 1.5, z + j * 1.5)) {
      if (s.sup || s.soApoio || s.tipo !== 'arvore' && s.tipo !== 'toco-alto' || s.base > y + 0.4 || s.topo < y - 0.3) continue;
      const R = s.r + GRUDA, falta = Math.hypot(x - s.x, z - s.z) - R; if (falta >= ANTES) continue; const a = (s.x - mx) * ux + (s.z - mz) * uz, l2 = (s.x - mx) ** 2 + (s.z - mz) ** 2 - a * a, m = Math.sqrt(Math.max(0, R * R - l2));
      _m[0] = achou ? Math.min(_m[0], a - m) : a - m; _m[1] = achou ? Math.max(_m[1], a + m) : a + m; _m[2] = Math.max(achou ? _m[2] : 0, Math.min(1, 1 - falta / ANTES)); achou = true;
    }
    return achou ? _m : null;
  }
  return { perto, porCima, madeira, folhagem, rampa, adicionar, remover, telhado, apoio, sobPata, qualApoio, empurrar, bate, todos };
}
