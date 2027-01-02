// O save na nuvem, do lado do aparelho. Quem decide é o servidor (api/_rotas/save-nuvem.js): aqui só se pede. A sessão mora num cookie que a página não lê.
// O automático continua no aparelho; a nuvem só muda quando a pessoa toca em SALVAR.
import { CAMPOS, defeito, resumoDe } from './formato.js';
import { assinatura } from './assinatura.js';
const LUGAR = 'croacxpress-nuvem';   // { a: código deste aparelho, e: último e-mail confirmado, v: versão da nuvem que este aparelho gravou ou trouxe }
export function criarNuvem() {
  let R = {}; try { const o = JSON.parse(localStorage.getItem(LUGAR)); if (o && typeof o === 'object') R = o; } catch {}
  const guarda = () => { try { localStorage.setItem(LUGAR, JSON.stringify(R)); } catch {} }, N = { nuvem: null, entrou: false, correio: true };
  const aparelho = () => { if (typeof R.a !== 'string') { R.a = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); guarda(); } return R.a; };
  async function pedir(acao, corpo) {
    let r, d; try { r = await fetch('/api/save-nuvem', { method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(20000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao, ...corpo }) }); d = await r.json(); } catch { throw new Error('rede'); }
    if ('nuvem' in d) N.nuvem = d.nuvem; if (!r.ok) { if (r.status === 401 || d.erro === 'outro_email') N.entrou = false; throw new Error(d.erro ?? 'rede'); } return d;
  }
  N.email = () => (typeof R.e === 'string' ? R.e : '');
  N.estado = async () => { const d = await pedir('estado'); N.correio = d.correio; N.entrou = d.entrou && !!N.email(); return N; };
  N.codigo = (email) => pedir('codigo', { aparelho: aparelho(), email, idioma: globalThis.window?.__idioma?.lang ?? 'pt' });
  N.entrar = async (email, codigo) => { await pedir('entrar', { aparelho: aparelho(), email, codigo }); if (R.e !== email) delete R.v; R.e = email; guarda(); N.entrou = true; };
  /** a nuvem tem um save que não saiu deste aparelho nem veio para ele? */
  N.estranha = () => !!N.nuvem && N.nuvem.versao !== R.v;
  N.salvar = async (salvo, { passe, recibos } = {}) => { const dados = Object.fromEntries(Object.entries(salvo).filter(([k]) => Object.hasOwn(CAMPOS, k))); const d = await pedir('salvar', { aparelho: aparelho(), email: N.email(), vista: N.nuvem?.versao ?? null, de: R.v, dados, passe, recibos, app: await assinatura() }); R.v = N.nuvem.versao; guarda(); return d; };
  // o anti-trapaça (src/security/trato.js)
  N.trato = async () => (await pedir('trato', { aparelho: aparelho(), app: await assinatura() })).trato; N.viu = () => pedir('viu', { email: N.email() });
  N.flagra = async (tipo, prova) => !!(await pedir('flagra', { aparelho: aparelho(), email: N.email(), tipo, prova, app: await assinatura() })).confirmado;
  /** traz o save e confere de novo aqui antes de deixar trocar o do aparelho */
  N.carregar = async () => { const { dados } = await pedir('carregar', { email: N.email() }); if (defeito(dados)) throw new Error('save_invalido'); return dados; };
  N.trouxe = () => { R.v = N.nuvem.versao; guarda(); };
  const esquece = () => { N.entrou = false; N.nuvem = null; delete R.e; delete R.v; guarda(); };
  N.apagar = async () => { await pedir('apagar', { email: N.email() }); esquece(); }; N.sair = async () => { await pedir('sair'); esquece(); };
  return N;
}
export { resumoDe };
