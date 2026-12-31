// Inspetor da revisão automática: procura defeito NOVO no jogo, sem precisar de foto aprovada, e escreve para cada um o
// que é, onde (área, posição, arquivo e linha do código provável), um print e um prompt pronto para o Code corrigir,
// seguindo a skill croacxpress-master. Sem IA: tudo é medido dentro do jogo, com relógio virtual.
//   node tools/sapo/ci-inspetor.mjs [pasta do jogo] [pasta de saída] [relatório.md] [link da rodada]
// Confere:
//   · copa solta: o topo de cada tronco do Vale tem de estar coberto pela copa (raio de baixo para cima a partir do tronco)
//   · câmera dentro de objeto: o sapo anda de verdade pelo Vale, Bosque e treino com a câmera do jogo; a câmera não pode
//     encostar numa parede, pedra ou casa (raio para a frente)
//   · câmera tapada sem pontilhado: algo sólido entre a câmera e o sapo e o jogo não abriu o pontilhado
//   · sapo preso: andando para um ponto, não sai do lugar
//   · sapo atravessou o chão
//   · triângulos por quadro acima do teto da skill (92.000), medidos só na tela (sem a passada de sombra)
//   · textura sem NearestFilter (regra da skill) ou sem imagem
//   · arquivo do jogo que não carregou e erro no console
// Problema já conhecido (teste/referencias/inspetor.json, gravado pelo "atualizar referências") aparece como pendente e
// não trava o PR; só problema novo trava.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { abrir } from './bancada.mjs';
import { instalarOlho } from './ci-olho.mjs';

const [pasta = '.', SAIDA = 'revisao-inspetor', RELATORIO, RODADA = ''] = process.argv.slice(2);
const RAIZ = resolve(pasta), t0 = Date.now(), TETO = 92000;
rmSync(SAIDA, { recursive: true, force: true }); mkdirSync(SAIDA, { recursive: true });
const CONHECIDOS = (() => { try { return new Set(JSON.parse(readFileSync(join(RAIZ, 'teste/referencias/inspetor.json'), 'utf8')).ids); } catch { return null; } })();
const achados = [], faltou = new Set(), erros = [];
/** linha do código onde está o trecho (grep), para o prompt já apontar o lugar */
const linha = (arq, trecho) => { try { const n = execFileSync('grep', ['-n', '-m1', '-F', trecho, join(RAIZ, arq)], { encoding: 'utf8' }).split(':')[0]; return `${arq}:${n}`; } catch { return arq; } };

async function area(nome, opcoes, roteiro) {
  if (process.env.SO && !nome.toLowerCase().includes(process.env.SO.toLowerCase())) return;   // SO=vale: só uma área (para conferir uma correção mais rápido)
  let b; try { b = await abrir(RAIZ, { virtual: true, desenhar: false, dpr: 1, tela: { width: 1280, height: 720 }, ...opcoes, salvo: { ceu: { h: 10, d: 2, c: 'limpo', r: 300 }, ...(opcoes.salvo ?? {}) } }); }
  catch (e) { erros.push(`${nome}: o jogo não abriu (${String(e.message ?? e).split('\n')[0].slice(0, 200)})`); return; }
  b.p.on('response', (r) => { if (r.status() >= 400 && !/\/api\//.test(r.url())) faltou.add(new URL(r.url()).pathname); });
  await b.p.evaluate(instalarOlho);
  await b.p.evaluate(async () => {
    const THREE = await import('three'), J = __jogo, M = __motor, s = () => J.sapo, ray = new THREE.Raycaster();
    const R = (window.__insp = { achados: [], tri: [], THREE });
    R.anda = (n = 1) => { for (let k = 0; k < n; k++) { __quadros(1); J.est.falas = []; J.est.aviso = null; } };
    R.tecla = (code, d) => window.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code, bubbles: true }));
    R.solidos = () => { const fora = new Set(); s().corpo.traverse((o) => fora.add(o)); s().pernas?.traverse?.((o) => fora.add(o)); const l = []; M.cenaAtual().traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.visible && !fora.has(o) && !o.material?.transparent) l.push(o); }); return l; };
    /** print do que o jogador vê agora (câmera do jogo) */
    R.print = () => { window.__desenhar = true; M.renderer.render(M.cenaAtual(), M.camera); const im = document.getElementById('tela').toDataURL('image/png'); window.__desenhar = false; return im; };
    // com o pontilhado do que está colado na lente, como no quadro do jogador (o jogo só o liga na hora de desenhar)
    R.fundo = (lim) => { const l = J.uniformes?.perto, l0 = l?.value; if (l) l.value = 1 + (J.cam.funde ?? 0); const v = __olho.perto(lim); if (l) l.value = l0; return v; };
    R.sapoTapado = () => __olho.tapa([s().x, s().y + 0.3, s().z]);
    /** triângulos desenhados na tela num quadro (sem sombra: __gl separa o que vai para a tela do que vai para mapas) */
    R.triangulos = () => { window.__desenhar = true; const a = __gl.tri; M.renderer.render(M.cenaAtual(), M.camera); const t = __gl.tri - a; window.__desenhar = false; return Math.round(t); };
    /** anda de verdade até cada ponto com a câmera do jogo atrás do sapo, conferindo câmera, sapo e triângulos */
    R.percorrer = (areaNome, pontos, altura) => {
      const sol = R.solidos(); let f = 0, maxTri = { t: 0 };
      for (const alvo of pontos) {
        R.tecla('KeyW', true); let parado = 0, ult = { x: s().x, z: s().z };
        for (let k = 0; k < 900 && Math.hypot(alvo.x - s().x, alvo.z - s().z) > 1.8; k++) {
          J.cam.yaw = Math.atan2(-(alvo.x - s().x), -(alvo.z - s().z)); R.anda(1); f++;
          if (f % 30 === 0) { const d = Math.hypot(s().x - ult.x, s().z - ult.z); parado = d < 0.15 ? parado + 1 : 0; ult = { x: s().x, z: s().z };
            if (parado === 10) {   // parou: se escapa andando para algum lado, era só um obstáculo no caminho reto (contorna pulando o trecho); se não sai para lado nenhum, ficou preso de verdade
              R.tecla('KeyW', false); R.anda(4); const x0 = s().x, z0 = s().z, img = R.print(); let sai = false;
              for (let a = 0; a < 8 && !sai; a++) { J.cam.yaw = a * Math.PI / 4; R.tecla('KeyW', true); R.anda(40); R.tecla('KeyW', false); R.anda(4); sai = Math.hypot(s().x - x0, s().z - z0) > 0.8; }
              if (!sai) R.achados.push({ tipo: 'preso', area: areaNome, x: x0, z: z0, alvo: alvo.nome, print: img });
              const d = Math.hypot(alvo.x - s().x, alvo.z - s().z); J.sapo.colocar(alvo.x + (s().x - alvo.x) / d * 3, alvo.z + (s().z - alvo.z) / d * 3); R.anda(10); break; } }
          if (altura && s().estado === 'chao' && s().y < altura(s().x, s().z) - 0.8) R.achados.push({ tipo: 'chao', area: areaNome, x: s().x, z: s().z, y: s().y, print: R.print() });
          if (f % 12) continue;
          const C = M.camera; C.updateMatrixWorld(); const p = C.position.clone(), q = new THREE.Vector3(s().x, s().y + 0.35, s().z), dir = q.clone().sub(p), dist = dir.length(); dir.normalize();
          // câmera colada: 15 raios pela tela; se metade bate em algo a menos de 0,6 m, o jogador vê uma parede chapada ou o lado de dentro
          let perto = 0, quem = {}, dmin = 9; ray.setFromCamera({ x: 0, y: 0 }, C); ray.near = 0; ray.far = 0.6; if (ray.intersectObjects(sol, false).length) for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) for (const v of [-0.6, 0, 0.6]) { ray.setFromCamera({ x: u, y: v }, C); ray.near = 0; ray.far = 0.6; const h = ray.intersectObjects(sol, false)[0];
            if (h) { perto++; const n = h.object.name || h.object.geometry.type; quem[n] = (quem[n] ?? 0) + 1; dmin = Math.min(dmin, h.distance); } }
          const cobre = perto >= 8 ? R.fundo(1.2) : 0; if (cobre >= 0.3) R.achados.push({ tipo: 'camera-colada', area: areaNome, x: s().x, z: s().z, d: dmin, cobre: Math.round(cobre * 100), objeto: Object.entries(quem).sort((a, b) => b[1] - a[1])[0][0], print: R.print() });
          ray.set(p, dir); ray.near = 0.05; ray.far = Math.max(0.1, dist - 0.4); const tapa = ray.intersectObjects(sol, false)[0];
          if (tapa && (J.uniformes?.tapa?.value ?? 1) < 0.3) { const k = R.sapoTapado(); if (k > 0.6) R.achados.push({ tipo: 'tapada', area: areaNome, x: s().x, z: s().z, cobre: Math.round(k * 100), objeto: tapa.object.name || tapa.object.geometry.type, print: R.print() }); }
          if (f % 60 === 0) { const t = R.triangulos(); R.tri.push(t); if (t > maxTri.t) maxTri = { t, x: s().x, z: s().z, print: t > 92000 ? R.print() : null }; }
        }
        R.tecla('KeyW', false); R.anda(8);
      }
      if (maxTri.t > 92000) R.achados.push({ tipo: 'triangulos', area: areaNome, x: maxTri.x, z: maxTri.z, t: maxTri.t, acima: R.tri.filter((t) => t > 92000).length, de: R.tri.length, mediana: [...R.tri].sort((a, b) => a - b)[R.tri.length >> 1], print: maxTri.print });
      R.tri = [];
    };
    /** texturas: NearestFilter (regra da skill) e imagem carregada */
    R.texturas = (areaNome) => { const vistas = new Set(); M.cenaAtual().traverse((o) => { for (const m of [].concat(o.material ?? [])) for (const k of ['map', 'alphaMap', 'emissiveMap', 'normalMap']) { const t = m?.[k]; if (!t || vistas.has(t)) continue; vistas.add(t);
      const img = t.image && (t.image.width || t.image.data); if (!img) R.achados.push({ tipo: 'textura-sem-imagem', area: areaNome, nome: t.name || m.name || o.name || k });
      else if (t.magFilter !== THREE.NearestFilter || (t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.NearestMipmapNearestFilter)) R.achados.push({ tipo: 'textura-filtro', area: areaNome, nome: t.name || m.name || o.name || k }); } }); };
  });
  const r = await b.p.evaluate(roteiro).catch((e) => ({ erro: e.message }));
  if (r?.erro) erros.push(`${nome}: ${r.erro}`);
  achados.push(...(await b.p.evaluate(() => __insp.achados).catch(() => [])));
  erros.push(...b.erros.map((e) => `${nome}: ${e}`)); await b.fechar();
}

await Promise.all([
  area('Vale do Brejo', { salvo: { fase: 'fim', final: true } }, () => {
    const J = __jogo, M = __motor, R = __insp, { THREE } = R; R.anda(60); R.texturas('Vale do Brejo');
    // copas: raio de dentro do tronco para cima; a copa tem de começar logo acima do topo
    const sol = R.solidos(), ray = new THREE.Raycaster();
    for (const t of J.mundo.arvores ?? []) { const esc = (t.topo - t.base) / 4.2; ray.set(new THREE.Vector3(t.x, t.topo - 0.4 * esc, t.z), new THREE.Vector3(0, 1, 0)); ray.near = 0; ray.far = 6; const h = ray.intersectObjects(sol, false)[0], vao = h ? h.distance / esc : 99;
      if (vao > 0.9) { M.camera.position.set(t.x + 4 * esc, t.topo + 0.4 * esc, t.z + 4 * esc); M.camera.lookAt(t.x, t.topo + 0.4 * esc, t.z); M.camera.updateMatrixWorld(); R.achados.push({ tipo: 'copa', area: 'Vale do Brejo', x: t.x, z: t.z, vao: h ? +(h.distance).toFixed(2) : null, print: R.print() }); } }
    R.percorrer('Vale do Brejo', [...J.CASAS.map((c) => ({ x: c.caixa.x, z: c.caixa.z, nome: `caixa de ${c.nome}` })), { x: J.CORREIO.x, z: J.CORREIO.z, nome: 'correio' }], J.altura);
    return {};
  }),
  area('Bosque dos Vaga-lumes', {}, () => {
    const J = __jogo, M = __motor, R = __insp; J.irBosque(true); R.anda(90); R.texturas('Bosque dos Vaga-lumes');
    R.percorrer('Bosque dos Vaga-lumes', [...M.bosque.casas.map((c, i) => ({ x: c.caixa.x, z: c.caixa.z, nome: `caixa ${i + 1} do Bosque` })), { ...M.bosque.saida, nome: 'saída do Bosque' }]);
    return {};
  }),
  area('Quintal do treino', {}, () => {
    const J = __jogo, R = __insp, e = J.est, T = J.treino; e.fase = 'tutorial'; e.zona = 'patio'; J.patio.cena.add(J.sapo.corpo); J.patio.reiniciar(); J.sapo.colocar(J.patio.nascer.x, J.patio.nascer.z); R.anda(30); R.texturas('Quintal do treino');
    R.percorrer('Quintal do treino', [{ ...T.placa, nome: 'placa' }, { ...T.bandeira, nome: 'bandeirinha' }, { ...T.caixa, nome: 'caixa vermelha' }, { ...T.portao, nome: 'portão' }]);
    return {};
  }),
]);

// ── juntar casos parecidos (mesmo tipo, área e lugar a menos de 4 m) e dar a cada um um código estável ──
const grupos = [];
for (const a of achados) {
  const g = grupos.find((q) => q.tipo === a.tipo && q.area === a.area && (a.x === undefined || Math.hypot(q.x - a.x, q.z - a.z) < 4) && (q.nome ?? '') === (a.nome ?? ''));
  if (g) { g.vezes++; continue; } grupos.push({ ...a, vezes: 1 });
}
for (const f of faltou) grupos.push({ tipo: 'arquivo', area: 'jogo', nome: f, vezes: 1 });
for (const e of erros) grupos.push({ tipo: 'erro', area: e.split(':')[0], nome: e.slice(e.indexOf(':') + 1).trim().slice(0, 300), vezes: 1 });
const NOMES = { malhao: 'peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)', soltos: 'objetos soltos juntados (js/juntos.js juntarSoltos)', BufferGeometry: 'objeto sem nome' };
for (const g of grupos) if (g.objeto) g.objeto = NOMES[g.objeto] ?? g.objeto;
const lugar = (g) => (g.x === undefined ? '' : `x=${g.x.toFixed(1)}, z=${g.z.toFixed(1)}`);
const idDe = (g) => [g.tipo, g.area, g.tipo === 'triangulos' ? '' : g.x === undefined ? (g.nome ?? '') : `${Math.round(g.x / 4) * 4},${Math.round(g.z / 4) * 4}`].join('|');   // triângulos: um por área (o ponto do pico muda à toa)

const SKILL = 'Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.';
const TESTE = 'Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.';
const MODELO = {
  copa: (g) => ({ titulo: 'Copa de árvore solta do tronco', oque: `o topo do tronco fica à mostra: entre o fim do tronco e o começo da copa há ${g.vao ?? 'mais de 6'} m de vão`, onde: linha('js/mundo.js', '// ── árvores: tronco + copa'),
    pedido: 'A skill pede copas cheias cobrindo o topo do tronco, sem falhas. Ache por que os tufos da copa desta árvore ficaram altos demais (altura dos tufos x topo do tronco de 4,2·esc) e corrija para a copa começar no topo do tronco, sem mudar a colisão da copa (base 4,0·esc) nem as outras árvores que estão certas.' }),
  'camera-colada': (g) => ({ titulo: 'Câmera entrando num objeto', oque: `a câmera do jogo fica colada em "${g.objeto}" (${g.cobre}% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada`, onde: linha('js/main.js', 'function atualizarCamera'),
    pedido: 'A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.' }),
  tapada: (g) => ({ titulo: 'Objeto tapa o sapo e não vira pontilhado', oque: `o sapo some atrás de "${g.objeto}" (${g.cobre}% dele coberto na tela) e o jogo não abre o pontilhado`, onde: linha('js/main.js', 'o que ficar entre a câmera e o sapo se abre em pontilhado'),
    pedido: 'O objeto não está no sistema de colisão que a câmera consulta (livres). Inclua o colisor que acompanha a forma visual dele (a skill proíbe caixa invisível genérica) ou faça o pontilhado pegá-lo.' }),
  preso: (g) => ({ titulo: 'Sapo fica preso no cenário', oque: `andando para ${g.alvo}, o sapo parou e não conseguiu sair andando para nenhum dos 8 lados`, onde: linha('js/colisao.js', 'function empurrar'),
    pedido: 'Veja qual colisor segura o sapo nesse ponto e se ele acompanha a forma visual (a skill pede colisão fiel à geometria). Corrija o colisor desse lugar sem mexer na física geral.' }),
  chao: (g) => ({ titulo: 'Sapo atravessou o chão', oque: `o sapo ficou ${(g.y ?? 0).toFixed(2)} m de altura, abaixo do chão desenhado`, onde: linha('js/terreno.js', 'export function altura'),
    pedido: 'Compare a altura da física com a malha desenhada nesse ponto e corrija o descompasso.' }),
  triangulos: (g) => ({ titulo: 'Triângulos acima do teto da skill', oque: `${g.area}: até ${g.t.toLocaleString('pt-BR')} triângulos na tela num quadro (mediana ${g.mediana.toLocaleString('pt-BR')}); ${g.acima} de ${g.de} medições passaram de 92.000`, onde: g.area.startsWith('Bosque') ? 'js/bosque.js' : g.area.startsWith('Quintal') ? 'js/patio.js' : `js/mundo.js, js/vegetacao.js`,
    pedido: 'A skill fixa 92.000 triângulos como teto absoluto. Meça o que mais pesa nesse ponto (renderer.info por grupo de malha), reduza pelo corte por distância e instâncias, sem tirar detalhe de perto nem mudar a identidade visual. Se o teto for por cena e não por quadro, diga e não mexa.' }),
  'textura-filtro': (g) => ({ titulo: 'Textura sem NearestFilter', oque: `a textura "${g.nome}" fica suavizada`, onde: 'onde a textura é criada (procure o nome no código)', pedido: 'A skill exige THREE.NearestFilter em toda textura. Ajuste magFilter e minFilter dela.' }),
  'textura-sem-imagem': (g) => ({ titulo: 'Textura sem imagem', oque: `a textura "${g.nome}" está sem imagem carregada`, onde: 'onde a textura é criada (procure o nome no código)', pedido: 'Descubra por que a imagem não chegou e corrija.' }),
  arquivo: (g) => ({ titulo: 'Arquivo do jogo não carregou', oque: `\`${g.nome}\` deu erro ao carregar`, onde: g.nome.replace(/^\//, ''), pedido: 'Confira se o arquivo existe, se o nome bate com o código e se o construir.mjs o leva para o dist.' }),
  erro: (g) => ({ titulo: 'Erro no console do jogo', oque: g.nome, onde: 'procure a mensagem no código', pedido: 'Ache a origem do erro e corrija sem esconder a mensagem.' }),
};
const itens = grupos.map((g) => { const m = MODELO[g.tipo](g), id = idDe(g), novo = !CONHECIDOS || !CONHECIDOS.has(id); return { ...g, ...m, id, novo }; });
itens.forEach((it, i) => { it.n = i + 1; if (it.print) { it.arq = `${String(it.n).padStart(2, '0')}-${it.tipo}.png`; writeFileSync(join(SAIDA, it.arq), Buffer.from(it.print.split(',')[1], 'base64')); } });
const promptDe = (it) => [SKILL, `Problema (achado pela vigia automática${RODADA ? `, ${RODADA}` : ''}): ${it.titulo.toLowerCase()} — ${it.oque}.`,
  `Onde: ${it.area}${lugar(it) ? `, ${lugar(it)}` : ''}${it.vezes > 1 ? ` (visto ${it.vezes} vezes ali perto)` : ''}. Código provável: ${it.onde}.`, `O que fazer: ${it.pedido}`, TESTE].join('\n');
writeFileSync(join(SAIDA, 'achados.json'), JSON.stringify({ ids: itens.map((i) => i.id), itens: itens.map(({ print, ...r }) => ({ ...r, prompt: promptDe(r) })) }, null, 1));

const novos = itens.filter((i) => i.novo), seg = ((Date.now() - t0) / 1000).toFixed(0);
console.log(itens.map((i) => `${i.novo ? 'NOVO  ' : 'antigo'} ${i.titulo} | ${i.area} ${lugar(i)} | ${i.oque}`).join('\n') || 'nenhum problema');
console.log(novos.length ? `${novos.length} PROBLEMA(S) NOVO(S)` : `TUDO CERTO (${seg} s)${itens.length ? `, ${itens.length} pendente(s) já conhecido(s)` : ''}`);
if (RELATORIO) {
  const L = [`### Inspetor: ${novos.length ? `❌ ${novos.length} problema(s) novo(s)` : itens.length ? `⚠️ nenhum problema novo, ${itens.length} pendente(s) já conhecido(s)` : '✅ nenhum problema encontrado'}`, '',
    'Procura defeito sem precisar de foto aprovada: copa solta, câmera entrando em objeto ou tapada, sapo preso ou atravessando o chão, triângulos acima de 92.000, textura sem NearestFilter, arquivo faltando e erro no console. Cada item traz o prompt pronto para o Code.', ''];
  for (const it of itens) L.push(`#### ${it.n}. ${it.novo ? '❌' : '⚠️'} ${it.titulo}${it.novo ? '' : ' (já conhecido)'}`, '', `- **O que é:** ${it.oque}.`, `- **Onde:** ${it.area}${lugar(it) ? `, ${lugar(it)}` : ''}${it.vezes > 1 ? ` (${it.vezes} vezes ali perto)` : ''}. Código provável: \`${it.onde}\`.`, ...(it.arq ? [`- **Print:** ![${it.titulo}](IMAGENS/${it.arq})`] : []), '', '<details><summary>Prompt pronto para o Code</summary>', '', '```text', promptDe(it), '```', '', '</details>', '');
  if (!itens.length) L.push('Nada encontrado nesta rodada.', '');
  L.push(`Tempo: ${seg} s.`, ''); writeFileSync(RELATORIO, L.join('\n'));
}
process.exit(novos.length ? 1 : 0);
