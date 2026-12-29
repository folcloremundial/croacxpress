// Qualidade gráfica e estilo de cor (OPÇÕES > GRÁFICOS). Tudo aqui é só desenho: física, colisão e missões não mudam.
// O 3D é desenhado numa grade baixa (~230 linhas, a cara do picoCAD) e ampliado por um número INTEIRO de pixels do aparelho.
// `nitidez` multiplica essa grade: 1 = a original; 2 = até o dobro de linhas. Travar o devicePixelRatio cru em 1 deixaria o
// BÁSICO com umas 3 vezes mais pixels que isto num celular comum, por isso o teto vale sobre a grade e não sobre a tela.
import * as THREE from 'three';
import { uniformes, definirAlcance } from './material.js';

/** celular ou tablet: o dedo é o apontador principal */
export const celular = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export const PERFIS = [
  { nome: 'BÁSICO', nitidez: 1, alcance: 0.65, nevoa: 0.72, particulas: 0.35, silhueta: 0, sombras: 0, teto: 13, diz: ['O MAIS LEVE: PARA CELULAR SIMPLES OU ANTIGO.', 'ESQUENTA MENOS E GASTA MENOS BATERIA.'] },
  { nome: 'MÉDIO', nitidez: 1.25, alcance: 1, nevoa: 1, particulas: 0.75, silhueta: 72, sombras: 0, teto: 10.5, diz: ['EQUILIBRADO: BONITO E LEVE.', 'SOMBRA NO SAPO E PARTÍCULAS MODERADAS.'] },
  { nome: 'AVANÇADO', nitidez: 1.5, alcance: 1.15, nevoa: 1.1, particulas: 1, silhueta: 72, sombras: 1024, meia: 28, teto: 0, diz: ['SOMBRAS SUAVES NO CENÁRIO', 'E TODAS AS PARTÍCULAS.'] },
  { nome: 'MÁXIMO', nitidez: 2, alcance: 1.4, nevoa: 1.3, particulas: 1, silhueta: 144, sombras: 2048, meia: 40, teto: 0, diz: ['TUDO LIGADO E A VISTA MAIS LONGA.', 'PARA CELULAR POTENTE.'] },
];
// teto: menor intervalo entre quadros, em ms. 13 deixa passar 60 por segundo e segura telas de 90 e 120 Hz (menos calor). 10,5 deixa 60 e 90 como são e faz a
// tela de 120 Hz andar a 60 certinhos: correr atrás dos 120 fazia o celular intermediário esquentar, perder força e engasgar (Redmi Note 13 Pro 5G, 25/12/2026)

// ── estilo de cor: uma conta por pixel no fim de cada material, sem passe extra. PADRÃO não muda nenhum bit da paleta ──
// sat: saturação; con: contraste; cor: quanto de cada canal; ombro: quanto o que é muito claro escurece
export const ESTILOS = [
  { nome: 'PADRÃO', diz: 'AS CORES ORIGINAIS DO JOGO.' },
  { nome: 'VÍVIDO', sat: 1.35, con: 1.06, diz: 'CORES MAIS FORTES E ALEGRES.' },
  { nome: 'CINEMA', sat: 0.92, con: 1.14, cor: [1.07, 0.99, 0.86], nevoa: 0.82, diz: 'TOM QUENTE, CONTRASTE E MAIS NEBLINA.' },
  { nome: 'SUAVE', sat: 0.95, con: 0.94, cor: [0.98, 0.94, 0.87], ombro: 0.16, diz: 'MENOS BRILHO: BOM PARA JOGAR À NOITE.' },
];
const tom = { tomM: { value: new THREE.Matrix3() }, tomO: { value: new THREE.Vector4() } };
function definirEstilo(i) {
  const { sat = 1, con = 1, cor = [1, 1, 1], ombro = 0 } = ESTILOS[i] ?? ESTILOS[0], L = [0.299, 0.587, 0.114], o = 0.45 * (1 - con), e = [];
  for (let l = 0; l < 3; l++) for (let c = 0; c < 3; c++) e.push(con * cor[l] * (L[c] * (1 - sat) + (l === c ? sat : 0)));
  if (sat === 1 && con === 1) tom.tomM.value.identity(); else tom.tomM.value.set(...e);
  tom.tomO.value.set(o * cor[0], o * cor[1], o * cor[2], ombro);
}
/** liga o estilo em todos os materiais (os que têm onBeforeCompile próprio ficam de fora) */
THREE.Material.prototype.onBeforeCompile = function (s) {
  Object.assign(s.uniforms, tom);
  s.fragmentShader = `uniform mat3 tomM; uniform vec4 tomO;\n${s.fragmentShader.replace(/void\s+main\s*\(\s*\)/, 'void semTom()')}
void main(){ semTom(); vec3 c = tomM * gl_FragColor.rgb + tomO.rgb; float m = max(c.r, max(c.g, c.b)); gl_FragColor.rgb = clamp(c * (1.0 - tomO.w * m * m), 0.0, 1.0); }`;
};
/** para materiais que desenham dados (máscaras), não cor */
export const semEstilo = (m) => { m.onBeforeCompile = () => {}; return m; };

// ── que aparelho é este? Só para escolher o perfil: nada disto é guardado nem enviado ──
const FRACA = /mali-(4\d\d|t\d+|g31|g51|g52|g57)\b|adreno[^0-9]*([2-5]\d\d|60\d|61[0-7])\b|powervr|videocore|vivante|swiftshader|llvmpipe|software|basic render/i;
export function gpuFraca(nome, memoria) { return FRACA.test(nome ?? '') || (memoria > 0 && memoria <= 3); }
export function nomeDaGpu(gl) { try { const x = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? ''); } catch { return ''; } }

/** mede os quadros de verdade em janelas de 3 s, no começo da partida; diz true quando a janela ficou abaixo de 30 por segundo */
export function criarMedidor(movel = celular) {
  let L = [], soma = 0, espera = 1500, janelas = 0, justas = 0;
  return {
    /** duas janelas seguidas entre 30 e 48 por segundo: ainda joga, mas sem folga */
    get apertado() { return justas > 1; },   // no celular basta uma janela abaixo de 40
    /** depois de carregar, trocar de cena, abrir menu ou voltar para a aba, os primeiros quadros não contam */
    pausar(ms = 1500) { L = []; soma = 0; espera = Math.max(espera, ms); },
    recomecar() { janelas = justas = 0; this.pausar(); },
    /** leve: o modo leve já entrou. No celular o olho não fecha (ele esquenta e perde força depois) e o limite é 40 por segundo */
    amostra(ms, leve = false) {
      if (janelas >= 15 && !movel) return false;   // 45 s medidos: o aparelho aguenta
      if (ms > 1000) { this.pausar(); return false; }
      if (espera > 0) { espera -= ms; return false; }
      L.push(ms); soma += ms; if (soma < 3000) return false;
      const O = [...L].sort((a, b) => a - b), n = O.length, meio = O[n >> 1], media = soma / n, sob40 = movel && media > 25, trava30 = O[n * 0.1 | 0] > 31 && O[n * 0.9 | 0] < 36;   // trava30: economia de bateria do iPhone, 30 certinhos
      L = []; soma = 0; janelas++; justas = meio > 20.8 || media > 24 ? justas + (sob40 ? 2 : 1) : 0; if (sob40 && leve && !trava30) return true;
      return meio > 34.5 || media > 42;   // o quadro do meio ignora um engasgo solto; quem roda travado em 30 não cai
    },
  };
}

// ── sombras do cenário (AVANÇADO e MÁXIMO): o que é grande e parado é visto uma vez do lado do sol numa foto de profundidade em
// volta do sapo. A foto só é refeita quando ele anda bastante, o sol muda ou a cena troca: quadro comum não paga desenho nenhum ──
const PASSO_FOTO = 9;
function criarSombras(renderer) {
  const U = uniformes, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 160), olhar = new THREE.Vector3(), luz = new THREE.Vector3(), base = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const mat = semEstilo(new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false,
    vertexShader: `void main(){ vec4 p = vec4(position, 1.0);
      #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      #endif
      gl_Position = projectionMatrix * modelViewMatrix * p; }`, fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }' }));
  let rt = null, feita = null, meia = 28, fotos = 0; const cx = new THREE.Vector2();
  const soltar = () => { if (rt) { rt.depthTexture.dispose(); rt.dispose(); rt = null; } feita = null; U.sombraMapa.value = null; U.sombraCen.value.x = 0; };
  function foto(cn, x, y, z) {
    luz.copy(U.luz.value); cx.set(x, z); olhar.set(x, y, z);
    Object.assign(cam, { left: -meia, right: meia, top: meia, bottom: -meia }); cam.position.copy(olhar).addScaledVector(luz, 80); cam.up.set(0, 0, -1); cam.lookAt(olhar); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const lista = [], filhos = []; cn.traverse((o) => { if (o.isMesh && o.material.userData?.projeta) { lista.push([o, o.visible, o.isBatchedMesh, o.layers.mask, o.onBeforeRender]); } });
    for (const [o] of lista) { if (!o.userData.semSombra) { if (o.name === 'bloco') o.visible = true; o.layers.enable(3); if (o.isBatchedMesh && !o.userData.malhao) { o.isBatchedMesh = false; o.onBeforeRender = () => {}; } } }
    cam.layers.set(3); const antes = renderer.getRenderTarget(), om = cn.overrideMaterial; cn.overrideMaterial = mat;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(cn, cam); renderer.setRenderTarget(antes); cn.overrideMaterial = om;
    for (const [o, v, b, l, f] of lista) { o.visible = v; if (b) o.isBatchedMesh = true; o.layers.mask = l; if (o.onBeforeRender !== f) o.onBeforeRender = f; }
    U.sombraMat.value.copy(base).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); feita = cn; fotos++;
  }
  return {
    soltar, refazer() { feita = null; }, get fotos() { return fotos; }, get ligada() { return !!rt; },
    configurar(n, m) {
      if ((rt?.width ?? 0) === n) return; soltar(); if (!n) return; meia = m;
      rt = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RedFormat, depthTexture: new THREE.DepthTexture(n, n, THREE.UnsignedShortType) });
      rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter; U.sombraMapa.value = rt.depthTexture; U.sombraCen.value.set(0, 1 / n, 0.0022, meia);
    },
    /** forca: 0 (nublado, dentro de casa) a 1 (sol limpo) */
    atualizar(cn, x, y, z, forca) {
      if (!rt || forca < 0.05) { U.sombraCen.value.x = 0; return; }
      if (feita !== cn || Math.hypot(x - cx.x, z - cx.y) > PASSO_FOTO || luz.dot(U.luz.value) < 0.9986) foto(cn, x, y, z);
      U.sombraCen.value.x = forca;
    },
  };
}

// ── memória: ao trocar de cena, o que só a outra cena usa sai da placa de vídeo (volta sozinho quando ela for desenhada de novo) ──
const texturasDe = (m, S) => { for (const k in m.uniforms ?? {}) { const v = m.uniforms[k]?.value; if (v?.isTexture && !v.isRenderTargetTexture && !v.isDepthTexture) S.add(v); } if (m.map) S.add(m.map); };
const recursos = (cn) => { const G = new Set(), T = new Set(), I = new Set(); cn.traverse((o) => { if (o.geometry) G.add(o.geometry); if (o.isInstancedMesh) I.add(o); if (o.material) for (const m of [o.material].flat()) texturasDe(m, T); }); return { G, T, I }; };
export function liberar(cena, ficam) {
  const sai = recursos(cena), usa = ficam.map(recursos);
  for (const k of ['G', 'T']) for (const r of sai[k]) if (!usa.some((u) => u[k].has(r))) r.dispose();
  for (const o of sai.I) o.dispose();
}

export function criarGraficos({ renderer, tela, silhueta }) {
  const g = { nivel: 1, estilo: 0, alivio: false, perfil: PERFIS[1], sombras: criarSombras(renderer), medidor: criarMedidor() }, D = new THREE.Vector2();
  g.aplicar = (nivel, estilo) => {
    const p = PERFIS[nivel] ?? PERFIS[1]; g.alivio = false; g.nivel = PERFIS.indexOf(p); g.perfil = p; g.estilo = estilo; definirEstilo(estilo);
    definirAlcance(p.alcance, celular && g.nivel < 2 ? 0.8 : 1); uniformes.fracaoPart.value = g.part = celular && g.nivel === 1 ? 0.5 : p.particulas; uniformes.nivelEfeito.value = g.nivel; silhueta(p.silhueta); g.sombras.configurar(p.sombras, p.meia);
    if (tela.nitidez !== p.nitidez) { tela.nitidez = p.nitidez; tela.ajustar(); }
  };
  /** o aparelho está no limite: no mesmo nível, menos partículas, sem a máscara da sombra do sapo e a vista um pouco mais curta. Ninguém vê a troca */
  g.aliviar = () => { if (g.alivio || g.nivel === 0) return; g.alivio = true; const p = g.perfil; definirAlcance(p.alcance * 0.8); uniformes.fracaoPart.value = g.part * 0.6; silhueta(0); g.sombras.configurar(0, p.meia); };
  /** a névoa de cada cena, mais perto ou mais longe conforme o perfil e o estilo; devolve como estava depois do desenho */
  g.comNevoa = (vale, desenhar) => {
    const N = uniformes.nevoaD.value; if (!vale || N.y < 20 || N.y > 900) { desenhar(); return; }
    D.copy(N); const k = g.perfil.nevoa * (g.alivio ? 0.85 : 1); N.y *= k; N.x *= k * (ESTILOS[g.estilo]?.nevoa ?? 1); desenhar(); N.copy(D);
  };
  return g;
}
