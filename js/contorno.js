// Contorno de 1 pixel em volta do sapo do jogo: sem ele, verde sobre a grama verde some. O modelo não muda: cada malha é desenhada outra vez,
// por dentro e um pixel maior, num tom só. Empurrado um pouco para trás, só aparece na beirada do corpo e onde uma parte passa na frente da outra.
import * as THREE from 'three';
import { uniformes } from './material.js';

const tela = { value: new THREE.Vector2(320, 180) };
const mat = (ossos) => new THREE.ShaderMaterial({
  side: THREE.BackSide, defines: ossos ? { OSSOS: '' } : {}, uniforms: { tela, escPx: uniformes.escPx, corteAgua: uniformes.corteAgua },
  vertexShader: `
    #include <common>
    #include <skinning_pars_vertex>
    uniform vec2 tela; uniform float escPx; varying float vY;
    void main(){
      #include <skinbase_vertex>
      #include <beginnormal_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vec4 w = modelMatrix * vec4(transformed, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w;
      vec2 n = (projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * objectNormal, 0.0)).xy * tela; float l = length(n);
      if (l > 1e-5) gl_Position.xy += n / l * escPx * 2.1 / tela * gl_Position.w;
      vec4 v = viewMatrix * w; v.z -= 0.035; v = projectionMatrix * v; gl_Position.z = v.z / v.w * gl_Position.w;   // 3,5 cm para trás
    }`,
  fragmentShader: 'uniform float corteAgua; varying float vY; void main(){ if (vY < corteAgua) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }',
});
const COM = mat(true), SEM = mat(false);

function desenhar(r, cena, camera, geo, material, grupo) {
  if (!camera.isPerspectiveCamera || cena.overrideMaterial) return;   // na máscara da sombra e no mapa do sol, não
  r.getCurrentViewport(V); tela.value.set(V.z, V.w); r.renderBufferDirect(camera, cena, geo, this.isSkinnedMesh ? COM : SEM, this, grupo);
}
const V = new THREE.Vector4();
// bolsa e quepe ficam um tom mais acesos só no sapo do jogo (as cores são as mesmas): a tampa e a copa pegam luz até de lado
// só as partes grandes, que formam a silhueta: dedo, fivela e costura já têm cor que aparece na grama (e o limite de triângulos agradece)
const LINHA = new Set(['Green', 'Perna', 'Red', 'Bolsa', 'Tampa', 'Quepe', 'Aba']);
const ACESO = { Tampa: 0.3, Bolsa: 0.22, Bolso: 0.22, Quepe: 0.4, Distintivo: 0.5, Fivela: 0.5, Argola: 0.5, Carta: 0.4 };
/** liga o contorno em todas as malhas do sapo dentro de `o` (pode chamar de novo: roupa e chapéu novos entram) */
export function contornar(o) { o.traverse((m) => { const u = m.isMesh && m.material.uniforms; if (!u?.cl || !m.geometry.attributes.normal) return; const n = m.material.name, k = ACESO[n]; if (LINHA.has(n)) m.onAfterRender = desenhar; if (k) u.claro.value = k; }); }
