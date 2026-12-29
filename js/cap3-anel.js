// O anel do Pântano: os seis sacos de cartas, os cinco segredos e a Corrida do Tronco no Rio Comprido. Tudo opcional; a história do capítulo não muda.
// Guardado em est.c3.anel (nasce sozinho nos jogos salvos antigos): { areas: [ids], sacos: [0 a 5], segredos: [ids], corrida: melhor tempo ou null }
import { REGIOES, RIOS, RAIO_ANEL } from './anel-lugares.js';

const SEGREDOS = ['garrafa', 'oco', 'antena', 'palco', 'lanternas'], N_SACOS = 6;
export const TEMPOS_ANEL = [[58, 'OURO', 10], [70, 'PRATA', 7], [80, 'BRONZE', 9]];
export const PREMIO_ANEL = { saco: 3, sacos: 25, segredo: 8, segredos: 30, corrida: [30, 18, 10] };
const RITMO = 5.4 * 1.05, SALTO = 1.2;   // o mais depressa que o tronco anda (m/s) e quanto ele pode avançar de uma vez: fora disso o tempo não vale
/** o que veio do jogo salvo (ou nada): só entra o que faz sentido */
export function arrumarAnel(c3) {
  const d = c3.anel && typeof c3.anel === 'object' && !Array.isArray(c3.anel) ? c3.anel : {}, so = (v, L) => [...new Set(Array.isArray(v) ? v : [])].filter((q) => L.includes(q));
  return (c3.anel = { areas: so(d.areas, REGIOES.map((a) => a.id)), sacos: so(d.sacos, [0, 1, 2, 3, 4, 5]), segredos: so(d.segredos, SEGREDOS), corrida: Number.isFinite(d.corrida) && d.corrida > 200 / RITMO ? d.corrida : null });
}
const CONTA = {
  garrafa: ['CARTEIRO: UMA GARRAFA COM UM RECADO DENTRO!', 'RECADO: "SOCORRO, ESTOU PRESO NUMA ILHA DESERTA." NO VERSO: "ERA SÓ A MINHA RUA. JÁ ACHEI."'],
  oco: ['OCO DA RAIZ: ...COAX... COAX... QUEM É?', 'CARTEIRO: É O CORREIO!', 'OCO DA RAIZ: ...É O CORREIO... ENTÃO SOU EU TAMBÉM.'],
  antena: ['CARTEIRO: UM GUARDA-CHUVA NO TELHADO, VIRADO PARA A LUA?', 'BILHETE: "ANTENA DA VILA. PEGA TRÊS CANAIS: O DE ÁGUA, O DE LAMA E O DOS TRONCOS."'],
  palco: ['CARTEIRO: AS COLUNAS ESTÃO CANTANDO! CADA UMA NUM TOM.', 'CARTEIRO: O CORAL DO PÂNTANO JÁ ERA FAMOSO ANTES DE EXISTIR PLATEIA.'],
  lanternas: ['CARTEIRO: TODAS AS LANTERNAS ACENDERAM DE UMA VEZ!', 'CARTEIRO: PARECE QUE O CÉU DESCEU PARA TOMAR BANHO.'],
};
export function criarAnelDoPantano(X) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, pantano, ganharMoedas, estouro, depois, stats = () => {} } = X, U = {}, A = pantano.anel, G = A.lugar, S = () => est.c3?.anel ?? arrumarAnel(est.c3 ??= {}); let visto = null, corre = null, passou = 0; const BARCO = pantano.dosRios[0], FIM = BARCO.fim - 1.4;
  const dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), perto = (o, r, dy = 1.5) => dist(o) < r && Math.abs(o.y - sapo.y) < dy, noTronco = () => sapo.sobre?.tronco === BARCO, fora = () => Math.hypot(sapo.x - 800, sapo.z) > 33;
  U.arrumar = () => { arrumarAnel(est.c3 ??= {}); visto = null; }; U.total = { areas: REGIOES.length, sacos: N_SACOS, segredos: SEGREDOS.length };
  const segredo = (id) => { const s = S(); if (s.segredos.includes(id)) return false; s.segredos.push(id); salvar(); som.presente(); vibrar([20, 30, 40]); avisar(`SEGREDO DO PÂNTANO ${s.segredos.length}/${SEGREDOS.length}`, 2.6); const todos = s.segredos.length === SEGREDOS.length; depois(id === 'palco' ? 3 : 0.9, () => { if (est.zona === 'pantano') falar(CONTA[id]); }); depois(2.2, () => ganharMoedas(PREMIO_ANEL.segredo + (todos ? PREMIO_ANEL.segredos : 0))); return true; };

  // ── a corrida: do portal do Mangue ao da Vila. Coaxar ao lado de cada boia acende a lanterna e dá um empurrão; soprar para trás também empurra ──
  const seg = (t) => t.toFixed(1).replace('.', ',');
  U.correndo = () => !!corre; U.corrida = () => corre; U.boias = A.boias; U.podeCorrer = () => !corre && noTronco() && BARCO.s < 6 && !est.livre;
  U.comecar = () => { if (!U.podeCorrer()) return; for (const b of A.boias) b.acesa = false; corre = { fase: 'conta', t: 3, n: 4, s: BARCO.s, vale: true, caiu: 0, acesas: 0 }; BARCO.preso = true; BARCO.parado = false; BARCO.sentido = 1; som.toque(); if (!S().corrida) avisar('COAXE AO LADO DAS LANTERNAS E SOPRE PARA TRÁS!', 3); };
  const parar = (texto) => { corre = null; BARCO.preso = false; est.cronos = null; if (texto) { som.toque(); avisar(texto, 2.6); } }; U.desistir = () => parar('CORRIDA CANCELADA'); U.saiu = () => { if (corre) parar(null); };
  function passoDaCorrida(dt) {
    const c = corre, s = S(); if (c.fase === 'conta') { c.t -= dt; const n = Math.ceil(c.t); if (n !== c.n && n > 0) { c.n = n; som.toque(); avisar(String(n), 0.8); } if (!noTronco()) return parar('VOCÊ DESCEU DO TRONCO'); if (c.t <= 0) { c.fase = 'corre'; c.t = 0; BARCO.preso = false; BARCO.espera = 0; BARCO.vv = 2.3; som.presente(); vibrar(30); avisar('VAI!', 1); } }
    else if (c.fase === 'corre') {
      if (!est.falas.length) c.t += dt; if (Math.abs(BARCO.s - c.s) > SALTO) c.vale = false; c.s = BARCO.s; c.caiu = noTronco() || sapo.estado === 'ar' ? 0 : c.caiu + dt; if (c.caiu > 6) return parar('A CORRIDA ACABOU: O TRONCO FICOU SEM CARTEIRO');
      if (BARCO.s >= FIM - 4.6 && noTronco()) {   // passou pelo segundo portal
        c.fase = 'fim'; c.tempo = c.t; c.t = 3.2; if (!c.vale || c.tempo < (FIM - 6) / RITMO) { c.tempo = null; return parar('ESTE TEMPO NÃO VALEU. TENTE DE NOVO'); }
        const i = TEMPOS_ANEL.findIndex(([m]) => c.tempo <= m), antes = s.corrida ? TEMPOS_ANEL.findIndex(([m]) => s.corrida <= m) : -1, rec = !s.corrida || c.tempo < s.corrida; if (rec) { s.corrida = c.tempo; salvar(); }
        som.presente(); vibrar([30, 30, 60]); estouro({ x: sapo.x, y: sapo.y + 0.6, z: sapo.z }, i === 0 ? [10, 7, 9] : [11, 7, 12], 40); avisar(`${seg(c.tempo)} S${i >= 0 ? ` - ${TEMPOS_ANEL[i][1]}!` : ''}${rec && antes >= 0 ? ' RECORDE!' : ''}`, 2.8);
        if (i >= 0 && (antes < 0 || i < antes)) depois(3, () => ganharMoedas(PREMIO_ANEL.corrida[i] - (antes >= 0 ? PREMIO_ANEL.corrida[antes] : 0)));
      }
    } else if ((c.t -= dt) <= 0) return parar(null);
    est.cronos = { t: c.fase === 'conta' ? 0 : c.tempo ?? c.t, metas: TEMPOS_ANEL, melhor: s.corrida, fim: c.fase === 'fim', nome: 'TRONCO' };
  }
  /** a nota do carteiro. true: alguma coisa do anel respondeu */
  U.cantou = (raio) => {
    if (est.livre || !fora()) return false;
    if (corre?.fase === 'corre') { const b = noTronco() && A.boias.find((q) => !q.acesa && Math.abs(q.s - BARCO.s) < 3.4); if (!b) return false; b.acesa = true; corre.acesas++; BARCO.vv = Math.min(5.4, Math.max(2.3, BARCO.vv) + 1.7); som.notaPedra(262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][corre.acesas - 1] / 12)); vibrar(15); estouro({ x: b.x, y: 0.8, z: b.z }, [10, 9, 7], 14); return true; }
    if (perto(G.oco, raio + 0.4, 2.5)) { som.eco(); segredo('oco'); return true; }
    if (perto(G.palco, 2.6, 1)) { A.cantam = 5; [0, 4, 7, 12, 7, 4, 12, 16, 19].forEach((n, i) => depois(0.26 * i, () => som.notaPedra(262 * 2 ** (n / 12)))); segredo('palco'); return true; }
    if (perto(G.torre, 5, 2.5)) { A.acesas = true; som.presente(); segredo('lanternas'); return true; }
    return false;
  };
  U.passo = (dt) => {
    const s = S(); if (visto !== s) { visto = s; A.arrumar(s); } A.semSacos = est.livre; if (est.livre) return; if (corre) passoDaCorrida(dt); if (!fora() || est.trans) return;
    const u = sapo.x - 800, v = sapo.z; for (const a of REGIOES) if (!s.areas.includes(a.id) && !corre && Math.hypot(u - a.u, v - a.v) < a.r - 2) { s.areas.push(a.id); salvar(); som.presente(); avisar(`${a.nome} - ${s.areas.length}/${REGIOES.length}`, 2.6); }
    if (!corre) RIOS.forEach((r, i) => { const T = pantano.dosRios[i]; if (sapo.sobre?.tronco === T && passou !== i + 1) { passou = i + 1; if (!est.aviso) avisar(r.nome, 1.8); } });
    A.sacos.forEach((o, i) => { if (o.tem || !perto(o, 1.05, 1.3)) return; o.tem = true; s.sacos.push(i); salvar(); som.carta(); vibrar([15, 20, 30]); estouro({ x: o.x, y: o.y + 0.4, z: o.z }, [10, 7, 12, 14], 26); const todos = s.sacos.length === N_SACOS; avisar(todos ? 'OS 6 SACOS DO PÂNTANO!' : `SACO DE CARTAS ${s.sacos.length}/${N_SACOS}`, 2.6); depois(1.1, () => ganharMoedas(PREMIO_ANEL.saco + (todos ? PREMIO_ANEL.sacos : 0))); });
    if (!est.falas.length && !est.painel && !est.titulo && !corre) { if (perto(G.garrafa, 1.8)) segredo('garrafa'); else if (perto(G.antena, 2, 1)) segredo('antena'); }
  };
  U.missao = () => (corre ? (corre.fase === 'corre' ? `COAXE NAS LANTERNAS: ${corre.acesas}/${A.boias.length}` : 'SEGURE FIRME NO TRONCO') : fora() && sapo.sobre?.tronco?.rio ? 'SOPRE PARA TRÁS: O TRONCO CORRE' : null);
  U.linhas = () => { const s = S(); return s.areas.length || s.sacos.length || s.segredos.length || s.corrida ? [`ANEL: LUGARES ${s.areas.length}/${REGIOES.length} - SACOS ${s.sacos.length}/${N_SACOS}`, `SEGREDOS ${s.segredos.length}/${SEGREDOS.length} - TRONCO ${s.corrida ? seg(s.corrida) + ' S' : '--'}`] : []; };
  U.dentro = () => Math.hypot(sapo.x - 800, sapo.z) < RAIO_ANEL; return U;
}
