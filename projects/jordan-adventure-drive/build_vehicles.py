import bpy, math, struct, base64, json, os
from mathutils import Vector
from math import pi,cos,sin
out=os.path.dirname(os.path.abspath(__file__))
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,c,rough=.55,metal=0):
 m=bpy.data.materials.get(n) or bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 return m
black=mat('Dark trim',(.035,.045,.05),.6);rubber=mat('Tire rubber',(.022,.025,.028),.92);metal=mat('Machined alloy',(.36,.41,.45),.25,.8);glass=mat('Tinted glass',(.025,.07,.09),.19,.32);red=mat('Tail lamp',(.78,.015,.008),.2);white=mat('Headlamp',(.9,.9,.76),.22);dark=mat('Bed liner',(.08,.075,.065),.8);roof=mat('Ivory',(.75,.73,.62),.38)
colors=[(.026,.16,.16),(.46,.092,.019),(.035,.12,.35)]
def box(n,loc,sz,m,bev=.035,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=sz
 if rot:o.rotation_euler=rot
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bev:
  b=o.modifiers.new('Edge chamfer','BEVEL');b.width=bev;b.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def cylinder(n,loc,r,d,m,rot=(0,pi/2,0),nverts=24,bevel=.025):
 bpy.ops.mesh.primitive_cylinder_add(vertices=nverts,radius=r,depth=d,location=loc,rotation=rot);o=bpy.context.object;o.name=n;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 if bevel:q=o.modifiers.new('Edge','BEVEL');q.width=min(bevel,d*.22);q.segments=2
 o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
def beam(n,a,b,r,m):
 a,b=Vector(a),Vector(b);o=cylinder(n,(a+b)/2,r,(a-b).length,m,rot=(0,0,0),nverts=10,bevel=0);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def wedge(n,y0,y1,w0,w1,z0,z1,zt0,zt1,m):
 # tapered body panels with slanted glass/cabin profiles
 v=[(-w0/2,y0,z0),(w0/2,y0,z0),(w1/2,y1,z1),(-w1/2,y1,z1),(-w0*.44,y0,zt0),(w0*.44,y0,zt0),(w1*.44,y1,zt1),(-w1*.44,y1,zt1)]
 f=[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(v,[],f);mesh.update();o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m);b=o.modifiers.new('Edge chamfer','BEVEL');b.width=.06;b.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
def model(i):
 paint=mat('Paint'+str(i),colors[i],.26,.55);w=[1.87,1.96,1.55][i];l=[3.86,4.22,3.55][i];rr=[.46,.54,.49][i];ax=[1.20,1.36,1.16][i];track=[1.01,1.12,1.06][i]
 box('Underbody',(0,0,.46),(w*.88,l*.94,.25),black,.07)
 wedge('Sculpted lower body',-l/2,l/2,w,w*.96,.56,.56,1.10,.99,paint)
 if i==0:
  box('Rear quarter',(0,-.95,1.1),(w,1.86,.52),paint,.105)
  wedge('Cabin',-1.62,.6,w*.91,w*.91,1.16,1.16,2.0,1.93,paint)
  box('Roof',(0,-.51,2.025),(w*.85,2.28,.12),roof,.07)
  box('Rear glass',(0,-1.64,1.67),(1.37,.055,.53),glass,.055)
  box('Windshield',(0,.62,1.66),(1.42,.06,.52),glass,.045,rot=(.22,0,0))
  for side in [-1,1]:
   for yy in [-1.05,-.03]:box('Side window',(side*.823,yy,1.67),(.055,.83,.49),glass,.05)
   box('Roof rail',(side*.58,-.51,2.13),(.08,2.04,.11),black,.03)
  cylinder('Spare tire',(0,-1.98,1.23),.39,.30,rubber,(pi/2,0,0));cylinder('Spare alloy',(0,-2.15,1.23),.24,.05,metal,(pi/2,0,0))
 elif i==1:
  # Real pickup silhouette: separate cab, open bed, roll hoop.
  box('Pickup bed floor',(0,-1.18,1.02),(1.73,1.78,.15),dark,.04)
  for side in [-1,1]:
   box('Bedside',(side*.88,-1.15,1.22),(.22,1.94,.51),paint,.06)
   box('Bed cap',(side*.88,-1.15,1.49),(.24,1.96,.055),black,.018)
  box('Tailgate',(0,-2.09,1.25),(1.76,.17,.58),paint,.065)
  box('Tailgate handle',(0,-2.19,1.4),(.36,.06,.10),black,.015)
  wedge('Double cab',-.36,1.0,1.85,1.77,1.08,1.05,2.0,1.9,paint)
  box('Rear glass',(0,-.39,1.62),(1.45,.06,.49),glass,.035)
  box('Windshield',(0,1.025,1.59),(1.42,.07,.49),glass,.04,rot=(.30,0,0))
  for side in [-1,1]:
   for yy in [-.01,.64]:box('Cab side glass',(side*.817,yy,1.64),(.05,.53,.46),glass,.04)
   beam('Roll hoop',(side*.73,-.48,1.40),(side*.70,-.51,2.10),.055,black)
   beam('Roll brace',(side*.73,-1.5,1.4),(side*.70,-.51,2.1),.045,black)
  beam('Roll hoop top',(-.7,-.51,2.1),(.7,-.51,2.1),.055,black)
  box('Recovery board',(0,-1.30,1.14),(.56,1.01,.13),roof,.025)
 else:
  # Rally buggy: exposed cockpit and cage, open wheel silhouette and wide rear wing.
  wedge('Rally hood',.55,1.75,1.5,1.20,.67,.68,1.17,.88,paint)
  box('Engine cowling',(0,-1.14,1.11),(1.45,1.15,.38),paint,.08)
  for side in [-1,1]:
   box('Seat',(side*.31,-.15,1.02),(.42,.54,.15),black,.04)
   box('Seat back',(side*.31,-.36,1.38),(.42,.13,.65),black,.055,rot=(.16,0,0))
   beam('Side cage lower',(side*.71,-.78,.83),(side*.72,.64,.83),.055,metal)
   beam('Front A-pillar',(side*.70,.71,.86),(side*.58,.28,1.80),.055,black)
   beam('Rear B-pillar',(side*.71,-.86,.87),(side*.58,-.48,1.85),.055,black)
   beam('Cage roof rail',(side*.58,-.48,1.85),(side*.58,.28,1.80),.055,black)
   beam('Wing mount',(side*.48,-1.29,1.15),(side*.48,-1.45,1.70),.052,metal)
   box('Wing endplate',(side*.88,-1.46,1.73),(.065,.47,.20),paint,.025)
  beam('Front roof beam',(-.58,.28,1.80),(.58,.28,1.80),.055,black)
  beam('Rear roof beam',(-.58,-.48,1.85),(.58,-.48,1.85),.055,black)
  box('Rally wing',(0,-1.48,1.76),(1.76,.45,.095),paint,.04)
  box('Roof visor',(0,.08,1.85),(1.26,.49,.065),paint,.04)
  box('Rear grille',(0,-1.79,1.05),(.97,.08,.30),black,.025)
 # Grille, skid plate, hood creases, lighting housings and panel gaps.
 box('Grille surround',(0,l/2+.028,.93),(w*.78,.07,.25),black,.025)
 for k in range(5):box('Grille slat',(0,l/2+.069,.85+k*.037),(w*.70,.025,.014),metal,.004)
 box('Front badge',(0,l/2+.087,.98),(.12,.018,.060),white,.008)
 if i!=2:
  for side in [-1,1]:
   box('Hood crease',(side*.42,l*.32,1.046),(.055,l*.18,.035),black,.01)
   box('Door seam',(side*w*.505,.05,1.06),(.022,.018,.44),black,.003)
   box('Door handle',(side*w*.512,-.12,1.27),(.048,.18,.042),metal,.009)
  box('Rear bumper insert',(0,-l/2-.18,.57),(w*.79,.035,.125),metal,.01)
 else:
  for side in [-1,1]:
   box('Hood vent',(side*.32,1.16,1.035),(.28,.44,.04),black,.015)
   for k in range(4):box('Vent slat',(side*.32,1.01+k*.082,1.06),(.24,.026,.025),metal,.006)
 for side in [-1,1]:
  box('Mirror arm',(side*(w*.49+.07),.54,1.52 if i!=2 else 1.30),(.24,.065,.045),black,.015)
  box('Mirror',(side*(w*.51+.11),.54,1.56 if i!=2 else 1.34),(.24,.18,.13),black,.035)
  if i!=2:box('Side step',(side*w*.51,0,.65),(.20,1.70,.10),black,.025)
  for yy in [-ax,ax]:
   cylinder('All-terrain tire',(side*track,yy,rr+.03),rr,.36,rubber,nverts=28)
   cylinder('Wheel rim',(side*(track+.19),yy,rr+.03),rr*.55,.045,metal,nverts=20)
   cylinder('Wheel hub',(side*(track+.22),yy,rr+.03),rr*.23,.045,black,nverts=14)
   for k in range(6):
    a=k*2*pi/6;box('Rim spoke',(side*(track+.225),yy+rr*.35*cos(a),rr+.03+rr*.35*sin(a)),(.025,rr*.45,.052),metal,.008,rot=(a,0,0))
   for k in range(12):
    a=k*2*pi/12;box('Tread',(side*track,yy+rr*cos(a),rr+.03+rr*sin(a)),(.315,.12,.058),rubber,.010,rot=(a-pi/2,0,0))
   if i!=2:box('Wheel trim',(side*w*.52,yy,rr*1.85),(.23,.98,.15),black,.06)
  box('Rear lamp',(side*w*.39,-l/2-.027,1.24 if i==1 else 1.09),(.20,.055,.24),red,.025)
  box('Headlamp housing',(side*w*.37,l/2+.076,.93),(.33,.06,.20),black,.025)
  box('White lamp',(side*w*.37,l/2+.114,.94),(.26,.035,.095),white,.018)
  box('Front marker',(side*w*.42,l/2+.115,.85),(.12,.03,.035),roof,.009)
  box('Rear reflector',(side*w*.39,-l/2-.065,.98 if i==1 else .86),(.17,.04,.055),white,.008)
 box('Rear bumper',(0,-l/2-.035,.53),(w+.12,.26,.26),black,.055)
 box('Front bumper',(0,l/2+.04,.53),(w+.12,.25,.24),black,.045)
 box('Plate',(0 if i!=0 else -.64,-l/2-.18,.75),(.40,.045,.13),white,.015)
 box('Skid plate',(0,-l/2-.14,.52),(.82,.04,.10),metal,.015)
 return paint
def export(i):
 deps=bpy.context.evaluated_depsgraph_get();buf=bytearray()
 for o in bpy.context.scene.objects:
  if o.type!='MESH':continue
  # Keep chamfers and actual tire silhouette; omit tread blocks from real-time mesh.
  if o.name.startswith('Tread'):continue
  if o.name.startswith(('Wheel rim','All-terrain tire','Spare tire','Spare alloy')):
   dec=o.modifiers.new('Realtime simplification','DECIMATE');dec.ratio=.52
  deps.update();ev=o.evaluated_get(deps);me=ev.to_mesh();me.calc_loop_triangles()
  for tri in me.loop_triangles:
   mat=me.materials[tri.material_index] if me.materials else None;raw=mat.diffuse_color[:3] if mat else (.4,.4,.4);c=[min(255,round((v**.55)*255)) for v in raw]
   for vid in tri.vertices:
    v=o.matrix_world@me.vertices[vid].co;n=o.matrix_world.to_3x3()@me.vertices[vid].normal;n.normalize();buf+=struct.pack('<hhhbbbBBB',round(v.x*1000),round(v.z*1000),round(-v.y*1000),round(n.x*127),round(n.z*127),round(-n.y*127),*c)
  ev.to_mesh_clear()
 print('VEHICLE',i,'triangles',len(buf)//36,flush=True)
 return base64.b64encode(buf).decode()
def setup():
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=28;s.cycles.use_denoising=False;s.cycles.max_bounces=4;s.render.film_transparent=True;s.render.resolution_x=560;s.render.resolution_y=560;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.threads_mode='FIXED';s.render.threads=6
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';world=s.world or bpy.data.worlds.new('Studio');s.world=world;world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.56,.68,.81,1);world.node_tree.nodes.get('Background').inputs[1].default_value=.6
 for loc,energy,size in [((-4,-4,6),1150,5),((4,1,5),850,5),((0,5,3),600,4)]:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add();cam=bpy.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=5.15
 return s,cam
arr=[]
for i in range(3):
 clear();model(i);arr.append(export(i));s,cam=setup()
 for label,position in [('rear',(0,-7.5,3.7)),('left',(-3,-7.5,3.7)),('right',(3,-7.5,3.7)),('card',(5,6,3.7))]:
  cam.location=position;cam.rotation_euler=(Vector((0,0,.97))-cam.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.join(out,f'vehicle-{i}-{label}.png');bpy.ops.render.render(write_still=True)
open(os.path.join(out,'vehicles.js'),'w').write('const VEHICLE_MESHES='+json.dumps(arr,separators=(',',':'))+';\n')
