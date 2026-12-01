"""Original street, civil bay and cable specimens for the power-r1 exhibit.

Shapes use glTF's visitor-facing X/Y/Z convention. emit() converts the vertices
to Blender's Z-up frame so Blender's normal glTF export restores those axes.
Every role has an identity transform. Its geometry can move independently.
"""
from functools import lru_cache
from math import ceil, cos, pi, radians, sin
from mathutils import Vector
import bmesh


@lru_cache(maxsize=None)
def pigment(hex_color):
    def linear(value):
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4
    return tuple(linear(int(hex_color[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


def colored_material(name, metallic):
    material = mat(name, (1, 1, 1), metallic)
    vertex_color = material.node_tree.nodes.new('ShaderNodeVertexColor')
    vertex_color.layer_name = 'PowerPalette'
    material.node_tree.links.new(vertex_color.outputs['Color'],
                                 material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    return material


class PowerPart:
    def __init__(self, role, stage, number, plate, claim, metal=False):
        self.role, self.stage, self.number = role, stage, number
        self.plate, self.claim, self.metal = plate, claim, metal
        self.vertices, self.faces, self.colors, self.smooth = [], [], [], []

    def solid(self, vertices, faces, color, smooth=()):
        start = len(self.vertices)
        first_face = len(self.faces)
        self.vertices.extend(vertices)
        self.colors.extend([pigment(color)] * len(vertices))
        self.faces.extend(tuple(start + i for i in f) for f in faces)
        self.smooth.extend(first_face + i for i in smooth)

    def deck(self, outline, bottom, top, color):
        """Extrude an X/Z footprint vertically."""
        size = len(outline)
        verts = [(x, y, z) for y in (bottom, top) for x, z in outline]
        walls = [(i, (i+1) % size, (i+1) % size+size, i+size) for i in range(size)]
        self.solid(verts, [tuple(range(size)), tuple(range(size, size*2)), *walls], color)

    def box(self, x0, x1, y0, y1, z0, z1, color):
        self.deck([(x0,z0), (x1,z0), (x1,z1), (x0,z1)], y0, y1, color)

    def bevel_deck(self, x0, x1, y0, y1, z0, z1, bevel, color):
        b = bevel
        self.deck([(x0+b,z0),(x1-b,z0),(x1,z0+b),(x1,z1-b),
                   (x1-b,z1),(x0+b,z1),(x0,z1-b),(x0,z0+b)], y0,y1,color)

    def profile(self, x0, x1, yz, color):
        """Extrude a Y/Z section along the tunnel axis."""
        n = len(yz)
        verts = [(x,y,z) for x in (x0,x1) for y,z in yz]
        faces = [tuple(range(n)), tuple(range(n,n*2))]
        faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
        self.solid(verts, faces, color)

    def rod(self, a, b, radius, color, sides=12, tip_radius=None):
        a,b = Vector(a),Vector(b)
        axis = (b-a).normalized()
        guide = Vector((0,1,0)) if abs(axis.y) < 0.9 else Vector((1,0,0))
        u = axis.cross(guide).normalized()
        v = axis.cross(u)
        ring = [u*cos(i*2*pi/sides) + v*sin(i*2*pi/sides) for i in range(sides)]
        verts = [tuple(center + radius_at_end * offset)
                 for center,radius_at_end in ((a,radius),(b,radius if tip_radius is None else tip_radius))
                 for offset in ring]
        faces = [(i, (i+1)%sides, (i+1)%sides+sides, i+sides) for i in range(sides)]
        self.solid(verts, [*faces,tuple(range(sides)),tuple(range(sides,sides*2))],
                   color, range(sides))

    def arc(self,x0,x1,center_y,inner,outer,start,stop,color,steps=None,center_z=0):
        """Annular prism. At 0 degrees its normal points toward the visitor."""
        steps = steps or max(2,ceil((stop-start)/9))
        angles = [radians(start+(stop-start)*i/steps) for i in range(steps+1)]
        verts = [(x,center_y+r*sin(t),center_z+r*cos(t)) for t in angles
                 for x,r in ((x0,inner),(x0,outer),(x1,outer),(x1,inner))]
        faces = []
        for i in range(steps):
            for side in range(4):
                nxt = (side+1)%4
                faces.append((4*i+side,4*i+nxt,4*(i+1)+nxt,4*(i+1)+side))
        if stop-start < 359.99:
            faces += [(0,1,2,3), tuple(range(steps*4,steps*4+4))]
        rounded = [i*4+j for i in range(steps) for j in (1,3)]
        self.solid(verts,faces,color,rounded)

    def emit(self):
        mesh = bpy.data.meshes.new('power-' + self.role)
        mesh.from_pydata([(x,-z,y) for x,y,z in self.vertices], [], self.faces)
        for i in self.smooth:
            mesh.polygons[i].use_smooth = True
        attr = mesh.color_attributes.new(name='PowerPalette',type='BYTE_COLOR',domain='POINT')
        attr.data.foreach_set('color', [v for rgba in self.colors for v in rgba])
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        obj = bpy.data.objects.new('power-' + self.role,mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(power_metal if self.metal else power_matte)
        obj['role'], obj['drawing_number'], obj['stage'] = self.role, self.number, self.stage
        obj['scale_context'], obj['accuracy_class'] = self.plate, 'schematic'
        references = ['power-drawing', 'power-' + self.claim]
        if self.plate == CIVIL:
            references.extend(power_catalog['stages'][self.stage]['claim_ids'])
        if self.number:
            component = power_catalog['components'][self.number-1]
            obj['component_id'] = component['id']
            references.extend(component['claim_ids'])
        obj['claim_ids'] = list(dict.fromkeys(references))


BASE = 'teaching base'
STREET = 'street comparison'
CIVIL = 'civil teaching bay'
SPECIMEN = 'enlarged cable specimen'
power_catalog = json.loads((ROOT/'content/workflow/power-exhibit.json').read_text())
power_matte = colored_material('power-mineral-and-enamel', 0.04)
power_metal = colored_material('power-worked-metals', 0.34)
power_parts = []


def create(role, stage, number, plate, claim, metal=False):
    part = PowerPart(role,stage,number,plate,claim,metal)
    power_parts.append(part)
    return part


def strata(part, left, right, back, front, height):
    """Several continuous tinted layers give the fictional soil a visible cut edge."""
    x = [left + (right-left)*i/6 for i in range(7)]
    layers = [(0,'846b58'),(.24,'a78969'),(.49,'c3a581'),(.67,'aa8d71'),(.87,'c6ad87'),(1,None)]
    for (h0,color),(h1,_) in zip(layers,layers[1:]):
        def level(h, station):
            bend = (0 if h in (0,1) else 0.34*sin(station*.16+h*2))
            return height*h + bend
        verts = [(sx,level(h,sx),z) for sx in x for h,z in
                 ((h0,back),(h0,front),(h1,front),(h1,back))]
        faces = []
        for i in range(len(x)-1):
            for j in range(4):
                faces.append((4*i+j,4*i+(j+1)%4,4*(i+1)+(j+1)%4,4*(i+1)+j))
        faces += [(0,1,2,3), tuple(range(4*(len(x)-1),4*len(x)))]
        part.solid(verts,faces,color)


base = create('plinth',0,0,BASE,'drawing')
base.bevel_deck(-35,35,-3.5,-.55,-14.5,14.5,1.7,'273b40')
base.bevel_deck(-34.7,34.7,-.55,0,-14.2,14.2,1.5,'3d5155')

# The same kerbs, buildings and street edges remain across both renewal alternatives.
road = create('street-common',0,1,STREET,'street')
road.box(-23,-8,13.42,14,-5,6,'535e60')
road.box(8,23,13.42,14,-5,6,'535e60')
road.box(-8,8,13.42,14,-5,-2.4,'535e60')
road.box(-8,8,13.42,14,4.6,6,'535e60')
infill = create('street-infill',0,1,STREET,'street')
infill.box(-8,8,13.42,14,-2.4,4.6,'535e60')
marks = create('street-markings',0,0,STREET,'street')
for x in (-21,-15,-10,10,15,20):
    marks.box(x,x+1.6,14.01,14.05,-.45,-.23,'e8ddc4')
for z in (-4.58,5.48):
    marks.box(-22.8,22.8,14.01,14.04,z,z+.12,'d6bb79')
street = create('street-context',0,0,STREET,'drawing')
street.box(-23,23,13.4,14.3,-11.4,-5,'cdbb9d')
street.box(-23,23,13.4,14.28,6,7.4,'c9b89a')
for xa,xb,cornice in [(-21,-11,'a76e53'),(-10.65,.2,'77968b'),(.6,10.8,'be9878')]:
    street.box(xa,xb,14.29,20.45,-10.8,-7.7,'deceb0')
    street.box(xa-.12,xb+.12,20.4,20.78,-11,-7.4,cornice)
    street.box(xa+.3,xb-.3,20.78,21.05,-10.7,-8.0,'bfac8b')
    street.box(xa-.18,xb+.18,16.64,16.96,-7.8,-6.05,cornice)
    for j in range(3):
        mid = xa + (j+.5)*(xb-xa)/3
        street.box(mid-.84,mid+.84,17.55,19.52,-7.7,-7.59,'4e6866')
        street.box(mid-.1,mid+.1,17.5,19.57,-7.58,-7.5,'dbcaa9')
        street.box(mid-1.0,mid+1.0,17.43,17.6,-7.75,-7.4,'aa997e')
        street.box(mid-.94,mid+.94,14.31,16.56,-7.7,-7.61,'827e6b')
    for x in (xa+.24,xb-.24):
        street.box(x-.14,x+.14,14.28,16.67,-6.52,-6.2,'efe0bf')

furniture = create('street-furniture',0,0,STREET,'drawing')
for x,scale in [(14.3,1.0),(20.0,.8)]:
    furniture.bevel_deck(x-1.55,x+1.55,14.28,14.68,-9.72,-6.85,.40,'8a8f70')
    furniture.rod((x,14.68,-8.24),(x,18.15,-8.24),.22,'826e52',8,.14)
    for dx,dz,rad,drop,tone in [(0,0,2.15,.15,'738d65'),(-1.22,.30,1.57,.75,'829c70'),(1.0,.6,1.45,.67,'6c875f')]:
        h=18.45*1.0 + .12*scale - drop
        furniture.rod((x+dx,h-.7,-8.24+dz),(x+dx,h+.05,-8.24+dz),.52*scale,tone,9,rad*scale)
        furniture.rod((x+dx,h+.05,-8.24+dz),(x+dx,h+1.42*scale,-8.24+dz),rad*scale,tone,9,.47*scale)
for x in (-21.5,11):
    furniture.rod((x,14.28,-5.8),(x,19.5,-5.8),.13,'526867',9,.09)
    furniture.rod((x,19.45,-5.8),(x,19.65,-4.65),.10,'526867',8)
    furniture.bevel_deck(x-.45,x+.45,19.49,19.78,-4.91,-4.25,.12,'e1d8a5')
# Only material below the opening remains at its bottom in the trench comparison.
trench = create('trench',0,0,STREET,'street')
for x0,x1 in [(-23,-8),(8,23)]:
    strata(trench,x0,x1,-11.4,7.4,13.42)
strata(trench,-8,8,-11.4,-2.4,13.42)
strata(trench,-8,8,4.6,7.4,13.42)
strata(trench,-8,8,-2.4,4.6,10.7)
trench.rod((-8,11.03,1.7),(8,11.03,1.7),.33,'535c5d',12)
barriers=create('barriers',0,0,STREET,'street')
for z in (-2.92,5.03):
    for x in (-6,-1.8,2.4,6.5):
        barriers.bevel_deck(x-.33,x+.33,14.0,14.18,z-.44,z+.44,.08,'525f5e')
        barriers.box(x-.13,x+.13,14.15,15.54,z-.12,z+.12,'c07942')
    for x0,x1 in [(-6,-1.8),(-1.8,2.4),(2.4,6.5)]:
        barriers.box(x0,x1,14.96,15.34,z-.1,z+.1,'e3a366')
        barriers.box(x0+1.1,x0+2.6,14.96,15.35,z-.12,z+.12,'f3e5c3')
bank=create('street-bank',0,0,STREET,'drawing')
strata(bank,-23,23,-11.4,-5.8,13.42)
uncut=create('uncut-ground',0,0,CIVIL,'ground')
strata(uncut,-23,23,-11.4,7.4,13.42)
face=create('ground-face',1,0,CIVIL,'ground')
strata(face,9.65,18.5,-8.6,-3.8,12.6)

CENTER = 6.2
def polar(radius, degrees):
    angle = radians(degrees)
    return CENTER + radius*sin(angle), radius*cos(angle)


# A cut-away, double-banded shield stops behind the disc. The gaps in the head
# remain open to its dark interior, so the head reads as a machine face.
shield = create('shield',1,0,CIVIL,'bore',True)
shield.arc(-.45,8.42,CENTER,4.72,5.25,0,360,'537578',48)
for x0,x1 in [(-.50,-.16),(1.0,1.29),(7.52,7.85)]:
    shield.arc(x0,x1,CENTER,5.20,5.35,0,360,'96aaa0',48)
for angle in [20,53,83,119,154,188,221,254,286,322]:
    y,z=polar(5.27,angle)
    shield.rod((2.0,y,z),(6.92,y,z),.075,'82978e',6)
shield.rod((7.65,CENTER,0),(8.10,CENTER,0),4.68,'354c50',40)
shield.rod((7.97,CENTER,0),(8.49,CENTER,0),1.62,'748c83',24)
cutter=create('cutter',1,2,CIVIL,'bore',True)
cutter.arc(8.36,9.04,CENTER,4.30,5.12,0,360,'ab804d',48)
cutter.arc(9.04,9.15,CENTER,4.69,5.06,0,360,'cba36a',48)
for index in range(6):
    theta = index*60+3
    cutter.profile(8.50,9.10,[polar(.95,theta-20),polar(4.63,theta-6),
                              polar(4.62,theta+8),polar(1.15,theta+18)],'bc925c')
cutter.rod((8.44,CENTER,0),(9.24,CENTER,0),1.51,'a77a47',24)
cutter.rod((9.23,CENTER,0),(9.39,CENTER,0),1.06,'d5b47a',24)
cutter.rod((9.39,CENTER,0),(9.48,CENTER,0),.55,'617e77',12)
tools_head=create('cutter-tools',1,2,CIVIL,'bore',True)
for index in range(6):
    for radius,off,size in [(2.35,-.4,.32),(3.48,1,.37),(4.75,14,.28)]:
        theta=index*60+3+off
        tools_head.profile(9.09,9.43,
                           [polar(radius-size,theta-5),polar(radius+size,theta-4),
                            polar(radius+size,theta+4),polar(radius-size,theta+6)],'d6d6bd')

# The complete annulus and the separate open ring are on different planes.
# The 52-degree seating gap is the exact negative space of the movable wedge.
concrete_palette = ['b5b5a1','c4c0aa','a7afa1','c0bdab','b2b5a3','c9c4ad']
finished = create('ring',2,4,CIVIL,'ring')
for index in range(6):
    start = 12+index*60
    finished.arc(-11.75,-9.25,CENTER,4.95,5.85,start+.20,start+59.8,concrete_palette[index])
    y,z=polar(5.41,start+28)
    finished.rod((-9.26,y,z),(-9.20,y,z),.15,'7d8b82',10)
    finished.rod((-9.20,y,z),(-9.16,y,z),.075,'a8ac9c',7)
open_ring = create('ring-open',2,0,CIVIL,'ring')
for i in range(5):
    start=71+i*(308/5)
    stop=start+308/5
    open_ring.arc(-5.25,-2.75,CENTER,4.95,5.85,start+.18,stop-.18,concrete_palette[i])
    y,z=polar(5.40,(start+stop)/2)
    open_ring.rod((-2.76,y,z),(-2.70,y,z),.14,'879285',9)
segment=create('segment',2,3,CIVIL,'ring')
segment.arc(-5.25,-2.75,CENTER,4.95,5.85,19.20,70.80,'cda776',8)
for theta in [29,61]:
    y,z=polar(5.40,theta)
    segment.rod((-2.76,y,z),(-2.70,y,z),.14,'89795d',9)
segment.arc(-4.22,-3.96,CENTER,5.84,5.872,30,60,'e2c28c',5)

# The fitted section is cut away on the near side, exposing the load path from
# cable to folded shelf to lining. The earlier whole ring stays visible in it.
shell_part=create('bay-shell',3,0,CIVIL,'ring')
for i,(xa,xb) in enumerate([(-16.8,-14.45),(-14.45,-11.75),(-9.25,-5.5),(-5.5,-1.7),
                            (-1.7,2.1),(2.1,5.9),(5.9,9.7),(9.7,13.5),(13.5,16.8)]):
    # Stagger circumferential joints in adjacent rows.
    breaks = [88,135,194,253,306] if i%2 else [88,112,171,230,285,306]
    for j,(a,b) in enumerate(zip(breaks,breaks[1:])):
        shell_part.arc(xa+.045,xb-.045,CENTER,4.98,5.82,a+.18,b-.18,
                       concrete_palette[(i+j)%len(concrete_palette)])
shell_part.bevel_deck(-16.6,16.6,.85,1.33,-2.88,2.65,.27,'7d8e87')
bracket=create('brackets',3,5,CIVIL,'support',True)
for x in (-7.30,0,7.30,13.55):
    bracket.bevel_deck(x-.51,x+.51,3.15,5.8,-4.97,-4.60,.06,'617975')
    bracket.bevel_deck(x-.48,x+.48,4.29,4.63,-4.77,-1.30,.10,'8d9b8f')
    bracket.profile(x-.11,x+.11,[(3.25,-4.62),(4.32,-4.62),(4.32,-1.68)],'708a83')
    bracket.box(x-.42,x+.42,4.57,4.89,-1.48,-1.28,'81928b')
    for y in (3.46,5.46):
        bracket.rod((x,y,-4.61),(x,y,-4.50),.15,'b3b5a0',7)

old_cable = create('cable-installed',3,0,CIVIL,'renewal')
new_cable = create('cable-replacement',3,0,CIVIL,'renewal')
for part,tone,band in [(old_cable,'455864','6c7d7e'),(new_cable,'34796e','e5ce92')]:
    part.rod((-16.15,5.36,-2.25),(17.25,5.36,-2.25),.74,tone,24)
    part.rod((17.23,5.36,-2.25),(17.34,5.36,-2.25),.70,'a9a48d',24)
    part.rod((17.34,5.36,-2.25),(17.37,5.36,-2.25),.36,'b48157',16)
    for x in (-12,-2.8,6,14.8):
        part.rod((x,5.36,-2.25),(x+.22,5.36,-2.25),.775,band,20)
        if part is new_cable:
            part.rod((x+.47,5.36,-2.25),(x+.71,5.36,-2.25),.80,band,20)
bay_detail=create('bay-detail',3,0,CIVIL,'drawing')
for x in (-15,-10,-5,0,5,10,15):
    bay_detail.box(x-.035,x+.035,1.328,1.35,-2.35,2.42,'586f6b')
bay_detail.box(-16.2,16.2,1.332,1.36,1.92,2.09,'bead78')

# Three concentric materials form one original, enlarged cable cutback. Overlap
# the sleeves along X so the separate layers meet in the section and in assembly.
core=create('spec-core',0,6,SPECIMEN,'cable',True)
strands=[(0,0)]
for count,rad,offset in [(6,.72,0),(12,1.39,15)]:
    for i in range(count):
        theta=radians(offset+i*360/count)
        strands.append((rad*sin(theta),rad*cos(theta)))
for i,(y,z) in enumerate(strands):
    x_tip=15.56+.18*cos(i*2.14)
    tone=('bf8558','d39764','c88d5b','d39a6a','ad7550')[i%5]
    core.rod((-4.65,CENTER+y,z),(x_tip,CENTER+y,z),.375,tone,10)
    core.rod((x_tip,CENTER+y,z),(x_tip+.055,CENTER+y,z),.342,'e0ab77',10)
insulation=create('spec-insulation',0,7,SPECIMEN,'cable')
insulation.arc(-18.2,7.48,CENTER,1.76,3.28,0,360,'e3d8b8',64)
insulation.arc(7.48,7.66,CENTER,1.76,3.26,0,360,'eee4c8',64)
jacket=create('spec-jacket',0,8,SPECIMEN,'cable')
jacket.arc(-18.6,-4.42,CENTER,3.28,4.32,0,360,'3e5a5c',64)
jacket.arc(-4.47,-4.31,CENTER,3.28,4.35,0,360,'70817a',64)
for x in (-17.62,-16.90,-16.18):
    jacket.arc(x,x+.13,CENTER,4.30,4.37,0,360,'607774',48)
# A simple pair of plinth-mounted V-blocks identifies this as a separate display.
stands=create('spec-stands',0,0,SPECIMEN,'drawing')
for x,y0,z0 in [(-13,2.07,2.00),(2.5,3.12,1.50)]:
    stands.bevel_deck(x-1.85,x+1.85,.02,.42,-3.55,3.55,.43,'89918a')
    stands.profile(x-1.24,x+1.24,[(.42,-3.05),(.42,3.05),(y0+.9,z0+.48),
                    (y0,z0-.48),(y0-.21,0),(y0,-z0+.48),(y0+.9,-z0-.48)],'6a7f7b')

for power_part in power_parts:
    power_part.emit()
