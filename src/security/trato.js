// A conversa do jogo com o anti-trapaça do servidor (api/_trapaca.js). Só existe para quem está na conta da nuvem. Sem internet ou sem conta, nada aqui pune
// ninguém: fica o Carteiro Bravo de sempre (telaTrava.js), e recarregar volta ao último progresso honesto.
export const temConta = () => { try { return !!JSON.parse(localStorage.getItem('croacxpress-nuvem'))?.e; } catch { return false; } };
const nuvem = async () => (await import('../nuvem/nuvem.js')).criarNuvem(), ESPERA = (ms) => new Promise((f) => setTimeout(f, ms, null));
/** os tipos que o servidor sabe conferir. O resto (relógio, save rasgado, cópia do site) só fecha o jogo, sem marcar a conta: pode ter outra explicação */
const CONFERE = new Set(['moedas', 'velocidade', 'teleporte', 'pulo', 'hitbox']);
/** a guarda pegou: o servidor refaz a conta. true: confirmado, e o Croac fala quando o jogo abrir de novo */
export async function denunciar(tipo, prova) { if (!CONFERE.has(tipo) || !prova || !temConta()) return false; try { return await Promise.race([nuvem().then((n) => n.flagra(tipo, prova)), ESPERA(8000)]) === true; } catch { return false; } }
/** ao abrir: { c, pend, castigo, solto, voltou } ou null (sem conta, sem internet ou sessão vencida: nada muda) */
export async function saber() { if (!temConta()) return null; try { const N = await nuvem(), t = await N.trato(); return t && { ...t, viu: () => N.viu().catch(() => {}) }; } catch { return null; } }

/** o save sem o que foi trapaceado: as moedas e o que foi "comprado" com elas. O que veio de compra de verdade (moedasP, recibos, passe) nunca entra aqui */
export function semTrapaca(d, { levou = 0, tirar = {} }) {
  const s = { ...d, moedas: Math.max(0, (d.moedas ?? 0) - levou) }; for (const onde of ['skins', 'casas', 'folhas']) if (tirar[onde]?.length) { s[onde] = { ...s[onde] }; for (const id of tirar[onde]) if (s[onde][id] === 'moedas') delete s[onde][id]; }
  if (s.fantasia && tirar.skins?.includes(s.fantasia)) s.fantasia = null; if (tirar.casas?.includes(s.moradia)) s.moradia = 'pedra'; if (tirar.folhas?.includes(s.folha)) s.folha = 'taioba'; return s;
}
export const RECUSAS = ['HOJE NÃO, OBRIGADO. VOLTE QUANDO PARAR DE CHOVER.', 'ESSA CARTA ESTÁ PINGANDO! VOU ESPERAR O PRÓXIMO CARTEIRO.', 'COM O QUEPE DESSE JEITO? AJEITA ELE PRIMEIRO.', 'DEIXA NO CORREIO MESMO. O MEU TAPETE É NOVO.'];
