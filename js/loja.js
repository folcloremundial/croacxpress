// Loja do Brejo: uma tela só, no mesmo desenho dos outros painéis (canvas 2D, 16 cores, letra 3×5) e com o próprio sapo na
// vitrine (nenhum modelo a mais). A pessoa vê a skin, ouve o coaxo e vê o pulo ANTES; a casa ela vê por fora e por dentro. Olhando uma
// mítica, o cartão da loja já fica com a moldura dela. Sem sorteio, sem relógio, sem pressa. As prateleiras saem de catalogo.js.
// L: est, sapo, som, avisar, salvar, papel, vestir(id), aparencia(id), mostra, morar(id), reais (preços em R$ e a trava parental: main.js; null = sem venda)
import { VOZ_SKIN } from './vozes-skin.js';
import { FANTASIAS } from './fantasias.js';
import { FAIXAS, EFEITOS, RECEITAS, MORADIAS, PLANADORES, daFaixa } from './catalogo.js';
import { SKINS, saldo, conquistar, temCasa, conquistarCasa, temFolha, conquistarFolha } from './economia.js';
import { OFICIAL } from '../src/config/officialLinks.js';
const PORTAL = typeof __PORTAL__ !== 'undefined' && __PORTAL__;

const frase1 = (s) => s.match(/^.*?[.!?]+/)?.[0] ?? s;   // a primeira frase
const AGACHA = 0.17, VOO = 0.8, POUSO = 0.3, SALTO = AGACHA + VOO + POUSO, ALTO = 0.6;   // o pulo de mostra: segundos de cada fase e altura (m)
export function abrirLoja(L) {
  const { est, som, reais: V } = L, P = { titulo: 'LOJA DO BREJO', loja: true, aba: 'simples', sel: 0, certeza: null, salto: -9, dentro: false }, t = () => est.t;
  P.abas = [...Object.entries(FAIXAS).map(([id, f]) => ({ id, nome: ({ simples: 'COMUNS', elaborada: 'RARAS', completa: 'ESPECIAIS', mitica: 'MÍTICAS' })[id] ?? f.nome, cor: f.cor })), { id: 'folhas', nome: 'FOLHAS', cor: 3 }, { id: 'casas', nome: 'CASAS', cor: 9 }, ...(V ? [{ id: 'moedas', nome: 'PACOTES', cor: 7 }] : [])];
  // cada prateleira vira a mesma lista: nome, preço, dela, em uso, comprar e usar. Skin e casa seguem o mesmo caminho daqui para baixo
  const deSkin = (id) => ({ id: 's-' + id, skin: id, nome: FANTASIAS[id].nome, custo: SKINS[id]?.moedas ?? 0, dela: () => !!est.skins?.[id], uso: () => est.fantasia === id, comprar: () => conquistar(est, id), usar: (r) => L.vestir(r ? id : null), rot: ['VESTIR', 'TIRAR', 'VESTINDO'], frase: `${FANTASIAS[id].nome} É SUA!`, direto: V?.direto[id], pedido: id });
  const deCasa = (id) => ({ id: 'casa-' + id, casa: id, nome: MORADIAS[id].nome, custo: MORADIAS[id].moedas, dela: () => temCasa(est, id), uso: () => (est.moradia ?? 'pedra') === id, comprar: () => conquistarCasa(est, id), usar: () => L.morar(id), rot: ['MORAR AQUI', 'VOCÊ MORA AQUI', 'MORANDO'], frase: 'CASA NOVA! OS MÓVEIS JÁ FORAM NA FRENTE.' });
  const deFolha = (id) => ({ id: 'p-' + id, folha: id, nome: PLANADORES[id].nome, custo: PLANADORES[id].moedas, dela: () => temFolha(est, id), uso: () => (est.folha ?? 'taioba') === id, comprar: () => conquistarFolha(est, id), usar: (r) => { L.folhear(r ? id : 'taioba'); L.salvar(); }, rot: ['LEVAR ESTA', 'VOCÊ LEVA ESTA', 'LEVANDO'], frase: `${PLANADORES[id].nome} É SUA!` });
  P.montar = () => (P.aba === 'folhas' ? Object.keys(PLANADORES).map(deFolha) : P.aba === 'casas' ? Object.keys(MORADIAS).map(deCasa) : V && P.aba === 'moedas' ? V.pacotes().map((p) => ({ id: p.id, pacote: p, nome: p.nome, desenho: true, dela: p.dela })) : daFaixa(P.aba).map(deSkin));
  P.itens = P.montar();   // a primeira abertura já precisa da lista, mesmo sem trocar de aba
  P.vitrine = (it) => { if (it.folha) return L.mostrarFolha(it.folha); if (!it.skin) return null; L.aparencia(it.skin); return () => L.aparencia(est.fantasia); };
  P.escolher = () => { P.certeza = null; P.salto = -9; P.coaxoT = -9; };
  P.irPara = (aba) => { P.aba = aba; P.sel = 0; P.escolher(); P.itens = P.montar() ?? []; };
  /** o pulo da vitrine: agacha, voa e pousa, com a animação do jogo e a acrobacia da skin (sapo.ensaio). null = parado */
  P.ensaio = () => { const d = t() - P.salto; if (d < 0 || d >= SALTO) return null; if (d < AGACHA) return { estado: 'agacha', t: Math.min(0.13, d), alto: 0, vy: 0, vy0: 1 }; if (d >= AGACHA + VOO) return { estado: 'pouso', t: (d - AGACHA - VOO) * 0.73, alto: 0, vy: 0, vy0: 1 }; const u = (d - AGACHA) / VOO; return { estado: 'ar', t: d - AGACHA, alto: 4 * ALTO * u * (1 - u), vy: 5 * (1 - 2 * u), vy0: 5 }; };
  P.altura = () => P.ensaio()?.alto ?? 0;
  let pousou = true; P.passo = (dt) => { const e = P.ensaio(); if (e?.estado === 'pouso' && !pousou) { pousou = true; som.pouso(0.7); } if (e?.estado === 'ar') pousou = false; };
  const ouvir = (it) => { P.coaxoT = t(); P.falaT = som.amostraDe(it.skin); L.sapo.coaxar(); }, pular = () => { P.salto = t(); som.pulo(); };
  const festa = (it) => { som.presente(); it.usar(true); L.avisar(it.frase, 2.6); };
  const pedir = (item) => {
    som.toque();
    if (PORTAL) {
      const q = new URLSearchParams({ 'abrir-loja': '1', produto: item.id });
      const url = `${OFICIAL}/?${q.toString()}`;
      const janela = window.open(url, '_blank');
      if (janela) janela.opener = null;
      else { try { window.top.location.href = url; } catch { window.location.href = url; } }
      return;
    }
    V.pedir(item);
  };
  const comprar = (it) => {
    if (P.certeza !== it.id) { P.certeza = it.id; som.toque(); return; }   // são dias de cartas: pergunta antes de gastar
    P.certeza = null; if (!it.comprar()) return; L.salvar(); festa(it);
  };
  P.desenha = (g, W, H, zonas) => {
    P.itens = Array.isArray(P.itens) ? P.itens : (Array.isArray(P.montar?.()) ? P.montar() : []);
    P.sel = Math.max(0, Math.min(P.sel, P.itens.length - 1)); const D = L.papel, it = P.itens[P.sel]; if (it?.skin) som.prepararVoz(it.skin); const antes = D.temaAtual(); D.tema(it.skin ? RECEITAS[it.skin]?.tema ?? null : antes);
    const x0 = 6, y0 = 6, w = W - 12, h = H - 12, T = (s, x, y, c) => D.texto(g, s, x, y, c), larg = (s) => D.medir(s), aba = P.abas.find((a) => a.id === P.aba), faixa = it.skin ? SKINS[it.skin]?.faixa : null;
    // as duas carteiras no canto: ganhas (amarela) e de pacote (azul, só quando existe)
    D.cartao(g, x0, y0, w, h, P.titulo, { moedas: [[saldo(est, 'jogo'), 10], ...(est.moedasP > 0 ? [[est.moedasP, 12, 'PACOTE ']] : [])] });
    const botao = (rot, bx, by, bw, c, f, liga = true) => {
      const pulso = liga && (c === 14 || c === 11) ? Math.max(0, Math.sin(t() * 3.2)) * 0.45 : 0;
      D.bloco(g, bx, by - pulso, bw, 17, liga ? c : 5);
      if (liga) { g.save(); g.globalAlpha = 0.2 + pulso * 0.25; g.fillStyle = '#ffffff'; g.fillRect(bx + 2, by + 1 - pulso, Math.max(0, bw - 4), 1); g.restore(); }
      T(rot, Math.round(bx + (bw - larg(rot)) / 2), by + 4 - pulso, liga ? 1 : 6);
      zonas.push({ tipo: 'f', f: liga ? f : () => {}, x: bx, y: by - 1, w: bw, h: 19 });
    };
    // prateleiras
    const na = P.abas.length, vao = 3, wa = Math.floor((w - 10 - vao * (na - 1)) / na), ya = y0 + 15;
    P.abas.forEach((a, i) => { const bx = x0 + 5 + i * (wa + vao), sel = a.id === P.aba; if (sel) D.bloco(g, bx, ya, wa, 16, a.cor); else { D.ret(g, bx, ya + 1, wa, 14, 0); D.ret(g, bx, ya + 14, wa, 1, a.cor); } T(a.nome, Math.round(bx + (wa - larg(a.nome)) / 2), ya + (sel ? 3 : 5), sel ? 1 : a.cor); zonas.push({ tipo: 'f', aba: a.id, f: () => { som.toque(); P.irPara(a.id); }, x: bx, y: ya - 1, w: wa, h: 19 }); });
    // vitrine: a cena, o risco e os dois botões
    const topo = y0 + 34, ps = Math.min(h - 62, Math.round(w * 0.36)), px = x0 + 5, py = topo + 2, cw = ps + 9; D.risco(g, x0 + 1, topo, w - 2); D.coluna(g, x0 + cw, topo, h - 35); D.risco(g, x0 + 1, py + ps + 1, cw - 1);
    P.recorte = { x: px, y: py, w: ps, h: ps }; const bw = Math.floor((ps - 5) / 2), yv = py + ps + 5;
    if (!it.pacote) g.clearRect(px, py, ps, ps);
    if (it.skin || it.pacote?.moedas) {
      const pal = { simples: ['#173f39', '#c6f3a4', '#55b985'], elaborada: ['#172b52', '#d7e2ff', '#6497ee'], completa: ['#45234e', '#ffd7ee', '#d36ca8'], mitica: ['#241746', '#ffe7a0', '#a77af2'] }[faixa] ?? ['#172b52', '#d7e2ff', '#6497ee'];
      const grad = g.createLinearGradient(px, py, px + ps, py + ps); grad.addColorStop(0, pal[0]); grad.addColorStop(0.55, pal[1]); grad.addColorStop(1, pal[0]);
      g.save(); g.fillStyle = grad; g.fillRect(px, py, ps, ps); g.strokeStyle = pal[2]; g.lineWidth = faixa === 'mitica' ? 3 : 2; g.strokeRect(px + 1, py + 1, ps - 2, ps - 2); g.restore();
      const rot = faixa ? ({ simples: 'COMUM', elaborada: 'RARO', completa: 'ESPECIAL', mitica: 'MÍTICA' })[faixa] : it.pacote?.bonus ? `+${it.pacote.bonus}% BÔNUS` : 'MOEDAS DO BREJO';
      const tw = Math.min(ps - 16, larg(rot) + 10), tg = g.createLinearGradient(px, py, px + tw, py + 12);
      if (faixa === 'mitica') { tg.addColorStop(0, '#fff0a5'); tg.addColorStop(0.5, '#b78cff'); tg.addColorStop(1, '#5d3b9e'); }
      else { tg.addColorStop(0, pal[2]); tg.addColorStop(1, pal[0]); }
      g.fillStyle = tg; g.fillRect(px + 7, py + 7, tw, 13); D.centro(g, rot, px + 7 + tw / 2, py + 10, 1);
    }
    if (it.casa) { botao('POR FORA', px, yv, bw, P.dentro ? 13 : 12, () => { som.toque(); P.dentro = false; }); botao('POR DENTRO', px + bw + 5, yv, bw, P.dentro ? 12 : 13, () => { som.toque(); P.dentro = true; }); }
    else if (it.skin) {
      const al = P.altura(), u = (t() - P.salto) / SALTO, chao = Math.round(py + ps * 0.7);
      if (al > 0) for (let k = 0; k < 9; k++) { const s = k * 2.4, r = u * ps * 0.32, [c, sx, sy, tm] = L.mostra(it.skin, k, u); D.ret(g, px + ps / 2 + Math.sin(s) * r * sx, chao + Math.cos(s) * r * 0.25 + sy * ps, tm, tm, c); }
      const c = t() - (P.coaxoT ?? -9); const conversa = P.falaT > 0 && c > P.falaT; if (c < (P.falaT > 0 ? P.falaT + 1.7 : 1.1)) { const rs = conversa ? frase1(FANTASIAS[it.skin].oi) : FANTASIAS[it.skin].ribbits[0], wb = larg(rs) + 8, bx = Math.round(px + (ps - wb) / 2); D.ret(g, bx - 1, py + 4, wb + 2, 13, 0); D.ret(g, bx, py + 5, wb, 11, 7); T(rs, bx + 4, py + 8, 1); }
      botao('OUVIR', px, yv, bw, 14, () => ouvir(it)); botao('VER O PULO', px + bw + 5, yv, bw, 12, pular);
    } else if (it.folha) T('ABERTA, COMO NO VOO', px + 1, yv + 4, 7);
    else if (!it.pacote.moedas) {   // sem anúncios e passe: a placa, com o carteiro na frente
      const cx = px + ps / 2, chao = Math.round(py + ps * 0.72), passe = it.pacote.id === 'pass_complete', nome = passe ? ['CAPÍTULOS', '3, 4, 5 E 6'] : ['SEM', 'ANÚNCIOS'], lp = Math.min(ps - 12, 92); D.quadro(g, 'campo', cx, chao); D.ret(g, cx - 3, chao - 34, 6, 34, 0); D.ret(g, cx - 2, chao - 34, 2, 34, 4); D.ret(g, cx, chao - 34, 2, 34, 2);
      D.bloco(g, Math.round(cx - lp / 2), chao - 58, lp, 28, passe ? 10 : 12); nome.forEach((s, k) => T(s, Math.round(cx - larg(s) / 2), chao - 54 + k * 9, 1)); T('PAGA UMA VEZ SÓ', px + 1, yv + 4, 7);
    } else {
      const n = it.pacote.moedas / 250, chao = Math.round(py + ps * 0.62); D.quadro(g, 'campo', px + ps / 2, chao); D.quadro(g, 'saco', px + ps / 2 - 30, chao); for (let k = 0; k < n; k++) D.quadro(g, 'moeda' + (Math.floor(t() * 9) + k * 3) % 8, px + ps / 2 - 6 + (k % 3) * 20, chao - 10 - (k / 3 | 0) * 22 - Math.round(Math.abs(Math.sin(t() * 2 + k)) * 4));
      T(`${it.pacote.moedas} MOEDAS`, px + 1, yv + 4, 10);
    }
    // lista: a página é a do item escolhido
    const lx = x0 + cw + 7, lw = x0 + w - 7 - lx, yb = y0 + h - 43, fimInfo = yb - (it.dela?.() || it.pacote || !it.custo ? 2 : 14), livre = fimInfo - (topo + 5) - 36, n = P.itens.length;
    const cabe = (extra) => Math.max(2, Math.floor((livre - extra) / 14)), por = n <= cabe(0) ? n : cabe(18), pags = Math.ceil(n / por), pag = Math.floor(P.sel / por), passo = Math.min(16, Math.floor((livre - (pags > 1 ? 18 : 0)) / por)); let y = topo + 4;
    P.itens.slice(pag * por, pag * por + por).forEach((o, k) => { const i = pag * por + k, sel = i === P.sel; D.linha(g, lx, y, lw, passo, sel);
      const ty = y + Math.max(1, Math.floor((passo - 7) / 2)), meu = o.dela?.(), s = o.pacote && !meu ? V.preco(o.pacote.centavos) : o.uso?.() ? o.rot[2] : meu ? 'É SUA' : o.custo ? String(o.custo) : 'SEGREDO', c = sel ? 2 : o.pacote ? 12 : meu ? 11 : 10; T(o.nome, lx + 4, ty, sel ? 1 : 7); T(s, lx + lw - larg(s) - 4, ty, c); if (!meu && o.custo) D.moeda(g, lx + lw - larg(s) - 14, ty - 1, sel ? 9 : 10);
      zonas.push({ tipo: 'item', i, x: lx, y, w: lw, h: passo }); y += passo; });
    if (pags > 1) { y = topo + 4 + por * passo + 1; const vai = (d) => () => { som.toque(); P.escolher(); P.sel = ((pag + d + pags) % pags) * por; }, m = Math.floor((lw - 40) / 2), seta = (bx, d) => { D.bloco(g, bx, y, m, 14, 13); const cx = Math.round(bx + m / 2), cy = y + 6; for (let k = 0; k < 4; k++) D.ret(g, cx + d * (2 - k), cy - k, 1, k * 2 + 1, 1); zonas.push({ tipo: 'f', pagina: d, f: vai(d), x: bx, y: y - 1, w: m, h: 17 }); }; seta(lx, -1); seta(lx + lw - m, 1); D.centro(g, `${pag + 1}/${pags}`, lx + lw / 2, y + 4, 7); y += 17; }
    y += 2; D.risco(g, x0 + cw + 1, y, w - cw - 2); y += 4;
    const linha = (r, s, c) => { if (y + 7 > fimInfo) return; const cor = it.skin && RECEITAS[it.skin]?.tema ? 10 : c; T(r, lx + 2, y, cor); D.quebrar(s, lw - larg(r) - 8).slice(0, Math.min(2, 1 + Math.floor((fimInfo - y - 9) / 8))).forEach((l, i) => { if (i) y += 8; T(l, lx + 6 + larg(r), y, 7); }); y += 9; };
    if (it.pacote) {
      const q = it.pacote, meu = it.dela?.();
      if (q.moedas) { linha('BÔNUS', q.bonus ? `+${q.bonus}% SOBRE O PUNHADO` : 'PACOTE DE ENTRADA', 10); linha('PAGA', 'SKINS, CASAS E MÓVEIS', 12); linha('NÃO PAGA', 'COMIDA, INGREDIENTE NEM ISCA: ISSO É SÓ COM MOEDA GANHA JOGANDO', 14); }
      else if (q.id === 'pass_complete') { linha('ABRE', 'OS CAPÍTULOS 3 A 6', 10); linha('E MAIS', '0% DE ANÚNCIOS', 12); }
      else { linha('MENUS', '0% DE ANÚNCIOS PARA SEMPRE', 12); linha('CUPOM', V.cupom() ? 'O SEU DE 50% ESTÁ PRONTO: ESCOLHA A PRÓXIMA COMPRA' : 'LIBERA UM ÚNICO, DE 50%, PARA A PRÓXIMA COMPRA', 14); }
      botao(meu ? 'JÁ É SEU' : `COMPRAR ${V.preco(q.centavos)}`, lx, yb, lw, meu ? 11 : 14, () => pedir(q), !meu); botao('JÁ COMPREI', lx, yb + 21, Math.min(80, lw - larg('FECHAR') - 21), 6, () => { som.toque(); V.recuperar(); });
    } else {
      const custo = it.custo, tem = saldo(est, 'enfeite'), falta = Math.max(0, custo - tem), meu = it.dela();
      if (it.casa) { const m = MORADIAS[it.casa]; linha('SOBRE', m.frase, 14); linha('MUDA', 'A CASA POR FORA E POR DENTRO', 12); linha('FICA', 'CADA MÓVEL NO SEU LUGAR', 11); }
      else if (it.folha) { const o = PLANADORES[it.folha], f = FAIXAS[o.faixa]; linha('NÍVEL', f?.nome ?? 'PRESENTE DO CAPITÃO ZUM', f?.cor ?? 7); linha('SOBRE', o.frase, 14); linha('VOO', 'IGUAL AO DAS OUTRAS', 12); }
      else { const F = FANTASIAS[it.skin]; if (P.aba === 'mitica') linha('TRAZ', FAIXAS.mitica.traz.join(', '), 10); if (EFEITOS[it.skin]) linha('EFEITO', EFEITOS[it.skin].nome, 9); linha(VOZ_SKIN[it.skin] ? 'VOZ' : 'COAXO', F.diz.coaxo, 14); linha('PULO', F.diz.pulo, 12); linha('BREJO', F.diz.gente, 11); }
      if (meu) botao(it.uso() ? it.rot[1] : it.rot[0], lx, yb, lw, 11, () => { som.presente(); it.usar(!it.uso()); }, !((it.casa || it.folha === 'taioba') && it.uso()));
      else if (!custo) { linha('PISTA', RECEITAS[it.skin]?.pista ?? '( UM CARTAZ SEM PALAVRAS, PERTO DO CORREIO )', 10); botao(RECEITAS[it.skin]?.pista ? 'PRÊMIO DE UM VIZINHO' : `GESTOS ACHADOS: ${est.teatro.gestos.length}/4`, lx, yb, lw, 6, () => {}, false); }
      else {
        const by = yb - 12, k = Math.min(1, tem / custo); D.ret(g, lx, by - 2, lw, 11, 0); D.ret(g, lx + 1, by - 1, Math.floor((lw - 2) * k), 9, falta ? 9 : 11); const s = falta ? `VOCÊ TEM ${tem}. FALTAM ${falta}` : 'DÁ PRA CONQUISTAR!'; D.centro(g, s, lx + lw / 2, by + 1, 7, { contorno: 0 });
        const direto = it.direto, meio = direto ? Math.floor((lw - 5) / 2) : lw;
        botao(falta ? (direto ? `CONQUISTAR: ${custo}` : 'JOGANDO, VOCÊ CHEGA LÁ') : P.certeza === it.id ? `GASTAR ${custo}? SIM!` : `CONQUISTAR: ${custo}`, lx, yb, meio, P.certeza === it.id ? 10 : 11, () => comprar(it), !falta);
        if (direto) botao(`COMPRAR ${V.preco(direto)}`, lx + meio + 5, yb, lw - meio - 5, 14, () => pedir({ id: `skin_${it.pedido}`, nome: it.nome, centavos: direto }));
        const pac = V?.pacotePara(it.pedido, falta), wf = larg('FECHAR') + 16; if (pac) botao(`COMPLETAR: ${pac.moedas} POR ${V.preco(pac.centavos)}`, lx, yb + 21, lw - wf - 5, 12, () => pedir(pac));
      }
    }
    const wf = larg('FECHAR') + 16; D.bloco(g, lx + lw - wf, yb + 21, wf, 17, 6); T('FECHAR', lx + lw - wf + 8, yb + 25, 1); zonas.push({ tipo: 'fechar', x: lx + lw - wf, y: yb + 20, w: wf, h: 19 });
    const aviso = ['É SÓ ENFEITE: NÃO MUDA O PULO', 'É SÓ ENFEITE'].find((s) => larg(s) < lw - wf - 6), temPacote = it.custo && !it.dela() && V?.pacotePara(it.pedido, Math.max(0, it.custo - saldo(est, 'enfeite'))); if (aviso && !it.pacote && !temPacote) T(aviso, lx + 2, yb + 27, 6);
    D.tema(antes);
  };
  return P;
}
/** pixels de mostra do pulo na vitrine: [cor, espalha para os lados, sobe/desce (fração da vitrine), tamanho] */
export const mostraPulo = (id, k, u) => {
  const p = RECEITAS[id]?.pulo; if (p) return [p[0][k % p[0].length], 0.5 + p[3] * 0.55, p[4] < 0 ? -0.26 * u * (0.5 + (k % 3) * 0.4) : p[4] < 1 ? -0.22 * (1 - u) + 0.04 * Math.sin(k + u * 7) : -0.05 * (k % 3), p[1] + 1];
  return id === 'galinha' ? [k % 3 ? 7 : 10, 1.5, -0.28 * (1 - u) + 0.05 * Math.sin(k + u * 7), 3] : id === 'fantasma' ? [[7, 6, 13][k % 3], 0.7, -0.05 - 0.14 * (k / 9), k % 2 ? 3 : 2] : id === 'astronauta' ? [[7, 6, 13][k % 3], 2, 0, 2] : [15, 0.8, 0, 1];
};
