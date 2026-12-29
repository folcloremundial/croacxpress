// Os Termos e a Privacidade dentro das telas próprias (passe e nuvem): as mesmas páginas do menu (js/legal.js) e a frase de concordância com os dois botões.
import { telaLeitura } from '../../js/legal.js';
export const CONCORDA = 'AO CONTINUAR, VOCÊ CONCORDA COM OS TERMOS DE USO E A POLÍTICA DE PRIVACIDADE.';
/** botao: o da tela, com o: { mudo } = só a área do toque, porque o desenho já foi feito aqui */
export function criarLeitor({ g, P, botao, som }) {
  let m = null; const L = { get aberto() { return !!m; }, abrir: (qual) => { m = telaLeitura(qual); som.toque(); }, fechar: () => { m = null; som.toque(); } };
  L.desenhar = (W, H, M) => m.desenha({ g, P, W, H, M, sobe: 0, T: (s, x, y, c, o) => P.texto(g, s, x, y, c, o), ret: (...q) => P.ret(g, ...q), botao: (x, y, w, h, rot, cor) => { P.bloco(g, x, y, w, h, cor); P.centro(g, rot, x + w / 2, y + Math.round((h - 8) / 2) + 1, cor === 5 ? 6 : 1); },
    itens: { push: ({ x, y, w, h, i }) => { const it = m.itens[i]; botao(`ler${i}`, it.rot, x, y, w, h, 0, it.f ? () => { it.f(); som.toque(); } : L.fechar, { mudo: true }); } } });
  /** encostada embaixo (y = onde ela termina). Devolve onde começou */
  L.concorda = (x, y, w) => {
    const l = P.quebrar(CONCORDA, w), alto = l.length * 8 + 17, y0 = y - alto, meio = Math.floor((w - 4) / 2); l.forEach((s, i) => P.texto(g, s, x, y0 + i * 8, 7, { contorno: 1 }));
    botao('termos', 'TERMOS DE USO', x, y - 15, meio, 15, 6, () => L.abrir('termos')); botao('privacidade', 'PRIVACIDADE', x + meio + 4, y - 15, meio, 15, 6, () => L.abrir('privacidade'), { diz: 'POLÍTICA DE PRIVACIDADE' }); return y0;
  };
  return L;
}
