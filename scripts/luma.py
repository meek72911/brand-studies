"""Rebuild the four Luma Kiln masters with Blender 4.3.
From project root run blender -b -t 3 -P scripts/luma.py then python scripts/glazes.py.
"""
from pathlib import Path
import bpy
target=Path(__file__).resolve().parent.parent/'build-art'
target.mkdir(exist_ok=True)

from math import pi, sin,cos
from mathutils import Vector
B=bpy.context
scene=B.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene.render.engine='CYCLES'
scene.cycles.samples=10
scene.cycles.use_denoising=False
scene.render.resolution_x=1080
scene.render.resolution_y=1240
scene.render.resolution_percentage=91
scene.view_settings.view_transform="AgX"
scene.view_settings.look="AgX - Medium High Contrast"
world=scene.world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.91,.94,1,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.69
def clay(name,color,gloss,pattern=False):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 add=m.node_tree.nodes.new
 link=m.node_tree.links.new
 p=m.node_tree.nodes.get("Principled BSDF")
 p.inputs['Roughness'].default_value=gloss
 coord=add("ShaderNodeTexCoord").outputs['Object']
 def noise(n):
  noise=add("ShaderNodeTexNoise")
  noise.inputs['Scale'].default_value=n
  noise.inputs['Detail'].default_value=3.
  link(coord,noise.inputs[0])
  return noise.outputs[0]
 grain=noise(83)
 bump=add("ShaderNodeBump")
 bump.inputs['Strength'].default_value=.22 if pattern else .32
 bump.inputs['Distance'].default_value=.009
 link(grain,bump.inputs["Height"])
 link(bump.outputs[0],p.inputs['Normal'])
 r=add("ShaderNodeValToRGB")
 link(noise(2.6),r.inputs[0])
 r.color_ramp.elements[0].position=.30
 r.color_ramp.elements[0].color=(*[v*.61 for v in color],1)
 r.color_ramp.elements[1].position=.76
 r.color_ramp.elements[1].color=(*color,1)
 if pattern:
  specks=add("ShaderNodeTexVoronoi")
  specks.inputs['Scale'].default_value=22.
  link(coord,specks.inputs[0])
  t=add("ShaderNodeValToRGB")
  link(specks.outputs[0],t.inputs[0])
  t.color_ramp.elements[0].position=.04
  t.color_ramp.elements[0].color=(.06,.032,.02,1)
  t.color_ramp.elements[1].position=.108
  mix=add("ShaderNodeMixRGB")
  mix.blend_type="MULTIPLY"
  mix.inputs[0].default_value=1
  link(t.outputs[0],mix.inputs[1])
  link(r.outputs[0],mix.inputs[2])
  link(mix.outputs[0],p.inputs['Base Color'])
 else: link(r.outputs[0],p.inputs['Base Color'])
 return m
stone=clay("limestone",(.94,.76,.55),.92)
wall=clay("plaster",(.80,.58,.424),.95)
raw=clay("clay",(.48,.225,.108),.89,True)
def block(loc,scale,mat):
 bpy.ops.mesh.primitive_cube_add(location=loc)
 o=B.object
 o.scale=scale
 o.data.materials.append(mat)
 return o
block((0,0,-.58),(9,4,.58),stone)
block((0,3.2,3),(10,.2,13),wall)
def orient(o,point):
 o.rotation_euler=(Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()
cam=scene.camera=bpy.data.objects.new("Lens",bpy.data.cameras.new("85mm"))
scene.collection.objects.link(cam)
cam.data.lens=78
cam.location=(3,-8.2,3.26)
orient(cam,(0,0,1.45))
for loc,size,energy,target in [((-6,-4,6),1.15,1450,(0,0,1)),((2,2.7,4),2.5,115,(0,0,1))]:
 bpy.ops.object.light_add(type="AREA",location=loc)
 o=B.object
 o.data.energy=energy
 o.data.size=size
 o.data.color=(1,.87,.73)
 orient(o,target)
for z in [-.5,.86,5.3,6.63]:
 block((-4.4,-1.8,z),(.13,10,.19),wall)
block((-3.6,-1.1,3),(.13,.28,6),wall)
block((-3.6,-4.1,3),(.13,.33,6),wall)
def vessel(profile,flute,glaze):
 v=[]; f=[]; n=160
 for j,(radius,z) in enumerate(profile):
  for i in range(n):
   a=i*2*pi/n
   r=radius+(flute if z>.24 and z<1.98 else 0)*cos(a*24)+.003*cos(a*3)
   v.append((r*cos(a),r*sin(a),z+.004*sin(a*3+z)))
   if j:
    k=i+j*n; l=(i+1)%n+j*n
    f.append((k-n,l-n,l,k))
 mesh=bpy.data.meshes.new('thrown')
 mesh.from_pydata(v,[],f)
 o=bpy.data.objects.new('Form',mesh)
 scene.collection.objects.link(o)
 o.data.materials.append(glaze)
 o.data.materials.append(raw)
 for p in mesh.polygons:
  p.use_smooth=True
  if p.center.z<.20:p.material_index=1
 s=o.modifiers.new('soft','SUBSURF')
 s.levels=2;s.render_levels=2
 return o
def loop(x,z,radius,width,depth,mat):
 bpy.ops.mesh.primitive_torus_add(major_radius=radius,minor_radius=width,major_segments=96,minor_segments=32,location=(x,0,z),rotation=(pi/2,0,0))
 o=B.object
 o.scale[0]=depth
 for p in o.data.polygons:p.use_smooth=True
 o.data.materials.append(mat)
 return o
for kind in ['arc','cup']:
 for label,col in [('jade',(.144,.319,.24)),('milk',(.92,.815,.637)),('rust',(.64,.157,.059))]:
  if kind=="cup" and label!="jade":continue
  key=kind+'-'+label
  m=clay(key,col,.23,True)
  if kind=='arc':
   obj=vessel([(.01,0),(.60,0),(.63,.02),(.63,.17),(.66,.19),(.69,.20),(.71,.25),(.91,.71),(1.055,1.14),(1.045,1.47),(.94,1.73),(.81,1.87),(.62,1.96),(.49,2.03),(.45,2.10),(.44,2.55),(.46,2.63),(.49,2.67),(.49,2.74),(.44,2.77),(.386,2.76),(.37,2.72),(.365,2.05),(.55,1.84),(.92,1.51),(.91,1.03),(.57,.17),(.01,.17)],.025,m)
   handle=loop(.81,2.03,.51,.103,.90,m)
   cam.data.lens=78; orient(cam,(.05,0,1.45))
  else:
   obj=vessel([(.01,0),(.62,0),(.66,.02),(.66,.15),(.68,.18),(.71,.2),(.73,.22),(.81,.68),(.83,1.14),(.83,1.44),(.81,1.46),(.76,1.46),(.74,1.43),(.74,1.34),(.73,.45),(.63,.19),(.01,.18)],.0,m)
   handle=loop(.92,.85,.425,.121,.86,m)
   cam.data.lens=99;orient(cam,(.20,0,.77))
  scene.render.filepath=str(target/(key+'.png'))
  bpy.ops.render.render(write_still=True)
  bpy.data.objects.remove(obj,do_unlink=True)
  bpy.data.objects.remove(handle,do_unlink=True)
