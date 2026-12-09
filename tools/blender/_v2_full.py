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
