/**
 * Maquette du matériel AURA, modélisée à la main (aucun modèle importé).
 * Les cotes sont en millimètres, la racine est ramenée à l'échelle de la scène.
 * Chaque pièce mobile connaît sa position assemblée et son décalage une fois démontée.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  Path,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { COUCHES_VM } from './contenu';
import { donnerRelief } from './matieres';

export const ECHELLE = 0.01;

export type Piece = {
  obj: Object3D;
  bx: number;
  by: number;
  bz: number;
  ex: number;
  ey: number;
  ez: number;
  part: number;
};

export type Teintes = {
  accent: string;
  encre: string;
  clair: boolean;
};

export type Maquette = {
  racine: Group;
  /** Les points visés par les étiquettes, rangés par nom. */
  ancres: Record<string, Object3D>;
  /** Pour chaque flux : d'où il part, où il arrive, où poser son étiquette. */
  flux: { de: Object3D; vers: Object3D; milieu: Object3D }[];
  /** Les quatre groupes, pour mesurer la place qu'ils prennent. */
  groupes: Object3D[];
  /** Pour chaque élément : ce qui doit tenir à l'écran quand la caméra s'en approche. */
  cadrages: Object3D[][];
  /** Un éclatement par élément, de 0 (fermé) à 1 (démonté). */
  poser(eclats: ArrayLike<number>): void;
  teinter(t: Teintes): void;
  liberer(): void;
};

const PI = Math.PI;

/* Positions des quatre éléments sur la table (mm). */
const POS_PI: [number, number, number] = [-75, 0, 20];
const POS_ALFA: [number, number, number] = [80, 0, 108];
const POS_ALIM: [number, number, number] = [-118, 0, 150];
const POS_SERVEUR: [number, number, number] = [102, 0, -112];
const TAILLE_SERVEUR = 0.8;

function hasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Formes ---------- */

function formeArrondie(l: number, p: number, r: number): Shape {
  const s = new Shape();
  const x = -l / 2;
  const y = -p / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + l - r, y);
  s.absarc(x + l - r, y + r, r, -PI / 2, 0, false);
  s.lineTo(x + l, y + p - r);
  s.absarc(x + l - r, y + p - r, r, 0, PI / 2, false);
  s.lineTo(x + r, y + p);
  s.absarc(x + r, y + p - r, r, PI / 2, PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, PI, PI * 1.5, false);
  return s;
}

function trouArrondi(cx: number, cy: number, l: number, p: number, r: number): Path {
  const s = new Path();
  const x = cx - l / 2;
  const y = cy - p / 2;
  s.moveTo(x + r, y);
  s.absarc(x + r, y + r, r, PI * 1.5, PI, true);
  s.lineTo(x, y + p - r);
  s.absarc(x + r, y + p - r, r, PI, PI / 2, true);
  s.lineTo(x + l - r, y + p);
  s.absarc(x + l - r, y + p - r, r, PI / 2, 0, true);
  s.lineTo(x + l, y + r);
  s.absarc(x + l - r, y + r, r, 0, -PI / 2, true);
  return s;
}

/** Plaque posée à plat : la forme est vue de dessus (son axe y pointe vers le fond), l'épaisseur monte. */
function plaque(forme: Shape, epaisseur: number, biseau = 0, courbe = 8): ExtrudeGeometry {
  const g = new ExtrudeGeometry(forme, {
    depth: epaisseur - biseau * 2,
    bevelEnabled: biseau > 0,
    bevelThickness: biseau,
    bevelSize: biseau,
    bevelOffset: -biseau,
    bevelSegments: 3,
    curveSegments: courbe,
  });
  g.rotateX(-PI / 2);
  if (biseau > 0) g.translate(0, biseau, 0);
  return g;
}

function boite(l: number, h: number, p: number, r = 0.8, seg = 2): BufferGeometry {
  const rayon = Math.min(r, l / 2 - 0.01, h / 2 - 0.01, p / 2 - 0.01);
  return new RoundedBoxGeometry(l, h, p, seg, rayon);
}

function fusion(liste: BufferGeometry[]): BufferGeometry {
  const plats = liste.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of plats) if (!g.getAttribute('uv')) g.setAttribute('uv', new Float32BufferAttribute(g.getAttribute('position').count * 2, 2));
  const g = mergeGeometries(plats, false);
  for (const s of liste) s.dispose();
  for (const s of plats) s.dispose();
  return g;
}

function pave(l: number, h: number, p: number, x: number, y: number, z: number): BufferGeometry {
  const g = new BoxGeometry(l, h, p);
  g.translate(x, y, z);
  return g;
}

/** Recale les uv d'une plaque sur son rectangle englobant (vue de dessus). */
function uvDessus(g: BufferGeometry, l: number, p: number) {
  const uv = g.getAttribute('uv') as BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / l + 0.5, uv.getY(i) / p + 0.5);
  uv.needsUpdate = true;
}

/* ---------- Textures ---------- */

function toile(l: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = l;
  c.height = h;
  return [c, c.getContext('2d') as CanvasRenderingContext2D];
}

/** Circuit imprimé : pistes, pastilles, et la sérigraphie du Pi quand `pi` est vrai. */
function textureCircuit(pi: boolean): CanvasTexture {
  const L = 1024;
  const H = 674;
  const [c, g] = toile(L, H);
  const rnd = hasard(pi ? 7 : 31);
  const X = (mm: number) => ((mm + 42.5) / 85) * L;
  const Z = (mm: number) => ((mm + 28) / 56) * H;
  g.fillStyle = '#1f8050';
  g.fillRect(0, 0, L, H);

  // Plans de masse : de grands aplats à peine plus sombres.
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(8,40,24,${0.05 + rnd() * 0.07})`;
    g.fillRect(rnd() * L, rnd() * H, 60 + rnd() * 240, 40 + rnd() * 160);
  }

  // Pistes en angles droits et à 45°.
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (let i = 0; i < 190; i++) {
    let x = rnd() * L;
    let y = rnd() * H;
    g.beginPath();
    g.moveTo(x, y);
    const n = 2 + Math.floor(rnd() * 4);
    let dir = Math.floor(rnd() * 8);
    for (let k = 0; k < n; k++) {
      const pas = 18 + rnd() * 90;
      const a = (dir * PI) / 4;
      x += Math.cos(a) * pas;
      y += Math.sin(a) * pas;
      g.lineTo(x, y);
      dir = (dir + (rnd() < 0.5 ? 1 : 7)) % 8;
    }
    g.strokeStyle = `rgba(150,232,186,${0.1 + rnd() * 0.13})`;
    g.lineWidth = 1.5 + rnd() * 2.2;
    g.stroke();
    g.fillStyle = 'rgba(214,236,190,0.6)';
    g.beginPath();
    g.arc(x, y, 3, 0, PI * 2);
    g.fill();
    g.fillStyle = 'rgba(10,40,25,0.7)';
    g.beginPath();
    g.arc(x, y, 1.2, 0, PI * 2);
    g.fill();
  }

  // Pastilles dorées en rangées.
  const rangee = (x0: number, z0: number, n: number, dx: number, dz: number) => {
    g.fillStyle = '#d7b45a';
    for (let i = 0; i < n; i++) {
      g.beginPath();
      g.arc(X(x0 + dx * i), Z(z0 + dz * i), 4.2, 0, PI * 2);
      g.fill();
    }
  };

  if (pi) {
    for (const [hx, hz] of [[-39, -24.5], [19, -24.5], [-39, 24.5], [19, 24.5]]) {
      g.fillStyle = '#d7b45a';
      g.beginPath();
      g.arc(X(hx), Z(hz), 37, 0, PI * 2);
      g.fill();
    }
    rangee(-34.13, -25.77, 20, 2.54, 0);
    rangee(-34.13, -23.23, 20, 2.54, 0);
    rangee(23, 22, 3, 2.54, 0);
    rangee(-24, 24.5, 2, 2.54, 0);

    g.strokeStyle = 'rgba(255,255,255,0.82)';
    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.lineWidth = 2;
    const cadre = (x: number, z: number, l: number, p: number) => g.strokeRect(X(x - l / 2), Z(z - p / 2), (l / 85) * L, (p / 56) * H);
    cadre(-13.5, 2, 16.5, 16.5);
    cadre(14.5, 4, 11, 11);
    cadre(-29, -12.5, 14, 12);
    cadre(-30, 14, 7, 7);
    cadre(-10, -24.5, 52, 6);
    g.font = '600 21px "Instrument Sans", Arial, sans-serif';
    g.fillText('Raspberry Pi 3 Model B+', X(-36), Z(-16.2));
    g.font = '500 14px "Instrument Sans", Arial, sans-serif';
    g.fillText('GPIO', X(-41.5), Z(-19.6));
    g.fillText('DISPLAY', X(-36), Z(-5));
    g.fillText('CAMERA', X(5), Z(8));
    g.fillText('PWR IN', X(-36.5), Z(19.5));
    g.fillText('HDMI', X(-13), Z(15));
    g.fillText('J14', X(15), Z(-12));
    g.fillText('USB', X(22), Z(11));
    g.fillText('ETHERNET', X(13), Z(-23));
  } else {
    for (let i = 0; i < 9; i++) rangee(-38 + rnd() * 70, -24 + rnd() * 48, 3 + Math.floor(rnd() * 8), 2, 0);
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 2;
    for (let i = 0; i < 14; i++) g.strokeRect(rnd() * L, rnd() * H, 30 + rnd() * 90, 24 + rnd() * 60);
  }

  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Pastille de lumière au sol, pour asseoir les objets sur un fond sombre. */
export function textureHalo(): CanvasTexture {
  const [c, g] = toile(256, 256);
  const d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  d.addColorStop(0, 'rgba(255,255,255,1)');
  d.addColorStop(0.55, 'rgba(255,255,255,0.45)');
  d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function dessinerNom(c: HTMLCanvasElement, texte: string, encre: string) {
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.clearRect(0, 0, c.width, c.height);
  g.font = `650 ${Math.round(c.height * 0.64)}px "Instrument Sans", Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = encre;
  g.fillText(texte, c.width / 2, c.height * 0.54);
}

/* ---------- Construction ---------- */

export function construireMaquette(): Maquette {
  const racine = new Group();
  racine.scale.setScalar(ECHELLE);
  const pieces: Piece[] = [];
  const geos = new Set<BufferGeometry>();
  const mats = new Set<Material>();
  const textures = new Set<Texture>();

  const mat = (couleur: string, rugosite: number, metal = 0, autres: Partial<MeshPhysicalMaterial> = {}) => {
    const m = new MeshPhysicalMaterial({ color: couleur, roughness: rugosite, metalness: metal });
    Object.assign(m, autres);
    mats.add(m);
    return m;
  };

  const circuitPi = textureCircuit(true);
  const circuitNu = textureCircuit(false);
  textures.add(circuitPi).add(circuitNu);

  const M = {
    circuitPi: mat('#ffffff', 0.46, 0.05, { map: circuitPi, clearcoat: 0.55, clearcoatRoughness: 0.28 }),
    circuitAlfa: mat('#9fd0ff', 0.46, 0.05, { map: circuitNu, clearcoat: 0.55, clearcoatRoughness: 0.28 }),
    circuitServeur: mat('#7a93c4', 0.7, 0.05, { map: circuitNu }),
    tranche: mat('#1a6b43', 0.7),
    argent: mat('#c9ccd2', 0.27, 1),
    alu: mat('#b6bac3', 0.36, 0.95),
    noir: mat('#141518', 0.5, 0),
    sombre: mat('#0c0d10', 0.8),
    grisMoyen: mat('#6a6f7c', 0.6, 0.1),
    creme: mat('#e7e1d2', 0.7),
    or: mat('#dcb25a', 0.24, 1),
    beige: mat('#c9a878', 0.6),
    vert: mat('#7fd6a0', 0.5),
    ambre: mat('#e3c765', 0.5),
    cable: mat('#23252b', 0.62),
    antenne: mat('#2b2d34', 0.5, 0.1),
    cableClair: mat('#b4b9c5', 0.6),
    translucide: mat('#e9ecf2', 0.35, 0, { transparent: true, opacity: 0.72 }),
    boitier: mat('#dcd9d0', 0.62),
    alfa: mat('#6fae92', 0.36, 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.16 }),
    alfaJoint: mat('#1d2422', 0.7),
    alim: mat('#1d1f23', 0.44, 0),
    chassis: mat('#565a66', 0.46, 0.6),
    facade: mat('#2b2d35', 0.5, 0.3),
    baie: mat('#3b3f4a', 0.5, 0.4),
    vm: mat('#a8b4ff', 0.5, 0, { transparent: true, opacity: 0.34, depthWrite: false, side: DoubleSide }),
  };
  donnerRelief(M.boitier, 'couches');
  donnerRelief(M.alim, 'grain', 1.6);
  donnerRelief(M.antenne, 'grain', 0.8);
  donnerRelief(M.cable, 'grain', 0.7);
  donnerRelief(M.alfa, 'grain', 0.22);
  donnerRelief(M.noir, 'grain', 0.7);
  donnerRelief(M.chassis, 'grain', 0.5);
  donnerRelief(M.facade, 'grain', 0.9);
  donnerRelief(M.alu, 'brosse');
  donnerRelief(M.argent, 'brosse', 0.45);
  const traitVm = new LineBasicMaterial({ color: '#a8b4ff' });
  const tiretVm = new LineDashedMaterial({ color: '#a8b4ff', dashSize: 0.1, gapSize: 0.08, transparent: true, opacity: 0.85 });
  mats.add(traitVm).add(tiretVm);

  const maille = (g: BufferGeometry, m: Material | Material[], parent: Object3D, x = 0, y = 0, z = 0, ombre = true) => {
    geos.add(g);
    const o = new Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = ombre;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };

  const piece = <T extends Object3D>(obj: T, part: number, ex: number, ey: number, ez: number): T => {
    pieces.push({ obj, bx: obj.position.x, by: obj.position.y, bz: obj.position.z, ex, ey, ez, part });
    return obj;
  };

  const groupe = (parent: Object3D, x = 0, y = 0, z = 0) => {
    const g = new Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const repere = (parent: Object3D, x: number, y: number, z: number) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };

  const tube = (points: number[][], rayon: number, m: Material, parent: Object3D) => {
    const courbe = new CatmullRomCurve3(points.map((p) => new Vector3(p[0], p[1], p[2])), false, 'centripetal');
    return maille(new TubeGeometry(courbe, 56, rayon, 8, false), m, parent);
  };

  /** Marquage sérigraphié, posé à plat sur une pièce. */
  const marquage = (lignes: string[], l: number, p: number, encre: string, parent: Object3D, x: number, y: number, z: number, gras = 600) => {
    const [c, g] = toile(Math.round(l * 24), Math.round(p * 24));
    g.fillStyle = encre;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const pas = c.height / lignes.length;
    lignes.forEach((texte, i) => {
      let corps = pas * 0.8;
      g.font = `${gras} ${corps}px "Instrument Sans", Arial, sans-serif`;
      corps *= Math.min(1, (c.width * 0.96) / g.measureText(texte).width);
      g.font = `${gras} ${corps}px "Instrument Sans", Arial, sans-serif`;
      g.fillText(texte, c.width / 2, pas * (i + 0.53));
    });
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    textures.add(t);
    return maille(new PlaneGeometry(l, p).rotateX(-PI / 2), mat('#ffffff', 0.55, 0, { map: t, transparent: true, depthWrite: false }), parent, x, y, z, false);
  };

  const cylindreX = (r: number, l: number, seg = 20) => new CylinderGeometry(r, r, l, seg).rotateZ(PI / 2);
  const cylindreZ = (r: number, l: number, seg = 20) => new CylinderGeometry(r, r, l, seg).rotateX(PI / 2);

  /* ===== 1. Raspberry Pi 3B+ ===== */
  const pi = piece(groupe(racine, ...POS_PI), 0, 0, 0, 0);
  pi.userData.part = 0;

  // Fond du boîtier : il reste sur la table.
  {
    const fond: BufferGeometry[] = [plaque(formeArrondie(93, 64, 6), 2.4, 0.7)];
    for (const [x, z] of [[-39, -24.5], [19, -24.5], [-39, 24.5], [19, 24.5]]) {
      const c = new CylinderGeometry(3.1, 3.4, 2.6, 18);
      c.translate(x, 3.7, z);
      fond.push(c);
    }
    maille(fusion(fond), M.boitier, pi);
  }

  // Carte : l'origine du groupe est au centre de la face supérieure.
  const carte = piece(groupe(pi, 0, 6.4, 0), 0, 0, 40, 0);
  {
    const forme = formeArrondie(85, 56, 3);
    for (const [x, z] of [[-39, -24.5], [19, -24.5], [-39, 24.5], [19, 24.5]]) {
      const t = new Path();
      t.absarc(x, -z, 1.375, 0, PI * 2, true);
      forme.holes.push(t);
    }
    const g = plaque(forme, 1.4, 0, 6);
    g.translate(0, -1.4, 0);
    uvDessus(g, 85, 56);
    maille(g, [M.circuitPi, M.tranche], carte);

    // Connecteur GPIO : 40 broches, plus les 4 du connecteur PoE.
    maille(boite(51, 2.5, 5, 0.4), M.noir, carte, -10, 1.25, -24.5);
    maille(boite(5.2, 2.5, 5.2, 0.4), M.noir, carte, 18, 1.25, -15.5);
    const gBroche = new BoxGeometry(0.64, 6, 0.64);
    geos.add(gBroche);
    const broches = new InstancedMesh(gBroche, M.or, 44);
    const m4 = new Matrix4();
    let n = 0;
    for (let i = 0; i < 20; i++)
      for (const dz of [-1.27, 1.27]) broches.setMatrixAt(n++, m4.makeTranslation(-34.13 + i * 2.54, 5.2, -24.5 + dz));
    for (const dx of [-1.27, 1.27])
      for (const dz of [-1.27, 1.27]) broches.setMatrixAt(n++, m4.makeTranslation(18 + dx, 5.2, -15.5 + dz));
    broches.castShadow = true;
    carte.add(broches);

    // Blindage Wi-Fi, contrôleur USB et Ethernet, régulateur.
    maille(boite(12, 1.7, 10, 0.5), M.argent, carte, -29, 0.85, -12.5);
    maille(boite(9, 1, 9, 0.25), M.noir, carte, 14.5, 0.5, 4);
    maille(boite(5, 0.9, 5, 0.2), M.noir, carte, -30, 0.45, 14);
    marquage(['LAN7515', 'USB / ETH'], 7.4, 3.6, 'rgba(214,218,226,0.72)', carte, 14.5, 1.02, 4);
    maille(boite(4.2, 2.4, 4.2, 0.5), M.grisMoyen, carte, -22.5, 1.2, 19);

    // HDMI, micro-USB d'alimentation, prise audio.
    maille(boite(15, 6.2, 11.5, 0.7), M.argent, carte, -10.5, 3.1, 23.75);
    maille(pave(12.6, 3.8, 0.4, 0, 0, 0), M.sombre, carte, -10.5, 3.1, 29.36, false);
    maille(boite(7.8, 2.9, 5.8, 0.6), M.argent, carte, -31.9, 1.45, 26.2);
    maille(pave(6.4, 1.6, 0.4, 0, 0, 0), M.sombre, carte, -31.9, 1.45, 28.96, false);
    maille(boite(7, 6, 11, 0.6), M.noir, carte, 11, 3, 22.5);
    maille(cylindreZ(3, 3.4), M.noir, carte, 11, 3.2, 29.4);
    maille(cylindreZ(1.75, 0.4), M.sombre, carte, 11, 3.2, 31, false);

    // Connecteurs caméra et écran.
    for (const [x, z] of [[2.5, 15.5], [-39, 0]]) {
      maille(boite(2.7, 5.2, 21, 0.4), M.creme, carte, x, 2.6, z);
      maille(boite(3.1, 1.1, 21.6, 0.3), M.noir, carte, x, 5.5, z);
    }

    // Petits composants montés en surface.
    const libre = (x: number, z: number) => {
      const zones = [
        [-37, -28, 17, -21], [-36, -18.5, -22, -6.5], [-21.5, -6, -5.5, 10], [9, -1.5, 20, 9.5],
        [-19, 16, -2, 28], [-37, 22, -27, 28], [6.5, 16, 15.5, 28], [0, 4, 5, 27], [-42.5, -12, -36, 12],
        [23, -28, 42.5, 28], [-34, 10, -19, 22], [14, -19, 22, -12], [-42.5, -28, -35, -21],
        [15, 20.5, 23, 28], [-42.5, 20.5, -35, 28], [-36, -21, 5, -14],
      ];
      return !zones.some((r) => x > r[0] - 1 && x < r[2] + 1 && z > r[1] - 1 && z < r[3] + 1);
    };
    const rnd = hasard(11);
    const gCms = new BoxGeometry(1, 1, 1);
    geos.add(gCms);
    const lots: [Material, number, number][] = [[M.beige, 46, 0.7], [M.noir, 30, 0.55], [M.argent, 10, 1]];
    for (const [matiere, combien, haut] of lots) {
      const lot = new InstancedMesh(gCms, matiere, combien);
      let pose = 0;
      let essais = 0;
      while (pose < combien && essais++ < 4000) {
        const x = -41 + rnd() * 63;
        const z = -20 + rnd() * 46;
        if (!libre(x, z)) continue;
        const long = rnd() < 0.5;
        const a = 0.9 + rnd() * (matiere === M.noir ? 2.4 : 1.1);
        const b = 0.6 + rnd() * (matiere === M.noir ? 1.6 : 0.4);
        m4.makeScale(long ? a : b, haut, long ? b : a).setPosition(x, haut / 2, z);
        lot.setMatrixAt(pose++, m4);
      }
      lot.count = pose;
      carte.add(lot);
    }

    // Lecteur microSD, sous la carte.
    maille(boite(13, 1.5, 12, 0.3), M.argent, carte, -35.5, -2.15, 0);
  }

  // Processeur : il se soulève un peu plus que la carte.
  const soc = piece(groupe(carte, -13.5, 0, 2), 0, 0, 15, 0);
  maille(boite(14, 0.8, 14, 0.2), M.noir, soc, 0, 0.4, 0);
  maille(boite(12.2, 1.3, 12.2, 0.9), M.argent, soc, 0, 1.4, 0);
  marquage(['BROADCOM', 'BCM2837B0'], 9.6, 4.4, 'rgba(48,50,58,0.85)', soc, 0, 2.07, 0);

  // Bloc USB et Ethernet.
  const prises = piece(groupe(carte, 0, 0, 0), 0, 0, 24, 0);
  for (const z of [1, 19]) {
    maille(boite(17.5, 15.6, 13.2, 0.7), M.argent, prises, 35.75, 7.8, z);
    maille(boite(0.9, 16.3, 14, 0.3), M.argent, prises, 44.1, 7.9, z);
    for (const y of [4.3, 11.5]) {
      maille(pave(0.4, 5.2, 11.6, 0, 0, 0), M.sombre, prises, 44.56, y, z, false);
      maille(pave(1, 1.7, 10.2, 0, 0, 0), M.grisMoyen, prises, 44.4, y - 0.9, z, false);
    }
  }
  maille(boite(21, 13.5, 16, 0.7), M.argent, prises, 34, 6.75, -17.75);
  maille(pave(0.4, 8.6, 11.8, 0, 0, 0), M.sombre, prises, 44.56, 5.9, -17.75, false);
  maille(pave(0.5, 1.7, 2.8, 0, 0, 0), M.vert, prises, 44.56, 11.6, -22.6, false);
  maille(pave(0.5, 1.7, 2.8, 0, 0, 0), M.ambre, prises, 44.56, 11.6, -12.9, false);

  // Carte microSD : elle sort par le côté.
  const sd = piece(groupe(carte, -37.5, -2.15, 0), 0, -24, 0, 0);
  maille(boite(15, 1, 11, 0.4), M.noir, sd);
  maille(pave(8.5, 0.12, 8, 0, 0, 0), M.creme, sd, -2, 0.52, 0, false);
  marquage(['32 GB'], 7.4, 3.2, 'rgba(28,30,36,0.9)', sd, -2, 0.6, 0, 700);

  // Couvercle : plateau à fentes, bandeau haut, puis montants entre les ouvertures.
  const couvercle = piece(groupe(pi, 0, 0, 0), 0, 0, 112, 0);
  {
    const dessus = formeArrondie(93, 64, 6);
    for (let i = 0; i < 7; i++) dessus.holes.push(trouArrondi(-31 + i * 5.6, -3 - (i % 2) * 0, 2.6, 30, 1.3));
    const haut = plaque(dessus, 2.6, 0.7, 6);
    haut.translate(0, 27.4, 0);

    const anneau = formeArrondie(93, 64, 6);
    anneau.holes.push(trouArrondi(0, 0, 88.2, 59.2, 3.6));
    const bandeau = plaque(anneau, 5, 0, 6);
    bandeau.translate(0, 22.8, 0);

    const morceaux: BufferGeometry[] = [haut, bandeau];
    // Angles : quart d'anneau sur toute la hauteur.
    const quart = new Shape();
    quart.moveTo(6, 0);
    quart.absarc(0, 0, 6, 0, PI / 2, false);
    quart.lineTo(0, 3.6);
    quart.absarc(0, 0, 3.6, PI / 2, 0, true);
    quart.lineTo(6, 0);
    for (const [sx, sz, rot] of [[1, -1, 0], [-1, -1, PI / 2], [-1, 1, PI], [1, 1, -PI / 2]] as const) {
      const g = new ExtrudeGeometry(quart, { depth: 20.4, bevelEnabled: false, curveSegments: 6 });
      g.rotateX(-PI / 2);
      g.rotateY(rot);
      g.translate(sx * 40.5, 2.4, sz * 26);
      morceaux.push(g);
    }
    const E = 2.4;
    const xMur = 46.5 - E / 2;
    const zMur = 32 - E / 2;
    // Fond et côté gauche (avec le passage de la carte microSD).
    morceaux.push(pave(81, 20.4, E, 0, 12.6, -zMur));
    morceaux.push(pave(E, 20.4, 18, -xMur, 12.6, -17), pave(E, 20.4, 18, -xMur, 12.6, 17), pave(E, 15.4, 16, -xMur, 15.1, 0));
    // Côté des prises USB et Ethernet.
    morceaux.push(pave(E, 4, 52, xMur, 4.4, 0), pave(E, 2.2, 17.5, xMur, 21.7, -17.25));
    morceaux.push(pave(E, 16.4, 3, xMur, 14.6, -7.5), pave(E, 16.4, 3.4, xMur, 14.6, 10));
    // Façade : alimentation, HDMI, audio.
    morceaux.push(pave(81, 4, E, 0, 4.4, zMur), pave(81, 8.2, E, 0, 18.7, zMur));
    morceaux.push(pave(3.2, 8.2, E, -38.9, 10.5, zMur), pave(6.6, 8.2, E, -23, 10.5, zMur));
    morceaux.push(pave(7.6, 8.2, E, 2.3, 10.5, zMur), pave(24.4, 8.2, E, 28.3, 10.5, zMur));
    maille(fusion(morceaux), M.boitier, couvercle);
  }

  /* ===== 2. Alfa AWUS036NH ===== */
  const alfa = piece(groupe(racine, ...POS_ALFA), 1, 26, 0, 8);
  alfa.userData.part = 1;
  const contourAlfa = (k: number) => {
    const s = new Shape();
    s.moveTo(-40 * k, -19 * k);
    s.bezierCurveTo(-12 * k, -26 * k, 18 * k, -31 * k, 32 * k, -28 * k);
    s.bezierCurveTo(43 * k, -26 * k, 46 * k, -13 * k, 46 * k, 0);
    s.bezierCurveTo(46 * k, 13 * k, 43 * k, 26 * k, 32 * k, 28 * k);
    s.bezierCurveTo(18 * k, 31 * k, -12 * k, 26 * k, -40 * k, 19 * k);
    s.bezierCurveTo(-46 * k, 17 * k, -46 * k, -17 * k, -40 * k, -19 * k);
    return s;
  };
  maille(plaque(contourAlfa(1), 7.5, 2.2, 14), M.alfa, alfa);
  maille(plaque(contourAlfa(0.965), 4, 0, 14), M.alfaJoint, alfa, 0, 6, 0);
  maille(boite(3, 4, 8.5, 0.5), M.argent, alfa, -43.2, 8, 0);
  maille(cylindreX(3.3, 9, 16), M.or, alfa, 49, 9, 0);

  const circuitAlfa = piece(groupe(alfa, 0, 7.4, 0), 1, 0, 30, 0);
  {
    const g = plaque(contourAlfa(0.86), 1.2, 0, 12);
    uvDessus(g, 85, 56);
    maille(g, [M.circuitAlfa, M.tranche], circuitAlfa);
    maille(boite(8, 1, 8, 0.2), M.noir, circuitAlfa, -6, 1.7, 2);
    marquage(['RALINK', 'RT3070'], 6.6, 4, 'rgba(214,218,226,0.78)', circuitAlfa, -6, 2.23, 2);
    maille(boite(17, 2.2, 15, 0.5), M.argent, circuitAlfa, 20, 2.3, -3);
    maille(boite(5, 0.9, 3.4, 0.2), M.argent, circuitAlfa, -6, 1.65, -12);
    maille(boite(4, 1, 4, 0.2), M.noir, circuitAlfa, -22, 1.7, -6);
    maille(boite(2.4, 0.9, 1.3, 0.1), M.beige, circuitAlfa, -15, 1.65, 10);
    maille(boite(2.4, 0.9, 1.3, 0.1), M.beige, circuitAlfa, 4, 1.65, 13);
    maille(boite(1.3, 0.9, 2.4, 0.1), M.beige, circuitAlfa, -28, 1.65, 6);
  }

  const capotAlfa = piece(groupe(alfa, 0, 9.4, 0), 1, 0, 68, 0);
  maille(plaque(contourAlfa(1), 9, 3, 14), M.alfa, capotAlfa);
  marquage(['AWUS036NH', '802.11 b/g/n  2.4 GHz'], 38, 13, 'rgba(18,30,26,0.86)', capotAlfa, 8, 9.03, 0, 700);
  maille(new CylinderGeometry(1.2, 1.2, 0.5, 12), M.vert, capotAlfa, -22, 8.75, -5, false);
  maille(new CylinderGeometry(1.2, 1.2, 0.5, 12), M.creme, capotAlfa, -22, 8.75, 5, false);

  const antenne = piece(groupe(alfa, 52, 9, 0), 1, 22, 0, 0);
  maille(cylindreX(4.7, 11, 18), M.antenne, antenne, 6, 0, 0);
  maille(cylindreZ(5.4, 10.5, 20), M.antenne, antenne, 14.5, 0, 0);
  {
    // L'antenne pivote sur son coude : on l'incline vers l'extérieur.
    const tige = groupe(antenne, 14.5, 0, 0);
    tige.rotation.z = -0.4;
    tige.rotation.x = 0.15;
    maille(new CylinderGeometry(4.7, 4.9, 34, 20), M.antenne, tige, 0, 20, 0);
    maille(new CylinderGeometry(3.4, 4.7, 5, 20), M.antenne, tige, 0, 39.5, 0);
    maille(new CylinderGeometry(3.3, 3.4, 70, 20), M.antenne, tige, 0, 77, 0);
    maille(new SphereGeometry(3.3, 16, 10), M.antenne, tige, 0, 112, 0);
  }

  // Câble USB : il part avec l'Alfa quand on démonte.
  {
    const o = POS_ALFA;
    const L = (x: number, y: number, z: number): [number, number, number] => [x - o[0], y - o[1], z - o[2]];
    const ax = o[0] - 55;
    const az = o[2];
    maille(boite(12, 4.5, 12, 0.5), M.argent, alfa, ...L(-28, 10.7, 39));
    maille(boite(22, 8, 16, 2.2), M.cable, alfa, ...L(-11, 10.7, 39));
    tube(
      [L(0, 10.7, 39), L(11, 10.7, 39), L(24, 3.2, 39 + (az - 39) * 0.14), L(ax - 9, 2.4, 39 + (az - 39) * 0.55), L(ax - 9, 4.6, az - 9), L(ax - 3, 8, az), L(ax + 7, 8, az)],
      2,
      M.cable,
      alfa,
    );
    maille(boite(12, 7, 10.5, 1.8), M.cable, alfa, ...L(ax + 12.2, 8, az));
  }

  /* ===== 3. Alimentation ===== */
  const alim = piece(groupe(racine, ...POS_ALIM), 2, 0, 0, 28);
  alim.userData.part = 2;
  const bloc = groupe(alim, 0, 0, 0);
  let coqueAlim: Group;
  {
    // Le câble sort vers le Pi, les broches sont tournées vers le visiteur.
    bloc.rotation.y = PI / 2 + 0.16;
    maille(boite(50, 18, 40, 5, 4), M.alim, bloc, 0, 9, 0);
    // L'intérieur, simplifié : un circuit, un transformateur et deux condensateurs.
    maille(pave(42, 1.4, 32, 0, 0, 0), M.tranche, bloc, 0, 17.6, 0);
    maille(boite(17, 12, 17, 1), M.ambre, bloc, -9, 24, 4);
    maille(boite(18.5, 5, 9, 0.8), M.noir, bloc, -9, 24, 4);
    for (const [x, z] of [[9, -7], [9, 6]]) {
      maille(new CylinderGeometry(4.4, 4.4, 13, 24), M.noir, bloc, x, 24.4, z);
      maille(new CylinderGeometry(3.9, 3.9, 0.4, 24), M.argent, bloc, x, 31, z, false);
    }
    maille(boite(9, 7, 3, 0.4), M.beige, bloc, -8, 21.5, -10);
    coqueAlim = piece(groupe(bloc, 0, 18, 0), 2, 0, 44, 0);
    maille(boite(50, 18, 40, 5, 4), M.alim, coqueAlim, 0, 9, 0);
    marquage(['5 V'], 16, 8, 'rgba(186,190,200,0.6)', coqueAlim, 4, 18.03, 0);
    maille(new CylinderGeometry(14.5, 15.5, 3.2, 32).rotateZ(PI / 2), M.alim, bloc, -26, 18, 0);
    for (const z of [-9.5, 9.5]) {
      maille(cylindreX(2, 19, 14), M.argent, bloc, -36, 18, z);
      maille(new SphereGeometry(2, 12, 8), M.argent, bloc, -45.5, 18, z);
    }
    maille(new CylinderGeometry(2.6, 4.6, 11, 16).rotateZ(-PI / 2), M.cable, bloc, 29.5, 11, 0);

    const o = POS_ALIM;
    const L = (x: number, y: number, z: number) => [x - o[0], y - o[1], z - o[2]];
    const sx = Math.cos(PI / 2 + 0.16) * 34;
    const sz = -Math.sin(PI / 2 + 0.16) * 34;
    tube(
      [[sx, 11, sz], [sx - 1, 8.6, sz - 10], L(-110.5, 2.8, 91), L(-107.2, 3.6, 80), L(-106.9, 7.85, 72), L(-106.9, 7.85, 67)],
      1.8,
      M.cable,
      alim,
    );
    maille(boite(10.5, 6.5, 16, 1.6), M.cable, alim, ...(L(-106.9, 7.85, 60) as [number, number, number]));
    maille(boite(6.8, 1.9, 6, 0.4), M.argent, alim, ...(L(-106.9, 7.85, 50) as [number, number, number]));
  }

  /* ===== 4. Serveur de l'IUT et sa machine virtuelle ===== */
  const serveur = piece(groupe(racine, ...POS_SERVEUR), 3, 22, 0, -8);
  serveur.userData.part = 3;
  serveur.scale.setScalar(TAILLE_SERVEUR);
  const SL = 200;
  const SH = 44;
  const SP = 150;
  let facade: Object3D;
  {
    const coque = [
      pave(SL, 2, SP, 0, 1, 0),
      pave(2, SH - 2, SP, -SL / 2 + 1, SH / 2 + 1, 0),
      pave(2, SH - 2, SP, SL / 2 - 1, SH / 2 + 1, 0),
      pave(SL - 4, SH - 2, 2, 0, SH / 2 + 1, -SP / 2 + 1),
    ];
    maille(fusion(coque), M.chassis, serveur);
    facade = maille(boite(SL, SH, 5, 1.2), M.facade, serveur, 0, SH / 2, SP / 2 - 2.5);
    for (const sx of [-1, 1]) {
      maille(boite(13, SH, 2.4, 0.8), M.chassis, serveur, sx * (SL / 2 + 6), SH / 2, SP / 2 - 1.2);
      for (const y of [10, 34]) maille(cylindreZ(2.3, 0.5, 14), M.sombre, serveur, sx * (SL / 2 + 6.5), y, SP / 2 + 0.05, false);
    }
    // Façade : quatre baies de disques, une prise réseau, un bouton.
    const gBaie = boite(34, 30, 2, 2.2);
    geos.add(gBaie);
    const baies = new InstancedMesh(gBaie, M.baie, 4);
    const gPoignee = boite(22, 3, 1.4, 0.6);
    geos.add(gPoignee);
    const poignees = new InstancedMesh(gPoignee, M.grisMoyen, 4);
    const gVoyant = new BoxGeometry(2.4, 1.4, 0.6);
    geos.add(gVoyant);
    const voyants = new InstancedMesh(gVoyant, M.vert, 4);
    const m4 = new Matrix4();
    for (let i = 0; i < 4; i++) {
      const x = -40 + i * 37;
      baies.setMatrixAt(i, m4.makeTranslation(x, SH / 2, SP / 2 + 0.4));
      poignees.setMatrixAt(i, m4.makeTranslation(x, SH / 2 - 7, SP / 2 + 1.6));
      voyants.setMatrixAt(i, m4.makeTranslation(x - 11, SH / 2 + 9, SP / 2 + 1.5));
    }
    serveur.add(baies, poignees, voyants);
    maille(boite(15, 12.5, 1.6, 0.6), M.argent, serveur, -85, 15, SP / 2 + 0.3);
    maille(pave(11.8, 8.6, 0.4, 0, 0, 0), M.sombre, serveur, -85, 14.6, SP / 2 + 1.1, false);
    maille(cylindreZ(3.6, 1.4, 20), M.grisMoyen, serveur, -85, 33, SP / 2 + 0.5);
    maille(cylindreZ(1.1, 0.6, 10), M.vert, serveur, -72, 33, SP / 2 + 0.3, false);
    maille(cylindreZ(1.1, 0.6, 10), M.ambre, serveur, -67, 33, SP / 2 + 0.3, false);

    // Intérieur : carte mère, deux radiateurs, barrettes, ventilateurs, alimentation.
    const gCarte = new BoxGeometry(128, 1.5, 104);
    maille(gCarte, M.circuitServeur, serveur, -30, 4, -14);
    const gAilette = new BoxGeometry(0.9, 21, 34);
    geos.add(gAilette);
    const ailettes = new InstancedMesh(gAilette, M.alu, 28);
    let n = 0;
    for (const cx of [-58, -8]) for (let i = 0; i < 14; i++) ailettes.setMatrixAt(n++, m4.makeTranslation(cx - 13 + i * 2, 15.4, -18));
    ailettes.castShadow = true;
    const gBarrette = new BoxGeometry(1.6, 17, 62);
    geos.add(gBarrette);
    const barrettes = new InstancedMesh(gBarrette, M.tranche, 6);
    for (let i = 0; i < 6; i++) barrettes.setMatrixAt(i, m4.makeTranslation((i < 3 ? -37 : 13) + (i % 3) * 4.4, 13.4, -18));
    barrettes.castShadow = true;
    const gVentilo = boite(32, 34, 11, 2);
    geos.add(gVentilo);
    const ventilos = new InstancedMesh(gVentilo, M.noir, 4);
    const gMoyeu = cylindreZ(13.4, 11.6, 24);
    geos.add(gMoyeu);
    const moyeux = new InstancedMesh(gMoyeu, M.grisMoyen, 4);
    for (let i = 0; i < 4; i++) {
      ventilos.setMatrixAt(i, m4.makeTranslation(-78 + i * 35, 19.5, 58));
      moyeux.setMatrixAt(i, m4.makeTranslation(-78 + i * 35, 19.5, 58));
    }
    serveur.add(ailettes, barrettes, ventilos, moyeux);
    maille(boite(52, 37, 96, 1.5), M.alu, serveur, 68, 20.5, -22);
    maille(boite(40, 30, 30, 1.5), M.chassis, serveur, 70, 17, 50);
  }

  const capot = piece(groupe(serveur, 0, SH, 0), 3, 0, 40, 0);
  {
    const dessus = formeArrondie(SL, SP, 2.5);
    const g = plaque(dessus, 2, 0.6, 4);
    maille(g, M.chassis, capot);
    maille(pave(SL - 24, 0.3, 14, 0, 2.05, SP / 2 - 22), M.facade, capot, 0, 0, 0, false);
  }

  // Machine virtuelle : des couches translucides au-dessus du châssis, sans ombre portée.
  const vm = piece(groupe(serveur, -22, SH + 14, -6), 3, 0, 56, 0);
  const toilesVm: HTMLCanvasElement[] = [];
  const texturesVm: CanvasTexture[] = [];
  const couchesVm: Group[] = [];
  {
    const VL = 132;
    const VP = 92;
    const couches: [string, number, number, number, number, number][] = [
      [COUCHES_VM[0], VL, 13, 0, 0, 0],
      [COUCHES_VM[1], VL, 12, 0, 15.5, 9],
      [COUCHES_VM[2], VL / 2 - 2, 15, -VL / 4 - 1, 30, 18],
      [COUCHES_VM[3], VL / 2 - 2, 15, VL / 4 + 1, 30, 18],
    ];
    for (const [nom, l, h, x, y, ecart] of couches) {
      const couche = piece(groupe(vm, x, y, 0), 3, 0, ecart, 0);
      couchesVm.push(couche);
      const g = boite(l, h, VP, 2.4, 3);
      g.translate(0, h / 2, 0);
      maille(g, M.vm, couche, 0, 0, 0, false).receiveShadow = false;
      const aretes = new EdgesGeometry(new BoxGeometry(l, h, VP).translate(0, h / 2, 0));
      geos.add(aretes);
      couche.add(new LineSegments(aretes, traitVm));

      const [c] = toile(Math.round(l * 6), Math.round(h * 6));
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      toilesVm.push(c);
      texturesVm.push(t);
      textures.add(t);
      const etiquette = new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
      mats.add(etiquette);
      const plan = maille(new PlaneGeometry(l, h), etiquette, couche, 0, h / 2, VP / 2 + 0.4, false);
      plan.receiveShadow = false;
      plan.userData.nom = nom;
    }
  }

  // Pointillés entre le châssis et la machine virtuelle : elle vit dedans.
  const guides = new LineSegments(new BufferGeometry(), tiretVm);
  {
    const pts: number[] = [];
    const dist: number[] = [];
    for (const [x, z] of [[-88, -52], [44, -52], [-88, 40], [44, 40]]) {
      pts.push(x, 0, z, x, 1, z);
      dist.push(0, 1);
    }
    guides.geometry.setAttribute('position', new Float32BufferAttribute(pts, 3));
    guides.geometry.setAttribute('lineDistance', new Float32BufferAttribute(dist, 1));
    geos.add(guides.geometry);
    guides.position.y = SH;
    guides.frustumCulled = false;
    serveur.add(guides);
  }

  // Câble Ethernet : accroché au serveur.
  {
    const o = POS_SERVEUR;
    const k = TAILLE_SERVEUR;
    const L = (x: number, y: number, z: number): [number, number, number] => [(x - o[0]) / k, (y - o[1]) / k, (z - o[2]) / k];
    const px = o[0] - 85 * k;
    const py = 14.6 * k;
    const pz = o[2] + (SP / 2) * k;
    const prise = groupe(serveur, ...L(-23.5, 12.3, 2.25));
    prise.scale.setScalar(1 / k);
    maille(boite(13, 7.4, 11.4, 0.8), M.translucide, prise, -6.5, 0, 0);
    maille(boite(15, 8.6, 12.4, 2.4), M.cableClair, prise, 7, 0, 0);
    tube(
      [L(-10, 12.3, 2.25), L(2, 12.3, 2.25), L(px - 6, 5, -4), L(px + 1, 2.8, pz * 0.42), L(px, 6, pz + 19), L(px, py, pz + 9), L(px, py, pz + 3)],
      2.5 / k,
      M.cableClair,
      serveur,
    );
    maille(boite(12.4, 8.6, 12, 2.4), M.cableClair, serveur, -85, 14.6, SP / 2 + 6.5);
  }

  /* ===== Repères pour les flèches ===== */
  const ancres = {
    pi: repere(couvercle, -42, 30.5, 8),
    alfa: repere(capotAlfa, 22, 9, 16),
    alim: repere(coqueAlim, 0, 16, 0),
    vm: repere(couchesVm[3], 26, 15, 34),
    couvercle: repere(couvercle, 38, 29, 20),
    soc: repere(soc, -4, 2, 4),
    prises: repere(prises, 40, 16, 12),
    sd: repere(sd, -6, 0.6, 3),
    antenne: repere(antenne, 38, 62, 8),
    capot: repere(capotAlfa, -26, 9, 6),
    puce: repere(circuitAlfa, -6, 2.2, 4),
    coque: repere(coqueAlim, 8, 17, 8),
    transfo: repere(bloc, -9, 30, 4),
    condensateur: repere(bloc, 9, 31, -7),
    netalertx: repere(couchesVm[2], -26, 8, 46),
    core: repere(couchesVm[3], 26, 8, 46),
    docker: repere(couchesVm[1], -62, 6, 46),
    chassis: repere(serveur, 92, 30, SP / 2),
  };
  const cadrages: Object3D[][] = [[pi], [alfa.children[0], capotAlfa, circuitAlfa, antenne], [bloc], [facade, capot, vm]];
  const portCourant = repere(pi, -31.9, 8, 30);
  const portUsb = repere(pi, 45, 11, 19);
  const portReseau = repere(pi, 45, 12.5, -17.75);
  const flux = [
    { de: repere(alim, 0, 10, -30), vers: portCourant, milieu: repere(alim, -16, 6, -52) },
    { de: repere(alfa, -45, 8, 0), vers: portUsb, milieu: repere(alfa, -71, 5, -22) },
    { de: portReseau, vers: repere(serveur, -85, 15, SP / 2), milieu: repere(serveur, -80, 6, SP / 2 + 30) },
  ];

  let hauteurVm = 0;
  const poser = (eclats: ArrayLike<number>) => {
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      const k = eclats[p.part];
      p.obj.position.set(p.bx + p.ex * k, p.by + p.ey * k, p.bz + p.ez * k);
    }
    hauteurVm = Math.max(vm.position.y - SH, 0.001);
    guides.scale.y = hauteurVm;
    tiretVm.dashSize = 5 / hauteurVm;
    tiretVm.gapSize = 4 / hauteurVm;
  };
  poser([0, 0, 0, 0]);

  const blanc = new Color('#ffffff');
  const teinter = (t: Teintes) => {
    // Matériaux réels : seuls les calques de la VM prennent la couleur d'accent du site.
    M.vm.color.set(t.accent).lerp(blanc, t.clair ? 0.25 : 0);
    M.vm.opacity = t.clair ? 0.36 : 0.26;
    // Plastiques noirs : un peu relevés sur fond sombre pour rester lisibles.
    M.alim.color.set(t.clair ? '#1d1f23' : '#2a2c33');
    M.cable.color.set(t.clair ? '#222429' : '#3a3e48');
    M.antenne.color.set(t.clair ? '#1b1d21' : '#2c2f36');
    traitVm.color.set(t.accent);
    tiretVm.color.set(t.accent);
    for (let i = 0; i < toilesVm.length; i++) {
      dessinerNom(toilesVm[i], COUCHES_VM[i], t.encre);
      texturesVm[i].needsUpdate = true;
    }
  };

  const liberer = () => {
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    for (const t of textures) t.dispose();
    racine.traverse((o) => {
      if ((o as InstancedMesh).isInstancedMesh) (o as InstancedMesh).dispose();
    });
  };

  return { racine, ancres, flux, groupes: [pi, alfa, alim, serveur], cadrages, poser, teinter, liberer };
}
