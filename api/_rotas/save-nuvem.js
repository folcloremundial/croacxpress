// POST /api/save-nuvem { acao, ... }: o save na nuvem. Saber o e-mail de alguém não basta para nada: ler, gravar e apagar pedem a sessão deste aparelho,
// que só nasce com o código enviado àquele e-mail. Sem sessão: 401. Sessão de outro e-mail: 403.
//   estado                              { entrou, correio, nuvem: { versao, updatedAt, resumo } | null }
//   codigo   { aparelho, email, para? } manda o código (a resposta é a mesma, exista save ou não); para: 'compras' muda só o texto do e-mail (JÁ COMPREI)
//   entrar   { aparelho, email, codigo } abre a sessão neste aparelho
//   salvar   { email, vista, dados }    vista = versão da nuvem que a pessoa viu; mudou no meio: 409 com a nova
//            de = versão que este aparelho gravou ou trouxe; passe, recibos = os selos dele; app = a assinatura do jogo. O anti-trapaça (api/_trapaca.js) confere
//   trato    { aparelho, app }          o que o Croac tem a dizer a esta conta; viu { email }: a pessoa viu o aviso
//   flagra   { email, aparelho, tipo, prova, app } a guarda do jogo viu algo impossível: o servidor refaz a conta
//   carregar { email }   apagar { email }   sair
import { Falha, aparelhoDe, comErros, corpoDe, freio, origem, responder } from '../_comum.js';
import { enviarCodigo, temCorreio } from '../_correio.js';
import { abrirSessao, apagarConta, contaDe, criarCodigo, esquecerCodigo, fecharSessao, gravarSave, lerSave, semSessao, sessaoDe, teto, usarCodigo } from '../_nuvem.js';
import { jogoOficial } from '../_selo.js';
import { anotar, moedasCompradas, perdoar, situacao, temPasse, viu } from '../_trapaca.js';
import { confirmar, julgarSave, pagos } from '../../src/security/julgamento.js';
import { LIMITE, defeito, emailLimpo, resumoDe } from '../../src/nuvem/formato.js';

const HORA = 3600, DIA = 86400, com = (r, biscoito) => { r.headers.append('set-cookie', biscoito); return r; }, capa = (s) => s && { versao: s.versao, updatedAt: s.updatedAt, resumo: s.resumo };
const contaDoCorpo = (q) => { const e = emailLimpo(q.email); if (!e) throw new Falha('email', 400); return [contaDe(e), e]; };
/** a conta aberta neste aparelho, e só se for a do e-mail pedido */
async function dono(req, q) { const conta = await sessaoDe(req); if (!conta) throw new Falha('sessao', 401); if (contaDoCorpo(q)[0] !== conta) throw new Falha('outro_email', 403); return conta; }
const FAZ = {
  async estado(req) { const conta = await sessaoDe(req); return responder({ entrou: !!conta, correio: temCorreio(), nuvem: conta ? capa(await lerSave(conta)) : null }); },
  async codigo(req, q) {
    const aparelho = aparelhoDe(q.aparelho), [conta, email] = contaDoCorpo(q), idioma = q.idioma === 'en' ? 'en' : 'pt', motivo = q.para === 'compras' ? 'compras' : 'nuvem'; await freio(req, 'nuvem-codigo', 4); await freio(req, 'nuvem-codigo-hora', 15, { seg: HORA }); await freio(req, 'nuvem-codigo-dia', 40, { seg: DIA }); if (!temCorreio()) { await enviarCodigo(email, '', idioma, motivo); }
    await teto(`nuvem-hora:${conta}`, 5, HORA); await teto(`nuvem-dia:${conta}`, 10, DIA); await teto('nuvem-total', 400, DIA);   // o Gmail aceita 500 envios por dia
    const c = await criarCodigo(conta, aparelho); try { await enviarCodigo(email, c, idioma, motivo); } catch (e) { await esquecerCodigo(conta, aparelho); throw e; } return responder({ enviado: true });
  },
  async entrar(req, q) {
    const aparelho = aparelhoDe(q.aparelho), [conta] = contaDoCorpo(q); await freio(req, 'nuvem-entrar', 10); if (typeof q.codigo !== 'string' || !/^\d{6}$/.test(q.codigo)) throw new Falha('codigo', 400);
    await usarCodigo(req, conta, aparelho, q.codigo);
    return com(responder({ entrou: true, correio: true, nuvem: capa(await lerSave(conta)) }), await abrirSessao(req, conta));
  },
  async salvar(req, q) {
    const conta = await dono(req, q); await teto(`nuvem-salva:${conta}`, 60, HORA); if (q.vista !== null && !(typeof q.vista === 'string' && q.vista.length < 60)) throw new Falha('formato', 400);
    const ruim = defeito(q.dados); if (ruim) { console.error('nuvem: save recusado em', ruim); throw new Falha('save_invalido', 422); } if (Buffer.byteLength(JSON.stringify(q.dados)) > LIMITE) throw new Falha('grande', 413);
    const antes = await lerSave(conta), continua = !!antes && !antes.rasgado && typeof q.de === 'string' && q.de === antes.versao, app = jogoOficial(q.app), ids = await moedasCompradas(q.recibos), ja = new Set(antes?.recibos ?? []), soma = (l) => l.reduce((n, c) => n + c.m, 0);
    const passe = app !== false || !pagos(q.dados).length || await temPasse(q.passe, emailLimpo(q.email));   // capítulo pago só é conferido quando o jogo também não é o oficial: duas provas, nunca uma
    const V = julgarSave({ antes, novo: q.dados, continua, compradas: soma(ids.filter((c) => !ja.has(c.id))), todas: soma(ids), passe });
    const s = await gravarSave(conta, q.vista, V.dados, resumoDe(V.dados), { ancora: V.ancora, recibos: [...new Set([...ja, ...ids.map((c) => c.id)])].slice(-200) }); if (!s) return responder({ erro: 'mudou', nuvem: capa(await lerSave(conta)) }, 409);
    if (!V.trapaca) return responder({ nuvem: capa(s) });
    const { tipo, levou, tirar } = V.trapaca; await anotar(conta, tipo, { aparelho: aparelhoDe(q.aparelho), levou, tirar, app }); return responder({ nuvem: capa(s), corrige: { levou, tirar }, trato: await situacao(conta, q.aparelho) });
  },
  /** castigo liberado pelo dono: sai quando a conta volta pelo jogo oficial */
  async trato(req, q) { const conta = await sessaoDe(req); if (!conta) return responder({ trato: null }); let t = await situacao(conta, aparelhoDe(q.aparelho)); if (t.castigo && t.solto && jogoOficial(q.app) === true) { await perdoar(conta); t = { ...t, castigo: false, solto: false, pend: null, voltou: true }; } return responder({ trato: t }); },
  async viu(req, q) { await viu(await dono(req, q)); return responder({ certo: true }); },
  async flagra(req, q) {
    const conta = await dono(req, q), aparelho = aparelhoDe(q.aparelho); await teto(`flagra:${conta}`, 12, HORA); const tipo = typeof q.tipo === 'string' ? confirmar(q.tipo, q.prova) : null;
    if (tipo) await anotar(conta, tipo, { aparelho, levou: tipo === 'moedas' ? Math.min(1e6, q.prova.para - q.prova.de) : 0, app: jogoOficial(q.app) }); return responder({ confirmado: tipo, trato: tipo ? await situacao(conta, aparelho) : null });
  },
  async carregar(req, q) { const s = await lerSave(await dono(req, q)); if (!s) throw new Falha('vazia', 404); if (s.rasgado) { console.error('nuvem: save sem o nosso lacre'); throw new Falha('save_invalido', 422); } return responder({ nuvem: capa(s), dados: s.dados }); },
  async apagar(req, q) { await apagarConta(await dono(req, q)); return com(responder({ apagado: true }), semSessao(req)); },
  async sair(req) { return com(responder({ entrou: false }), await fecharSessao(req, await sessaoDe(req))); },
};
export const POST = comErros(async (req) => { origem(req); await freio(req, 'nuvem', 40); const q = await corpoDe(req, LIMITE * 2); if (typeof q.acao !== 'string' || !Object.hasOwn(FAZ, q.acao)) throw new Falha('falta', 400); return FAZ[q.acao](req, q); });
