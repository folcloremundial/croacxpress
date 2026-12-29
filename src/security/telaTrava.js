// O Carteiro Bravo: a tela que fecha o jogo quando a guarda (antiCheat.js) pega uma trapaça. É o sapo do menu, a mesma malha e o mesmo rosto,
// fazendo "não, não, não". Sem botão de fechar; apagada ou escondida pelo Inspetor, volta na hora.
import * as THREE from 'three';
import { criarSapoMenu } from '../../js/menu-sapo.js';
import { uniformes } from '../../js/material.js';
import { malhaVitoria, TOPO_V } from '../../js/vitoria.js';
import { LINKS, OFICIAL } from '../config/officialLinks.js';

const VOLTA = 'FECHE E ABRA O JOGO PARA VOLTAR AO SEU ÚLTIMO PROGRESSO HONESTO.';
export const RECADO = {
  moedas: ['MOEDA FALSA!', 'EU CONTEI AS MOEDAS DUAS VEZES. ESSAS AÍ NÃO SAÍRAM DE CARTA NENHUMA.', VOLTA],
  folego: ['FÔLEGO DE MENTIRA!', 'EU PULO O DIA INTEIRO E CANSO. SAPO QUE NÃO CANSA É TRAPAÇA.', VOLTA],
  roupa: ['ROUPA SEM RECIBO!', 'ESSA FANTASIA NÃO FOI GANHA NEM COMPRADA. PODE DEVOLVER AO CABIDE.', VOLTA],
  velocidade: ['MULTA POR VELOCIDADE!', 'NENHUM SAPO CORRE ASSIM. EU CONHEÇO O MEU PRÓPRIO PASSO.', VOLTA],
  pulo: ['PULO SEM CHÃO!', 'PARA PULAR DE NOVO, PRIMEIRO TEM QUE POUSAR. O AR NÃO É ESCADA.', VOLTA],
  teleporte: ['CARTEIRO RELÂMPAGO?', 'VOCÊ SUMIU DAQUI E APARECEU ALI. ENTREGA SE FAZ PULANDO, NÃO SUMINDO.', VOLTA],
  relogio: ['RELÓGIO ADIANTADO!', 'O TEMPO DO JOGO ESTÁ CORRENDO DEMAIS. DESLIGUE O ACELERADOR.', VOLTA],
  passe: ['PASSE SEM CARIMBO!', 'ESSE PASSE NÃO PASSOU PELO BALCÃO DO CORREIO. EU CONHEÇO O MEU CARIMBO.', VOLTA],
  save: ['CARTA VIOLADA!', 'ALGUÉM ABRIU O JOGO SALVO E RASGOU O LACRE. CORRESPONDÊNCIA É COISA SÉRIA.', VOLTA],
  dominio: ['CORREIO CLANDESTINO!', 'ESTA É UMA CÓPIA. O CROACXPRESS DE VERDADE MORA EM OUTRO ENDEREÇO.', 'JOGUE DE GRAÇA NO CORREIO OFICIAL.'],
};
const https = (u) => typeof u === 'string' && u.startsWith('https://');

export function mostrarTrava(tipo, { renderer, tela, manchas }) {
  const P = window.__papel, caixa = window.__deitado.caixa, [titulo, bronca, volta] = RECADO[tipo] ?? RECADO.save;
  const botoes = [...(tipo === 'dominio' ? [['JOGO OFICIAL', OFICIAL, 11]] : []), ['APOIAR O CRIADOR', LINKS.apoio, 10], ['VER O TUTORIAL', LINKS.tutorial, 12], ...LINKS.canais.map(([n, u]) => [n, u, 6])];

  // ── a tela: um canvas com tudo desenhado e os links por cima ──
  const host = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), links = botoes.map(([rot, url]) => { if (!https(url)) return null; const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', window.__idioma.rotulo(rot)); return a; });
  host.setAttribute('role', 'alertdialog'); host.setAttribute('aria-label', [titulo, bronca, volta].map(window.__idioma.rotulo).join(' '));
  const CSS_HOST = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:2147483647;display:block;visibility:visible;opacity:1;transform:none;filter:none;clip-path:none;pointer-events:auto;overflow:hidden;background:#1d2b53;touch-action:manipulation';
  const CSS_CV = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;visibility:visible;opacity:1;image-rendering:pixelated';
  const vestir = (e, css) => { e.removeAttribute('style'); e.removeAttribute('class'); e.removeAttribute('hidden'); for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1), 'important'); } };
  let area = [];
  const montar = () => {
    if (!caixa.isConnected) document.body.append(caixa); vestir(host, CSS_HOST); vestir(cv, CSS_CV); host.replaceChildren(cv, ...links.filter(Boolean)); if (caixa.lastChild !== host) caixa.append(host);
    links.forEach((a, i) => { const q = area[i]; if (a && q) vestir(a, `position:absolute;display:block;left:${q[0] * 100}%;top:${q[1] * 100}%;width:${q[2] * 100}%;height:${q[3] * 100}%`); });
  };
  const olho = new MutationObserver(() => refazer()), ver = () => olho.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
  function refazer() { olho.disconnect(); montar(); olho.takeRecords(); ver(); }
  // os toques daqui não chegam ao jogo, e os do jogo não seguram os links
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu']) host.addEventListener(n, (e) => e.stopPropagation());

  // ── o carteiro ──
  let boneco = null, cena = null, camera = null, dedo = null;
  (async () => {
    cena = new THREE.Scene(); cena.background = new THREE.Color().setHex(0x1d2b53, THREE.LinearSRGBColorSpace); camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    const palco = new THREE.Group(), s = await criarSapoMenu(cena, palco, manchas); cena.add(palco); s.por(0, TOPO_V, 0, 0); s.apontar();
    const folha = malhaVitoria(0.74, 0, 0); folha.rotation.y = 2.5; palco.add(folha);   // a vitória-régia do menu
    boneco = s;
  })().catch(() => { boneco = null; });   // sem 3D (placa perdida), o recado aparece do mesmo jeito

  const mira = new THREE.Vector3(), t0 = performance.now(); let antes = t0, W = 0, H = 0;
  function botao(i, x, y, w, h) {
    const [rot, url, cor] = botoes[i], tem = https(url); P.bloco(g, x, y, w, h, tem ? cor : 13); const breve = `${rot}: EM BREVE`; P.centro(g, tem || P.medir(breve) > w - 6 ? rot : breve, x + w / 2, y + Math.round((h - 3 - 5) / 2) + 1, 1);
    area[i] = [x / W, y / H, w / W, h / H];
  }
  function desenhar(t, dt) {
    const mudou = W !== tela.larg || H !== tela.alt; if (mudou) { W = cv.width = tela.larg; H = cv.height = tela.alt; g.imageSmoothingEnabled = false; }
    P.ret(g, 0, 0, W, H, 1); const M = tela.margem, emPe = H > W, meio = emPe ? M.e + 8 : Math.round(W * 0.4);   // em pé: o sapo em cima e o recado embaixo
    if (boneco) try {
      const balanca = Math.sin(t * 7.5), fala = t % 3.4 < 2.5 ? 1 : 0;   // três "nãos", uma encarada
      boneco.aceno += (1 - boneco.aceno) * Math.min(1, dt * 5); boneco.dedo.giro += (-balanca * (fala ? 0.55 : 0) - boneco.dedo.giro) * Math.min(1, dt * 16); mira.set(balanca * 1.5 * fala, 1.0, 2); boneco.alvo = mira;
      const l = renderer.domElement.width, a = renderer.domElement.height, u = uniformes, ant = [u.fantasia.value, u.dorme.value, u.corteAgua.value]; u.fantasia.value = 0; u.dorme.value = 0; u.corteAgua.value = -999; u.tempo.value = t;
      camera.aspect = l / a; camera.updateProjectionMatrix(); const d = emPe ? Math.max(2.7, 0.86 / (Math.tan(17 * Math.PI / 180) * camera.aspect)) : 2.7; camera.position.set(emPe ? -0.03 : 0, 0.27 + 0.13 * d, d); camera.lookAt(emPe ? -0.03 : 0, 0.27, 0); camera.setViewOffset(l, a, emPe ? 0 : l * 0.29, emPe ? a * 0.2 : 0, l, a);
      boneco.atualizar(dt); renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, l, a); renderer.clear(); renderer.render(cena, camera); [u.fantasia.value, u.dorme.value, u.corteAgua.value] = ant; g.drawImage(renderer.domElement, 0, 0, W, H);
      if (fala) for (let k = 0; k < 3; k++) if (t % 3.4 > 0.2 + k * 0.75) P.texto(g, 'NÃO!', M.e + 8 + k * 26, 14 + (k % 2) * 7, 8, { contorno: 7 });
    } catch { boneco = null; }
    const x = meio, w = W - meio - M.d - 8, lin = P.quebrar(bronca, w - 20), lin2 = P.quebrar(volta, w - 20), fileiras = Math.ceil((botoes.length - 3) / 2) + 1, h = 30 + (lin.length + lin2.length) * 8 + 8 + fileiras * 20, y = emPe ? Math.max(8, Math.min(H - h - 10, Math.round(H * 0.5))) : Math.max(8, Math.round((H - h) / 2));
    P.cartao(g, x, y, w, h, titulo); let ly = y + 20; for (const s of lin) { P.texto(g, s, x + 10, ly, 7); ly += 8; } ly += 5; for (const s of lin2) { P.texto(g, s, x + 10, ly, 10); ly += 8; } ly += 4;
    const n = botoes.length - 3; for (let i = 0; i < n; i++) { const so = n % 2 && i === 0, k = n % 2 ? i - 1 : i, wb = Math.floor((w - 24) / 2); botao(i, so ? x + 10 : x + 10 + (((k % 2) + 2) % 2) * (wb + 4), ly, so ? w - 20 : wb, 17); if (so || k % 2 === 1 || i === n - 1) ly += 20; }
    const w3 = Math.floor((w - 28) / 3); for (let i = 0; i < 3; i++) botao(n + i, x + 10 + i * (w3 + 4), ly, w3, 17);
    if (mudou) refazer();
  }
  (function laco(agora = performance.now()) { requestAnimationFrame(laco); const dt = Math.min(0.05, Math.max(0, agora - antes) / 1000); antes = agora; if (host.parentNode !== caixa || !caixa.isConnected) refazer(); desenhar((agora - t0) / 1000, dt); })();
  refazer();
}
