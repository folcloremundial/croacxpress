// Água com física: simulação de água rasa por "canos virtuais" numa grade de células de 1 m (sem three; testável no Node).
// Cada célula guarda o fundo (terreno) e a profundidade; a água corre para onde a superfície é mais baixa, enche os
// buracos, desce os patamares como cachoeira e forma ondas quando o sapo cai ou nada. Velocidade da correnteza por
// célula (empurra o sapo e as folhas). Chuva por região, nascente e infiltração (a lâmina fina some no chão seco).
export function criarAgua({ N, celula = 1, x0, z0, fundo, regiaoDe }) {
  const n = N * N;
  const b = new Float32Array(n), d = new Float32Array(n);
  const fL = new Float32Array(n), fR = new Float32Array(n), fT = new Float32Array(n), fB = new Float32Array(n);
  const vx = new Float32Array(n), vz = new Float32Array(n), reg = new Uint8Array(n);
  for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
    const x = x0 + (ix + 0.5) * celula, z = z0 + (iz + 0.5) * celula, i = iz * N + ix;
    b[i] = fundo(x, z); reg[i] = regiaoDe ? regiaoDe(x, z) : 0;
  }
  const G = 9.81, AMORTECE = 0.996, INFILTRA = 0.006, LAMINA = 0.05, MAX = 4;
  // faixa molhada de cada linha (coluna mínima e máxima com água ou fluxo): célula seca e sem fluxo dá sempre zero, então
  // a conta pula o vale seco e o resultado é o mesmo. Com chuva, tudo entra na conta.
  const li = new Int16Array(N), hi = new Int16Array(N), l2 = new Int16Array(N), h2 = new Int16Array(N);
  const tudo = () => { li.fill(0); hi.fill(N - 1); };
  tudo();
  const ag = { li, hi, N, celula, x0, z0, b, d, vx, vz, chuva: [0, 0, 0, 0], fontes: [], total: 0 };

  ag.indice = (x, z) => {
    const ix = Math.floor((x - x0) / celula), iz = Math.floor((z - z0) / celula);
    return ix < 0 || iz < 0 || ix >= N || iz >= N ? -1 : iz * N + ix;
  };
  /** Profundidade interpolada (bilinear) no ponto. */
  ag.amostrar = (x, z, campo = d) => {
    const fx = (x - x0) / celula - 0.5, fz = (z - z0) / celula - 0.5;
    const ix = Math.max(0, Math.min(N - 2, Math.floor(fx))), iz = Math.max(0, Math.min(N - 2, Math.floor(fz)));
    const tx = Math.min(1, Math.max(0, fx - ix)), tz = Math.min(1, Math.max(0, fz - iz)), i = iz * N + ix;
    return (campo[i] * (1 - tx) + campo[i + 1] * tx) * (1 - tz) + (campo[i + N] * (1 - tx) + campo[i + N + 1] * tx) * tz;
  };
  ag.superficie = (x, z) => {
    const i = ag.indice(x, z); if (i < 0) return -99;
    return ag.amostrar(x, z, b) + ag.amostrar(x, z, d);
  };
  ag.profundidade = (x, z) => (ag.indice(x, z) < 0 ? 0 : ag.amostrar(x, z, d));
  ag.velocidade = (x, z) => ({ x: ag.amostrar(x, z, vx), z: ag.amostrar(x, z, vz) });
  /** Empurra a água num ponto (onda): + levanta, − afunda; conserva o volume em volta. */
  ag.perturbar = (x, z, forca, raio = 1) => {
    const i = ag.indice(x, z); if (i < 0 || d[i] < 0.03) return;
    const r = Math.max(1, Math.round(raio / celula)), ix0 = i % N, iz0 = (i / N) | 0;
    let anel = [];
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (!dx && !dz) continue;
      const jx = ix0 + dx, jz = iz0 + dz; if (jx < 0 || jz < 0 || jx >= N || jz >= N) continue;
      const j = jz * N + jx; if (d[j] > 0.03) anel.push(j);
    }
    if (!anel.length) return;
    const q = Math.max(-d[i] * 0.5, forca);
    d[i] -= q; for (const j of anel) d[j] += q / anel.length;
  };
  ag.encher = (fn) => { tudo(); for (let i = 0; i < n; i++) { const ix = i % N, iz = (i / N) | 0; d[i] = Math.max(0, fn(x0 + (ix + 0.5) * celula, z0 + (iz + 0.5) * celula, b[i])); } };

  ag.passo = (dt) => {
    // 1) chuva, nascentes e infiltração
    if (ag.chuva.some((c) => c)) tudo();
    for (let iz = 0; iz < N; iz++) for (let i = iz * N + li[iz], f = iz * N + hi[iz]; i <= f; i++) {
      const c = ag.chuva[reg[i]]; if (c) d[i] += c * dt;
      if (d[i] > 0 && d[i] < LAMINA) d[i] = Math.max(0, d[i] - INFILTRA * dt);
    }
    for (const f of ag.fontes) { const i = ag.indice(f.x, f.z); if (i >= 0) { d[i] += f.vazao * dt / (celula * celula); const iz = (i / N) | 0, ix = i % N; if (ix < li[iz]) li[iz] = ix; if (ix > hi[iz]) hi[iz] = ix; } }
    // 2) fluxo entre vizinhos pela diferença de superfície
    const k = dt * G / celula;
    for (let iz = 0; iz < N; iz++) for (let ix = li[iz], f = hi[iz]; ix <= f; ix++) {
      const i = iz * N + ix, H = b[i] + d[i];
      fL[i] = ix > 0 ? Math.max(0, fL[i] * AMORTECE + k * (H - b[i - 1] - d[i - 1])) : 0;
      fR[i] = ix < N - 1 ? Math.max(0, fR[i] * AMORTECE + k * (H - b[i + 1] - d[i + 1])) : 0;
      fT[i] = iz > 0 ? Math.max(0, fT[i] * AMORTECE + k * (H - b[i - N] - d[i - N])) : 0;
      fB[i] = iz < N - 1 ? Math.max(0, fB[i] * AMORTECE + k * (H - b[i + N] - d[i + N])) : 0;
      const s = (fL[i] + fR[i] + fT[i] + fB[i]) * dt;
      if (s > d[i] * celula * celula) { const e = s > 0 ? (d[i] * celula * celula) / s : 0; fL[i] *= e; fR[i] *= e; fT[i] *= e; fB[i] *= e; }
    }
    // 3) volume e velocidade
    let tot = 0;
    const A = celula * celula;
    for (let iz = 0; iz < N; iz++) {   // quem recebe: a faixa das linhas vizinhas, com uma célula de folga
      let a = N, z = -1;
      for (let j = Math.max(0, iz - 1); j <= Math.min(N - 1, iz + 1); j++) if (hi[j] >= li[j]) { if (li[j] < a) a = li[j]; if (hi[j] > z) z = hi[j]; }
      l2[iz] = z < 0 ? N : Math.max(0, a - 1); h2[iz] = z < 0 ? -1 : Math.min(N - 1, z + 1);
    }
    for (let iz = 0; iz < N; iz++) { let a = N, z = -1; for (let ix = l2[iz], f = h2[iz]; ix <= f; ix++) {
      const i = iz * N + ix;
      const entra = (ix > 0 ? fR[i - 1] : 0) + (ix < N - 1 ? fL[i + 1] : 0) + (iz > 0 ? fB[i - N] : 0) + (iz < N - 1 ? fT[i + N] : 0);
      const sai = fL[i] + fR[i] + fT[i] + fB[i];
      const dAnt = d[i];
      d[i] = Math.min(MAX, Math.max(0, d[i] + (dt * (entra - sai)) / A));
      const prof = Math.max(0.05, (dAnt + d[i]) / 2);
      const ux = ((ix > 0 ? fR[i - 1] : 0) - fL[i] + fR[i] - (ix < N - 1 ? fL[i + 1] : 0)) / 2;
      const uz = ((iz > 0 ? fB[i - N] : 0) - fT[i] + fB[i] - (iz < N - 1 ? fT[i + N] : 0)) / 2;
      vx[i] = d[i] > 0.02 ? Math.max(-4, Math.min(4, ux / (prof * celula))) : 0;
      vz[i] = d[i] > 0.02 ? Math.max(-4, Math.min(4, uz / (prof * celula))) : 0;
      tot += d[i];
      if (d[i] > 0 || sai > 0) { if (ix < a) a = ix; z = ix; }
    } li[iz] = a; hi[iz] = z; }
    ag.total = tot * A;
  };
  return ag;
}
