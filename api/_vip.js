// Passe de presente: os e-mails de VIP_EMAILS (na Vercel, separados por vírgula) recebem o passe pelo JÁ COMPREI, sem compra.
// A lista só existe no servidor. Tirou o e-mail dela: o passe sai na próxima conferência do dia.
import { createHash } from 'node:crypto';
const normal = (e) => String(e ?? '').trim().toLowerCase(), codigo = (e) => `vip_${createHash('sha256').update(`croacxpress-vip|${e}`).digest('hex').slice(0, 40)}`;
const lista = () => (process.env.VIP_EMAILS ?? '').split(/[,;\s]+/).map(normal).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e));
export const VIP = /^vip_[0-9a-f]{40}$/;
/** o código do presente deste e-mail, ou null */
export const vipDoEmail = (e) => (lista().includes(normal(e)) ? codigo(normal(e)) : null);
/** na conferência do dia: esse código ainda é de alguém da lista? */
export const porVip = (id) => ({ id, como: lista().some((e) => codigo(e) === id) ? 'pago' : null });
