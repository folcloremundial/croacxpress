// O envio do código por e-mail. Vale o primeiro que estiver configurado na Vercel:
//   SMTP_USER + SMTP_PASS (no Gmail, uma "senha de app"; SMTP_HOST, SMTP_PORT e SMTP_FROM só se não for o Gmail)
//   RESEND_API_KEY + RESEND_FROM (o Resend só entrega a qualquer pessoa com domínio próprio verificado)
import { Falha } from './_comum.js';
const E = process.env, v = (k) => E[k]?.trim() || null;
const qual = () => (v('SMTP_USER') && v('SMTP_PASS') ? 'smtp' : v('RESEND_API_KEY') && v('RESEND_FROM') ? 'resend' : null);
export const temCorreio = () => !!qual();
/** idioma: 'pt' (sempre que não vier 'en') ou 'en', o que a pessoa escolheu no jogo. para: 'nuvem' (save na nuvem) ou 'compras' (JÁ COMPREI) */
export async function enviarCodigo(para, codigo, idioma = 'pt', motivo = 'nuvem') {
  const tipo = qual(); if (!tipo) { console.error('correio: cadastre SMTP_USER e SMTP_PASS, ou RESEND_API_KEY e RESEND_FROM, para ligar o save na nuvem'); throw new Falha('sem_correio', 503); }
  const en = idioma === 'en', assunto = en ? `${codigo} is your CroacXpress code` : `${codigo} é o seu código do CroacXpress`;
  const compras = motivo === 'compras', usa = en ? (compras ? 'bring your purchases back to this device' : 'use the cloud save') : (compras ? 'trazer as suas compras de volta para este aparelho' : 'usar o save na nuvem');
  const fim = en ? (compras ? 'without the code, nobody gets your purchases.' : 'without the code, nobody gets in.') : (compras ? 'sem o código, ninguém recebe as suas compras.' : 'sem o código, ninguém entra.');
  const texto = en ? `Your CroacXpress code is ${codigo}\n\nEnter it in the game to ${usa}. It is valid for 10 minutes and only works on the device that asked for it.\n\nDo not share this code with anyone. If you did not ask for it, ignore this email: ${fim}\n` : `Seu código do CroacXpress é ${codigo}\n\nDigite no jogo para ${usa}. Ele vale por 10 minutos e só serve no aparelho que pediu.\n\nNão passe este código a ninguém. Se não foi você que pediu, ignore este e-mail: ${fim}\n`;
  try {
    if (tipo === 'resend') { const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(9000), headers: { authorization: `Bearer ${v('RESEND_API_KEY')}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: v('RESEND_FROM'), to: [para], subject: assunto, text: texto }) }); if (!r.ok) throw new Error(`resend ${r.status}`); return; }
    const { createTransport } = await import('nodemailer'), host = v('SMTP_HOST') ?? 'smtp.gmail.com', port = Number(v('SMTP_PORT') ?? 465), daqui = host === '127.0.0.1';   // sem cifra só na bancada
    await createTransport({ host, port, secure: port === 465, requireTLS: port !== 465 && !daqui, ignoreTLS: daqui, auth: { user: v('SMTP_USER'), pass: v('SMTP_PASS').replace(host === 'smtp.gmail.com' ? /\s+/g : /$^/, '') }, connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 9000, disableFileAccess: true, disableUrlAccess: true }).sendMail({ from: { name: 'CroacXpress', address: v('SMTP_FROM') ?? v('SMTP_USER') }, to: { name: '', address: para }, subject: assunto, text: texto });
  } catch (e) { console.error('correio: não enviou', e?.code ?? e?.message ?? 'erro'); throw new Falha('correio', 502); }   // o motivo fica no registro, sem o endereço da pessoa
}
