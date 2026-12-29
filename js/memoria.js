// Memória sob demanda: ao entrar num mapa grande, os outros mapas saem da memória do aparelho e ficam guardados em disco (Cache do navegador).
// Só sai o que é pesado e só serve para desenhar (malhas e pinturas de chão). A física, os moradores e o estado do jogo continuam onde estavam.
// Trava de segurança: a memória só é solta DEPOIS de a cópia estar gravada; sem espaço ou sem Cache, fica tudo como antes.
const MINIMO = 16384, PACOTE = 6 << 20, PREFIXO = 'brejo-mapas-', DIA = 864e5;
const chave = (n) => `/__mapas/${n}`;

/** todos os arrays de desenho de uma cena: [dono, campo, quem marca para reenviar]. deTodos: modelo que o código guarda para usar em outros mapas, nunca sai */
function arraysDe(cena, visita) {
  const tex = (t) => { if (t?.isDataTexture && t.image?.data && !t.deTodos) visita(t.image, 'data', t); };
  cena.traverse((o) => {
    const g = o.geometry, at = g && !g.deTodos ? [...Object.values(g.attributes), g.index] : []; if (o.isInstancedMesh) at.push(o.instanceMatrix, o.instanceColor);
    for (const a of at) if (a) { const d = a.isInterleavedBufferAttribute ? a.data : a; visita(d, 'array', d); }
    for (const m of [o.material].flat()) if (m) { for (const k in m.uniforms ?? {}) tex(m.uniforms[k]?.value); tex(m.map); }
  });
}
let vez = 0;
export function criarMemoria() {
  let nome = null, fora = [], gravado = [], fazendo = null;
  const temCache = () => typeof caches !== 'undefined' && !!caches.open;
  /** grava em disco o que as cenas têm de pesado, menos o que as que ficam também usam. Pode começar antes: nada muda para o jogo */
  async function gravar(cenas, ficam) {
    if (!temCache()) return; const usa = new Set(), L = []; for (const c of ficam) arraysDe(c, (d, k) => usa.add(d));
    const grupos = new Map();   // vários donos podem dividir o mesmo array
    for (const c of cenas) arraysDe(c, (d, k, v) => { if (usa.has(d) || !d[k] || d[k].byteLength < MINIMO) return; usa.add(d); const a = d[k], q = grupos.get(a); if (q) q.donos.push([d, k, v]); else grupos.set(a, { a, donos: [[d, k, v]], versao: v.version }); });
    // array que mora dentro de um buffer maior fica de fora: soltar um pedaço não libera nada
    for (const q of grupos.values()) if (q.a.byteOffset === 0 && q.a.byteLength === q.a.buffer.byteLength) L.push(q);
    if (!nome) { nome = `${PREFIXO}${Date.now()}.${++vez}`; for (const n of await caches.keys()) if (n.startsWith(PREFIXO) && Date.now() - +n.slice(PREFIXO.length) > DIA) await caches.delete(n); }
    const cx = await caches.open(nome), pacotes = []; let p = null; for (const q of L) { if (!p || p.n + q.a.byteLength > PACOTE) pacotes.push(p = { n: 0, l: [] }); q.pacote = pacotes.length - 1; q.de = p.n; q.n = q.a.byteLength; p.n += q.n; p.l.push(q); }
    await Promise.all(pacotes.map((p, i) => cx.put(chave(i), new Response(new Blob(p.l.map((q) => q.a)))))); gravado = pacotes;
  }
  return {
    /** adianta a gravação enquanto a tela fecha */
    preparar(cenas, ficam) { fazendo ??= gravar(cenas, ficam).catch(() => { gravado = []; }); return fazendo; },
    /** solta a memória do que já está gravado e não mudou desde então. Devolve quantos bytes saíram */
    async descarregar(cenas, ficam) {
      if (fora.length) return 0; await this.preparar(cenas, ficam); fazendo = null; let n = 0;
      for (const p of gravado) for (const q of p.l) { if (q.donos.some(([d, k, v]) => d[k] !== q.a || v.version !== q.versao)) continue; q.tipo = q.a.constructor; const vazio = new q.tipo(0); for (const [d, k] of q.donos) d[k] = vazio; try { q.a.buffer.transfer?.(0); } catch { /* sem transfer, o coletor de lixo resolve */ } q.a = null; n += q.n; fora.push(q); }
      gravado = []; return n;
    },
    /** traz tudo de volta, igual ao que era. Devolve false se o disco falhou (o jogo então recarrega a página, já salvo) */
    async trazer() {
      if (!fora.length) return true;
      try {
        const cx = await caches.open(nome), por = new Map(); for (const q of fora) { if (!por.has(q.pacote)) por.set(q.pacote, []); por.get(q.pacote).push(q); }
        for (const [i, l] of por) { const r = await cx.match(chave(i)); if (!r) return false; const b = await r.arrayBuffer(); for (const q of l) { q.a = new q.tipo(b.slice(q.de, q.de + q.n)); for (const [d, k, v] of q.donos) { d[k] = q.a; if (v.isTexture) v.needsUpdate = true; } q.a = null; } }
        fora = []; return true;
      } catch { return false; }
    },
    get soltos() { return fora.reduce((s, q) => s + q.n, 0); },
  };
}
