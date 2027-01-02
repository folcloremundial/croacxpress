// Ferramentas de filmagem dos clipes e do trailer: câmera que acompanha o sapo, dedo no analógico, e o som do jogo gravado em vez de tocado. As duas funções rodam dentro da página.
// antes do jogo abrir: o áudio vai para um contexto que grava em vez de tocar
export function gravador() {
  const SR = 48000, T = 400, off = new OfflineAudioContext(2, SR * T, SR); window.__off = off; window.AudioContext = window.webkitAudioContext = function () { return off; };
  Object.defineProperty(off, 'state', { value: 'running' }); const resume = off.resume.bind(off); off.resume = async () => {};
  const PASSO = 128 / SR; let feito = null, ult = 0;
  /** leva o áudio até a hora do jogo */
  window.__somAte = async () => { const t = Math.floor(performance.now() / 1000 / PASSO) * PASSO; if (t <= ult) return; ult = t; const p = off.suspend(t); if (!feito) feito = off.startRendering(); else resume(); await p; };
  window.__somFim = async () => { resume(); return feito; };
}

// tudo daqui roda dentro da página
export function ferramentas([PROVA, SO_SOM]) {
  { const v = J.som.volumes; J.som.volumes = (o) => v({ ...o, musica: 0 }); J.som.volumes({ efeitos: 1, vozes: 1 }); }   // a música entra depois, contínua (os cortes a picotariam)
  J.est.vistos.despensa = true; if (J.est.ret) J.est.ret.apagada = true; /* a lanterninha que voa atrás dele fica guardada */ window.trechos = []; window.quadro = 0; let ax, ay, az;
  /** a câmera acompanha o sapo com folga: ang = volta no mundo (0 = +z), d, alto, olha = altura do alvo, vai = [rumo, metros]: enquadra um ponto ao lado do sapo */
  window.camera = ({ ang, d, alto, olha = 0.7, fov = 48, suave = 0.12, corta = false, vai = null }) => {
    if (corta || ax === undefined) { ax = S.x; ay = S.y; az = S.z; } const k = suave; ax += (S.x - ax) * k; az += (S.z - az) * k; ay += (S.y - ay) * k * 0.8;
    const sx = Math.sin(ang), cz = Math.cos(ang); const mx = ax + (vai ? Math.sin(vai[0]) * vai[1] : 0), mz = az + (vai ? Math.cos(vai[0]) * vai[1] : 0); window.C = { de: [mx + sx * d, ay + alto, mz + cz * d], para: [mx, ay + olha, mz], fov };
  };
  /** põe o sapo num ponto. Sem y, no chão dali (a altura nunca fica sem número: câmera sem número não desenha o céu) */
  window.por = (x, z, rumo, y) => { if (S.estado === 'escala') { S.estado = 'chao'; S.arv = null; } S.colocar(x, z, y); poe(x, S.y, z, rumo); };
  /** o dedo no analógico, com força de 0 a 1 (null = volta para as teclas) */
  { const ler = J.controle.ler; window.dedo = null; J.controle.ler = () => (window.dedo === null ? ler() : { x: 0, y: window.dedo, f: window.dedo }); }
  window.rumoA = (x, z) => Math.atan2(x - S.x, z - S.z);
  /** aponta o dedo (tecla W) para um rumo do mundo */
  window.aponta = (r) => { J.cam.yaw = r + Math.PI; };
  window.liso = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  /** filma n quadros; f(i) mexe nos controles e na câmera antes de cada um */
  window.filma = async (n, f) => {
    const t0 = performance.now() / 1000;
    for (let i = 0; i < n; i++) {
      f(i); const desenha = !SO_SOM && (!PROVA || i % PROVA === 0); window.__desenhar = desenha; anda(1); window.__desenhar = false;
      if (desenha) { const b = document.getElementById('tela').toDataURL('image/png'); await window.__guarda(b.slice(b.indexOf(',') + 1)); }
      window.quadro++; if (!PROVA) await __somAte(); if (PROVA && i % PROVA === 0) await espera();
    }
    trechos.push([t0, n]);
  };
}
