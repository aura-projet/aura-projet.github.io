/** Studio photo pour les reflets : une pièce sombre, une grande boîte à lumière au-dessus, deux bandes sur les côtés. */
import { BackSide, BoxGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from 'three';

export function construireStudio(clair: boolean): { scene: Scene; liberer(): void } {
  const scene = new Scene();
  const aJeter: { dispose(): void }[] = [];
  const mur = new MeshBasicMaterial({ color: new Color(clair ? '#8d909c' : '#1c1e27'), side: BackSide });
  const piece = new BoxGeometry(20, 12, 20);
  aJeter.push(mur, piece);
  scene.add(new Mesh(piece, mur));
  const lampe = (l: number, h: number, x: number, y: number, z: number, force: number, teinte = '#ffffff') => {
    const m = new MeshBasicMaterial({ color: new Color(teinte).multiplyScalar(force), side: DoubleSide });
    const g = new PlaneGeometry(l, h);
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    o.lookAt(0, 0, 0);
    aJeter.push(m, g);
    scene.add(o);
  };
  lampe(8, 5, -3.5, 5.4, 2.5, clair ? 7 : 8.5, '#fff8f0');
  lampe(1.4, 7, 8.5, 2.2, 1.5, clair ? 5 : 8, '#eef2ff');
  lampe(1.2, 6, -8.8, 1.6, -3, clair ? 4 : 6, '#e9e4ff');
  lampe(9, 1, 0, 3.4, -9, clair ? 4 : 6.5, '#ffffff');
  // Le plateau renvoie un peu de lumière par-dessous.
  lampe(14, 14, 0, -5.6, 0, clair ? 0.85 : 0.14, '#ffffff');
  return { scene, liberer: () => aJeter.forEach((x) => x.dispose()) };
}
