// O Passe Completo no aparelho: quem libera é o servidor (sapo/api), depois de perguntar à Stripe ou ao Mercado Pago. Aqui só se guarda o selo que ele devolveu, assinado por ele e
// conferido com a chave pública que veio no jogo: resposta trocada na rede ou selo escrito à mão não abrem nada. Fica com a
// mesma assinatura do save (js/integridade.js), num lugar à parte: NOVO JOGO apaga a partida, nunca a compra.
// Sem internet o passe continua valendo. Com internet, ele é conferido de novo uma vez por dia; só um "não" claro da Stripe tira o passe.
import { guardarPasse, lerPasse } from '../../js/integridade.js';
import { MOEDAS, PASSE_LIVRE, PRECOS, PRODUTO } from '../config/passe.js';
import { marcar } from '../../js/metrica.js';

// a chave pública entra no build (construir.mjs). Rodando pelos arquivos soltos (bancada) ela não existe, e aí basta o formato
const NA_BANCADA = typeof __CHAVE_PASSE__ === 'undefined', CHAVE = NA_BANCADA ? null : __CHAVE_PASSE__, de64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
let publica = null;
/** o selo é do servidor, deste produto e deste aparelho? */
export async function seloCerto(token, aparelho, versao = 'P2', produto = PRODUTO) {
  if (NA_BANCADA) return true; if (!CHAVE) return false;
  try {
    const [v, d, m, ...mais] = token.split('.'); if (v !== versao || mais.length) return false; const o = JSON.parse(new TextDecoder().decode(de64(d))); if (o.p !== produto || o.a !== aparelho) return false;
    publica ??= await crypto.subtle.importKey('jwk', CHAVE, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, publica, de64(m), new TextEncoder().encode(`${v}.${d}`));
  } catch { return false; }
}
const EMAIL = 'croacxpress-email', DIA = 864e5, TESTE = 'croacxpress-passe-teste', BRASIL = /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Maceio|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Noronha|Eirunepe)$/;
const EURO = 'AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' '), FORA_DO_EURO = /London|Zurich|Stockholm|Oslo|Copenhagen|Warsaw|Prague|Budapest|Bucharest|Moscow|Istanbul|Kiev|Kyiv|Belgrade|Minsk/;
/** BRL, USD ou EUR, pelo relógio e pelo idioma do aparelho. É só o palpite: a pessoa troca na tela */
export function moedaDaqui(idioma = navigator.language, fuso = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') {
  const [l, ...r] = (idioma ?? '').split('-'), pais = r.find((p) => /^[A-Za-z]{2}$/.test(p))?.toUpperCase();
  if (BRASIL.test(fuso) || pais === 'BR') return 'BRL'; if (EURO.includes(pais) || (/^Europe\//.test(fuso) && !FORA_DO_EURO.test(fuso) && pais !== 'GB')) return 'EUR'; return l === 'pt' && !pais ? 'BRL' : 'USD';
}
export const escrever = (valor, moeda) => new Intl.NumberFormat(globalThis.window?.__idioma?.lang === 'en' ? 'en-US' : 'pt-BR', { style: 'currency', currency: moeda }).format(valor / 100).replace(/\s/g, ' ').replace(/^R\$(?=\d)/, 'R$ ');

export async function pedir(rota, corpo) {
  const r = await fetch(`/api/${rota}`, { cache: 'no-store', signal: AbortSignal.timeout(20000), ...(corpo && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }) }), d = await r.json();
  if (!r.ok) throw new Error(d?.erro ?? 'rede'); return d;
}

/** na volta do pagamento a internet pode falhar bem nessa hora: tenta de novo, cada vez esperando mais (uns 30 segundos ao todo). Só desiste na hora
 *  quando a resposta não muda tentando. Acabaram as tentativas: 'guardada', porque a compra fica anotada e é conferida sozinha depois */
const SEM_VOLTA = new Set(['sessao', 'ordem', 'compra', 'aparelho', 'formato', 'endereco', 'sem_chave', 'mp_desligado', 'modo_teste']);
export const PAUSAS = [1500, 2500, 4000, 8000, 12000];
export async function insistir(f) { for (let k = 0; ; k++) try { return await f(); } catch (e) { if (SEM_VOLTA.has(e.message)) throw e; if (k >= PAUSAS.length) throw new Error('guardada'); await new Promise((r) => setTimeout(r, PAUSAS[k])); } }
/** o mesmo número enquanto for a mesma compra: dois toques no botão, ou voltar e tocar de novo, abrem a MESMA página de pagamento, nunca duas */
const pedidos = new Map();
export function pedidoDe(...compra) { const k = compra.join('|'), agora = Date.now(); let p = pedidos.get(k); if (!p || agora - p.q > 18e5) pedidos.set(k, (p = { q: agora, id: [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('') })); return p.id; }

/** aberto: true na bancada de testes. doSave: a cópia do passe que veio no save, para quando o lugar próprio sumir */
export function criarPasse({ aberto = false, doSave = null } = {}) {
  let R = lerPasse() ?? (doSave && typeof doSave.t === 'string' ? { ...doSave } : {}); const P = {}, bom = (o) => o && typeof o.t === 'string' && /^P[12]\./.test(o.t); let certo = false;
  const gravar = () => guardarPasse(R), teste = () => { try { return !!window.__pontos && localStorage.getItem(TESTE) === '1'; } catch { return false; } };
  const aparelho = () => { if (!R.a) { R.a = crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); gravar(); } return R.a; };
  P.completo = () => PASSE_LIVRE || aberto || certo || teste();
  /** a assinatura do selo guardado, conferida ao abrir */
  P.pronto = (async () => { if (bom(R)) certo = await seloCerto(R.t, R.a); })();
  // o último e-mail que achou ou abriu uma compra, para não digitar de novo. Fica só neste aparelho, fora do save
  P.emailSalvo = () => { try { return localStorage.getItem(EMAIL) ?? ''; } catch { return ''; } }; const lembrar = (e) => { try { localStorage.setItem(EMAIL, e.trim().slice(0, 200)); } catch {} };
  /** resposta "pago": só vale com o selo bem assinado */
  const aceitar = async (d, mais) => { if (!bom({ t: d.token }) || !(await seloCerto(d.token, R.a))) return false; R = { a: R.a, t: d.token, c: Date.now(), ...mais }; certo = true; gravar(); return true; };
  P.lembrar = lembrar; P.aparelho = () => aparelho();
  /** o código da compra escrito no selo guardado, ou null. Sem conferir nada: quem confere é o servidor */
  P.compra = () => { try { return JSON.parse(new TextDecoder().decode(de64(R.t.split('.')[1]))).s ?? null; } catch { return null; } };
  P.dados = () => (R.a ? { ...R } : undefined);   // vai junto no save
  P.trocarTeste = () => { if (window.__pontos) localStorage.setItem(TESTE, teste() ? '0' : '1'); };   // só no app de teste
  P.emTeste = teste; 
  P.precos = () => pedir('create-checkout').then((d) => Object.fromEntries(MOEDAS.map((m) => [m, d.precos[m]])));
  P.previsto = (m) => ({ moeda: m, valor: PRECOS[m] });
  P.comprar = async (moeda) => { marcar('clicou_comprar'); const { url, compra } = await pedir('create-checkout', { productId: PRODUTO, moeda, aparelho: aparelho(), pedido: pedidoDe('stripe', PRODUTO, moeda) }), u = new URL(url); if (u.protocol !== 'https:' || !/(^|\.)stripe\.com$/.test(u.hostname)) throw new Error('endereco'); if (typeof compra === 'string') anotar(compra); return u.href; };
  // Mercado Pago: o código da compra fica guardado antes de sair, porque quem paga por Pix nem sempre volta pelo botão da página
  P.comprarMp = async (email, useCoupon = false) => { marcar('clicou_comprar'); const { url, ordem } = await pedir('mercadopago/checkout', { productId: PRODUTO, email, useCoupon, aparelho: aparelho(), pedido: pedidoDe('mp', PRODUTO, email, useCoupon) }), u = new URL(url); if (u.protocol !== 'https:' || !/(^|\.)mercadopago\.com(\.br)?$/.test(u.hostname)) throw new Error('endereco'); R.o = { id: ordem, q: Date.now() }; gravar(); lembrar(email); return u.href; };
  P.precoMp = () => ({ moeda: 'BRL', valor: PRECOS.BRL });
  // Stripe: a compra também fica anotada antes de sair (até 4, por 3 dias). Pagou e fechou a aba, ou a internet caiu na volta: o jogo confere sozinho
  const pendentes = () => [...(typeof R.p === 'string' ? [{ id: R.p, q: R.q ?? Date.now() }] : []), ...(Array.isArray(R.ps) ? R.ps.filter((o) => typeof o?.id === 'string' && Number.isFinite(o.q)) : [])];
  const guardarPendentes = (l) => { delete R.p; if (l.length) R.ps = l.slice(-4); else delete R.ps; gravar(); }, anotar = (id) => { const l = pendentes(); guardarPendentes([...l.filter((o) => o.id !== id), l.find((o) => o.id === id) ?? { id, q: Date.now() }]); };
  /** há compra aberta ou paga que ainda não foi confirmada */
  P.pendente = () => !certo && (pendentes().length > 0 || !!R.o);
  const receberMp = async (d, ordem) => {
    if (d.pago) return (await aceitar(d, { l: 'mp' })) ? 'pago' : 'selo';
    if (ordem && d.motivo === 'processando' && R.o?.id !== ordem) { R.o = { id: ordem, q: Date.now() }; gravar(); }
    else if (ordem && R.o?.id === ordem && (['cancelado', 'devolvido', 'nao_achei'].includes(d.motivo) || (d.motivo !== 'processando' && Date.now() - R.o.q > 3 * DIA))) { delete R.o; gravar(); } return d.motivo ?? 'nao_achei';
  };
  /** sem código no endereço de volta, vale o que ficou guardado */
  P.porOrdem = async (id = R.o?.id) => (id ? receberMp(await pedir('mercadopago/verify', { aparelho: aparelho(), order_id: id }), id) : 'nao_achei');
  /** ao voltar da página: o pagamento aprovado pode demorar uns segundos para aparecer na consulta */
  P.naVolta = async (id = R.o?.id, como = '') => { let r; for (let k = 0; k < 4; k++) { r = await insistir(() => P.porOrdem(id)); if (como !== 'aprovado' || !['aberta', 'processando'].includes(r)) break; if (k < 3) await new Promise((f) => setTimeout(f, 1500)); } return r === 'aberta' && como === 'recusado' ? 'recusado' : r; };
  const receber = async (d, sessao) => {
    if (d.pago) return (await aceitar(d)) ? 'pago' : 'selo';
    if (sessao) { if (d.motivo === 'processando') anotar(sessao); else { const o = pendentes().find((x) => x.id === sessao); if (o && (['devolvido', 'valor'].includes(d.motivo) || Date.now() - o.q > 3 * DIA)) guardarPendentes(pendentes().filter((x) => x !== o && x.id !== sessao)); } } return d.motivo ?? 'nao_achei';
  };
  P.porSessao = async (id) => receber(await pedir('verify-purchase', { aparelho: aparelho(), session_id: id }), id);
  /** voltou da Stripe: anota a compra antes de perguntar, e insiste se a internet falhar */
  P.naVoltaStripe = async (id) => { if (!/^cs_(test|live)_[A-Za-z0-9]{10,250}$/.test(id)) return 'sessao'; anotar(id); return insistir(() => P.porSessao(id)); };
  /** procura nas duas lojas. Loja sem chave conta como "não achei"; loja fora do ar só importa se a outra também não achar */
  P.porEmail = async (email, codigo) => {
    const lojas = [async () => receber(await pedir('verify-purchase', { aparelho: aparelho(), email, codigo })), async () => receberMp(await pedir('mercadopago/verify', { aparelho: aparelho(), email, codigo }))], disse = [], erros = [];
    for (const f of lojas) try { const r = await f(); if (r === 'pago') { lembrar(email); return r; } disse.push(r); } catch (e) { if (!['sem_chave', 'mp_desligado'].includes(e.message)) erros.push(e); }
    const util = disse.find((r) => r !== 'nao_achei'); if (util) lembrar(email); if (!util && erros.length) throw erros[0]; return util ?? 'nao_achei';
  };
  /** o save na nuvem confirmou este e-mail neste aparelho: se ele for VIP, o passe vem junto. true quando acabou de chegar */
  P.presente = async (email) => { if (P.completo()) return false; try { const r = await receber(await pedir('verify-purchase', { aparelho: aparelho(), email, presente: true })); if (r === 'pago') lembrar(email); return r === 'pago'; } catch { return false; } };
  /** JÁ COMPREI: o código de 6 números vai para o e-mail (o mesmo envio do save na nuvem, com o texto das compras) */
  P.pedirCodigo = (email) => pedir('save-nuvem', { acao: 'codigo', aparelho: aparelho(), email, idioma: globalThis.window?.__idioma?.lang ?? 'pt', para: 'compras' });
  /** ao abrir o jogo: o boleto que faltava cair, ou a conferência do dia. Devolve 'pago' quando um passe acabou de chegar */
  P.emSilencio = async () => {
    try {
      await P.pronto; if (!bom(R)) { let r = null; for (const o of pendentes()) { try { r = await P.porSessao(o.id); } catch { r = null; } if (r === 'pago') break; } return r !== 'pago' && R.o ? ((await P.porOrdem()) === 'pago' ? 'pago' : r) : r; } if (certo && Date.now() - (R.c ?? 0) < DIA && R.c <= Date.now()) return null;
      const mp = R.l === 'mp', antes = certo, d = await pedir(mp ? 'mercadopago/verify' : 'verify-purchase', { aparelho: aparelho(), token: R.t }); if (d.pago) { const r = await (mp ? receberMp : receber)(d); return r === 'pago' && !antes ? 'voltou' : null; } if (['selo', 'devolvido', 'nao_achei', 'valor'].includes(d.motivo)) { R = { a: R.a }; certo = false; gravar(); return 'perdeu'; }
    } catch {} return null;   // sem internet, ou a loja fora do ar: fica como está
  };
  if (bom(R) && !lerPasse()) gravar();
  return P;
}
