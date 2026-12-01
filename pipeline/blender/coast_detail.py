"""Original East Coast teaching sections in glTF visitor axes (Y up, sea to the right).
One mesh per switchable role; a vertex palette keeps cutaway layers and hardware distinct.
The viewer positions the reusable water volumes and rotates the leaf about its sill.
"""
import bmesh
from functools import lru_cache
from math import cos, sin, pi
from mathutils import Vector

catalog = json.loads((ROOT / 'content/workflow/coast-exhibit.json').read_text())
coast_parts = []
palette = mat('coast-field-materials', (1, 1, 1))
attribute = palette.node_tree.nodes.new('ShaderNodeVertexColor')
attribute.layer_name = 'CoastPalette'
palette.node_tree.links.new(attribute.outputs['Color'], palette.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])


@lru_cache(maxsize=None)
def rgb(code):
    channels = [int(code[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels) + (1,)


class CoastalPart:
    def __init__(self, role, claim, number=0, phase=0, context='Water path section', envisioned=False):
        self.role, self.claim, self.number = role, claim, number
        self.phase, self.context, self.envisioned = phase, context, envisioned
        self.vertices, self.faces, self.colors = [], [], []
        coast_parts.append(self)

    def solid(self, vertices, faces, color):
        start = len(self.vertices)
        self.vertices.extend(vertices)
        self.faces.extend(tuple(start+i for i in face) for face in faces)
        self.colors.extend([rgb(color)] * len(vertices))

    def section(self, xy, back, front, color):
        n = len(xy)
        vertices = [(x, y, z) for z in (back, front) for x, y in xy]
        faces = [tuple(range(n)), tuple(range(n, 2*n))]
        faces.extend((i, (i+1)%n, (i+1)%n+n, i+n) for i in range(n))
        self.solid(vertices, faces, color)

    def box(self, x0, x1, y0, y1, z0, z1, color):
        self.section([(x0,y0),(x1,y0),(x1,y1),(x0,y1)], z0,z1,color)

    def rod(self, a, b, r, color, end=None, sides=10):
        a, b = Vector(a), Vector(b)
        axis = (b-a).normalized()
        u = axis.cross(Vector((0,1,0)) if abs(axis.y) < .92 else Vector((1,0,0))).normalized()
        v = axis.cross(u)
        rim = [u*cos(2*pi*i/sides) + v*sin(2*pi*i/sides) for i in range(sides)]
        vertices = [tuple(o+s*t) for o,s in ((a,r),(b,r if end is None else end)) for t in rim]
        faces = [(i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides)]
        self.solid(vertices, [tuple(range(sides)),tuple(range(sides,2*sides)),*faces],color)

    def emit(self):
        mesh = bpy.data.meshes.new('coast-'+self.role)
        mesh.from_pydata([(x,-z,y) for x,y,z in self.vertices], [], self.faces)
        attr = mesh.color_attributes.new(name='CoastPalette', type='BYTE_COLOR', domain='POINT')
        attr.data.foreach_set('color', [c for tint in self.colors for c in tint])
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        o = bpy.data.objects.new('coast-'+self.role,mesh)
        bpy.context.collection.objects.link(o)
        o.data.materials.append(palette)
        o['role'], o['drawing_number'], o['stage'] = self.role, self.number, self.phase
        o['scale_context'] = self.context
        o['accuracy_class'] = 'envisioned' if self.envisioned else 'schematic'
        claims = ['coast-drawing','coast-'+self.claim]
        if self.number:
            component = catalog['components'][self.number-1]
            o['component_id'] = component['id']
            claims.extend(component['claim_ids'])
        o['claim_ids'] = list(dict.fromkeys(claims))


def arrow(part, x0, x1, y, z, color, size=1.0):
    """An arrow with a physical tip in the X/Y cut face. Inputs can run in either direction."""
    sign = 1 if x1 > x0 else -1
    neck = x1 - sign*2.1*size
    part.section([(x0,y-.23*size),(neck,y-.23*size),(neck,y-.83*size),(x1,y),
                  (neck,y+.83*size),(neck,y+.23*size),(x0,y+.23*size)],z,z+.22,color)


def boulder(part,x,y,z,r,color):
    part.rod((x,y-.35*r,z),(x,y+.30*r,z),r,color,end=.72*r,sides=7)
    part.rod((x,y+.30*r,z),(x+.12*r,y+.62*r,z),.72*r,color,end=.34*r,sides=7)


def crown(part,x,y,z,r,color):
    part.rod((x,y-r*.52,z),(x,y,z),r*.53,color,end=r,sides=9)
    part.rod((x,y,z),(x+r*.10,y+r*.43,z),r,color,end=.52*r,sides=9)


base=CoastalPart('plinth','drawing')
base.section([(-35,-2.9),(-34.4,-3.5),(34.4,-3.5),(35,-2.9),(35,-.52),(-35,-.52)],-10.6,10.6,'35484a')
base.box(-34.7,34.7,-.56,-.10,-10.3,10.3,'70827c')
base.box(-34.2,34.2,-.12,.05,-9.9,9.9,'b7a283')

# Soil is cut through the culvert at the near face; there is open air between invert and soffit.
bank=CoastalPart('bank','place')
for lo,hi,color in [(.05,.63,'88735e'),(.63,1.31,'b49978'),(1.31,2.12,'a08468'),(2.12,2.8,'ccb899')]:
    bank.box(-20.7,8.1,lo,hi,-8,6.75,color)
bank.section([(-20.7,6.99),(7.9,6.99),(7.85,8.15),(6.3,9.15),(-19.3,9.15),(-20.7,8.35)],-8,6.65,'b49a74')
bank.box(-20.5,7.8,2.8,7,-8,-3.5,'a88f73')
bank.box(-19.3,6.3,9.15,9.38,-7.85,6.45,'94a373')

outlet=CoastalPart('outlet','drainage',1)
for x in [-20.8,-14.9,-9,-3.1,2.8]:
    outlet.box(x,x+5.84,2.78,3.18,-3.65,7.05,'b7c0ad')
    outlet.box(x,x+5.84,6.72,7.06,-3.65,7.05,'cbd0bc')
    outlet.box(x,x+5.84,3.16,6.75,-3.66,-3.25,'85968a')
for x in [-20.8,7.64]:
    outlet.box(x,x+.65,2.60,3.14,-3.7,7.25,'d9d8bf')
    outlet.box(x,x+.65,6.70,7.32,-3.7,7.25,'dedcc5')

path_part=CoastalPart('path','place',2)
path_part.box(-16,2.4,9.36,9.55,-1.5,3.55,'d4bea0')
for x in (-14.8,-10.8,-6.8,-2.8,1.2):
    path_part.box(x,x+.09,9.548,9.57,-1.48,3.52,'9e8971')
for z in (3.4,-1.39):
    path_part.box(-16,2.4,9.54,9.62,z,z+.12,'e6d5ae')

trees=CoastalPart('trees','place')
for x,z,h,s in [(-16,-5,6,2.3),(-8.5,-4.8,7.2,2.5),(.2,-5,5.9,1.9)]:
    y=9.37
    trees.rod((x,y,z),(x+.22,y+h,z),.32,'766957',end=.16)
    for j,dx in enumerate((-1.2,.2,1.15)):
        trees.rod((x,y+h-2,z),(x+dx,y+h+.2,z-.3*j),.17,'736b58',end=.08)
        crown(trees,x+dx,y+h+.1+.75*(j==1),z-.3*j,s,('668968','789770','799973')[j])
detail_part=CoastalPart('park-detail','place')
for x in [-13.6,-6.1,1.2]:
    detail_part.rod((x,9.5,3.8),(x,10.68,3.8),.11,'697c71',sides=7)
detail_part.rod((-13.7,10.62,3.8),(1.3,10.62,3.8),.105,'7c897b')
for dx in (-1.1,.7):
    detail_part.box(-9+dx,-8.7+dx,9.53,10.24,-.9,.25,'536b61')
detail_part.box(-10.5,-7.3,10.2,10.43,-1,.35,'ab845d')
for x,z in [(-4,1),(-5.1,.45)]:
    detail_part.rod((x,9.59,z),(x+.08,10.86,z),.20,'bd815a',end=.24,sides=7)
    detail_part.rod((x+.08,10.9,z),(x+.08,11.29,z),.22,'b19573',end=.20,sides=8)

# Each unit volume has level lines and a lightly textured top. Runtime scales it about its bed.
def water_volume(role,claim,deep,skin,tick,number=0):
    w=CoastalPart(role,claim,number)
    w.box(-.5,.5,0,.88,-.5,.5,deep)
    w.box(-.5,.5,.88,1,-.5,.5,skin)
    for ax,bx,z in [(-.42,-.21,-.12),(-.15,-.01,.20),(.12,.29,-.26),(.25,.42,.18)]:
        w.box(ax,bx,1.0,1.002,z,z+.015,tick)
    return w
water_volume('inland-water','drainage','559c92','8accba','b9e1c9')
water_volume('sea-water','compound','417b92','75acbc','a4cfce')
water_volume('channel-water','drainage','518c82','75bba3','b3d3ae')
water_volume('reservoir','reservoir','488d80','87c8ac','c4ddba',3)
for role,start,stop,col in [('outflow',-18,7,'145d55'),('backflow',7,-18,'164b7c')]:
    p=CoastalPart(role,'drainage')
    for i in range(3):
        a=start+(stop-start)*i/3; arrow(p,a,a+(stop-start)*.27,0,0,col,.83)
rain=CoastalPart('rain','compound')
for a in range(7):
    for b in range(3):
        x=-30+a*1.18+.32*(b%2); y=9.1+b*2.4+(a%3)*.56; z=-2.8+b*1.8
        rain.rod((x,y,z),(x-.33,y-.96,z),.14,'7ebdc8',end=.073,sides=5)
acc=CoastalPart('accumulation','drainage')
for x in (-30.3,-28.1,-25.9):
    acc.section([(x,0),(x+.24,0),(x+.24,1.02),(x+.69,1.02),(x+.12,1.86),(x-.43,1.02),(x,1.02)],7.3,7.6,'d29a49')

wall=CoastalPart('wall','options',7)
wall.box(7.55,8.42,7.1,13.25,-8,6.72,'c3c8ad')
wall.box(7.36,8.6,13.2,13.64,-8.15,6.86,'e6d7b9')
for z in [-7,-3.2,.6,4.4]:
    wall.section([(7,7.12),(7.6,7.12),(7.6,12.6),(7.28,11.65)],z,z+.22,'899887')

raised=CoastalPart('raised-land','reservoir',6,context='Proposed offshore section')
layers=[(.05,3.4,'ad9271'),(3.4,5.25,'c5ae87'),(5.25,7.7,'b99e76'),(7.7,9.8,'d8c29a'),(9.8,10.15,'95a574')]
def shore_edges(y):
    return (4.2+y*.63,24-y*.62)
for lo,hi,c in layers:
    a,b=shore_edges(lo);aa,bb=shore_edges(hi)
    raised.section([(a,lo),(b,lo),(bb,hi),(aa,hi)],-8,3.25,c)
for i in range(15):
    x=18.2+(i%3)*.99;y=(24-x)/.62;z=-7.3+(i//3)*2.12
    boulder(raised,x,y-.05,z,.50+((i%4)/10),'879882')

frame=CoastalPart('gate-frame','drainage')
for z in [-4.7,5.5]:
    frame.section([(-.72,0),(.85,0),(.85,7.7),(.35,8.5),(-.72,8.5)],z-.33,z+.33,'b8c2b8')
    frame.rod((0,.55,z-.7),(0,.55,z+.7),.48,'71877f')
frame.box(-.85,1,0,.45,-5.15,5.9,'8a9b92')
leaf=CoastalPart('gate','drainage',4)
leaf.box(-.25,.25,0,7.55,-4.35,5.12,'748f86')
for y in (.95,2.3,3.65,5,6.35,7.35):
    leaf.box(-.38,.38,y,y+.19,-4.35,5.12,'b0b9a0')
for z in [-4.05,-1.22,1.61,4.55]:
    leaf.box(-.38,.32,.2,7.48,z,z+.13,'879d89')
leaf.rod((0,0,-4.71),(0,0,5.52),.36,'788a80')

pump=CoastalPart('pump','barrage',5)
corners=[(-10.5,2.35,5.22),(-10.5,12.05,5.22),(20.9,12.05,5.22),(20.9,7.34,5.22)]
for a,b in zip(corners,corners[1:]):pump.rod(a,b,.69,'a4b3a5',sides=14)
for x in [-9.65,-4,3,10,17.5,20.55]:
    pump.rod((x,12.05,5.22),(x+.24,12.05,5.22),.85,'788f88',sides=14)
for x in [-10.5,20.9]:
    pump.rod((x,11.5,5.22),(x,12.08,5.22),.84,'aeb9a5',sides=14)
for x in [-7.3,15.4]:
    pump.box(x,x+.47,2.32,11.41,4.85,5.55,'73897f')
    pump.box(x-.48,x+.97,2.11,2.52,4.38,6.05,'afb3a1')
pump.rod((-10.5,7.15,4.64),(-10.5,7.15,6.45),1.75,'607c75',sides=20)
pump.rod((-10.5,7.15,6.44),(-10.5,7.15,6.76),1.35,'bd8a53',sides=20)
for i in range(5):
    t=i*2*pi/5
    pump.rod((-10.5+.3*cos(t),7.15+.3*sin(t),6.81),(-10.5+1.06*cos(t+.3),7.15+1.06*sin(t+.3),6.81),.13,'e5c08c',sides=6)
pump.rod((-10.5,7.15,6.74),(-10.5,7.15,6.94),.28,'677f73')
flow=CoastalPart('pump-flow','drainage')
for a,b in [((-10.5,3.2,6.03),(-10.5,5.02,6.03)),((-10.5,9.2,6.03),(-10.5,11.42,6.03)),((20.9,11.38,6.03),(20.9,8.13,6.03))]:
    flow.rod(a,b,.22,'146c5f')
    dy=1 if b[1]>a[1] else -1
    flow.rod((b[0],b[1]-.84*dy,b[2]),(b[0],b[1]+.16*dy,b[2]),.55,'155d55',end=.035)
for x in [-9.5,.5,10.6]:arrow(flow,x,x+8.4,12.05,5.95,'146a59',.84)
grav=CoastalPart('gravity-flow','drainage')
for x in [-23,-9,5,17.6]:arrow(grav,x,x+10.6,0,0,'175f53',.91)
mark=CoastalPart('prior-level','drainage')
for x in range(-30,7,3):mark.box(x,x+1.7,0,.13,7.85,8.08,'e9cc83')

# Ground sampling takes place in a separate continuous soil section, away from the drain.
soil=CoastalPart('investigation-land','studies',context='Park ground section')
for lo,hi,c in [(.08,1.55,'9c8066'),(1.55,3.15,'c2a27c'),(3.15,5.08,'a98c72'),
                 (5.08,7.32,'cfb28b'),(7.32,9.10,'bca485'),(9.10,9.39,'91a174')]:
    soil.section([(-32,lo),(15.8-lo*.69,lo),(15.8-hi*.69,hi),(-32,hi)],-7.95,7.0,c)

# Land rig and offshore works belong to separate states. The marine section is a generic work area.
rig=CoastalPart('rig','studies',8,context='Land investigation')
rig.box(-11,-3.8,9.6,10.53,-2.8,2.8,'717e74')
for z in (-2.3,1.8):
    rig.box(-11.4,-3.4,9.38,9.83,z,z+.64,'525f57')
    for x in (-10.2,-8.1,-6,-4.1):
        rig.rod((x,9.65,z-.035),(x,9.65,z+.63),.43,'5b675d')
for z in (-1.5,1.6):
    for x in (-10.15,-5.1):rig.rod((x,10.50,z),(-7.55,22.1,z*.39),.23,'b89456',sides=7)
    for j in range(5):
        y=11.4+j*1.9;w=(22.1-y)*.216;w2=(22.1-y-1.9)*.216
        rig.rod((-7.55-w,y,z*(1-(y-10.5)*.05)),(-7.55+w2,y+1.9,z*(1-(y+1.9-10.5)*.05)),.12,'c5a45e',sides=6)
rig.rod((-7.55,3.2,.04),(-7.55,22.3,.04),.13,'656f61')
rig.box(-5.75,-3.8,10.5,12.1,-2.15,.05,'bb8b54')

bed=CoastalPart('seabed','works',phase=1,context='Marine preparation')
bed.section([(-32,0),(32,0),(32,1.34),(19,1.22),(0,1.35),(-17,1.25),(-32,1.36)],-8,8,'bda682')
rock=CoastalPart('obstruction','works',phase=1,context='Marine preparation')
for x,y,z,r in [(-5.3,2.3,.4,2.2),(-2.7,1.9,1.3,1.4),(-7.3,1.78,-1.5,1.5)]:boulder(rock,x,y,z,r,'78857e')
grab=CoastalPart('grab','works',phase=1,context='Marine preparation')
grab.box(-17,-6,6.5,7.42,-5,-1.1,'757f70')
grab.box(-16,-12.5,7.42,9.9,-4.6,-1.65,'c8b28a')
grab.rod((-9.1,7.7,-2.5),(-3.85,15.6,-1.8),.22,'9b815b')
grab.rod((-11.7,7.7,-2.6),(-3.85,15.6,-1.8),.12,'a18c6e')
grab.rod((-3.85,15.6,-1.8),(-3.85,4.3,-1.8),.064,'586b69',sides=6)
for dx in (-1,1):grab.rod((-3.85,4.3,-1.8),(-3.85+dx*1.30,2.75,-1.8),.19,'837e6a')
bund=CoastalPart('bund','works',9,2,'Marine preparation')
for center in (-14,12):
    bund.section([(center-4.8,1.2),(center+4.9,1.2),(center+1.0,7.8),(center-1.1,7.8)],-7.4,7.9,'ceae72')
    bund.box(center-1.05,center+.95,7.79,7.95,-7.4,7.9,'dbc491')
    for z in [-6,-3,0,3,6]:
        bund.rod((center+.84,7.92,z),(center+3.9,2.8,z),.075,'b19466',sides=5)
bund.box(-14,12,1.25,6.8,-7.4,-5.5,'c7a56b')
fill=CoastalPart('fill','works',phase=3,context='Marine preparation')
fill.section([(-9.35,1.3),(7.25,1.3),(10.2,5.81),(-12.3,5.81)],-5.5,7.76,'dbc794')
for y,color in [(2.85,'c0a66c'),(4.56,'caaf80')]:
    fill.box(-9.5-(y-1.3)*.62,7.3+(y-1.3)*.62,y,y+.11,7.762,7.80,color)
screen=CoastalPart('screen','environment',10,1,'Marine preparation')
for iz in range(9):
    za=-7.45+iz*1.7; xx=23.25+.22*sin(iz*.8)
    screen.section([(xx-.08,6.7),(xx+.12,6.7),(xx-.53,2.03),(xx-.75,2.03)],za,za+1.69,'598486')
    screen.rod((xx,7.03,za+.10),(xx,7.03,za+1.49),.31,'db9854',sides=9)
    screen.rod((xx,6.72,za),(xx-.58,2.05,za),.075,'405f65',sides=6)

walk=CoastalPart('future-path','future',2,context='2050 waterfront scenario',envisioned=True)
walk.box(11.6,16.7,10.15,10.45,-7.4,3.12,'dbc397')
for z in [-6.5,-4,-1.5,1]:
    walk.box(11.6,16.7,10.451,10.48,z,z+.09,'ab8e68')
    walk.rod((11.75,10.43,z),(11.75,11.78,z),.10,'726f60',sides=6)
walk.rod((11.75,11.75,-7.15),(11.75,11.75,2.8),.10,'827c68',sides=7)
habitat=CoastalPart('habitat','habitat',context='2050 waterfront scenario',envisioned=True)
for j in range(3):
    x=19.08+j*1.95;y=7.8-j*1.65
    habitat.section([(x-1,y-1.35),(x+2.7,y-1.35),(x+2.28,y),(x-.82,y)],-7.6,3.12,'899a7b')
    for k in range(7):
        z=-6.65+k*1.38
        boulder(habitat,x+.95+.45*sin(k),y+.13,z,.45+(k%3)*.17,'70887d')
        for dx in [-.26,.18]:
            habitat.rod((x+.19,y,z+.32),(x+.19+dx,y+.85+(k%2)*.35,z+.32),.12,'77955d',end=.035,sides=5)
route=CoastalPart('concept-route','reservoir',context='Proposed offshore section')
for x0,x1,y in [(-26,-17,4.55),(-12,-3,4.55),(-1,7,4.42),(10,18.1,4.17),(21,29.6,3.34)]:
    arrow(route,x0,x1,y,6.96,'226c5e',.72)

datum=CoastalPart('marine-datum','drawing',phase=1,context='Marine preparation')
for x in range(-31,30,4):
    datum.box(x,x+1.7,6.93,7.04,8.18,8.30,'8db7bc')

for part in coast_parts:
    part.emit()
