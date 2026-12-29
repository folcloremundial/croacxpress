// Trava parental da Loja do Brejo: uma conta de vezes antes de qualquer compra em reais. Ela afasta criança pequena; não prova a idade de ninguém.
// Aqui não se cobra nem se entrega nada: a tela só autoriza abrir o pagamento (src/loja/telaPagar.js), e quem entrega é o servidor.
import { SKINS } from './catalogo.js';
import { ESPECIAIS, PACOTES, REAIS } from '../src/config/loja.js';
export { ESPECIAIS, PACOTES };
export const MENOR = 290, MAIOR = 1490;   // centavos: R$ 2,90 a R$ 14,90 (o Passe)
/** compra direta de roupa: { id: centavos }. O Mímico e os prêmios dos vizinhos não se vendem */
export const DIRETO = Object.fromEntries(Object.entries(SKINS).filter(([, o]) => !o.missao).map(([id, o]) => [id, REAIS[o.faixa]]));
export const preco = (c) => `R$ ${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')}`;
/** o menor pacote que completa o que falta. Roupa: só se sair mais barato que a compra direta (senão seria um mau negócio) */
export const pacotePara = (id, falta) => { const p = PACOTES.find((q) => q.moedas >= falta); return falta > 0 && p && p.centavos < (DIRETO[id] ?? 0) ? p : null; };
const NUM = { 6: 'SEIS', 7: 'SETE', 8: 'OITO', 9: 'NOVE' }, TENTA = 3, ESPERA = 60, PRAZO = 60, VALE = 120;
const sorteio = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

/** uma autorização vale para um item, por um preço, uma vez, por 2 minutos */
export function criarTrava({ agora = () => performance.now() / 1000, sorte = sorteio } = {}) {
  const t = { pedido: null, conta: null, digitado: '', erros: 0, presoAte: -1, aviso: '' }; let ok = null, trocas = 0;
  const nova = () => { const antes = t.conta; do t.conta = { a: 6 + sorte(4), b: 6 + sorte(4), ate: agora() + PRAZO }; while (antes && antes.a === t.conta.a && antes.b === t.conta.b); t.digitado = ''; trocas = 0; };
  t.pergunta = () => `QUANTO É ${NUM[t.conta.a]} VEZES ${NUM[t.conta.b]}?`;
  t.preso = () => Math.max(0, Math.ceil(t.presoAte - agora()));
  t.estado = () => (ok && ok.ate >= agora() ? 'autorizado' : t.preso() ? 'preso' : t.pedido ? 'pergunta' : 'parado');
  t.pedir = (item) => { if (!item?.id || !Number.isInteger(item.centavos) || item.centavos < MENOR || item.centavos > MAIOR) throw new Error('preço fora da faixa combinada'); t.pedido = { id: item.id, nome: item.nome, centavos: item.centavos }; ok = null; t.aviso = ''; nova(); };
  t.passo = () => { if (t.estado() === 'pergunta' && t.conta.ate < agora()) { t.aviso = 'O TEMPO ACABOU: CONTA NOVA'; nova(); } };
  t.tecla = (k) => {
    t.passo(); if (t.estado() !== 'pergunta') return;
    // a resposta certa avança sozinha: antes ela ficava parada na tela esperando o OK, e parecia defeito
    const certa = () => { const s = String(t.digitado).trim(); return s !== '' && Number(s) === t.conta.a * t.conta.b; };
    const errou = () => { t.erros++; t.aviso = 'NÃO É ISSO. TENTE A CONTA NOVA'; nova(); if (t.erros >= TENTA) { t.erros = 0; t.presoAte = agora() + ESPERA; t.aviso = ''; } };
    if (k === 'APAGA') { const cheia = t.digitado.length > 1; t.digitado = t.digitado.slice(0, -1); if (cheia && ++trocas >= TENTA) errou(); return; }   // apagar para corrigir pode; ir testando número por número conta como erro
    if (k !== 'OK') { if (t.digitado.length < 3) t.digitado += k; if (!certa()) return; }
    if (!t.digitado) return;
    if (certa()) { ok = { id: t.pedido.id, centavos: t.pedido.centavos, ate: agora() + VALE }; t.erros = 0; t.aviso = ''; t.digitado = ''; } else errou();
  };
  /** teclado de verdade (computador ou celular com teclado): devolve a tecla da trava, ou null */
  t.doTeclado = (e) => (/^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'APAGA' : e.key === 'Enter' ? 'OK' : null);
  t.usar = (id, centavos) => { const vale = !!ok && ok.id === id && ok.centavos === centavos && ok.ate >= agora(); ok = null; t.pedido = null; return vale; };
  t.cancelar = () => { ok = null; t.pedido = null; t.digitado = ''; };
  return t;
}

const TECLAS = ['1', '2', '3', '4', '5', 'APAGA', '6', '7', '8', '9', '0', 'OK'];
/** sair(true) = um adulto autorizou e tocou em CONCLUIR; a tela só pergunta, quem cobra e entrega é o servidor */
export function telaTrava(trava, sair) {
  const m = { titulo: 'SÓ PARA ADULTOS', itens: [...TECLAS.map((k) => ({ rot: k, f: () => trava.tecla(k) })), { rot: 'VOLTAR', f: () => { trava.cancelar(); sair(false); } }, { rot: 'IR PARA O PAGAMENTO', f: () => { if (trava.estado() === 'autorizado') sair(true); } }] };
  m.desenha = ({ g, P, ret, botao, itens, W, H, M, sobe }) => {
    trava.passo(); const e = trava.estado(), pw = Math.min(W - 20 - M.e - M.d, 330), ph = Math.min(H - 24 - M.b, 188), x = Math.round((W - pw) / 2), y = Math.max(11, Math.round((H - ph) / 2) + 3) + sobe, cx = W / 2, C = (s, dy, c, o) => P.centro(g, s, cx, y + dy, c, o);
    P.cartao(g, x, y, pw, ph, m.titulo);
    if (trava.pedido) C(`${trava.pedido.nome} - ${preco(trava.pedido.centavos)}`, 15, 10);
    const poe = (i, bx, by, w, h, cor) => { botao(bx, by, w, h, m.itens[i].rot, cor); itens.push({ x: bx, y: by, w, h, i }); };
    if (e === 'autorizado') { C('AUTORIZADO', 44, 11, { e: 2 }); C('NADA É COBRADO AINDA: FALTA ESCOLHER', 70, 7); C('CARTÃO OU PIX NA PRÓXIMA TELA.', 82, 7); poe(13, Math.round(cx - 70), y + 100, 140, 25, 11); }
    else if (e === 'preso') { C('MUITAS TENTATIVAS', 46, 8, { e: 2 }); C(`CHAME UM ADULTO E ESPERE ${trava.preso()} S`, 72, 7); }
    else if (e === 'pergunta') {
      C('CHAME QUEM CUIDA DE VOCÊ. PARA CONTINUAR, RESPONDA:', 28, 7); C(trava.pergunta(), 40, 10, { e: 2 });
      ret(cx - 31, y + 54, 62, 19, 0); ret(cx - 30, y + 55, 60, 17, 1); P.centro(g, trava.digitado || '?', cx, y + 59, trava.digitado ? 7 : 13, { e: 2 }); if (trava.aviso) C(trava.aviso, 78, 14);
      const wk = Math.floor((pw - 26 - 25) / 6), hk = 25; TECLAS.forEach((k, i) => poe(i, x + 13 + (i % 6) * (wk + 5), y + 88 + Math.floor(i / 6) * (hk + 4), wk, hk, k === 'OK' ? 11 : k === 'APAGA' ? 14 : 6));
    }
    poe(12, Math.round(cx - 60), y + ph - 28, 120, 21, 9);
  };
  return m;
}
