"""
Renders one exercise animation as a looping clip's frames, in the app's style.

Run by build.mjs — not usually by hand:

    blender -b --factory-startup -P render.py -- --fbx in.fbx --out frames_dir --color "#8B7FD9"
    blender -b --factory-startup -P render.py -- --demo --out frames_dir --color "#8B7FD9"

Look: dark charcoal studio, faceless dark figure with a glowing rim in the
coach's color (a fresnel "rim" in the material, plus colored back lights),
a soft key light and contact shadows on a dark floor. 3/4 camera that frames
the whole motion so nothing leaves the shot.
"""

import argparse
import math
import os
import sys

import bpy
from mathutils import Vector


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--fbx", default=None)
    p.add_argument("--demo", action="store_true", help="render a built-in stand-in figure (pipeline test)")
    p.add_argument("--out", required=True)
    p.add_argument("--color", default="#9A8FE0")
    p.add_argument("--size", type=int, default=480)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--max-frames", type=int, default=150)
    p.add_argument("--view", default="three-quarter", choices=["three-quarter", "side", "front"])
    return p.parse_args(argv)


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_color(h, alpha=1.0):
    h = h.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), alpha)


def set_engine(scene):
    for engine in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            scene.render.engine = engine
            return engine
        except TypeError:
            continue
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 32
    return "CYCLES"


def silhouette_material(color):
    """Dark body whose edges glow in the coach's color (fresnel rim)."""
    mat = bpy.data.materials.new("Silhouette")
    mat.use_nodes = True
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_color("#1B1B22")
    bsdf.inputs["Roughness"].default_value = 0.55
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.25

    weight = nodes.new("ShaderNodeLayerWeight")
    weight.inputs["Blend"].default_value = 0.35
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.55
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.95
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    links.new(weight.outputs["Facing"], ramp.inputs["Fac"])

    emission_color = "Emission Color" if "Emission Color" in bsdf.inputs else "Emission"
    bsdf.inputs[emission_color].default_value = hex_color(color)
    strength = nodes.new("ShaderNodeMath")
    strength.operation = "MULTIPLY"
    strength.inputs[1].default_value = 2.4
    links.new(ramp.outputs["Color"], strength.inputs[0])
    links.new(strength.outputs["Value"], bsdf.inputs["Emission Strength"])
    return mat


def plain_material(name, hexcol, roughness=0.8):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_color(hexcol)
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def import_fbx(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path, automatic_bone_orientation=True)
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == "MESH"]
    arms = [o for o in new if o.type == "ARMATURE"]
    start, end = 1, 60
    for arm in arms:
        ad = arm.animation_data
        if ad and ad.action:
            fr = ad.action.frame_range
            start, end = int(fr[0]), int(fr[1])
            break
    return meshes, (start, end)


def build_demo(scene):
    """A capsule stand-in doing squats — only for testing the pipeline."""
    meshes = []
    root = bpy.data.objects.new("DemoRoot", None)
    scene.collection.objects.link(root)

    def capsule(name, radius, depth, loc, parent):
        bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=loc, vertices=24)
        o = bpy.context.active_object
        o.name = name
        o.parent = parent
        bpy.ops.object.shade_smooth()
        meshes.append(o)
        return o

    # Hips pivot moves down/up; torso leans; thighs/shins are separate parts.
    hips = bpy.data.objects.new("Hips", None)
    scene.collection.objects.link(hips)
    hips.parent = root
    hips.location = (0, 0, 0.95)
    capsule("Torso", 0.17, 0.6, (0, 0, 0.32), hips)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(0, 0, 0.78))
    head = bpy.context.active_object
    head.parent = hips
    bpy.ops.object.shade_smooth()
    meshes.append(head)
    for side in (-1, 1):
        capsule(f"Leg{side}", 0.08, 0.9, (side * 0.12, 0, -0.45), hips)
        capsule(f"Arm{side}", 0.06, 0.6, (side * 0.27, 0, 0.3), hips)
    for frame, z, tilt in ((1, 0.95, 0), (20, 0.62, 25), (40, 0.95, 0)):
        hips.location.z = z
        hips.rotation_euler = (math.radians(tilt), 0, 0)
        hips.keyframe_insert("location", frame=frame)
        hips.keyframe_insert("rotation_euler", frame=frame)
    return meshes, (1, 39)


def world_bounds(scene, meshes, start, end):
    """Bounding box of the deformed meshes across the whole animation."""
    lo = Vector((1e9, 1e9, 1e9))
    hi = Vector((-1e9, -1e9, -1e9))
    step = max(1, (end - start) // 12)
    deps = bpy.context.evaluated_depsgraph_get()
    for f in list(range(start, end + 1, step)) + [end]:
        scene.frame_set(f)
        deps.update()
        for o in meshes:
            ev = o.evaluated_get(deps)
            for corner in ev.bound_box:
                w = ev.matrix_world @ Vector(corner)
                lo = Vector(map(min, lo, w))
                hi = Vector(map(max, hi, w))
    return lo, hi


def main():
    args = parse_args()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    engine = set_engine(scene)

    if args.demo:
        meshes, (start, end) = build_demo(scene)
    else:
        meshes, (start, end) = import_fbx(args.fbx)
    if not meshes:
        raise SystemExit("No mesh found in the file — download it 'With Skin'.")

    end = min(end, start + args.max_frames - 1)
    scene.frame_start, scene.frame_end = start, end
    scene.render.fps = args.fps

    mat = silhouette_material(args.color)
    for o in meshes:
        o.data.materials.clear()
        o.data.materials.append(mat)

    lo, hi = world_bounds(scene, meshes, start, end)
    center = (lo + hi) / 2
    size = hi - lo
    floor_z = lo.z

    # Floor that catches the shadow.
    bpy.ops.mesh.primitive_plane_add(size=max(size.x, size.y, size.z) * 12, location=(center.x, center.y, floor_z))
    bpy.context.active_object.data.materials.append(plain_material("Floor", "#0E0E12", 1.0))

    # World: charcoal, not pitch black.
    world = bpy.data.worlds.new("Studio")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = hex_color("#121216")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
    scene.world = world

    height = max(size.z, 0.5)

    def light(name, kind, loc, energy, color="#FFFFFF", size_=1.0):
        data = bpy.data.lights.new(name, kind)
        data.energy = energy
        data.color = hex_color(color)[:3]
        if kind == "AREA":
            data.size = size_
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = loc
        target = bpy.data.objects.new(name + "Target", None)
        scene.collection.objects.link(target)
        target.location = center
        c = obj.constraints.new("TRACK_TO")
        c.target = target
        c.track_axis = "TRACK_NEGATIVE_Z"
        c.up_axis = "UP_Y"
        return obj

    d = max(size.x, size.y, height) * 2.2 + 2
    light("Key", "AREA", center + Vector((-d * 0.6, -d * 0.8, d * 0.9)), 260 * d, "#DDDCEA", d * 0.6)
    light("RimL", "AREA", center + Vector((-d * 0.9, d * 0.7, d * 0.9)), 300 * d, args.color, d * 0.3)
    light("RimR", "AREA", center + Vector((d * 0.9, d * 0.7, d * 0.9)), 300 * d, args.color, d * 0.3)

    # Camera: orthographic 3/4 view framing the whole motion.
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.type = "ORTHO"
    cam = bpy.data.objects.new("Camera", cam_data)
    scene.collection.objects.link(cam)
    yaw = {"three-quarter": 35, "side": 90, "front": 0}[args.view]
    dist = d * 3
    cam.location = center + Vector(
        (-dist * math.sin(math.radians(yaw)), -dist * math.cos(math.radians(yaw)), dist * math.tan(math.radians(8)))
    )
    aim = bpy.data.objects.new("CameraTarget", None)
    scene.collection.objects.link(aim)
    aim.location = center
    tc = cam.constraints.new("TRACK_TO")
    tc.target = aim
    tc.track_axis = "TRACK_NEGATIVE_Z"
    tc.up_axis = "UP_Y"
    cam_data.ortho_scale = max(size.x, size.y, height) * 1.3
    cam_data.clip_end = dist * 4
    scene.camera = cam

    r = scene.render
    r.resolution_x = r.resolution_y = args.size
    r.resolution_percentage = 100
    r.film_transparent = False
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.filepath = os.path.join(os.path.abspath(args.out), "frame_")
    try:
        scene.view_settings.view_transform = "Standard"
    except TypeError:
        pass
    if engine.startswith("BLENDER_EEVEE"):
        ee = scene.eevee
        for attr, val in (("taa_render_samples", 32), ("use_shadows", True), ("use_soft_shadows", True)):
            if hasattr(ee, attr):
                setattr(ee, attr, val)

    os.makedirs(args.out, exist_ok=True)
    bpy.ops.render.render(animation=True)
    print(f"RENDERED frames {start}-{end} engine={engine}")


main()
