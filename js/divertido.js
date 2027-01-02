// As coisas para fazer à toa (e que valem na jogada): cochilar na rede, pescar e vestir fantasia. Aqui fica a ligação delas
// com o resto do jogo; cada uma tem o seu arquivo (rede.js, pesca.js, fantasias.js).
// K: est, sapo, som, vibrar, avisar, falar, salvar, ganharMoedas, cenaAtual, colAtual, altura, regiao, cam, clima, emitir, mundo, ag,
// pantano, abrirPainel, buff(tipo, rot, dur), vidaMax, dentroDe, LAGOA, CORREIO, uniformes
import { criarComidas } from './comidas.js';
import { LIM } from './terreno.js';
import { CASAS } from './mundo.js';
import { sonhoMapa, sonhoSol, sonhoLua } from './sonho.js';
import { criarRede, criarCochilo, DESCANSA } from './rede.js';
import { criarPesca, PEIXES, RARO, precoDe } from './pesca.js';
import { FANTASIAS, acessorios, chapeuVitoria, gorroCururu, capaceteObra } from './fantasias.js';
import { CHAPEUS_NOMES, capaceteCorrida, gorroNuvem, boneCarteiro, oculosMergulho, quepeTorto, chapeusDeMisterio } from './chapeus.js';
import { montarSkins, PULOS as PULOS_4, MANIAS_NOVAS as MANIAS_4 } from './skins.js';
import { criarEfeitos } from './efeitos.js';
import { criarEspeciais } from './especiais.js';
import { criarReceitas, criarMitico, PULOS_RECEITA, MANIAS_RECEITA } from './receitas.js';
import { RECEITAS, PLANADORES, FAIXAS } from './catalogo.js';
import { criarFolha, usarFolha } from './folha.js';
import { materialMundo } from './material.js';
import { PRECO_ISCA, pagar, saldo, temFolha } from './economia.js';
import { abrirLoja, mostraPulo } from './loja.js';

// [x, z, rumo] no vale e [u, v, rumo] no Pântano: poucas, em lugar plano com vista
export const REDES_VALE = [[18.7, 56.2, 1.09, 'lagoa', 'BEIRA DA LAGOA'], [55.1, 5.4, 2.66, 'tartaruga', 'QUINTAL DA TARTARUGA'], [-63.6, 14.8, 0.22, 'tatu', 'SÍTIO DO TATU'], [-33.5, -30.3, 2.62, 'coruja', 'BOSQUE DA CORUJA'], [53.4, -51.5, 2.38, 'grilos', 'PEDREIRA DOS GRILOS']], REDES_PANTANO = [[-11.6, 6, 2.87]];
const SONHOS = ['SONHEI QUE EU ERA UMA CARTA E NINGUÉM TINHA SELO.', 'SONHEI QUE PESQUEI A LUA. ERA DE QUEIJO.', 'SONHEI COM UMA MOSCA DO TAMANHO DE UM BOI. BOI É GRANDE?', 'QUE ANO É HOJE?', 'SONHEI QUE EU SABIA NADAR DE COSTAS. EU SEI?'];

const PULOS = { ...PULOS_4, ...PULOS_RECEITA }, MANIAS_NOVAS = { ...MANIAS_4, ...MANIAS_RECEITA };

export function criarDivertido(K) {
  const { est, sapo, som, avisar } = K, D = {}, F = () => FANTASIAS[est.fantasia];
  // ── redes ──
  const redes = { vale: REDES_VALE.map(([x, z, rumo, id, nome]) => criarRede(K.cenaVale, { id, nome, x, z, y: K.altura(x, z), rumo, col: K.mundo.col, reg: K.regiao, altura: K.altura })),
    pantano: K.pantano ? REDES_PANTANO.map(([u, v, rumo], i) => { const x = K.PANTANO.x + u, z = K.PANTANO.z + v; return criarRede(K.pantano.cena, { id: 'pantano' + i, x, z, y: K.altura(x, z), rumo, col: K.pantano.col, reg: () => 4, altura: K.altura }); }) : [] };
  const daqui = () => (est.dentro ? [] : redes[est.zona] ?? []);
  const rumoCamera = () => K.cam.yaw + (K.cam.lado ?? 0), rede = criarCochilo({ sapo, som, avisar, vibrar: K.vibrar, cena: K.cenaAtual, rumoCamera, emitir: K.emitir,
    dormindo(dt) { sapo.stamina = sapo.folegoMax; if (est.zona !== 'vale') return; K.clima.atualizar(dt * 24, { chove: false }); est.cartasProx -= dt * 20; },   // o dia corre: um cochilo comprido chega na noite
    acordou(r, ok) { if (!ok) { avisar('NEM DEU TEMPO DE SONHAR', 1.8); return; } K.trofeu('rede'); est.vida = Math.min(K.vidaMax(), est.vida + 1); K.buff('TORTA', 'BEM DORMIDO', 150); som.presente(); const h = Math.floor(K.clima.hora); setTimeout(() => avisar(F() ? 'ELE CONTA O SONHO COM AS MÃOS. TINHA UM DRAGÃO?' : SONHOS[Math.floor(Math.random() * SONHOS.length)], 3), 700); if (est.zona === 'vale') setTimeout(() => avisar(`SÃO ${h}H. FÔLEGO RÁPIDO POR 2 MIN`, 2.4), 3900); K.salvar(); } });
  // sonâmbulo: as redes do Vale são uma viagem rápida (custa duas horas do dia) e uma forma de escolher a hora
  est.redes ??= {}; const passaTempo = (chegou) => { let k = 0; for (; k < 1500 && !chegou(); k++) { K.clima.atualizar(1, { chove: false }); est.cartasProx -= 0.8; } };
  const sonhar = (meio) => { est.painel = null; som.presente(); est.trans = { t: 0, dur: 2.4, x: K.tela.larg / 2, y: K.tela.alt / 2, meio }; }, ACORDEI = ['COMO EU VIM PARAR AQUI?', 'SONHEI QUE ESTAVA ANDANDO. ACHO QUE ESTAVA.', 'TEM LAMA NO MEU PÉ. EU NÃO SAÍ DA REDE. SAÍ?', 'DE NOVO NÃO...'];
  D.abrirSonho = () => { const A = rede.agora; if (!A) return; const conhecidas = redes.vale.filter((r) => est.redes[r.id] || r === A.rede), M = { altura: K.altura, molhado: (x, z) => K.ag.profundidade(x, z) > 0.12, redes: conhecidas, daqui: A.rede, casas: CASAS, LIM: LIM.z };
    K.abrirPainel({ titulo: 'SONHAR COM...', acao: 'SONHAR', rodape: `REDES ACHADAS ${conhecidas.length}/${redes.vale.length}`,
      montar: () => [...conhecidas.filter((r) => r !== A.rede).map((r) => ({ id: r.id, rede: r, nome: r.nome, lado: `${Math.round(Math.hypot(r.x - A.rede.x, r.z - A.rede.z))} M`, detalhe: 'SONÂMBULO: ACORDA LÁ. PASSAM 2 HORAS', desenho: sonhoMapa({ ...M, alvo: r }) })),
        { id: 'manha', hora: 7, nome: 'O SOL NASCENDO', lado: 'ATÉ 7H', detalhe: 'DORME ATÉ DE MANHÃ', desenho: sonhoSol }, { id: 'noite', hora: 20, nome: 'A LUA CHEIA', lado: 'ATÉ 20H', detalhe: 'DE NOITE TEM MAIS PEIXE RARO', desenho: sonhoLua }],
      fazer: (it) => sonhar(() => { const h0 = K.clima.hora, foi = () => (K.clima.hora - h0 + 24) % 24; if (it.rede) { passaTempo(() => foi() >= 2 && foi() < 23); rede.mudar(it.rede, K.altura); K.assentarCamera(); A.sono = DESCANSA; A.sonambulo = 1.6; est.stats.sonambulo = (est.stats.sonambulo ?? 0) + 1; K.trofeu('sonambulo', it.rede.id); } else { let a = h0; passaTempo(() => { const h = K.clima.hora, d = (it.hora - a + 24) % 24, e = (h - a + 24) % 24; a = h; return e < 12 && e >= d; }); A.sono = DESCANSA; avisar(it.hora === 7 ? 'BOM DIA, VALE!' : 'BOA NOITE... QUER DIZER, BOM DIA? BOA NOITE.', 2.6); } K.salvar(); }) }); };
  const acharRedes = () => { if (est.zona !== 'vale' || est.dentro || est.titulo || est.fase === 'tutorial') return; for (const r of redes.vale) if (!est.redes[r.id] && K.dentroDe(r.x, r.z, 4.5)) { est.redes[r.id] = true; const n = Object.keys(est.redes).length; som.presente(); avisar(n < 2 ? `REDE ACHADA: ${r.nome}. DURMA NELA PRA SONHAR` : `REDE ACHADA: ${r.nome}. AGORA DÁ PRA SONHAR COM ELA`, 3.4); K.salvar(); } };
  // ── pesca ──
  const nome = (x, z) => (est.zona === 'pantano' ? 'pantano' : Math.hypot(x - K.LAGOA.x, z - K.LAGOA.z) < 27 ? 'lagoa' : 'riacho'), agua = () => (est.dentro ? null : est.zona === 'vale' ? Object.assign(K.ag, { nome }) : est.zona === 'pantano' ? Object.assign(K.pantano.agua, { nome }) : null);
  const chove = () => est.zona === 'vale' && (est.chuva[K.regiao(sapo.x, sapo.z)] > 0 || K.clima.agora.pingos > 0.3), noite = () => est.zona === 'vale' && K.clima.ehNoite();
  const lirios = () => (est.zona === 'pantano' ? K.pantano.lirios : K.mundo.lirios);
  const pesca = criarPesca({ sapo, som, avisar, vibrar: K.vibrar, cena: K.cenaAtual, agua, rumoCamera, emitir: K.emitir, sorte: () => (chove() ? 1.8 : 1) * (noite() ? 1.5 : 1), certo: (agua) => (usando && PEIXES[usando].agua === agua ? usando : null),
    livre: (x, z, y) => !K.colAtual().bate(x, z, 0.15, y, 0.1, 0.5) && !lirios().some((l) => Math.hypot(l.x - x, l.z - z) < l.r + 0.2),
    pegou(o) {
      K.vibrar([20, 40, 20, 40, 60]); if (o.tralha) { som.quique(); avisar(o.tralha.nome + '!', 2); setTimeout(() => { avisar(o.tralha.frase, 2.6); if (o.tralha.moedas) K.ganharMoedas(o.tralha.moedas); }, 2100); return; }
      const P = PEIXES[o.id], r = RARO[P.raro], rec = est.album[o.id], deIsca = usando === o.id; if (deIsca) { est.iscas[o.id]--; if (!(est.iscas[o.id] > 0)) delete est.iscas[o.id]; usando = null; } else est.peixes.push({ id: o.id, cm: o.cm }); est.album[o.id] = Math.max(rec ?? 0, o.cm); est.stats.peixes = (est.stats.peixes ?? 0) + 1;
      som.presente(); est.pescou = { t: est.t, id: o.id, agua: P.agua, nome: P.nome, cm: o.cm, raro: r.nome, cor: r.cor, preco: deIsca ? 0 : precoDe(o.id, o.cm), solto: deIsca, novo: !rec, recorde: !!rec && o.cm > rec };
      setTimeout(() => avisar(F() ? 'MOSTRA O TAMANHO DO PEIXE COM AS MÃOS. ESTÁ MENTINDO.' : P.frase, 2.8), 1700); if (deIsca) setTimeout(() => avisar('FOTO PRO ÁLBUM E DE VOLTA PRA ÁGUA. TCHAU, PEIXE!', 3), 4700); else if (!est.vistos.pescou) { est.vistos.pescou = true; setTimeout(() => avisar(est.zona === 'pantano' ? 'VENDA OS PEIXES NA BARRACA DO CAIS' : 'O CHEFE DO CORREIO COMPRA PEIXE', 3), 4700); }
      K.salvar();
    } });
  // iscas de álbum: chamam UMA espécie. Só com moeda ganha jogando, e o peixe volta para a água: serve para completar o álbum,
  // não para lucrar. Só gasta quando o peixe sai da água (escapou, ela continua no anzol)
  let usando = null; const ondeMora = { lagoa: 'LAGOA', riacho: 'RIACHO', pantano: 'PÂNTANO' };
  const fichaIsca = (id, m) => ({ id, arte: id, agua: PEIXES[id].agua, vulto: !est.album[id], cm: est.album[id], nome: est.album[id] ? PEIXES[id].nome : `? ? ? DO ${ondeMora[PEIXES[id].agua]}`.replace('DO LAGOA', 'DA LAGOA'), ...m });
  D.abrirIscas = () => K.abrirPainel({ titulo: 'ISCAS DE ÁLBUM', acao: 'COMPRAR', uso: 'jogo', rodape: 'O PEIXE VOLTA PRA ÁGUA',
    montar: () => Object.entries(PEIXES).map(([id, p]) => { const pr = PRECO_ISCA[p.raro]; return fichaIsca(id, { preco: pr, lado: String(pr), detalhe: `VOCÊ TEM ${est.iscas[id] ?? 0} - ${RARO[p.raro].nome}`, frase: null, ok: saldo(est, 'jogo') >= pr }); }),
    fazer: (it) => { if (!pagar(est, it.preco, 'jogo')) return; est.iscas[it.id] = (est.iscas[it.id] ?? 0) + 1; som.presente(); avisar(`ISCA NA SACOLA! USE NA ÁGUA: ${ondeMora[PEIXES[it.id].agua]}`, 2.4); K.salvar(); } });
  D.usarIsca = (id) => { if (!(est.iscas[id] > 0)) return; usando = id; est.painel = null; pesca.comecar(); };
  D.escolherIsca = (agua) => K.abrirPainel({ titulo: 'QUAL ISCA?', acao: 'PESCAR', uso: 'jogo', rodape: 'SÓ GASTA SE PEGAR',
    montar: () => Object.keys(est.iscas).filter((id) => PEIXES[id]?.agua === agua).map((id) => fichaIsca(id, { lado: `X${est.iscas[id]}`, detalhe: 'CHAMA SÓ ESTE PEIXE', frase: null })), fazer: (it) => D.usarIsca(it.id) });
  D.abrirVenda = () => K.abrirPainel({ titulo: 'COMPRA-SE PEIXE', acao: 'VENDER', vazio: 'SUA SACOLA ESTÁ VAZIA', rodape: 'GRANDE VALE MAIS',
    montar: () => est.peixes.map((p, i) => ({ id: `${p.id}`, i, arte: p.id, agua: PEIXES[p.id].agua, cm: p.cm, frase: PEIXES[p.id].frase, nome: PEIXES[p.id].nome, lado: String(precoDe(p.id, p.cm)), detalhe: `${p.cm} CM - ${RARO[PEIXES[p.id].raro].nome}`, preco: precoDe(p.id, p.cm) })).sort((a, b) => b.preco - a.preco),
    fazer: (it) => { est.peixes.splice(it.i, 1); K.ganharMoedas(it.preco); } });
  D.abrirAlbum = () => K.abrirPainel({ titulo: `ÁLBUM DE PEIXES ${Object.keys(est.album).length}/${Object.keys(PEIXES).length}`, rodape: 'CHUVA E NOITE: MAIS RAROS',
    montar: () => Object.entries(PEIXES).map(([id, P]) => { const m = est.album[id], onde = { lagoa: 'LAGOA', riacho: 'RIACHO', pantano: 'PÂNTANO' }[P.agua]; return { id, arte: id, agua: P.agua, vulto: !m, cm: m, frase: m ? P.frase : null, nome: m ? P.nome : '? ? ?', lado: onde, detalhe: m ? `RECORDE ${m} CM - ${RARO[P.raro].nome}` : `MORA: ${onde} - ${RARO[P.raro].nome}` }; }) });
  // ── fantasias ──
  const enfeites = acessorios(sapo), vitoria = chapeuVitoria(sapo), gorro = gorroCururu(sapo), capacete = capaceteObra(sapo), corrida = capaceteCorrida(sapo), nuvem = gorroNuvem(sapo), bone = boneCarteiro(sapo), oculos = oculosMergulho(sapo), torto = quepeTorto(sapo), achados = chapeusDeMisterio(sapo), novas = montarSkins(sapo), receitas = criarReceitas(sapo), efeitos = criarEfeitos(sapo, receitas), especiais = criarEspeciais(sapo, receitas), mitico = criarMitico(sapo, { emitir: K.emitir, cena: K.cenaAtual, altura: K.altura, molhado: (x, z) => !est.dentro && est.zona === 'vale' && K.ag.profundidade(x, z) > 0.05 }); const comidas = criarComidas({ sapo, som, avisar, emitir: K.emitir, conjuntos: K.insetos, casa: K.casa });
  // a vitrine (loja e guarda-roupa) chama isto duas vezes por quadro: a skin à mostra e, depois, a vestida. Por isso só liga e desliga o que
  // aparece no retrato. O tema (cartões, pegadas e brilho no chão do mapa, comida dos insetos) fica com a skin vestida: trocá-lo aqui apagava as
  // pegadas e o brilho no chão da mítica vestida e trocava a malha de todos os insetos duas vezes por quadro. A moldura da loja vem de P.desenha
  const aparencia = (f) => { sapo.alca(!FANTASIAS[f]); K.uniformes.fantasia.value = FANTASIAS[f]?.tinta ?? 0; for (const [k, o] of Object.entries(enfeites)) o.visible = k === f; for (const k in novas) for (const g of novas[k].partes) g.visible = k === f; receitas.pintar(receitas.tem(f) ? f : null); receitas.enfeitar(f); efeitos.vestir(f); especiais.vestir(f); };
  /** controles e cartões na cor da skin mítica (papel.js e ui.js) */
  const tema = (id = est.fantasia) => { const f = RECEITAS[id]; window.__papel.tema(f?.tema ?? null); mitico.vestir(f?.tema ? id : null); comidas.vestir(f?.tema ? id : null); };
  D.vestir = (f) => { f ??= null; if (f === est.fantasia || (f && !est.skins?.[f])) return; const antes = F(); if (f && !est.fantasia) est.chapeuAntes = sapo.chapeu === 'torto' ? est.chapeuReto ?? 'quepe' : sapo.chapeu; est.fantasia = f; est.fantVistos = {}; aparencia(f); tema(); som.traje = f; som.prepararVoz(f); sapo.vestir(f ? null : est.chapeuAntes ?? 'quepe'); if (f) avisar(FANTASIAS[f].oi, 1.6); else if (antes) avisar(antes.tchau, 2.6); mania.t = 0; K.salvar(); };
  /** o planador: qual folha ele leva, e a de mostra na vitrine (aberta, na mão do próprio sapo) */
  D.folhear = (id) => { est.folha = PLANADORES[id] && temFolha(est, id) ? id : 'taioba'; usarFolha(est.folha); };
  let mostra = null; const mostrarFolha = (id) => { mostra ??= criarFolha(materialMundo(), id); mostra.fixar(id); mostra.folha.visible = true; mostra.folha.rotation.set(0.1, 0, 0.05 * Math.sin(est.t * 1.3)); mostra.anima(1, 0, 0.25, est.t); sapo.corpo.add(mostra.folha); return () => mostra.folha.removeFromParent(); };
  D.abrirGuardaRoupa = () => { const CH = CHAPEUS_NOMES;
    K.abrirPainel({ titulo: 'GUARDA-ROUPA', acao: 'VESTIR', rodape: 'SÓ PRA DIVERTIR', extra: { rot: 'LOJA', f: () => D.abrirLoja() }, vitrine: (it) => (it.folha ? mostrarFolha(it.folha) : (aparencia(it.fant ?? null), () => aparencia(est.fantasia))),
      montar: () => [...Object.entries(FANTASIAS).filter(([id]) => !!est.skins?.[id]).map(([id, f]) => ({ id: 'f-' + id, fant: id, nome: f.nome, lado: est.fantasia === id ? 'EM USO' : 'FANTASIA', detalhe: f.detalhe })),
        ...[...(Array.isArray(est.chapeus) ? est.chapeus : ['quepe']), null].map((c) => ({ id: 'c-' + c, chapeu: c, nome: CH[c]?.[0] ?? 'SEM CHAPÉU', lado: !est.fantasia && sapo.chapeu === c ? 'EM USO' : 'CHAPÉU', detalhe: CH[c]?.[1] ?? 'CARECA AO VENTO' })),
        ...Object.entries(PLANADORES).filter(([id]) => temFolha(est, id)).map(([id, o]) => ({ id: 'p-' + id, folha: id, nome: o.nome, lado: (est.folha ?? 'taioba') === id ? 'EM USO' : 'PLANADOR', detalhe: o.frase }))],
      fazer: (it) => { if (it.folha) { D.folhear(it.folha); K.salvar(); } else if (it.fant) D.vestir(it.fant); else { if (est.fantasia) D.vestir(null); sapo.vestir(it.chapeu); K.salvar(); } som.presente(); } }); };
  let abrirLojaAoEntrar = new URLSearchParams(location.search).get('abrir-loja') === '1';
  D.abrirLoja = () => {
    const p = abrirLoja({ est, sapo, som, avisar, salvar: K.salvar, papel: window.__papel, vestir: D.vestir, aparencia, mostra: mostraPulo, folhear: D.folhear, mostrarFolha, morar: K.morar, reais: K.reais });
    const produto = new URLSearchParams(location.search).get('produto');
    if (produto?.startsWith('skin_')) { const faixa = SKINS[produto.slice(5)]?.faixa; if (faixa) p.irPara(faixa); }
    else if (produto?.startsWith('coins_')) p.irPara('moedas');
    const id = produto?.startsWith('skin_') ? produto.slice(5) : produto;
    const itens = Array.isArray(p.itens) ? p.itens : (p.montar?.() ?? []);
    p.itens = Array.isArray(itens) ? itens : [];
    const i = (Array.isArray(p.itens) ? p.itens : []).findIndex((it) => it?.skin === id || it?.pacote?.id === produto);
    if (i >= 0) p.sel = i;
    return K.abrirPainel(p);
  };
  /** troca o que o carteiro diria pelo jeito da fantasia e põe na frente a reação de quem está falando (uma vez por roupa) */
  D.linhas = (l) => { const f = F(); if (!f) return l; const o = []; for (const s of l) { const m = s.match(/^([^:]{3,20}):\s*(.*)$/); if (m?.[1] === 'CARTEIRO') { o.push(`CARTEIRO: ${f.fala(m[2])}`); continue; } const n = m?.[1] === 'RITA, NA PLACA' ? 'RITA RÃ' : m?.[1]; if (m && f.vizinhos[n] && !est.fantVistos[n] && est.fase !== 'tutorial') { est.fantVistos[n] = true; o.push(`${m[1]}: ${f.vizinhos[n]}`); } o.push(s); } return o; };
  D.balao = (n) => { const f = F(); if (!f) return null; if (!est.fantVistos['b' + n.nome]) { est.fantVistos['b' + n.nome] = true; return f.vizinhos[n.nome] ?? f.outros[0]; } return Math.random() < 0.5 ? f.outros[Math.floor(Math.random() * f.outros.length)] : null; };
  D.ribbits = () => F()?.ribbits;
  // mania de quem está parado: o mímico acha uma parede, puxa uma corda, anda contra o vento
  const mania = { t: 0, qual: null, n: 0, txt: (s) => { est.maniaTxt = s; } }, risco = (x, y, z, vida = 0.22, cor = 7) => K.emitir({ x, y, z, vx: 0, vy: 0, vz: 0, grav: 0, vida, cores: [cor], tam: 1 });
  function manias(dt) {
    const f = F(), livre = f && sapo.estado === 'chao' && !sapo.nadando && !D.agora() && !banhoOuPainel() && Math.hypot(sapo.vx, sapo.vz) < 0.2 && !est.falas.length && !est.titulo;
    if (!livre) { mania.t = 0; if (mania.qual) { mania.qual = null; est.maniaTxt = null; } return; }
    mania.t += dt; if (mania.t < 3.2) return; const u = mania.t - 3.2;
    if (!mania.qual) { mania.qual = f.manias[mania.n++ % f.manias.length]; mania.fez = false; est.maniaTxt = MANIAS_NOVAS[mania.qual]?.txt ?? { parede: '( PAREDE! )', corda: '( CORDA! )', vento: '( VENTANIA! )' }[mania.qual]; som.mimica(); }
    const s = Math.sin(sapo.rumo), c = Math.cos(sapo.rumo), p = (la, al, fr, ...r) => risco(sapo.x + c * la + s * fr, sapo.y + al, sapo.z - s * la + c * fr, ...r), bate = (h) => Math.floor(u * h) !== Math.floor((u - dt) * h);
    if (MANIAS_NOVAS[mania.qual]) MANIAS_NOVAS[mania.qual].passo({ p, bate, u, sapo, som }, mania);
    else if (mania.qual === 'parede') { for (let k = 0; k < 3; k++) { const b = Math.random() * 4, q = Math.random() - 0.5; if (b < 2) p(b < 1 ? -0.55 : 0.55, 0.55 + q * 1.1, 0.62); else p(q * 1.1, b < 3 ? 0.02 : 1.1, 0.62); } if (bate(1.6)) { sapo.inclV += 1.8; sapo.ladoV += (Math.floor(u * 1.6) % 2 ? 1 : -1) * 2.4; som.mimica(); K.vibrar(5); for (let k = 0; k < 6; k++) p((Math.floor(u * 1.6) % 2 ? 0.22 : -0.22) + Math.cos(k) * 0.09, 0.45 + Math.sin(k) * 0.09, 0.6, 0.35, 10); } }
    else if (mania.qual === 'corda') { for (let k = 0; k < 3; k++) { const d = 0.4 + Math.random() * 1.3; p(0, 0.32 + 0.03 * Math.sin(d * 9 + u * 6), d); } if (bate(1.1)) { sapo.inclV -= 3.4; sapo.sqv += 1.5; som.mimica(); } if (u > 4.2 && !mania.solta) { mania.solta = true; sapo.inclV -= 7; sapo.sqv += 4; som.quique(); } }
    else { sapo.inclV += dt * 7; for (let k = 0; k < 2; k++) K.emitir({ x: sapo.x + s * 1.2 + c * (Math.random() - 0.5), y: sapo.y + 0.2 + Math.random() * 0.7, z: sapo.z + c * 1.2 - s * (Math.random() - 0.5), vx: -s * 4, vy: 0, vz: -c * 4, grav: 0, vida: 0.5, cores: [7, 6], tam: 1 }); if (bate(1.4)) { sapo.ladoV += (Math.random() - 0.5) * 4; som.mimica(); } }
    if (u > 5.4) { mania.qual = null; mania.solta = false; mania.t = 0; est.maniaTxt = null; }
  }
  // efeito do pulo: só pixels e enfeite, a partir dos avisos que o sapo já dá (a física nem sabe que ele está vestido)
  let fio = 0; const solta = (l) => { for (const o of l) K.emitir(o); };
  D.evento = (ev) => { mitico.evento(ev); especiais.evento(ev, est.fantasia); const f = PULOS[est.fantasia]; if (!f) return; if ((ev.tipo === 'pulo' && ev.alto) || ev.tipo === 'mega' || ev.tipo === 'parede') { solta(f.sai(sapo)); fio = f.cada; } else if (ev.tipo === 'pulo') solta(f.sai(sapo).slice(0, 1)); else if (ev.tipo === 'pouso' && ev.alto) solta(f.pousa(sapo)); };
  function passoSkin(dt) {
    const it = est.painel?.itens?.[est.painel.sel], q = est.painel?.vitrine && it ? it.skin ?? it.fant ?? null : null, id = q ?? est.fantasia, E = est.painel?.ensaio?.() ?? null; mitico.demo(q ?? undefined); sapo.ensaio = E; est.painel?.passo?.(dt); efeitos.passo(dt); especiais.passo(dt, id, E, !q && (est.dentro || est.falas?.length > 0 || D.agora())); mitico.passo(dt, !est.titulo && !est.painel && !est.trans); if (!est.dentro && !est.titulo && !est.painel && est.zona !== 'pantano') comidas.passo(dt, K.insAtual()); const n = receitas.tem(id) ? receitas.novas[id] : novas[id]; if (!n || dt <= 0) return; const ar = sapo.estado === 'ar' && !sapo.nadando; receitas.passoExtra(dt, ar);
    if (E) { const v = [sapo.vy, sapo.estado]; sapo.vy = E.vy; if (E.estado === 'ar') sapo.estado = 'ar'; n.passo(dt, E.estado === 'ar'); [sapo.vy, sapo.estado] = v; } else n.passo(dt, q ? false : ar); const f = PULOS[est.fantasia]; if (f && ar && sapo.alto && (fio -= dt) <= 0) { fio = f.cada; solta(f.ar(sapo)); }
  }
  const banhoOuPainel = () => est.painel || est.cozinha || est.trans || K.noBanho();
  // ── o que o main chama ──
  D.rede = rede; D.pesca = pesca; D.redes = redes; D.agora = () => rede.agora || pesca.agora; D.aparencia = aparencia; D.novas = novas; D.receitas = receitas; D.mitico = mitico; D.especiais = especiais; D.comidas = comidas;
  D.redePerto = () => (sapo.estado === 'ar' || sapo.nadando || sapo.atolado ? null : daqui().find((r) => K.dentroDe(r.x, r.z, 1.35) && Math.abs(sapo.y - r.y) < 0.5) ?? null);
  D.lugares = () => daqui();
  D.cancelar = () => { rede.cancelar(); pesca.sair(); sapo.puxa = 0; };
  D.sempre = (dt) => { rede.balanca(dt, [...redes.vale, ...redes.pantano], est.t); manias(dt); parado = Math.hypot(sapo.vx, sapo.vz) < 0.15 && sapo.estado === 'chao' ? parado + dt : 0; if ((busca -= dt) <= 0) { busca = 0.25; acharRedes(); temAgua = parado > 0.35 && !D.agora() && !est.falas.length && est.zona !== 'patio' && est.fase !== 'tutorial' ? pesca.lugar() : null; } }; let parado = 0, busca = 0, temAgua = null;
  D.chapeu = (dt) => { vitoria.passo(dt, sapo, est.t); gorro.passo(dt); capacete.passo(dt, sapo); corrida.passo(dt); nuvem.passo(dt); bone.passo(dt); oculos.passo(dt); torto.passo(dt); for (const c of achados) c.passo(dt); passoSkin(dt); };
  D.passo = (dt, entrada) => {
    if (abrirLojaAoEntrar && est.jaComecou && !est.painel) {
      abrirLojaAoEntrar = false;
      const q = new URLSearchParams(location.search); q.delete('abrir-loja'); q.delete('produto');
      history.replaceState(null, '', location.pathname + (q.size ? `?${q.toString()}` : '') + location.hash);
      D.abrirLoja();
    }
    if (rede.agora) { const A = rede.agora; rede.passo(dt, entrada); if (A.sonambulo > 0 && !est.trans && (A.sonambulo -= dt) <= 0) { rede.sair(); avisar(F() ? '(OLHA PROS LADOS. NÃO ENTENDE NADA.)' : ACORDEI[Math.floor(Math.random() * ACORDEI.length)], 2.8); } } else pesca.passo(dt);
  };
  /** pílulas: o que dá para fazer aqui. true em `so` = só estas aparecem */
  D.acoes = () => {
    if (rede.agora) return { so: true, l: rede.agora.fase !== 'dentro' ? [] : [{ rot: rede.agora.sono >= DESCANSA ? 'ACORDAR' : 'COCHILANDO', icone: 'lua', cor: rede.agora.sono >= DESCANSA ? 11 : 7, f: rede.sair }, { rot: 'BALANÇAR', icone: 'mao', cor: 14, f: rede.balancar }, ...(est.zona === 'vale' && rede.agora.t > 1 && !rede.agora.sonambulo ? [{ rot: 'SONHAR', icone: 'estrela', cor: 10, f: D.abrirSonho }] : [])] };
    if (pesca.agora) return { so: true, l: pesca.agora.fase === 'briga' || pesca.agora.fase === 'fisgou' ? [] : [{ rot: pesca.agora.fase === 'mostra' ? 'GUARDAR' : 'PARAR', icone: 'seta', cor: 6, f: pesca.sair }] };
    const l = [], r = D.redePerto(); if (r) l.push({ rot: 'COCHILAR NA REDE', icone: 'lua', cor: 12, f: () => rede.entrar(r) });
    if (est.zona === 'pantano' && est.peixes.length && K.dentroDe(K.PANTANO.x + 3.7, K.PANTANO.z + 25.3, 2.6)) l.push({ rot: `VENDER PEIXES ${est.peixes.length}`, icone: 'peixe', f: D.abrirVenda });
    if (est.zona === 'pantano' && K.dentroDe(K.PANTANO.x + 3.7, K.PANTANO.z + 25.3, 2.6)) l.push({ rot: 'ISCAS', icone: 'isca', cor: 12, f: D.abrirIscas });
    if (temAgua && !r) { l.push({ rot: 'PESCAR', icone: 'isca', cor: 12, f: () => { usando = null; pesca.comecar(); } }); const ag = temAgua.agua, is = Object.keys(est.iscas).filter((i) => PEIXES[i]?.agua === ag); if (is.length) l.push({ rot: 'PESCAR COM ISCA', icone: 'peixe', cor: 14, f: () => D.escolherIsca(ag) }); if (Object.keys(est.album).length) l.push({ rot: 'ÁLBUM', icone: 'album', f: D.abrirAlbum }); }
    return { so: false, l };
  };
  return D;
}
