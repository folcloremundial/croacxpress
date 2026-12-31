// Passe de presente: os e-mails de VIP_EMAILS (na Vercel, separados por vírgula) recebem o passe pelo JÁ COMPREI, sem compra.
// A lista só existe no servidor. Tirou o e-mail dela: o passe sai na próxima conferência do dia.
import { createHash } from 'node:crypto';
const normal = (e) => String(e ?? '').trim().toLowerCase(), codigo = (e) => `vip_${createHash('sha256').update(`croacxpress-vip|${e}`).digest('hex').slice(0, 40)}`;
// aceita a lista como as pessoas colam: entre aspas, uma por linha, "Nome <e-mail>" e com os espaços invisíveis que vêm de mensagens
const lista = () => (process.env.VIP_EMAILS ?? '').replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '').split(/[,;\s]+/).map((e) => normal(e).replace(/^["'<([]+|["'>)\].]+$/g, '')).filter((e) => /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]{2,}$/.test(e));
/** a mesma caixa de correio: no Gmail, pontos e o que vem depois do + não mudam quem recebe (e o código já provou que a caixa é da pessoa) */
const caixa = (e) => { const [, q, d] = normal(e).match(/^(.+)@(gmail|googlemail)\.com$/) ?? []; return d ? `${q.split('+')[0].replaceAll('.', '')}@gmail.com` : normal(e); };
export const VIP = /^vip_[0-9a-f]{40}$/;
/** o código do presente deste e-mail, ou null */
export const vipDoEmail = (e) => { const c = caixa(e), dela = lista().find((v) => caixa(v) === c); return dela ? codigo(dela) : null; };
/** na conferência do dia: esse código ainda é de alguém da lista? */
export const porVip = (id) => ({ id, como: lista().some((e) => codigo(e) === id) ? 'pago' : null });
