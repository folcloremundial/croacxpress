// Dois atalhos do motor para celular (estresse no perfil do Redmi Note 13 Pro 5G, 25/12/2026). Nenhum muda resultado: só o caminho até ele.
import * as THREE from 'three';

// 1. Math.hypot do navegador monta uma lista a cada chamada, e o jogo chama milhares de vezes por quadro. A mesma conta dele (divide pelo maior e soma com
// compensação), escrita para 2 e 3 números: devolve exatamente os mesmos bits, sem criar nada. tools/sapo/testar-veloz.mjs compara os dois.
const original = Math.hypot, raiz = Math.sqrt;
export function hypot(a, b, c) {
  const n = arguments.length; if (n !== 2 && n !== 3) return original.apply(Math, arguments);
  a = a < 0 ? -a : +a; b = b < 0 ? -b : +b; c = n === 3 ? (c < 0 ? -c : +c) : 0;
  let m = a > b ? a : b; if (c > m) m = c; if (!(m > 0 && m < Infinity) || a !== a || b !== b || c !== c) return n === 3 ? original(a, b, c) : original(a, b);
  let q = a / m, v = q * q, s = v, r = s - v; q = b / m; v = q * q - r; let p = s + v; r = p - s - v; s = p; if (n === 3) { q = c / m; v = q * q - r; s += v; }
  return raiz(s) * m;
}
Math.hypot = hypot;

// 2. Posição de cada peça no mundo, refeita pelo motor em todas, em todo quadro. Pedra, árvore e cerca soltas na cena não saem do lugar: se nada mudou, não refaz.
// E o que está invisível não precisa ter a posição refeita a cada quadro: só o sapo carrega mais de 200 peças de roupa escondidas. Ao aparecer, refaz tudo de uma vez.
const refaz = THREE.Object3D.prototype.updateMatrixWorld;
THREE.Object3D.prototype.updateMatrixWorld = function (forca) {
  if (!this.visible && this.parent !== null) { this.pulou = true; return; }
  if (this.pulou === true) { this.pulou = false; forca = true; }
  if (this.matrixAutoUpdate && this.children.length === 0 && this.parent !== null && this.parent.isScene === true) {
    const p = this.position, q = this.quaternion, e = this.scale, a = this.antes;
    if (a === undefined) this.antes = new Float64Array(10).fill(NaN);
    else if (!forca && !this.matrixWorldNeedsUpdate && a[0] === p.x && a[1] === p.y && a[2] === p.z && a[3] === q.x && a[4] === q.y && a[5] === q.z && a[6] === q.w && a[7] === e.x && a[8] === e.y && a[9] === e.z && this.dono === this.parent) return;
    const n = this.antes; n[0] = p.x; n[1] = p.y; n[2] = p.z; n[3] = q.x; n[4] = q.y; n[5] = q.z; n[6] = q.w; n[7] = e.x; n[8] = e.y; n[9] = e.z; this.dono = this.parent;
  }
  refaz.call(this, forca);
};
