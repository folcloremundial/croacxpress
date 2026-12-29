// Mapas montados só quando o jogador entra (Etapa 0 da expansão, 27/12/2026). Antes, o Bosque e o Pântano eram montados na abertura, para todo mundo.
// Quem depende de um mapa (sacos, brincadeiras, mistérios, história) continua sendo criado na abertura, como sempre: guarda as malhas na cena, que já
// existe, e a colisão numa fila. Quando o mapa é montado, a fila entra DEPOIS das peças dele, na mesma ordem de antes: o plantio sorteia lugares
// consultando a colisão, e uma peça fora de ordem mudaria o mapa de lugar.
import * as THREE from 'three';
import { criarColisao } from './colisao.js';
import { criarMemoria } from './memoria.js';

/** um objeto que ainda não existe: responde com a ficha `antes` até poe(o) entregar o de verdade; o que foi escrito nele antes passa para o de verdade */
export function adiado(antes = {}, falta = null) {
  let real = null; const escritos = new Set();
  const d = new Proxy(antes, {
    get: (t, k) => { if (real) return real[k]; if (falta && typeof k === 'string' && k !== 'then' && k !== 'toJSON' && !(k in t)) falta(k); return t[k]; },
    set: (t, k, v) => { if (real) real[k] = v; else { t[k] = v; escritos.add(k); } return true; },
    has: (t, k) => k in (real ?? t),
  });
  return { d, poe(o) { for (const k of escritos) o[k] = antes[k]; real = o; }, get pronto() { return !!real; } };
}

/** guarda em disco o que um mapa tem de pesado para desenhar, depois que o jogador sai dele, e traz de volta na próxima entrada.
 *  outras(): as cenas que ficam (o que elas também usam não sai) */
export function criarDespensa(cena, outras) {
  const mem = criarMemoria(); let fora = false, relogio = 0, fila = Promise.resolve();
  return {
    sair(ms = 1500) { fora = true; clearTimeout(relogio); relogio = setTimeout(() => { fila = fila.then(() => (fora ? mem.descarregar([cena()], outras()) : 0)).catch((e) => console.warn(e)); }, ms); },
    /** nada mais mexe neste mapa: espera a gravação em andamento e cancela a marcada */
    async quieta() { clearTimeout(relogio); await fila; },
    /** false se o disco falhou: quem chama salva e recarrega a página */
    async voltar() { fora = false; await this.quieta(); return mem.trazer(); },
    get soltos() { return mem.soltos; },
  };
}

/** um mapa sob demanda. montar(cena, col, passo) devolve o objeto do mapa; o que vem em antes responde enquanto ele não existe */
export function criarLugar({ antes = {}, falta = null, montar }) {
  const cena = new THREE.Scene(), col = criarColisao(), fila = [], espera = []; let vindo = null, pronto = false;
  const fachada = { ...col,
    adicionar(s) { if (pronto) return col.adicionar(s); fila.push(s); return s; },
    remover(s) { if (pronto) return col.remover(s); const i = fila.indexOf(s); if (i >= 0) fila.splice(i, 1); },
    telhado(r, tipo = 'telhado') { return fachada.adicionar({ topo: -Infinity, ...r, tipo, soApoio: true }); } };
  const mapa = adiado({ cena, col: fachada, ...antes }, falta);
  return {
    mapa: mapa.d, cena, get pronto() { return pronto; },
    /** o que alguém precisa ajustar depois do mapa pronto (roda na hora se ele já está) */
    quando(f) { if (pronto) f(); else espera.push(f); },
    /** monta uma vez só; se der errado antes de começar a construir, a próxima chamada tenta de novo */
    montar: (op = {}) => (vindo ??= (async () => {
      await montar({ cena, col, op, poe: (m) => mapa.poe(m), dependentes() { pronto = true; for (const s of fila.splice(0)) col.adicionar(s); for (const f of espera.splice(0)) f(); } });
    })().catch((e) => { if (!cena.userData.comecou) vindo = null; throw e; })),
  };
}
