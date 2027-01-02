// Compatibilidade dos saves antigos: abre cada save de tools/sapo/saves-antigos/ no jogo, visita o Bosque e o Pântano, volta ao Vale,
// grava, e compara o resultado com o "retrato" tirado com a versão publicada antes da expansão dos mapas (27/12/2026).
//   node tools/sapo/testar-saves.mjs [pasta do jogo] [filtro, ex.: '^0[1-6]']   confere (é o teste das etapas)
//   node tools/sapo/testar-saves.mjs <pasta do jogo> --gravar   tira os retratos (só com o código de antes: um retrato novo apaga a referência)
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', gravar = process.argv.includes('--gravar'), SO = process.argv.slice(3).find((a) => !a.startsWith('--')), PASTA = new URL('./saves-antigos/', import.meta.url), n = (q) => Array.from({ length: q }, (_, i) => i);
const VALE = { fase: 'fim', tutFeito: 2, final: true, coroa: true, ventosas: true, nivelPulo: 2, vida: 4, vidaVale: [1, 1, 1, 1, 0], fome: 88, moedas: 214, moedasP: 340, selos: 9, up: { folego: 1 }, dia: 6, relogio: 2900, gotas: n(12), luzes: n(6).map(() => true), coral: n(4).map(() => true), meias: [true, true], garrafa: true, chapeus: ['quepe', 'palha', 'coroa'], chapeu: 'palha', peixes: [], stats: { entregas: 9 }, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, dicaFantasia: true, barco: true }, segredos: {}, mist: {} };
const FIM2 = { luzes: [0, 1, 2, 3], enx: [0, 1, 2, 3], bolotas: [0, 1, 2, 3, 4, 5], cartas: ['mariposa', 'aranha', 'preguica'], grande: true, bau: true };
const C3 = { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3, retalhos: [0, 2, 5], rali: 41.2, ensaio: 3 };
const C4 = { fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, eco: true, vez: 3, argolas: 2, caixas: ['rio'], corrida: { melhores: [60.5, 71], medalha: 2, vezes: 3 }, entregas: { feitas: ['fragil', 'urgente', 'aerea'], viu: true } };
const C5 = { fase: 'ninho', etapa: 'fim', gancho: true, prova: 'feita', cartao: true, real: true, desceu: true, falou: ['urbano', 'teca', 'ventinho', 'zum', 'arquivo', 'cegonha'], lugares: ['varanda', 'varal', 'redemoinho', 'arquivo', 'ninho'] };
/** o que cada save tem (o arquivo é a verdade; isto só serve para recriá-lo) */
const SAVES = {
  '01-comeco': { fase: 'cartas', tutFeito: 2, fome: 90, moedas: 12, selos: 1, entregues: ['tatu'], gotas: [0, 1, 2], vistos: { casaDica: true, vale: true, rolou: 2 } },
  '02-vale-v2-vida-em-lista': { fase: 'fim', final: true, vida: [1, 1, 1, 1], moedas: 77, selos: 5, ventosas: true },
  '03-vale-completo': VALE,
  '04-bosque-chegada': { ...VALE, c2: { fase: 'chegou' }, bosque: { luzes: [], enx: [-1, -1, -1, -1], bolotas: [1], cartas: [], grande: false, bau: false } },
  '05-bosque-meio': { ...VALE, c2: { fase: 'tarefas' }, bosque: { luzes: [0, 2], enx: [0, -1, 2, -1], bolotas: [0, 3, 7], cartas: ['mariposa'], grande: false, bau: false } },
  '06-bosque-fim': { ...VALE, c2: { fase: 'fim' }, bosque: FIM2 },
  '07-pantano-meio': { ...VALE, c2: { fase: 'fim' }, bosque: FIM2, c3: { pronto: true, fase: 'vozes', bolha: 3, sopro: true, vozes: 2, quem: ['cururu', 'rita'], cartas: ['ladislau', 'girinos'], retalhos: [1] } },
  '08-pantano-fim-com-roupas': { ...VALE, c2: { fase: 'fim' }, bosque: FIM2, c3: C3, moedas: 1320, moedasP: 1500, skins: { joaninha: 1, dragao: 1 }, f3: { argolas: 3, caixas: [], copa: { argolas: 2 }, neblina: { argolas: 1 } }, viz: { feitos: { cegonha: 1 }, bolso: { coco: 2, sacola: 1 } }, malandro: { fase: 'novo', levou: 0, n: 0 } },
  '09-serra-fim': { ...VALE, c2: { fase: 'fim' }, bosque: FIM2, c3: C3, c4: C4 },
  '10-ninho-meio': { ...VALE, c2: { fase: 'fim' }, bosque: FIM2, c3: C3, c4: C4, c5: { fase: 'ninho', etapa: 'ponte', falou: ['urbano', 'teca'], lugares: ['varanda', 'varal'] } },
  '11-lago-coroado': { ...VALE, c2: { fase: 'fim' }, bosque: FIM2, c3: C3, c4: C4, c5: C5, c6: { fase: 'fim', coroado: true, chegou: true }, chapeus: ['quepe', 'palha', 'coroa', 'real'], chapeu: 'real' },
  '12-bosque-estragado': { ...VALE, c2: { fase: 'fim' }, bosque: { luzes: [9], enx: [0, 1], bolotas: [2, 400], cartas: ['ninguem'], extra: 1 } },
};
if (gravar) for (const [k, d] of Object.entries(SAVES)) await writeFile(new URL(`${k}.json`, PASTA), JSON.stringify(d));
// o relógio, o tempo do céu e as cartas sorteadas do dia mudam a cada abertura
const FORA = ['ceu', 'relogio', 'cartasProx', 'fome'];
const MATA = '{"areas":[],"cartas":[],"levando":null,"sacos":[],"segredos":[],"festa":false}';   // a Mata do Bosque (Etapa 5) nasce vazia nos saves antigos
const ANEL = '{"areas":[],"sacos":[],"segredos":[],"corrida":null}';   // o anel do Pântano (Etapa 6), ainda sem nada feito
const MIST = ['feitos', 'vez', 'fixo', 'leva', 'mapa', 'mapaB', 'pistas'];   // a direção por pistas: os mistérios novos nascem sem pista, e o mapa abre onde o carteiro já esteve
const limpa = (d) => { const o = JSON.parse(JSON.stringify(d)); for (const k of FORA) delete o[k]; delete o.c2?.bal; if (JSON.stringify(o.c2?.mata) === MATA) delete o.c2.mata; if (JSON.stringify(o.c3?.anel) === ANEL) delete o.c3.anel; if (o.mist?.feitos?.length === 0 && JSON.stringify(o.mist.pistas) === '{}') for (const k of MIST) delete o.mist[k]; return JSON.parse(JSON.stringify(o).replace(/"\d{4}-\d\d-\d\d"/g, '"DIA"')); };   // bal: o tempo dos balões de fala, sorteado
function difs(a, b, onde = '') {
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return JSON.stringify(a) === JSON.stringify(b) ? [] : [`${onde}: era ${JSON.stringify(a)?.slice(0, 120)}, veio ${JSON.stringify(b)?.slice(0, 120)}`];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => difs(a[k], b[k], onde ? `${onde}.${k}` : k));
}
let ruim = 0; const nomes = (await readdir(PASTA)).filter((f) => /^\d.*\.json$/.test(f) && !f.includes('retrato') && (!SO || new RegExp(SO).test(f))).sort();
async function um(arq) {
  const salvo = JSON.parse(await readFile(new URL(arq, PASTA), 'utf8')), nome = arq.slice(0, -5), { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, salvo, busca: gravar ? '' : '&demanda=1' });
  const r = await p.evaluate(async (c2) => {
    const J = __jogo, foto = () => { J.salvar(); return J.lerSalvo(); }, passa = (k) => { for (let i = 0; i < k; i++) { __quadros(10); J.est.falas.length = 0; } };
    const abriu = foto(), b0 = JSON.stringify(abriu.bosque); let bosque = null, pantano = null;
    if (c2) { await J.montar?.('bosque'); J.irBosque(true); passa(6); bosque = foto(); }
    if (c2 === 'fim' && J.est.c3?.fase && J.est.c3.fase !== 'convite') { await J.montar?.('pantano'); J.entrarPelaHistoria(); passa(6); pantano = foto(); }
    J.irValeJa ? J.irValeJa() : 0; return { abriu, bosque, pantano, b0 };
  }, salvo.c2?.fase);
  const f = {}; for (const k of ['abriu', 'bosque', 'pantano']) f[k] = r[k] && limpa(r[k]); const alvo = new URL(`${nome}.retrato.json`, PASTA);
  if (gravar) { await writeFile(alvo, JSON.stringify(f)); console.log('gravado', nome, erros.length ? erros : ''); }
  else { const L = difs(Object.fromEntries(Object.entries(JSON.parse(await readFile(alvo, 'utf8'))).map(([k, d]) => [k, d && limpa(d)])), f); if (L.length || erros.length) { ruim++; console.log('FALHOU', nome, L.slice(0, 8), erros.slice(0, 3)); } else console.log('ok    ', nome); }
  await fechar();
}
for (let i = 0; i < nomes.length; i += 3) await Promise.all(nomes.slice(i, i + 3).map(um));
if (!gravar) console.log(ruim ? `FALHOU: ${ruim}` : `OK: ${nomes.length} saves antigos abrem, passeiam e regravam igual`); process.exit(ruim ? 1 : 0);
