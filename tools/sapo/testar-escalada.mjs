// Escalada no tronco, com o teclado do jogo: as patas ficam na casca desenhada? os lados se alternam? a pata presa escorrega?
//   node tools/sapo/testar-escalada.mjs [vale,bosque,serra]
import { abrir } from './bancada.mjs';
const [quais = 'vale,bosque,serra'] = process.argv.slice(2), raiz = new URL('../../sapo', import.meta.url).pathname; let falhas = 0;
const ok = (n, v, x) => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, JSON.stringify(x)); };
await Promise.all(quais.split(',').map(async (z) => {
  const b = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 422, height: 195 }, busca: z === 'serra' ? '&serra=1' : '', salvo: { fase: 'fim', final: true, tutFeito: 2, ventosas: true, vistos: {}, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim' } } });
  const r = await b.p.evaluate(async (z) => {
    const J = __jogo, S = J.sapo, q = (n) => { for (let k = 0; k < n; k++) { J.est.falas.length = 0; J.est.aviso = null; __quadros(1); } }, espera = () => new Promise((r) => setTimeout(r, 0));
    const tecla = (c, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c })), T = await import(new URL('vendor/three/build/three.module.js', location.href).href), v = new T.Vector3();
    if (z === 'bosque') J.irBosque(true); if (z === 'serra') await J.irSerra(); for (let k = 0; k < 4000 && (J.est.zona !== z || J.est.trans || J.est.montando); k++) { q(1); await espera(); } q(60);
    const col = z === 'vale' ? J.mundo.col : J[z].col ?? J[z].mundo?.col ?? J.zona?.().col, A = (col?.todos ?? []).filter((o) => o.tipo === 'arvore'), o = { zona: J.est.zona, arvores: A.length, semCasca: A.filter((a) => !a.casca).length, subiu: 0, mao: 0, pe: 0, solta: 0, escorrega: 0, trocas: 1e9, juntas: 0, quadros: 0, salto: 0 };
    const raio = (a, ang, y) => { const c = a.casca, p = Math.PI / c.n, f = (((ang - c.giro) % (2 * p)) + 2 * p) % (2 * p) - p; return (c.r0 + (c.r1 - c.r0) * Math.min(1, Math.max(0, (y - c.y0) / (c.y1 - c.y0)))) * Math.cos(p) / Math.cos(f); };
    for (const a of A.filter((_, i) => i % Math.ceil(A.length / 6) === 0)) for (const g of [0.4, 3.6]) {
      S.colocar(a.x + Math.sin(g) * (a.r + 0.6), a.z + Math.cos(g) * (a.r + 0.6)); if (S.y > a.topo - 2.5 || S.y < a.base - 1) continue; S.vx = S.vz = 0; S.estado = 'chao'; S.nadando = false; q(5); const mira = () => { J.cam.yaw = Math.atan2(a.x - S.x, a.z - S.z) + Math.PI; }; mira(); S.stamina = S.folegoMax; tecla('KeyW', true);
      let n = 0, trocas = 0, antes = null; const preso = new Map(), ult = new Map();
      for (let k = 0; k < 200; k++) { mira(); q(1); S.stamina = S.folegoMax; if (S.estado !== 'escala' || S.arv !== a) { if (n) break; continue; } if (++n < 22 || S.y > a.topo - 1) continue; o.quadros++;
        const pares = [0, 0]; for (const m of S.escada) { (m.pe ? m.c.ponta : m.c.ponta).getWorldPosition(v); const d = Math.hypot(v.x - a.x, v.z - a.z) - raio(a, Math.atan2(v.x - a.x, v.z - a.z), v.y); if (m.no) pares[m.par]++; else o[m.pe ? 'pe' : 'mao'] = Math.max(o[m.pe ? 'pe' : 'mao'], Math.abs(d));
          const u = ult.get(m); if (u) o.salto = Math.max(o.salto, v.distanceTo(u)); ult.set(m, v.clone()); if (!m.no) { const p = preso.get(m); if (p) { const e = v.distanceTo(p); if (e > o.escorrega) { o.escorrega = e; o.onde = [m.pe ? 'pé' : 'mão', n, +(S.y - a.base).toFixed(1)]; } } else preso.set(m, v.clone()); } else preso.delete(m); }
        if (pares[0] && pares[1]) o.juntas++; const par = pares[0] ? 0 : pares[1] ? 1 : null; if (par !== null && par !== antes) { trocas++; antes = par; } }
      tecla('KeyW', false); if (n > 40) { o.subiu++; if (n > 70) o.trocas = Math.min(o.trocas, trocas); } S.estado = 'chao'; S.arv = null; q(20);
    }
    return o;
  }, z);
  const cm = (x) => +(x * 100).toFixed(1);
  ok(`${z}: toda árvore de subir tem casca e o robô subiu`, r.zona === z && r.arvores > 0 && !r.semCasca && r.subiu >= 3, { arvores: r.arvores, semCasca: r.semCasca, subiu: r.subiu, quadros: r.quadros });
  ok(`${z}: patas presas na casca (cm até ela)`, r.mao < 0.06 && r.pe < 0.09, { mao: cm(r.mao), pe: cm(r.pe) });
  ok(`${z}: a pata presa não escorrega (cm)`, r.escorrega < 0.05, { cm: cm(r.escorrega), onde: r.onde });
  ok(`${z}: um par de cada vez, alternando`, !r.juntas && r.trocas >= 4, { trocasPorSubida: r.trocas, juntas: r.juntas, maiorPassoPorQuadro: cm(r.salto) });
  ok(`${z}: sem erros`, !b.erros.length, b.erros.slice(0, 2)); await b.fechar();
}));
console.log(falhas ? `${falhas} falha(s)` : 'tudo certo'); process.exit(falhas ? 1 : 0);
