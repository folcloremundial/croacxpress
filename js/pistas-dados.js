// Direção por pistas: onde mora cada um, dito com graça, e os mistérios do Vale e do Bosque com as suas pistas. Só dados (sem three.js): o robô de teste lê o mesmo arquivo.
// Posições do Bosque (zona 'bosque') são relativas ao centro dele, como em bosque.js.
/** o endereço falado de cada destino. Quem diz é quem acabou de receber a carta (ou o chefe); a carta na bolsa repete */
export const ENDERECOS = {
  'DONA LESMA': 'A CARTA DA DONA LESMA? PASSE A PONTE DE BAIXO E SIGA O CAMINHO. PROCURE UMA CONCHA COM VARAL NA PORTA.',
  'SEU TATU': 'A CARTA DO SEU TATU? VÁ PARA O LADO EM QUE O SOL SE PÕE. TEM UM MORRINHO COM PORTA, E ALGUÉM FUNGANDO LÁ DENTRO.',
  'DONA TARTARUGA': 'A CARTA DA DONA TARTARUGA? FICA DEPOIS DO MORRO DOS GIRASSÓIS. O TELHADO DELA É UM CASCO, NÃO TEM ERRO.',
  'OS GRILOS': 'A CARTA DOS GRILOS? DEPOIS DA PONTE DE CIMA, ONDE AS PEDRAS FAZEM CRI-CRI. SIGA A CANTORIA.',
  'DONA CORUJA': 'A CARTA DA DONA CORUJA? NO BOSQUE, ONDE AS ÁRVORES FICAM ALTAS. OUVIU UM UH-UH, CHEGOU.',
  'DEUS SAPO': 'O DEUS SAPO DORME NO ALTO DO MORRO, LÁ NO NORTE, ONDE O RIO NASCE.',
  'TÚNEL DO TRONCO': 'O TÚNEL É UM TRONCO DEITADO, NO OESTE, DEPOIS DO POÇO VELHO.',
  'VOVÓ MARIPOSA': 'A VOVÓ MARIPOSA MORA NO PÉ DE UMA ÁRVORE GIGANTE, PARA O OESTE. O TELHADO É LILÁS.',
  'DONA ARANHA': 'A DONA ARANHA MORA AO NORTE, PERTO DAS TEIAS DE PULAR. ESCUTE AS AGULHAS DE TRICÔ.',
  'SEU PREGUIÇA': 'O SEU PREGUIÇA MORA NO SUDESTE. SIGA O RONCO E OLHE A REDE.',
  LUMINHO: 'O LUMINHO ESTÁ NA CLAREIRA, NO MEIO DO BOSQUE, PERTO DA GRANDE LANTERNA.',
};
/** placas de madeira nas encruzilhadas: [x, z, [[para onde, emblema, x, z], ...]] */
const C = { lesma: ['DONA LESMA', 33, 34], tatu: ['SEU TATU', -58, 12], tartaruga: ['DONA TARTARUGA', 55, -2], grilos: ['OS GRILOS', 46, -50], coruja: ['DONA CORUJA', -44, -44], correio: ['CORREIO', -14, 62], morro: ['MORRO DO NORTE', -8, -100], poco: ['POÇO VELHO', -62, -18], moinho: ['MOINHO', 84, 60], ponte: ['PONTE', -0.1, -45.2] };
export const PLACAS = [
  { id: 'vila', x: -12.4, z: 42.6, para: ['lesma', 'tatu', 'correio'] }, { id: 'ponte', x: 9.6, z: 27.4, para: ['lesma', 'tartaruga', 'correio'] }, { id: 'pomar', x: 22.6, z: 30.2, para: ['lesma', 'moinho'] },
  { id: 'girassol', x: 39.6, z: 7.6, para: ['tartaruga', 'grilos'] }, { id: 'oeste', x: -37.6, z: 33, para: ['tatu', 'coruja', 'correio'] }, { id: 'velho', x: -32.6, z: -22.6, para: ['coruja', 'poco', 'correio'] }, { id: 'norte', x: -19.6, z: -41.6, para: ['grilos', 'morro', 'coruja'] },
].map((p) => ({ ...p, para: p.para.map((k) => ({ id: k, nome: C[k][0], x: C[k][1], z: C[k][2] })) }));
/** os pontos cardeais, para o texto das placas e das cartas sem endereço próprio */
export const LADOS = ['NORTE', 'NORDESTE', 'LESTE', 'SUDESTE', 'SUL', 'SUDOESTE', 'OESTE', 'NOROESTE'];
/** azimute: 0 = norte (−z), cresce para o leste (+x) */
export const azimute = (dx, dz) => Math.atan2(dx, -dz);
export const lado = (dx, dz) => LADOS[((Math.round(azimute(dx, dz) / (Math.PI / 4)) % 8) + 8) % 8];
// pistas: { t: brilho | pegadas | bilhete | som | morador, x, z, r: de onde se percebe }. morador: quem comenta (só depois de receber a carta).
// jeito: como se resolve. prêmio: chapéu (id de chapeus.js) ou móvel (id de moveis-premio.js); todos rendem a figura do álbum.
export const MISTERIOS = [
  { id: 'meias', zona: 'vale', nome: 'AS MEIAS DO VARAL', fig: 'TRÊS MEIAS E UM VENTO DANADO', pistas: [
    { t: 'morador', quem: 'lesma', dita: true, diz: 'DONA LESMA: O VENTO PASSOU NO MEU VARAL E NEM PEDIU LICENÇA. CADÊ AS MINHAS MEIAS?' },
    { t: 'brilho', obj: 'pregador', x: 28.5, z: 39.5, r: 2.2, diz: 'UM PREGADOR DE ROUPA, LONGE DO VARAL' } ] },
  { id: 'garrafa', zona: 'vale', nome: 'A CARTA QUE BOIA', fig: 'UMA CARTA DE ALGUÉM DEVAGARINHO', pistas: [
    { t: 'brilho', obj: 'rolha', x: 5.6, z: 51.8, r: 2.2, diz: 'UMA ROLHA MOLHADA. DE QUE GARRAFA?' },
    { t: 'som', x: 24, z: 65, r: 13, som: 'glub', grito: 'GLUB...', diz: 'ALGUMA COISA BOIA NA LAGOA: GLUB, GLUB' } ] },
  { id: 'poco', zona: 'vale', nome: 'A VOZ DO POÇO', fig: 'O ECO QUE GOSTA DE CANTORIA', pistas: [
    { t: 'bilhete', x: -52.9, z: -23.2, r: 1.7, diz: 'BILHETE: O POÇO VELHO ANDA TRISTE. ELE SÓ RESPONDE A QUEM COAXA.' },
    { t: 'som', x: -62, z: -18, r: 13, som: 'eco', grito: '(CRÓ?)', diz: 'UM COAXO FUNDO, VINDO DE BAIXO DA TERRA' } ] },
  { id: 'porta', zona: 'vale', nome: 'AS BATIDINHAS', fig: 'O RATINHO QUE RECEBE VISITA', x: -50.5, z: -55.5, jeito: 'coaxo', chapeu: 'cartola', pistas: [
    { t: 'morador', quem: 'coruja', diz: 'DONA CORUJA: TODA NOITE EU OUÇO UM TOC-TOC PEQUENININHO, LÁ PARA O LADO DO TRONCO DO GIGANTE. DEVE SER IMPRESSÃO.' },
    { t: 'pegadas', x: -43.5, z: -50.5, r: 2.4, diz: 'PEGADAS MENORES QUE UM SELO' },
    { t: 'som', x: -50.5, z: -55.5, r: 9, som: 'toc', grito: 'TOC TOC!', diz: 'TOC, TOC, TOC. TEM ALGUÉM EM CASA' } ],
    fim: ['RATINHO: OPA! VISITA QUE SABE COAXAR! ENTRE... AH. VOCÊ NÃO CABE.', 'RATINHO: ENTÃO LEVE A MINHA CARTOLA DE DOMINGO. EM VOCÊ ELA FICA PEQUENININHA E CHIQUE.'] },
  { id: 'farol', zona: 'vale', nome: 'A LUZ QUE PISCA', fig: 'O LAMPIÃO QUE ESPERAVA UM BARCO', x: 36.5, z: 79.5, jeito: 'pulo', movel: 'lampiao', pistas: [
    { t: 'brilho', obj: 'vidro', x: 40.5, z: 51.5, r: 2.2, diz: 'UM CACO DE VIDRO AMARELO. AINDA ESTÁ MORNO' },
    { t: 'bilhete', x: 38.5, z: 66.5, r: 1.7, diz: 'BILHETE: MARUJO, O LAMPIÃO EMPERROU. SÓ UM PULO BEM DADO NO CAIXOTE ACORDA ELE.' },
    { t: 'som', x: 36.5, z: 79.5, r: 10, som: 'range', grito: 'NHÉÉC...', diz: 'MADEIRA RANGENDO, E UMA LUZ QUE PISCA' } ],
    fim: ['CARTEIRO: ACENDEU! ESSE LAMPIÃO ESPEROU TANTO TEMPO POR UM BARCO...', 'CARTEIRO: TEM UM GÊMEO DELE DENTRO DO CAIXOTE. ESSE VAI MORAR LÁ EM CASA.'] },
  { id: 'antigo', zona: 'vale', nome: 'O PRIMEIRO CARTEIRO', fig: 'A MALA DE QUEM ANDOU PRIMEIRO', x: 52.5, z: -75.5, jeito: 'cava', chapeu: 'antigo', pistas: [
    { t: 'morador', quem: 'grilos', diz: 'OS GRILOS: CRI! NOSSO BISAVÔ CONTAVA DE UM CARTEIRO QUE ENTERROU A MALA NO MORRO, PERTO DO CORREIO ANTIGO!' },
    { t: 'bilhete', x: 49.2, z: -58.6, r: 1.7, diz: 'BILHETE: ENTREGUEI TUDO. A MALA EU DEIXO PARA O PRÓXIMO. PULE EM CIMA DA TERRA FOFA, TRÊS VEZES.' },
    { t: 'pegadas', x: 57.3, z: -68.7, r: 2.4, diz: 'PEGADAS DE SAPO... MAS NÃO SÃO MINHAS' } ],
    fim: ['CARTEIRO: UMA MALA DE CARTEIRO! E EM CIMA DELA, UM QUEPE TODO DESBOTADO.', 'CARTEIRO: PODE DESCANSAR, COLEGA. DAQUI EM DIANTE EU LEVO.'] },
  { id: 'atchim', zona: 'bosque', nome: 'O ESPIRRO SEM NARIZ', fig: 'O COGUMELO RESFRIADO', x: -11, z: -6.5, jeito: 'quieto', movel: 'abajur', pistas: [
    { t: 'som', x: -11, z: -6.5, r: 11, som: 'atchim', grito: 'ATCHIM!', diz: 'ALGUÉM ESPIRROU. E NÃO TEM NINGUÉM AQUI' },
    { t: 'brilho', obj: 'lenco', x: -5.5, z: -5.5, r: 2, diz: 'UM LENCINHO DO TAMANHO DE UMA FOLHA. USADO' } ],
    fim: ['COGUMELO: ...SNIF. PASSOU. TODO MUNDO CHEGA CORRENDO E LEVANTA PÓ. VOCÊ FICOU QUIETINHO COMIGO.', 'COGUMELO: TOME UM FILHOTE MEU. ELE ACENDE QUANDO ESTÁ CONTENTE.'] },
  { id: 'estrela', zona: 'bosque', nome: 'O PEDIDO PERDIDO', fig: 'A ESTRELA QUE TROPEÇOU NO CÉU', x: 17, z: 5.5, jeito: 'coaxo', chapeu: 'estrela', pistas: [
    { t: 'morador', quem: 'mariposa', diz: 'VOVÓ MARIPOSA: ONTEM CAIU UMA LUZ DO CÉU, PARA O LADO DO LESTE. PENSEI QUE FOSSE MEU ÓCULOS REFLETINDO.' },
    { t: 'brilho', obj: 'cristal', x: 10, z: 1.5, r: 2, diz: 'UM FARELO DE LUZ, AINDA QUENTE' } ],
    fim: ['ESTRELA: EU ESTAVA DORMINDO E CAÍ DA CAMA. A MINHA CAMA É O CÉU.', 'ESTRELA: SUBI OUTRA VEZ! FIQUE COM UMA PONTINHA MINHA NA CABEÇA. FAÇA UM PEDIDO.'] },
  { id: 'novelo', zona: 'bosque', nome: 'O FIO SEM FIM', fig: 'O NOVELO QUE FUGIU DO TRICÔ', x: -9.2, z: 14, jeito: 'leva', quem: 'aranha', movel: 'pufe', pistas: [
    { t: 'morador', quem: 'aranha', diz: 'DONA ARANHA: O MEU NOVELO ROSA ROLOU LADEIRA ABAIXO E NUNCA MAIS ESCREVEU. OITO PATAS E NÃO SEGUREI.' },
    { t: 'pegadas', obj: 'fio', x: 0.5, z: 4.5, r: 2.2, diz: 'UM FIO DE LÃ ROSA. VAI LONGE...' } ],
    fim: ['DONA ARANHA: MEU NOVELO! OLHA O TANTO DE FOLHA GRUDADA. AGORA ELE É UM NOVELO AVENTUREIRO.', 'DONA ARANHA: FIZ UM PUFE PARA VOCÊ. SENTE COM CARINHO, QUE EU PASSEI TRÊS NOITES NELE.'] },
];
/** quantos grupos de pontos contam como resolvidos, no que já está salvo */
export const resolvido = (mist, id) => (id === 'meias' ? mist.meias >= 2 : id === 'garrafa' ? mist.garrafa >= 3 : id === 'poco' ? mist.poco >= 2 : mist.feitos?.includes(id) === true);
export const quantos = (mist) => MISTERIOS.filter((m) => resolvido(mist, m.id)).length;
export const achadas = (mist, id) => (Array.isArray(mist.pistas?.[id]) ? mist.pistas[id] : []);

// ── o mapa do carteiro: o que já foi visto, em casas de 8 m. Uma linha do mapa por chave ("r0", "r1"...), em texto curto: assim o co-op junta linha por linha ──
export const MAPAS = { vale: { x0: -120, z0: -120, lado: 240, n: 30, chave: 'mapa' }, bosque: { x0: 360, z0: -40, lado: 80, n: 10, chave: 'mapaB' } };
export function lerMapa(mist, zona) {
  const M = MAPAS[zona], v = new Uint8Array(M.n * M.n), o = mist[M.chave];
  if (o && typeof o === 'object') for (let j = 0; j < M.n; j++) { const q = typeof o['r' + j] === 'string' ? parseInt(o['r' + j], 36) || 0 : 0; for (let i = 0; i < M.n; i++) v[j * M.n + i] = Math.floor(q / 2 ** i) % 2; } return v;
}
export function escreverMapa(mist, zona, v) {
  const M = MAPAS[zona], o = (mist[M.chave] ??= {}); for (let j = 0; j < M.n; j++) { let q = 0; for (let i = 0; i < M.n; i++) if (v[j * M.n + i]) q += 2 ** i; if (q) o['r' + j] = q.toString(36); }
}
/** abre a névoa em volta de um ponto; devolve se mudou */
export function revelar(v, zona, x, z, raio = 13) {
  const M = MAPAS[zona], c = M.lado / M.n; let mudou = false;
  for (let j = 0; j < M.n; j++) for (let i = 0; i < M.n; i++) { const dx = M.x0 + (i + 0.5) * c - x, dz = M.z0 + (j + 0.5) * c - z; if (dx * dx + dz * dz < raio * raio && !v[j * M.n + i]) { v[j * M.n + i] = 1; mudou = true; } } return mudou;
}
/** deixa em ordem o que veio do jogo salvo (ou de um save antigo, sem nada disto) */
export function arrumarMist(mist) {
  const ids = MISTERIOS.map((m) => m.id), novos = MISTERIOS.filter((m) => m.jeito).map((m) => m.id), lista = (v, ok) => [...new Set((Array.isArray(v) ? v : []).filter((q) => ok.includes(q)))];
  mist.feitos = lista(mist.feitos, novos); mist.vez = lista(mist.vez, ids); mist.fixo = ids.includes(mist.fixo) ? mist.fixo : null; mist.leva = mist.leva === true;
  for (const k of ['mapa', 'mapaB']) if (!mist[k] || typeof mist[k] !== 'object' || Array.isArray(mist[k])) mist[k] = {};
  const p = {}; for (const m of MISTERIOS) { const l = lista(mist.pistas?.[m.id], m.pistas.map((_, i) => i)); if (l.length) p[m.id] = l; } mist.pistas = p; return mist;
}

// ── a bússola: conta pura, para o teste conferir as regras ──
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** largura da faixa do "?" em radianos para cada lado: aperta com as pistas achadas e com a proximidade; 0 = ponto */
export const larguraMisterio = (n, de, d) => { const k = Math.min(1, n / de), base = k >= 1 ? 0.2 : k > 0.5 ? 0.4 : 0.72; return d < 9 ? 0 : base * Math.min(1, 0.25 + (d - 9) / 40); };
/** quais mistérios aparecem: o fixado (ou o da pista mais recente) e o mais perto. Nada antes da primeira pista */
export function naBussola(mist, lugares, sapo, perto = 60) {
  const cand = lugares.filter((q) => achadas(mist, q.id).length && !resolvido(mist, q.id)).map((q) => ({ ...q, d: Math.hypot(q.x - sapo.x, q.z - sapo.z) })), saida = []; if (!cand.length) return saida;
  const vez = (id) => mist.vez?.indexOf(id) ?? -1, um = cand.find((q) => q.id === mist.fixo) ?? [...cand].sort((a, b) => vez(b.id) - vez(a.id))[0]; saida.push(um);
  const outro = cand.filter((q) => q !== um && q.d < perto).sort((a, b) => a.d - b.d)[0]; if (outro) saida.push(outro); return saida;
}
/** onde um azimute cai na faixa: −1 (borda esquerda) a 1 (direita); atrás, encosta na borda do lado mais curto */
export const MEIA_VISTA = 1.75;
export function naFaixa(az, olhar) { const a = volta(az - olhar); return { k: Math.max(-1, Math.min(1, a / MEIA_VISTA)), fora: Math.abs(a) > MEIA_VISTA, a }; }
