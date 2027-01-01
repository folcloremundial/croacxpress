// Cartões em 2D (papel.js): menu, lições do treino, cartões de capítulo e caixa de fala. Nada aqui usa o 3D na hora do jogo,
// mas tudo tem a cara dele: os sapos e os lugares são fotos do próprio modelo (quadros.png), no azul-noite do picoCAD, com
// a letra 3×5 em maiúsculas, quadros retos e botões em bloco.
import { criarLogo } from './logo.js';
const P = window.__papel, { PAL, medir } = P;
const sai = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3), pula = (x) => { x = Math.max(0, Math.min(1, x)); return 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
const TAU = Math.PI * 2, R = Math.round;

export function criarCartoes(tela, { simbolo, icone, circulo }) {
  const g = tela.ui, C = {};
  const ret = (x, y, w, h, c) => P.ret(g, x, y, w, h, c), px = (x, y, c) => ret(x, y, 1, 1, c), T = (s, x, y, c, o) => P.texto(g, s, x, y, c, o), M0 = { e: 0, d: 0, c: 0, b: 0 };
  const recorte = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(R(x), R(y), R(w), R(h)); g.clip(); f(); g.restore(); };
  const DEDO = ['.kk....', 'k77k...', 'k77k...', 'k77kkk.', 'k77777k', 'k77777k', 'kfffffk', '.kffffk'];
  /** mão apontando: (x, y) = ponta do dedo */
  function mao(x, y) { x = R(x) - 1; y = R(y); DEDO.forEach((l, j) => { for (let i = 0; i < 7; i++) if (l[i] !== '.') px(x + i, y + j, l[i] === 'k' ? 0 : l[i] === 'f' ? 15 : 7); }); }
  C.mao = mao;

  // ── menu ──
  let itens = [];
  C.itens = () => itens;
  function botao(x, y, w, h, rot, cor, { e = 1, ic = null, esq = false } = {}) {
    P.bloco(g, x, y, w, h, cor); const f = Math.max(3, R(h * 0.22)), wi = ic ? (ic === 'carta' && e > 1 ? 19 : 13) : 0, tw = medir(rot, { e }), tx = R(esq ? x + 7 : x + (w - tw + wi) / 2), ty = R(y + (h - f - 5 * e) / 2), letra = [1, 2, 3, 5, 0, 4, 8].includes(cor) ? 7 : 1;
    if (ic === 'carta' && e > 1) P.carta(g, tx - 20, ty, 13, 9); else if (ic) simbolo(ic, tx - 12, ty - 1, letra); T(rot, tx, ty, letra, { e });
  }
  // o logo do trailer: as letras caem uma a uma, o X carimba por último e abre o carimbo; depois ondulam, o "o" pisca e um brilho passa
  function logo(cx, y, larg, t) {
    const L = criarLogo(larg), yb = y + L.topo, cai = (t0, i) => { const u = (t - t0) / 0.5; return u >= 1 ? R(Math.sin(t * 2.1 - i * 0.55) * 1.4) : R(-(1 - pula(u)) * (yb + 40)); }, p = t % 4.3;
    const o = L.desenhar(g, cx, yb, { sobe: (i) => (i === 5 ? cai(1.35, i) : cai(0.6 + i * 0.055, i)), f: t - 1.75, pisca: t > 2.4 && p < 0.2 ? Math.sin((p / 0.2) * Math.PI) : 0, luz: ((t % 5) - 2.6) * larg * 1.4 });
    if (t > 1.6) { const x = o.ox - 5, z = o.oy - R(15 * L.E) - 5; ret(x - 1, z - 1, 13, 9, 0); for (const i of [0, 4, 8]) ret(x + i, z, 3, 5, 10); ret(x, z + 4, 11, 3, 9); ret(x + 4, z + 4, 3, 2, 8); }   // a coroa escondida no "o": ele é o rei e ninguém sabe
    return yb + R(12 * L.E);
  }
  const ICO = { opcoes: 'ajuste', creditos: 'coracao', novo: 'carta', pantano: 'lua', jogar: 'jogar', continuar: 'carta', como: 'ajuda', melhorias: 'subir', segredos: 'chave', segredosSerra: 'chave', placarSerra: 'trofeu', rotaMoinho: 'lugar', copaAlta: 'lugar', acimaNeblina: 'lugar', trofeus: 'trofeu', sacos: 'carta', brincadeiras: 'estrela', treino: 'seta', pularTreino: 'avanca', mudo: 'som', inicio: 'casa', voltar: 'volta', apagar: 'fechar', pantanoDeNovo: 'seta', lugares: 'lugar', subirSerra: 'serra', passe: 'estrela', serraVale: 'casa', pontos: 'avanca', 'tela:graficos': 'quadro', 'tela:som': 'som', 'tela:jogabilidade': 'controle', 'tela:camera': 'camera', nuvem: 'carta', idioma: 'globo', responsaveis: 'escudo', 'ler:privacidade': 'escudo', 'ler:termos': 'papel', loja: 'loja' };
  // teclado: o que está escolhido fica com uma moldura branca. Só aparece para quem usou uma tecla; no toque o menu é o de sempre
  C.foco = null;
  const escolhido = (m) => { const F = C.foco; return F && F.nome === m?.nome ? itens.findIndex((r) => r.i === F.i && r.parte === F.parte) : -1; };
  C.menu = (est) => {
    menu(est); const m = est.menu; if (C.foco && m && C.foco.nome !== m.nome && m.nome !== 'trava' && itens.length) C.andar(m, 0, 0);   // tela nova aberta pelo teclado: a moldura vai junto
    const r = itens[escolhido(m)]; if (!r) return; const x = R(r.x) - 2, y = R(r.y) - 2, w = R(r.w) + 4, h = R(r.h) + 4;
    for (const [d, c] of [[1, 0], [0, 7]]) { ret(x - d, y - d, w + d * 2, 1, c); ret(x - d, y + h - 1 + d, w + d * 2, 1, c); ret(x - d, y - d, 1, h + d * 2, c); ret(x + w - 1 + d, y - d, 1, h + d * 2, c); }
  };
  /** anda a moldura para o botão mais perto naquela direção (dx, dy: -1, 0 ou 1). A primeira tecla só mostra onde ela está */
  C.andar = (m, dx, dy) => {
    if (!itens.length) return; const de = itens[escolhido(m)], poe = (r) => { C.foco = { nome: m.nome, i: r.i, parte: r.parte }; };
    if (!de) { poe(itens.find((r) => r.i === m.sel) ?? itens[0]); return; }
    const c = (r) => [r.x + r.w / 2, r.y + r.h / 2], [x0, y0] = c(de); let melhor = null, nota = Infinity;
    for (const r of itens) { if (r === de) continue; const [x, y] = c(r), f = (x - x0) * dx + (y - y0) * dy, l = Math.abs(dx ? y - y0 : x - x0); if (f < 4 || (dx && l > f)) continue; const n = f + l * (dx ? 3 : 0.4); if (n < nota) { nota = n; melhor = r; } }
    if (melhor) poe(melhor);
  };
  C.escolhido = (m) => { const r = itens[escolhido(m)]; return r ? { i: r.i, parte: r.parte, lado: 0, comLados: r.vx !== undefined } : null; };
  const menu = (est) => {
    const W = tela.larg, H = tela.alt, m = est.menu ?? { titulo: '', itens: [] }, t = est.tMenu ?? 0, idade = (est.agora ?? 0) - (m.t0 ?? 0), M = tela.margem ?? M0;
    itens = [];
    if (est.inicio && !m.titulo) {
      const pes = m.itens.map((q, i) => ({ q, i })).filter((q) => q.q.pe), idioma = m.itens.findIndex((q) => q.canto); const x0 = R(W * 0.44), cw = W - x0 - M.d - 6, cx = R(x0 + cw / 2), wl = Math.min(cw - 4, R(H * 1.35), 420);
      let y = logo(cx, R(H * 0.07) + 4, wl, t);
      const ix = m.itens.findIndex((q) => q.acao === 'continuar' || (q.acao === 'novo' && q.rot === 'COMEÇAR')), lw = Math.min(R(cw * 0.86), 190), xl = R(cx - lw / 2), outros = m.itens.map((q, i) => ({ q, i })).filter((q) => q.i !== ix && !q.q.pe && !q.q.canto);
      const teste = outros.filter((q) => q.q.acao.startsWith('pantano')), passe = outros.find((q) => q.q.acao === 'passe'), amigo = outros.find((q) => q.q.acao === 'amigo'), resto = outros.filter((q) => q !== passe && q !== amigo && !q.q.acao.startsWith('pantano')), alt = 30 + (teste.length ? 44 : 0) + (passe || amigo ? 22 : 0) + 20;
      y = Math.max(y + 5, Math.min(R(H * 0.52), H - alt - 16 - M.b)); let k = 0;
      const poe = (i, x, yy, w, h, cor, o) => { const u = sai((idade - 0.03 - k++ * 0.05) / 0.25); if (u <= 0) return; botao(R(x + (1 - u) * (W - x)), yy, w, h, m.itens[i].rot, cor, o); itens.push({ x, y: yy, w, h, i }); };
      if (ix >= 0) { const v = R(Math.max(0, Math.sin(t * 2.6)) * 1.4); poe(ix, xl, y - v, lw, 25, 11, { e: 2, ic: 'carta' }); const p = ((t * 0.32) % 1) * 2.4 - 0.4; if (idade > 0.4 && p < 1.1) recorte(xl + 1, y - v + 1, lw - 2, 18, () => { for (let j = 0; j < 18; j++) { const bx = R(xl + p * lw - j * 0.6); ret(bx, y - v + 1 + j, 3, 1, 7); ret(bx + 5, y - v + 1 + j, 1, 1, 7); } }); } y += 30;
      if (passe && amigo) { const a = Math.min(cw - 4, Math.max(lw, 206)), xa = R(cx - a / 2), m = Math.floor((a - 5) / 2); poe(passe.i, xa, y, m, 17, 10); poe(amigo.i, xa + m + 5, y, a - m - 5, 17, 12); y += 22; }
      else if (passe || amigo) { poe((passe ?? amigo).i, xl, y, lw, 17, passe ? 10 : 12, { ic: passe ? 'estrela' : 'amigo' }); y += 22; }
      // área de teste: a missão inteira em cima; embaixo, o atalho e o passeio
      teste.forEach((q, j) => { const c = teste.length - 1, meio = Math.floor((lw - (c - 1) * 5) / c); if (!j) poe(q.i, xl, y, lw, 17, 14, { ic: 'lua' }); else poe(q.i, xl + (j - 1) * (meio + 5), y, meio, 17, 14); if (!j || j === teste.length - 1) y += 22; });
      const n = resto.length, wi = Math.floor((lw - (n - 1) * 5) / n); resto.forEach((q, j) => poe(q.i, xl + j * (wi + 5), y, wi, 17, 6));
      // Termos e Privacidade, sempre à vista no pé da tela
      let xp = W - M.d - 6; for (const { q, i } of [...pes].reverse()) { const lp = medir(q.rot); xp -= lp; T(q.rot, xp, H - 10 - M.b, 6, { contorno: 1 }); ret(xp, H - 4 - M.b, lp, 1, 13); itens.push({ x: xp - 1, y: H - 14 - M.b, w: lp + 2, h: 14, i }); xp -= 10; }
      if (idioma >= 0) { const r = m.itens[idioma].rot, wi2 = medir(r) + 27; poe(idioma, 6 + M.e, 6 + M.c, wi2, 16, 12, { ic: 'globo' }); }   // no alto, à esquerda: longe do título e dos botões
      return rodape(est, W, H, M);
    }
    // telas de dentro (pausa, opções, listas): um quadro só, azul-noite, com a etiqueta laranja do nome
    P.pontilhado(g, 0, 0, W, H, 1, 0);
    if (m.desenha) return m.desenha({ g, P, T, ret, botao, itens, W, H, M, sobe: R((1 - sai(idade / 0.18)) * 16) });   // telas próprias: leitura (legal.js) e trava (trava.js)
    const tit = { pausa: 'PAUSA', como: 'COMO JOGAR', lugares: 'LUGARES', segredos: 'SEGREDOS DO BREJO', melhorias: 'MELHORIAS', opcoes: 'OPÇÕES', creditos: 'CRÉDITOS' }[m.nome] ?? m.titulo ?? '', sub = m.nome === 'pausa' && m.titulo.length > 18 ? m.titulo : m.nome === 'segredos' || m.nome === 'lugares' ? m.titulo.match(/\d+\/\d+/)?.[0] : m.nome === 'melhorias' ? m.titulo.split(' - ')[1] ?? '' : '';
    const pw = Math.min(W - 20 - M.e - M.d, 320), n = m.itens.length, Hu = H - (est.faixaAnuncio ?? 0), comVal = m.itens.some((q) => q.val || q.partes), cols = !comVal && n > 4 ? 2 : 1, nl = Math.ceil(n / cols);
    let lin = m.linhas ?? []; const duas = lin.length > 7 && lin.every((l) => medir(l) < pw / 2 - 12), cheio = lin.join(' ').trim().length > 0; if (!duas) lin = lin.flatMap((l) => (l ? P.quebrar(l, pw - 20) : ['']));
    const nLin = duas ? Math.ceil(lin.length / 2) : lin.length, hSub = sub ? 10 : 0, pl = 9;
    const h0 = 19 + hSub, passo = Math.min(21, Math.floor((Hu - 22 - h0 - 6 - nLin * pl) / nl)), hb = Math.min(17, passo - 3), ph = h0 + nLin * pl + (cheio ? 4 : 0) + nl * passo + 6;
    const u = sai(idade / 0.18), x = R((W - pw) / 2), y = Math.max(10, R((Hu - ph) / 2) + 3) + R((1 - u) * 16);
    P.cartao(g, x, y, pw, ph, tit);
    let yy = y + 16; if (sub) { P.centro(g, sub, W / 2, yy, 10); yy += hSub; }
    lin.forEach((l, i) => { const c = duas ? i % 2 : 0, r = duas ? i >> 1 : i; P.centro(g, l, duas ? x + pw * (c ? 0.75 : 0.25) : W / 2, yy + 1 + r * pl, l.startsWith('?') ? 13 : 7); });
    yy += nLin * pl + (cheio ? 4 : 0); const wb = R(cols === 2 ? (pw - 26) / 2 : Math.min(pw - 20, comVal ? 260 : 180));
    m.itens.forEach((it, i) => {
      if (it.partes) {   // fileira de escolhas: um toque direto em cada uma
        const x0 = x + 8, wl = 46, w1 = Math.floor((pw - 16 - wl) / it.partes.length), by = yy + i * passo; T(it.rot, x0 + 1, by + R((hb - 5) / 2), 7, { contorno: 1 });
        it.partes.forEach((s, k) => { const on = k === it.marcada, bx = x0 + wl + k * w1; botao(bx, by, w1 - 3, hb, s, on ? 10 : 6); itens.push({ x: bx, y: by, w: w1 - 3, h: hb, i, parte: k }); }); return;
      }
      const so = cols === 2 && n % 2 && i === n - 1, bx = R(cols === 2 && !so ? x + 10 + (i % 2) * (wb + 6) : W / 2 - wb / 2), by = yy + Math.floor(i / cols) * passo;
      botao(bx, by, wb, hb, it.rot, it.cor ?? (['jogar', 'apagar'].includes(it.acao) ? 11 : it.acao === 'voltar' ? 9 : 6), { esq: !!it.val, ic: it.val ? null : it.ic ?? ICO[it.acao ?? it.ir] });
      const q = { x: bx, y: by, w: wb, h: hb, i };
      if (it.val) {
        const f = Math.max(3, R(hb * 0.22)), vw = 76, vx = bx + wb - vw - 6, ty = by + R((hb - f - 5) / 2), v = it.val;
        if (it.op) {
          const nv = /^(\d+)\/(\d+)$/.exec(v); for (const [s, ax] of [[-1, vx], [1, vx + vw - 10]]) { ret(ax, by + 1, 10, hb - f - 2, 1); for (let k = 0; k < 3; k++) ret(ax + (s < 0 ? 3 + k : 6 - k), ty + 2 - k, 1, 1 + k * 2, 10); }
          if (nv) { const b = +nv[2], cw = Math.floor((vw - 26) / b), w0 = cw * b; for (let k = 0; k < b; k++) ret(vx + R((vw - w0) / 2) + k * cw, ty, cw - 1, 5, k < +nv[1] ? 1 : 13); } else P.centro(g, v, vx + vw / 2, ty, 1);
          q.vx = vx - 6; q.vm = vx + vw / 2;
        } else T(v, bx + wb - 7 - medir(v), ty, v === 'MÁXIMO' ? 3 : 2);
      }
      itens.push(q);
    });
    if (est.inicio) rodape(est, W, H, M, true);
  };
  function rodape(est, W, H, M, so) {
    if (so) return; const y = H - 10 - M.b;
    if (est.musNome && est.musT < 6) { icone('nota', 6 + M.e, y - 1, 9); T(est.musNome, 16 + M.e, y, 7, { contorno: 1 }); } else T('FEITO COM AMOR POR CAIO', 6 + M.e, y, 15, { contorno: 1 });
  }
  /** toque no menu → { i, lado } (lado -1 na seta esquerda, +1 na direita, 0 no resto) */
  C.noMenu = (p) => { for (const r of itens) if (p.x >= r.x - 3 && p.x <= r.x + r.w + 3 && p.y >= r.y - 2 && p.y <= r.y + r.h + 2) return { i: r.i, parte: r.parte, lado: r.vx === undefined || p.x < r.vx ? 0 : p.x < r.vm ? -1 : 1 }; return null; };

  // ── lições do treino: em cima, o sapo de verdade fazendo o movimento no bloquinho dele; embaixo, o que o dedo faz ──
  const LEGENDA = { andar: 'ARRASTE O DEDO NO LADO ESQUERDO', camera: 'ARRASTE O DEDO NO LADO DIREITO', forca: 'PERTO DO MEIO ANDA, LONGE DO MEIO PULA', segurar: 'SEGURE, ENCHA A BARRINHA E SOLTE', parede: 'GRUDOU? TOQUE DE NOVO PARA O OUTRO MURO', cambalhota: 'CAINDO? TOQUE EM ROLAR', cogumelo: 'PULE EM CIMA DELE', nadar: 'NA ÁGUA É IGUAL: SÓ ARRASTAR', carta: 'CHEGUE PERTINHO DA CAIXA', nivel: 'QUEM TREINA SOBE DE NÍVEL', diploma: 'CARTEIRO OFICIAL DO BREJO!' };
  const FEITO = { pulo: 'TOQUE NA SETA: PULO ALTO', lingua: 'TOQUE NA LÍNGUA: NHAC!', canto: 'TOQUE NA NOTA: RIBBIT!', chapeu: 'TOQUE NA COROA: TROCA O CHAPÉU', som: 'TOQUE NAS BARRINHAS: PAUSA' };
  const CENA = { cogumelo: 'cogumelo', parede: 'muros', cambalhota: 'alto', nadar: 'lago', carta: 'correio' }, LW = 118, LH = 58, CHAO = 45;
  const f1 = (v) => ((v % 1) + 1) % 1, anda = (t) => 'anda' + (Math.floor(t * 9) % 6), voo = (u) => 'pula' + (u < 0.35 ? 0 : u < 0.65 ? 1 : 2);
  const trilha = (x0, y0, x1, y1, alto) => { for (let u = 0.06; u < 1; u += 0.11) px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * alto - 8, 7); };
  /** a cena da lição; (0, 0) é o canto da janela, CHAO é a linha dos pés */
  function cena(L, t) {
    const tipo = L.gesto, b = L.botao, meio = LW / 2, S = (n, x, y, o) => P.quadro(g, n, x, y, o), carga = tipo === 'segurar';
    if (tipo !== 'camera') P.quadro(g, tipo === 'botao' && b === 'pulo' ? 'caixote' : tipo === 'botao' && b === 'canto' ? 'pote' : CENA[tipo] ?? 'campo', meio, CHAO);
    if (tipo === 'andar') { const u = f1(t * 0.22), v = u < 0.5; S(anda(t), 22 + (v ? u * 2 : 2 - u * 2) * 74, CHAO, { esp: !v }); }
    else if (tipo === 'forca') { const v = f1(t * 0.33); if (v < 0.5) S(anda(t), 22 + v * 44, CHAO); else { const u = f1((v - 0.5) * 4), k = v < 0.75 ? 0 : 1, a = 24 + k * 36; trilha(a, CHAO, a + 36, CHAO, 9); S(voo(u), a + u * 36, CHAO - Math.sin(u * Math.PI) * 9); } }
    else if (tipo === 'camera') { S('giro' + (((R(Math.sin(t * 1.2) * 6) % 24) + 24) % 24), meio, 36); }
    else if (tipo === 'nadar') { const u = f1(t * 0.16), v = u < 0.5, x = 24 + (v ? u * 2 : 2 - u * 2) * 70; S('nada' + (Math.floor(t * 6) % 6), x, CHAO + 2, { esp: !v }); for (let k = 0; k < 3; k++) ret(x - (v ? 1 : -1) * (14 + k * 7) - 2, CHAO + 4 + (k & 1), 5 - k, 1, 7); }
    else if (carga) { const v = f1(t * 0.36), c = Math.min(1, v / 0.55), u = (v - 0.6) / 0.4; if (u < 0) { S(v > 0.12 ? 'agacha0' : 'lado0', 24 + (c >= 1 ? R(Math.sin(t * 40)) : 0), CHAO); ret(9, 8, 30, 5, 0); ret(10, 9, R(28 * c), 3, c >= 1 ? (Math.floor(t * 12) % 2 ? 7 : 10) : 12); } else { trilha(24, CHAO, 98, CHAO, 24); S(voo(u), 24 + 74 * u, CHAO - Math.sin(u * Math.PI) * 22); } }
    else if (tipo === 'parede') { const pt = [[58, CHAO], [44, 34], [82, 24], [44, 14], [82, 4]], v = f1(t * 0.3) * 4, i = Math.min(3, Math.floor(v)), u = Math.min(1, (v - i) * 1.7), a = pt[i], c = pt[i + 1], dir = c[0] > a[0]; if (u < 1) S('pula1', a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - Math.sin(u * Math.PI) * 5, { esp: !dir }); else S('gruda0', c[0], c[1] - 4, { esp: !dir }); }
    else if (tipo === 'cambalhota') { const v = f1(t * 0.36), topo = CHAO - 24; if (v < 0.25) S(anda(t), 14 + v * 60, topo); else if (v < 0.62) { const u = (v - 0.25) / 0.37; S('bola' + (Math.floor(u * 11) % 6), 32 + u * 34, topo - 10 + u * u * 26); } else { const u = (v - 0.62) / 0.38; S(u < 0.3 ? 'bola' + (Math.floor(u * 20) % 6) : 'lado0', 66 + Math.min(u, 0.3) * 70, u < 0.3 ? CHAO - 9 : CHAO); } }
    else if (tipo === 'cogumelo') { const u = f1(t * 1.05); S(voo(u), meio, CHAO - 19 - Math.sin(u * Math.PI) * 9 + (u < 0.1 || u > 0.92 ? 2 : 0)); }
    else if (tipo === 'carta') { const u = f1(t * 0.42), x = 20 + Math.min(1, u / 0.45) * 40; S(u < 0.45 ? anda(t) : 'lado0', x, CHAO); if (u > 0.5 && u < 0.78) { const v = (u - 0.5) / 0.28; P.carta(g, 66 + v * 28, 26 - Math.sin(v * Math.PI) * 12, 11, 8); } if (u >= 0.78) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 8 + (u - 0.78) * 60; px(100 + Math.cos(a) * r, 23 + Math.sin(a) * r, i % 2 ? 10 : 7); } }
    else if (tipo === 'nivel') { const u = f1(t * 0.9), n = Math.floor(t * 0.9) % 5 + 1; S(voo(u), 28, CHAO - Math.sin(u * Math.PI) * (4 + n * 3)); for (const [k, nome, q, c] of [[0, 'PULO', 5, 12], [1, 'COAXO', 6, 14]]) { T(nome, 52, 10 + k * 11, 7, { contorno: 1 }); for (let i = 0; i < q; i++) ret(76 + i * 6, 10 + k * 11, 5, 5, i < Math.min(q, n + k) ? c : 5); } }
    else if (tipo === 'diploma') { S('quepe0', 26, CHAO - Math.abs(Math.sin(t * 4)) * 5); P.bloco(g, 54, 10, 54, 30, 7); T('DIPLOMA', 60, 15, 2); ret(60, 23, 26, 1, 13); ret(60, 26, 20, 1, 13); ret(94, 21, 7, 7, 8); ret(96, 23, 3, 3, 10); for (let i = 0; i < 16; i++) px((i * 37 + t * 6) % LW, (i * 17 + t * (12 + i % 5 * 3)) % LH, [8, 10, 12, 14, 11][i % 5]); }
    else if (b === 'pulo') { const v = f1(t * 0.55), u = Math.min(1, v / 0.6), ty = CHAO - 21; trilha(26, CHAO, 95, ty, 12); S(u < 1 ? voo(u) : 'lado0', 26 + 69 * u, CHAO + (ty - CHAO) * u - Math.sin(u * Math.PI) * 12); }
    else if (b === 'lingua') { const v = f1(t * 0.6), l = v < 0.16 ? v / 0.16 : v < 0.3 ? 1 - (v - 0.16) / 0.14 : 0, mx = 92 + Math.sin(t * 7) * 2 * (v > 0.5 ? 1 : 0), my = CHAO - 13; S(v < 0.34 ? 'boca0' : 'lado0', 34, CHAO); if (v > 0.5 || v < 0.16) { ret(mx, my - 1, 4, 3, 6); ret(mx, my, 3, 1, 13); px(mx - 1, my - 2, 7); px(mx + 4, my - 2, 7); } if (l > 0) { const x1 = 47, w = (92 - x1) * l; ret(x1, my, R(w), 2, 14); ret(x1 + w - 1, my - 1, 4, 4, 8); } if (v > 0.32 && v < 0.6) T('NHAC!', 62, 20, 10, { contorno: 1 }); }
    else if (b === 'canto') { const v = f1(t * 0.55), on = v < 0.35; S(on ? 'coaxa' + (v < 0.07 || (v > 0.15 && v < 0.2) ? 0 : 1) : 'lado0', 32, CHAO); if (v < 0.6) for (let k = 0; k < 3; k++) { const r = 6 + v * 70 - k * 7; if (r > 3) for (let a = -0.6; a <= 0.6; a += 1.5 / r) px(46 + Math.cos(a) * r, CHAO - 14 + Math.sin(a) * r, k ? 14 : 7); } if (v > 0.4) for (const [i, j] of [[-6, 12], [1, 6], [6, 14], [-2, 18]]) ret(100 + i, 8 + j + Math.sin(t * 5 + i) * 2, 2, 2, 10); }
    else if (b === 'chapeu') { const k = Math.floor(t * 0.8) % 3; S(['quepe0', 'flor0', 'coroa0'][k], meio, CHAO); T(['QUEPE', 'FLOR', 'COROA'][k], 88, 8, 10, { contorno: 1 }); }
    else { S('lado0', 26, CHAO); P.painel(g, 58, 13, 44, 26); for (let k = 0; k < 3; k++) P.bloco(g, 63, 16 + k * 7, 34, 5, k ? 6 : 11); }
  }
  P.cena = cena;   // o Mural usa as mesmas cenas do treino
  /** o dedo: o analógico, o botão ou o arrasto, num quadradinho */
  function dedo(L, x, y, t) {
    const tipo = L.gesto, cx = x + 11, cy = y + 9;
    if (C.noPC?.()) {   // teclado: as teclas no lugar do dedo, acendendo na vez de cada uma
      const cap = (kx, ky, w, s, on) => { ret(kx, ky, w, 9, 0); ret(kx + 1, ky + 1, w - 2, 7, on ? 9 : 6); ret(kx + 1, ky + (on ? 2 : 1), w - 2, 6, on ? 10 : 7); if (s) T(s, kx + ((w - medir(s) + 1) >> 1), ky + (on ? 2 : 1) + 1, 1); };
      if (['andar', 'forca', 'nadar', 'cogumelo', 'carta'].includes(tipo)) { const v = Math.floor(t * 1.4) % 4; cap(x + 8, y, 9, 'W', v === 0); cap(x, y + 9, 9, 'A', v === 1); cap(x + 8, y + 9, 9, 'S', v === 2); cap(x + 16, y + 9, 9, 'D', v === 3); return; }
      if (tipo === 'camera') { const k = R(Math.sin(t * 1.2) * 3); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ret(cx + 1 + s * (12 - i), y + 9 - i, 1, 1 + i * 2, 10); ret(cx + k - 4, y + 1, 11, 16, 0); ret(cx + k - 3, y + 2, 9, 14, 7); ret(cx + k - 3, y + 2, 4, 5, 10); ret(cx + k + 1, y + 2, 1, 5, 13); ret(cx + k - 3, y + 7, 9, 1, 13); return; }
      const cicl = f1(t * (tipo === 'segurar' ? 0.36 : 0.55)), on = tipo === 'segurar' ? cicl < 0.6 : cicl < 0.22, b = tipo === 'botao' ? L.botao : ['segurar', 'parede', 'cambalhota'].includes(tipo) ? 'pulo' : null;
      if (b === 'pulo') { const d = on ? 1 : 0; cap(x, y + 5, 25, '', on); ret(x + 7, y + 10 + d, 11, 1, 1); ret(x + 7, y + 8 + d, 1, 2, 1); ret(x + 17, y + 8 + d, 1, 2, 1); return; }
      if (b === 'lingua' || b === 'canto') return cap(x + 7, y + 5, 11, b === 'lingua' ? 'F' : 'C', on); if (b === 'som') return cap(x + 4, y + 5, 17, 'ESC', on);
    }
    if (['andar', 'forca', 'nadar', 'cogumelo', 'carta'].includes(tipo)) { const a = tipo === 'forca' ? -0.3 : t * 1.7, r = tipo === 'forca' ? (f1(t * 0.33) < 0.5 ? 2.5 : 7) : 6; circulo(cx, cy, 8, 13); if (tipo === 'forca') circulo(cx, cy, 4, 5); const kx = R(cx + Math.cos(a) * r), ky = R(cy + Math.sin(a) * r * 0.8); ret(kx - 2, ky - 2, 5, 5, 10); mao(kx, ky); }
    else if (tipo === 'camera') { const k = Math.sin(t * 1.2); ret(x + 1, y + 5, 20, 1, 13); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ret(cx + s * (10 - i), y + 5 - i, 1, 1 + i * 2, 10); mao(cx + k * 7, y + 7); }
    else if (tipo === 'nivel' || tipo === 'diploma') icone(tipo === 'nivel' ? 'estrela' : 'coroa', cx - 3, cy - 3, 10);
    else { const b = tipo === 'botao' ? L.botao : 'pulo', v = f1(t * (tipo === 'segurar' ? 0.36 : 0.55)), on = tipo === 'segurar' ? v < 0.6 : v < 0.22; circulo(cx - 2, cy - 1, 7, on ? 10 : 0, true); circulo(cx - 2, cy - 1, 7, on ? 0 : 7); if (tipo === 'cambalhota') T('ROL', cx - 7, cy - 3, on ? 1 : 7); else icone({ pulo: 'pulo', lingua: 'mosca', canto: 'nota', chapeu: 'coroa', som: 'pausa' }[b], cx - 5, cy - 4, on ? 1 : 7); mao(cx + 1, cy + (on ? 1 : 4)); }
  }
  const lic = { some: 0, L: null, t0: 0, velha: null, sai: 0 };
  /** cartão da lição, embaixo dos contadores. alto = onde ele pode começar */
  C.largLicao = LW + 8;
  C.licao = (est, alto) => {
    const L = est.licao, t = est.t; if ((L?.n ?? 0) !== (lic.L?.n ?? 0)) { if (lic.L && L && L.n > lic.L.n || lic.L && !L) { lic.velha = lic.L; lic.sai = t; } lic.t0 = t + (lic.velha ? 0.95 : 0.1); } lic.L = L ? { ...L } : null;
    const w = LW + 6, h = 98, x = 5 + (tela.margem?.e ?? 0), y = alto + 1, esconde = est.fala != null || est.anel && est.anel.cx - est.anel.r < x + w && est.anel.cy - est.anel.r < y + h;
    const um = (q, dx, feito) => {
      const X = R(x + dx); P.cartao(g, X, y, w, h, q.titulo, { cor: feito === false ? 9 : 11, canto: `${q.n}/${q.total}` });
      recorte(X + 3, y + 13, LW, LH, () => { g.translate(X + 3, y + 13); cena(q, t); });
      P.risco(g, X + 1, y + 72, w - 2); dedo(q, X + 3, y + 75, t); const ls = P.quebrar((q.gesto === 'botao' ? FEITO[q.botao] : LEGENDA[q.gesto]) ?? '', w - (C.noPC?.() ? 37 : 34)); ls.forEach((l, i) => T(l, X + (C.noPC?.() ? 32 : 29), y + 85 - ls.length * 4 + i * 8, 7));
      if (feito !== false) { const k = Math.min(1, feito / 0.12), s = 'FEITO!', tw = medir(s, { e: 2 }) + 12, by = y + 32 + R((1 - k) * -6); P.bloco(g, X + R((w - tw) / 2), by, tw, 21, 11); P.centro(g, s, X + w / 2, by + 3, 1, { e: 2 }); }
    };
    if (lic.velha) { const u = t - lic.sai; if (u > 0.95) lic.velha = null; else { um(lic.velha, u > 0.65 ? -Math.pow((u - 0.65) / 0.3, 2) * (w + 20) : 0, u + 0.001); return; } }
    if (!L || !L.gesto || t < lic.t0) return;
    const e = sai((t - lic.t0) / 0.3); lic.some = Math.max(0, Math.min(1, (lic.some ?? 0) + (esconde ? 0.12 : -0.1)));   // o dedo passou por cima: ele escorrega para o lado
    if (lic.some < 1) um(L, (e - 1) * (w + 20) - sai(lic.some) * (w + 14), false);
  };

  // ── cartão de capítulo: a tela fecha em xadrez, o lugar aparece no bloquinho dele, girando devagar, e abre em xadrez ──
  const ORDEM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; let padrao = [];
  /** cobre a tela de azul-noite em blocos de 4 pixels; k = 0 (nada) a 16 (tudo) */
  function xadrez(W, H, k) {
    if (k >= 16) return ret(0, 0, W, H, 1); if (k <= 0) return; g.fillStyle = ponto(k); g.fillRect(0, 0, W, H);
  }
  function ponto(k) {
    if (k >= 16) return PAL[1];
    if (!padrao[k]) { const c = document.createElement('canvas'); c.width = c.height = 16; const q = c.getContext('2d'); q.fillStyle = PAL[1]; ORDEM.forEach((o, i) => { if (o < k) q.fillRect((i & 3) * 4, (i >> 2) * 4, 4, 4); }); padrao[k] = g.createPattern(c, 'repeat'); }
    return padrao[k];
  }
  C.xadrez = xadrez; C.ponto = ponto;
  C.capitulo = (c) => {
    const W = tela.larg, H = tela.alt, f = c.f, t = c.t; if (f < 0.16 || f > 0.84) return; ret(0, 0, W, H, 1);   // fechar e abrir é do círculo de faixa pontilhada (ui.js)
    const some = 1 - Math.max(0, Math.min(1, (f - 0.76) / 0.07));   // no fim, o cartão se desfaz em pontilhado antes de a tela abrir
    const u = sai((f - 0.16) / 0.12), a = sai((f - 0.2) / 0.12), col = Math.min(W - 24, 360), x0 = R((W - col) / 2), cen = c.cena ?? 'vale', k = R(4 + 4 * Math.sin((t - 0.6) * 0.9));
    P.quadro(g, cen + k, x0 + 78, R(H / 2 + 26 + (1 - u) * 90));
    if (a <= 0) return xadrez(W, H, Math.round(16 * (1 - (f - 0.16) / 0.07)));
    const x = x0 + 172, w = x0 + col - x, troca = !c.volta, nome = troca ? c.sub : c.titulo, chama = troca ? c.titulo : c.sub, o = { e: 2 }; let ls = P.quebrar(nome, w, o); if (ls.some((l) => medir(l, o) > w)) { o.e = 1; ls = P.quebrar(nome, w, o); }
    const dica = P.quebrar((c.dica ?? '').replace(/^DICA: /, ''), w), alt = 17 + ls.length * (o.e === 2 ? 17 : 9) + 8 + dica.length * 8, dx = R((1 - a) * 30); let y = R(H / 2 - alt / 2) - 6;
    if (medir(chama) + 6 <= w) P.etiqueta(g, chama, x + dx, y); else P.quebrar(chama, w).forEach((l, i) => T(l, x + dx, y + i * 8 - 2, 9)); y += 21;
    ls.forEach((l) => { T(l, x + dx, y, 7, { ...o, sombra: 13 }); y += o.e === 2 ? 17 : 9; }); y += 5; dica.forEach((l, i) => T(l, x, y + i * 8, 6));
    // o carteiro atravessa a linha até a caixa enquanto o lugar é montado
    const yl = H - 16, v = c.anda ?? Math.min(1, (f - 0.2) / 0.55); for (let i = 0; i < w; i += 5) ret(x + i, yl, 4, 2, i < w * v ? 11 : 13); P.quadro(g, anda(t), x + 12 + (w - 24) * v, yl - 1);
    xadrez(W, H, Math.round(16 * (1 - Math.min(some, (f - 0.16) / 0.07))));
  };

  // ── fala: quadro reto, com o nome numa etiqueta ──
  const TAG = { 'CARTEIRO': 11, 'CHEFE DO CORREIO': 12, 'SEU TATU': 9, 'DONA TARTARUGA': 11, 'DONA CORUJA': 13, 'OS GRILOS': 11, 'DONA LESMA': 14, 'LUMINHO': 10, 'VOVÓ MARIPOSA': 14, 'DONA ARANHA': 13, 'SEU PREGUIÇA': 9, 'LADISLAU': 8, 'OS TRIGÊMEOS': 12, 'SEU JACA': 11, 'TIO CURURU': 9, 'RITA, NA PLACA': 15, 'CARTA': 15, 'MAESTRO BOI': 8, 'RITA RÃ': 14, 'PIM': 11, 'TODOS': 7, 'GIRINO 1': 12, 'GIRINO 2': 12, 'ECO': 13, 'DONA ALVA': 7, 'LALÁ': 9, 'CAPITÃO ZUM': 12, 'NINA': 11, 'SEU BENTO': 15, 'DONA CEGONHA': 8, 'VOVÔ VAGAR': 10, 'CARTA REAL': 10, 'ESTÁTUA': 13, 'SEU URBANO': 13, 'TECA': 11, 'VENTINHO': 12, 'DONA NENA': 14, 'SEU TONICO': 12, 'TIA ZUZU': 9, 'MESTRE SAPÃO': 11, 'PIPOCA': 10, 'CAPITÃ LARA': 8, 'TIO OTTO': 13, 'LUANA': 12, 'MESTRE TOUPEIRA': 14, 'SEU MARTIM': 9, 'SEU MICO': 10, 'CARTAZ': 15 };
  C.fala = (est, W, H) => {
    const v = est.vaoFala ?? [8, W - 8], w = Math.min(v[1] - v[0], 264), ls = P.quebrar(est.falaCheia ?? est.fala, w - 16), topo = est.falaQuem ? 17 : 9, h = Math.max(2, ls.length) * 9 + topo + 2, x = Math.max(v[0], Math.min(v[1] - w, (W - w) >> 1)), ef = sai((est.falaIdade ?? 9) / 0.18), y = R(H - h - 34 - (tela.margem?.b ?? 0) + (1 - ef) * (h + 44));
    P.cartao(g, x, y, w, h, est.falaQuem, { cor: TAG[est.falaQuem] ?? 10 }); let resta = est.fala.length; ls.forEach((l, i) => { const s = l.slice(0, Math.max(0, resta)); resta -= l.length + 1; if (s) T(s, x + 8, y + topo + i * 9, 7, { cru: true }); });
    if (est.falaPronta) { const b = Math.floor(est.t * 3) % 2; for (let k = 0; k < 3; k++) ret(x + w - 10 + k, y + h - 6 + k + b, 5 - k * 2, 1, 9); }
    return { x, y, w, h };
  };
  // ── cada texto no seu lugar ── a cada quadro, quem desenha avisa o retângulo que ocupou, na ordem de importância: missão, botões, fome,
  // indicador de destino, seta, aviso e, por último, balões e placas. Quem chega depois procura a vaga livre mais perto de onde queria ficar
  const OC = [], memoria = new Map(); let tela0 = { x0: 2, x1: 2, y0: 2, y1: 2 }, tAgora = 0; const FOLGA = 2;
  C.quadros = OC; const ROSTOS = [];   // rosto de quem está falando: os balões também desviam, a não ser que não sobre outro lugar
  C.rosto = (x, y, w, h) => { ROSTOS.push({ tipo: 'rosto', x, y, w, h }); }; C.rostos = ROSTOS;
  C.comeca = (t, W, H) => { const m = tela.margem ?? M0; OC.length = ROSTOS.length = 0; tela0 = { x0: 2 + m.e, x1: W - 2 - m.d, y0: 2 + m.c, y1: H - 2 - m.b }; tAgora = t; for (const [k, v] of memoria) if (t - v.t > 0.4 || t < v.t) memoria.delete(k); };
  C.ocupa = (tipo, x, y, w, h) => { OC.push({ tipo, x, y, w, h }); };
  const cheio = (x, y, w, h) => { for (const o of OC) if (x < o.x + o.w + FOLGA && o.x < x + w + FOLGA && y < o.y + o.h + FOLGA && o.y < y + h + FOLGA) return true; return false; };
  /** a vaga livre mais perto de (x, y); `ant` = onde estava no quadro passado (só muda de lado quando compensa). null = não cabe */
  C.vaga = (x, y, w, h, { y0 = tela0.y0, y1 = tela0.y1, ant = null } = {}) => {
    const { x0, x1 } = tela0; if (w > x1 - x0 || h > y1 - y0) return null;
    const px0 = (v) => R(Math.max(x0, Math.min(x1 - w, v))), py0 = (v) => R(Math.max(y0, Math.min(y1 - h, v))); x = px0(x); y = py0(y); if (!cheio(x, y, w, h)) return { x, y };
    const X = new Set([x]), Y = new Set([y]); if (ant) { X.add(px0(ant.x)); Y.add(py0(ant.y)); } for (const o of OC) { X.add(px0(o.x - w - FOLGA)).add(px0(o.x + o.w + FOLGA)); Y.add(py0(o.y - h - FOLGA)).add(py0(o.y + o.h + FOLGA)); }
    let bom = null, nota = 1e9; for (const a of X) for (const b of Y) { const n = Math.hypot(a - x, (b - y) * 1.3) + (ant ? 0.6 * Math.hypot(a - ant.x, b - ant.y) : 0); if (n < nota && !cheio(a, b, w, h)) { nota = n; bom = { x: a, y: b }; } } return bom;
  };
  /** lugar de um balão: desliza até a vaga nova em vez de saltar, desde que não passe por cima de ninguém. `teto` = primeira linha livre do alto */
  const lugarDe = (chave, x, y, w, h, teto) => {
    const m = memoria.get(chave), ant = m && { x: x + m.dx, y: y + m.dy }, n = OC.length; OC.push(...ROSTOS); let v = C.vaga(x, y, w, h, { y0: teto, ant }); if (!v) { OC.length = n; v = C.vaga(x, y, w, h, { y0: teto, ant }); } if (!v) { memoria.delete(chave); return null; }
    if (ant) { const k = 0.25, a = R(ant.x + (v.x - ant.x) * k), b = R(ant.y + (v.y - ant.y) * k); if (Math.hypot(v.x - ant.x, v.y - ant.y) > 3 && a >= tela0.x0 && a + w <= tela0.x1 && b >= teto && b + h <= tela0.y1 && !cheio(a, b, w, h)) { v.x = a; v.y = b; } }
    OC.length = n; memoria.set(chave, { dx: v.x - x, dy: v.y - y, t: tAgora }); C.ocupa('balao', v.x, v.y, w, h); return v;
  };
  /** aviso curto no alto, logo abaixo do indicador; comprido demais para a tela, quebra em duas linhas */
  C.aviso = (s, W) => {
    const ls = medir(s) + 12 > W - 24 ? P.quebrar(s, Math.max(120, R(medir(s) * 0.62))) : [s], w = Math.max(...ls.map((l) => medir(l))) + 12, h = ls.length * 8 + 5, qx = R((W - w) / 2), qy = 25 + (tela.margem?.c ?? 0), v = C.vaga(qx, qy, w, h) ?? { x: qx, y: qy }, { x, y } = v;
    C.ocupa('aviso', x, y, w, h); P.painel(g, x, y, w, h); ret(x + 1, y + 1, 2, h - 2, 9); ls.forEach((l, i) => T(l, x + 7, y + 4 + i * 8, 7));
  };
  /** troféu novo: um cartão pequeno que desce do alto, com a taça na cor do nível, e sobe de volta */
  C.trofeu = (q, W) => {
    const w = Math.max(medir(q.titulo), medir(q.nome)) + 34, h = 29, u = Math.min(1, q.t / 0.25, (q.dur - q.t) / 0.25), qx = R((W - w) / 2), qy = 19 + (tela.margem?.c ?? 0), v = C.vaga(qx, qy, w, h) ?? { x: qx, y: qy }, x = v.x, y = R(v.y - (1 - sai(u)) * (v.y + h + 4)), cor = [9, 7, 10, 12][q.nivel];
    C.ocupa('aviso', x, v.y, w, h); P.cartao(g, x, y, w, h, q.titulo, { cor }); T(q.nome, x + 25, y + 18, 7); ret(x + 7, y + 13, 13, 13, 0); simbolo('trofeu', x + 10, y + 16, Math.floor(q.t * 6) % 6 ? cor : 7);
  };
  C.pilula = (a, x, y, w, h) => { P.bloco(g, x, y, w, h, a.cor ?? 10); simbolo(a.icone ?? 'carta', x + 6, y + 4, 1); T(a.rot, x + 18, y + 5, 1); };
  C.largPilula = (a) => medir(a.rot) + 24;
  // placa de tábua na ponta de uma vara: quem está sem voz fala assim. Sobe de baixo e balança até parar
  const placa = (b, W, teto) => {
    const t = b.idade ?? 9, ls = P.quebrar(b.texto, 116), w = Math.max(...ls.map((l) => medir(l)), 14) + 13, h = ls.length * 8 + 9, vara = 13, lado = b.sy - h - 9 < teto ? (b.sx > W * 0.6 ? -1 : 1) : 0;   // sem espaço em cima da cabeça, a placa vai para o lado
    const v = lugarDe('p' + b.texto, b.sx + lado * (w / 2 + 26) - w / 2 - 1, b.sy - h - 10, w + 2, h + 2 + vara, teto); if (!v) return;
    let x = v.x + 1, y = v.y + 1; { const j = t < 1.1 ? R(Math.sin(t * 17) * 2.4 * (1 - t / 1.1)) : 0, d = R((1 - sai(t / 0.28)) * 16), eu = OC.pop(); if ((j || d) && !cheio(v.x + j, v.y + d, w + 2, h + 2 + vara)) { x += j; y += d; } OC.push(eu); }
    const hx = lado ? R(x + w / 2) : Math.max(x + 8, Math.min(x + w - 9, R(b.sx)));
    ret(hx - 2, y + h - 1, 5, 13, 0); ret(hx - 1, y + h, 3, 11, 4); ret(hx - 1, y + h, 1, 11, 9);
    ret(x - 1, y, w + 2, h, 0); ret(x, y - 1, w, h + 2, 0); ret(x, y, w, h, 4); ret(x + 1, y + 1, w - 2, h - 2, 15); ret(x + 1, y + 1, w - 2, 1, 7); ret(x + 1, y + h - 2, w - 2, 1, 9);
    ret(x + 4, y + 2, R(w * 0.3), 1, 9); ret(x + w - 5 - R(w * 0.4), y + h - 3, R(w * 0.4), 1, 4);   // veio da tábua, só nas beiradas: as letras ficam limpas
    for (const [px, py] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) ret(px, py, 1, 1, 2);
    ls.forEach((l, i) => T(l, x + R((w - medir(l)) / 2), y + 5 + i * 8, 2));
  };
  C.balao = (b, W, teto = 2) => {
    if (b.placa) return placa(b, W, teto);
    const ls = P.quebrar(b.texto, 110), w = Math.max(...ls.map((l) => medir(l))) + 9, h = ls.length * 8 + 5, v = lugarDe('b' + b.texto, b.sx - w / 2 - 1, b.sy - h - 6, w + 2, h + 6, teto); if (!v) return;
    const x = v.x + 1, y = v.y + 1, tx = Math.max(x + 5, Math.min(x + w - 6, R(b.sx)));
    ret(x - 1, y - 1, w + 2, h + 2, 0); ret(x, y, w, h, 7); if (b.sy > y + h) for (let k = 0; k < 4; k++) { ret(tx - 4 + k, y + h + k, 9 - k * 2, 1, 0); if (k < 3) ret(tx - 3 + k, y + h + k, 7 - k * 2, 1, 7); } ls.forEach((l, i) => T(l, x + 5, y + 4 + i * 8, 1));   // o rabinho só aponta quando quem fala está embaixo
  };
  /** lugar do balão do coaxo (o desenho dele, com letra grande, fica em ui.js) */
  C.lugarCoaxo = (b, w, h, teto) => lugarDe('c' + b.texto, b.sx - w / 2, b.sy - h - 4, w, h + 2, teto);
  return C;
}
