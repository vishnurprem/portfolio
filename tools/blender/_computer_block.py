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
box(K, plasticDeep, 1.38, 1.08, 0.04, (0, 0.93, 0.11), r=0.035)
plane(K, glassSurround, 1.3, 1.0, (0, 0.93, 0.1305))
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


box(K, plastic, 1.72, 0.05, 0.56, kb((0, 0.03, 0)), r=0.02, rot=(KR, 0, 0))
pitch = 0.092
keys = [(-0.78 + c * pitch, 0.07, -0.2 + r * pitch) for r in range(5) for c in range(14)]
keys += [(0.55 + c * pitch, 0.07, -0.2 + r * pitch) for r in range(5) for c in range(3)]
for p in keys:
    box(K, keycap, 0.078, 0.032, 0.078, kb(p), r=0.01, rot=(KR, 0, 0), seg=2)
box(K, keycap, 0.078 * 5.6, 0.032, 0.078, kb((-0.2, 0.07, 0.262)), r=0.01, rot=(KR, 0, 0), seg=2)
# mouse + cable
sphere(K, plastic, 1.0, (1.12, 0.035, 1.0), scale=(0.075, 0.04, 0.115))
cv = bpy.data.curves.new("cable", "CURVE")
cv.dimensions = "3D"
cv.bevel_depth = 0.008
cv.bevel_resolution = 2
sp = cv.splines.new("NURBS")
pts = [(1.12, 0.03, 0.88), (1.15, 0.01, 0.6), (1.3, 0.01, 0.42), (1.4, 0.06, 0.34)]
sp.points.add(len(pts) - 1)
for i, p in enumerate(pts):
    v = T(*p)
    sp.points[i].co = (v.x, v.y, v.z, 1)
sp.use_endpoint_u = True
sp.order_u = 3
cob = link(bpy.data.objects.new("cable", cv), K)
cv.materials.append(plasticDeep)

