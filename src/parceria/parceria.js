// Jogar com um amigo: dois sapos no mundo do anfitrião. Aqui fica quem manda o quê e quando; a ligação está em conexao.js, a conta do que mudou em
// mundo.js, o segundo sapo em js/amigo.js e o cartão do menu em telaParceria.js.
//   anfitrião: a história, o save do mundo e o Passe são dele. Convidado: joga numa cópia desse mundo e só grava no aparelho dele o que é dele.
//   cada um conta ao outro só o que mudou. Prêmio de história (moedas, selos, moscas) vale para os dois.
import { criarFiscal } from './fiscal.js';
import { criarConexao } from './conexao.js';
import { aplicar, diferenca, limpar, marca, mudancaLimpa, mundoLimpo, soMundo, soPessoal } from './mundo.js';

const GUARDA = 'croac-parceria', NOME = 'croac-parceria-nome', VERSAO = 1, SEM_DONO = 300;
export const NOMES = ['PINGO', 'FOLHINHA', 'BREJEIRO', 'GIRINO', 'TROVÃO', 'LODO', 'PIPA', 'SERENO', 'JUCA', 'NINA', 'TITO', 'LULU'];
/** só frases prontas: o jogo é infantil, então ninguém digita nada para o outro */
export const GESTOS = ['OI!', 'VEM COMIGO!', 'ESPERA!', 'OBRIGADO!', 'BOA!', 'ACHEI!', 'SOCORRO!', 'HAHAHA!'];
export const ZONAS = { vale: 'NO VALE', bosque: 'NO BOSQUE', pantano: 'NO PÂNTANO', serra: 'NA SERRA', ninho: 'NO NINHO', lago: 'NO LAGO REAL', patio: 'NO TREINO' };
const PAGAS = ['pantano', 'serra', 'ninho', 'lago'], ESTADOS = ['chao', 'agacha', 'ar', 'pouso', 'escala', 'banho'];

const ler = () => { try { const s = JSON.parse(sessionStorage.getItem(GUARDA)); return s && /^[A-Z]{6}$/.test(s.codigo) ? s : null; } catch { return null; } };
const gravar = (s) => { try { if (s) sessionStorage.setItem(GUARDA, JSON.stringify(s)); else sessionStorage.removeItem(GUARDA); return true; } catch { return false; } };
export const meuNome = () => { let i = 0; try { const v = localStorage.getItem(NOME); i = NOMES.indexOf(v); if (i < 0) { i = Math.floor(crypto.getRandomValues(new Uint8Array(1))[0] / 256 * NOMES.length); localStorage.setItem(NOME, NOMES[i]); } } catch {} return NOMES[Math.max(0, i)]; };
export const trocarNome = (passo = 1) => { const n = NOMES[(NOMES.indexOf(meuNome()) + passo + NOMES.length) % NOMES.length]; try { localStorage.setItem(NOME, n); } catch {} return n; };

/** a página recomeçou no meio de uma partida? Lido antes do save: o convidado carrega o mundo do anfitrião no lugar do dele */
export function visitaGuardada() {
  const s = ler(); if (s?.papel !== 'visita' || !s.mundo) return null; const mundo = mundoLimpo(s.mundo); if (!mundo) { gravar(null); return null; }
  return { ...s, mundo, juntar: (meu) => ({ ...mundo, ...(s.hora ?? {}), ...soPessoal(meu ?? {}), nivelPulo: Math.max(1, meu?.nivelPulo ?? 1, s.nivelPulo ?? 1), ventosas: !!(meu?.ventosas || s.ventosas), tutFeito: 2, ...(mundo.fase === 'tutorial' ? { fase: mundo.faseAntes ?? 'cartas' } : {}) }) };
}
export const salaAberta = () => ler()?.papel === 'dono';
/** o jogo do convidado, no aparelho dele: o save de antes com a parte pessoal de agora */
export const saveDaVisita = (antes, d) => ({ ...(antes ?? { fase: 'tutorial' }), ...soPessoal(d), tutFeito: antes?.tutFeito ?? 0 });

const inteiro = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null), real = (v, a = -5000, b = 5000) => (Number.isFinite(v) && v >= a && v <= b ? v : 0), dec = (v) => Math.round(v * 1000) / 1000;

/** K: { est, sapo, doc(), aplicarMundo(novo, mudou), hora(): {relogio,dia,ceu}, acertarHora(h), ganhouMoedas(n, nome), ganhouSelos(n, nome), ganhouMosca(id, nome), entregou(n), avisar, falar, passe(), antesDeIr(), abrirEspaco(d): os dois nascem no mesmo canto, e o convidado dá um passo para o lado; lingua(), folha(), recomecar(), amigo: o segundo sapo } */
export function criarParceria(K, visita = null) {
  const { est, sapo, avisar } = K, fiscal = criarFiscal(), P = { visita: !!visita, ligada: false, nome: null, erro: '', codigo: visita?.codigo ?? null, aoMudar: null };
  let con = null, base = visita?.base ?? visita?.mundo ?? null, suja = 0, seq = 0, ouvida = 0, horaT = 0, posT = 0, revisaT = 4, apresentou = false, caiuEm = 0, fila = [], ganho = { t: 0, n: 0 }, dele = null, gestos = { meu: null, dele: null }, coaxos = 0, linguas = 0, entregas = est.stats?.entregas ?? 0, prontaEm = 0, pediuT = -99, aviso5 = false, paga = visita?.passe === true;
  const agora = () => performance.now() / 1000, mudou = () => P.aoMudar?.(), jogando = () => est.jaComecou && !est.trans && (!est.titulo || est.menu?.nome !== 'principal');
  const nomeDele = () => P.nome ?? 'SEU AMIGO';

  const manda = (m) => (P.ligada && con.mandar(m) ? true : false), garante = (m) => { if (!manda(m) && fila.length < 200) fila.push(m); };
  const guardaVisita = (mundo) => { const h = K.hora(); gravar({ ...visita, mundo, base, passe: paga, hora: h }); };

  // ── o mundo ──
  function contar() {   // manda só o que mudou desde a última vez que os dois estavam iguais
    suja = 0; if (!base) return; const n = soMundo(K.doc()), d = diferenca(base, n); if (!d) return; if (P.ligada && manda({ t: 'mudou', d, n: seq + 1 })) { seq++; base = n; } if (P.visita) guardaVisita(n);
  }
  function receber(d) {
    contar(); const antes = soMundo(K.doc()), novo = aplicar(antes, d); K.aplicarMundo(novo, d.o); base = soMundo(K.doc()); if (P.visita) guardaVisita(base); noticia(antes, novo);
  }
  /** o mundo inteiro do anfitrião: na volta do convidado, o que ele fez sozinho entra por cima */
  function inteiroDele(mundo, h) {
    const meu = soMundo(K.doc()), so = base ? diferenca(base, meu) : null, novo = so ? aplicar(mundo, so) : mundo; base = mundo; if (h) K.acertarHora(h); const d = diferenca(meu, novo); if (d) K.aplicarMundo(novo, d.o ?? {}); contar(); guardaVisita(soMundo(K.doc()));
  }
  const noticia = (a, b) => { const n = (q) => (q.entregues?.length ?? 0) + (q.bosque?.cartas?.length ?? 0) + (q.c3?.cartas?.length ?? 0) + (q.c4?.cartas?.length ?? 0); if (n(b) > n(a)) setTimeout(() => avisar(`${nomeDele()} ENTREGOU UMA CARTA!`, 2.4), 300); };

  // ── o que chega ──
  function certo(m) {
    if (m.t === 'oi') {
      if (m.v !== VERSAO) { P.erro = 'versao'; mudou(); return P.sair(); } P.nome = NOMES.includes(m.nome) ? m.nome : 'AMIGO'; paga = m.passe === true; if (!P.visita) { if (m.modo !== 'volta' && m.modo !== 'novo') return; base = soMundo(K.doc()); manda({ t: 'mundo', d: base, h: K.hora(), np: sapo.nivelPulo, vt: sapo.ventosas }); if (m.modo === 'volta') comecar(); } return mudou();
    }
    if (m.t === 'mundo' && con && !con.anfitriao) {
      const d = mundoLimpo(m.d), h = limpar(m.h); if (!d) return;
      if (!P.visita) { const s = { papel: 'visita', codigo: con.codigo, visita: con.visita, mundo: d, base: d, hora: h, nome: P.nome, passe: paga, nivelPulo: inteiro(m.np, 1, 5) ?? 1, ventosas: m.vt === true }; if (!gravar(s)) { P.erro = 'memoria'; return mudou(); } P.entrando = true; mudou(); con.calar(); return K.recomecar(); }
      inteiroDele(d, h); return comecar();
    }
    if (!prontaEm) return;
    if (m.t === 'mudou') { const d = mudancaLimpa(m.d); ouvida = inteiro(m.n, 0, 1e9) ?? ouvida; if (d) receber(d); }
    else if (m.t === 'hora' && P.visita) { const h = limpar(m.h); if (h) K.acertarHora(h); if (paga !== (m.passe === true)) { paga = m.passe === true; } if (m.n === seq && !suja && !diferenca(base, soMundo(K.doc())) && m.m !== marca(base) && agora() - pediuT > 60) { pediuT = agora(); manda({ t: 'tudo' }); } }
    else if (m.t === 'tudo' && !P.visita) { contar(); manda({ t: 'mundo', d: base = soMundo(K.doc()), h: K.hora() }); }
    else if (m.t === 'moedas' || m.t === 'selos') { const n = inteiro(m.n, 1, m.t === 'moedas' ? 250 : 5); if (!n || !cabe(m.t === 'moedas' ? n : n * 20)) return; if (m.t === 'moedas') K.ganhouMoedas(n, nomeDele()); else K.ganhouSelos(n, nomeDele()); }
    else if (m.t === 'mosca') { if (typeof m.id === 'string' && cabe(2)) K.ganhouMosca(m.id, nomeDele()); }
    else if (m.t === 'entregas') { const n = inteiro(m.n, 1, 5); if (n && fiscal.cartas(n, agora())) { K.entregou(n); entregas += n; } }
    else if (m.t === 'gesto') { const i = inteiro(m.i, 0, GESTOS.length - 1); if (i !== null) { gestos.dele = { txt: GESTOS[i], t: agora() }; K.som.toque(); if (!P.perto()) avisar(`${nomeDele()}: ${GESTOS[i]}`, 2.4); } }
  }
  /** um teto por minuto: um aparelho mexido do outro lado não enche a carteira de ninguém */
  function cabe(n) { if (agora() - ganho.t > 60) ganho = { t: agora(), n: 0 }; ganho.n += n; return ganho.n <= 1000; }
  function posicao(m) {
    if (!prontaEm || !ZONAS[m.z]) return; if (inteiro(m.q, 0, 1e9) === null || (dele && m.q <= dele.q && m.q > dele.q - 1000)) return;
    dele = { q: m.q, em: agora(), z: m.z, d: !!m.d, x: real(m.x), y: real(m.y), z3: real(m.w), r: real(m.r, -1e4, 1e4), e: ESTADOS[m.e] ?? 'chao', f: real(m.f, 0, 65535) | 0, vy: real(m.v, -60, 60), vy0: real(m.v0, 0, 60), c: m.c === undefined ? null : real(m.c, 0, 1), a: real(m.a, -1e4, 1e4), g: Array.isArray(m.g) ? [real(m.g[0], -1, 1), real(m.g[1], -1, 1)] : null, nd: inteiro(m.nd, 0, 2), s: limpar(m.s) ?? {}, k: inteiro(m.k, 0, 1e9) ?? 0, l: Array.isArray(m.l) ? m.l.slice(0, 4).map((v) => real(v, -5000, 1e9)) : null };
    const certo = fiscal.vale(dele); if (certo) K.amigo?.chegou(certo);   // o impossível é ignorado (fiscal.js)
  }
  function enviarPosicao() {
    const s = sapo, L = K.lingua(), m = { q: Math.floor(performance.now()), z: est.zona, x: dec(s.x), y: dec(s.y), w: dec(s.z), r: dec(s.rumo), e: Math.max(0, ESTADOS.indexOf(s.estado)), f: (s.nadando ? 1 : 0) | (s.andando ? 2 : 0) | (s.alto ? 4 : 0) | (s.miudo ? 8 : 0) | (s.rola > 0 || s.rolando > 0 ? 16 : 0) | (K.folha() ? 32 : 0) | (s.dorme > 0.5 ? 64 : 0) | (s.deitado > 0.5 ? 128 : 0) | (s.naLama ? 256 : 0) | (s.pendura ? 512 : 0), v: dec(s.vy), v0: dec(s.vy0 ?? 1), k: coaxos };
    if (est.dentro) m.d = 1; if (s.carga !== null) m.c = dec(s.carga); if (s.estado === 'escala') m.a = dec(s.angulo ?? 0); if (s.grudado) m.g = [dec(s.grudado.nx), dec(s.grudado.nz)]; if (s.nadando && s.nado) m.nd = ['SWIM_GATHER', 'SWIM_KICK', 'SWIM_GLIDE'].indexOf(s.nado.fase);
    m.s = { f: est.fantasia ?? null, c: est.fantasia ? null : s.chapeu ?? null, p: K.folha() || est.folha || null, ...(est.castigo && { n: 1 }) }; if (L) { if (L !== enviarPosicao.L) { enviarPosicao.L = L; linguas++; } m.l = [linguas, dec(L.alvo.x), dec(L.alvo.y), dec(L.alvo.z)]; } con.posicao(m);
  }

  // ── entrar, começar, cair e sair ──
  function comecar() {
    prontaEm = agora(); caiuEm = 0; aviso5 = false; dele = null; fiscal.zerar(); P.erro = ''; con.marcarLigou(); entregas = est.stats?.entregas ?? 0; for (const m of fila.splice(0)) manda(m); mudou();
    avisar(`${nomeDele()} ${P.voltou ? 'VOLTOU' : 'ENTROU NA PARTIDA'}!`, 3); P.voltou = true;
  }
  const ERROS = { ligar: 1, ausente: 1, sala: 1, cheia: 1, codigo: 1, calma: 1, calma_longa: 1, fora: 1, rede: 1, espera: 1 };
  function ouve(tipo, x) {
    if (tipo === 'codigo') { P.codigo = x; if (!P.visita) gravar({ papel: 'dono', codigo: con.codigo, segredo: con.segredo }); }
    else if (tipo === 'procurando') P.procurando = true;
    else if (tipo === 'ligado') { P.ligada = true; P.procurando = false; P.erro = ''; manda({ t: 'oi', v: VERSAO, nome: meuNome(), passe: K.passe(), ...(con.anfitriao ? {} : { modo: P.visita ? 'volta' : 'novo' }) }); }
    else if (tipo === 'caiu') { P.ligada = false; if (prontaEm) { prontaEm = 0; caiuEm = agora(); dele = null; K.amigo?.sumir(); avisar(`A LIGAÇÃO COM ${nomeDele()} CAIU. PROCURANDO DE NOVO...`, 3.4); } }
    else if (tipo === 'tchau') { P.ligada = false; dele = null; K.amigo?.sumir(); if (prontaEm || P.visita) avisar(P.visita ? 'O ANFITRIÃO ENCERROU A PARTIDA' : `${nomeDele()} SAIU DA PARTIDA`, 4); prontaEm = 0; if (P.visita) acabar(4); else { P.nome = null; P.voltou = false; fila.length = 0; con.vagar(); } }
    else if (tipo === 'erro') { if (ERROS[x]) P.erro = x; if (x === 'desistiu') { P.procurando = false; if (!P.visita) P.desistiu = true; } }
    else if (tipo === 'certo') certo(x); else if (tipo === 'agora') posicao(x); mudou();
  }
  const nova = () => criarConexao(ouve);
  P.criar = async () => { con?.fechar(); con = nova(); P.erro = ''; const s = ler(); base = soMundo(K.doc()); await con.abrir(s?.papel === 'dono' ? { codigo: s.codigo, segredo: s.segredo } : null); return P.codigo; };
  P.entrarEm = (codigo) => { con?.fechar(); con = nova(); P.erro = ''; P.desistiu = false; con.entrar(codigo); };
  P.tentar = () => { P.erro = ''; P.desistiu = false; if (!con) return; con.viva = true; con.procurar(); mudou(); };
  const acabar = (s) => { gravar(null); K.antesDeIr(); setTimeout(() => K.recomecar(), s * 1000); };
  /** sai de vez: o anfitrião continua no mundo dele; o convidado volta para o jogo dele */
  P.sair = () => { con?.fechar(); con = null; gravar(null); P.ligada = false; P.codigo = null; P.erro = P.erro === 'versao' ? 'versao' : ''; prontaEm = 0; dele = null; K.amigo?.sumir(); if (P.visita) { K.antesDeIr(); setTimeout(() => K.recomecar(), 350); } mudou(); };
  /** o convidado que recarregou a página, ou o anfitrião que tinha a sala aberta */
  P.retomar = () => { if (visita) { con = nova(); con.entrar(visita.codigo, visita.visita); con.marcarLigou(); P.nome = NOMES.includes(visita.nome) ? visita.nome : null; } else if (ler()?.papel === 'dono') P.criar().catch(() => {}); };

  // ── a cada quadro ──
  P.passo = (dt) => {
    if (!con) return; const t = agora();
    if (P.visita && !K.passe() && PAGAS.includes(est.zona) && !prontaEm) { const ha = caiuEm ? t - caiuEm : t; if (ha > SEM_DONO - 60 && !aviso5) { aviso5 = true; avisar('SEM O ANFITRIÃO, ESTE CAPÍTULO FECHA EM 1 MINUTO', 5); } if (ha > SEM_DONO && !P.fim) { P.fim = true; avisar('A PARTIDA ACABOU: O ANFITRIÃO NÃO VOLTOU', 4); con.fechar(); acabar(4); } }
    if (!prontaEm) return; suja += suja ? dt : 0; if (suja > 0.35 || (revisaT -= dt) <= 0) { revisaT = 4; contar(); }   // o que muda sem passar por salvar() vai na revisão de 4 em 4 segundos
    if (!apresentou && jogando() && !est.falas.length && est.zona === 'vale' && !est.dentro) { apresentou = true; if (P.visita) K.abrirEspaco(dele); const n = P.visita ? meuNome() : nomeDele(); K.falar([`CHEFE DO CORREIO: CARTEIRO, ESTE É ${n}, O AJUDANTE NOVO! COM DOIS SAPOS, A CARTA CHEGA NA METADE DO TEMPO. E A FOFOCA, NO DOBRO.`]); }
    if (!P.visita && (horaT -= dt) <= 0) { horaT = 10; contar(); manda({ t: 'hora', h: K.hora(), passe: K.passe(), m: marca(base), n: ouvida }); }
    const e = est.stats?.entregas ?? 0; if (e > entregas) garante({ t: 'entregas', n: Math.min(5, e - entregas) }); entregas = e;
    if ((posT -= dt) <= 0 && jogando()) { posT = 1 / 15; enviarPosicao(); }
  };
  P.salvou = () => { if (con && base) suja ||= 0.001; };
  P.espelhar = (t, n) => { if (con && (prontaEm || caiuEm) && n > 0) garante({ t, n: Math.min(t === 'moedas' ? 250 : 5, n) }); };
  P.mosca = (id) => { if (prontaEm) manda({ t: 'mosca', id }); };
  P.coaxou = () => { coaxos++; };
  P.gesto = (i) => { gestos.meu = { txt: GESTOS[i], t: agora() }; manda({ t: 'gesto', i }); K.som.toque(); };
  P.passeEmprestado = () => P.visita && paga && !P.fim;
  P.ativa = () => !!con || !!visita; P.jogando = () => !!prontaEm; P.nomeDele = nomeDele; P.dele = () => (dele && agora() - dele.em < 4 ? dele : null);
  P.perto = () => { const d = P.dele(); return !!d && d.z === est.zona && !d.d && !est.dentro; }; P.onde = () => { const d = P.dele(); return d ? (d.d ? 'EM CASA' : ZONAS[d.z]) : null; };
  P.gestos = () => { const t = agora(), v = (g) => (g && t - g.t < 3.2 ? { txt: g.txt, idade: t - g.t } : null); return { meu: v(gestos.meu), dele: v(gestos.dele) }; };
  P.estado = () => (!con && !visita ? 'fora' : prontaEm ? 'jogando' : P.ligada ? 'entrando' : P.desistiu || P.procurando === false && P.visita ? 'parada' : 'procurando');
  if (typeof __PRODUCAO__ === 'undefined') { P.cortar = () => con.cortar(); P.marca = () => marca(soMundo(K.doc())); }   // só na bancada de testes
  P.atraso = () => con?.atraso ?? 0; P.dormindo = () => !!con?.dormindo;
  return P;
}
