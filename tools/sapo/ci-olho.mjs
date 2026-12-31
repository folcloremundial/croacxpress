// "Olho" das revisões: mede o que o jogo de fato desenha num quadro, pela profundidade, para a câmera de teste e o inspetor
// não confiarem só em raios (o jogo corta peças pela distância, abre pontilhado e junta malhas).
// Uso: await pagina.evaluate(instalarOlho) e depois, dentro da página, __olho.perto(lim), __olho.tapa(alvo).
export async function instalarOlho() {
  const THREE = await import('three'), M = __motor, W = 160, H = 90;
  const rt = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) }), rt2 = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: rt.depthTexture }, n: { value: 0.1 }, f: { value: 100 }, lim: { value: 0.6 } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform sampler2D t; uniform float n, f, lim; varying vec2 v; void main(){ float d = texture2D(t, v).x; float z = 2.*n*f/(f+n-(2.*d-1.)*(f-n)); gl_FragColor = vec4(d < 1. && z < lim ? 1. : 0., 0., 0., 1.); }' }));
  const cenaQ = new THREE.Scene(), camQ = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); cenaQ.add(quad);
  /** marca os pixels desenhados a menos de `lim` metros da câmera */
  const medir = (lim, C = M.camera) => { const rd = M.renderer, antes = rd.getRenderTarget(), d = window.__desenhar; window.__desenhar = true;
    const lente = window.__jogo?.uniformes?.perto, l0 = lente?.value; if (lente && C === M.camera) lente.value = 1 + (__jogo.cam?.funde ?? 0);   // o que está colado na lente some em pontilhado, como no quadro do jogador
    rd.setRenderTarget(rt); rd.render(M.cenaAtual(), C); if (lente) lente.value = l0; const u = quad.material.uniforms; u.n.value = C.near; u.f.value = C.far; u.lim.value = lim;
    rd.setRenderTarget(rt2); rd.render(cenaQ, camQ); rd.readRenderTargetPixels(rt2, 0, 0, W, H, px); rd.setRenderTarget(antes); window.__desenhar = d; };
  const conta = (x0, x1, y0, y1) => { let c = 0, n = 0; for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { n++; if (px[(y * W + x) * 4] > 127) c++; } return n ? c / n : 0; };
  window.__olho = {
    /** fração da tela desenhada a menos de `lim` metros */
    perto: (lim = 1.2, C) => { medir(lim, C); return conta(0, W - 1, 0, H - 1); },
    /** fração do entorno do ponto [x,y,z] na tela que tem algo desenhado na frente dele */
    tapa: (alvo, C = M.camera, folga = 0.6) => { const q = new THREE.Vector3(...alvo), dist = q.distanceTo(C.position); q.project(C); if (Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || q.z > 1) return 1;
      medir(Math.max(0.2, dist - folga), C); const cx = Math.round((q.x + 1) / 2 * (W - 1)), cy = Math.round((q.y + 1) / 2 * (H - 1)); return conta(cx - 4, cx + 4, cy - 3, cy + 3); },
  };
}
