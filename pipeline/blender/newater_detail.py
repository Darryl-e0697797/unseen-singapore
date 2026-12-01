"""Original teaching specimens. Coordinates are Blender metres, Z up.
Each part has one material, a semantic role and a drawing-key number where applicable.
"""
from math import cos, sin, pi, radians
from mathutils import Vector
import bmesh

class WaterPart:
    def __init__(self, role, number, material, plate, build_stage=0):
        self.role, self.number, self.material = role, number, material
        self.plate, self.build_stage = plate, build_stage
        self.vertices, self.faces, self.smooth_faces = [], [], []

    def solid(self, vertices, faces):
        offset = len(self.vertices)
        self.vertices.extend(tuple(v) for v in vertices)
        self.faces.extend(tuple(offset + i for i in f) for f in faces)

    def footprint(self, xy, bottom, top):
        n = len(xy)
        self.solid([(x,y,z) for z in [bottom,top] for x,y in xy],
                   [tuple(reversed(range(n))), tuple(range(n,2*n))] +
                   [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])

    def block(self, x,y,z, width,depth,height):
        w,d = width/2,depth/2
        self.footprint([(x-w,y-d),(x+w,y-d),(x+w,y+d),(x-w,y+d)],z-height/2,z+height/2)

    def chamfer(self, x,y,z, width,depth,height, trim=0.6):
        w,d=width/2,depth/2
        self.footprint([(x-w+trim,y-d),(x+w-trim,y-d),(x+w,y-d+trim),(x+w,y+d-trim),
                        (x+w-trim,y+d),(x-w+trim,y+d),(x-w,y+d-trim),(x-w,y-d+trim)],z,z+height)

    def tube(self, start, end, radius, bore=0, first=0, last=360, segments=16):
        a,b = Vector(start),Vector(end)
        axis=(b-a).normalized()
        guide=Vector((0,1,0)) if abs(axis.x)>.9 else Vector((1,0,0))
        u=(guide-axis*guide.dot(axis)).normalized()
        v=u.cross(axis)
        closed=abs(last-first-360)<.001
        count=segments if closed else segments+1
        spoke=[u*cos(radians(first+(last-first)*i/segments))+
               v*sin(radians(first+(last-first)*i/segments)) for i in range(count)]
        vertices=[centre+w*radius for centre in [a,b] for w in spoke]
        sides=[(i,(i+1)%count,(i+1)%count+count,i+count) for i in range(segments)]
        if bore:
            vertices += [centre+w*bore for centre in [a,b] for w in spoke]
            for i in range(segments):
                j=(i+1)%count
                sides.extend([(2*count+i,3*count+i,3*count+j,2*count+j),
                              (i,2*count+i,2*count+j,j),(count+i,count+j,3*count+j,3*count+i)])
            if not closed:
                for i in [0,count-1]: sides.append((i,count+i,3*count+i,2*count+i))
        else:
            sides.extend([tuple(reversed(range(count))),tuple(range(count,2*count))])
        offset=len(self.faces)
        self.smooth_faces.extend(range(offset,offset+segments))
        if bore:
            self.smooth_faces.extend(offset+segments+i*3 for i in range(segments))
        self.solid(vertices,sides)

    def arrow(self,x,y,z,angle=0,size=1):
        # A raised chevron stays legible in a paused, orthographic-like view.
        pts=[(-1.1,-.45),(.18,-.45),(.18,-.93),(1.32,0),(.18,.93),(.18,.45),(-1.1,.45)]
        self.footprint([(x+size*(a*cos(angle)-b*sin(angle)),y+size*(a*sin(angle)+b*cos(angle))) for a,b in pts],z,z+.18)

    def path(self,points,r=.32):
        for a,b in zip(points,points[1:]): self.tube(a,b,r,segments=10)

    def emit(self):
        mesh=bpy.data.meshes.new(self.role)
        mesh.from_pydata(self.vertices, [], self.faces)
        bm=bmesh.new(); bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        bm.to_mesh(mesh); bm.free(); mesh.update()
        for index in self.smooth_faces: mesh.polygons[index].use_smooth=True
        obj=bpy.data.objects.new(self.role,mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(self.material)
        obj['stage']=self.build_stage; obj['role']=self.role
        obj['drawing_number']=self.number; obj['scale_context']=self.plate
        obj['accuracy_class']='schematic'

ink=mat('water-enamel',(.040,.071,.076),.23)
aqua=mat('glazed-membrane-housing',(.14,.51,.48),.2)
ivory=mat('ceramic-surface',(.77,.79,.67),.13)
brass=mat('membrane-cross-section',(.84,.55,.22),.22)
seawater=mat('reservoir-surface',(.10,.39,.49),.2)
slate=mat('steel-blue',(.22,.33,.35),.35)
reed=mat('catchment-bank',(.33,.44,.28))
violet=mat('uv-lamp-sleeves',(.59,.43,.83),.18)
stream=mat('permeate-teal',(.12,.68,.52),.12)
ochre=mat('concentrate-ochre',(.89,.39,.115))
blue=mat('blended-water-blue',(.27,.49,.77))
parts=[]
def part(role,number,material,plate='treatment section',build_stage=0):
    item=WaterPart(role,number,material,plate,build_stage);parts.append(item);return item

# A common scale-free exhibition plinth. All teaching plates are original.
base=part('plinth',0,ink,'teaching base')
base.chamfer(0,0,-3.5,70,34,3.5,1.25)
skid=part('skids',0,slate)
for x,w in [(-26,7),(-15,10),(3,14),(22,13)]:
    skid.chamfer(x,0,.02,w,9,.55,.45)
    for y in [-2.5,2.5]: skid.block(x,y,.9,w*.8,.6,.6)
feed=part('inlet',1,aqua)
feed.chamfer(-27,0,.65,7.4,7,2.4)
feed.tube((-27,0,2.95),(-27,0,3.45),2.55,1.95)
feed.tube((-30,-1.2,4.1),(-26.8,-1.2,4.1),.8,.51)
feed.tube((-27,-1.2,3.15),(-27,-1.2,4.2),.6)
# The cut face of a vertical hollow-fibre module opens toward the visitor.
mf=part('mf-shell',2,aqua)
mf.tube((-15,0,1.35),(-15,0,8.35),3.45,3.05,116,357,24)
for z in [1.3,7.95]: mf.tube((-15,0,z),(-15,0,z+.45),3.59,3.00,116,357,24)
mf.chamfer(-15,0,.62,7.05,6.6,.75)
fibres=part('mf-fibres',2,ivory,'enlarged specimen')
for ix,iy in [(i,j) for i in range(-2,3) for j in range(-2,3) if i*i+j*j<7]:
    x,y=-15+ix*.95,iy*.95
    fibres.tube((x,y,1.5),(x,y,7.1+.22*((ix+iy)%3)),.37,.20,segments=9)
# RO cutaway with a continuous spiral edge and a central permeate collection tube.
housing=part('ro-shell',3,aqua)
housing.tube((3,-3,4.9),(3,3.9,4.9),4.05,3.58,110,365,26)
for y in [-3.35,3.65]: housing.tube((3,y,4.9),(3,y+.4,4.9),4.2,3.55,110,365,26)
for x in [-.1,6.1]: housing.block(x,0,1.47,.9,6.8,1.75)
leaves=part('ro-leaves',3,brass,'enlarged specimen')
verts=[];faces=[]
for i in range(111):
    angle=i/110*5.7*pi
    radius=.79+i/110*2.68
    for y,r in [(-3.09,radius),(-3.09,radius+.17),(2.84,radius+.17),(2.84,radius)]:
        verts.append((3+r*cos(angle),y,4.9+r*sin(angle)))
    if i:
        for j in range(4): faces.append((4*(i-1)+j,4*(i-1)+(j+1)%4,4*i+(j+1)%4,4*i+j))
faces.extend([(0,1,2,3),(440,441,442,443)])
leaves.solid(verts,faces)
product=part('permeate',3,stream)
product.tube((3,-5.0,4.9),(3,3.65,4.9),.86,.48)
product.path([(3,-4.75,4.9),(3,-5.5,2.6),(10,-5.5,2.6),(10,0,2.6),(16,0,2.6)])
product.arrow(12.9,0,3.0)
transfer=part('feed-path',1,stream)
for x0,x1 in [(-24,-18.2),(-11.6,-.8)]:
    transfer.path([(x0,0,3.0),(x1,0,3.0)],.39)
    transfer.arrow((x0+x1)/2,0,3.4)
reject=part('concentrate',4,ochre)
reject.path([(-.1,-1.9,4.4),(-2.8,-1.9,4.4),(-2.8,-3.8,1.7),(-2.8,-6.1,1.7)],.42)
for y in [-7.3,-9.05,-10.8]:
    reject.tube((-2.8,y,1.7),(-2.8,y-.75,1.7),.36,segments=10)
reject.arrow(-2.8,-12.8,1.55,-pi/2,1.45)
uv=part('uv-shell',5,aqua)
uv.tube((16.2,0,4.3),(26.6,0,4.3),2.95,2.64,12,215,24)
for x in [16.0,26.4]: uv.tube((x,0,4.3),(x+.57,0,4.3),3.05,2.53,segments=24)
uv.tube((27,0,4.3),(30.4,0,4.3),1.17,.86)
for x in [18,25]: uv.block(x,0,1.4,1,4.8,1.65)
lamps=part('uv-lamps',5,violet,'enlarged specimen')
for y,z in [(-1.35,4.1),(0,5.2),(1.35,4.1),(0,3.25)]:
    lamps.tube((16.65,y,z),(26.64,y,z),.27,segments=12)

# A separate landscape plate for the two use routes.
def route(role,num,material):
    return part(role,num,material,'destination diagram')
source=route('supply',0,ivory)
source.tube((-26,0,.1),(-26,0,2),3.6,segments=28)
source.tube((-26,0,2.0),(-26,0,2.5),2.6,1.9,segments=24)
factory=route('factory',6,ivory)
factory.chamfer(13,3,.05,25.5,13.4,.65)
factory.block(12,4,3.3,21,8,5.1)
for x in [3.7,10.1,16.5]:
    factory.block(x,-.6,2.1,4.4,1.2,2.7)
roofing=route('factory-detail',6,slate)
roofing.chamfer(12,4,5.9,22.4,9.1,.85,.43)
for x in [4.1,8.1,12.1,16.1,20.1]:
    roofing.tube((x,4,6.8),(x,4,7.7),1.38,.92)
for x in range(4,22,3): roofing.block(x,-.03,4.0,1.7,.20,.6)
industrial=route('industry-line',6,stream)
industrial.path([(-22.6,0,1.0),(-14,0,1),(-14,2.6,1),(.5,2.6,1)],.46)
for x in [-18,-8,-2]: industrial.arrow(x,2.6 if x>-14 else 0,1.53)
reservoir=route('basin',7,reed)
reservoir.footprint([(-17,-4),(-14,-6),(-6,-6),(-2.5,-2),(-3.8,3),(-9,6),(-16,4)],.08,2.25)
lake=route('raw-water',7,seawater)
lake.footprint([(-16,-3.2),(-13.6,-5),(-6.4,-5),(-3.7,-1.7),(-4.7,2.3),(-9,4.8),(-15,3.4)],2.25,2.43)
works=route('works',8,ivory)
works.chamfer(5.4,0,.04,10.7,9.4,.65)
for x in [3.2,7.4]:
    works.tube((x,-1.3,.7),(x,-1.3,2.8),1.94,1.52,segments=24)
    works.block(x,-1.3,2.82,3.75,.28,.18)
works.block(5.4,2.65,2.3,8.2,2.9,3.2)
home=route('home',0,brass)
for x,y in [(22,-1),(27,3)]:
    home.block(x,y,1.9,4.4,3.8,3.8)
    home.solid([(x+a,y+b,z) for b in [-2.4,2.4] for a,z in [(-2.65,3.75),(2.65,3.75),(0,5.9)]],
               [(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
def dash_line(role,num,x0,x1):
    item=route(role,num,blue)
    x=x0
    while x<x1-.25:
        item.tube((x,0,1.1),(min(x+1.25,x1),0,1.1),.43,segments=10);x+=1.95
    item.arrow(x1-.8,0,1.53,size=.93)
dash_line('to-reservoir',7,-22.4,-16.3)
dash_line('to-works',8,-3.2,.15)
dash_line('to-home',8,10.7,20.0)

# A third plate, a two-level section. The shell and columns expose the lower water-treatment cells.
def site(role,num,material,s=0):
    return part(role,num,material,'Changi teaching section',s)
host=site('host',9,ivory)
host.chamfer(0,0,.02,39,18,.85)
for x in [-18,-9,0,9,18]:
    for y in [-7.9,7.9]: host.block(x,y,3.65,.75,.75,5.65)
host.block(0,7.8,3.2,36.5,.8,5.5)
host.chamfer(0,0,6.05,39.8,18.6,.83)
for x in [-12,-4,4,12]: host.block(x,0,1.92,.58,13.2,2.2)
water_cells=site('host-cells',9,seawater)
for x in [-15.3,-8,0,8,15.3]: water_cells.block(x,-.35,1.38,6.15,12,.28)
frame=site('roof-frame',10,slate,1)
for x in [-17.5,-8.7,0,8.7,17.5]:
    for y in [-6.7,6.7]: frame.block(x,y,9.65,.34,.34,5.72)
    frame.block(x,0,12.46,.43,13.7,.45)
for y in [-6.7,6.7]: frame.block(0,y,12.46,35.4,.42,.45)
sample=site('fit-sample',10,brass,1)
for j in range(4): sample.tube((-14+j*1.4,-3.2,7.05),(-14+j*1.4,-3.2,10.2),.47,.28,segments=12)
def roof_bay(role,position,st):
    item=site(role,10,aqua,st)
    for x in position:
        for y in [-3.1,3.5]:
            item.tube((x-2.55,y,8.65),(x+2.55,y,8.65),.75,.45,segments=12)
            item.tube((x-2.55,y,10.35),(x+2.55,y,10.35),.75,.45,segments=12)
        for dx in [-1.6,1.6]: item.block(x+dx,.4,7.4,.5,10,.8)
roof_bay('roof-first',[-12.8,-5.2],2)
roof_bay('roof-full',[3.5,11.1],3)
# An inset uses oversized specimens so the two feed positions are legible in the roof section.
for role,x,z in [('upper-filter',-12.5,7.05),('upstream-mbr',-12.5,1.6)]:
    item=site(role,2,brass)
    for j in range(6): item.block(x+(j-2.5)*.77,-2.9,z+1.85,.34,4.1,3.7)
vessel=site('variant-ro',3,aqua)
for z in [8.4,10.25]: vessel.tube((-3.5,-2.4,z),(3.6,-2.4,z),.93,.49)
ultra=site('variant-uv',5,violet)
for y in [-3,-1,1]: ultra.tube((9.1,y,8.65),(15.4,y,8.65),.48)
# Short teaching connectors place the filtration handover on its respective level.
for role,height in [('conventional-link',9.0),('integrated-link',3.6)]:
    link=site(role,0,stream)
    link.path([(-12.5,-4.9,height),(-12.5,-9.7,height),(-5.7,-9.7,height),
               (-5.7,-8.2,8.5),(-5.7,-2.4,8.5),(-3.5,-2.4,8.5)],.33)
    link.arrow(-9,-9.7,height+.35)
    link.path([(3.6,-2.4,8.5),(9.1,-2.4,8.5)])
    link.arrow(6.4,-2.4,8.85)
for item in parts:item.emit()
