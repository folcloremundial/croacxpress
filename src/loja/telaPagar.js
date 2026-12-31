// Pagar na Loja do Brejo: o produto, o cupom, o e-mail e os dois botões (cartão e Pix / Mercado Pago). Abre depois da trava parental (js/trava.js).
// Desenho no canvas (papel.js) com botões de verdade, invisíveis, por cima, como nas telas do passe e da nuvem.
import { CAMPO, criarTeclado, usaTeclado } from '../passe/teclado.js';
import { criarLeitor } from '../passe/leitor.js';
import { escrever } from '../passe/passe.js';
import { emailLimpo } from '../nuvem/formato.js';
import { recadoDe } from '../passe/telaPasse.js';
import { DICA_CODIGO, RECADOS, criarCodigoEmail } from './codigoEmail.js';
import { REGRA_CUPOM, SEM_ANUNCIOS, comCupom } from '../config/loja.js';
const DIZ = { email: 'ESSE E-MAIL PARECE INCOMPLETO.', cupom: 'CUPOM JÁ USADO, OU DE OUTRO E-MAIL. CONFIRA O E-MAIL.', cupom_em_uso: 'O CUPOM ESTÁ EM OUTRO PAGAMENTO ABERTO. ESPERE.', loja_fora: 'A LOJA NÃO RESPONDEU. NADA FOI COBRADO. TENTE DE NOVO.', entregue: 'AS MOEDAS DESTA COMPRA JÁ FORAM ENTREGUES.', valor: 'O VALOR PAGO NÃO CONFERE COM O PREÇO. ESCREVA PARA O SUPORTE (EM TERMOS DE USO).', processando: 'O PAGAMENTO AINDA ESTÁ SENDO CONFIRMADO. QUANDO CAIR, A COMPRA CHEGA SOZINHA NESTE APARELHO.', sem_chave: 'O PAGAMENTO AINDA NÃO ESTÁ LIGADO.' };
const recado = (e) => DIZ[e] ?? RECADOS[e] ?? recadoDe(e);

/** K: { recibos, tela, som, sugestao, produto: { id, nome, centavos, texto } ou null, aoReceber(fez) → frases, porEmail(email, codigo?) → frases ou lança o motivo, pedirCodigo(email), antesDeSair(), aoFechar() }. modo: 'pagar', 'email' (JÁ COMPREI) ou 'espera' */
export function abrirTelaPagar(K, modo = 'pagar') {
  const { lang, rotulo } = window.__idioma, soCartao = lang === 'en';   // Pix só existe no Brasil: em inglês, a Stripe é o único botão de pagar
  const { recibos: L, tela, som, produto } = K, P = window.__papel, X = { aberta: true, modo }, host = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), campo = document.createElement('input'), falso = document.createElement('button'), botoes = new Map(), dedo = usaTeclado();
  let W = 0, H = 0, aviso = '', ocupado = false, cupom = false, chegou = []; const podeCupom = () => !!produto && produto.id !== SEM_ANUNCIOS && L.cupom();
  const por = (e, css) => { for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1)); } };
  host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', rotulo('Pagamento da loja')); por(host, 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:50;overflow:hidden;background:#1d2b53;touch-action:manipulation'); por(cv, 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated');
  Object.assign(campo, { type: 'email', autocomplete: 'email', inputMode: 'email', maxLength: 200, placeholder: rotulo('seu@email.com'), value: K.sugestao || '', hidden: true }); campo.setAttribute('aria-label', rotulo('Seu e-mail')); campo.setAttribute('autocapitalize', 'off'); campo.setAttribute('spellcheck', 'false');
  falso.type = 'button'; falso.hidden = true; falso.addEventListener('click', () => { if (!ocupado) { aviso = ''; teclado.abrir(); } }); host.append(cv, campo, falso); window.__deitado.caixa.append(host); if (dedo) campo.hidden = false;
  const PEDE = () => (X.modo === 'email' ? (cod.para ? cod.pede() : 'ESCREVA O E-MAIL USADO NA COMPRA.') : 'E-MAIL DE UM ADULTO, PARA O RECIBO E PARA RECUPERAR A COMPRA:'), escreve = () => X.modo === 'pagar' || X.modo === 'email';
  const teclado = dedo ? criarTeclado({ campo, tela, enviar: () => (X.modo === 'email' ? recuperar() : teclado.fechar()), textos: () => ({ titulo: X.modo === 'email' ? (cod.para ? 'CÓDIGO DO E-MAIL' : 'JÁ COMPREI') : 'SEU E-MAIL', pede: PEDE(), dica: cod.para ? DICA_CODIGO : 'ELE SÓ SERVE PARA A SUA COMPRA.', aviso, enviar: X.modo === 'email' ? VAI() : 'PRONTO', curto: X.modo === 'email' ? VAI() : 'PRONTO' }) }) : null;
  campo.addEventListener('input', () => { if (!ocupado) aviso = ''; });
  const cod = criarCodigoEmail(campo, rotulo, (e) => K.pedirCodigo(e)), VAI = () => (cod.para ? 'CONFIRMAR' : 'RECUPERAR');
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu', 'selectstart', 'dblclick']) host.addEventListener(n, (e) => e.stopPropagation());
  const tecla = (e) => { if (e.key === 'Escape') { if (leitor.aberto) leitor.fechar(); else if (teclado?.aberto) teclado.fechar(); else X.fechar(); } else if (e.key === 'Enter' && e.target === campo && X.modo === 'email') recuperar(); else if (host.contains(e.target)) { e.stopPropagation(); return; } e.stopPropagation(); }; window.addEventListener('keydown', tecla, true);
  X.fechar = () => { if (!X.aberta || (ocupado && X.modo !== 'espera')) return; X.aberta = false; window.removeEventListener('keydown', tecla, true); campo.blur(); teclado?.sumir(); host.remove(); window.scrollTo(0, 0); K.aoFechar(); };
  const emailCerto = () => { const e = emailLimpo(campo.value); if (!e) aviso = DIZ.email; return e; };
  async function pagar(onde) {
    if (ocupado) return; const e = emailCerto(); if (!e) return; ocupado = true; aviso = onde === 'mp' ? 'ABRINDO O MERCADO PAGO...' : 'ABRINDO O PAGAMENTO SEGURO...'; som.toque();
    try { const u = await L.comprar(produto.id, onde, e, cupom); K.antesDeSair(); location.assign(u); setTimeout(() => { ocupado = false; aviso = ''; }, 8000); } catch (x) { ocupado = false; aviso = recado(x.message); }
  }
  const mostrar = (frases) => { chegou = frases; aviso = ''; X.modo = 'feito'; som.presente(); };
  // JÁ COMPREI: tenta só com o e-mail (vale se este aparelho já confirmou aquele e-mail há pouco ou no save na nuvem); o servidor pedindo
  // o código, ele vai para o e-mail e o campo passa a pedir os 6 números
  async function recuperar() {
    if (ocupado) return; const c = cod.para ? cod.codigo() : null; if (cod.para && !c) { aviso = recado('codigo'); return; } const e = cod.para ?? emailCerto(); if (!e) return;
    teclado?.fechar(); ocupado = true; aviso = c ? 'CONFERINDO...' : 'PROCURANDO AS SUAS COMPRAS...'; som.toque();
    try { const f = await K.porEmail(e, c ?? undefined); ocupado = false; cod.voltar(); mostrar(f); }
    catch (x) {
      if (x.message !== 'pede_codigo' || c) { ocupado = false; aviso = recado(x.message); return; }
      aviso = 'ENVIANDO O CÓDIGO...'; try { await cod.pedir(e); ocupado = false; aviso = ''; } catch (y) { ocupado = false; aviso = recado(y.message); }
    }
  }
  /** voltou da página de pagamento */
  X.esperar = async (f) => { X.modo = 'espera'; ocupado = true; aviso = ''; try { const r = await f(), l = K.aoReceber(r); ocupado = false; if (l.length) mostrar(l); else aviso = r.motivo === 'aberta' ? recado('aberta') : recado(r.motivo ?? 'nao_achei'); } catch (x) { ocupado = false; aviso = recado(x.message); } };

  function botao(id, rot, x, y, w, h, cor, f, o = {}) {
    if (!o.mudo) { P.bloco(g, x, y, w, h, cor); P.centro(g, rot, x + w / 2, y + Math.round((h - 8) / 2) + 1, o.letra ?? 1); }
    let b = botoes.get(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => b.f()); por(b, 'position:absolute;margin:0;padding:0;border:0;background:transparent;opacity:0;cursor:pointer'); botoes.set(id, b); host.append(b); }
    b.f = f; b.usado = true; const q = `${x},${y},${w},${h},${W},${H}`; if (b.q !== q) { b.q = q; por(b, `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`); } if (b.rot !== rot) { b.rot = rot; b.setAttribute('aria-label', rotulo(o.diz ?? rot)); }
  }
  const leitor = criarLeitor({ g, P, botao, som });
  function pintar() {
    const M = tela.margem ?? { e: 0, d: 0, b: 0 }, w = Math.min(W - M.e - M.d - 16, 300), x = Math.round(M.e + (W - M.e - M.d - w) / 2), i = x + 9, li = w - 18, nl = (t) => (t ? P.quebrar(t, li).length : 0), linhas = (t, y, cor) => { for (const l of P.quebrar(t, li)) { P.texto(g, l, i, y, cor); y += 8; } return y; };
    const cartao = (h, titulo, lugar = H - M.b) => { const y = Math.max(4, Math.min(Math.round((lugar - h) / 2) + 4, lugar - h - 1)); P.cartao(g, x, y, w, h, titulo); return y; }, meio = Math.floor((li - 5) / 2);
    const escreverNo = (y) => { const q = `${i},${y},${li},${W},${H}`, el = dedo ? falso : campo; P.ret(g, i - 1, y - 1, li + 2, 20, 0); if (el.q !== q) { el.q = q; por(el, `${CAMPO};overflow:hidden;white-space:nowrap;text-overflow:ellipsis;left:${i / W * 100}%;top:${y / H * 100}%;width:${li / W * 100}%;height:${18 / H * 100}%`); }
      if (dedo) { const v = campo.value.trim(), s = v || campo.placeholder; if (falso.v !== s) { falso.v = s; falso.textContent = s; por(falso, `color:${v ? '#1d2b53' : '#83769c'}`); falso.setAttribute('aria-label', `${rotulo('Escrever o e-mail')}${v ? `: ${v}` : ''}`); } } };
    if (X.modo === 'espera' || X.modo === 'feito') {
      const t = X.modo === 'feito' ? chegou : [aviso || 'CONFERINDO O SEU PAGAMENTO...'], h = 21 + t.reduce((s, l) => s + nl(l) * 8 + 3, 0) + 27, y = cartao(h, X.modo === 'feito' ? 'COMPRA ENTREGUE!' : 'LOJA DO BREJO'); if (y > 30) P.quadro(g, 'lado0', x + w - 34, y + 1); let ly = y + 20; for (const l of t) ly = linhas(l, ly, X.modo === 'feito' ? 10 : 7) + 3; if (!ocupado) botao('fechar', 'VOLTAR AO JOGO', i, y + h - 25, li, 18, 11, X.fechar); return;
    }
    if (X.modo === 'email') { const b = aviso || (cod.para ? DICA_CODIGO : 'ROUPAS, SEM ANÚNCIOS E PASSE VOLTAM. MOEDAS SÃO ENTREGUES UMA VEZ SÓ.'), h = 21 + nl(PEDE()) * 8 + 27 + nl(b) * 8 + 27, y = cartao(h, cod.para ? 'CÓDIGO DO E-MAIL' : 'JÁ COMPREI'); let ly = linhas(PEDE(), y + 20, 7) + 2; escreverNo(ly); linhas(b, ly + 24, aviso ? 10 : 6); botao('voltar', 'VOLTAR', i, y + h - 25, meio, 18, 6, () => { if (ocupado) return; som.toque(); if (cod.voltar()) aviso = ''; else if (produto) { X.modo = 'pagar'; aviso = ''; } else X.fechar(); }); botao('achar', VAI(), i + meio + 5, y + h - 25, li - meio - 5, 18, ocupado ? 13 : 11, recuperar); return; }
    const tem = podeCupom(); if (!tem) cupom = false; const texto = aviso || (tem ? REGRA_CUPOM : 'PAGAMENTO ÚNICO, SEM MENSALIDADE.'), pede = P.quebrar(PEDE(), li), pc = linhasDoProduto(li), h = 20 + pc.length * 8 + 14 + (tem ? 18 : 0) + pede.length * 8 + 22 + nl(texto) * 8 + 2 + 41, y = cartao(h, produto.nome, H - M.b - 37); let ly = y + 19;
    for (const l of pc) { P.texto(g, l, i, ly, 7); ly += 8; } ly += 1; const cheio = escrever(produto.centavos, 'BRL'); P.texto(g, escrever(cupom ? comCupom(produto.centavos) : produto.centavos, 'BRL'), i, ly, 10, { e: 2 }); if (cupom) P.texto(g, `ANTES: ${cheio}`, i + li - P.medir(`ANTES: ${cheio}`), ly + 3, 13); ly += 13;
    if (tem) { botao('cupom', cupom ? 'CUPOM DE 50% LIGADO: TOQUE PARA TIRAR' : 'USAR O CUPOM DE 50%', i, ly, li, 15, cupom ? 10 : 14, () => { if (!ocupado) { cupom = !cupom; aviso = ''; som.toque(); } }); ly += 18; }
    for (const l of pede) { P.texto(g, l, i, ly, 6); ly += 8; } ly += 1; escreverNo(ly); ly += 22; linhas(texto, ly, aviso ? 10 : 6);
    const by = y + h - 40, cor = ocupado ? 13 : null; botao('cartao', soCartao ? 'PAGAR COM CARTÃO' : 'CARTÃO', i, by, soCartao ? li : meio, 17, cor ?? 11, () => pagar('stripe'), { diz: 'PAGAR COM CARTÃO' }); if (!soCartao) botao('mp', 'PIX / MERCADO PAGO', i + meio + 5, by, li - meio - 5, 17, cor ?? 12, () => pagar('mp'), { diz: 'PAGAR COM PIX / MERCADO PAGO' });
    botao('voltar', 'VOLTAR', i, by + 19, meio, 15, 6, () => { if (!ocupado) { som.toque(); X.fechar(); } }); botao('ja', 'JÁ COMPREI', i + meio + 5, by + 19, li - meio - 5, 15, 6, () => { if (!ocupado) { som.toque(); X.modo = 'email'; aviso = ''; } }); leitor.concorda(x, H - M.b - 3, w);
  }
  const linhasDoProduto = (li) => P.quebrar(produto.texto, li);
  function laco() {
    if (!X.aberta) return; requestAnimationFrame(laco); if (teclado?.aberto) return teclado.desenhar(); if (W !== tela.larg || H !== tela.alt) { W = cv.width = tela.larg; H = cv.height = tela.alt; g.imageSmoothingEnabled = false; }
    P.ret(g, 0, 0, W, H, 1); P.pontilhado(g, 0, Math.round(H * 0.72), W, H, 2, 0); for (const b of botoes.values()) b.usado = false; const el = dedo ? falso : campo, some = leitor.aberto || !escreve(); if (el.hidden !== some) el.hidden = some;
    if (leitor.aberto) leitor.desenhar(W, H, tela.margem ?? { e: 0, d: 0, b: 0 }); else pintar(); for (const [id, b] of botoes) if (!b.usado) { b.remove(); botoes.delete(id); }
  }
  laco(); return X;
}
