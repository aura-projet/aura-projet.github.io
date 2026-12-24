/**
 * Relief fin des matières, calculé dans le shader : grain du plastique moulé, couches d'impression 3D, métal brossé.
 * Il est exprimé en millimètres dans le repère de la pièce, donc sans texture à charger ni uv à préparer.
 */
import type { MeshStandardMaterial } from 'three';

export type Relief = 'grain' | 'couches' | 'brosse';

const BRUIT = /* glsl */ `
varying vec3 vPiece;
float auraHasard(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float auraBruit(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(auraHasard(i), auraHasard(i + vec3(1,0,0)), f.x), mix(auraHasard(i + vec3(0,1,0)), auraHasard(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(auraHasard(i + vec3(0,0,1)), auraHasard(i + vec3(1,0,1)), f.x), mix(auraHasard(i + vec3(0,1,1)), auraHasard(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

/* Hauteur du relief, puis la finesse du motif : elle sert à l'effacer quand il devient plus petit qu'un pixel. */
const HAUTEUR: Record<Relief, string> = {
  grain: 'float pas = 2.6; float h = auraBruit(vPiece * pas) * 0.05;',
  couches: 'float pas = 0.95; float h = (0.5 + 0.5 * cos(vPiece.y * pas * 6.2832)) * 0.06;',
  brosse: 'float pas = 3.4; float h = auraBruit(vPiece * vec3(0.12, pas, pas)) * 0.03;',
};

export function donnerRelief(m: MeshStandardMaterial, relief: Relief, force = 1) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPiece;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPiece = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${BRUIT}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * (0.93 + 0.14 * auraBruit(vPiece * 0.16)), 0.04, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        ${HAUTEUR[relief]}
        float taille = length(fwidth(vPiece)) * pas;
        h *= (1.0 - smoothstep(0.12, 0.42, taille)) * ${(force * 0.01).toFixed(5)};
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
        vec3 r1 = cross(py, normal), r2 = cross(normal, px);
        float det = dot(px, r1);
        vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
        normal = normalize(abs(det) * normal - g);
      }`);
  };
  m.customProgramCacheKey = () => `aura-${relief}-${force}`;
}
