"""Original, representative engineering exhibits; no surveyed or confidential geometry.
Blender Z-up metres -> glTF Y-up. Stage extras drive cumulative construction reveal.
"""
import bpy, math, json, hashlib, os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'apps/web/public/models'
manifest={'coordinate_space':'local-schematic','unit':'metre','accuracy_class':'schematic','geometry_origin':'original','files':[]}
stage=0

def mat(name, color, metallic=0):
 m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=.7;p.inputs['Metallic'].default_value=metallic
 return m

def finish(o,name,m):
 o.name=name;o.data.materials.append(m);o['stage']=stage;o['accuracy_class']='schematic';return o

def box(name,p,s,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(o,name,m)

def cylinder(name,p,r,d,m,axis='z'):
 bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=d,location=p);o=bpy.context.object
 if axis=='x':o.rotation_euler[1]=math.pi/2
 if axis=='y':o.rotation_euler[0]=math.pi/2
 return finish(o,name,m)

def beam(name,a,b,w,m):
 from mathutils import Vector
 d=Vector(b)-Vector(a);o=box(name,(Vector(a)+Vector(b))/2,(w,w,d.length),m);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o

def shell(name,x,length,r,z,m):
 # Open 240-degree cylindrical shell; view exposes working interior.
 verts=[];faces=[];n=32
 for end in [x-length/2,x+length/2]:
  for radius in [r,r+.5]:
   for i in range(n+1):
    t=math.radians(-120+240*i/n);verts.append((end,radius*math.cos(t),z+radius*math.sin(t)))
 for i in range(n):
  for j in [0,1]:
   a=j*(n+1)+i;b=a+2*(n+1);faces.append((a,a+1,b+1,b))
  for e in [0,1]:
   a=e*2*(n+1)+i;faces.append((a,a+n+1,a+n+2,a+1))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);return finish(o,name,m)

for project in ['dtss','mrt','tuas','newater','barrage','reclamation','coast','caverns','power','mbs']:
 if os.environ.get('MBS_ONLY') and project != 'mbs':continue
 if os.environ.get('COAST_ONLY') and project != 'coast':continue
 if os.environ.get('POWER_ONLY') and project != 'power':continue
 if os.environ.get('NEWATER_ONLY') and project != 'newater':continue
 if os.environ.get('CAVERNS_ONLY') and project != 'caverns':continue
 if os.environ.get('RECLAMATION_ONLY') and project != 'reclamation':continue
 if os.environ.get('BARRAGE_ONLY') and project != 'barrage':continue
 if os.environ.get('MRT_ONLY') and project != 'mrt':continue
 if os.environ.get('TUAS_ONLY') and project != 'tuas':continue
 if os.environ.get('DTSS_ONLY') and project != 'dtss':continue
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 concrete=mat('warm-concrete',(.66,.68,.61));dark=mat('excavated-strata',(.24,.30,.29));sand=mat('compacted-fill',(.54,.45,.32));teal=mat('infrastructure-teal',(.20,.52,.49));gold=mat('safety-ochre',(.82,.54,.24));water=mat('water-section',(.12,.36,.44),.2);steel=mat('structural-steel',(.36,.45,.49),.3);light=mat('porcelain',(.84,.85,.76));green=mat('landscape',(.35,.43,.27))
 stage=0
 if project=='caverns':
  box('specimen-base',(0,0,-1.75),(70,36,3.5),mat('cavern-slate-base',(.042,.066,.064)))['role']='plinth'
 elif project not in ['newater','power','coast','mbs']:box('exhibit-plinth',(0,0,-2),(70,42,3),dark)
 if project=='dtss':
  box('geological-back-wall',(0,15,6),(68,6,14),sand)
  for z in [1,4,8,11]:box('geological-bedding',(0,11.9,z),(68,.1,.18),concrete)
 if project=='dtss':
  exec((ROOT/'pipeline/blender/dtss_detail.py').read_text())
 elif project=='mrt':
  exec((ROOT/'pipeline/blender/mrt_detail.py').read_text())
 elif project=='tuas':
  exec((ROOT/'pipeline/blender/tuas_detail.py').read_text())
 elif project=='newater':
  exec((ROOT/'pipeline/blender/newater_detail.py').read_text())
 elif project=='barrage':
  exec((ROOT/'pipeline/blender/barrage_detail.py').read_text())
 elif project=='reclamation':
  exec((ROOT/'pipeline/blender/reclamation_detail.py').read_text())
 elif project=='coast':
  exec((ROOT/'pipeline/blender/coast_detail.py').read_text())
 elif project=='caverns':
  exec((ROOT/'pipeline/blender/caverns_detail.py').read_text())
 elif project=='power':
  exec((ROOT/'pipeline/blender/power_detail.py').read_text())
 elif project=='mbs':
  exec((ROOT/'pipeline/blender/mbs_detail.py').read_text())
 if project=='barrage':
  assert len([o for o in bpy.context.scene.objects if o.name.startswith('drainage-pump')])==7, 'Seven permanent drainage pumps'
  assert len([o for o in bpy.context.scene.objects if o.name.startswith('crest-gate')])==9, 'Barrage must show nine crest gates'
 path=OUT/f'world-{project}.glb'
 # Join geometry within stage and material to keep exhibit draw calls bounded.
 stage_count = 4 if project in ['newater','power','coast'] else 6 if project == 'caverns' else 9 if project in ['tuas','mrt','barrage','reclamation'] else 5
 for s in range(stage_count):
  meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('stage')==s]
  mats=set((o.data.materials[0].name,o.get('role','')) for o in meshes)
  for mn,role_name in sorted(mats):
   group=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('stage')==s and o.data.materials[0].name==mn and o.get('role','')==role_name]
   bpy.ops.object.select_all(action='DESELECT')
   for o in group:o.select_set(True)
   bpy.context.view_layer.objects.active=group[0]
   if project not in ['coast','mbs'] or len(group) > 1:bpy.ops.object.join()
   bpy.context.object.name=f'stage-{s}-{mn}-{role_name}';bpy.context.object['stage']=s
 if project == 'mrt':
  for o in bpy.context.scene.objects:
   if o.get('role') == 'cutter':
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.context.scene.cursor.location=(32.7,-6,4.5);bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 if project == 'barrage':
  for o in bpy.context.scene.objects:
   if o.get('role') in ['section-gate','impeller']:
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.context.scene.cursor.location=(0,0,.2) if o.get('role') == 'section-gate' else (20,0,2)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 if project in ['tuas','mrt','barrage','reclamation','caverns','newater','power','coast','mbs']:
  detail=json.loads((ROOT/f'content/workflow/{project}-exhibit.json').read_text())
  for o in bpy.context.scene.objects:
   if o.type=='MESH':
    if project not in ['power','coast','mbs']:o['claim_ids']=detail['stages'][o['stage']]['claim_ids']
    o['research_revision']=project+'-r1'
    if project in ['barrage','reclamation'] and o.get('role') == 'future':o['accuracy_class']='envisioned'
    if project == 'newater':
     number=o['drawing_number']
     references=list(o['claim_ids']) if o['scale_context']=='Changi teaching section' else ['newater-drawing']
     if number:
      component=detail['components'][number-1];o['component_id']=component['id'];references+=component['claim_ids']
     o['claim_ids']=list(dict.fromkeys(references))
    if project == 'caverns':
     roles={'land':1,'workshop':1,'surface-storage':1,'beds':2,'face-match':2,'plug':2,'sample':3,'sample-match':3,'access':4,'chamber':5,'spoil':5,'fitout':5,'support':6,'wet-rock':7,'direction':7,'product':8,'seepage':9,'chip':10,'aggregate':10,'concrete':10,'inclusions':10}
     part=roles.get(o['role'])
     if part:
      c=detail['components'][part-1];o['drawing_number']=part;o['component_id']=c['id'];o['claim_ids']=list(dict.fromkeys(list(o['claim_ids'])+c['claim_ids']))
     o['scale_context']='representative section'
     if o['role'] in ['sample','sample-match','chip','aggregate','concrete','inclusions']:o['scale_context']='enlarged specimen'
     if o['role'] in ['wet-rock','direction','seepage']:o['scale_context']='operating inset'
    if project == 'mrt':
     role_claim={'monitor':'mrt-monitoring','constraints':'mrt-investigation','ice':'mrt-freeze','freeze-pipes':'mrt-freeze','freeze-existing':'mrt-freeze','freeze-lining':'mrt-freeze','panel':'mrt-wall','cage':'mrt-wall'}
     if o.get('role') in role_claim:o['claim_ids']=list(dict.fromkeys(o['claim_ids']+[role_claim[o['role']]]))
 tris=sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons)
 # The illustrated power sections use faceted material edges. glTF viewers
 # compute flat normals directly from the faces, sharing vertices at those edges.
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,export_extras=True,export_cameras=False,export_lights=False,export_normals=project not in ['power','coast','mbs'])
 manifest['files'].append({'project_id':project,'file':path.name,'bytes':path.stat().st_size,'triangles':tris,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'stages':stage_count})
if any(os.environ.get(name) for name in ['CAVERNS_ONLY','NEWATER_ONLY','POWER_ONLY','COAST_ONLY','MBS_ONLY']):
 previous=json.loads((ROOT/'assets/processed/world-manifest.json').read_text())
 replacement=manifest['files'][0]
 manifest['files']=[replacement if e['project_id']==replacement['project_id'] else e for e in previous['files']]
 if not any(e['project_id']==replacement['project_id'] for e in previous['files']):manifest['files'].append(replacement)
elif os.environ.get('RECLAMATION_ONLY') or os.environ.get('BARRAGE_ONLY') or os.environ.get('DTSS_ONLY') or os.environ.get('TUAS_ONLY') or os.environ.get('MRT_ONLY'):
 previous=json.loads((ROOT/'assets/processed/world-manifest.json').read_text())
 manifest['files']+= [e for e in previous['files'] if e['project_id']!=('reclamation' if os.environ.get('RECLAMATION_ONLY') else 'barrage' if os.environ.get('BARRAGE_ONLY') else 'mrt' if os.environ.get('MRT_ONLY') else 'tuas' if os.environ.get('TUAS_ONLY') else 'dtss')]
(ROOT/'assets/processed/world-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
