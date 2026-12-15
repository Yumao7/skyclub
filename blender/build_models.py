"""Low-poly 模型生成脚本。
运行: blender -b -P blender/build_models.py
输出: public/assets/*.glb   (Blender Z-up, 导出后 glTF Y-up; 码头/船头朝 Blender -Y = glTF +Z)
"""
import bpy, bmesh, math, os, random
from mathutils import Matrix, Vector

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets"))
os.makedirs(OUT, exist_ok=True)

PALETTE = {
    "grass": "#86a85a", "dirt": "#7a4a32", "rock": "#a88c78", "trunk": "#6b4630",
    "leaf1": "#7fae55", "leaf2": "#5f9444", "leaf3": "#93b862", "pine": "#3f6e45",
    "wall": "#f1e6d4", "roof": "#c9553c", "navy": "#2c2f52", "wood": "#a35a30",
    "ship": "#e8532f", "ship_dark": "#b93d22", "white": "#f4efe8", "dark": "#3a2a2a",
    "canvas_r": "#e8532f", "canvas_b": "#3f6fb5", "canvas_y": "#f2c14e", "lantern": "#ffe2a0",
}


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1.0]


def mat(name):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = lin(PALETTE[name])
    p.inputs["Roughness"].default_value = 1.0
    p.inputs["Metallic"].default_value = 0.0
    if name == "lantern":
        p.inputs["Emission Color"].default_value = lin("#ffb347")
        p.inputs["Emission Strength"].default_value = 1.0
    return m


def new_obj(name, me=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None):
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location, ob.rotation_euler, ob.scale = loc, rot, scale
    ob.parent = parent
    return ob


def add(name, build, material, smooth=False, **kw):
    bm = bmesh.new()
    build(bm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(mat(material))
    return new_obj(name, me, **kw)


def box(x, y, z):
    return lambda bm: bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((x, y, z, 1)))


def cone(r1, r2, depth, seg, matrix=Matrix()):
    return lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg,
                                            radius1=r1, radius2=r2, depth=depth, matrix=matrix)


def ico(r):
    return lambda bm: bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)


def sphere(r, u=16, v=10):
    return lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r)


def rod(name, a, b, r, material, parent=None):
    a, b = Vector(a), Vector(b)
    d = b - a
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    return add(name, cone(r, r, d.length, 5), material, loc=(a + b) / 2, rot=rot, parent=parent)


def ring_solid(rings, seg, rnd, jit=0.0, jz=0.0):
    """rings: [(z, radius)] 自上而下, radius=0 表示尖端。中间环随机扰动形成岩石感。"""
    def build(bm):
        layers = []
        last = len(rings) - 1
        for i, (z, r) in enumerate(rings):
            if r <= 1e-4:
                layers.append([bm.verts.new((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), z))])
                continue
            inner = 0 < i < last
            ring = []
            for k in range(seg):
                a = 2 * math.pi * k / seg
                j = 1 + (rnd.uniform(-jit, jit) if inner else 0)
                dz = rnd.uniform(-jz, jz) if inner else 0
                ring.append(bm.verts.new((math.cos(a) * r * j, math.sin(a) * r * j, z + dz)))
            layers.append(ring)
        bm.faces.new(layers[0])
        for a, b in zip(layers, layers[1:]):
            for k in range(seg):
                k2 = (k + 1) % seg
                if len(b) == 1:
                    bm.faces.new((a[k], b[0], a[k2]))
                else:
                    bm.faces.new((a[k], b[k], b[k2], a[k2]))
        if len(layers[-1]) > 1:
            bm.faces.new(layers[-1][::-1])
    return build


TOP = 0.35  # 草地顶面高度


def island_body(r, rnd):
    seg = 10
    add("grass", ring_solid([(TOP, r), (-TOP, r * 0.97)], seg, rnd), "grass")
    add("dirt", ring_solid([(-TOP, r * 0.97), (-1.55, r * 0.88)], seg, rnd), "dirt")
    h = r * 1.6
    z0 = -1.55
    add("rock", ring_solid([(z0, r * 0.88), (z0 - 0.22 * h, r * 0.8), (z0 - 0.45 * h, r * 0.6),
                            (z0 - 0.7 * h, r * 0.33), (z0 - h, 0)], seg, rnd, jit=0.2, jz=0.05 * h), "rock")


def tree(rnd, x, y, s):
    if rnd.random() < 0.3:
        add("trunk", cone(0.12 * s, 0.1 * s, 0.8 * s, 5), "trunk", loc=(x, y, TOP + 0.4 * s))
        add("pine", cone(0.85 * s, 0, 1.9 * s, 6), "pine", loc=(x, y, TOP + 1.6 * s))
        add("pine", cone(0.62 * s, 0, 1.5 * s, 6), "pine", loc=(x, y, TOP + 2.4 * s))
    else:
        add("trunk", cone(0.16 * s, 0.11 * s, 1.2 * s, 5), "trunk", loc=(x, y, TOP + 0.6 * s))
        add("leaf", ico((0.8 + rnd.random() * 0.4) * s), rnd.choice(["leaf1", "leaf2", "leaf3"]),
            loc=(x, y, TOP + 1.55 * s), rot=(rnd.random(), rnd.random(), rnd.random()))


def trees(rnd, r, n, occupied, dock):
    placed = 0
    for _ in range(n * 8):
        if placed >= n:
            break
        a = rnd.uniform(0, 2 * math.pi)
        d = math.sqrt(rnd.uniform(0.05, 1)) * r * 0.82
        x, y = math.cos(a) * d, math.sin(a) * d
        if dock and abs(x) < 1.8 and y < -(r - 3.5):
            continue
        if any(math.hypot(x - ox, y - oy) < orad for ox, oy, orad in occupied):
            continue
        occupied.append((x, y, 1.1))
        tree(rnd, x, y, 0.8 + rnd.random() * 0.5)
        placed += 1


def house(x, y, roof="roof", s=1.0):
    add("wall", box(2.6 * s, 2.3 * s, 1.8 * s), "wall", loc=(x, y, TOP + 0.9 * s))
    add("roof", cone(2.1 * s, 0, 1.4 * s, 4), roof, loc=(x, y, TOP + 2.5 * s), rot=(0, 0, math.pi / 4))
    add("chimney", box(0.35 * s, 0.35 * s, 0.8 * s), "wall", loc=(x + 0.7 * s, y + 0.4 * s, TOP + 2.4 * s))
    add("door", box(0.5 * s, 0.06 * s, 0.9 * s), "dark", loc=(x, y - 1.16 * s, TOP + 0.45 * s))
    for dx in (-0.85, 0.85):
        add("window", box(0.4 * s, 0.06 * s, 0.4 * s), "navy", loc=(x + dx * s, y - 1.16 * s, TOP + 1.1 * s))


def tower(x, y):
    add("tower", cone(1.5, 1.4, 4.6, 8), "wall", loc=(x, y, TOP + 2.3))
    add("band", cone(1.56, 1.56, 0.2, 8), "wood", loc=(x, y, TOP + 3.3))
    add("roof", cone(2.0, 0, 2.4, 8), "navy", loc=(x, y, TOP + 5.8))
    for z in (1.6, 3.9):
        add("window", box(0.45, 0.1, 0.65), "navy", loc=(x, y - 1.42, TOP + z))
    for i, c in enumerate(["canvas_r", "canvas_b", "canvas_y", "wood"]):
        add("book", box(1.0, 0.7, 0.28), c, loc=(x + 3.4, y - 0.6, TOP + 0.14 + i * 0.28), rot=(0, 0, i * 0.3))


def easel(x, y, a, color):
    e = new_obj("easel", loc=(x, y, TOP), rot=(0, 0, -a))
    add("frame", box(1.9, 0.12, 1.4), "wood", loc=(0, 0, 1.9), parent=e)
    add("canvas", box(1.6, 0.14, 1.1), color, loc=(0, -0.02, 1.9), parent=e)
    for a0, b0 in [((-0.6, -0.25, 0), (-0.45, 0, 1.3)), ((0.6, -0.25, 0), (0.45, 0, 1.3)), ((0, 0.55, 0), (0, 0, 1.4))]:
        rod("leg", a0, b0, 0.05, "trunk", parent=e)


def antenna(x, y):
    add("hut", box(1.8, 1.8, 1.3), "wall", loc=(-1.6, 1.2, TOP + 0.65))
    add("roof", cone(1.5, 0, 1.0, 4), "roof", loc=(-1.6, 1.2, TOP + 1.8), rot=(0, 0, math.pi / 4))
    rod("mast", (x, y, TOP), (x, y, TOP + 8.2), 0.13, "navy")
    for z, w in ((5.0, 1.2), (6.6, 0.8)):
        rod("bar", (x - w, y, TOP + z), (x + w, y, TOP + z), 0.06, "navy")
    add("beacon", ico(0.38), "ship", loc=(x, y, TOP + 8.5))


def dock(r):
    add("deck", box(1.8, 5.0, 0.18), "wood", loc=(0, -(r + 2.0), 0.3))
    for i in range(5):
        add("plank", box(1.9, 0.12, 0.06), "dark", loc=(0, -(r + 0.2 + i), 0.42))
    for x in (-0.8, 0.8):
        rod("post", (x, -(r + 4.3), -1.1), (x, -(r + 4.3), 0.3), 0.1, "wood")
    rod("lamp", (0.8, -(r + 4.3), 0.3), (0.8, -(r + 4.3), 3.3), 0.06, "navy")
    add("lantern", ico(0.24), "lantern", loc=(0.8, -(r + 4.3), 3.5))
    new_obj("moor", loc=(2.8, -(r + 3.2), 3.4))


def build_island(name, r, kind=None, seed=1, with_dock=True, n_trees=None, roof="roof"):
    rnd = random.Random(seed)
    island_body(r, rnd)
    occ = []
    if kind == "house":
        house(-1.5, 1.8, roof)
        occ.append((-1.5, 1.8, 2.8))
    elif kind == "tower":
        tower(-2, 2.5)
        occ += [(-2, 2.5, 2.6), (1.4, 1.9, 1.3)]
    elif kind == "gallery":
        R = r * 0.42
        for a, c in zip((-0.9, 0, 0.9), ("canvas_r", "canvas_b", "canvas_y")):
            x, y = math.sin(a) * R, math.cos(a) * R
            easel(x, y, a, c)
            occ.append((x, y, 1.6))
    elif kind == "antenna":
        antenna(1, 1)
        occ += [(-1.6, 1.2, 1.9), (1, 1, 1.0)]
    elif kind == "hut":
        house(0, 0.6, "navy", s=0.6)
        occ.append((0, 0.6, 1.6))
    trees(rnd, r, n_trees if n_trees is not None else round(r * 0.9), occ, with_dock)
    if with_dock:
        dock(r)
    new_obj("label", loc=(0, 0, 7.5))
    export(name)


def build_airship():
    add("balloon", sphere(1, 20, 12), "ship", smooth=True, scale=(2.1, 2.6, 2.0))
    for y in (-0.95, 0.95):
        k = math.sqrt(1 - (y / 2.6) ** 2) * 1.015
        add("band", cone(1, 1, 0.14, 20, Matrix.Rotation(math.pi / 2, 4, "X")), "white", smooth=True,
            loc=(0, y, 0), scale=(2.1 * k, 1, 2.0 * k))
    add("nose", sphere(0.28, 10, 6), "white", loc=(0, -2.58, 0))
    for loc, size in [((0, 2.25, 1.35), (0.1, 1.3, 1.3)), ((0, 2.25, -1.35), (0.1, 1.3, 1.3)),
                      ((1.4, 2.25, 0), (1.3, 1.3, 0.1)), ((-1.4, 2.25, 0), (1.3, 1.3, 0.1))]:
        add("fin", box(*size), "ship_dark", loc=loc)
    add("gondola", box(1.0, 1.8, 0.55), "wood", loc=(0, 0, -2.9))
    add("trim", box(1.1, 1.9, 0.1), "dark", loc=(0, 0, -2.6))
    for sx in (-1, 1):
        for sy in (-1, 1):
            rod("rope", (0.45 * sx, 0.8 * sy, -2.6), (0.9 * sx, 1.3 * sy, -1.5), 0.025, "dark")
    add("lamp", ico(0.12), "lantern", loc=(0, -0.95, -2.75))
    prop = new_obj("propeller", loc=(0, 1.05, -2.9))
    add("hub", cone(0.12, 0.12, 0.3, 6, Matrix.Rotation(math.pi / 2, 4, "X")), "dark", parent=prop)
    add("blade", box(0.14, 0.05, 1.5), "white", loc=(0, 0.12, 0), parent=prop)
    add("blade", box(1.5, 0.05, 0.14), "white", loc=(0, 0.12, 0), parent=prop)
    export("airship")


def export(name):
    path = os.path.join(OUT, name + ".glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=False)
    print("exported", path)
    bpy.ops.wm.read_factory_settings(use_empty=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
build_airship()
build_island("island_about", 9, "house", seed=3)
build_island("island_work", 8, "gallery", seed=7)
build_island("island_journal", 11, "tower", seed=11)
build_island("island_contact", 6, "antenna", seed=13, n_trees=3)
build_island("island_home", 10, "house", seed=21, roof="navy")
build_island("islet_a", 3.5, None, seed=31, with_dock=False, n_trees=3)
build_island("islet_b", 4.5, "hut", seed=37, with_dock=False, n_trees=3)
build_island("islet_c", 5.5, None, seed=41, with_dock=False, n_trees=6)
