/**
 * Prépare le rendu Blender : maquette.glb (la géométrie) et infos.json (déplacements, caméras, points des étiquettes).
 * Lancer « npx vite tools/rendu3d », ouvrir la page et cliquer sur « Exporter ».
 */
import { Box3, InstancedMesh, LineSegments, Matrix4, Mesh, Object3D, PerspectiveCamera, Vector3 } from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { construireMaquette } from './modeles';
const AZ = [0.36, 0.5, 0.2, 0.55, 0.24, 0.36], HT = [0.44, 0.44, 0.92, 0.5, 0.44, 0.44];
async function sortir(aspects: Record<string, [number, boolean]>) {
  await document.fonts.load('600 20px "Instrument Sans"'); await document.fonts.ready;
  const q = construireMaquette(); q.teinter({ accent: '#b9a3ff', encre: '#f1f2f6', clair: false });
  const cams: any = {};
  for (const [nom, [asp, compact]] of Object.entries(aspects)) {
    const cam = new PerspectiveCamera(24, asp, 0.2, 60), v = new Vector3(); cams[nom] = [];
    const viser = (a: number, h: number, r: number, c: Vector3) => { const ch = Math.cos(h); cam.position.set(c.x + Math.sin(a) * ch * r, c.y + Math.sin(h) * r, c.z + Math.cos(a) * ch * r); cam.lookAt(c); cam.updateMatrixWorld(); };
    AZ.forEach((a, k) => {
      q.poser([0, 1, 2, 3].map((i) => (k > i ? 1 : 0))); q.racine.updateMatrixWorld(true);
      const pts: Vector3[] = [];
      for (const o of k === 0 || k === 5 ? q.groupes : q.cadrages[k - 1]!) o.traverse((m) => { if (!(m instanceof Mesh)) return; if (m instanceof InstancedMesh) m.computeBoundingBox(); else m.geometry.computeBoundingBox(); const b = (m instanceof InstancedMesh ? m.boundingBox : m.geometry.boundingBox) as Box3; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new Vector3(x, y, z).applyMatrix4(m.matrixWorld)); });
      const c = new Box3().setFromPoints(pts).getCenter(new Vector3()), ens = k === 0 || k === 5 || (compact && k === 2), lx = ens ? 0.94 : compact ? 0.52 : 0.6, ly = ens ? 0.6 : 0.84; let loin = 40;
      for (let e = 0; e < 3; e++) { let pres = 1; loin = 40; for (let n = 0; n < 18; n++) { const d = (pres + loin) / 2; viser(a, HT[k]!, d, c); if (pts.every((p) => { v.copy(p).project(cam); return Math.abs(v.x) <= lx && Math.abs(v.y) <= ly; })) loin = d; else pres = d; }
        viser(a, HT[k]!, loin, c); let h = -9, b = 9; for (const p of pts) { v.copy(p).project(cam); h = Math.max(h, v.y); b = Math.min(b, v.y); } c.y += ((h + b) / 2) * Math.tan((cam.fov * Math.PI) / 360) * loin / Math.cos(HT[k]!); }
      cams[nom].push({ azimut: a, hauteur: HT[k], recul: loin, centre: c.toArray() });
    });
  }
  // Instances -> maillages simples ; lignes retirées (refaites dans Blender).
  const jeter: Object3D[] = [], inst: InstancedMesh[] = []; q.racine.traverse((o) => { if (o instanceof LineSegments) jeter.push(o); if (o instanceof InstancedMesh) inst.push(o); });
  jeter.forEach((o) => o.removeFromParent());
  for (const i of inst) { const m = new Matrix4(); for (let n = 0; n < i.count; n++) { i.getMatrixAt(n, m); const o = new Mesh(i.geometry, i.material); o.applyMatrix4(m); i.parent!.add(o); } i.removeFromParent(); }
  // Déplacements : position de chaque noeud, fermé puis ouvert, élément par élément.
  let n = 0; q.racine.traverse((o) => { o.name = 'n' + n++; });
  const lire = () => { const r: Record<string, number[]> = {}; q.racine.traverse((o) => { r[o.name] = o.position.toArray(); }); return r; };
  q.poser([0, 0, 0, 0]); const base = lire(), mouv: any[] = [];
  for (let p = 0; p < 4; p++) { q.poser([0, 1, 2, 3].map((i) => (i === p ? 1 : 0))); const r = lire(); for (const k in r) { const d = r[k]!.map((x, i) => x - base[k]![i]!); if (d.some((x) => Math.abs(x) > 1e-6)) mouv.push({ nom: k, part: p, de: base[k], d }); } }
  q.poser([0, 0, 0, 0]); q.racine.updateMatrixWorld(true);
  const ancres: any = {}; for (const k in q.ancres) ancres[k] = q.ancres[k]!.name;
  const flux = q.flux.map((f) => [f.de.name, f.vers.name, f.milieu.name]);
  const glb = (await new GLTFExporter().parseAsync(q.racine, { binary: true, onlyVisible: false })) as ArrayBuffer;
  return { glb, infos: JSON.stringify({ mouv, cams, ancres, flux }) };
}

const enregistrer = (contenu: BlobPart, nom: string) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu]));
  a.download = nom;
  a.click();
};
document.querySelector('button')!.addEventListener('click', async () => {
  const r = await sortir({ film: [1, false] });
  enregistrer(r.glb, 'maquette.glb');
  enregistrer(r.infos, 'infos.json');
});
