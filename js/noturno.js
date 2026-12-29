// Correio Noturno, o modo que abre depois da coroação: o Reino inteiro anoitece (estrelas, lua e vaga-lumes) e aparecem entregas rápidas em todos os mapas.
// Liga e desliga na pausa. Um envelope brilha perto; quem pega tem um tempo folgado para levar até a luz do destino. Perder o tempo não custa nada: o envelope volta.
// Guardado em est.c6.noturno: { livre, on, feitas, dia, hoje }
import * as THREE from 'three';
import { materialMundo, R, rgb3, uniformes } from './material.js';
import { envelope } from './cap5-missao.js';
import { criarCeuNoite } from './ceu-noite.js';

export const PAGA = { cheia: 10, rapida: 16, depois: 4, cheias: 6 };
const REMETE = ['UM BILHETE DE BOA NOITE', 'UMA RECEITA DE CHÁ', 'UM PEDIDO DE DESCULPAS', 'UM CONVITE PARA O CAFÉ', 'UM SEGREDO BEM PEQUENO', 'UMA CARTA SEM ASSINATURA', 'UMA HISTÓRIA PARA DORMIR', 'UM "ESTOU PENSANDO EM VOCÊ"'];
export function criarNoturno(K) {
  const { est, sapo, som, vibrar, avisar, salvar, ganharMoedas, clima } = K, N = {}, D = () => (est.c6.noturno ??= {}), livre = () => !est.falas.length && !est.trans && !est.titulo && !est.painel && !est.cartao && !est.dentro;
  const m = new THREE.Mesh(envelope(1.1, R.papelAzul, R.flAmarela), materialMundo()), luz = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 14, 14, 1, true), new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, uniforms: { tempo: uniformes.tempo }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; uniform float tempo; void main(){ vec2 p = floor(gl_FragCoord.xy); float b = mod(p.x + p.y * 2.0, 5.0) / 5.0, k = (1.0 - vU.y); if (b > k * k * 0.75 || k < 0.02) discard; gl_FragColor = vec4(mod(vU.y * 9.0 - tempo * 1.2, 1.0) < 0.14 ? vec3(1.0, 0.945, 0.91) : vec3(1.0, 0.925, 0.153), 1.0); }' }));
  let ceu = null, zona = null, onde = null, vai = null, tempo = 0, de = 0, t = 0, espera = 0, ultimo = null, ceuZona = null, paga = null; m.visible = luz.visible = false;
  N.on = () => !!est.c6?.noturno?.on; N.livre = () => !!est.c6?.noturno?.livre;
  /** liga e desliga. No Vale quem anoitece é o relógio do céu, parado às 22 h; ao desligar, amanhece */
  N.trocar = (on = !N.on()) => { const d = D(); d.on = on; if (on) { d.antes = clima.nome; ceuDoVale(); som.presente(); avisar('CORREIO NOTURNO: BOA NOITE, REINO!', 3); espera = 2.4; } else { clima.parado = clima.preso = false; clima.amanhecer(); limpa(); som.toque(); avisar('BOM DIA! O SOL VOLTOU', 2.6); } zona = null; salvar(); };
  const ceuDoVale = () => { clima.parado = clima.preso = true; clima.mudar('limpo', 9999); clima.irParaHora(22); };
  N.carregou = () => { if (N.on()) ceuDoVale(); };
  const limpa = () => { onde = vai = null; m.visible = luz.visible = false; m.removeFromParent(); luz.removeFromParent(); if (est.brinca?.noturno) est.brinca = null; if (ceu) { ceu.removeFromParent(); } if (ceuZona) { ceuZona.visible = true; ceuZona = null; } uniformes.noiteFora.value = 0; };
  N.saiu = limpa;
  const pontos = () => K.pontos(est.zona).filter((p) => p && Number.isFinite(p.x)), dist = (p) => Math.hypot(p.x - sapo.x, p.z - sapo.z), sorteia = (l) => l[Math.floor(Math.random() * l.length)];
  function novoEnvelope() { const l = pontos().filter((p) => dist(p) > 4 && p.nome !== ultimo?.nome).sort((a, b) => dist(a) - dist(b)); if (!l.length) { espera = 5; return; } onde = l[Math.min(l.length - 1, Math.random() * 2 | 0)]; if (!D().viu) { D().viu = true; avisar('SIGA A LUZ: TEM ENVELOPE ESPERANDO', 3.4); } }
  function pegar() {
    const l = pontos().filter((p) => p !== onde && Math.hypot(p.x - onde.x, p.z - onde.z) > 6); if (!l.length) { onde = null; espera = 4; return; } l.sort((a, b) => Math.hypot(a.x - onde.x, a.z - onde.z) - Math.hypot(b.x - onde.x, b.z - onde.z)); vai = sorteia(l.slice(0, 4)); const d = Math.hypot(vai.x - onde.x, vai.z - onde.z), sobe = Math.max(0, vai.y - onde.y); de = tempo = Math.round((18 + d * 0.5 + sobe * 3) * (est.zona === 'serra' ? 2 : est.zona === 'ninho' ? 1.6 : est.zona === 'lago' ? 1.35 : 1)); som.carta(); vibrar([15, 20, 30]); avisar(`${sorteia(REMETE)}: LEVE A ${vai.nome}`, 3.4); onde = null;
  }
  function chegou() {
    const d = D(), rapida = tempo > de * 0.45; if (d.dia !== est.dia) { d.dia = est.dia; d.hoje = 0; } const cheia = (d.hoje ?? 0) < PAGA.cheias; d.hoje = (d.hoje ?? 0) + 1; d.feitas = (d.feitas ?? 0) + 1; ultimo = vai; for (let k = 0; k < 30; k++) { const a = Math.random() * 6.283; K.emitir({ x: vai.x, y: vai.y + 0.8, z: vai.z, vx: Math.sin(a) * 2, vy: 1 + Math.random() * 2.6, vz: Math.cos(a) * 2, grav: 3, vida: 1, cores: [10, 7, 12, 11], tam: 3 }); }
    est.brinca = null; vai = null; som.presente(); vibrar([20, 30, 40]); avisar(rapida ? 'ENTREGA RELÂMPAGO!' : 'ENTREGUE! BOA NOITE', 2); espera = 5; salvar(); paga = { t: 1.6, n: cheia ? (rapida ? PAGA.rapida : PAGA.cheia) : PAGA.depois };   // depois das seis primeiras do dia, a paga diminui: o modo é passeio, não mina de moeda
  }
  N.passo = (dt, cena) => {
    if (paga && (paga.t -= dt) <= 0 && !est.trans) { ganharMoedas(paga.n); paga = null; }
    if (!N.on() || est.titulo) return; if (!clima.ehNoite()) { const d = D(); d.on = false; clima.parado = clima.preso = false; limpa(); salvar(); return; }   // dormiu na cama: amanheceu
    t += dt; if (est.zona !== zona || m.parent !== cena) { if (zona !== est.zona) { limpa(); espera = 3; } zona = est.zona; cena.add(m, luz); }
    m.visible = !!onde && !est.dentro; luz.visible = (!!onde || !!vai) && !est.dentro; if (est.dentro) return; const alvo = vai ?? onde;
    if (alvo) { luz.position.set(alvo.x, alvo.y + 7, alvo.z); luz.scale.set(vai ? 1 : 0.55, 1, vai ? 1 : 0.55); } if (onde) { m.position.set(onde.x, onde.y + 1.1 + 0.12 * Math.sin(t * 2), onde.z); m.rotation.set(0.75, t * 0.9, 0.12 * Math.sin(t * 1.4)); }
    if (Math.random() < dt * 9) { const a = Math.random() * 6.283, r = 3 + Math.random() * 13; K.emitir({ x: sapo.x + Math.sin(a) * r, y: sapo.y + 0.4 + Math.random() * 2.6, z: sapo.z + Math.cos(a) * r, vx: (Math.random() - 0.5) * 0.8, vy: 0.2, vz: (Math.random() - 0.5) * 0.8, vida: 2.2, cores: [11, 10, 10, 3], tam: Math.random() < 0.3 ? 3 : 2 }); }   // vaga-lumes
    if (K.ocupado()) return; if (!livre()) return; if (vai) { tempo -= dt; est.brinca = { noturno: true, nome: 'CORREIO NOTURNO', cor: 12, n: 0, total: 1, resta: Math.max(0, tempo), tempo: de }; if (dist(vai) < 1.9 && Math.abs(sapo.y - vai.y) < 2 && sapo.estado !== 'ar') chegou(); else if (tempo <= 0) { est.brinca = null; vai = null; espera = 3; som.farfalhar(); avisar('O ENVELOPE VOLTOU PARA A LUZ. SEM PRESSA!', 2.6); } return; }
    if (est.brinca) return; if (onde) { if (dist(onde) < 1.5 && Math.abs(sapo.y - onde.y) < 2 && sapo.estado !== 'ar') pegar(); } else if ((espera -= dt) <= 0) novoEnvelope();
  };
  /** a noite das outras cenas: troca o céu do mapa pelo estrelado e usa a linha "noite com lua" da tabela de cores. Roda depois do céu normal */
  N.pintar = (camera) => {
    if (!N.on() || est.titulo || est.dentro || est.zona === 'vale' || est.zona === 'patio') { if (ceuZona) { ceuZona.visible = true; ceuZona = null; ceu.removeFromParent(); } uniformes.noiteFora.value = 0; return; } const L = K.lugar(); if (!L) return;
    ceu ??= criarCeuNoite({ noite: 1 }); if (ceuZona !== L.ceu) { if (ceuZona) ceuZona.visible = true; ceuZona = L.ceu; L.cena.add(ceu); } ceuZona.visible = false; ceu.position.copy(camera.position); uniformes.noiteFora.value = 1;
    uniformes.grade.value.set(4, 4, 0, 0); uniformes.nevoaA.value.copy(rgb3(13)); uniformes.nevoaB.value.copy(rgb3(1));
  };
  N.alvo = () => (!N.on() || est.dentro || K.ocupado() ? null : vai ? { nome: vai.nome, x: vai.x, y: vai.y, z: vai.z } : onde ? { nome: 'ENVELOPE', x: onde.x, y: onde.y, z: onde.z } : null); N.missao = () => (N.on() && vai ? `ENTREGA NOTURNA: ${vai.nome}` : null); N.quantas = () => est.c6?.noturno?.feitas ?? 0; N.pontos = pontos; N.ocupado = K.ocupado; N.debug = () => ({ onde, vai, tempo, de, ceuZona }); return N;
}
