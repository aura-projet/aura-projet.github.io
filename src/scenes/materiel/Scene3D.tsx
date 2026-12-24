/** Partie three.js de la vue éclatée. Chargée à la demande par VueEclatee.tsx. */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Box3,
  DirectionalLight,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Vector2,
  Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { construireMaquette, textureHalo, type Teintes } from './modeles';

export type Reperes = {
  traits: (SVGPathElement | null)[];
  pastilles: (HTMLElement | null)[];
  flux: (HTMLElement | null)[];
  fleches: (HTMLElement | null)[];
  /** Pour chaque étiquette : x, y du départ du trait, puis son sens (+1 vers la droite). */
  departs: Float32Array;
  redessiner: () => void;
};

export type PropsScene = {
  eclate: boolean;
  choix: number | null;
  compact: boolean;
  theme: 'dark' | 'light';
  calme: boolean;
  actif: boolean;
  reperes: Reperes;
  onChoix: (i: number | null) => void;
  onGeste: () => void;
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

const AZIMUT = 0.36;
const DEBATTEMENT = 0.62;
const HAUTEUR = 0.44;
/** Décalage des pastilles numérotées par rapport au point visé, sur petit écran. */
const DECALAGES = [-34, -36, 40, 30, -6, 42, 34, -40];
const NB = 4;

const arrondi = (n: number) => Math.round(n * 10) / 10;
const borner = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);

function Monde({ eclate, choix, compact, theme, calme, actif, reperes, onChoix, onGeste, onPret }: PropsScene) {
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
    eclat: ressort(0),
    mise: [ressort(0), ressort(0), ressort(0), ressort(0)],
    poids: new Float32Array(NB),
    azimut: ressort(AZIMUT),
    zoom: ressort(1),
    cx: ressort(0),
    cy: ressort(0),
    cz: ressort(0),
    recul: 8,
    centre: new Vector3(),
    coins: Array.from({ length: 64 }, () => new Vector3()),
    px: new Float32Array(NB),
    py: new Float32Array(NB),
    bx: new Float32Array(NB),
    by: new Float32Array(NB),
    v: new Vector3(),
    w: new Vector3(),
    pret: false,
    figer: true,
  }).current;

  const rappels = useRef({ onChoix, onGeste, onPret });
  rappels.current = { onChoix, onGeste, onPret };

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

  /* Emprise des quatre éléments dans les deux états, calculée une fois. */
  useEffect(() => {
    const tout = new Box3();
    const boite = new Box3();
    let i = 0;
    for (const e of [1, 0]) {
      maquette.poser(e, [0, 0, 0, 0]);
      maquette.racine.updateMatrixWorld(true);
      for (const g of maquette.groupes) {
        boite.setFromObject(g);
        tout.union(boite);
        for (const x of [boite.min.x, boite.max.x])
          for (const y of [boite.min.y, boite.max.y]) for (const z of [boite.min.z, boite.max.z]) etat.coins[i++].set(x, y, z);
      }
    }
    tout.getCenter(etat.centre);
    etat.centre.y *= 0.8;
    etat.cx.x = etat.cx.c = etat.centre.x;
    etat.cy.x = etat.cy.c = etat.centre.y;
    etat.cz.x = etat.cz.c = etat.centre.z;
  }, [maquette, etat]);

  const viser = (azimut: number, recul: number, x: number, y: number, z: number) => {
    const ch = Math.cos(HAUTEUR);
    camera.position.set(x + Math.sin(azimut) * ch * recul, y + Math.sin(HAUTEUR) * recul, z + Math.cos(azimut) * ch * recul);
    camera.lookAt(x, y, z);
    camera.updateMatrixWorld();
  };

  /* Recul de la caméra : le plus près possible sans que la maquette sorte de la zone libre. */
  useEffect(() => {
    if (size.width < 2 || size.height < 2) return;
    const lx = compact ? 0.9 : 0.76;
    const haut = compact ? 0.9 : 0.97;
    const bas = compact ? 0.92 : 0.97;
    let pres = 1.5;
    let loin = 40;
    for (let n = 0; n < 20; n++) {
      const d = (pres + loin) / 2;
      viser(AZIMUT, d, etat.centre.x, etat.centre.y, etat.centre.z);
      let tient = true;
      for (const c of etat.coins) {
        etat.v.copy(c).project(camera);
        if (Math.abs(etat.v.x) > lx || etat.v.y > haut || etat.v.y < -bas) tient = false;
      }
      if (tient) loin = d;
      else pres = d;
    }
    etat.recul = loin;
    etat.figer = true;
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, compact]);

  /* Cibles des ressorts quand l'état change. */
  useEffect(() => {
    etat.eclat.c = eclate ? 1 : 0;
    for (let i = 0; i < NB; i++) etat.mise[i].c = choix === i ? 1 : 0;
    if (choix === null) {
      etat.cx.c = etat.centre.x;
      etat.cy.c = etat.centre.y;
      etat.cz.c = etat.centre.z;
      etat.zoom.c = 1;
    } else {
      const c = maquette.centres[choix];
      const part = compact ? 0.04 : 0.25;
      etat.cx.c = etat.centre.x + (c.x - etat.centre.x) * part;
      etat.cy.c = etat.centre.y + (c.y - etat.centre.y) * part;
      etat.cz.c = etat.centre.z + (c.z - etat.centre.z) * part;
      etat.zoom.c = compact ? 0.94 : 0.9;
    }
    if (calme) etat.figer = true;
    invalidate();
  }, [eclate, choix, compact, calme, maquette, etat, invalidate]);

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

  /* Gestes : glisser à l'horizontale pour tourner, cliquer pour choisir. Le défilement vertical reste au navigateur. */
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
      a0 = etat.azimut.c;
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
        rappels.current.onGeste();
      }
      etat.azimut.c = borner(a0 - dx * 0.006, AZIMUT - DEBATTEMENT, AZIMUT + DEBATTEMENT);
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
      let trouve: number | null = null;
      for (const t of touches) {
        let o: Object3D | null = t.object;
        while (o && o.userData.part === undefined) o = o.parent;
        if (o) {
          trouve = o.userData.part as number;
          break;
        }
      }
      rappels.current.onChoix(trouve);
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
    const { px, py, bx, by, v, w } = etat;
    for (let i = 0; i < NB; i++) {
      v.setFromMatrixPosition(maquette.ancres[i].matrixWorld).project(camera);
      px[i] = (v.x * 0.5 + 0.5) * L;
      py[i] = (0.5 - v.y * 0.5) * H;
    }

    if (compact) {
      for (let i = 0; i < NB; i++) {
        bx[i] = borner(px[i] + DECALAGES[i * 2], 24, L - 24);
        by[i] = borner(py[i] + DECALAGES[i * 2 + 1], 24, H - 24);
      }
      // Deux pastilles trop proches s'écartent l'une de l'autre.
      for (let tour = 0; tour < 3; tour++)
        for (let i = 0; i < NB; i++)
          for (let j = i + 1; j < NB; j++) {
            let dx = bx[j] - bx[i];
            let dy = by[j] - by[i];
            const d = Math.hypot(dx, dy) || 1;
            if (d >= 48) continue;
            const pousse = (48 - d) / 2;
            dx /= d;
            dy /= d;
            bx[i] = borner(bx[i] - dx * pousse, 24, L - 24);
            by[i] = borner(by[i] - dy * pousse, 24, H - 24);
            bx[j] = borner(bx[j] + dx * pousse, 24, L - 24);
            by[j] = borner(by[j] + dy * pousse, 24, H - 24);
          }
    }

    for (let i = 0; i < NB; i++) {
      const trait = reperes.traits[i];
      if (!trait) continue;
      if (compact) {
        const pastille = reperes.pastilles[i];
        if (pastille) pastille.style.transform = `translate(${arrondi(bx[i] - 22)}px,${arrondi(by[i] - 22)}px)`;
        const dx = px[i] - bx[i];
        const dy = py[i] - by[i];
        const d = Math.hypot(dx, dy);
        if (d < 26) trait.setAttribute('d', '');
        else
          trait.setAttribute(
            'd',
            `M${arrondi(bx[i] + (dx / d) * 16)} ${arrondi(by[i] + (dy / d) * 16)}L${arrondi(px[i] - (dx / d) * 5)} ${arrondi(py[i] - (dy / d) * 5)}`,
          );
        continue;
      }
      const sx = reperes.departs[i * 3];
      const sy = reperes.departs[i * 3 + 1];
      const sens = reperes.departs[i * 3 + 2];
      const dehors = px[i] < 0 || px[i] > L || py[i] < 0 || py[i] > H;
      if (!sens || dehors) {
        trait.setAttribute('d', '');
        continue;
      }
      // Objet au-dessus de l'étiquette : trait direct depuis l'icône, sans coude.
      if (sens * (px[i] - sx) < 28) {
        const ix = sx - sens * 33;
        const iy = sy + (py[i] < sy ? -20 : 20);
        const e = Math.hypot(px[i] - ix, py[i] - iy) || 1;
        trait.setAttribute('d', `M${arrondi(ix)} ${arrondi(iy)}L${arrondi(px[i] - ((px[i] - ix) / e) * 7)} ${arrondi(py[i] - ((py[i] - iy) / e) * 7)}`);
        continue;
      }
      const kx = sx + sens * 28;
      const dx = px[i] - kx;
      const dy = py[i] - sy;
      const d = Math.hypot(dx, dy) || 1;
      trait.setAttribute('d', `M${arrondi(sx)} ${arrondi(sy)}H${arrondi(kx)}L${arrondi(px[i] - (dx / d) * 7)} ${arrondi(py[i] - (dy / d) * 7)}`);
    }

    for (let i = 0; i < maquette.flux.length; i++) {
      const puce = reperes.flux[i];
      if (!puce) continue;
      const f = maquette.flux[i];
      v.setFromMatrixPosition(f.de.matrixWorld).project(camera);
      w.setFromMatrixPosition(f.vers.matrixWorld).project(camera);
      const angle = (Math.atan2(-(w.y - v.y) * H, (w.x - v.x) * L) * 180) / Math.PI;
      v.setFromMatrixPosition(f.milieu.matrixWorld).project(camera);
      const x = borner((v.x * 0.5 + 0.5) * L, 30, L - 30);
      const y = borner((0.5 - v.y * 0.5) * H, 14, H - 14);
      puce.style.transform = `translate(${arrondi(x)}px,${arrondi(y)}px) translate(-50%,-50%)`;
      const fleche = reperes.fleches[i];
      if (fleche) fleche.style.transform = `rotate(${Math.round(angle)}deg)`;
    }
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    let bouge = false;
    if (etat.figer) {
      etat.figer = false;
      for (const r of [etat.eclat, ...etat.mise, etat.azimut, etat.zoom, etat.cx, etat.cy, etat.cz]) {
        r.x = r.c;
        r.v = 0;
      }
    } else {
      // Deux demi-pas : le ressort reste stable même quand une image tarde.
      for (let pas = 0; pas < 2; pas++) {
        const h = dt / 2;
        bouge = avancer(etat.eclat, h, 70, 15) || bouge;
        for (let i = 0; i < NB; i++) bouge = avancer(etat.mise[i], h, 90, 18) || bouge;
        bouge = avancer(etat.azimut, h, 190, 26) || bouge;
        bouge = avancer(etat.zoom, h, 60, 15.5) || bouge;
        bouge = avancer(etat.cx, h, 60, 15.5) || bouge;
        bouge = avancer(etat.cy, h, 60, 15.5) || bouge;
        bouge = avancer(etat.cz, h, 60, 15.5) || bouge;
      }
    }
    for (let i = 0; i < NB; i++) etat.poids[i] = etat.mise[i].x;
    maquette.poser(etat.eclat.x, etat.poids);
    maquette.racine.updateMatrixWorld(true);
    viser(etat.azimut.x, etat.recul * etat.zoom.x, etat.cx.x, etat.cy.x, etat.cz.x);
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
