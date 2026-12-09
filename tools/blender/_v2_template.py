"""
Where It All Began — Kerala, 2006.
A student's computer room in a Kerala home, late afternoon (about 5:27 PM),
built, lit, rendered and baked in Blender for The Next Frame portfolio.

  blender -b --factory-startup --python tools/blender/kerala_room.py -- <mode> <outdir> [samples] [res]

  mode = preview   quick look from the hero camera            → <outdir>/preview.png
         still     cinematic still (DOF, haze, sun shafts)    → <outdir>/still.png
         full      layered outdoor backdrop cards, light bake of the room,
                   furniture, props and computer, GLB export  → <outdir>/{room.glb, *.webp}
                   + the editable master file                → <outdir>/kerala_room.blend

Every position is written in three.js space (x right, y up, z towards the
camera) and converted, so it matches lib/three/computerScene.ts exactly:
the desk top is y = 0 and the CRT glass is centred at (0, 0.93, 0.1315).
One unit is roughly 25 cm.

Placeholders (reported, never invented): the Sachin Tendulkar poster and the
Mammootty–Mohanlal photograph are grey cards until the real photographs are
supplied; the calendar masthead and Malayalam book spines carry no lettering
(Blender cannot shape Malayalam script); hardware carries no brand marks.
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = argv[0] if argv else "preview"
OUT = os.path.abspath(argv[1]) if len(argv) > 1 else os.path.abspath("public/scene")
SAMPLES = int(argv[2]) if len(argv) > 2 else 64
RES = int(argv[3]) if len(argv) > 3 else 4096
os.makedirs(OUT, exist_ok=True)
FONT_DIR = "C:/Windows/Fonts"


def T(x, y, z):
    """three.js → Blender coordinates"""
    return Vector((x, -z, y))


def lin(hexv):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (c((hexv >> 16) & 255), c((hexv >> 8) & 255), c(hexv & 255), 1.0)


# --------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
for dev in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = dev
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type != "CPU"
        scene.cycles.device = "GPU"
        break
    except Exception:
        pass
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.diffuse_bounces = 5
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.blur_glossy = 1.0
for vt, look in (("AgX", "AgX - Medium Contrast"), ("Filmic", "Medium High Contrast")):
    try:
        scene.view_settings.view_transform = vt
        try:
            scene.view_settings.look = look
        except Exception:
            pass
        break
    except Exception:
        pass
scene.view_settings.exposure = 0.95
scene.render.fps = 24


def coll(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or scene.collection).children.link(c)
    return c


C_ARCH = coll("01_Architecture")
C_FURN = coll("02_Furniture")
C_COMP = coll("03_Computer")
C_PERI = coll("04_Computer_Peripherals")
C_ACC = coll("05_Study_Accessories")
C_DECOR = coll("06_Wall_Decor")
C_PLANT = coll("07_Interior_Plants")
C_OUT = coll("08_Exterior_Landscape")
C_OUT_NEAR = coll("08a_Exterior_Near", C_OUT)
C_OUT_FAR = coll("08b_Exterior_Far", C_OUT)
C_OUT_SIDE = coll("08c_Exterior_SideWindow", C_OUT)
C_LIGHT = coll("09_Lighting")
C_ATMO = coll("10_Atmosphere")
C_CAMS = coll("11_Cameras")
coll("12_Animation")
C_SHELL = coll("00_Shell_LightBlockers")
C_LIVE = coll("03b_Computer_Live")  # screen glass + LEDs: drawn live on the web

# ----------------------------------------------------------------- materials
MATS = {}


def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    MATS[name] = m
    nt = m.node_tree
    return m, nt, nt.nodes, nt.links, nt.nodes["Principled BSDF"]


def principled(name, color, rough=0.5, metal=0.0, emit=None, estr=0.0, spec=0.5):
    m, nt, n, l, b = new_mat(name)
    b.inputs["Base Color"].default_value = lin(color) if isinstance(color, int) else color
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    try:
        b.inputs["Specular IOR Level"].default_value = spec
    except Exception:
        pass
    if emit is not None:
        b.inputs["Emission Color"].default_value = lin(emit)
        b.inputs["Emission Strength"].default_value = estr
    return m


def ramp_from(n, l, src, a, b_, pa=0.0, pb=1.0):
    r = n.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = lin(a) if isinstance(a, int) else a
    r.color_ramp.elements[1].color = lin(b_) if isinstance(b_, int) else b_
    r.color_ramp.elements[0].position = pa
    r.color_ramp.elements[1].position = pb
    l.new(src, r.inputs["Fac"])
    return r


def add_bump(n, l, b, height, strength):
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = strength
    l.new(height, bp.inputs["Height"])
    l.new(bp.outputs["Normal"], b.inputs["Normal"])


def wood(name, dark, light, rough=0.38, scale=1.0, wear=0.0):
    """dark reddish-brown hardwood: grain, uneven varnish, worn edges"""
    m, nt, n, l, b = new_mat(name)
    tc = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.35 * scale, 2.6 * scale, 2.6 * scale)
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    wave = n.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Y"
    wave.inputs["Scale"].default_value = 2.0
    wave.inputs["Distortion"].default_value = 10.0
    wave.inputs["Detail"].default_value = 5.0
    wave.inputs["Detail Scale"].default_value = 1.8
    l.new(mp.outputs["Vector"], wave.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 2.5
    nz.inputs["Detail"].default_value = 10.0
    l.new(mp.outputs["Vector"], nz.inputs["Vector"])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "FLOAT"
    mix.inputs[0].default_value = 0.35
    l.new(wave.outputs["Fac"], mix.inputs[2])
    l.new(nz.outputs["Fac"], mix.inputs[3])
    col = ramp_from(n, l, mix.outputs[0], dark, light, 0.25, 0.8)
    # worn edges: lighter where geometry is convex (pointiness is Cycles-only, bakes fine)
    geo = n.new("ShaderNodeNewGeometry")
    edge = ramp_from(n, l, geo.outputs["Pointiness"], (0, 0, 0, 1), (1, 1, 1, 1), 0.52, 0.6)
    worn = n.new("ShaderNodeMix")
    worn.data_type = "RGBA"
    worn.blend_type = "SCREEN"
    worn.inputs[0].default_value = wear
    l.new(col.outputs["Color"], worn.inputs[6])
    l.new(edge.outputs["Color"], worn.inputs[7])
    l.new(worn.outputs[2], b.inputs["Base Color"])
    # uneven varnish: roughness varies in large patches + scratches
    vn = n.new("ShaderNodeTexNoise")
    vn.inputs["Scale"].default_value = 0.6
    l.new(tc.outputs["Object"], vn.inputs["Vector"])
    rr = ramp_from(n, l, vn.outputs["Fac"], (rough * 0.55,) * 3 + (1,), (rough * 1.5,) * 3 + (1,), 0.35, 0.7)
    l.new(rr.outputs["Color"], b.inputs["Roughness"])
    sc = n.new("ShaderNodeTexWave")
    sc.wave_type = "BANDS"
    sc.inputs["Scale"].default_value = 40.0
    sc.inputs["Distortion"].default_value = 30.0
    l.new(tc.outputs["Object"], sc.inputs["Vector"])
    hmix = n.new("ShaderNodeMix")
    hmix.data_type = "FLOAT"
    hmix.inputs[0].default_value = 0.15
    l.new(mix.outputs[0], hmix.inputs[2])
    l.new(sc.outputs["Fac"], hmix.inputs[3])
    add_bump(n, l, b, hmix.outputs[0], 0.06)
    try:
        b.inputs["Coat Weight"].default_value = 0.25
        b.inputs["Coat Roughness"].default_value = 0.2
    except Exception:
        pass
    return m


def plaster(name, color, grime=0.45):
    """cream plaster: uneven paint, humidity marks, fine texture"""
    m, nt, n, l, b = new_mat(name)
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.7
    nz.inputs["Detail"].default_value = 12.0
    nz.inputs["Roughness"].default_value = 0.65
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    c = lin(color)
    base = ramp_from(n, l, nz.outputs["Fac"], (c[0] * 0.82, c[1] * 0.78, c[2] * 0.7, 1), c, 0.38, 0.62)
    # humidity streaks: stretched noise, stronger low on the wall
    hm = n.new("ShaderNodeMapping")
    hm.inputs["Scale"].default_value = (2.5, 2.5, 0.25)
    l.new(tc.outputs["Object"], hm.inputs["Vector"])
    hn = n.new("ShaderNodeTexNoise")
    hn.inputs["Scale"].default_value = 1.6
    hn.inputs["Detail"].default_value = 6.0
    l.new(hm.outputs["Vector"], hn.inputs["Vector"])
    hr = ramp_from(n, l, hn.outputs["Fac"], (1, 1, 1, 1), (0.72, 0.66, 0.55, 1), 0.55, 0.72)
    hum = n.new("ShaderNodeMix")
    hum.data_type = "RGBA"
    hum.blend_type = "MULTIPLY"
    hum.inputs[0].default_value = 0.6
    l.new(base.outputs["Color"], hum.inputs[6])
    l.new(hr.outputs["Color"], hum.inputs[7])
    ao = n.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = 0.5
    mul = n.new("ShaderNodeMix")
    mul.data_type = "RGBA"
    mul.blend_type = "MULTIPLY"
    mul.inputs[0].default_value = grime
    l.new(hum.outputs[2], mul.inputs[6])
    l.new(ao.outputs["Color"], mul.inputs[7])
    l.new(mul.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    # sand-float texture of Kerala plaster
    fine = n.new("ShaderNodeTexVoronoi")
    fine.inputs["Scale"].default_value = 28.0
    l.new(tc.outputs["Object"], fine.inputs["Vector"])
    fn = n.new("ShaderNodeTexNoise")
    fn.inputs["Scale"].default_value = 90.0
    l.new(tc.outputs["Object"], fn.inputs["Vector"])
    hmix = n.new("ShaderNodeMix")
    hmix.data_type = "FLOAT"
    hmix.inputs[0].default_value = 0.5
    l.new(fine.outputs["Distance"], hmix.inputs[2])
    l.new(fn.outputs["Fac"], hmix.inputs[3])
    add_bump(n, l, b, hmix.outputs[0], 0.18)
    return m


def noisy(name, a, b_, scale=2.0, rough=0.8, bump=0.1, metal=0.0):
    m, nt, n, l, b = new_mat(name)
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 8.0
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    r = ramp_from(n, l, nz.outputs["Fac"], a, b_, 0.3, 0.7)
    l.new(r.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if bump:
        add_bump(n, l, b, nz.outputs["Fac"], bump)
    return m


def foliage(name, color, translucent=0.35, variegate=None):
    m, nt, n, l, b = new_mat(name)
    tc = n.new("ShaderNodeTexCoord")
    col_out = None
    if variegate is not None:
        nz = n.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 14.0
        nz.inputs["Detail"].default_value = 4.0
        l.new(tc.outputs["Object"], nz.inputs["Vector"])
        r = ramp_from(n, l, nz.outputs["Fac"], color, variegate, 0.55, 0.62)
        col_out = r.outputs["Color"]
        l.new(col_out, b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = 0.45
    tr = n.new("ShaderNodeBsdfTranslucent")
    if col_out is not None:
        l.new(col_out, tr.inputs["Color"])
    else:
        tr.inputs["Color"].default_value = lin(color)
    mx = n.new("ShaderNodeMixShader")
    mx.inputs[0].default_value = translucent
    l.new(b.outputs[0], mx.inputs[1])
    l.new(tr.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], n["Material Output"].inputs["Surface"])
    return m


def towel_mat(name):
    """cream cotton towel with two dark red stripes running down its length"""
    m, nt, n, l, b = new_mat(name)
    tc = n.new("ShaderNodeTexCoord")
    sx = n.new("ShaderNodeSeparateXYZ")
    l.new(tc.outputs["Object"], sx.inputs[0])

    def band(c, w):
        sub = n.new("ShaderNodeMath")
        sub.operation = "SUBTRACT"
        sub.inputs[1].default_value = c
        l.new(sx.outputs["X"], sub.inputs[0])
        ab = n.new("ShaderNodeMath")
        ab.operation = "ABSOLUTE"
        l.new(sub.outputs[0], ab.inputs[0])
        lt = n.new("ShaderNodeMath")
        lt.operation = "LESS_THAN"
        lt.inputs[1].default_value = w
        l.new(ab.outputs[0], lt.inputs[0])
        return lt.outputs[0]

    mx = n.new("ShaderNodeMath")
    mx.operation = "MAXIMUM"
    l.new(band(0.42, 0.075), mx.inputs[0])
    l.new(band(0.6, 0.025), mx.inputs[1])
    col = n.new("ShaderNodeMix")
    col.data_type = "RGBA"
    col.inputs[6].default_value = lin(0xd9cbac)
    col.inputs[7].default_value = lin(0x7e1a1d)
    l.new(mx.outputs[0], col.inputs[0])
    l.new(col.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.95
    try:
        b.inputs["Sheen Weight"].default_value = 0.4
    except Exception:
        pass
    weave = n.new("ShaderNodeTexNoise")
    weave.inputs["Scale"].default_value = 260.0
    l.new(tc.outputs["Object"], weave.inputs["Vector"])
    add_bump(n, l, b, weave.outputs["Fac"], 0.25)
    return m


def screen_mat(name, strength):
    """an early-2000s desktop look-alike (original art, no Microsoft marks):
    sky gradient with clouds, a green hill, a blue taskbar with a green start button"""
    m, nt, n, l, b = new_mat(name)
    tc = n.new("ShaderNodeTexCoord")
    sx = n.new("ShaderNodeSeparateXYZ")
    l.new(tc.outputs["Generated"], sx.inputs[0])
    u, v = sx.outputs["X"], sx.outputs["Z"]

    def math(op, a, b2=None, val=None):
        mm = n.new("ShaderNodeMath")
        mm.operation = op
        (l.new(a, mm.inputs[0]) if not isinstance(a, (int, float)) else setattr(mm.inputs[0], "default_value", a))
        if b2 is not None:
            (l.new(b2, mm.inputs[1]) if not isinstance(b2, (int, float)) else setattr(mm.inputs[1], "default_value", b2))
        return mm.outputs[0]

    def mixc(fac, a, b2):
        mm = n.new("ShaderNodeMix")
        mm.data_type = "RGBA"
        l.new(fac, mm.inputs[0])
        if isinstance(a, tuple):
            mm.inputs[6].default_value = a
        else:
            l.new(a, mm.inputs[6])
        if isinstance(b2, tuple):
            mm.inputs[7].default_value = b2
        else:
            l.new(b2, mm.inputs[7])
        return mm.outputs[2]

    sky = mixc(v, (0.42, 0.62, 0.95, 1), (0.05, 0.22, 0.75, 1))
    cl = n.new("ShaderNodeTexNoise")
    cl.inputs["Scale"].default_value = 4.0
    cl.inputs["Detail"].default_value = 6.0
    l.new(tc.outputs["Generated"], cl.inputs["Vector"])
    cr = ramp_from(n, l, cl.outputs["Fac"], (0, 0, 0, 1), (1, 1, 1, 1), 0.55, 0.75)
    cmask = math("MULTIPLY", cr.outputs["Color"], math("GREATER_THAN", v, 0.45))
    sky = mixc(cmask, sky, (0.95, 0.97, 1.0, 1))
    wav = math("MULTIPLY", math("SINE", math("ADD", math("MULTIPLY", u, 3.2), 0.6)), 0.07)
    hill_line = math("ADD", 0.3, wav)
    hill = math("LESS_THAN", v, hill_line)
    grass = mixc(math("DIVIDE", v, 0.4), (0.12, 0.42, 0.05, 1), (0.35, 0.7, 0.12, 1))
    img = mixc(hill, sky, grass)
    bar = math("LESS_THAN", v, 0.065)
    img = mixc(bar, img, (0.06, 0.24, 0.78, 1))
    start = math("MULTIPLY", bar, math("LESS_THAN", u, 0.15))
    img = mixc(start, img, (0.16, 0.55, 0.16, 1))
    tray = math("MULTIPLY", bar, math("GREATER_THAN", u, 0.84))
    img = mixc(tray, img, (0.1, 0.45, 0.9, 1))
    for vv in (0.86, 0.74, 0.62, 0.5):
        ic = math("MULTIPLY", math("LESS_THAN", math("ABSOLUTE", math("SUBTRACT", u, 0.06)), 0.025),
                  math("LESS_THAN", math("ABSOLUTE", math("SUBTRACT", v, vv)), 0.032))
        img = mixc(ic, img, (0.95, 0.88, 0.45, 1))
    # scanlines
    sl = math("MULTIPLY", math("SINE", math("MULTIPLY", v, 1500.0)), 0.06)
    img2 = n.new("ShaderNodeMix")
    img2.data_type = "RGBA"
    img2.blend_type = "MULTIPLY"
    l.new(math("ABSOLUTE", sl), img2.inputs[0])
    l.new(img, img2.inputs[6])
    img2.inputs[7].default_value = (0.0, 0.0, 0.0, 1)
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    l.new(img2.outputs[2], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength
    b.inputs["Roughness"].default_value = 0.08
    return m


# computer (its own set, so bake targets never collide with the room's)
plastic = noisy("c_plastic", 0xd6c9a8, 0xe0d4b6, scale=30, rough=0.42, bump=0.01)
plasticShade = principled("c_shade", 0xc4b696, 0.5)
plasticDeep = principled("c_deep", 0xa99c7e, 0.55)
keycap = principled("c_key", 0xe2d8bf, 0.4)
blackM = principled("c_black", 0x1c1d19, 0.3)
ventM = principled("c_vent", 0x7f7660, 0.8)
ledAmber = principled("c_amber", 0xffb54a, 0.4, emit=0xff9a2a, estr=6)
glassSurround = principled("c_glass", 0x0b0c0a, 0.1, spec=0.8)
padM = noisy("c_pad", 0x15204a, 0x1e2c5e, scale=120, rough=1.0, bump=0.1)
# architecture
wallM = plaster("r_wall", 0xeccf98, grime=0.55)
ceilM = wood("r_ceiling", 0x24130a, 0x4a2a18, 0.6, 0.7)
floorM = noisy("r_floor", 0x5e1a12, 0x8a2e22, scale=1.2, rough=0.22, bump=0.02)
skirtM = principled("r_skirt", 0x6e2318, 0.3)
# furniture
deskM = wood("f_desk", 0x3c1306, 0x86391a, 0.36, 1.6, wear=0.15)
teakM = wood("f_teak", 0x4a1e0c, 0x93502a, 0.42, 1.2, wear=0.15)
chairM = wood("f_chair", 0x3a1408, 0x8a3a18, 0.35, 3.2, wear=0.2)
brassKnob = principled("f_knob", 0x8a6a3a, 0.35, metal=1.0)
towelM = towel_mat("f_towel")
# accessories
steelM = principled("a_steel", 0xdfe3e3, 0.16, metal=1.0)
paperM = noisy("a_paper", 0xeae2cf, 0xf6f0e2, scale=40, rough=0.9, bump=0.01)
ruledM = None
inkBlue = principled("a_inkblue", 0x1f3a8a, 0.35)
penBlack = principled("a_penblack", 0x111111, 0.3)
penRed = principled("a_penred", 0xa11a1a, 0.35)
pencilY = principled("a_pencil", 0xd9a21a, 0.5)
meshBlack = principled("a_mesh", 0x141414, 0.45, metal=0.7)
calcM = principled("a_calc", 0x3a3b3d, 0.45)
calcKey = principled("a_calckey", 0x707276, 0.4)
calcLcd = principled("a_lcd", 0x8a9a78, 0.25)
bookMs = {
    "math": principled("a_book_math", 0x1a3a7a, 0.55),
    "sci": principled("a_book_sci", 0x1d4470, 0.55),
    "soc": principled("a_book_soc", 0x8e1f18, 0.55),
}
goldInk = principled("a_gold", 0xc9a24a, 0.35, metal=0.8)
labelInk = principled("a_label", 0xe8d9a8, 0.5)
# decor
calPaper = noisy("d_calpaper", 0xeee5d0, 0xf8f2e4, scale=50, rough=0.9, bump=0.005)
calRed = principled("d_calred", 0x8e1f1a, 0.7)
calInk = principled("d_calink", 0x2c2a26, 0.8)
placeholderM = principled("d_placeholder", 0x8d8d88, 0.9)
placeholderInk = principled("d_placeholder_ink", 0x3c3c3a, 0.9)
tapeM = principled("d_tape", 0xe9dcaa, 0.6)
switchM = principled("d_switch", 0xefeadc, 0.4)
switchRed = principled("d_switchred", 0xc0201a, 0.35)
bookShelfMs = [principled(f"d_book{i}", c, 0.7) for i, c in enumerate(
    [0x7a2a1e, 0x3a4a2a, 0xb08a3a, 0x2a3a5a, 0x8a5a2a, 0x5a2a3a, 0xa0782e])]
camBlack = noisy("d_camleather", 0x111111, 0x1f1f1f, scale=200, rough=0.7, bump=0.15)
camChrome = principled("d_chrome", 0xc8c8c8, 0.15, metal=1.0)
glassLens = principled("d_lens", 0x1a2030, 0.05, spec=1.0)
rubik = {k: principled(f"d_rubik_{k}", c, 0.3) for k, c in
         dict(w=0xf2f2f2, y=0xf2d21a, r=0xc81e1e, o=0xf07a14, b=0x1e5ac8, g=0x1e9a3a, k=0x111111).items()}
# plants
leafM = foliage("p_pothos", 0x2f6e1e, 0.35, variegate=0xb9b040)
clayM = noisy("p_clay", 0x8f3b20, 0xc0623a, scale=8, rough=0.85, bump=0.15)
soilM = principled("p_soil", 0x2a1d14, 1.0)
vineM = principled("p_vine", 0x4a6a2a, 0.6)
fgLeafM = foliage("p_fgleaf", 0x356a22, 0.4)
# outdoor
frondM = foliage("o_frond", 0x47802c, 0.5)
frondFarM = foliage("o_frond_far", 0x3c6c32, 0.3)
trunkM = noisy("o_trunk", 0x4f463b, 0x8a7d6a, scale=12, rough=0.9, bump=0.3)
nutM = principled("o_nut", 0x6b7a2a, 0.5)
bushM = foliage("o_bush", 0x2f6a25, 0.3)
canopyM = foliage("o_canopy", 0x2c5a24, 0.25)
bankM = noisy("o_bank", 0x4a5a2a, 0x6a7a3a, scale=0.5, rough=1.0, bump=0.1)
# live (web draws these; they still light the master render)
screenBake = screen_mat("l_screen_bake", 1.6)
screenStill = screen_mat("l_screen_still", 2.8)
ledGreen = principled("l_ledgreen", 0x6cff72, 0.3, emit=0x4cff5a, estr=12)
ledAmberLive = principled("l_ledamber", 0xffb54a, 0.3, emit=0xff9a2a, estr=8)


def water_mat():
    m, nt, n, l, b = new_mat("o_water")
    b.inputs["Base Color"].default_value = lin(0x2c4a3e)
    b.inputs["Roughness"].default_value = 0.03
    try:
        b.inputs["Specular IOR Level"].default_value = 0.7
    except Exception:
        pass
    tc = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.4, 2.2, 1.0)
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 6.0
    l.new(mp.outputs["Vector"], nz.inputs["Vector"])
    add_bump(n, l, b, nz.outputs["Fac"], 0.25)
    return m


waterM = water_mat()

# ------------------------------------------------------------ mesh helpers


def link(ob, c):
    c.objects.link(ob)
    return ob


def from_bm(name, bm, mat, c, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in (mat if isinstance(mat, (list, tuple)) else [mat]):
        me.materials.append(m)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return link(bpy.data.objects.new(name, me), c)


def box(c, mat, w, h, d, pos, r=0.0, rot=None, seg=3, name="box"):
    """w,h,d and pos in three.js space; r = rounded-edge radius"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    ob = from_bm(name, bm, mat, c)
    ob.location = T(*pos)
    if rot:
        ob.rotation_euler = Euler((rot[0], -rot[2], rot[1]), "XZY")
    bev = r if r > 0 else min(0.012, w * 0.2, h * 0.2, d * 0.2)
    md = ob.modifiers.new("bevel", "BEVEL")
    md.width = bev
    md.segments = seg if r > 0 else 1
    md.limit_method = "NONE"
    md.harden_normals = True
    if r > 0:
        for p in ob.data.polygons:
            p.use_smooth = True
    return ob


def slab(c, mat, x0, x1, y0, y1, z0, z1, **kw):
    return box(c, mat, x1 - x0, y1 - y0, z1 - z0, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), **kw)


def lathe(c, mat, prof, pos, seg=40, scale=1.0, name="lathe"):
    bm = bmesh.new()
    rings = []
    for r, y in prof:
        rings.append([bm.verts.new((r * scale * math.cos(2 * math.pi * i / seg),
                                    r * scale * math.sin(2 * math.pi * i / seg), y * scale)) for i in range(seg)])
    for k in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            try:
                bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = from_bm(name, bm, mat, c, smooth=True)
    ob.location = T(*pos)
    return ob


def cyl_z(c, mat, r, depth, pos, seg=32, name="cyl"):
    """cylinder whose axis points at the camera (three.js z)"""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=depth)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
    ob = from_bm(name, bm, mat, c, smooth=True)
    ob.location = T(*pos)
    return ob


def rod(c, mat, a, b_, r, seg=12, name="rod"):
    """cylinder between two three.js points"""
    A, B_ = T(*a), T(*b_)
    d = B_ - A
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length)
    ob = from_bm(name, bm, mat, c, smooth=True)
    ob.location = (A + B_) / 2
    ob.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    return ob


def sphere(c, mat, r, pos, scale=(1, 1, 1), name="sph"):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r)
    for v in bm.verts:
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[2], v.co.z * scale[1]))
    ob = from_bm(name, bm, mat, c, smooth=True)
    ob.location = T(*pos)
    return ob


def plane(c, mat, w, h, pos, name="plane", rz=0.0):
    """plane facing the camera (+z in three.js)"""
    bm = bmesh.new()
    hw, hh = w / 2, h / 2
    vs = [bm.verts.new(T(x, y, 0)) for x, y in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))]
    bm.faces.new(vs)
    ob = from_bm(name, bm, mat, c)
    ob.location = T(*pos)
    ob.rotation_euler = (0, rz, 0)
    return ob


def text(c, mat, body, size, pos, font="arialbd.ttf", align="CENTER", extrude=0.0015, rz=0.0, rot=None, name="txt"):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.extrude = extrude
    try:
        cu.font = bpy.data.fonts.load(os.path.join(FONT_DIR, font), check_existing=True)
    except Exception:
        pass
    cu.materials.append(mat)
    ob = link(bpy.data.objects.new(name, cu), c)
    ob.location = T(*pos)
    ob.rotation_euler = rot if rot else (math.pi / 2, rz, 0)
    return ob


#@COMPUTER@
