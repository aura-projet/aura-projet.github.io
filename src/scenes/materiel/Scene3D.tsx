/** Partie three.js de la vue éclatée. Chargée à la demande par VueEclatee.tsx. */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Box3,
  DirectionalLight,
  InstancedMesh,
  Mesh,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Vector2,
  Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ETIQUETTES } from './contenu';
import { construireMaquette, textureHalo, type Teintes } from './modeles';

export type Reperes = {
  /** Une étiquette et son trait par entrée de ETIQUETTES. */
  etiquettes: (HTMLElement | null)[];
  traits: (SVGPathElement | null)[];
  flux: (HTMLElement | null)[];
  fleches: (HTMLElement | null)[];
  /** Avancement du défilement : 0 = assemblé, 1 à 4 = un élément ouvert, 5 = tout démonté. */
  avance: number;
  redessiner: () => void;
};

export type PropsScene = {
  compact: boolean;
  theme: 'dark' | 'light';
  calme: boolean;
  actif: boolean;
  reperes: Reperes;
  onPiece: (i: number) => void;
  onPret: () => void;
};

type Ressort = { x: number; v: number; c: number };
const ressort = (x: number): Ressort => ({ x, v: 0, c: x });

/** Ressort amorti : on peut changer la cible en plein mouvement sans à-coup. */
function avancer(r: Ressort, dt: number, raideur: number, amorti: number): boolean {
  if (Math.abs(r.x - r.c) < 0.0004 && Math.abs(r.v) < 0.0004) {
    r.x = r.c;
    r.v = 0;
    return false;
  }
  r.v += (-raideur * (r.x - r.c) - amorti * r.v) * dt;
  r.x += r.v * dt;
  return true;
}

/** Orientation de la caméra à chaque étape. */
const AZIMUTS = [0.36, 0.5, 0.2, 0.55, 0.24, 0.36];
const DEBATTEMENT = 0.62;
/** Hauteur de la caméra : plus haute sur l'antenne, pour que le serveur sorte du champ. */
const HAUTEURS = [0.44, 0.44, 0.92, 0.5, 0.44, 0.44];
const NB = 4;
const FIN = AZIMUTS.length - 1;
/** Étapes larges et basses : l'objet prend toute la largeur, les étiquettes vont dans les coins. */
const enCoins = (etape: number, compact: boolean) => etape === 0 || etape === FIN || (compact && etape === 2);

const arrondi = (n: number) => Math.round(n * 10) / 10;
/** Passage doux de 0 à 1. */
const lisse = (n: number) => {
  const x = borner(n, 0, 1);
  return x * x * (3 - 2 * x);
};
const borner = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);

function Monde({ compact, theme, calme, actif, reperes, onPiece, onPret }: PropsScene) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  const maquette = useMemo(() => construireMaquette(), []);
  const appoint = useRef<DirectionalLight>(null);
  const halo = useMemo(() => textureHalo(), []);
  useEffect(() => () => maquette.liberer(), [maquette]);
  useEffect(() => () => halo.dispose(), [halo]);

  const etat = useRef({
    eclats: [ressort(0), ressort(0), ressort(0), ressort(0)],
    pose: new Float32Array(NB),
    azimut: ressort(AZIMUTS[0]),
    hauteur: ressort(HAUTEURS[0]),
    recul: ressort(8),
    cx: ressort(0),
    cy: ressort(0),
    cz: ressort(0),
    /** Rotation ajoutée par le visiteur, oubliée au changement d'étape. */
    geste: 0,
    etape: 0,
    cadres: AZIMUTS.map(() => ({ c: new Vector3(), d: 8 })),
    coins: AZIMUTS.map(() => [] as Vector3[]),
    v: new Vector3(),
    w: new Vector3(),
    pret: false,
    figer: true,
  }).current;

  const rappels = useRef({ onPiece, onPret });
  rappels.current = { onPiece, onPret };

  /* Rendu : tons neutres, ombres douces, reflets d'une pièce claire générée sur place. */
  useEffect(() => {
    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 1;
    gl.setClearAlpha(0);
    const pmrem = new PMREMGenerator(gl);
    const piece = new RoomEnvironment();
    const env = pmrem.fromScene(piece, 0.035).texture;
    scene.environment = env;
    piece.dispose();
    pmrem.dispose();
    invalidate();
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene, invalidate]);

  /* Ce qui doit tenir à l'écran à chaque étape, calculé une fois. */
  useEffect(() => {
    const boite = new Box3();
    AZIMUTS.forEach((_, k) => {
      maquette.poser([0, 1, 2, 3].map((i) => (k > i ? 1 : 0)));
      maquette.racine.updateMatrixWorld(true);
      const objets = k === 0 || k === FIN ? maquette.groupes : maquette.cadrages[k - 1];
      const coins: Vector3[] = [];
      for (const o of objets)
        o.traverse((m) => {
          if (!(m instanceof Mesh)) return;
          // Une boîte par pièce : le cadrage suit la vraie silhouette.
          if (m instanceof InstancedMesh) m.computeBoundingBox();
          else m.geometry.computeBoundingBox();
          const b = (m instanceof InstancedMesh ? m.boundingBox : m.geometry.boundingBox) as Box3;
          for (const x of [b.min.x, b.max.x])
            for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) coins.push(new Vector3(x, y, z).applyMatrix4(m.matrixWorld));
        });
      etat.coins[k] = coins;
      boite.setFromPoints(coins).getCenter(etat.cadres[k].c);
    });
  }, [maquette, etat]);

  const viser = (azimut: number, hauteur: number, recul: number, x: number, y: number, z: number) => {
    const ch = Math.cos(hauteur);
    camera.position.set(x + Math.sin(azimut) * ch * recul, y + Math.sin(hauteur) * recul, z + Math.cos(azimut) * ch * recul);
    camera.lookAt(x, y, z);
    camera.updateMatrixWorld();
  };

  /* Recul de la caméra à chaque étape : au plus près, en laissant la place des étiquettes. */
  useEffect(() => {
    if (size.width < 2 || size.height < 2) return;
    AZIMUTS.forEach((azimut, k) => {
      const ensemble = enCoins(k, compact);
      const lx = ensemble ? 0.94 : compact ? 0.52 : 0.6;
      const ly = ensemble ? 0.6 : 0.84;
      const { c } = etat.cadres[k];
      let pres = 1;
      let loin = 40;
      // Deux passes : on recentre l'image sur ce qui se voit, puis on règle la distance.
      for (let passe = 0; passe < 3; passe++) {
        pres = 1;
        loin = 40;
        for (let n = 0; n < 18; n++) {
          const d = (pres + loin) / 2;
          viser(azimut, HAUTEURS[k], d, c.x, c.y, c.z);
          const tient = etat.coins[k].every((p) => {
            etat.v.copy(p).project(camera);
            return Math.abs(etat.v.x) <= lx && Math.abs(etat.v.y) <= ly;
          });
          if (tient) loin = d;
          else pres = d;
        }
        viser(azimut, HAUTEURS[k], loin, c.x, c.y, c.z);
        let haut = -9;
        let bas = 9;
        for (const p of etat.coins[k]) {
          etat.v.copy(p).project(camera);
          haut = Math.max(haut, etat.v.y);
          bas = Math.min(bas, etat.v.y);
        }
        c.y += ((haut + bas) / 2) * Math.tan((camera.fov * Math.PI) / 360) * loin / Math.cos(HAUTEURS[k]);
      }
      etat.cadres[k].d = loin;
    });
    etat.figer = true;
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, compact]);

  /* Cibles des ressorts, lues dans l'avancement du défilement. Tout s'inverse en remontant. */
  const suivre = () => {
    const p = reperes.avance;
    for (let i = 0; i < NB; i++) etat.eclats[i].c = lisse((p - i - 0.12) / 0.7);
    const k = Math.min(Math.floor(p), FIN - 1);
    const f = lisse((p - k - 0.15) / 0.7);
    const a = etat.cadres[k];
    const b = etat.cadres[k + 1];
    const etape = Math.round(p);
    if (etape !== etat.etape) {
      etat.etape = etape;
      etat.geste = 0;
    }
    etat.azimut.c = AZIMUTS[k] + (AZIMUTS[k + 1] - AZIMUTS[k]) * f + etat.geste;
    etat.hauteur.c = HAUTEURS[k] + (HAUTEURS[k + 1] - HAUTEURS[k]) * f;
    etat.recul.c = a.d + (b.d - a.d) * f;
    etat.cx.c = a.c.x + (b.c.x - a.c.x) * f;
    etat.cy.c = a.c.y + (b.c.y - a.c.y) * f;
    etat.cz.c = a.c.z + (b.c.z - a.c.z) * f;
    if (calme) etat.figer = true;
  };

  /* Couleurs lues dans les jetons CSS du site. */
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const lire = (nom: string, secours: string) => css.getPropertyValue(nom).trim() || secours;
    const teintes: Teintes = {
      accent: lire('--accent', '#b9a3ff'),
      encre: lire('--ink', '#f1f2f6'),
      clair: theme === 'light',
    };
    const appliquer = () => {
      maquette.teinter(teintes);
      appoint.current?.color.set(teintes.accent);
      invalidate();
    };
    appliquer();
    // Les noms des couches utilisent la police du site : on les redessine quand elle est prête.
    let vivant = true;
    document.fonts?.ready.then(() => vivant && appliquer());
    scene.environmentIntensity = theme === 'light' ? 0.5 : 0.45;
    return () => {
      vivant = false;
    };
  }, [theme, maquette, scene, invalidate]);

  /* Gestes : glisser à l'horizontale pour tourner, toucher un élément pour y aller. Le défilement vertical reste au navigateur. */
  useEffect(() => {
    const el = gl.domElement;
    const rayon = new Raycaster();
    const point = new Vector2();
    let suivi = false;
    let glisse = false;
    let x0 = 0;
    let y0 = 0;
    let a0 = 0;

    const appui = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      suivi = true;
      glisse = false;
      x0 = e.clientX;
      y0 = e.clientY;
      a0 = etat.geste;
    };
    const mouvement = (e: PointerEvent) => {
      if (!suivi) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!glisse) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        glisse = true;
        el.setPointerCapture(e.pointerId);
        el.classList.add('eclate-saisi');
      }
      etat.geste = borner(a0 - dx * 0.006, -DEBATTEMENT, DEBATTEMENT);
      invalidate();
    };
    const fin = (e: PointerEvent) => {
      if (!suivi) return;
      suivi = false;
      el.classList.remove('eclate-saisi');
      if (glisse) {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        return;
      }
      if (Math.hypot(e.clientX - x0, e.clientY - y0) > 6) return;
      const r = el.getBoundingClientRect();
      point.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      rayon.setFromCamera(point, camera);
      const touches = rayon.intersectObject(maquette.racine, true);
      for (const t of touches) {
        let o: Object3D | null = t.object;
        while (o && o.userData.part === undefined) o = o.parent;
        if (o) {
          rappels.current.onPiece(o.userData.part as number);
          return;
        }
      }
    };
    const abandon = () => {
      suivi = false;
      el.classList.remove('eclate-saisi');
    };
    el.addEventListener('pointerdown', appui);
    el.addEventListener('pointermove', mouvement);
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointercancel', abandon);
    return () => {
      el.removeEventListener('pointerdown', appui);
      el.removeEventListener('pointermove', mouvement);
      el.removeEventListener('pointerup', fin);
      el.removeEventListener('pointercancel', abandon);
    };
  }, [gl, camera, maquette, etat, invalidate]);

  useEffect(() => {
    if (actif) invalidate();
  }, [actif, invalidate]);

  useEffect(() => {
    reperes.redessiner = invalidate;
    return () => {
      reperes.redessiner = () => {};
    };
  }, [reperes, invalidate]);

  const tracer = () => {
    const L = size.width;
    const H = size.height;
    const { v, w } = etat;
    const bord = compact ? 0 : Math.max(8, L * 0.05);
    if (enCoins(etat.etape, compact)) {
      const marge = compact ? 0 : H * 0.13;
      ETIQUETTES.forEach((e, i) => {
        const el = reperes.etiquettes[i];
        if (!el || !e.etapes.includes(etat.etape)) return;
        v.setFromMatrixPosition(maquette.ancres[e.ancre].matrixWorld).project(camera);
        const x = (v.x * 0.5 + 0.5) * L;
        const y = (0.5 - v.y * 0.5) * H;
        const l = el.offsetWidth;
        const enHaut = Boolean(e.haut);
        const gauche = e.cote < 0 ? bord : L - bord - l;
        const haut = enHaut ? marge : H - el.offsetHeight - Math.max(24, marge);
        el.style.transform = `translate(${arrondi(gauche)}px,${arrondi(haut)}px)`;
        reperes.traits[i]?.setAttribute('d', `M${arrondi(borner(x, gauche + 14, gauche + l - 14))} ${arrondi(enHaut ? haut + el.offsetHeight : haut)}L${arrondi(x)} ${arrondi(y)}`);
      });
    } else
    for (const cote of [-1, 1] as const) {
      // Les étiquettes d'un même côté se rangent de haut en bas sans se toucher.
      const pile: { i: number; x: number; y: number; l: number; h: number; haut: number }[] = [];
      ETIQUETTES.forEach((e, i) => {
        const el = reperes.etiquettes[i];
        if (!el || e.cote !== cote || !e.etapes.includes(etat.etape)) return;
        v.setFromMatrixPosition(maquette.ancres[e.ancre].matrixWorld).project(camera);
        const y = (0.5 - v.y * 0.5) * H;
        const h = el.offsetHeight;
        pile.push({ i, x: (v.x * 0.5 + 0.5) * L, y, l: el.offsetWidth, h, haut: y - h / 2 });
      });
      pile.sort((a, b) => a.y - b.y);
      let libre = 2;
      for (const e of pile) {
        e.haut = Math.max(e.haut, libre);
        libre = e.haut + e.h + 8;
      }
      let limite = H - 2;
      for (const e of [...pile].reverse()) {
        e.haut = Math.min(e.haut, limite - e.h);
        limite = e.haut - 8;
      }
      for (const e of pile) {
        const gauche = cote < 0 ? bord : L - bord - e.l;
        reperes.etiquettes[e.i]!.style.transform = `translate(${arrondi(gauche)}px,${arrondi(e.haut)}px)`;
        const sx = cote < 0 ? gauche + e.l : gauche;
        const sy = e.haut + e.h / 2;
        // Quand l'étiquette couvre déjà le point visé, pas de trait.
        const utile = cote < 0 ? e.x - sx > 6 : sx - e.x > 6;
        reperes.traits[e.i]?.setAttribute('d', utile ? `M${arrondi(sx)} ${arrondi(sy)}L${arrondi(e.x)} ${arrondi(e.y)}` : '');
      }
    }

    for (let i = 0; i < maquette.flux.length; i++) {
      const puce = reperes.flux[i];
      if (!puce) continue;
      const f = maquette.flux[i];
      v.setFromMatrixPosition(f.de.matrixWorld).project(camera);
      w.setFromMatrixPosition(f.vers.matrixWorld).project(camera);
      const angle = (Math.atan2(-(w.y - v.y) * H, (w.x - v.x) * L) * 180) / Math.PI;
      v.setFromMatrixPosition(f.milieu.matrixWorld).project(camera);
      const demi = puce.offsetWidth / 2;
      const x = borner((v.x * 0.5 + 0.5) * L, demi, L - demi);
      const y = borner((0.5 - v.y * 0.5) * H, 14, H - 14);
      puce.style.transform = `translate(${arrondi(x)}px,${arrondi(y)}px) translate(-50%,-50%)`;
      const fleche = reperes.fleches[i];
      if (fleche) fleche.style.transform = `rotate(${Math.round(angle)}deg)`;
    }
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 10);
    let bouge = false;
    suivre();
    const ressorts = [...etat.eclats, etat.azimut, etat.hauteur, etat.recul, etat.cx, etat.cy, etat.cz];
    if (etat.figer) {
      etat.figer = false;
      for (const r of ressorts) {
        r.x = r.c;
        r.v = 0;
      }
    } else {
      // Petits pas : le ressort reste stable même quand une image tarde.
      const pas = Math.ceil(dt * 120);
      for (let n = 0; n < pas; n++) for (const r of ressorts) bouge = avancer(r, dt / pas, 130, 23) || bouge;
    }
    for (let i = 0; i < NB; i++) etat.pose[i] = etat.eclats[i].x;
    maquette.poser(etat.pose);
    maquette.racine.updateMatrixWorld(true);
    viser(etat.azimut.x, etat.hauteur.x, etat.recul.x, etat.cx.x, etat.cy.x, etat.cz.x);
    tracer();
    if (!etat.pret) {
      etat.pret = true;
      rappels.current.onPret();
    }
    if (bouge) invalidate();
  });

  const clair = theme === 'light';
  return (
    <>
      <hemisphereLight args={['#ffffff', '#8b90a0', clair ? 0.3 : 0.22]} />
      <directionalLight
        position={[-2.6, 5.2, 3.4]}
        intensity={clair ? 1.75 : 1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.012}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.4, 3.4, 3.4, -3.4, 0.5, 14]} />
      </directionalLight>
      <directionalLight position={[3.5, 2.5, -2]} intensity={0.3} />
      {/* Appoint violet, discret, venu de l'arrière. */}
      <directionalLight ref={appoint} position={[4, 1.6, -3.5]} intensity={clair ? 0.5 : 0.9} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.002} renderOrder={-2} visible={!clair}>
        <planeGeometry args={[11, 11]} />
        <meshBasicMaterial map={halo} transparent opacity={0.075} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow renderOrder={-1}>
        <planeGeometry args={[16, 16]} />
        <shadowMaterial transparent opacity={clair ? 0.2 : 0.55} depthWrite={false} />
      </mesh>
      <primitive object={maquette.racine} />
    </>
  );
}

export default function Scene3D(props: PropsScene) {
  return (
    <Canvas
      className="eclate-canvas"
      frameloop={props.actif ? 'demand' : 'never'}
      dpr={[1, 1.75]}
      shadows="percentage"
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 24, near: 0.2, far: 60, position: [2, 4, 8] }}
    >
      <Monde {...props} />
    </Canvas>
  );
}
