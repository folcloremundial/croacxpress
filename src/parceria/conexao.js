// A ligação direta entre os dois aparelhos (WebRTC, canal de dados cifrado). O servidor (api/_rotas/parceria.js) só entrega o convite e a resposta; depois
// disso ele não participa. Dois canais: 'agora' (posição do sapo: vai 15 vezes por segundo, e o que se perde não volta) e 'certo' (o que não pode se
// perder: mundo, entregas, moedas e gestos, em ordem). Caiu: os dois voltam a se procurar pela mesma sala, com o mesmo código.
const ESTUN = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];   // grátis: só dizem ao aparelho qual é o endereço dele
const PEDACO = 12000, LIMITE = 600000, MUDO = 6000, PULSO = 1500, CUSTA = 12000;
const dorme = (ms) => new Promise((r) => setTimeout(r, ms)), hexa = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');

async function pedir(acao, corpo) {
  let r, d; try { r = await fetch('/api/parceria', { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(12000), headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao, ...corpo }) }); d = await r.json(); } catch { throw new Error('rede'); }
  if (!r.ok) throw new Error(d?.erro ?? 'rede'); return d;
}
export const temLigacao = () => typeof RTCPeerConnection === 'function';

/** avisa por C.ao(tipo, dado): 'codigo', 'procurando', 'ligado', 'caiu', 'certo' (mensagem), 'agora' (posição), 'erro' (código) */
export function criarConexao(ao) {
  const C = { anfitriao: false, codigo: null, segredo: null, visita: null, ligado: false, viva: false, atraso: 0 }; let pc = null, certo = null, agora = null, ouvi = 0, monte = [], tam = 0, relogio = 0, vez = 0;

  function soltar() { clearInterval(relogio); relogio = 0; for (const c of [certo, agora]) if (c) { c.onmessage = c.onclose = c.onopen = null; try { c.close(); } catch {} } if (pc) { pc.onconnectionstatechange = pc.ondatachannel = null; try { pc.close(); } catch {} } pc = certo = agora = null; monte = []; tam = 0; }
  function caiu() { if (!C.ligado) return; C.ligado = false; soltar(); ao('caiu'); if (C.viva) procurar(); }
  function chegou(t) {   // pedaços: '+' continua, '.' é o último
    ouvi = performance.now(); if (typeof t !== 'string' || !t) return; tam += t.length; if (tam > LIMITE) { monte = []; tam = 0; return caiu(); } monte.push(t.slice(1)); if (t[0] === '+') return;
    const junto = monte.join(''); monte = []; tam = 0; let m; try { m = JSON.parse(junto); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'pulso') { if (m.v === undefined) mandar({ t: 'pulso', v: m.q }); else if (Number.isFinite(m.v)) C.atraso = Math.max(0, Math.min(5000, performance.now() - m.v)); return; } if (m.t === 'tchau') { C.viva = false; C.ligado = false; soltar(); return ao('tchau'); } ao('certo', m);
  }
  function mandar(m) { if (certo?.readyState !== 'open') return false; const s = JSON.stringify(m); try { for (let i = 0; i < s.length || !i; i += PEDACO) certo.send((i + PEDACO < s.length ? '+' : '.') + s.slice(i, i + PEDACO)); return true; } catch { return false; } }
  C.mandar = mandar;
  C.posicao = (m) => { if (agora?.readyState === 'open' && agora.bufferedAmount < 4000) try { agora.send(JSON.stringify(m)); } catch {} };

  function montar() {
    soltar(); const p = pc = new RTCPeerConnection({ iceServers: ESTUN }), usa = (c) => { if (c.label === 'certo') { certo = c; c.onmessage = (e) => chegou(e.data); } else if (c.label === 'agora') { agora = c; c.onmessage = (e) => { ouvi = performance.now(); let m; try { if (typeof e.data === 'string' && e.data.length < 2000) m = JSON.parse(e.data); } catch {} if (m && typeof m === 'object') ao('agora', m); }; } else return c.close(); c.onclose = () => { if (pc === p) caiu(); }; c.onopen = abriu; if (c.readyState === 'open') abriu(); };
    const abriu = () => { if (pc !== p || C.ligado || certo?.readyState !== 'open' || agora?.readyState !== 'open') return; C.ligado = true; ouvi = performance.now(); relogio = setInterval(() => { mandar({ t: 'pulso', q: performance.now() }); if (performance.now() - ouvi > MUDO && document.visibilityState === 'visible') caiu(); }, PULSO); ao('ligado'); };
    p.onconnectionstatechange = () => { if (pc === p && ['failed', 'closed'].includes(p.connectionState)) caiu(); }; p.ondatachannel = (e) => usa(e.channel); return { p, usa };
  }
  /** o convite vai inteiro de uma vez (com os endereços já achados): são só duas idas ao servidor */
  const pronto = (p) => new Promise((f) => { if (p.iceGatheringState === 'complete') return f(p.localDescription.sdp); const t = setTimeout(() => f(p.localDescription.sdp), 2500); p.onicegatheringstatechange = () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); f(p.localDescription.sdp); } }; });
  const abre = async (ms, v) => { for (const fim = performance.now() + ms; performance.now() < fim && v === vez && !C.ligado;) await dorme(120); return C.ligado; };

  /** anfitrião: espia a sala até alguém bater (3 s; depois de 1 minuto, 6 s; para em 10 minutos e espera um toque) */
  async function esperar(v) {
    let falhas = 0; const t0 = performance.now();
    while (v === vez && C.viva && !C.ligado) {
      if (performance.now() - t0 > 600000) { C.dormindo = true; return ao('erro', 'espera'); }
      try { const { sdp } = await pedir('espiar', { codigo: C.codigo, segredo: C.segredo }); falhas = 0; if (v !== vez) return; if (sdp) { const { p } = montar(); await p.setRemoteDescription({ type: 'offer', sdp }); await p.setLocalDescription(await p.createAnswer()); await pedir('responder', { codigo: C.codigo, segredo: C.segredo, sdp: await pronto(p) }); if (await abre(CUSTA, v)) return; if (v === vez) { soltar(); ao('erro', 'ligar'); } } }
      catch (e) { if (v !== vez) return; if (e.message === 'sala') try { await pedir('abrir', { codigo: C.codigo, segredo: C.segredo }); } catch {} else if (++falhas === 4) ao('erro', 'rede'); }
      await dorme(performance.now() - t0 < 60000 ? 3000 : 6000);
    }
  }
  /** convidado: deixa o convite e espera a resposta */
  async function bater(v) {
    let n = 0;
    while (v === vez && C.viva && !C.ligado) {
      let erro = 'ligar'; n++;
      try {
        const { p, usa } = montar(); usa(p.createDataChannel('certo')); usa(p.createDataChannel('agora', { ordered: false, maxRetransmits: 0 })); await p.setLocalDescription(await p.createOffer()); const sdp = await pronto(p); if (v !== vez) return; await pedir('entrar', { codigo: C.codigo, visita: C.visita, sdp }); let r = null;
        for (let i = 0; i < 9 && !r && v === vez; i++) { await dorme(i < 4 ? 1500 : 2500); r = (await pedir('resposta', { codigo: C.codigo, visita: C.visita })).sdp; }
        if (v !== vez) return; if (!r) erro = 'ausente'; else { await p.setRemoteDescription({ type: 'answer', sdp: r }); if (await abre(CUSTA, v)) return; }
      } catch (e) { if (v !== vez) return; erro = ['sala', 'cheia', 'codigo', 'calma', 'calma_longa', 'fora', 'rede'].includes(e.message) ? e.message : 'ligar'; }
      if (v !== vez) return; soltar(); ao('erro', erro); if (erro === 'calma_longa' || ['sala', 'cheia', 'codigo'].includes(erro) && !C.jaLigou || n >= (C.jaLigou ? 40 : 3)) { C.viva = false; return ao('erro', 'desistiu'); } await dorme(Math.min(15000, 2500 * n));
    }
  }
  function procurar() { const v = ++vez; C.dormindo = false; ao('procurando'); if (C.anfitriao) esperar(v); else bater(v); }
  C.procurar = () => { if (C.viva && !C.ligado) procurar(); };
  /** volta = { codigo, segredo } da sala de antes, para o convidado achar o mesmo código */
  C.abrir = async (volta = null) => { C.anfitriao = true; let d; try { d = await pedir('abrir', volta ?? {}); } catch (e) { if (!volta || e.message !== 'sala') throw e; d = await pedir('abrir', {}); } C.codigo = d.codigo; C.segredo = d.segredo; C.viva = true; ao('codigo', d.codigo); procurar(); return d; };
  C.entrar = (codigo, visita = hexa(16)) => { C.anfitriao = false; C.codigo = codigo; C.visita = visita; C.viva = true; procurar(); };
  C.marcarLigou = () => { C.jaLigou = true; };
  /** solta a ligação sem dizer tchau: a página vai recomeçar e volta com a mesma visita */
  C.calar = () => { vez++; C.viva = C.ligado = false; soltar(); };
  /** o convidado foi embora de vez: a vaga abre para outro amigo, com o mesmo código */
  C.vagar = async () => { C.viva = true; try { await pedir('abrir', { codigo: C.codigo, segredo: C.segredo }); } catch {} if (C.viva && !C.ligado) procurar(); };
  C.cortar = () => caiu();
  C.fechar = () => { if (C.ligado) mandar({ t: 'tchau' }); vez++; const era = C.viva && C.anfitriao; C.viva = C.ligado = false; setTimeout(soltar, 250); if (era) pedir('fechar', { codigo: C.codigo, segredo: C.segredo }).catch(() => {}); };
  document.addEventListener('visibilitychange', () => { ouvi = performance.now(); });
  return C;
}
