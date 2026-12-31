// POST /api/save-nuvem { acao, ... }: o save na nuvem. Saber o e-mail de alguém não basta para nada: ler, gravar e apagar pedem a sessão deste aparelho,
// que só nasce com o código enviado àquele e-mail. Sem sessão: 401. Sessão de outro e-mail: 403.
//   estado                              { entrou, correio, nuvem: { versao, updatedAt, resumo } | null }
//   codigo   { aparelho, email, para? } manda o código (a resposta é a mesma, exista save ou não); para: 'compras' muda só o texto do e-mail (JÁ COMPREI)
//   entrar   { aparelho, email, codigo } abre a sessão neste aparelho
//   salvar   { email, vista, dados }    vista = versão da nuvem que a pessoa viu; mudou no meio: 409 com a nova
//   carregar { email }   apagar { email }   sair
import { Falha, aparelhoDe, comErros, corpoDe, freio, origem, responder } from './_comum.js';
import { enviarCodigo, temCorreio } from './_correio.js';
import { TENTATIVAS, abrirSessao, apagarConta, contaDe, criarCodigo, esquecerCodigo, fecharSessao, gravarSave, lerSave, semSessao, sessaoDe, tentarCodigo, teto } from './_nuvem.js';
import { LIMITE, defeito, emailLimpo, resumoDe } from '../src/nuvem/formato.js';

const HORA = 3600, DIA = 86400, com = (r, biscoito) => { r.headers.append('set-cookie', biscoito); return r; }, capa = (s) => s && { versao: s.versao, updatedAt: s.updatedAt, resumo: s.resumo };
const contaDoCorpo = (q) => { const e = emailLimpo(q.email); if (!e) throw new Falha('email', 400); return [contaDe(e), e]; };
/** a conta aberta neste aparelho, e só se for a do e-mail pedido */
async function dono(req, q) { const conta = await sessaoDe(req); if (!conta) throw new Falha('sessao', 401); if (contaDoCorpo(q)[0] !== conta) throw new Falha('outro_email', 403); return conta; }
const FAZ = {
  async estado(req) { const conta = await sessaoDe(req); return responder({ entrou: !!conta, correio: temCorreio(), nuvem: conta ? capa(await lerSave(conta)) : null }); },
  async codigo(req, q) {
    const aparelho = aparelhoDe(q.aparelho), [conta, email] = contaDoCorpo(q), idioma = q.idioma === 'en' ? 'en' : 'pt', motivo = q.para === 'compras' ? 'compras' : 'nuvem'; await freio(req, 'nuvem-codigo', 4); if (!temCorreio()) { await enviarCodigo(email, '', idioma, motivo); }
    await teto(`nuvem-hora:${conta}`, 5, HORA); await teto(`nuvem-dia:${conta}`, 10, DIA); await teto('nuvem-total', 400, DIA);   // o Gmail aceita 500 envios por dia
    const c = await criarCodigo(conta, aparelho); try { await enviarCodigo(email, c, idioma, motivo); } catch (e) { await esquecerCodigo(conta, aparelho); throw e; } return responder({ enviado: true });
  },
  async entrar(req, q) {
    const aparelho = aparelhoDe(q.aparelho), [conta] = contaDoCorpo(q); await freio(req, 'nuvem-entrar', 10); if (typeof q.codigo !== 'string' || !/^\d{6}$/.test(q.codigo)) throw new Falha('codigo', 400);
    await teto(`nuvem-tenta:${conta}`, TENTATIVAS * 6, DIA); const r = await tentarCodigo(conta, aparelho, q.codigo); if (r !== 1) throw new Falha(r === 0 ? 'vencido' : 'codigo', 403);
    return com(responder({ entrou: true, correio: true, nuvem: capa(await lerSave(conta)) }), await abrirSessao(req, conta));
  },
  async salvar(req, q) {
    const conta = await dono(req, q); await teto(`nuvem-salva:${conta}`, 60, HORA); if (q.vista !== null && !(typeof q.vista === 'string' && q.vista.length < 60)) throw new Falha('formato', 400);
    const ruim = defeito(q.dados); if (ruim) { console.error('nuvem: save recusado em', ruim); throw new Falha('save_invalido', 422); } if (Buffer.byteLength(JSON.stringify(q.dados)) > LIMITE) throw new Falha('grande', 413);
    const s = await gravarSave(conta, q.vista, q.dados, resumoDe(q.dados)); return s ? responder({ nuvem: capa(s) }) : responder({ erro: 'mudou', nuvem: capa(await lerSave(conta)) }, 409);
  },
  async carregar(req, q) { const s = await lerSave(await dono(req, q)); if (!s) throw new Falha('vazia', 404); return responder({ nuvem: capa(s), dados: s.dados }); },
  async apagar(req, q) { await apagarConta(await dono(req, q)); return com(responder({ apagado: true }), semSessao(req)); },
  async sair(req) { return com(responder({ entrou: false }), await fecharSessao(req, await sessaoDe(req))); },
};
export const POST = comErros(async (req) => { origem(req); await freio(req, 'nuvem', 40); const q = await corpoDe(req, LIMITE * 2); if (typeof q.acao !== 'string' || !Object.hasOwn(FAZ, q.acao)) throw new Falha('falta', 400); return FAZ[q.acao](req, q); });
