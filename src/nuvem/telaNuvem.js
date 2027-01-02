// SALVAR / CARREGAR NA NUVEM: o cartão do menu. Os momentos: abrindo, e-mail, código, conta (o que tem aqui e o que tem lá) e a confirmação.
// Desenho no canvas (papel.js) com botões de verdade, invisíveis, por cima, como na tela do passe. No celular quem escreve é o painel do teclado.
import { CAMPO, criarTeclado, usaTeclado } from '../passe/teclado.js';
import { criarLeitor } from '../passe/leitor.js';
import { emailLimpo } from './formato.js';
import { resumoDe } from './nuvem.js';

const DIZ = { calma_longa: 'MUITOS CÓDIGOS ERRADOS. ESPERE MEIA HORA E TENTE DE NOVO.', email: 'ESSE E-MAIL PARECE INCOMPLETO.', codigo: 'CÓDIGO ERRADO. CONFIRA OS SEIS NÚMEROS.', vencido: 'ESTE CÓDIGO VENCEU OU JÁ FOI TENTADO DEMAIS. PEÇA OUTRO.', calma: 'MUITAS TENTATIVAS. ESPERE UM POUCO E TENTE DE NOVO.', sem_correio: 'O ENVIO DE E-MAIL AINDA NÃO FOI LIGADO. O SAVE DESTE APARELHO CONTINUA NORMAL.', correio: 'O E-MAIL NÃO SAIU. CONFIRA O ENDEREÇO E TENTE DE NOVO.', nuvem_fora: 'A NUVEM NÃO RESPONDEU. O SAVE DESTE APARELHO ESTÁ SEGURO.', sessao: 'CONFIRME O SEU E-MAIL DE NOVO.', outro_email: 'CONFIRME O SEU E-MAIL DE NOVO.', save_invalido: 'ESTE SAVE NÃO PASSOU NA CONFERÊNCIA. NADA MUDOU.', grande: 'ESTE SAVE FICOU GRANDE DEMAIS PARA A NUVEM.', vazia: 'NÃO HÁ SAVE NA NUVEM.', rede: 'O CORREIO NÃO RESPONDEU. VEJA A INTERNET E TENTE DE NOVO.' };
const recado = (e) => DIZ[e] ?? DIZ.rede, AVISO = 'O SAVE AUTOMÁTICO FICA NESTE APARELHO. O DA NUVEM EXIGE CONFIRMAR O SEU E-MAIL.';
export const quando = (t) => (window.__idioma.lang === 'en' ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(t).replace(/\s/g, ' ') : new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(t).replace(',', ''));
const conta = (r) => `CAPÍTULO ${r.capitulo}, ${r.moedas} ${r.moedas === 1 ? 'MOEDA' : 'MOEDAS'}`;

/** K: { nuvem, tela, som, sugestao, lerSalvo(): o save do aparelho ou null, compras(): { passe, recibos }, corrigir(o que o servidor tirou), restaurar(dados), aoConfirmar(email): true se o passe chegou, aoFechar() } */
export function abrirTelaNuvem(K) {
  const { nuvem: N, tela, som } = K, P = window.__papel, X = { aberta: true, modo: 'abrindo' }, host = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), campo = document.createElement('input'), falso = document.createElement('button'), botoes = new Map(), dedo = usaTeclado(); let W = 0, H = 0, aviso = '', bom = false, ocupado = false, aqui = K.lerSalvo(), email = N.email() || K.sugestao || '', pergunta = null;
  const por = (e, css) => { for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1)); } };
  host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', window.__idioma.rotulo('Save na nuvem')); por(host, 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:50;overflow:hidden;background:#1d2b53;touch-action:manipulation'); por(cv, 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated');
  campo.setAttribute('autocapitalize', 'off'); campo.setAttribute('spellcheck', 'false'); campo.hidden = true; falso.type = 'button'; falso.hidden = true; falso.addEventListener('click', () => { if (!ocupado) { aviso = ''; teclado.abrir(); } }); host.append(cv, campo, falso); window.__deitado.caixa.append(host);
  const escreve = () => X.modo === 'email' || X.modo === 'codigo', PEDE = () => (X.modo === 'codigo' ? `DIGITE O CÓDIGO DE 6 NÚMEROS QUE ENVIAMOS PARA ${email}` : 'E-MAIL DE UM ADULTO, PARA RECEBER UM CÓDIGO DE 6 NÚMEROS.'), DICA = () => (X.modo === 'codigo' ? 'VALE POR 10 MINUTOS. NÃO CHEGOU? OLHE O SPAM.' : AVISO);
  const enviar = () => (X.modo === 'codigo' ? entrar : pedirCodigo)(), VAI = () => (X.modo === 'codigo' ? 'CONFIRMAR' : 'RECEBER CÓDIGO');
  const teclado = dedo ? criarTeclado({ campo, tela, enviar, textos: () => ({ titulo: X.modo === 'codigo' ? 'CÓDIGO DO E-MAIL' : 'SAVE NA NUVEM', pede: PEDE(), dica: DICA(), aviso, enviar: VAI(), curto: X.modo === 'codigo' ? 'CONFIRMAR' : 'RECEBER' }) }) : null;
  campo.addEventListener('input', () => { if (!ocupado) aviso = ''; if (X.modo === 'codigo') campo.value = campo.value.replace(/\D/g, '').slice(0, 6); });
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu', 'selectstart', 'dblclick']) host.addEventListener(n, (e) => e.stopPropagation());
  const tecla = (e) => { if (e.key === 'Escape') { if (leitor.aberto) leitor.fechar(); else if (teclado?.aberto) teclado.fechar(); else if (X.modo === 'confirma') ir('conta'); else X.fechar(); } else if (e.key === 'Enter' && e.target === campo) enviar(); else if (host.contains(e.target)) { e.stopPropagation(); return; } e.stopPropagation(); }; window.addEventListener('keydown', tecla, true);
  X.fechar = () => { if (!X.aberta || ocupado) return; X.aberta = false; window.removeEventListener('keydown', tecla, true); campo.blur(); teclado?.sumir(); host.remove(); window.scrollTo(0, 0); K.aoFechar(); };

  function ir(m, a = '', ok = false) {
    X.modo = m; aviso = a; bom = ok; (dedo ? falso : campo).hidden = !escreve(); if (dedo) campo.hidden = false; if (!escreve()) { campo.blur(); return; }
    const c = m === 'codigo'; Object.assign(campo, { type: c ? 'text' : 'email', inputMode: c ? 'numeric' : 'email', autocomplete: c ? 'one-time-code' : 'email', maxLength: c ? 6 : 200, placeholder: c ? '000000' : window.__idioma.rotulo('seu@email.com'), value: c ? '' : email }); campo.setAttribute('aria-label', window.__idioma.rotulo(c ? 'Código de seis números' : 'Seu e-mail')); if (!dedo) campo.focus();
  }
  /** um pedido por vez; o erro vira recado, e sessão vencida volta para o e-mail */
  async function fazer(diz, f) { if (ocupado) return; ocupado = true; aviso = diz; bom = false; som.toque(); try { await f(); } catch (e) { ocupado = false; if (e.message === 'mudou') return perguntarSalvar(); if (['sessao', 'outro_email'].includes(e.message)) return ir('email', recado(e.message)); aviso = recado(e.message); bom = false; } ocupado = false; }
  const pedirCodigo = () => { const e = emailLimpo(campo.value); if (!e) { aviso = DIZ.email; return; } teclado?.fechar(); return fazer('ENVIANDO O CÓDIGO...', async () => { await N.codigo(e); email = e; ir('codigo'); }); };
  /** e-mail VIP confirmado: o Passe Completo vem junto, sem passar pelo JÁ COMPREI */
  const presente = async () => { if (!(await K.aoConfirmar?.(N.email()))) return ''; som.presente(); return 'E-MAIL CONFIRMADO. O PASSE COMPLETO ESTÁ LIBERADO NESTE APARELHO!'; };
  const entrar = () => { const c = campo.value; if (!/^\d{6}$/.test(c)) { aviso = DIZ.codigo; return; } teclado?.fechar(); return fazer('CONFERINDO...', async () => { await N.entrar(email, c); ir('conta', (await presente()) || 'E-MAIL CONFIRMADO NESTE APARELHO.', true); }); };
  const salvar = () => fazer('SALVANDO NA NUVEM...', async () => { const d = await N.salvar(aqui, K.compras?.()); if (d.corrige && K.corrigir?.(d.corrige)) return; ir('conta', 'SALVO NA NUVEM!', true); som.presente(); });
  const perguntar = (titulo, linhas, sim, f, cor = 11) => { pergunta = { titulo, linhas, sim, f, cor }; ir('confirma'); som.toque(); }, dela = () => [`ÚLTIMO SAVE: ${quando(N.nuvem.updatedAt)}`, conta(N.nuvem.resumo)];
  const perguntarSalvar = () => perguntar('TROCAR O DA NUVEM?', ['A NUVEM TEM OUTRO SAVE:', ...dela(), 'ELE SERÁ TROCADO PELO DESTE APARELHO:', conta(resumoDe(aqui))], 'SIM, TROCAR', salvar);
  const tocarSalvar = () => (N.estranha() ? perguntarSalvar() : salvar());
  const tocarRestaurar = () => { perguntar('RESTAURAR DA NUVEM?', [...dela(), ...(aqui ? ['O DESTE APARELHO SERÁ TROCADO:', conta(resumoDe(aqui))] : [])], 'SIM, RESTAURAR', () => fazer('TRAZENDO O SEU SAVE...', async () => { const d = await N.carregar(); if (!K.restaurar(d)) throw new Error('save_invalido'); N.trouxe(); })); };

  function botao(id, rot, x, y, w, h, cor, f, o = {}) {
    if (!o.mudo) { P.bloco(g, x, y, w, h, cor); P.centro(g, rot, x + w / 2, y + Math.round((h - 8) / 2) + 1, o.letra ?? 1); }
    let b = botoes.get(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => b.f()); por(b, 'position:absolute;margin:0;padding:0;border:0;background:transparent;opacity:0;cursor:pointer'); botoes.set(id, b); host.append(b); }
    b.f = f; b.usado = true; const q = `${x},${y},${w},${h},${W},${H}`; if (b.q !== q) { b.q = q; por(b, `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`); } if (b.rot !== rot) { b.rot = rot; b.setAttribute('aria-label', window.__idioma.rotulo(o.diz ?? rot)); }
  }
  const leitor = criarLeitor({ g, P, botao, som });
  function pintar() {
    const M = tela.margem ?? { e: 0, d: 0, b: 0 }, cx = M.e + (W - M.e - M.d) / 2, w = Math.min(W - M.e - M.d - 16, 268), x = Math.round(cx - w / 2), i = x + 9, li = w - 18, linhas = (t, y, cor) => { for (const l of P.quebrar(t, li)) { P.texto(g, l, i, y, cor); y += 8; } return y; }, nl = (t) => P.quebrar(t, li).length;
    const cartao = (h, titulo) => { const y = Math.max(8, Math.round((H - M.b - h) / 2) + 4); if (y > 30) P.quadro(g, 'lado0', x + 34, y + 1); P.cartao(g, x, y, w, h, titulo); return y; };
    if (X.modo === 'abrindo') { const y = cartao(62, 'SAVE NA NUVEM'); linhas(aviso || 'ABRINDO A NUVEM...', y + 19, aviso ? 10 : 7); if (!ocupado) { const m = Math.floor((li - 5) / 2); botao('voltar', 'VOLTAR', i, y + 37, m, 17, 6, X.fechar); botao('denovo', 'TENTAR DE NOVO', i + m + 5, y + 37, li - m - 5, 17, 11, abrir); } return; }
    if (X.modo === 'confirma') { const q = pergunta, n = q.linhas.reduce((s, l) => s + nl(l), 0), h = 19 + n * 9 + 6 + (aviso ? nl(aviso) * 8 : 0) + 26, y = cartao(h, q.titulo); let ly = y + 19; q.linhas.forEach((l) => { const c = /^(CAP|ÚLTIMO)/.test(l) ? 10 : 7; for (const s of P.quebrar(l, li)) { P.texto(g, s, i, ly, c); ly += 9; } }); if (aviso) linhas(aviso, ly + 2, 6); const m = Math.floor((li - 5) / 2); botao('nao', 'NÃO', i, y + h - 24, m, 18, 6, () => { if (!ocupado) { som.toque(); ir('conta'); } }); botao('sim', q.sim, i + m + 5, y + h - 24, li - m - 5, 18, ocupado ? 13 : q.cor, () => { if (!ocupado) q.f(); }); return; }
    if (escreve()) {
      const c = X.modo === 'codigo', baixo = aviso || DICA(), h = 19 + nl(PEDE()) * 8 + 3 + 26 + nl(baixo) * 8 + 5 + 26, lugar = H - M.b - (c ? 0 : 44), y = Math.max(8, Math.round((lugar - h) / 2) + 2); if (y > 30) P.quadro(g, 'lado0', x + 34, y + 1); P.cartao(g, x, y, w, h, c ? 'CÓDIGO DO E-MAIL' : 'SAVE NA NUVEM');
      const cy = linhas(PEDE(), y + 19, 7) + 3, q = `${i},${cy},${li},${W},${H}`, el = dedo ? falso : campo; P.ret(g, i - 1, cy - 1, li + 2, 22, 0); if (el.q !== q) { el.q = q; por(el, `${CAMPO};overflow:hidden;white-space:nowrap;text-overflow:ellipsis;left:${i / W * 100}%;top:${cy / H * 100}%;width:${li / W * 100}%;height:${20 / H * 100}%`); }
      if (dedo) { const v = campo.value.trim(), s = v || campo.placeholder; if (falso.v !== s) { falso.v = s; falso.textContent = s; por(falso, `color:${v ? '#1d2b53' : '#83769c'}`); falso.setAttribute('aria-label', `${campo.getAttribute('aria-label')}${v ? `: ${v}` : ''}`); } }
      linhas(baixo, cy + 26, aviso ? 10 : 6); const by = y + h - 24, a = Math.floor((li - 10) * (c ? 0.27 : 0.32)); botao('voltar', 'VOLTAR', i, by, a, 18, 6, () => { if (ocupado) return; som.toque(); if (c) ir('email'); else X.fechar(); }); let bx = i + a + 5; if (c) { const d = Math.floor((li - 10) * 0.33); botao('outro', 'ENVIAR OUTRO', bx, by, d, 18, 6, () => fazer('ENVIANDO O CÓDIGO...', async () => { await N.codigo(email); ir('codigo', 'ENVIAMOS OUTRO CÓDIGO. O ANTERIOR NÃO VALE MAIS.'); })); bx += d + 5; } botao('enviar', VAI(), bx, by, i + li - bx, 18, ocupado ? 13 : 11, enviar);
      if (!c) leitor.concorda(x, H - M.b - 4, w); return;
    }
    const topo = aviso || AVISO, h = 19 + nl(topo) * 8 + 4 + 36 + 45 + 23, y = cartao(h, 'SAVE NA NUVEM'); let ly = linhas(topo, y + 19, aviso ? (bom ? 11 : 10) : 6) + 4;
    P.texto(g, 'NESTE APARELHO:', i, ly, 13); P.texto(g, aqui ? conta(resumoDe(aqui)) : 'NENHUM SAVE AINDA', i + 68, ly, 7); ly += 10; P.texto(g, 'NA NUVEM:', i, ly, 13); P.texto(g, N.nuvem ? conta(N.nuvem.resumo) : 'NENHUM SAVE AINDA', i + 68, ly, 10); ly += 9; P.texto(g, N.nuvem ? `ÚLTIMO SAVE: ${quando(N.nuvem.updatedAt)}` : '', i + 68, ly, 10); ly += 17;
    const apaga = (f) => () => { if (!ocupado) f(); }; botao('salvar', 'SALVAR NA NUVEM AGORA', i, ly, li, 19, ocupado || !aqui ? 13 : 11, apaga(() => (aqui ? tocarSalvar() : (aviso = 'JOGUE UM POUCO PRIMEIRO: AINDA NÃO HÁ O QUE SALVAR.')))); ly += 22;
    botao('restaurar', 'RESTAURAR DA NUVEM', i, ly, li, 19, ocupado || !N.nuvem ? 13 : 12, apaga(() => (N.nuvem ? tocarRestaurar() : (aviso = DIZ.vazia)))); ly += 23; const t = Math.floor((li - 10) / 3);
    botao('voltar', 'VOLTAR', i, ly, t, 16, 9, X.fechar); botao('sair', 'TROCAR E-MAIL', i + t + 5, ly, t, 16, 6, apaga(() => fazer('SAINDO...', async () => { await N.sair(); email = ''; ir('email'); })), { diz: 'TROCAR E-MAIL (SAIR NESTE APARELHO)' });
    botao('apagar', 'APAGAR', i + 2 * t + 10, ly, li - 2 * t - 10, 16, 14, apaga(() => perguntar('APAGAR DA NUVEM?', ['O SAVE DA NUVEM SOME E TODOS OS APARELHOS SAEM DA CONTA.', 'O SAVE DESTE APARELHO CONTINUA AQUI.'], 'SIM, APAGAR', () => fazer('APAGANDO...', async () => { await N.apagar(); email = ''; ir('email', 'PRONTO: NÃO HÁ MAIS NADA SEU NA NUVEM.'); }), 14)), { diz: 'APAGAR MEU SAVE DA NUVEM' });
  }
  function laco() {
    if (!X.aberta) return; requestAnimationFrame(laco); if (teclado?.aberto) return teclado.desenhar(); if (W !== tela.larg || H !== tela.alt) { W = cv.width = tela.larg; H = cv.height = tela.alt; g.imageSmoothingEnabled = false; }
    P.ret(g, 0, 0, W, H, 1); P.pontilhado(g, 0, Math.round(H * 0.72), W, H, 2, 0); for (const b of botoes.values()) b.usado = false; const el = dedo ? falso : campo, some = leitor.aberto || !escreve(); if (el.hidden !== some) el.hidden = some;
    if (leitor.aberto) leitor.desenhar(W, H, tela.margem ?? { e: 0, d: 0, b: 0 }); else pintar(); for (const [id, b] of botoes) if (!b.usado) { b.remove(); botoes.delete(id); }
  }
  const abrir = () => fazer('', async () => { await N.estado(); if (N.entrou) { const a = await presente(); ir('conta', a, !!a); } else ir('email', N.correio ? '' : DIZ.sem_correio); });
  abrir(); laco(); return X;
}
