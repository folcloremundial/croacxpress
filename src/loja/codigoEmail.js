// JÁ COMPREI com código (loja e passe): o servidor só traz as compras de um e-mail com o código de 6 números que ele manda para aquele
// e-mail (o mesmo envio do save na nuvem). Este pedaço cuida do campo: e-mail → código → de volta ao e-mail. A tela só pergunta em que
// passo está (C.para: o e-mail que recebeu o código, ou null) e mostra os textos daqui.
export const RECADOS = {
  pede_codigo: 'ENVIE O CÓDIGO DO SEU E-MAIL PARA CONTINUAR.', codigo: 'CÓDIGO ERRADO. CONFIRA OS SEIS NÚMEROS.', vencido: 'ESTE CÓDIGO VENCEU OU JÁ FOI TENTADO DEMAIS. PEÇA OUTRO.',
  sem_correio: 'O ENVIO DE E-MAIL AINDA NÃO FOI LIGADO. TENTE MAIS TARDE.', correio: 'O E-MAIL NÃO SAIU. CONFIRA O ENDEREÇO E TENTE DE NOVO.', nuvem_fora: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.',
  // antes caíam todos em "O CORREIO NÃO RESPONDEU" (vídeo de 30/12): cada um agora diz o que fazer
  selo: 'ACHEI A COMPRA, MAS ESTE APARELHO ESTÁ COM O JOGO ANTIGO. FECHE E ABRA O JOGO E TENTE DE NOVO.', stripe_fora: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.', stripe_recusou: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.',
  mp_fora: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.', mp_recusou: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.', caderno_fora: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.', interno: 'A LOJA NÃO RESPONDEU AGORA. TENTE DAQUI A POUCO.',
  endereco: 'ABRA O JOGO PELO CROACXPRESS.COM.BR PARA RECUPERAR.',
};
export const PEDE_CODIGO = 'DIGITE O CÓDIGO DE 6 NÚMEROS QUE ENVIAMOS PARA {0}', DICA_CODIGO = 'VALE POR 10 MINUTOS. NÃO CHEGOU? OLHE O SPAM.';
/** campo: o <input> da tela. rotulo: o tradutor da tela. enviar(email): pede o código ao servidor */
export function criarCodigoEmail(campo, rotulo, enviar) {
  const C = { para: null };
  campo.addEventListener('input', () => { if (C.para) campo.value = campo.value.replace(/\D/g, '').slice(0, 6); });
  C.pedir = async (email) => {
    await enviar(email); C.para = email;
    Object.assign(campo, { type: 'text', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, placeholder: '000000', value: '' }); campo.setAttribute('aria-label', rotulo('Código de 6 números do e-mail'));
  };
  C.voltar = () => {
    if (!C.para) return false; const e = C.para; C.para = null;
    Object.assign(campo, { type: 'email', inputMode: 'email', autocomplete: 'email', maxLength: 200, placeholder: rotulo('seu@email.com'), value: e }); campo.setAttribute('aria-label', rotulo('E-mail usado na compra')); return true;
  };
  C.codigo = () => (/^\d{6}$/.test(campo.value) ? campo.value : null);
  C.pede = () => PEDE_CODIGO.replace('{0}', C.para);
  return C;
}
