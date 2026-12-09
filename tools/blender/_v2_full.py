# ================================================================ FULL
import json

# master file first, before anything is joined
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "kerala_room.blend"), compress=True)
meta = {"camera": {"position": CAM_POS, "target": CAM_TGT, "lens": 38, "sensor": 36}, "cards": []}

# 1) outdoor backdrop as layered cards (near foliage with alpha, far backwater + sky)
P = Vector(CAM_POS)
WIN_C = Vector((midX, (OY0 + OY1) / 2, WZ0))
WIN_W, WIN_H = OX1 - OX0, OY1 - OY0
interior = (C_ARCH, C_FURN, C_COMP, C_PERI, C_ACC, C_DECOR, C_PLANT, C_SHELL, C_LIVE, C_ATMO)
card_cam_d = bpy.data.cameras.new("Cam_Card")
card_cam_d.sensor_fit = "HORIZONTAL"
card_cam = link(bpy.data.objects.new("Cam_Card", card_cam_d), C_CAMS)
card_cam.location = T(*P)
card_cam.rotation_euler = T(0, 0, -1).to_track_quat("-Z", "Y").to_euler()
card_cam_d.clip_end = 5000
hide(interior, True)
hide((C_OUT_SIDE,), True)
scene.camera = card_cam
haze = wn.new("ShaderNodeVolumePrincipled")
haze.inputs["Density"].default_value = 0.00012
haze.inputs["Color"].default_value = (0.86, 0.9, 0.95, 1)
haze.inputs["Anisotropy"].default_value = 0.5
for name, zc, show, alpha, margin in (("near", -20.0, C_OUT_NEAR, True, 2.5), ("far", -150.0, C_OUT_FAR, False, 2.6)):
    s = (P.z - zc) / (P.z - WIN_C.z)
    cx = P.x + (WIN_C.x - P.x) * s
    cy = P.y + (WIN_C.y - P.y) * s
    W, H = WIN_W * s * margin, WIN_H * s * margin
    D_ = P.z - zc
    card_cam_d.angle_x = 2 * math.atan(W / 2 / D_)
    card_cam_d.shift_x = (cx - P.x) / W
    card_cam_d.shift_y = (cy - P.y) / W
    hide((C_OUT_NEAR, C_OUT_FAR), True)
    hide((show,), False)
    scene.render.film_transparent = alpha
    scene.render.resolution_x = 2048
    scene.render.resolution_y = int(2048 * H / W)
    scene.cycles.samples = max(64, SAMPLES // 2)
    st = scene.render.image_settings
    st.file_format = "WEBP"
    st.quality = 86
    st.color_mode = "RGBA" if alpha else "RGB"
    scene.render.filepath = os.path.join(OUT, f"view-{name}.webp")
    bpy.ops.render.render(write_still=True)
    print("WROTE", scene.render.filepath)
    meta["cards"].append({"name": name, "file": f"view-{name}.webp", "center": [cx, cy, zc], "size": [W, H], "alpha": alpha})
for lk in list(wn["World Output"].inputs["Volume"].links):
    wl.remove(lk)
scene.render.film_transparent = False
hide(interior, False)
hide((C_OUT_NEAR, C_OUT_FAR, C_OUT_SIDE), False)
scene.camera = cam
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080

# 2) bake: one texture per group
scene.cycles.samples = SAMPLES
bk = scene.render.bake
bk.margin = 16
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
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    uvl = me.uv_layers.new(name="bake")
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
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.002, area_weight=0.0, scale_to_bounds=False)
    try:
        bpy.ops.uv.pack_islands(margin=0.002, rotate=True)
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
               (0.3, 1.3, 4.2), (-0.4, 2.6, 7.5)]
groups = [((C_ARCH,), "Room"), ((C_FURN,), "Furniture"), ((C_ACC, C_DECOR, C_PLANT), "Props"), ((C_COMP, C_PERI), "Computer")]
baked = [join_group(cs, name) for cs, name in groups]
for ob in baked:
    bake(ob, RES, ob.name.lower())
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
