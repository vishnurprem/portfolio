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
