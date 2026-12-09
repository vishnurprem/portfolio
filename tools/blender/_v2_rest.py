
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
          (cx, -0.46, DZ1), seg=24).rotation_euler = (-math.pi / 2, 0, 0)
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
    text(X, labelInk, label, 0.05, (sx, by + h / 2, sz), font="georgiab.ttf", rz=rz)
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
    vs = [[bm.verts.new(T(-w / 2 + w * i / nu, lift * math.sin(math.pi * (0.5 + 0.5 * i / nu)) * 0 + lift * (1 - (i / nu)) ** 2,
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

#@FULL@
