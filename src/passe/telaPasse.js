// A tela do Passe Completo: o sapo do menu de um lado, o cartão do outro. Os momentos: a oferta, o e-mail (de quem já comprou ou vai pagar pelo Mercado Pago) e a festa.
// Desenho todo no canvas (papel.js); por cima vão botões de verdade, invisíveis, para o toque, o teclado e o leitor de tela. Só um campo de texto.
import * as THREE from 'three';
import { criarSapoMenu } from '../../js/menu-sapo.js';
import { uniformes } from '../../js/material.js';
import { malhaVitoria, TOPO_V } from '../../js/vitoria.js';
import { criarConfete } from './confete.js';
import { MOEDAS } from '../config/passe.js';
import { MOEDAS_DO_PASSE } from '../config/loja.js';
import { escrever, moedaDaqui } from './passe.js';
import { CAMPO, criarTeclado, usaTeclado } from './teclado.js';
import { CONCORDA, criarLeitor } from './leitor.js';
import { DICA_CODIGO, RECADOS, criarCodigoEmail } from '../loja/codigoEmail.js';

const MAPAS = [['3', 'PÂNTANO DOS SAPOS', 14, 2], ['4', 'SERRA DOS ECOS', 12, 1], ['5', 'NINHO DAS NUVENS', 7, 13], ['6', 'LAGO REAL', 10, 9]], SINAL = { BRL: 'R$', USD: 'US$', EUR: '€' };
const DIZ = { nao_achei: 'NÃO ACHEI COMPRA COM ESTE E-MAIL. CONFIRA O QUE ESTÁ NO RECIBO.', processando: 'O PAGAMENTO AINDA ESTÁ SENDO CONFIRMADO. QUANDO CAIR, O PASSE CHEGA SOZINHO NESTE APARELHO.', devolvido: 'ESTA COMPRA FOI DEVOLVIDA.', email: 'ESSE E-MAIL PARECE INCOMPLETO.', calma: 'MUITAS TENTATIVAS. ESPERE UM MINUTO.', calma_longa: 'MUITOS CÓDIGOS ERRADOS. ESPERE MEIA HORA E TENTE DE NOVO.', guardada: 'NÃO CONSEGUI CONFIRMAR AGORA. A COMPRA ESTÁ GUARDADA E O JOGO VAI CONFERIR DE NOVO SOZINHO. NÃO PAGUE OUTRA VEZ.', limite: 'ESTA COMPRA JÁ ESTÁ EM 3 APARELHOS. TENTE DE NOVO DAQUI A ALGUMAS SEMANAS.', valor: 'O VALOR PAGO NÃO CONFERE COM O PREÇO DO PASSE.', modo_teste: 'O PAGAMENTO AINDA NÃO ESTÁ LIGADO.', recusado: 'O PAGAMENTO NÃO FOI APROVADO. PODE TENTAR DE NOVO.', aberta: 'O PAGAMENTO AINDA NÃO FOI FEITO. SE JÁ PAGOU, ESPERE UM POUCO E ABRA O JOGO DE NOVO.', cancelado: 'ESTE PAGAMENTO FOI CANCELADO OU VENCEU.', mp_desligado: 'O MERCADO PAGO AINDA NÃO ESTÁ LIGADO. TENTE O OUTRO BOTÃO.', rede: 'O CORREIO NÃO RESPONDEU. VEJA A INTERNET E TENTE DE NOVO.' };
export const recadoDe = (e) => DIZ[e] ?? RECADOS[e] ?? DIZ.rede;
let palco = null;   // montado uma vez só
async function montarPalco(manchas) {
  if (palco) return palco; const cena = new THREE.Scene(), g = new THREE.Group(), camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40); cena.background = new THREE.Color().setHex(0x1d2b53, THREE.LinearSRGBColorSpace);
  const s = await criarSapoMenu(cena, g, manchas), folha = malhaVitoria(0.74, 0, 0); folha.rotation.y = 2.5; g.add(folha); cena.add(g); s.por(0, TOPO_V, 0, 0.12); return (palco = { cena, camera, s, confete: criarConfete(cena), y: 0 });
}

/** K: { motivo ('tronco' ou vazio), passe, renderer, tela, manchas, som, vibrar, temProgresso, antesDeSair(), aoLiberar(), aoFechar() }. modo: 'oferta', 'espera' (voltou do pagamento) ou 'festa' */
export function abrirTelaPasse(K, modo = 'oferta', aviso = '') {
  const { lang, rotulo } = window.__idioma;
  const { passe, tela, renderer, som } = K, P = window.__papel, caixa = window.__deitado.caixa, X = { aberta: true }; let W = 0, H = 0, moeda = moedaDaqui(), precos = null, ocupado = false, boneco = null, t = 0, festaT = 0, prox = 0, salto = 0, antes = performance.now(), papeis = [];
  const host = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), campo = document.createElement('input'), botoes = new Map(), por = (e, css) => { for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1)); } };
  host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', rotulo('Passe Completo'));
  por(host, 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:50;overflow:hidden;background:#1d2b53;touch-action:manipulation'); por(cv, 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated');
  Object.assign(campo, { type: 'email', autocomplete: 'email', inputMode: 'email', maxLength: 200, placeholder: rotulo('seu@email.com') }); campo.setAttribute('aria-label', rotulo('E-mail usado na compra')); campo.setAttribute('autocapitalize', 'off'); campo.setAttribute('spellcheck', 'false'); campo.hidden = true; host.append(cv, campo); caixa.append(host);
  // no celular o campo mora no painel do teclado (teclado.js); no cartão fica um botão com a mesma cara, que o abre
  const dedo = usaTeclado(), falso = document.createElement('button'), pedeMp = () => { const { valor, moeda: em } = passe.precoMp(); return `PASSE COMPLETO: ${escrever(valor, em)}, UMA VEZ SÓ. ESCREVA O SEU E-MAIL PARA PAGAR.`; }, PEDE = 'ESCREVA O E-MAIL USADO NA COMPRA. É O MESMO QUE RECEBEU O RECIBO.', dica = () => (modo === 'mp' ? 'USE ESSE E-MAIL PARA RECUPERAR SEU PASSE DEPOIS NO BOTÃO "JÁ COMPREI".' : 'ELE SÓ SERVE PARA ACHAR A SUA COMPRA.');
  const teclado = dedo ? criarTeclado({ campo, tela, enviar: () => (modo === 'mp' ? pagarMp : recuperar)(), textos: () => (modo === 'mp' ? { titulo: 'PIX / MERCADO PAGO', pede: pedeMp(), dica: dica(), aviso, enviar: 'IR PARA O PAGAMENTO', curto: 'PAGAR' } : { titulo: cod.para ? 'CÓDIGO DO E-MAIL' : 'JÁ COMPREI', pede: cod.para ? cod.pede() : PEDE, dica: cod.para ? DICA_CODIGO : dica(), aviso, enviar: VAI(), curto: VAI() }) }) : null;
  campo.addEventListener('input', () => { if (!ocupado) aviso = ''; });   // voltou a escrever: o recado antigo não vale mais
  const cod = criarCodigoEmail(campo, rotulo, (e) => passe.pedirCodigo(e)), VAI = () => (cod.para ? 'CONFIRMAR' : 'RECUPERAR');   // JÁ COMPREI pede o código do e-mail (src/loja/codigoEmail.js)
  if (dedo) { campo.hidden = false; falso.type = 'button'; falso.hidden = true; falso.addEventListener('click', () => { if (!ocupado) { aviso = ''; teclado.abrir(); } }); host.append(falso); }
  // os toques daqui não chegam ao jogo; as teclas também não (soltar tecla passa, para nenhuma ficar presa)
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu', 'selectstart', 'dblclick']) host.addEventListener(n, (e) => e.stopPropagation());
  const tecla = (e) => { if (e.key === 'Escape') { if (leitor.aberto) leitor.fechar(); else if (teclado?.aberto) teclado.fechar(); else X.fechar(); } else if (e.key === 'Enter' && e.target === campo) (modo === 'mp' ? pagarMp : recuperar)(); else if (host.contains(e.target)) { e.stopPropagation(); return; } e.stopPropagation(); }; window.addEventListener('keydown', tecla, true);

  const ir = (m, a = '') => { modo = m; aviso = a; const escreve = m === 'email' || m === 'mp'; (dedo ? falso : campo).hidden = !escreve; if (escreve) { campo.value ||= passe.emailSalvo(); campo.setAttribute('aria-label', rotulo(m === 'mp' ? 'Seu e-mail para o pagamento' : 'E-mail usado na compra')); if (!dedo) campo.focus(); } if (m === 'festa') { festaT = t; prox = t + 0.3; salto = 0; som.presente(); K.vibrar([20, 40, 20, 40, 60]); K.aoLiberar(); } };
  X.ir = ir;
  X.fechar = () => { if (!X.aberta || (ocupado && modo !== 'espera')) return; X.aberta = false; window.removeEventListener('keydown', tecla, true); campo.blur(); teclado?.sumir(); host.remove(); window.scrollTo(0, 0); K.aoFechar(); };
  async function comprar() { if (ocupado) return; ocupado = true; aviso = 'ABRINDO O PAGAMENTO SEGURO...'; som.toque(); try { const u = await passe.comprar(moeda); K.antesDeSair(); location.assign(u); setTimeout(() => { ocupado = false; aviso = ''; }, 8000); } catch (e) { ocupado = false; aviso = recadoDe(e.message); } }
  // o Mercado Pago pede o e-mail de quem paga; é por ele que a compra é achada depois
  async function pagarMp() {
    if (ocupado) return; const e = campo.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { aviso = DIZ.email; return; }
    teclado?.fechar(); ocupado = true; aviso = 'ABRINDO O MERCADO PAGO...'; som.toque(); try { const u = await passe.comprarMp(e); K.antesDeSair(); location.assign(u); setTimeout(() => { ocupado = false; aviso = ''; }, 8000); } catch (x) { ocupado = false; aviso = recadoDe(x.message); }
  }
  async function recuperar() {
    if (ocupado) return; const c = cod.para ? cod.codigo() : null; if (cod.para && !c) { aviso = recadoDe('codigo'); return; } const e = cod.para ?? campo.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { aviso = DIZ.email; return; }
    teclado?.fechar(); ocupado = true; aviso = c ? 'CONFERINDO...' : 'PROCURANDO A SUA COMPRA...'; som.toque(); let r; try { r = await passe.porEmail(e, c ?? undefined); } catch (x) { r = x.message; }
    if (r === 'pede_codigo' && !c) { aviso = 'ENVIANDO O CÓDIGO...'; try { await cod.pedir(e); r = ''; } catch (x) { r = x.message; } ocupado = false; aviso = r ? recadoDe(r) : ''; return; }   // o código vai para o e-mail; o campo passa a pedir os 6 números
    ocupado = false; if (r === 'pago') { cod.voltar(); campo.value = ''; campo.blur(); ir('festa'); } else aviso = recadoDe(r);
  }
  passe.precos().then((p) => { precos = p; }, () => {});   // sem resposta: fica o valor previsto

  function botao(id, rot, x, y, w, h, cor, f, o = {}) {
    if (!o.liso && !o.mudo) P.bloco(g, x, y, w, h, cor); if (!o.mudo) P.centro(g, rot, x + w / 2, y + Math.round((h - (o.liso ? 0 : 3) - 5) / 2) + (o.liso ? 0 : 1), o.letra ?? 1);
    let b = botoes.get(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => b.f()); por(b, 'position:absolute;margin:0;padding:0;border:0;background:transparent;opacity:0;cursor:pointer'); botoes.set(id, b); host.append(b); }
    b.f = f; b.usado = true; const q = `${x},${y},${w},${h},${W},${H}`; if (b.q !== q) { b.q = q; por(b, `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`); } if (b.rot !== rot) { b.rot = rot; b.setAttribute('aria-label', rotulo(o.diz ?? rot)); }
  }
  const leitor = criarLeitor({ g, P, botao, som });
  function sapo(dt, ladoEsq) {
    if (!boneco) return; const { cena, camera, s, confete } = boneco, u = uniformes, ant = [u.fantasia.value, u.dorme.value, u.corteAgua.value], l = renderer.domElement.width, a = renderer.domElement.height, festa = modo === 'festa';
    s.festa = festa;
    if (festa && t > prox && !s.pulo) {   // salto curto com um giro inteiro; depois a balançada no lugar, até o próximo
      const primeiro = salto === 0, som1 = salto < 3; salto++; prox = t + 4.6;
      s.pular(0, TOPO_V, 0, { alto: 0.27, dura: 0.6, parafuso: 1, aoSair: () => { confete.estourar(22, 0.75); if (som1) som.pulo?.(); },
        aoCair: () => { confete.estourar(primeiro ? 74 : 40, 1); if (som1) { s.coaxar(); som.coaxar?.(); som.bum?.(0.5); K.vibrar(primeiro ? [30, 30, 60] : 25); } } });
    }
    confete.atualizar(dt, camera);
    s.aceno += ((festa || t < 1 || t > 4 ? 0 : 1) - s.aceno) * Math.min(1, dt * 5); u.fantasia.value = 0; u.dorme.value = 0; u.corteAgua.value = -999; u.tempo.value = t;
    s.atualizar(dt); camera.aspect = l / a; camera.updateProjectionMatrix(); const sobe = festa ? s.corpo.position.y - TOPO_V : 0; boneco.y += (sobe * 0.45 - boneco.y) * Math.min(1, dt * 9); camera.position.set(0, 0.62 + boneco.y * 0.5, festa ? 2.95 : 2.7); camera.lookAt(0, (festa ? 0.36 : 0.27) + boneco.y, 0); camera.setViewOffset(l, a, l * (festa ? 0.27 : ladoEsq ? 0.29 : -0.27), 0, l, a);
    renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, l, a); renderer.clear(); renderer.render(cena, camera); [u.fantasia.value, u.dorme.value, u.corteAgua.value] = ant; g.drawImage(renderer.domElement, 0, 0, W, H);
  }
  function chuva(dt) {
    if (papeis.length < 70 && t - festaT < 9) for (let k = 0; k < 2; k++) papeis.push({ x: Math.random() * W, y: -4, v: 22 + Math.random() * 30, f: Math.random() * 6, c: [10, 10, 9, 9, 7, 15][Math.floor(Math.random() * 6)] });
    for (const p of papeis) { p.y += p.v * dt; p.f += dt * 5; const w = Math.max(1, Math.round(3 * Math.abs(Math.cos(p.f)))); P.ret(g, Math.round(p.x + Math.sin(p.f * 0.6) * 5), Math.round(p.y), w, 2, p.c); } papeis = papeis.filter((p) => p.y < H + 4);
  }
  const linhas = (txt, x, y, w, cor) => { for (const l of P.quebrar(txt, w)) { P.texto(g, l, x, y, cor); y += 8; } return y; };

  function oferta(x, y, w, M) {
    const h = Math.min(H - 14 - M.b, 180), ty = Math.max(8, Math.round((H - M.b - h) / 2)), i = x + 9, li = w - 18, preco = precos?.[moeda] ?? passe.previsto(moeda), baixo = ty + h; P.cartao(g, x, ty, w, h, 'PASSE COMPLETO');
    let ly = ty + 18; P.texto(g, 'CAPÍTULOS 3 A 6: MAIS QUATRO MAPAS E O FINAL.', i, ly, 15); ly += 11; const cw = Math.floor((li - 4) / 2);
    MAPAS.forEach(([n, nome, a, b], k) => { const bx = i + (k % 2) * (cw + 4), by = ly + (k >> 1) * 13; P.ret(g, bx, by, 11, 11, a); P.pontilhado(g, bx, by + 6, 11, 5, b); P.texto(g, n, bx + 4, by + 3, 1); P.texto(g, nome, bx + 15, by + 3, 7); }); ly += 29;
    P.texto(g, escrever(preco.valor, preco.moeda), i, ly + 2, 10, { e: 2, sombra: 4 }); const mw = 22; MOEDAS.forEach((m, k) => { const bx = i + li - (3 - k) * (mw + 3) + 3, eu = m === moeda; botao('m' + m, SINAL[m], bx, ly, mw, 14, eu ? 10 : 13, () => { moeda = m; som.toque(); }, { diz: `Pagar em ${m}` }); }); ly += 17;
    P.texto(g, `PAGAMENTO ÚNICO. SEM ANÚNCIOS E ${MOEDAS_DO_PASSE} MOEDAS.`, i, ly, 6); ly += 8;
    linhas(aviso || (K.temProgresso ? 'SEU PROGRESSO NESSES MAPAS ESTÁ GUARDADO.' : K.motivo === 'tronco' ? 'OS SAPOS DO PÂNTANO ESPERAM A SUA VOZ.' : 'OS CAPÍTULOS 1 E 2 CONTINUAM DE GRAÇA.'), i, ly, li, aviso ? 10 : 6);
    const by = baixo - 65; botao('comprar', 'PAGAR COM CARTÃO', i, by, li, 20, ocupado ? 13 : 11, comprar); const real = moeda === 'BRL' && lang !== 'en', wm = real ? Math.round((li - 4) * 0.62) : -4, rm = 'PAGAR COM PIX / MERCADO PAGO';
    if (real) botao('mp', wm >= P.medir(rm) + 8 ? rm : 'PIX / MERCADO PAGO', i, by + 23, wm, 16, 12, () => { if (!ocupado) { som.toque(); ir('mp'); } }, { diz: rm });
    botao('email', real ? 'JÁ COMPREI' : 'JÁ COMPREI (RECUPERAR COM E-MAIL)', i + wm + 4, by + 23, li - wm - 4, 16, 6, () => { if (!ocupado) { som.toque(); ir('email'); } }, { diz: 'JÁ COMPREI (RECUPERAR COM E-MAIL)' });
    P.texto(g, 'É CRIANÇA? CHAME UM ADULTO.', i, baixo - 16, 15); botao('fechar', 'AGORA NÃO', i + li - 42, baixo - 21, 44, 15, 5, X.fechar, { liso: true, letra: 6 });
  }
  function email(x, w, M) {
    const h = Math.min(H - 14 - M.b, 128), ty = Math.max(8, Math.round((H - M.b - h) / 2)), i = x + 9, li = w - 18, mp = modo === 'mp'; P.cartao(g, x, ty, w, h, mp ? 'PIX / MERCADO PAGO' : cod.para ? 'CÓDIGO DO E-MAIL' : 'JÁ COMPREI'); let ly = linhas(mp ? pedeMp() : cod.para ? cod.pede() : PEDE, i, ty + 19, li, 7) + 3;
    P.ret(g, i - 1, ly - 1, li + 2, 22, 0); const q = [i, ly, li, 20].join() + W; const cx = dedo ? falso : campo; if (cx.q !== q) { cx.q = q; por(cx, `${CAMPO};overflow:hidden;white-space:nowrap;text-overflow:ellipsis;left:${i / W * 100}%;top:${ly / H * 100}%;width:${li / W * 100}%;height:${20 / H * 100}%`); } if (dedo) { const v = campo.value.trim(); if (falso.v !== v) { falso.v = v; falso.textContent = v || campo.placeholder; por(falso, `color:${v ? '#1d2b53' : '#83769c'}`); falso.setAttribute('aria-label', `${rotulo('Escrever o e-mail')}${v ? `: ${v}` : ''}`); } } ly += 26;
    linhas(aviso || (cod.para && !mp ? DICA_CODIGO : dica()), i, ly, li, aviso ? 10 : 6); const wb = Math.floor((li - 5) / 3); botao('voltar', 'VOLTAR', i, ty + h - 26, wb, 18, 6, () => { if (!ocupado) { som.toque(); if (cod.voltar()) { aviso = ''; return; } campo.blur(); ir('oferta'); } }); botao('achar', mp ? 'IR PARA O PAGAMENTO' : VAI(), i + wb + 5, ty + h - 26, li - wb - 5, 18, ocupado ? 13 : 11, mp ? pagarMp : recuperar);
  }
  function laco(agora = performance.now()) {
    if (!X.aberta) return; requestAnimationFrame(laco); const dt = Math.min(0.05, Math.max(0, agora - antes) / 1000); antes = agora; t += dt; if (teclado?.aberto) return teclado.desenhar(); if (W !== tela.larg || H !== tela.alt) { W = cv.width = tela.larg; H = cv.height = tela.alt; g.imageSmoothingEnabled = false; }
    const M = tela.margem; P.ret(g, 0, 0, W, H, 1); for (const b of botoes.values()) b.usado = false; const esq = modo === 'email' || modo === 'mp', larg = Math.min(Math.round((W - M.e - M.d) * 0.58), 250), x = esq ? M.e + 8 : W - M.d - 8 - larg;   // e-mail à esquerda: com o celular em pé, o teclado cobre o lado direito
    const some = leitor.aberto || !esq, cx = dedo ? falso : campo; if (cx.hidden !== some) cx.hidden = some;
    if (!leitor.aberto) try { sapo(dt, !esq); } catch { boneco = null; }
    // de um lado o cartão, do outro o sapo; embaixo dele, a frase dos Termos e da Privacidade, antes de qualquer pagamento
    if (!leitor.aberto && (modo === 'oferta' || modo === 'mp')) { const lado = W - M.e - M.d - larg - 28, xl = esq ? x + larg + 12 : M.e + 8, l = P.quebrar(CONCORDA, lado).length * 8 + 22; P.ret(g, xl - 4, H - M.b - 4 - l, lado + 8, l, 1); leitor.concorda(xl, H - M.b - 7, lado); }
    if (leitor.aberto) leitor.desenhar(W, H, M); else if (modo === 'oferta') oferta(x, 0, larg, M); else if (esq) email(x, larg, M);
    else if (modo === 'espera') { P.cartao(g, x, Math.round(H / 2) - 32, larg, 66, 'PASSE COMPLETO'); linhas(aviso || 'CONFERINDO O SEU PAGAMENTO...', x + 9, Math.round(H / 2) - 13, larg - 18, 7); if (!ocupado) botao('fechar', 'VOLTAR AO JOGO', x + 9, Math.round(H / 2) + 11, larg - 18, 17, 11, X.fechar); }
    else { chuva(dt); const k = Math.min(1, (t - festaT) * 4), cy = Math.round(H / 2) - 58; P.cartao(g, x, cy, larg, 116, 'CARIMBADO!'); const e = k < 1 ? 4 : 3, cx = x + larg / 2; P.centro(g, 'PASSE', cx, cy + 20, 10, { e, contorno: 0 }); P.centro(g, 'COMPLETO', cx, cy + 40, 10, { e, contorno: 0 });
      const ly = linhas('OS CAPÍTULOS 3, 4, 5 E 6 SÃO SEUS. OBRIGADO POR APOIAR O BREJO!', x + 9, cy + 64, larg - 18, 7); botao('fechar', 'VAMOS ENTREGAR!', x + 9, Math.max(ly + 2, cy + 90), larg - 18, 19, 11, X.fechar); }
    for (const [id, b] of botoes) if (!b.usado) { b.remove(); botoes.delete(id); }
  }
  X.esperar = async (f) => { ocupado = true; aviso = ''; let r; try { r = await f(); } catch (e) { r = e.message; } ocupado = false; if (r === 'pago') ir('festa'); else aviso = r === 'nao_achei' || r === 'sessao' ? 'NÃO CONSEGUI CONFIRMAR ESTA COMPRA. TENTE EM "JÁ COMPREI", COM O E-MAIL DO RECIBO.' : recadoDe(r); };
  montarPalco(K.manchas).then((b) => { boneco = b; }, () => {}); ir(modo, aviso); laco(); return X;
}
