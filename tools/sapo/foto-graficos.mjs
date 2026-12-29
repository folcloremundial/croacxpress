// Fotos dos perfis e estilos gráficos no mesmo lugar. Uso: node tools/sapo/foto-graficos.mjs [jogo] [pasta] [lugar: vale|patio|bosque|pantano|casa] [perfis 0123] [estilos 0123]
import { abrir } from './bancada.mjs';
const [, , raiz = 'sapo', pasta = '.', lugar = 'vale', perfis = '0123', estilos = '0'] = process.argv;
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 3, busca: '&pantano=1', salvo: { fase: 'fim', final: true, c2: { fase: 'fim' }, vistos: { vale: true, casaDica: true, rolou: true, casa: true, dicaSelo: true }, c3: { pronto: true, fase: 'fim', cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], gancho: true } } });
await p.evaluate((l) => { const j = __jogo; document.getElementById('depurar').style.display = 'none'; if (l === 'bosque') j.irBosque(true); if (l === 'pantano') { j.entrarPelaHistoria(); __quadros(20); j.sapo.colocar(822, 3); } if (l === 'vale') { j.sapo.colocar(-26, 11); j.cam.yaw = 2.2; } if (l === 'vale2') { j.sapo.colocar(6, -8); j.cam.yaw = 0.4; } j.cam.pitch = 0.28; for (let k = 0; k < 150; k++) { __quadros(1); j.est.falas = []; } }, lugar);
for (const q of perfis) for (const e of estilos) {
  const r = await p.evaluate(([q, e]) => { const j = __jogo; j.graficos?.aplicar(+q, +e); __quadros(2); j.est.falas = []; window.__desenhar = true; __gl.des = __gl.tri = 0; j.graficos?.sombras.refazer(); __quadros(2); window.__desenhar = false; return [document.getElementById('tela').width, document.getElementById('tela').height, j.renderer.info.render.calls, j.renderer.info.render.triangles, j.graficos?.sombras.fotos]; }, [q, e]);
  await p.screenshot({ path: `${pasta}/${lugar}-${q}${e}.png`, scale: 'css' }); console.log(lugar, q, e, r.join(' '));
}
if (erros.length) console.log('ERROS', erros.slice(0, 3)); await fechar();
