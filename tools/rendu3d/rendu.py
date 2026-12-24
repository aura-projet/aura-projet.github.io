"""Rendu Blender du démontage : pose les pièces et la caméra pour chaque avancement, puis calcule l'image.

blender -b -P rendu.py -- asp=film p=0,0.05,... res=1000x1000 n=40 seuil=.04 out=film/i
Avec pts=pts.json par=20 : écrit la position des étiquettes dans chaque image, sans rendre.
res doit rester le même dans les deux cas, sinon les étiquettes sont décalées.
"""
import bpy, json, sys, math
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]
opt = dict(a.split('=', 1) for a in A)
PAS = [float(x) for x in opt.get('p', '0').split(',')]; ASP = opt.get('asp', 'bureau'); W, H = [int(x) for x in opt.get('res', '1200x900').split('x')]
NS = int(opt.get('n', '64')); OUT = opt.get('out', '/tmp/r'); CLAIR = opt.get('theme') == 'clair'
I = json.load(open(opt.get('infos', 'infos.json')))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=opt.get('glb', 'maquette.glb'))
sc = bpy.context.scene
conv = lambda v: Vector((v[0], -v[2], v[1]))
def lin(h):
    h = h.lstrip('#'); return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)

# ---------- Matières ----------
def refaire(m, couleur=None, rug=.5, metal=0., vernis=0., bump=None, sss=0., aniso=0., arete=.35, tache=.12, spec=.5):
    t = m.node_tree; img = next((n.image for n in t.nodes if n.type == 'TEX_IMAGE' and n.image), None)
    t.nodes.clear(); N = t.nodes.new; L = t.links.new
    o = N('ShaderNodeOutputMaterial'); b = N('ShaderNodeBsdfPrincipled'); L(b.outputs[0], o.inputs[0]); E = b.inputs
    co = N('ShaderNodeTexCoord').outputs['Object']
    if img and couleur is None:
        ti = N('ShaderNodeTexImage'); ti.image = img; ti.interpolation = 'Cubic'; L(ti.outputs[0], E['Base Color'])
    else: E['Base Color'].default_value = lin(couleur)
    E['Metallic'].default_value = metal; E['Coat Weight'].default_value = vernis; E['Coat Roughness'].default_value = .12; E['Specular IOR Level'].default_value = spec
    if sss: E['Subsurface Weight'].default_value = sss; E['Subsurface Radius'].default_value = (1, .8, .6); E['Subsurface Scale'].default_value = .012
    if aniso: E['Anisotropic'].default_value = aniso
    # Rugosité irrégulière : traces de doigts, usure.
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .06; n.inputs['Detail'].default_value = 6; L(co, n.inputs['Vector'])
    r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = max(.03, rug - tache); r.inputs['To Max'].default_value = min(1, rug + tache); L(n.outputs[0], r.inputs[0]); L(r.outputs[0], E['Roughness'])
    # Arêtes adoucies sur toutes les pièces.
    bv = N('ShaderNodeBevel'); bv.samples = 4; bv.inputs[0].default_value = arete * .01; sortie = bv.outputs[0]
    def bosse(h, force, dist):
        nonlocal sortie
        q = N('ShaderNodeBump'); q.inputs['Strength'].default_value = force; q.inputs['Distance'].default_value = dist * .01; L(h, q.inputs['Height']); L(sortie, q.inputs['Normal']); sortie = q.outputs[0]
    if bump == 'grain':
        g = N('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.9; g.inputs['Detail'].default_value = 2; L(co, g.inputs['Vector']); bosse(g.outputs[0], .28, .14)
    if bump == 'couches':
        w = N('ShaderNodeTexWave'); w.bands_direction = 'Z'; w.wave_profile = 'SIN'; w.inputs['Scale'].default_value = .62; w.inputs['Distortion'].default_value = .25; w.inputs['Detail Scale'].default_value = .4; L(co, w.inputs['Vector']); bosse(w.outputs[1], .55, .1)
        g = N('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.2; L(co, g.inputs['Vector']); bosse(g.outputs[0], .12, .1)
    if bump == 'brosse':
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.08, 6, 6); L(co, mp.inputs[0]); g = N('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1; g.inputs['Detail'].default_value = 3; L(mp.outputs[0], g.inputs['Vector']); bosse(g.outputs[0], .1, .06)
    if bump == 'pistes' and img:
        bw = N('ShaderNodeRGBToBW'); L(ti.outputs[0], bw.inputs[0]); bosse(bw.outputs[0], .5, .12)
    L(sortie, E['Normal']); return m, b

F = {
 'tranche': dict(couleur='#14573a', rug=.45), 'argent': dict(couleur='#c8cacf', rug=.24, metal=1, bump='brosse', aniso=.35),
 'alu': dict(couleur='#b9bcc4', rug=.33, metal=1, bump='brosse', aniso=.5), 'noir': dict(couleur='#101114', rug=.46, bump='grain'),
 'sombre': dict(couleur='#050506', rug=.7), 'grisMoyen': dict(couleur='#5c606b', rug=.5), 'creme': dict(couleur='#e4ddcb', rug=.45, sss=.15),
 'or': dict(couleur='#e0ae4c', rug=.2, metal=1, arete=.12), 'beige': dict(couleur='#a98455', rug=.42, arete=.1), 'cable': dict(couleur='#15161a', rug=.42, bump='grain'),
 'antenne': dict(couleur='#111215', rug=.4, bump='grain'), 'cableClair': dict(couleur='#b9bdc7', rug=.4, sss=.1), 'boitier': dict(couleur='#d9d4c8', rug=.44, bump='couches', sss=.12, arete=.6),
 'alfa': dict(couleur='#4d9a79', rug=.3, metal=.25, vernis=.7, tache=.08), 'alfaJoint': dict(couleur='#101413', rug=.6), 'alim': dict(couleur='#121317', rug=.4, bump='grain', arete=.6),
 'chassis': dict(couleur='#3b3e47', rug=.42, metal=.7, bump='grain', arete=.6, tache=.03), 'facade': dict(couleur='#191a1f', rug=.44, metal=.3, bump='grain', arete=.6), 'baie': dict(couleur='#24262d', rug=.38, metal=.5, bump='grain'),
}
for m in list(bpy.data.materials):
    k = m.name.split('.')[0]; t = m.node_tree
    if k in F: refaire(m, **F[k])
    elif k.startswith('circuit'):
        _, b = refaire(m, rug=.4, vernis=.3, bump='pistes', arete=.2)
        if k != 'circuitPi':
            l = b.inputs['Base Color'].links[0]; src = l.from_socket; x = t.nodes.new('ShaderNodeHueSaturation'); x.inputs['Hue'].default_value = .53 if k == 'circuitAlfa' else .5; x.inputs['Value'].default_value = .55; t.links.new(src, x.inputs['Color']); t.links.new(x.outputs[0], b.inputs['Base Color'])
        else:
            src = b.inputs['Base Color'].links[0].from_socket; x = t.nodes.new('ShaderNodeHueSaturation'); x.inputs['Value'].default_value = .62; t.links.new(src, x.inputs['Color']); t.links.new(x.outputs[0], b.inputs['Base Color'])
    elif k in ('vert', 'ambre'):
        _, b = refaire(m, couleur='#2fae63' if k == 'vert' else '#d99a1c', rug=.3); b.inputs['Emission Color'].default_value = lin('#3dff8a' if k == 'vert' else '#ffb02e'); b.inputs['Emission Strength'].default_value = .5 if k == 'vert' else .12
    elif k == 'translucide':
        _, b = refaire(m, couleur='#f3f5f8', rug=.12); b.inputs['Transmission Weight'].default_value = .85; b.inputs['IOR'].default_value = 1.45
    elif k in ('marquage', 'nomVm'):
        img = next(n.image for n in t.nodes if n.type == 'TEX_IMAGE'); t.nodes.clear(); N = t.nodes.new; L = t.links.new
        o = N('ShaderNodeOutputMaterial'); ti = N('ShaderNodeTexImage'); ti.image = img; mx = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent')
        if k == 'nomVm': s = N('ShaderNodeEmission'); s.inputs[1].default_value = 2.6
        else: s = N('ShaderNodeBsdfPrincipled'); s.inputs['Roughness'].default_value = .5
        L(ti.outputs[0], s.inputs[0]); L(ti.outputs[1], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(s.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])
    elif k == 'vm':
        t.nodes.clear(); N = t.nodes.new; L = t.links.new; o = N('ShaderNodeOutputMaterial'); mx = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = lin('#d9ccff')
        ad = N('ShaderNodeAddShader'); gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .3; gl.inputs[0].default_value = (.05, .035, .12, 1); em = N('ShaderNodeEmission'); em.inputs[0].default_value = lin('#a866ff'); em.inputs[1].default_value = .34
        fr = N('ShaderNodeLayerWeight'); fr.inputs[0].default_value = .32; r = N('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .1; r.inputs['To Max'].default_value = .6; L(fr.outputs[1], r.inputs[0])
        L(gl.outputs[0], ad.inputs[0]); L(em.outputs[0], ad.inputs[1]); L(r.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(ad.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])

# Arêtes lumineuses des couches de la VM : elles se distinguent ainsi du matériel réel.
ar = bpy.data.materials.new('areteVm'); ar.use_nodes = True; t = ar.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = lin('#b68cff'); e.inputs[1].default_value = 1.7; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o.inputs[0])
for ob in [x for x in bpy.data.objects if x.type == 'MESH' and any(s.material and s.material.name.split('.')[0] == 'vm' for s in x.material_slots)]:
    c = [Vector(v) for v in ob.bound_box]; cu = bpy.data.curves.new('ar', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .32
    for a, b_ in ((0,1),(1,2),(2,3),(3,0),(4,5),(5,6),(6,7),(7,4),(0,4),(1,5),(2,6),(3,7)):
        s = cu.splines.new('POLY'); s.points.add(1); s.points[0].co = (*c[a], 1); s.points[1].co = (*c[b_], 1)
    k = bpy.data.objects.new('ar', cu); cu.materials.append(ar); sc.collection.objects.link(k); k.parent = ob; k.visible_shadow = False
    ob.visible_shadow = False

# ---------- Studio ----------
FOND = '#f3f2f8' if CLAIR else '#0e0f14'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#aeb4c8' if CLAIR else '#3a3f52'); w.node_tree.nodes['Background'].inputs[1].default_value = .5 if CLAIR else .12
# Le ciel n'est vu que par les reflets : un dégradé de studio, clair en haut, pour que le métal ait quelque chose à refléter.
wt = w.node_tree; WN = wt.nodes.new; WL = wt.links.new; bg2 = WN('ShaderNodeBackground'); tc = WN('ShaderNodeTexCoord'); sx = WN('ShaderNodeSeparateXYZ'); WL(tc.outputs['Generated'], sx.inputs[0])
rp = WN('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .02; rp.color_ramp.elements[0].color = (.012, .013, .018, 1); rp.color_ramp.elements[1].position = .85; rp.color_ramp.elements[1].color = (.62, .64, .7, 1); WL(sx.outputs[2], rp.inputs[0]); WL(rp.outputs[0], bg2.inputs[0]); bg2.inputs[1].default_value = .8
lp = WN('ShaderNodeLightPath'); mw = WN('ShaderNodeMixShader'); WL(lp.outputs['Is Glossy Ray'], mw.inputs[0]); WL(wt.nodes['Background'].outputs[0], mw.inputs[1]); WL(bg2.outputs[0], mw.inputs[2]); WL(mw.outputs[0], next(n for n in wt.nodes if n.type == 'OUTPUT_WORLD').inputs[0])
def lampe(nom, lx, ly, pos, vers, watts, teinte):
    l = bpy.data.lights.new(nom, 'AREA'); l.shape = 'RECTANGLE'; l.size = lx; l.size_y = ly; l.energy = watts; l.color = lin(teinte)[:3]
    o = bpy.data.objects.new(nom, l); sc.collection.objects.link(o); o.location = conv(pos); o.rotation_euler = (conv(vers) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
lampe('dessus', 4.5, 3, (-2.4, 5.2, 1.6), (0, 0, 0), 430 if not CLAIR else 330, '#fff6ec')
lampe('bande', .8, 4.5, (5.2, 2.4, 1.4), (.3, .3, 0), 170, '#e9efff')
lampe('contre', 4.5, .8, (1.2, 2.6, -5.4), (0, .3, 0), 170, '#ffffff')
lampe('violet', 1.4, 2.4, (-3.8, 2.6, -4.6), (-.4, .3, 0), 45, '#a88cff')
lampe('face', 5, 2.2, (2.4, 2.2, 6.5), (0, .2, 0), 38, '#f4f6ff')
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.004)); sol = bpy.context.object
ms = bpy.data.materials.new('sol'); ms.use_nodes = True; b = next(n for n in ms.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = lin('#e6e5ee' if CLAIR else '#0b0c10'); b.inputs['Roughness'].default_value = .5 if CLAIR else .62; b.inputs['Specular IOR Level'].default_value = .18; sol.data.materials.append(ms)

# ---------- Pose et caméra : mêmes courbes que le site ----------
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.lens = 12 / math.tan(math.radians(12)); cam.clip_start = .05
cam.dof.use_dof = True; cam.dof.aperture_fstop = float(opt.get('f', '2.2'))
lisse = lambda n: (lambda x: x * x * (3 - 2 * x))(min(1, max(0, n)))
def poser(p):
    for q in I['mouv']:
        k = lisse((p - q['part'] - .12) / .7); bpy.data.objects[q['nom']].location = conv([a + b * k for a, b in zip(q['de'], q['d'])])
    C = I['cams'][ASP]; k = min(int(p), 4); f = lisse((p - k - .15) / .7); a, b = C[k], C[k + 1]; mel = lambda x, y: x + (y - x) * f
    az, ht, r = (mel(a[c], b[c]) for c in ('azimut', 'hauteur', 'recul')); c = [mel(x, y) for x, y in zip(a['centre'], b['centre'])]
    co.location = conv((c[0] + math.sin(az) * math.cos(ht) * r, c[1] + math.sin(ht) * r, c[2] + math.cos(az) * math.cos(ht) * r)); co.rotation_euler = (conv(c) - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.dof.focus_distance = r

sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = NS; cy.use_adaptive_sampling = True; cy.adaptive_threshold = float(opt.get('seuil', '.03')); cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 7; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transparent_max_bounces = 16; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6
sc.render.use_persistent_data = True; sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 100; sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(opt.get('expo', '0'))
import time
from bpy_extras.object_utils import world_to_camera_view as vue
def pts(p):
    poser(p); bpy.context.view_layer.update(); f = lambda n: [round(x, 4) for x in (lambda v: (v.x, 1 - v.y))(vue(sc, co, bpy.data.objects[n].matrix_world.translation))]
    return {'a': {k: f(n) for k, n in I['ancres'].items()}, 'f': [[f(n) for n in q] for q in I['flux']]}
if opt.get('pts'): json.dump([pts(i / int(opt['par'])) for i in range(5 * int(opt['par']) + 1)], open(opt['pts'], 'w'), separators=(',', ':'))
for p in PAS:
    if opt.get('pts'): break
    poser(p); d = time.time(); sc.render.filepath = f'{OUT}-{p:.3f}.png'; bpy.ops.render.render(write_still=True); print('RENDU', p, round(time.time() - d, 1), 's', flush=True)
