// Fotos do céu e do clima no mesmo lugar do vale:
//   node tools/sapo/foto-ceu.mjs <pasta do jogo> <prefixo de saída> <hora:clima[:dia[:giro[:x[:z[:inclinação]]]]]> ...
// giro: 'sol' ou 'lua' vira a câmera para o astro, 'arco' para o lado oposto ao sol, ou um ângulo em radianos.
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida, ...lista] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, salvo: { fase: 'fim', final: true } });
await p.evaluate(() => { __jogo.est.vidaAlvo = [1, 1, 1, 1, 0]; for (let k = 0; k < 6000; k++) __ag.passo(1 / 60); });
for (const item of lista) {
  const [h, c, dia = 2, giro = 'sol', x = -4.5, z = 17.5, pitch = 0.08] = item.split(':');
  const info = await p.evaluate(([h, c, dia, giro, x, z, pitch]) => {
    const { sapo, cam, est, controle, clima } = __jogo; controle.teclas.clear(); window.__pular = true; est.chuva = [0, 0, 0, 0];
    clima.dia = dia; clima.preso = true; clima.nome = c; clima.arcoTem = true; clima.irParaHora(h); clima.hora = h; if (c === 'pos') clima.arcoF = 1;
    sapo.colocar(x, z); sapo.vx = sapo.vz = 0; cam.dist = 4.6;
    const q = (n) => { for (let i = 0; i < n; i++) { est.falas = []; est.aviso = null; est.trans = null; const a = giro === 'lua' ? clima.U.lua.value : clima.U.sol.value; let g = +giro; if (Number.isNaN(g)) g = Math.atan2(-a.x, -a.z) + (giro === 'arco' ? Math.PI : 0); cam.yaw = g; sapo.rumo = sapo.rumoAlvo = g + Math.PI; cam.pitch = Math.max(0.08, pitch); __quadros(1); } };
    q(260); window.__pular = false; q(1); const s = clima.U.sol.value, l = clima.U.lua.value; return { hora: clima.hora.toFixed(1), sol: s.toArray().map((v) => +v.toFixed(2)), lua: l.toArray().map((v) => +v.toFixed(2)), fase: clima.faseNome(), cena: clima.cenaCeu, longe: __motor.camera.far };
  }, [+h, c, +dia, giro, +x, +z, +pitch]);
  const im = await p.evaluate(() => { __gl.des = __gl.tri = 0; __quadros(1); return [document.getElementById('tela').toDataURL(), __gl.des, Math.round(__gl.tri)]; });
  writeFileSync(`${saida}${item.replaceAll(':', '_')}.png`, Buffer.from(im[0].split(',')[1], 'base64')); console.log(item, JSON.stringify(info), im[1], im[2]);
}
if (erros.length) console.log('ERROS', erros); await fechar();
