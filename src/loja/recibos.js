// As compras da Loja do Brejo neste aparelho: roupas, sem anúncios e moedas. Quem entrega é o servidor (sapo/api/loja.js); aqui ficam os recibos que ele
// assinou, num lugar à parte do save (NOVO JOGO apaga a partida, nunca a compra). Roupa comprada nasce sempre do recibo: ela não entra no save.
// Moeda entra uma vez só: a compra fica anotada aqui antes de somar, e no servidor ela já tem dono (redeemed:tx).
//   R = { r: { [compra]: { p: produto, t: recibo, c: última conferência, m: moedas, x: 1 se devolvida } }, pend: [{ id, q }], sobra: moedas a entregar, cupom }
import { guardarLoja, lerLoja } from '../../js/integridade.js';
import { MOEDAS_DO_PASSE, PACOTES, PASSE_LOJA, PASSE_MOEDAS, SEM_ANUNCIOS } from '../config/loja.js';
import { insistir, pedidoDe, pedir, seloCerto } from '../passe/passe.js';
import { marcar } from '../../js/metrica.js';
const DIA = 864e5, CS = /^cs_(test|live)_[A-Za-z0-9]{10,250}$/, ORD = /^ORD[A-Z0-9]{10,60}$/;
const objeto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), inteiro = (n) => (Number.isInteger(n) ? n : 0);

/** passe: o do aparelho (dá o código do aparelho e o último e-mail) */
export function criarRecibos({ passe }) {
  const lido = objeto(lerLoja()), R = { r: objeto(lido.r), pend: Array.isArray(lido.pend) ? lido.pend.filter((p) => CS.test(p?.id) || ORD.test(p?.id)).slice(-8) : [], sobra: inteiro(lido.sobra), cupom: lido.cupom === true }, L = {}, gravar = () => guardarLoja(R);
  const valem = () => Object.values(R.r).filter((o) => o && !o.x);
  L.tem = (p) => valem().some((o) => o.p === p); L.semAnuncios = () => passe.completo() || L.tem(SEM_ANUNCIOS); L.cupom = () => R.cupom && L.tem(SEM_ANUNCIOS);
  L.pendente = () => R.pend.length > 0;
  /** os recibos assinados, para o servidor saber que moedas foram compradas ao guardar o save na nuvem */
  L.selos = () => valem().map((o) => o.t).slice(0, 40);
  L.roupas = () => valem().filter((o) => o.p.startsWith('skin_')).map((o) => o.p.slice(5));
  /** recibo guardado que não é do servidor não vale nada */
  L.pronto = (async () => { let caiu = false; for (const [id, o] of Object.entries(R.r)) if (!o || typeof o.p !== 'string' || typeof o.t !== 'string' || !(await seloCerto(o.t, passe.aparelho(), 'L1', o.p))) { delete R.r[id]; caiu = true; } if (caiu) gravar(); return caiu; })();
  /** as moedas a somar (ou a tirar, se a compra foi devolvida). Quem chama soma e grava o save na mesma hora */
  L.tirarSobra = () => { const n = R.sobra; if (n) { R.sobra = 0; gravar(); } return n; };
  /** NOVO JOGO: as moedas compradas que sobraram passam para a partida nova */
  L.guardarSobra = (n) => { if (n > 0) { R.sobra += n; gravar(); } };

  async function receber(itens) {
    const fez = { moedas: 0, roupas: [], semAnuncios: false, passe: false, perdeu: [], motivo: null, compra: null };
    for (const i of Array.isArray(itens) ? itens : []) {
      const id = i?.compra, ja = R.r[id]; if (!CS.test(id) && !ORD.test(id)) continue;
      if (i.como === 'pago' && typeof i.recibo === 'string' && (await seloCerto(i.recibo, passe.aparelho(), 'L1', i.produto))) {
        const novo = !R.r[id] || R.r[id].x, pac = i.produto === PASSE_MOEDAS ? { moedas: MOEDAS_DO_PASSE } : PACOTES.find((p) => p.id === i.produto); R.r[id] = { p: i.produto, t: i.recibo, c: Date.now(), ...(pac && { m: pac.moedas }) };
        if (i.produto === SEM_ANUNCIOS) R.cupom = i.cupom === true; if (novo) { fez.compra = i.produto; if (pac) { R.sobra += pac.moedas; fez.moedas += pac.moedas; } else if (i.produto === SEM_ANUNCIOS) fez.semAnuncios = true; else fez.roupas.push(i.produto.slice(5)); }
      } else if (i.como === 'devolvido' && ja && !ja.x) { ja.x = 1; ja.c = Date.now(); if (ja.m) R.sobra -= ja.m; if (ja.p === SEM_ANUNCIOS) R.cupom = false; fez.perdeu.push(ja.p); }
      else if (i.como === 'passe') fez.passe = true; else { if (ja) ja.c = Date.now(); if (!fez.motivo || fez.motivo === 'entregue') fez.motivo = i.como; }
      if (!['processando', 'aberta'].includes(i.como)) R.pend = R.pend.filter((p) => p.id !== id);
    }
    gravar(); return fez;
  }
  const chamar = async (corpo) => receber((await pedir('loja', { aparelho: passe.aparelho(), ...corpo })).itens);
  /** abre o pagamento: devolve o endereço da página segura. Vão só o código do produto, o e-mail e se usa o cupom */
  L.comprar = async (produto, onde, email, useCoupon) => {
    marcar('clicou_comprar');
    if (produto === PASSE_LOJA && onde === 'mp') return passe.comprarMp(email, useCoupon);
    const d = await pedir(onde === 'mp' ? 'mercadopago/checkout' : 'create-checkout', { productId: produto, email, useCoupon, aparelho: passe.aparelho(), pedido: pedidoDe(onde, produto, email, useCoupon), ...(produto === PASSE_LOJA && { moeda: 'BRL' }) }), u = new URL(d.url), id = d.ordem ?? d.compra;
    if (u.protocol !== 'https:' || !(onde === 'mp' ? /(^|\.)mercadopago\.com(\.br)?$/ : /(^|\.)stripe\.com$/).test(u.hostname)) throw new Error('endereco');
    if (id && produto !== PASSE_LOJA) { R.pend = [...R.pend.filter((p) => p.id !== id), { id, q: Date.now() }].slice(-8); gravar(); } passe.lembrar(email); return u.href;
  };
  /** ao voltar da página: o pagamento aprovado pode demorar uns segundos para aparecer. Sem código no endereço, vale o último que abriu */
  L.naVolta = async (id = R.pend.at(-1)?.id) => { if (!id) return { motivo: 'nao_achei' }; if ((CS.test(id) || ORD.test(id)) && !R.r[id] && !R.pend.some((p) => p.id === id)) { R.pend = [...R.pend, { id, q: Date.now() }].slice(-8); gravar(); } let f; for (let k = 0; k < 4; k++) { f = await insistir(() => chamar({ compra: id })); if (!['aberta', 'processando'].includes(f.motivo)) break; if (k < 3) await new Promise((r) => setTimeout(r, 1500)); } return f; };
  /** as moedas que vêm no passe. A compra que já chegou aqui não é pedida de novo */
  L.moedasDoPasse = (compra) => ((CS.test(compra) || ORD.test(compra)) && !R.r[compra] ? chamar({ compra }) : Promise.resolve(null));
  L.porEmail = (email, codigo) => chamar({ email, codigo });
  /** ao abrir o jogo: o Pix que faltava cair e a conferência do dia */
  L.emSilencio = async (ja = false) => {
    const fez = []; try {
      await L.pronto; const agora = Date.now(); for (const p of [...R.pend]) { let f; try { f = await chamar({ compra: p.id }); } catch (e) { if (e.message === 'calma') break; continue; } fez.push(f); if (R.pend.includes(p) && agora - p.q > 7 * DIA) { R.pend = R.pend.filter((o) => o !== p); gravar(); } }
      const velhos = Object.values(R.r).filter((o) => !o.x && (ja || !(agora - (o.c ?? 0) < DIA && o.c <= agora))).sort((a, b) => (a.c ?? 0) - (b.c ?? 0)).slice(0, 12); if (velhos.length) fez.push(await chamar({ recibos: velhos.map((o) => o.t) }));
    } catch {} return fez;   // sem internet: fica como está
  };
  return L;
}
