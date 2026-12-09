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


# ================================================================ COMPUTER
K = C_COMP
# monitor
box(K, plastic, 0.86, 0.06, 0.62, (0, 0.03, -0.08), r=0.025)
box(K, plasticShade, 0.42, 0.12, 0.34, (0, 0.11, -0.1), r=0.03)
box(K, plastic, 1.62, 1.42, 0.24, (0, 0.87, 0), r=0.075, seg=5)
box(K, plasticShade, 1.36, 1.2, 0.56, (0, 0.9, -0.38), r=0.12, seg=5)
box(K, plasticShade, 0.92, 0.82, 0.42, (0, 0.86, -0.8), r=0.12, seg=5)
for i in range(7):
    box(K, ventM, 0.7, 0.008, 0.025, (0, 1.502, -0.2 - i * 0.055))
box(K, plasticDeep, 1.32, 1.02, 0.04, (0, 0.93, 0.11), r=0.035)
plane(K, glassSurround, 1.25, 0.95, (0, 0.93, 0.1305))
box(K, plasticShade, 0.22, 0.05, 0.02, (-0.52, 0.3, 0.12), r=0.008, seg=2)
for i in range(4):
    box(K, plasticShade, 0.05, 0.03, 0.02, (0.18 + i * 0.07, 0.3, 0.12), r=0.006, seg=2)
cyl_z(K, plastic, 0.035, 0.025, (0.56, 0.3, 0.12))
# tower
TX, TZ = 1.42, -0.32
box(K, plastic, 0.64, 1.6, 1.3, (TX, 0.8, TZ), r=0.04)
tz = TZ + 0.652
for (w, h, d, x, y, m) in [
    (0.5, 0.13, 0.02, 0, 1.42, plasticShade), (0.44, 0.012, 0.022, 0, 1.44, plasticDeep),
    (0.08, 0.025, 0.026, 0.17, 1.39, plasticDeep), (0.5, 0.12, 0.02, 0, 1.26, plasticShade),
    (0.32, 0.075, 0.02, 0, 1.08, plasticShade), (0.2, 0.016, 0.024, -0.02, 1.09, blackM),
    (0.04, 0.022, 0.026, 0.12, 1.07, plasticDeep), (0.3, 0.035, 0.02, 0, 0.36, plasticShade),
]:
    box(K, m, w, h, d, (TX + x, y, tz))
for i in range(11):
    box(K, ventM, 0.42, 0.012, 0.012, (TX, 0.5 + i * 0.04, tz - 0.004))
cyl_z(K, plastic, 0.05, 0.03, (TX, 0.2, tz))
# speaker
SX, SZ = -1.18, 0.02
box(K, plastic, 0.3, 0.66, 0.3, (SX, 0.33, SZ), r=0.035)
for i in range(9):
    box(K, ventM, 0.2, 0.014, 0.01, (SX, 0.46 + i * 0.026, SZ + 0.151))
cyl_z(K, plasticShade, 0.03, 0.02, (SX, 0.22, SZ + 0.155))
sphere(K, ledAmber, 0.008, (SX, 0.13, SZ + 0.152))
# keyboard (tilted 0.07 rad about x, like the three.js group)
KX, KZ, KR = 0.02, 0.92, 0.07


def kb(p):
    x, y, z = p
    return (KX + x, y * math.cos(KR) - z * math.sin(KR), KZ + y * math.sin(KR) + z * math.cos(KR))


box(K, plastic, 1.78, 0.05, 0.6, kb((0, 0.03, 0)), r=0.02, rot=(KR, 0, 0))
# full-size 104-key layout: F row, main block, navigation cluster, numeric keypad
U = 0.0735
legendM = principled("c_legend", 0x3a3833, 0.6)
ROWS = [
    [("Esc", 1), (None, 1), ("F1", 1), ("F2", 1), ("F3", 1), ("F4", 1), (None, 0.5), ("F5", 1), ("F6", 1), ("F7", 1), ("F8", 1),
     (None, 0.5), ("F9", 1), ("F10", 1), ("F11", 1), ("F12", 1)],
    [("`", 1), ("1", 1), ("2", 1), ("3", 1), ("4", 1), ("5", 1), ("6", 1), ("7", 1), ("8", 1), ("9", 1), ("0", 1), ("-", 1), ("=", 1), ("Bksp", 2)],
    [("Tab", 1.5), ("Q", 1), ("W", 1), ("E", 1), ("R", 1), ("T", 1), ("Y", 1), ("U", 1), ("I", 1), ("O", 1), ("P", 1), ("[", 1), ("]", 1), ("\\", 1.5)],
    [("Caps", 1.75), ("A", 1), ("S", 1), ("D", 1), ("F", 1), ("G", 1), ("H", 1), ("J", 1), ("K", 1), ("L", 1), (";", 1), ("'", 1), ("Enter", 2.25)],
    [("Shift", 2.25), ("Z", 1), ("X", 1), ("C", 1), ("V", 1), ("B", 1), ("N", 1), ("M", 1), (",", 1), (".", 1), ("/", 1), ("Shift", 2.75)],
    [("Ctrl", 1.5), ("Alt", 1.5), ("", 7), ("Alt", 1.5), ("Ctrl", 1.5)],
]
NAV = [[("Ins", 1), ("Hm", 1), ("PgU", 1)], [("Del", 1), ("End", 1), ("PgD", 1)], None, [(None, 1), ("^", 1), (None, 1)], [("<", 1), ("v", 1), (">", 1)]]
PAD = [[("Num", 1), ("/", 1), ("*", 1), ("-", 1)], [("7", 1), ("8", 1), ("9", 1), ("+", 1)], [("4", 1), ("5", 1), ("6", 1), (None, 1)],
       [("1", 1), ("2", 1), ("3", 1), ("Ent", 1)], [("0", 2), (".", 1), (None, 1)]]


KEYCAP_MAT = keycap


def keycap(x0, row, w, label, gap=0.0):
    zc = -0.235 + row * U + (0.012 if row > 0 else 0)
    xc = x0 + w * U / 2
    box(K, KEYCAP_MAT, w * U - 0.012, 0.03, U - 0.012, kb((xc, 0.068, zc)), r=0.009, rot=(KR, 0, 0), seg=2)
    if label:
        sz = 0.022 if len(label) == 1 else 0.0135
        p = kb((xc - (w * U / 2 - 0.022 if len(label) > 1 else 0), 0.086, zc + 0.006))
        text(K, legendM, label, sz, p, font="arial.ttf", align="LEFT" if len(label) > 1 else "CENTER", extrude=0.0004, rot=(KR, 0, 0))


XL = -0.84
for r, row in enumerate(ROWS):
    x = XL
    for label, w in row:
        if label is not None:
            keycap(x, r, w, label)
        x += w * U
for r, row in enumerate(NAV):
    if row:
        x = XL + 15.25 * U
        for label, w in row:
            if label is not None:
                keycap(x, r + 1, w, label)
            x += w * U
for r, row in enumerate(PAD):
    x = XL + 18.5 * U
    for label, w in row:
        if label is not None:
            keycap(x, r + 1, w, label)
        x += w * U
# three lock lights above the keypad
for i in range(3):
    sphere(K, ledGreen if i == 1 else plasticDeep, 0.006, kb((XL + 18.9 * U + i * 0.07, 0.058, -0.25)))
# mouse: real size (about 6 x 11 cm), split buttons, cable to the back of the tower
MX, MZ = 1.42, 1.02
sphere(C_PERI, plastic, 1.0, (MX, 0.06, MZ), scale=(0.115, 0.06, 0.2), name="mouse")
box(C_PERI, plasticDeep, 0.004, 0.012, 0.13, (MX, 0.112, MZ - 0.09))
cv = bpy.data.curves.new("cable", "CURVE")
cv.dimensions = "3D"
cv.bevel_depth = 0.008
cv.bevel_resolution = 2
sp = cv.splines.new("NURBS")
pts = [(MX, 0.04, MZ - 0.19), (MX - 0.02, 0.012, 0.6), (1.2, 0.012, 0.42), (1.02, 0.012, 0.2), (0.95, 0.03, -0.5), (1.05, 0.2, -0.9)]
sp.points.add(len(pts) - 1)
for i, p in enumerate(pts):
    v = T(*p)
    sp.points[i].co = (v.x, v.y, v.z, 1)
sp.use_endpoint_u = True
sp.order_u = 3
cob = link(bpy.data.objects.new("cable", cv), C_PERI)
cv.materials.append(plasticDeep)
# keyboard cable
cv2 = bpy.data.curves.new("kbcable", "CURVE")
cv2.dimensions = "3D"
cv2.bevel_depth = 0.007
sp = cv2.splines.new("NURBS")
pts = [kb((0.3, 0.03, -0.3)), (0.35, 0.012, 0.45), (0.55, 0.012, 0.1), (0.75, 0.02, -0.5)]
sp.points.add(len(pts) - 1)
for i, p in enumerate(pts):
    v = T(*p)
    sp.points[i].co = (v.x, v.y, v.z, 1)
sp.use_endpoint_u = True
sp.order_u = 3
link(bpy.data.objects.new("kbcable", cv2), C_PERI)
cv2.materials.append(plasticDeep)


# mouse pad under the mouse (peripherals bake with the computer)
box(C_PERI, padM, 0.86, 0.014, 0.7, (1.42, 0.007, 1.0), r=0.035, seg=3)
# live parts: CRT glass + LEDs (the web draws its own; they light the master)
SCREEN = plane(C_LIVE, screenBake, 1.2, 0.9, (0, 0.93, 0.1315), name="Screen")
sphere(C_LIVE, ledGreen, 0.012, (0.66, 0.3, 0.121), name="LedMonitor")
sphere(C_LIVE, ledGreen, 0.012, (1.54, 0.22, 0.334), name="LedTower")
sphere(C_LIVE, ledAmberLive, 0.01, (1.54, 0.18, 0.334), name="LedDisk")

try:
    TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
except NameError:
    TEX = os.path.abspath("tools/blender/textures")


def img_mat(name, path, rough=0.85):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    ti = nt.nodes.new("ShaderNodeTexImage")
    ti.image = bpy.data.images.load(path, check_existing=True)
    nt.links.new(ti.outputs["Color"], bsdf.inputs["Base Color"])
    uvn = nt.nodes.new("ShaderNodeUVMap")  # the bake adds its own UV layer: pin ours
    uvn.uv_map = "UVMap"
    nt.links.new(uvn.outputs["UV"], ti.inputs["Vector"])
    return m


def img_plane(c, mat, w, h, pos, rz=0.0, curl=0.0, nx=10, ny=14, name="paper"):
    """paper sheet facing the camera; curl lifts the edges off the wall"""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    g = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            x, y = (u - 0.5) * w, (v - 0.5) * h
            z = curl * ((2 * u - 1) ** 4 * 0.6 + (1 - v) ** 3 * 1.0)
            row.append(bm.verts.new(T(x, y, z)))
        g.append(row)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[uv].uv = (a / nx, b / ny)
    ob = from_bm(name, bm, mat, c, smooth=True)
    ob.location = T(*pos)
    ob.rotation_euler = (0, rz, 0)
    return ob


# ================================================================ ARCHITECTURE
A, F, S = C_ARCH, C_FURN, C_SHELL
WZ0, WZ1 = -1.85, -1.5            # back wall (inner face at z = -1.5)
OX0, OX1, OY0, OY1 = -2.0, 1.6, 1.12, 3.5   # main window opening
RX = 6.0                           # right wall (with the side window the sun comes through)
SZ0, SZ1, SY0, SY1 = 0.6, 3.6, 0.45, 3.95  # side window opening (in the right wall)
CEIL = 4.45

slab(A, wallM, -6, OX0, -3.2, CEIL, WZ0, WZ1)
slab(A, wallM, OX1, RX, -3.2, CEIL, WZ0, WZ1)
slab(A, wallM, OX0, OX1, -3.2, OY0, WZ0, WZ1)
slab(A, wallM, OX0, OX1, OY1, CEIL, WZ0, WZ1)
# left wall (in view at the very edge on wide screens)
slab(A, wallM, -6.35, -6, -3.2, CEIL, -1.85, 6)
# ceiling: teak boards + rafters
slab(A, ceilM, -6.35, RX + 0.35, CEIL, CEIL + 0.08, -1.85, 6)
for x in (-4.5, -1.5, 1.5, 4.5):
    slab(A, ceilM, x - 0.12, x + 0.12, CEIL - 0.22, CEIL, -1.5, 6)
# red-oxide floor + skirting
slab(A, floorM, -6, RX, -3.25, -3.2, -1.5, 6)
slab(A, skirtM, -6, RX, -3.2, -2.95, -1.52, -1.46)
# right wall with the side window opening
slab(A, wallM, RX, RX + 0.35, -3.2, CEIL, -1.85, SZ0)
slab(A, wallM, RX, RX + 0.35, -3.2, CEIL, SZ1, 14)
slab(A, wallM, RX, RX + 0.35, -3.2, SY0, SZ0, SZ1)
slab(A, wallM, RX, RX + 0.35, SY1, CEIL, SZ0, SZ1)
# shell behind the camera (never seen, only blocks light)
slab(S, wallM, -6.35, -6, -3.3, CEIL, 6, 14)
slab(S, wallM, -6.35, RX + 0.35, -3.3, CEIL + 0.3, 14, 14.35)
slab(S, ceilM, -6.35, RX + 0.35, CEIL, CEIL + 0.1, 6, 14)
slab(S, floorM, -6, RX, -3.3, -3.2, 6, 14)

# matte, oiled teak for the window joinery: no varnish, so thin bars catch no
# white rim highlights from the bright opening
windowM = wood("f_window", 0x4a1c0a, 0x9a5228, 0.62, 1.2, wear=0.18)
try:
    windowM.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.0
except Exception:
    pass
# ---- main window: frame, sill, ventilation lattice, turned bars --------------
FZ0, FZ1, fw = -1.9, -1.45, 0.17
slab(F, windowM, OX0, OX0 + fw, OY0, OY1, FZ0, FZ1)
slab(F, windowM, OX1 - fw, OX1, OY0, OY1, FZ0, FZ1)
slab(F, windowM, OX0, OX1, OY1 - fw, OY1, FZ0, FZ1)
slab(F, windowM, OX0, OX1, OY0, OY0 + fw, FZ0, FZ1)
slab(F, windowM, OX0 - 0.2, OX1 + 0.2, OY0 - 0.12, OY0 + 0.02, -1.98, -1.28, r=0.02)  # thick sill
midX = (OX0 + OX1) / 2
slab(F, windowM, midX - 0.07, midX + 0.07, OY0, OY1, -1.82, -1.5)
TY = 2.9  # transom rail; above it the rectangular ventilation openings
slab(F, windowM, OX0, OX1, TY - 0.07, TY + 0.07, -1.82, -1.5)
for y in (TY + 0.07 + (OY1 - fw - TY - 0.07) / 2,):
    slab(F, windowM, OX0, OX1, y - 0.025, y + 0.025, -1.74, -1.6)
x = OX0 + fw + 0.12
while x < OX1 - fw - 0.05:
    if abs(x - midX) > 0.1:
        slab(F, windowM, x - 0.022, x + 0.022, TY + 0.07, OY1 - fw, -1.74, -1.6)
    x += 0.15
barLen = TY - 0.07 - (OY0 + fw)
prof = [(0.062, 0), (0.062, 0.05), (0.046, 0.09), (0.042, 0.45), (0.056, 0.5), (0.042, 0.55),
        (0.042, 0.95), (0.046, 0.99), (0.062, 1.03), (0.062, 1.08)]
prof = [(r, y * barLen / 1.08) for r, y in prof]
for a, b in ((OX0 + fw, midX - 0.07), (midX + 0.07, OX1 - fw)):
    for i in range(5):
        bx = a + (i + 0.5) / 5 * (b - a)
        lathe(F, windowM, prof, (bx, OY0 + fw, -1.66), seg=16)
# shutters folded open against the outside wall
for sx, sg in ((OX0, -1), (OX1, 1)):
    cx = sx + sg * 0.48
    slab(F, windowM, cx - 0.46, cx + 0.46, OY0 + 0.05, TY, -2.02, -1.96)

# ---- side window (right wall): bars + lattice: the sun comes through here ----
for z0, z1 in ((SZ0, SZ0 + fw), (SZ1 - fw, SZ1)):
    slab(F, windowM, RX - 0.05, RX + 0.38, SY0, SY1, z0, z1)
for y0, y1 in ((SY0, SY0 + fw), (SY1 - fw, SY1)):
    slab(F, windowM, RX - 0.05, RX + 0.38, y0, y1, SZ0, SZ1)
STY = 3.3
slab(F, windowM, RX, RX + 0.3, STY - 0.06, STY + 0.06, SZ0, SZ1)
z = SZ0 + fw + 0.14
while z < SZ1 - fw:
    rod(F, windowM, (RX + 0.16, SY0 + fw, z), (RX + 0.16, STY - 0.06, z), 0.05)
    slab(F, windowM, RX + 0.1, RX + 0.22, STY + 0.06, SY1 - fw, z - 0.035, z + 0.035)
    z += 0.3
for y in (STY + 0.3,):
    slab(F, windowM, RX + 0.1, RX + 0.22, y - 0.03, y + 0.03, SZ0, SZ1)

# ---- study table: dark reddish-brown, two drawers ----------------------------
DX0, DX1, DZ0, DZ1 = -4.4, 4.4, -1.45, 1.5
slab(F, deskM, DX0, DX1, -0.14, 0, DZ0, DZ1, r=0.03, seg=3)
slab(F, deskM, DX0 + 0.1, DX1 - 0.1, -0.78, -0.14, DZ1 - 0.1, DZ1 - 0.04)
for cx in (-2.2, 2.2):
    slab(F, deskM, cx - 1.6, cx + 1.6, -0.72, -0.2, DZ1 - 0.06, DZ1 - 0.0, r=0.015, seg=2)
    lathe(F, brassKnob, [(0, 0), (0.05, 0), (0.05, 0.02), (0.03, 0.05), (0.045, 0.08), (0, 0.09)],
          (cx, -0.46, DZ1), seg=24).rotation_euler = (math.pi / 2, 0, 0)
for lx, lz in ((DX0 + 0.12, DZ0 + 0.12), (DX1 - 0.12, DZ0 + 0.12), (DX0 + 0.12, DZ1 - 0.15), (DX1 - 0.12, DZ1 - 0.15)):
    slab(F, deskM, lx - 0.1, lx + 0.1, -3.2, -0.14, lz - 0.1, lz + 0.1)

# ---- chair in the foreground, towel over its back ----------------------------
CX, CZ = 0.15, 5.6
for px in (-0.82, 0.82):
    rod(F, chairM, (CX + px, -3.2, CZ), (CX + px, 0.3, CZ - 0.04), 0.06)
    rod(F, chairM, (CX + px, -3.2, CZ - 1.6), (CX + px, -1.2, CZ - 1.6), 0.055)
slab(F, chairM, CX - 0.95, CX + 0.95, -1.32, -1.2, CZ - 1.75, CZ + 0.05, r=0.03)  # seat


def curved_rail(c, mat, cx, cz, y0, y1, half, bulge, thick, seg=24):
    bm = bmesh.new()
    rings = []
    for i in range(seg + 1):
        t = -1 + 2 * i / seg
        x = cx + t * half
        zc = cz + bulge * (1 - t * t)
        rings.append([bm.verts.new(T(x, y, zc + dz)) for y, dz in ((y0, -thick), (y1, -thick), (y1, thick), (y0, thick))])
    for i in range(seg):
        for k in range(4):
            j = (k + 1) % 4
            bm.faces.new((rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    ob = from_bm("rail", bm, mat, c, smooth=True)
    md = ob.modifiers.new("bevel", "BEVEL")
    md.width = 0.02
    md.segments = 3
    md.limit_method = "ANGLE"
    return ob


curved_rail(F, chairM, CX, CZ, 0.02, 0.32, 0.92, 0.12, 0.05)
curved_rail(F, chairM, CX, CZ, -0.62, -0.52, 0.86, 0.1, 0.035)
for sx in (-0.3, 0.0, 0.3):
    rod(F, chairM, (CX + sx, -0.55, CZ + 0.1 * (1 - (sx / 0.86) ** 2)), (CX + sx, 0.05, CZ + 0.12 * (1 - (sx / 0.92) ** 2)), 0.035)


def towel(c, mat, x0, x1, cz, top):
    """cotton towel draped over the rail: back flap, round over the top, longer front flap"""
    bm = bmesh.new()
    path = []
    for i in range(10):  # back flap going up
        t = i / 9
        path.append((top - 0.75 + 0.75 * t, cz - 0.1 + 0.02 * math.sin(t * 3)))
    for i in range(1, 12):  # round over the rail
        a = math.pi * i / 11
        path.append((top + 0.08 * math.sin(a), cz - 0.1 * math.cos(a)))
    for i in range(1, 16):  # front flap falling down with a soft belly
        t = i / 15
        path.append((top - 1.15 * t, cz + 0.1 + 0.07 * math.sin(t * math.pi) + 0.03 * t))
    nx = 40
    rng = random.Random(4)
    grid = []
    for ix in range(nx + 1):
        u = ix / nx
        x = x0 + (x1 - x0) * u
        row = []
        for k, (y, z) in enumerate(path):
            hang = k / len(path)
            wob = (0.03 * math.sin(u * 11 + k * 0.35) + 0.018 * math.sin(u * 27 + 1.3)) * hang ** 1.3 + rng.uniform(-0.003, 0.003)
            row.append(bm.verts.new(T(x + wob * 0.5, y, z + wob)))
        grid.append(row)
    for ix in range(nx):
        for k in range(len(path) - 1):
            bm.faces.new((grid[ix][k], grid[ix + 1][k], grid[ix + 1][k + 1], grid[ix][k + 1]))
    ob = from_bm("towel", bm, mat, c, smooth=True)
    md = ob.modifiers.new("solid", "SOLIDIFY")
    md.thickness = 0.03
    ob.modifiers.new("sub", "SUBSURF").levels = 1
    return ob


towel(F, towelM, CX + 0.05, CX + 0.78, CZ + 0.1, 0.36)

# ---- wall shelf (left) with brackets ------------------------------------------
SHX0, SHX1, SHY = -4.75, -2.4, 2.1
slab(F, teakM, SHX0, SHX1, SHY - 0.08, SHY, -1.5, -1.1, r=0.012)
for bxp in (SHX0 + 0.35, SHX1 - 0.35):
    slab(F, teakM, bxp - 0.04, bxp + 0.04, SHY - 0.42, SHY - 0.08, -1.5, -1.42)
    rod(F, teakM, (bxp, SHY - 0.4, -1.47), (bxp, SHY - 0.1, -1.18), 0.025)

# ================================================================ ACCESSORIES
X = C_ACC
# Class 10 textbooks, stacked, spines to the camera: boards, page block, spine
by = 0.0
pageEdge = noisy("a_pageedge", 0xe6dcc4, 0xf4ecd8, scale=900, rough=0.95, bump=0.02)
for key, label, w, h, d, rz, dx in (("soc", "Social Science - X", 0.98, 0.1, 0.74, 0.03, 0.0),
                                     ("sci", "Science - X", 0.96, 0.088, 0.72, -0.04, 0.03),
                                     ("math", "Mathematics - X", 0.97, 0.094, 0.73, 0.06, -0.02)):
    bx, bz = -2.5 + dx, 0.2
    bt = 0.012
    for yy in (by + bt / 2, by + h - bt / 2):  # boards
        box(X, bookMs[key], w, bt, d, (bx, yy, bz), r=0.004, rot=(0, rz, 0), seg=2)
    box(X, pageEdge, w - 0.03, h - 2 * bt + 0.002, d - 0.03, (bx, by + h / 2, bz - 0.012), r=0.006, rot=(0, rz, 0), seg=2)
    box(X, bookMs[key], w, h, 0.03, (bx + math.sin(rz) * (d / 2 - 0.015), by + h / 2, bz + math.cos(rz) * (d / 2 - 0.015)),
        r=0.014, rot=(0, rz, 0), seg=4)  # rounded spine
    sx, sz = bx + math.sin(rz) * (d / 2 + 0.002), bz + math.cos(rz) * (d / 2 + 0.002)
    text(X, labelInk, label, 0.05, (sx, by + h / 2, sz), font="georgiab.ttf", rot=(math.pi / 2, 0, rz))
    for gx in (-0.4, 0.4):
        box(X, goldInk, 0.01, h * 0.6, 0.004, (sx + gx * math.cos(rz), by + h / 2, sz - gx * math.sin(rz)), rot=(0, rz, 0))
    by += h
# pencil holder with pens and pencils
lathe(X, meshBlack, [(0, 0), (0.12, 0), (0.12, 0.34), (0.11, 0.34), (0.11, 0.01), (0, 0.01)], (-1.55, 0, 0.0), seg=28)
prng = random.Random(12)
for i, m in enumerate([penRed, inkBlue, pencilY, penBlack, inkBlue, penRed, pencilY]):
    a = i / 7 * math.pi * 2
    bx, bz = -1.55 + math.cos(a) * 0.05, 0.0 + math.sin(a) * 0.05
    tip = (bx + math.cos(a) * 0.12 + prng.uniform(-0.04, 0.04), 0.62 + prng.uniform(-0.06, 0.06), bz + math.sin(a) * 0.1)
    rod(X, m, (bx, 0.02, bz), tip, 0.014, seg=8)
# stainless steel tumbler and saucer
TX_, TZ_ = -1.0, 0.62
lathe(X, steelM, [(0, 0), (0.16, 0), (0.2, 0.05), (0.22, 0.07), (0.205, 0.07), (0.17, 0.025), (0, 0.02)], (TX_, 0, TZ_))
lathe(X, steelM, [(0, 0), (0.1, 0), (0.105, 0.008), (0.125, 0.34), (0.13, 0.352), (0.122, 0.35), (0.098, 0.016), (0, 0.016)],
      (TX_, 0.02, TZ_))
# open notebook with a blue ballpoint pen


def page(c, mat, w, d, pos, rz, lift, flip=False):
    bm = bmesh.new()
    nu, nv = 12, 2
    vs = [[bm.verts.new(T(-w / 2 + w * i / nu, lift * ((1 - i / nu) if flip else (i / nu)) ** 2,
                          -d / 2 + d * j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    uvl = bm.loops.layers.uv.new("UVMap")
    for i in range(nu):
        for j in range(nv):
            f = bm.faces.new((vs[i][j], vs[i][j + 1], vs[i + 1][j + 1], vs[i + 1][j]))  # facing up
            for l, (a, b) in zip(f.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))):
                u = a / nu
                l[uvl].uv = ((1 - u) if flip else u, b / nv)
    ob = from_bm("page", bm, mat, c, smooth=True)
    ob.location = T(*pos)
    ob.rotation_euler = (0, 0, rz)
    return ob


ruledL = img_mat("a_noteL", os.path.join(TEX, "note-left.png"), 0.9)
ruledR = img_mat("a_noteR", os.path.join(TEX, "note-right.png"), 0.9)
NBX, NBZ, NBR = -1.85, 1.12, -0.12
pl = page(X, ruledL, 0.62, 0.8, (NBX - 0.31, 0.02, NBZ), NBR, 0.04)
pr = page(X, ruledR, 0.62, 0.8, (NBX + 0.31, 0.02, NBZ), NBR, 0.0)
pr.scale = (-1, 1, 1)
box(X, principled("a_nbcover", 0x2a3a5a, 0.7), 1.3, 0.02, 0.84, (NBX, 0.01, NBZ), rot=(0, NBR, 0))
for i in range(11):
    t = -0.36 + i * 0.072
    ring = bpy.data.curves.new("ring", "CURVE")
    ring.dimensions = "3D"
    ring.bevel_depth = 0.005
    sp = ring.splines.new("NURBS")
    pts = [(0, 0.0, -0.03), (0, 0.05, 0), (0, 0.0, 0.03)]
    sp.points.add(2)
    for k, p in enumerate(pts):
        sp.points[k].co = (p[0], p[2], p[1], 1)
    sp.use_endpoint_u = True
    ring.materials.append(steelM)
    ro = link(bpy.data.objects.new("ring", ring), X)
    ro.location = T(NBX + t * math.sin(-NBR), 0.03, NBZ + t * math.cos(NBR))
    ro.rotation_euler = (0, 0, NBR + math.pi / 2)
rod(X, inkBlue, (NBX + 0.05, 0.06, NBZ + 0.12), (NBX + 0.55, 0.06, NBZ - 0.05), 0.018, seg=10)
rod(X, penBlack, (NBX + 0.5, 0.062, NBZ - 0.035), (NBX + 0.6, 0.062, NBZ - 0.07), 0.02, seg=10)
# handheld calculator
CAX, CAZ, CAR = 2.6, 1.08, -0.25
box(X, calcM, 0.62, 0.05, 0.36, (CAX, 0.025, CAZ), r=0.02, rot=(0, CAR, 0))
box(X, calcLcd, 0.36, 0.012, 0.08, (CAX - 0.0, 0.055, CAZ - 0.11), rot=(0, CAR, 0))
for r in range(4):
    for cc in range(5):
        lx = -0.22 + cc * 0.11
        lz = -0.02 + r * 0.055
        wx = CAX + lx * math.cos(CAR) + lz * math.sin(CAR)
        wz = CAZ - lx * math.sin(CAR) + lz * math.cos(CAR)
        box(X, calcKey, 0.075, 0.018, 0.035, (wx, 0.058, wz), r=0.006, rot=(0, CAR, 0), seg=2)

# ================================================================ WALL DECOR
D = C_DECOR
# switchboard with a red switch
box(D, switchM, 0.56, 0.4, 0.04, (-2.95, 1.05, -1.48), r=0.01, seg=2)
box(D, switchRed, 0.09, 0.15, 0.04, (-2.95, 1.06, -1.455), r=0.01, seg=2)
box(D, switchM, 0.14, 0.2, 0.02, (-2.95, 1.06, -1.465))
# calendar, May 2006 (masthead lettering left out: see header note)
CLX, CLY, CLW, CLH = 2.65, 2.6, 1.05, 1.45
img_plane(D, img_mat("d_calendar", os.path.join(TEX, "calendar.png"), 0.85), CLW, CLH, (CLX, CLY, -1.494), rz=0.01, curl=0.025)
for ex in (-0.3, 0.3):
    rod(D, calInk, (CLX + ex, CLY + CLH / 2 - 0.02, -1.49), (CLX, CLY + CLH / 2 + 0.22, -1.47), 0.005, seg=6)
sphere(D, calInk, 0.02, (CLX, CLY + CLH / 2 + 0.22, -1.47))


agedPaper = noisy("d_agedpaper", 0xb8ad94, 0xd2c8b0, scale=40, rough=0.95, bump=0.01)


def taped_card(cx, cy, w, h, label, tilt):
    img_plane(D, agedPaper, w, h, (cx, cy, -1.493), rz=tilt, curl=0.02, nx=6, ny=8)
    text(D, placeholderInk, label, 0.06, (cx, cy, -1.489), font="arial.ttf", rz=tilt)
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        plane(D, tapeM, 0.16, 0.07, (cx + sx * (w / 2 - 0.02), cy + sy * (h / 2 - 0.02), -1.488), rz=tilt + sx * sy * 0.7)


taped_card(3.95, 2.62, 1.0, 1.3, "PHOTO PLACEHOLDER\nSachin Tendulkar poster\n(supply photograph)", -0.015)
taped_card(3.95, 1.25, 1.35, 0.9, "PHOTO PLACEHOLDER\nMammootty & Mohanlal\n(supply the original photo)", 0.01)
# shelf: Malayalam books (no lettering), Rubik's cube, film camera
bx = SHX0 + 0.25
for i in range(7):
    bw = 0.07 + ((i * 37) % 5) * 0.015
    bh = 0.48 + ((i * 53) % 7) * 0.035
    lean = 0.08 if i == 6 else 0.0
    box(D, bookShelfMs[i], bw, bh, 0.34, (bx + bw / 2, SHY + bh / 2, -1.32), r=0.006, rot=(0, 0, lean), seg=2)
    box(D, goldInk, bw * 0.8, 0.012, 0.004, (bx + bw / 2, SHY + bh * 0.8, -1.148))
    bx += bw + 0.008
RCX = bx + 0.25
cube = 0.2
box(D, rubik["k"], cube, cube, cube, (RCX, SHY + cube / 2, -1.3))
faces = [("r", (0, 0, 1)), ("w", (0, 1, 0)), ("b", (1, 0, 0))]
cols = {"r": "r", "w": "y", "b": "g"}
rr = random.Random(6)
for f, nrm in faces:
    for i in range(3):
        for j in range(3):
            k = rr.choice(["r", "w", "b", "o", "y", "g"])
            off = (i - 1) * cube / 3, (j - 1) * cube / 3
            if nrm == (0, 0, 1):
                p = (RCX + off[0], SHY + cube / 2 + off[1], -1.3 + cube / 2 + 0.002)
                dims = (cube / 3 - 0.008, cube / 3 - 0.008, 0.004)
            elif nrm == (0, 1, 0):
                p = (RCX + off[0], SHY + cube + 0.002, -1.3 + off[1])
                dims = (cube / 3 - 0.008, 0.004, cube / 3 - 0.008)
            else:
                p = (RCX + cube / 2 + 0.002, SHY + cube / 2 + off[1], -1.3 + off[0])
                dims = (0.004, cube / 3 - 0.008, cube / 3 - 0.008)
            box(D, rubik[k], dims[0], dims[1], dims[2], p)
CMX = RCX + 0.55
box(D, camBlack, 0.56, 0.3, 0.2, (CMX, SHY + 0.15, -1.3), r=0.025, seg=2)
box(D, camChrome, 0.56, 0.08, 0.2, (CMX, SHY + 0.34, -1.3), r=0.015, seg=2)
box(D, camChrome, 0.18, 0.1, 0.16, (CMX, SHY + 0.42, -1.3), r=0.02, seg=2)
cyl_z(D, camChrome, 0.11, 0.08, (CMX, SHY + 0.15, -1.16))
cyl_z(D, camBlack, 0.1, 0.12, (CMX, SHY + 0.15, -1.07))
cyl_z(D, glassLens, 0.075, 0.01, (CMX, SHY + 0.15, -1.005))
box(D, glassLens, 0.06, 0.04, 0.01, (CMX - 0.18, SHY + 0.36, -1.195))

# ================================================================ PLANTS
P_ = C_PLANT


def leaf_mesh(length=0.2, width=0.17, heart=True):
    bm = bmesh.new()
    pts = []
    for i in range(15):
        t = i / 14
        w = math.sin(t * math.pi) ** (0.8 if heart else 1.2) * width / 2 * (1.2 - t * 0.6)
        pts.append((t * length, w))
    left = [bm.verts.new((w, 0, y)) for y, w in pts]
    right = [bm.verts.new((-w, 0, y)) for y, w in pts[1:-1]]
    bm.faces.new(left + right[::-1])
    bmesh.ops.triangulate(bm, faces=bm.faces)
    for v in bm.verts:  # gentle cup
        v.co.y += 0.25 * v.co.x * v.co.x / max(width, 1e-3)
    return bm


def leaf_at(c, mat, pos, rot, s, length=0.2, width=0.17):
    ob = from_bm("leaf", leaf_mesh(length, width), mat, c, smooth=True)
    ob.location = T(*pos)
    ob.rotation_euler = Euler(rot, "ZXY")
    ob.scale = (s, s, s)
    return ob


lr = random.Random(91)
# money plant in a weathered terracotta pot on the right of the table (restored per
# the refinement brief, now with varied, curved, mostly plain-green leaves)
PX_, PZ_ = 3.4, -0.2
potM = noisy("p_terracotta", 0x8a3a1c, 0xb8603a, scale=14, rough=0.9, bump=0.25)
soilM = noisy("p_soil", 0x1e140c, 0x3a2a1a, scale=60, rough=1.0, bump=0.4)
lathe(P_, potM, [(0, 0), (0.33, 0), (0.36, 0.04), (0.3, 0.06), (0.3, 0.07), (0, 0.07)], (PX_, 0, PZ_), seg=40)  # saucer
lathe(P_, potM, [(0, 0.04), (0.2, 0.04), (0.27, 0.42), (0.31, 0.44), (0.31, 0.5), (0.27, 0.5), (0.25, 0.46), (0, 0.46)], (PX_, 0, PZ_), seg=40)
lathe(P_, soilM, [(0, 0.43), (0.255, 0.43), (0.255, 0.44), (0, 0.44)], (PX_, 0, PZ_), seg=32)
leafA = foliage("p_pothosA", 0x2c6a1c, 0.4, variegate=None)
leafB = foliage("p_pothosB", 0x3f7f24, 0.4, variegate=0x9aa83a)
pr_ = random.Random(31)
for k in range(9):  # stems arching out of the pot, a few trailing over the rim
    a = k / 9 * math.pi * 2 + pr_.uniform(-0.3, 0.3)
    trail = k in (2, 5, 7)
    n = 9 if trail else 6
    pts = []
    for i in range(n):
        t = i / (n - 1)
        rad = 0.05 + t * (0.55 if trail else 0.35)
        hgt = 0.45 + (0.25 * math.sin(t * math.pi) - (0.75 * t * t if trail else -0.35 * t))
        pts.append((PX_ + math.cos(a) * rad, hgt, PZ_ + math.sin(a) * rad * 0.8))
    for i in range(n - 1):
        rod(P_, vineM, pts[i], pts[i + 1], 0.008, seg=6)
    for i in range(1, n):
        s_ = (0.9 + i / n * 0.9) * pr_.uniform(0.75, 1.25)
        leaf_at(P_, leafA if pr_.random() < 0.7 else leafB, pts[i],
                (a + pr_.uniform(-0.9, 0.9), 0.9 + pr_.uniform(-0.5, 0.6), pr_.uniform(-0.6, 0.6)), s_)
# money plant trailing from the shelf, down the left of the frame
for k, (x0, ln) in enumerate(((SHX0 + 0.12, 2.2), (SHX0 + 0.42, 1.5))):
    pts = []
    for i in range(18):
        t = i / 17
        pts.append((x0 + 0.18 * math.sin(t * 5 + k), SHY + 0.1 - t * ln, -1.25 + 0.12 * t + 0.06 * math.sin(t * 7)))
    for i in range(len(pts) - 1):
        rod(P_, vineM, pts[i], pts[i + 1], 0.009, seg=6)
    for i in range(1, len(pts)):
        side = 1 if i % 2 else -1
        leaf_at(P_, leafM, pts[i], (side * 1.2 + lr.uniform(-0.3, 0.3), 1.35 + lr.uniform(-0.2, 0.2), lr.uniform(-0.4, 0.4)),
                1.4 + lr.random() * 0.6)
# foreground leaves framing the bottom corners (out of focus in the master)
for (fx, fz, n) in ():
    for i in range(n):
        a = lr.uniform(-0.8, 0.8) + (0 if fx < 0 else math.pi)
        leaf_at(P_, fgLeafM, (fx + lr.uniform(-0.3, 0.3), 0.05 + lr.uniform(0, 0.5), fz + lr.uniform(-0.3, 0.3)),
                (a + math.pi / 2, 0.35 + lr.uniform(0, 0.5), lr.uniform(-0.5, 0.5)), lr.uniform(2.6, 3.6), 0.3, 0.2)

# ================================================================ OUTDOOR
GY = -3.6
orng = random.Random(7)


def palm(c, base, height, lean_x, lean_z, seed, far=False):
    r = random.Random(seed)
    bm = bmesh.new()
    top = Vector((lean_x * height, -lean_z * height, height))
    ctrl = Vector((lean_x * height * 0.15, -lean_z * height * 0.15, height * 0.55))
    sides, segs = 8, 12
    rings = []
    for k in range(segs + 1):
        t = k / segs
        p = 2 * (1 - t) * t * ctrl + t * t * top
        rad = height * (0.026 - 0.011 * t) * (1.3 if k == 0 else 1.0)
        rings.append([bm.verts.new(p + Vector((math.cos(a) * rad, math.sin(a) * rad, 0)))
                      for a in [2 * math.pi * i / sides for i in range(sides)]])
    for k in range(segs):
        for i in range(sides):
            j = (i + 1) % sides
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    from_bm("trunk", bm, trunkM, c, smooth=True).location = base
    bm = bmesh.new()
    n = 14 + r.randint(0, 4)
    L = height * (0.3 + r.random() * 0.05)
    for f in range(n):
        a = 2 * math.pi * f / n + r.random() * 0.3
        rise = 0.25 + r.random() * 0.35 if f % 3 else 0.6
        hd = Vector((math.cos(a), math.sin(a), 0))
        side = Vector((-math.sin(a), math.cos(a), 0))
        spine = [top + hd * (L * s / 13) + Vector((0, 0, L * (rise * s / 13 - (0.55 + rise) * (s / 13) ** 2))) for s in range(14)]
        for s in range(2, 14):
            p = spine[s]
            t = s / 13
            ll = L * 0.2 * (1 - t * 0.55)
            dv = (spine[min(s + 1, 13)] - spine[s - 1]).normalized()
            for sg in (-1, 1):
                tip = p + (side * sg * 0.75 + Vector((0, 0, -0.65)) + dv * 0.35).normalized() * ll
                w = dv * L * (0.05 if not far else 0.04)
                bm.faces.new((bm.verts.new(p), bm.verts.new(p + w), bm.verts.new(tip + w * 0.3), bm.verts.new(tip)))
        for s in range(13):
            up = Vector((0, 0, L * 0.008))
            p0, p1 = spine[s], spine[s + 1]
            bm.faces.new((bm.verts.new(p0 - up), bm.verts.new(p1 - up), bm.verts.new(p1 + up), bm.verts.new(p0 + up)))
    from_bm("fronds", bm, frondFarM if far else frondM, c).location = base
    if not far:
        for i in range(5):
            sphere(c, nutM, height * 0.016, (0, 0, 0)).location = base + top + Vector(
                ((r.random() - 0.5) * height * 0.05, (r.random() - 0.5) * height * 0.05, -height * 0.02))


def banana(c, base, height, seed):
    r = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=height * 0.045, radius2=height * 0.03, depth=height * 0.55)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, height * 0.275))
    from_bm("pseudostem", bm, trunkM, c, smooth=True).location = base
    bm = bmesh.new()
    for k in range(8):
        a = k / 8 * math.pi * 2 + r.random() * 0.5
        L = height * r.uniform(0.45, 0.6)
        W = L * 0.17
        rise = r.uniform(0.2, 0.9)
        hd = Vector((math.cos(a), math.sin(a), 0))
        sd = Vector((-math.sin(a), math.cos(a), 0))
        top = Vector((0, 0, height * 0.55))
        rows = []
        for s in range(11):
            t = s / 10
            p = top + hd * L * t + Vector((0, 0, L * (rise * t - (rise + 0.6) * t * t)))
            w = W * math.sin(math.pi * min(1, t * 1.15)) if t > 0 else 0.002
            tear = 1.0 if (s % 3) else 0.9
            rows.append((bm.verts.new(p - sd * w * tear + Vector((0, 0, -w * 0.25))), bm.verts.new(p),
                         bm.verts.new(p + sd * w + Vector((0, 0, -w * 0.25)))))
        for s in range(10):
            a0, m0, b0 = rows[s]
            a1, m1, b1 = rows[s + 1]
            bm.faces.new((a0, m0, m1, a1))
            bm.faces.new((m0, b0, b1, m1))
    ob = from_bm("banana_leaves", bm, frondM, c, smooth=True)
    ob.location = base


def B(x, z, y=GY):
    return T(x, y, z)


def clump(c, mat, pos, s, seed):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)
    rr2 = random.Random(seed)
    ph = rr2.random() * 6
    for v in bm.verts:
        v.co *= 1 + 0.22 * math.sin(v.co.x * 6 + ph) * math.cos(v.co.y * 5 + ph) + 0.1 * math.sin(v.co.z * 11)
    ob = from_bm("clump", bm, mat, c, smooth=True)
    ob.scale = (s * 1.4, s * 1.1, s)
    ob.location = pos
    return ob


# near: palms and shrubs between the house and the water
NEAR, FAR = C_OUT_NEAR, C_OUT_FAR
for i, (x, z, h, lx) in enumerate(((-6.5, -22, 6.4, 0.16), (3.5, -27, 7.2, -0.14), (9, -21, 5.8, -0.18),
                                   (-1.5, -36, 8.2, 0.1), (-12, -31, 7.6, 0.14), (13, -33, 8.5, -0.1))):
    palm(NEAR, B(x, z), h, lx, 0.03, 20 + i)
for i, (x, z) in enumerate(((-55, -64), (-20, -70), (14, -66), (40, -72))):
    palm(NEAR, B(x, z), orng.uniform(11, 15), orng.uniform(-0.12, 0.12), 0.02, 40 + i)
for i, (x, z, h) in enumerate(((-9.5, -12, 7.5), (8.5, -13, 8), (-4, -15, 6), (12, -17, 7))):
    banana(NEAR, B(x, z), h, 60 + i)
for i in range(40):
    clump(NEAR, bushM, B(orng.uniform(-60, 60), orng.uniform(-36, -50), GY + 0.2), orng.uniform(0.5, 1.1), 300 + i)
slab(FAR, bankM, -400, 400, GY - 0.5, GY, -42, 6)
# far: backwater, the opposite bank, tree line, haze-blue hills
slab(FAR, waterM, -1500, 1500, GY - 0.6, GY - 0.45, -230, -40)
slab(FAR, bankM, -1500, 1500, GY - 0.5, GY + 0.6, -320, -228)
for i in range(110):
    palm(FAR, B(orng.uniform(-260, 260), orng.uniform(-235, -300)), orng.uniform(18, 32),
         orng.uniform(-0.15, 0.15), 0, 100 + i, far=True)
for i in range(170):
    palm(FAR, B(orng.uniform(-300, 300), orng.uniform(-240, -330)), orng.uniform(10, 22),
         orng.uniform(-0.2, 0.2), 0, 400 + i, far=True)
for i in range(70):
    clump(FAR, canopyM, B(orng.uniform(-300, 300), orng.uniform(-250, -330), GY), orng.uniform(3, 6), 500 + i)
# palm outside the side window: its leaves break up the sunlight in the room
SIDE = C_OUT_SIDE
palm(SIDE, B(19, 0.0), 15.5, -0.1, 0.0, 4)
slab(SIDE, bankM, RX + 0.35, 60, GY - 0.5, GY, -40, 40)
# ---- the view: Vishnu's photograph of the backwaters at golden hour ----------
# (replaces the procedural near/far landscape in renders; that geometry stays in
#  the file, hidden, for reference). A large plane outside the main window, the
#  photo in the middle and mirrored beyond its edges so no border ever shows.
try:
    _here = os.path.dirname(os.path.abspath(__file__))
except NameError:
    _here = os.path.abspath("tools/blender")
PHOTO = os.path.join(_here, "assets", "kerala-backwaters-golden-hour-mirrored.png")
PHOTO_Z, PHOTO_W = -12.0, 9.0
PHOTO_H = PHOTO_W * 941 / 1672
_s = (10.0 - PHOTO_Z) / (10.0 - WZ0)  # hero camera sits at z = 10, y = 1.8
PHOTO_C = (0.0 + ((OX0 + OX1) / 2 - 0.0) * _s, 1.8 + ((OY0 + OY1) / 2 - 1.8) * _s, PHOTO_Z)
PHOTO_K = 2.0  # card is PHOTO_K x the photo; the rest is mirrored
C_PHOTO = coll("08d_Exterior_Photo", C_OUT)
pm = bpy.data.materials.new("o_photo")
pm.use_nodes = True
_nt = pm.node_tree
_nt.nodes.remove(_nt.nodes["Principled BSDF"])
_tc = _nt.nodes.new("ShaderNodeTexCoord")
_mp = _nt.nodes.new("ShaderNodeMapping")
_mp.inputs["Scale"].default_value = (PHOTO_K, PHOTO_K, 1)
_mp.inputs["Location"].default_value = ((1 - PHOTO_K) / 2, (1 - PHOTO_K) / 2, 0)
_nt.links.new(_tc.outputs["UV"], _mp.inputs["Vector"])
_ti = _nt.nodes.new("ShaderNodeTexImage")
_ti.image = bpy.data.images.load(PHOTO, check_existing=True)
_ti.extension = "MIRROR"
_nt.links.new(_mp.outputs["Vector"], _ti.inputs["Vector"])
_em = _nt.nodes.new("ShaderNodeEmission")
_em.inputs["Strength"].default_value = 1.0
_nt.links.new(_ti.outputs["Color"], _em.inputs["Color"])
_nt.links.new(_em.outputs[0], _nt.nodes["Material Output"].inputs["Surface"])
_bm = bmesh.new()
_hw, _hh = PHOTO_W * PHOTO_K / 2, PHOTO_H * PHOTO_K / 2
_vs = [_bm.verts.new(T(x, y, 0)) for x, y in ((-_hw, -_hh), (_hw, -_hh), (_hw, _hh), (-_hw, _hh))]
_f = _bm.faces.new(_vs)
_uv = _bm.loops.layers.uv.new("UVMap")
for _l, _c in zip(_f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
    _l[_uv].uv = _c
photo_ob = from_bm("ViewPhoto", _bm, pm, C_PHOTO)
photo_ob.location = T(*PHOTO_C)
photo_ob.visible_shadow = False
# coconut palms and a banana just outside the side window, camera-invisible: only
# their leaves' shadows reach in, breaking the sunlight into soft dapples
C_SHADE = coll("08e_Exterior_ShadowCasters", C_OUT)
palm(C_SHADE, B(10.2, 3.6), 6.9, -0.12, 0.0, 11)
for ob in C_SHADE.objects:
    ob.visible_camera = False
    ob.visible_glossy = False
C_OUT_NEAR.hide_render = True
C_OUT_FAR.hide_render = True

# ================================================================ LIGHT
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
bg = wn["Background"]
sky = wn.new("ShaderNodeTexSky")
try:
    sky.sky_type = "MULTIPLE_SCATTERING"
except Exception:
    sky.sky_type = "HOSEK_WILKIE"
try:
    sky.sun_disc = False
    sky.sun_elevation = math.radians(11)
    sky.sun_rotation = math.radians(-75)
    sky.aerosol_density = 3.0
except Exception:
    pass
wl.new(sky.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 0.3

# 5:27 PM sun, low and warm, in through the side window, across the room to the left wall
sun = bpy.data.lights.new("Sun_527PM", "SUN")
sun.energy = 16.0
sun.color = (1.0, 0.72, 0.46)
sun.angle = math.radians(1.1)
sun_ob = link(bpy.data.objects.new("Sun_527PM", sun), C_LIGHT)
SUN_TRAVEL = T(-1.0, -0.15, -0.4).normalized()
sun_ob.rotation_euler = SUN_TRAVEL.to_track_quat("-Z", "Y").to_euler()


def portal(name, size, size_y, pos, facing):
    lt = bpy.data.lights.new(name, "AREA")
    lt.shape = "RECTANGLE"
    lt.size = size
    lt.size_y = size_y
    for obj in (lt, getattr(lt, "cycles", None)):
        try:
            obj.is_portal = True
        except Exception:
            pass
    ob = link(bpy.data.objects.new(name, lt), C_LIGHT)
    ob.location = T(*pos)
    ob.rotation_euler = T(*facing).to_track_quat("-Z", "Y").to_euler()


portal("Portal_Main", OX1 - OX0, OY1 - OY0, (midX, (OY0 + OY1) / 2, -1.7), (0, 0, 1))
portal("Portal_Side", SZ1 - SZ0, SY1 - SY0, (RX + 0.15, (SY0 + SY1) / 2, (SZ0 + SZ1) / 2), (-1, 0, 0))
# cool sky bounce from behind the camera, kept low so shadows stay deep
fill = bpy.data.lights.new("Fill_Sky", "AREA")
fill.size = 8
fill.size_y = 4
fill.energy = 150
fill.color = (0.82, 0.86, 1.0)
fo = link(bpy.data.objects.new("Fill_Sky", fill), C_LIGHT)
fo.location = T(0, 3.6, 12)
fo.rotation_euler = (T(0, 0.8, 0) - T(0, 3.6, 12)).to_track_quat("-Z", "Y").to_euler()

bounce = bpy.data.lights.new("Bounce_Warm", "AREA")
bounce.size = 6
bounce.size_y = 2.5
bounce.energy = 120
bounce.color = (1.0, 0.78, 0.58)
bo = link(bpy.data.objects.new("Bounce_Warm", bounce), C_LIGHT)
bo.location = T(0.5, -1.5, 3.5)
bo.rotation_euler = (T(0, 1.2, -1.2) - T(0.5, -1.5, 3.5)).to_track_quat("-Z", "Y").to_euler()

# ================================================================ CAMERA
# hero camera: eye level near the table, 38 mm, monitor near the horizontal centre
CAM_POS = (0.0, 1.8, 10.0)
CAM_TGT = (0.0, 0.59, -1.5)
cam_d = bpy.data.cameras.new("Cam_Hero")
cam_d.sensor_fit = "HORIZONTAL"
cam_d.sensor_width = 36
cam_d.lens = 35
cam = link(bpy.data.objects.new("Cam_Hero", cam_d), C_CAMS)
cam.location = T(*CAM_POS)
cam.rotation_euler = (T(*CAM_TGT) - T(*CAM_POS)).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam
scene.render.resolution_x = 1600
scene.render.resolution_y = 900


def hide(colls, on=True):
    for c in colls:
        c.hide_render = on


def add_room_haze(density=0.012):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * 12, v.co.y * 15.5, v.co.z * 7.6))
    m = bpy.data.materials.new("atmo_haze")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = density
    vol.inputs["Anisotropy"].default_value = 0.55
    vol.inputs["Color"].default_value = (1, 0.95, 0.88, 1)
    nt.links.new(vol.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    ob = from_bm("RoomHaze", bm, m, C_ATMO)
    ob.location = T(0, 0.6, 6.25)
    # dust motes in the beam
    dr = random.Random(9)
    dm = principled("atmo_dust", 0xffffff, 0.5, emit=0xffe2b0, estr=3)
    for i in range(120):
        sphere(C_ATMO, dm, 0.006, (dr.uniform(-4, 4), dr.uniform(0, 3.6), dr.uniform(-1.2, 4)))
    return ob


# ================================================================ MODES
if MODE == "debug":
    cam.location = T(-2.0, 2.0, 2.0)
    cam.rotation_euler = (T(6, 1.8, 2.0) - T(-2.0, 2.0, 2.0)).to_track_quat("-Z", "Y").to_euler()
    MODE = "preview"
if MODE in ("preview", "still"):
    if MODE == "still":
        SCREEN.data.materials[0] = screenStill
        add_room_haze()
        cam_d.dof.use_dof = True
        cam_d.dof.focus_distance = (T(*CAM_POS) - T(0, 0.93, 0.13)).length
        cam_d.dof.aperture_fstop = 1.4  # the set is ~4x real size, so f/5.6 behaves like f/1.4 here
        scene.render.resolution_x = int(argv[3]) if len(argv) > 3 else 1920
        scene.render.resolution_y = scene.render.resolution_x * 9 // 16
    else:
        scene.render.resolution_x = int(argv[3]) if len(argv) > 3 else 1280
        scene.render.resolution_y = scene.render.resolution_x * 9 // 16
    scene.render.filepath = os.path.join(OUT, MODE + ".png")
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
    print("WROTE", scene.render.filepath)
    if MODE == "still":
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "kerala_room.blend"), compress=True)
    sys.exit(0)

# ================================================================ FULL
import json

# master file first, before anything is joined
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "kerala_room.blend"), compress=True)
meta = {"camera": {"position": CAM_POS, "target": CAM_TGT, "lens": 35, "sensor": 36}, "cards": []}

# 1) the window view: Vishnu's photograph, saved as a web image (no grading)
_vt = scene.view_settings.view_transform
_look = scene.view_settings.look
_exp = scene.view_settings.exposure
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.view_settings.exposure = 0.0
st = scene.render.image_settings
st.file_format = "WEBP"
st.quality = 90
st.color_mode = "RGB"
bpy.data.images.load(PHOTO, check_existing=True).save_render(os.path.join(OUT, "view-photo.webp"), scene=scene)
scene.view_settings.view_transform = _vt
scene.view_settings.look = _look
scene.view_settings.exposure = _exp
meta["cards"].append({"name": "photo", "file": "view-photo.webp", "center": list(PHOTO_C),
                      "size": [PHOTO_W, PHOTO_H], "alpha": False, "mirror": PHOTO_K})
print("WROTE view-photo.webp")

# 2) bake: one texture per group
scene.cycles.samples = SAMPLES
bk = scene.render.bake
bk.margin = 32
bk.use_clear = True
try:
    bk.view_from = "ACTIVE_CAMERA"
except Exception:
    pass
for attr in ("use_pass_direct", "use_pass_indirect", "use_pass_diffuse", "use_pass_glossy",
             "use_pass_transmission", "use_pass_emit"):
    setattr(bk, attr, True)


def join_group(colls, name):
    bpy.ops.object.select_all(action="DESELECT")
    obs = [o for c in colls for o in c.all_objects if o.type in ("MESH", "CURVE", "FONT")]
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.convert(target="MESH")
    obs = [o for o in bpy.context.selected_objects]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    me = ob.data
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0001)
    bpy.ops.object.mode_set(mode="OBJECT")
    # keep "UVMap" (image-textured paper: calendar, notebook) for the bake, drop the rest
    for l in [l for l in me.uv_layers if l.name != "UVMap"]:
        me.uv_layers.remove(l)
    uvl = me.uv_layers.new(name="bake")
    me.uv_layers.active = uvl
    for d in uvl.data:
        d.uv = (0.0, 0.0)
    # only faces some camera on the web path can see get texture space;
    # the rest still block light in the bake and are removed before export
    cams = [T(*c) for c in VIEW_POINTS]
    thin = {i for i, s in enumerate(ob.material_slots) if s.material and s.material.name in THIN}
    for poly in me.polygons:
        c, nrm = poly.center, poly.normal
        if poly.material_index in thin:  # zero-thickness: either side may face the camera
            poly.select = any(abs(nrm.dot(cp - c)) > 1e-4 for cp in cams)
        else:
            poly.select = any(nrm.dot(cp - c) > 1e-4 for cp in cams)
    ob["visible"] = [bool(p.select) for p in me.polygons]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_mode(type="FACE")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.008, area_weight=0.0, scale_to_bounds=False)
    try:
        bpy.ops.uv.pack_islands(margin=0.008, rotate=True)
    except Exception:
        pass
    bpy.ops.object.mode_set(mode="OBJECT")
    return ob


def cull(ob):
    vis = list(ob["visible"])
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not vis[f.index]], context="FACES")
    bm.to_mesh(ob.data)
    bm.free()


def bake(ob, res, fname):
    img = bpy.data.images.new(fname, res, res, float_buffer=True)
    for slot in ob.material_slots:
        nt = slot.material.node_tree
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        nt.nodes.active = node
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type="COMBINED")
    st = scene.render.image_settings
    st.file_format = "WEBP"
    st.quality = 88
    st.color_mode = "RGB"
    img.save_render(os.path.join(OUT, fname + ".webp"), scene=scene)
    img.scale(res // 2, res // 2)
    img.save_render(os.path.join(OUT, fname + "-sm.webp"), scene=scene)
    print("WROTE", fname)


THIN = {"p_pothos", "p_fgleaf", "a_ruled", "d_tape", "d_placeholder", "d_calpaper", "d_calred"}
VIEW_POINTS = [CAM_POS, (0, 1.6, 5.5), (0, 1.1, 3.0), (0, 0.95, 1.7), (-1.6, 1.8, 6.5), (1.6, 1.8, 6.5),
               (0.3, 1.3, 4.2), (-0.4, 2.6, 7.5), (0.6, 1.5, 8.0), (0, 2.2, 10.5)]
groups = [((C_ARCH,), "Room"), ((C_FURN,), "Furniture"), ((C_ACC, C_DECOR, C_PLANT), "Props"), ((C_COMP, C_PERI), "Computer")]
baked = [join_group(cs, name) for cs, name in groups]
for ob in baked:
    bake(ob, RES, ob.name.lower())
    if "UVMap" in ob.data.uv_layers:  # the web reads the first UV set: leave only the bake one
        ob.data.uv_layers.remove(ob.data.uv_layers["UVMap"])
    meta.setdefault("textures", {})[ob.name] = ob.name.lower()

# 3) export geometry + UVs (lighting lives in the textures)
plain = bpy.data.materials.new("baked")
for ob in baked:
    cull(ob)
for ob in baked:
    ob.data.materials.clear()
    ob.data.materials.append(plain)
bpy.ops.object.select_all(action="DESELECT")
for ob in baked:
    ob.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=os.path.join(OUT, "room.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_materials="PLACEHOLDER",
    export_normals=False,
    export_texcoords=True,
    export_yup=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
)
with open(os.path.join(OUT, "scene.json"), "w") as fh:
    json.dump(meta, fh, indent=2)
print("WROTE room.glb + scene.json")


