"""Original architectural teaching model. Author coordinates are the visitor’s glTF axes:
X increases north-to-south, Y is up, and the bay is on the positive-Z side of the towers.
The local teaching assembly is enlarged independently of the hotel. Nothing here is site CAD.
"""
from functools import lru_cache
from math import sin, cos, pi
from mathutils import Vector

mbs_catalog = json.loads((ROOT / 'content/workflow/mbs-exhibit.json').read_text())
mbs_parts = []
mbs_material = mat('MBS architectural palette', (1, 1, 1))
colours = mbs_material.node_tree.nodes.new('ShaderNodeVertexColor')
colours.layer_name = 'Architectural colours'
mbs_material.node_tree.links.new(colours.outputs['Color'], mbs_material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])


@lru_cache(maxsize=None)
def linear_tint(code):
    channels = [int(code[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c+.055)/1.055)**2.4 for c in channels) + (1,)


class Part:
    def __init__(self, role, stage, number, claim, anchor=None, shift=None, trace=0):
        self.role, self.stage, self.number, self.claim = role, stage, number, claim
        self.anchor, self.shift, self.trace = anchor, shift, trace
        self.vertices, self.target, self.colours, self.faces = [], [], [], []
        self.flex = False
        mbs_parts.append(self)

    def solid(self, verts, faces, tint, moved=None):
        start=len(self.vertices)
        self.vertices.extend(verts)
        self.target.extend(moved if moved is not None else verts)
        self.flex |= moved is not None
        self.faces.extend(tuple(start+i for i in face) for face in faces)
        self.colours.extend([linear_tint(tint)]*len(verts))

    def face(self, points, tint):
        self.solid(points, [tuple(range(len(points)))], tint)

    def section(self, xy, back, front, tint, after=None):
        n=len(xy)
        pts=[(x,y,z) for z in (back,front) for x,y in xy]
        moved=[(x,y,z) for z in (back,front) for x,y in after] if after is not None else None
        faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
        faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
        self.solid(pts,faces,tint,moved)

    def box(self,x0,x1,y0,y1,z0,z1,tint):
        self.section([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,tint)

    def rod(self,a,b,r,tint,end=None,sides=8):
        a,b=Vector(a),Vector(b)
        axis=(b-a).normalized()
        u=axis.cross(Vector((0,1,0)) if abs(axis.y)<.93 else Vector((1,0,0))).normalized()
        v=axis.cross(u)
        rim=[u*cos(2*pi*i/sides)+v*sin(2*pi*i/sides) for i in range(sides)]
        pts=[tuple(o+f*t) for o,f in ((a,r),(b,r if end is None else end)) for t in rim]
        faces=[tuple(reversed(range(sides))),tuple(range(sides,2*sides))]
        faces.extend((i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides))
        self.solid(pts,faces,tint)

    def emit(self):
        def blender(p):
            return p[0],-p[2],p[1]
        mesh=bpy.data.meshes.new('mbs-'+self.role)
        mesh.from_pydata([blender(v) for v in self.vertices],[],self.faces)
        colour=mesh.color_attributes.new(name='Architectural colours',type='BYTE_COLOR',domain='POINT')
        colour.data.foreach_set('color',[c for tint in self.colours for c in tint])
        mesh.materials.append(mbs_material)
        mesh.update()
        obj=bpy.data.objects.new('mbs-'+self.role,mesh)
        bpy.context.collection.objects.link(obj)
        if self.flex:
            obj.shape_key_add(name='Basis')
            target=obj.shape_key_add(name='relative movement')
            target.data.foreach_set('co',[c for p in self.target for c in blender(p)])
            target.value=0.0
            obj.active_shape_key_index=0
        obj['role'],obj['stage'],obj['drawing_number']=self.role,self.stage,self.number
        obj['scale_context']=['Bayfront landmark','enlarged bridge bearing','enlarged pool joint','construction or local workshop','overflow inspection'][self.stage]
        obj['accuracy_class']='schematic'
        obj['pose_kind']='morph' if self.flex else ('translate' if self.shift else 'fixed')
        if self.anchor is not None: obj['drawing_anchor']=self.anchor
        if self.shift: obj['motion_delta']=self.shift
        if self.trace: obj['roof_part']=self.trace
        if self.role=='lift-section': obj['scale_context']='steel lift in the landmark frame'
        if self.role.startswith('workshop-'): obj['scale_context']='local joint test assembly'
        evidence=['mbs-drawing','mbs-'+self.claim]
        if self.number:
            component=mbs_catalog['components'][self.number-1]
            obj['component_id']=component['id']
            evidence.extend(component['claim_ids'])
        obj['claim_ids']=list(dict.fromkeys(evidence))


stone='d9cdad'
cream='eae0c7'
bronze='b48251'
gunmetal='344b51'
teal='5b8b88'
copper='df8753'
water_blue='67c9ce'
joints='b85437'
bright='ffe9ab'

# A cut model of the waterfront gives the building a scale and a definite bay side.
shore=Part('waterfront',0,0,'place')
shore.section([(-34.5,-3.5),(34.5,-3.5),(35,-3),(35,-.32),(-35,-.32),(-35,-3)],-9,11,'405356')
shore.box(-34.9,34.9,-.32,-.14,-8.9,10.9,'b7ab8b')
shore.box(-34.8,34.8,-.14,.04,-8.8,6.2,'c6bb9e')
shore.box(-34.8,34.8,-.13,-.01,6.2,10.8,'377f86')
shore.box(-34.8,34.8,.04,.18,5.85,6.30,'d8d4c0')
for x in range(-32,34,3):
    shore.box(x,x+.035,.04,.062,2.8,5.82,'9e9b88')
for i in range(23):
    x=-33+(i*9.37)%63
    z=6.65+(i*.62)%3.3
    shore.box(x,x+.66+(i%3)*.27,-.006,.002,z,z+.055,'72b1af')

# Tower wings have a curved east profile. The three atria narrow progressively to the north.
def wing_point(cx, splay, wing, side, t):
    east=(1-t)**1.8
    centre=-.49+(.18*t) if wing=='bay' else -1.45-splay*east
    cx=cx+(0.14*east if wing=='bay' else -.36*splay*east) + (-.52 if wing=='east' else .45)
    half=3.74+.60*t
    return cx+side*half, centre, (1.22 if wing=='bay' else 1.08)

def tower(part,cx,splay):
    for wing in ('east','bay'):
        # Glass walls have their own rhythm of horizontal slab edges and vertical bays.
        def point(u,t,front=1):
            xi,zc,thick=wing_point(cx,splay,wing,u,t)
            return (xi,.37+30.45*t,zc+front*thick+u*.29)
        for j in range(18):
            t0=j/18;t1=(j+1)/18
            for jside in (-1,1):
                front=jside
                for col in range(6):
                    u=-1+col/3;v=u+1/3
                    shades=('6e98a5','81a5ae','698d9a','94afb1','90abb2','749ca7')
                    if front==-1: shades=('6b858d','80969b','738e96','839a9d','718a92','718994')
                    tint=shades[(col+j//4+(2 if wing=='east' else 0))%6]
                    pts=[point(u,t0,front),point(v,t0,front),point(v,t1,front),point(u,t1,front)]
                    part.face(pts if front==1 else list(reversed(pts)),tint)
                part.face([point(-1,t1-.007,front*1.012),point(1,t1-.007,front*1.012),point(1,t1,front*1.012),point(-1,t1,front*1.012)][::front],'d4d1bc' if wing=='bay' else 'bec4b7')
                if front==1:
                    for offset in ((1/3,2/3) if wing=='bay' else (.5,)):
                        t=t0+offset/18
                        part.face([point(-1,t-.0018,1.016),point(1,t-.0018,1.016),point(1,t,1.016),point(-1,t,1.016)],'a8bbc0')
            for side in (-1,1):
                part.face([point(side,t0,-1),point(side,t1,-1),point(side,t1,1),point(side,t0,1)][::side],'b5b8aa')
        # Continuous pale end fins and vertical curtainwall mullions.
        for u in (-.99,-.66,-.33,0,.33,.66,.99):
            width=.018 if abs(u)>.95 else .0075
            for j in range(4):
                t0=j/4;t1=(j+1)/4
                part.face([point(u-width,t0,1.027),point(u+width,t0,1.027),point(u+width,t1,1.027),point(u-width,t1,1.027)],'dfd9c4')
        part.face([point(-1,1,-1),point(-1,1,1),point(1,1,1),point(1,1,-1)],'d0c6ae')
    # Steel and glazing at the atrium entrance retain a visible opening underneath.
    part.box(cx-3.45,cx+3.45,7.0,7.22,-2.5,.72,'9d9f90')
    for j in range(3):
        x=cx-2.8+j*2.6
        part.rod((x,.4,-2.0),(x+.40,6.85,-1.28),.12,'b4a990',sides=5)

for role,cx,splay in [('tower-3',-15.25,1.4),('tower-2',1.05,3.3),('tower-1',18.4,5.7)]:
    tower(Part(role,0,1,'architecture',[cx,17,1.08]),cx,splay)

atrium=Part('atrium',0,0,'architecture')
for a,b in [(-11.2,-3.2),(5.5,14.1)]:
    atrium.box(a,b,.12,1.0,-3.0,.45,'a59a84')
    for i in range(5):
        x=a+(b-a)*i/4
        atrium.rod((x,1.0,.65),(x,3.1,-.8),.08,'c5c4ad',sides=5)
    atrium.box(a,b,2.94,3.12,-1.65,-.4,'a2bcc0')
    atrium.box(a,b,.25,.44,.6,1.10,'ddcfb2')

profiles=[(-31.15,.26,-.15),(-30.25,1.21,.00),(-27.0,2.34,.17),(-22.5,3.05,.22),(-19.5,3.48,.25),(-11,3.72,.20),(-3.7,3.76,.06),(6.2,3.78,-.06),(13.3,3.62,-.13),(22.1,3.12,-.2),(25.5,2.48,-.27),(26.9,1.52,-.32),(27.3,.35,-.35)]
def outline(x):
    for (a,r,c),(b,s,d) in zip(profiles,profiles[1:]):
        if x<=b+.0001:
            t=(x-a)/(b-a)
            return r+(s-r)*t,c+(d-c)*t
    return profiles[-1][1:]

def roof_quads(part,a,b,low,high,frac0,frac1,cs):
    xs=[a]+[x for x,_,_ in profiles if a<x<b]+[b]
    for x0,x1 in zip(xs,xs[1:]):
        r,c=outline(x0);s,d=outline(x1)
        f=lambda x,y,z:(x,y,z)
        verts=[f(x0,low,c-r*frac0),f(x1,low,d-s*frac0),f(x1,low,d+s*frac0),f(x0,low,c+r*frac0),f(x0,high,c-r*frac1),f(x1,high,d-s*frac1),f(x1,high,d+s*frac1),f(x0,high,c+r*frac1)]
        for face,tint in zip([(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],cs):
            part.face([verts[n] for n in face],tint)

def truss(part,a,b,y,depth=2.05):
    for z in (-2.05,2.05):
        part.box(a,b,y,y+.19,z-.13,z+.13,'809797')
        part.box(a,b,y+depth-.22,y+depth,z-.15,z+.15,'c1c1af')
        for i in range(5):
            x=a+(b-a)*i/5
            right=a+(b-a)*(i+1)/5
            bottom=y+.14;top=y+depth-.15
            part.rod((x,bottom if i%2==0 else top,z),(right,top if i%2==0 else bottom,z),.15,'bd9e71',sides=5)
        for x in (a,b):
            part.rod((x,y+.18,z),(x,y+depth-.18,z),.14,'a0aca1',sides=5)
    for i in range(5):
        x=a+(b-a)*i/4
        part.box(x-.10,x+.10,y+depth-.2,y+depth,-2.07,2.07,'7d9291')

def roof(part,a,b,kind):
    if kind=='bridge':truss(part,a,b,30.66)
    else:
        low=30.88 if kind=='cantilever' else 30.59
        roof_quads(part,a,b,low,32.44,.57,.94,['718787','bfc7b5','8d9d9a','a0a89d','a0b1ac','bdbfae'])
        if kind=='cantilever':
            for z in (-.86,.86):
                part.section([(a+.25,32.02),(b,30.42),(b,32.20),(a+.25,32.48)],z-.16,z+.16,'657c7a')
    roof_quads(part,a,b,32.42,32.72,.94,1,['758988','d1cfb8','c0c5b3','c2c4b0','cbcdba','c2c4b0'])
    roof_quads(part,a,b,32.72,32.89,1,1,['b4b4a4','d5cca6','d4caaa','dbd2c4','e2d7bd','d0cbbc'])
    for sign in (-1,1):
        xs=[a]+[x for x,_,_ in profiles if a<x<b]+[b]
        for x0,x1 in zip(xs,xs[1:]):
            r,c=outline(x0);s,d=outline(x1)
            part.rod((x0,33.16,c+sign*r*.96),(x1,33.16,d+sign*s*.96),.055,'d8cfac',sides=5)
        for i in range(int((b-a)/1.9)+1):
            x=a+(b-a)*i/max(1,int((b-a)/1.9));r,c=outline(x)
            part.rod((x,32.87,c+sign*r*.96),(x,33.17,c+sign*r*.96),.041,'9ba6a0',sides=4)

for name,a,b,kind,num,trace in [('north-cantilever',-31.15,-19.5,'cantilever',3,1),('roof-t3',-19.5,-11,'tower',0,1),('north-bridge',-11,-3.7,'bridge',2,2),('roof-t2',-3.7,6.2,'tower',0,3),('south-bridge',6.2,13.3,'bridge',2,4),('roof-t1',13.3,27.3,'tower',0,5)]:
    role=Part(name,0,num,'plates',[(a+b)/2,32.06,2.07] if num else None,trace=trace)
    roof(role,a,b,kind)

roof_pool=Part('sky-pool',0,5,'pool',[.5,33.0,2.2])
roof_pool.box(-9.95,13.72,32.88,33.03,.60,3.25,'eee4c6')
roof_pool.box(-9.74,13.52,33.025,33.07,.79,3.11,'239fae')
for i in range(11):
    x=-9.3+i*2.05
    roof_pool.box(x,x+.66,33.071,33.084,1.05+(i%3)*.39,1.10+(i%3)*.39,'a4e4da')
for x in (-3.45,6.1):
    roof_pool.box(x,x+.13,33.075,33.10,.79,3.11,'c6dbcb')

garden=Part('sky-gardens',0,0,'use')
def tree(p,x,y,z,r):
    p.rod((x,y,z),(x+.06,y+r*1.55,z),r*.13,'997c5b',end=r*.09,sides=5)
    for i,(c,h,rad) in enumerate([('577e62',1.35,1),('93a879',1.72,.82)]):
        p.rod((x+.06,y+r*h,z),(x+.12,y+r*(h+.68),z),r*rad,c,end=r*.32,sides=7)
def palm(p,x,y,z,r,angle):
    p.rod((x,y,z),(x+.10,y+2.25*r,z-.08),.107*r,'9b805b',end=.082*r,sides=6)
    for j in range(7):
        a=angle+2*pi*j/7
        dx,dz=cos(a)*r,sin(a)*r
        cx,cy,cz=x+.10,y+2.25*r,z-.08
        p.solid([(cx,cy,cz),(cx+.54*dx-.18*dz,cy+.25*r,cz+.54*dz+.18*dx),
                 (cx+.69*dx,cy+.39*r,cz+.69*dz),(cx+1.28*dx,cy-.21*r,cz+1.28*dz),
                 (cx+.54*dx+.18*dz,cy+.25*r,cz+.54*dz-.18*dx)],
                [(0,1,2),(1,3,2),(2,3,4),(0,2,4)],'749a69' if j%2 else '9da974')

for i in range(20):
    x=-20.7+2.26*i; z=-1.63+.16*(i%3); radius=.52+((i*3)%7)*.049
    garden.box(x-.56,x+.58,32.91,33.03,z-.56,z+.56,'89965d')
    if i%3==1: palm(garden,x,33.01,z,radius*1.15,i*.6)
    else: tree(garden,x,33.01,z,radius)
for x in (-24.3,-22.3,17.8,20.2,22.35):
    tree(garden,x,32.94,.51,.52)
for x in (-16.8,-.15,17.45):
    garden.box(x-1.13,x+1.13,32.9,33.87,-1.0,.08,'92abb0')
    garden.box(x-1.3,x+1.3,33.87,34.04,-1.12,.18,'d2cabb')

# Full-width specimen base. Its facets ground the cutaway without adding a title to the geometry.
bench=Part('sample-base',1,0,'drawing')
bench.section([(-13.6,-.15),(13.6,-.15),(14,.20),(14,.57),(-14,.57),(-14,.20)],-4.15,4.15,'647879')
bench.box(-13.8,13.8,.57,.70,-4.0,4.0,'b6b19b')
bench.box(-13.75,13.75,.71,.735,3.63,3.72,'d8c494')

# Bridge end. Upper and lower contact planes share y=4.78 at all positions.
seat=Part('bearing-seat',1,4,'bearing',[0,4.78,2.18],[4,0,0])
seat.section([(-2.25,.70),(2.25,.70),(2.4,2.83),(3.53,3.42),(3.53,3.88),(-3.53,3.88),(-3.53,3.42),(-2.4,2.83)],-2.02,2.02,'c4bba0')
seat.box(-3.79,3.79,3.88,4.10,-2.17,2.17,'6f817d')
seat.box(-3.79,3.79,4.10,4.48,-2.13,2.13,'b99067')
seat.box(-3.79,3.79,4.48,4.78,-2.10,2.10,'749b96')
seat.box(-.12,.12,4.03,4.76,2.132,2.173,bright)
for x in (-2.90,-1.8,1.8,2.90):
    seat.rod((x,3.88,1.80),(x,4.01,1.80),.17,'5f706e',sides=6)
upper=Part('bearing-upper',1,4,'bearing',[0,4.78,2.18])
upper.box(-4.85,4.85,4.78,5.04,-2.10,2.10,'a9b9b0')
upper.box(-4.5,4.62,5.04,5.34,-2.13,2.13,'496a72')
upper.box(-.12,.12,4.80,5.36,2.132,2.173,bright)
span=Part('bearing-span',1,2,'plates',[-6.8,6.73,1.65])
span.box(-12.6,4.65,5.34,5.64,-2.32,2.32,'768b88')
for z in (-1.70,1.70):
    for i in range(5):
        ax=-12.2+i*3.28;bx=ax+3.28
        bottom,top=5.60,7.61
        span.rod((ax,bottom if i%2==0 else top,z),(bx,top if i%2==0 else bottom,z),.22,'c8a47a',sides=6)
    for xx in (-12.2,-5.64,.92,4.20):
        span.rod((xx,5.54,z),(xx,7.69,z),.19,'758a85',sides=6)
span.box(-12.65,4.70,7.55,7.89,-2.31,2.31,'7e9290')
span.box(-12.85,4.90,7.89,8.19,-2.48,2.48,'d9cfb2')
span.box(-12.85,4.90,8.19,8.26,-2.48,2.48,'ad987d')
weight=Part('weight-arrow',1,0,'bearing')
# The fixed load stays above the overlapping faces throughout the enlarged travel.
arrow_outline=[(1.30,11.48),(1.70,11.48),(1.70,9.55),(2.26,9.55),(1.50,8.47),(.74,9.55),(1.30,9.55)]
weight.section(arrow_outline[::-1],.08,.41,'e6ae6f')


def make_shell(part,left,right,floor,rim,extent,terminal,workshop=False):
    """An open-front teaching cut. Outer rims and mounting flanges remain physically distinct."""
    back,front=-extent,extent
    metal='9bada9' if not workshop else '969e96'
    part.box(left,right,floor-.45,floor,back,front,metal)
    part.box(left,right,floor-.39,floor-.18,front,front+.04,'d9d6bb')
    part.box(left,right,floor,rim,back,back+.18,metal)
    part.box(left,right,rim,rim+.11,back-.09,back+.26,'e0dcc7')
    x0,x1=(left,left+.20) if terminal=='left' else (right-.20,right)
    part.box(x0,x1,floor,rim,back,front,'b1c0b7')
    part.box(x0-.08,x1+.08,rim,rim+.10,back,front,'d7cfb7')
    # Exposed stiffener returns below the cut edge, along the floor of each stainless shell.
    for x in [left+.32,right-.32,(left+right)/2]:
        part.section([(x-.22,floor-.47),(x+.22,floor-.47),(x+.11,floor-1.04),(x-.09,floor-1.04)],back+.12,front-.08,'758b88')

def seam(parts,half,travel,floor,rim,depth,rest_dip,test_dip,length,backwall=True):
    seal,wet=parts
    steps=16
    ts=[i/steps for i in range(steps+1)]
    def line(t,shift):
        dip=test_dip if shift else rest_dip
        return (-half+(2*half+travel*shift)*t, floor-dip*sin(pi*t)**2)
    start=[line(t,0) for t in ts]
    end=[line(t,1) for t in ts]
    def profile(r,thick):
        return [(x,y-thick) for x,y in r]+list(reversed(r))
    shell_thick=.24
    seal.section(profile(start,shell_thick),-depth,depth+.015,joints,profile(end,shell_thick))
    seal.section(profile(start,.055),depth+.016,depth+.064,'efaf75',profile(end,.055))
    # The surface, wet cut face and compliant base share mesh vertices. The right shore
    # and central connector deform with the shell; the entire waterline remains level.
    def waterpoints(shift):
        l=[(length[0]+.20,floor)]+(end if shift else start)+[(length[1]-.20+travel*shift,floor)]
        return [(x,y,z) for x,y in l for y,z in [(y,-depth+.19),(y,depth-.065),(rim-.13,depth-.065),(rim-.13,-depth+.19)]]
    base,morph=waterpoints(0),waterpoints(1)
    for i in range(len(base)//4-1):
        a=i*4; b=a+4
        for idx,tint in [([a,a+1,b+1,b],'619fa0'),([a+1,b+1,b+2,a+2],'68bfc3'),([a+2,b+2,b+3,a+3],'8cd7cf'),([a+3,b+3,b,a],'53abb0')]:
            wet.solid([base[j] for j in idx],[(0,1,2,3)],tint,[morph[j] for j in idx])
    # Thin integrated surface band makes the uninterrupted water level readable from the front.
    x0,x1=length[0]+.21,length[1]-.21
    rib=[(x0,rim-.17),(x1,rim-.17),(x1,rim-.13),(x0,rim-.13)]
    after=[(x0,rim-.17),(x1+travel,rim-.17),(x1+travel,rim-.13),(x0,rim-.13)]
    wet.section(rib,depth-.064,depth-.035,'b5eee3',after)
    if backwall:
        # A fold in the back wall closes the loop in depth as the teaching joint opens.
        seal.section([(-half,floor),(half,floor),(half,rim),(-half,rim)],-depth-.015,-depth+.135,
                     'ac6e4c',[(-half,floor),(half+travel,floor),(half+travel,rim),(-half,rim)])

left=Part('pool-left',2,5,'pool',[-5.6,3.03,2.80])
right=Part('pool-right',2,5,'pool',[5.7,3.03,2.80],[3,0,0])
make_shell(left,-9.8,-.9,3.22,6.02,2.80,'left')
make_shell(right,.9,8.25,3.22,6.02,2.80,'right')
seal=Part('pool-seal',2,6,'pool',[0,2.13,2.865])
wet=Part('pool-water',2,0,'pool')
seam((seal,wet),.9,3,3.22,6.02,2.80,1.02,.54,(-9.8,8.25))
datum=Part('pool-datum',2,0,'drawing')
for y in (.83,1.18,1.53,1.88):
    datum.box(.86,.94,y,y+.19,2.84,2.90,'f4cf88')
datum.box(.42,1.38,.72,.80,2.74,3.03,'88765e')

# The lifting section uses the same roof-gap span and support coordinates as the skyline.
lift=Part('lift-section',3,7,'construction',[9.75,2.45,2.12],[0,29.62,0])
truss(lift,6.20,13.30,1.04)
for z in (-1.7,1.7):
    for x in (6.62,12.88):
        lift.rod((x,2.98,z),(x,3.22,z),.19,'d99a62',sides=6)
rig=Part('lift-gantry',3,0,'construction')
# The two gantry frames bear on the completed tower-top portions on either side of the gap.
for x in (5.65,13.85):
    for z in (-1.72,1.72):
        rig.box(x-.35,x+.35,32.89,33.06,z-.34,z+.34,'657d74')
        rig.box(x-.16,x+.16,33.06,36.35,z-.15,z+.15,'ac825b')
    rig.box(x-.18,x+.18,36.35,36.72,-1.93,1.93,'ceb28a')
for z in (-1.72,1.72):
    rig.box(5.46,14.03,36.34,36.65,z-.13,z+.13,'8c9c91')
lines=Part('lift-lines',3,0,'construction')
for x in (6.65,12.85):
    for z in (-1.7,1.7):
        verts=[(x+dx,y,z+dz) for y in (3.22,36.38) for dx,dz in [(-.035,-.035),(.035,-.035),(.035,.035),(-.035,.035)]]
        moved=[(a,y+29.62 if y<4 else y,c) for a,y,c in verts]
        faces=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
        lines.solid(verts,faces,'746d60',moved)

work_frame=Part('workshop-rig',3,8,'test',[0,1.35,2.28])
work_frame.box(-8.05,8.05,.2,.52,-3.1,3.1,'566963')
for z in (-2.45,2.45):
    work_frame.box(-7.85,7.85,1.35,1.65,z-.13,z+.13,'9b7758')
    for x in (-6.7,-2.38,2.38,6.7):
        work_frame.rod((x,.51,z),(x,1.53,z),.15,'8e8170',sides=6)
for x in (-6.7,-2.38,2.38,6.7):
    work_frame.box(x-.13,x+.13,1.35,1.65,-2.5,2.5,'6f7f76')
test_l=Part('workshop-fixed',3,8,'test',[-2.9,3.55,2.20])
test_r=Part('workshop-moving',3,8,'test',[2.85,3.55,2.20],[1.65,0,0])
make_shell(test_l,-6.2,-.56,2.73,4.7,2.15,'left',True)
make_shell(test_r,.56,5.1,2.73,4.7,2.15,'right',True)
for obj, xs in [(test_l,[-5.85,-4.0,-2,-.9]),(test_r,[.92,2.3,3.8,4.77])]:
    for x in xs:
        obj.box(x-.14,x+.14,2.19,2.71,2.16,2.23,'e1b77b')
        obj.rod((x,2.42,2.23),(x,2.42,2.32),.08,'5c6964',sides=6)
test_s=Part('workshop-seal',3,8,'test',[0,2.12,2.19])
test_w=Part('workshop-water',3,0,'test')
seam((test_s,test_w),.56,1.65,2.73,4.7,2.15,.62,.32,(-6.2,5.1))

# The final cut follows a constant overflow elevation into a shallow collection channel.
edge=Part('edge-shell',4,5,'levelling',[-4,3.77,2.55])
edge.box(-9.8,4.25,3.60,3.99,-2.65,2.65,'9baaa3')
edge.box(-9.8,-9.54,3.99,6.29,-2.65,2.65,'bec6b8')
edge.box(-9.8,4.18,3.99,6.26,-2.65,-2.45,'98afa9')
edge.box(3.97,4.25,3.99,6.02,-2.65,2.65,'c1c6ae')
edge.box(3.93,4.29,6.02,6.10,-2.66,2.68,'e6c894')
edge.box(4.25,7.0,4.55,4.77,-2.60,2.65,'b3bea9')
edge.box(6.72,7.02,4.76,5.40,-2.60,2.65,'bfbeaa')
edge.box(6.62,7.11,5.40,5.49,-2.68,2.72,'d8c6a4')
for z in (-1.8,1.8):
    edge.box(-9.4,3.86,3.24,3.60,z-.50,z+.50,'71867f')
for x in (-8.2,-4,.25,3.05):
    edge.box(x-.16,x+.16,3.39,3.60,-2.64,2.67,'819088')
edge_w=Part('edge-water',4,0,'levelling')
edge_w.box(-9.52,4.03,3.99,6.13,-2.42,2.55,'78c5c4')
edge_w.box(4.03,4.39,6.105,6.13,-2.42,2.55,'a7ddd4')
edge_w.section([(4.60,5.01),(4.66,5.01),(4.41,6.13),(4.32,6.13)],-2.43,2.55,'9bdcd1')
edge_w.box(4.28,6.70,4.77,5.02,-2.42,2.54,'74c0bd')
edge_w.box(-9.49,4.395,6.09,6.13,2.551,2.60,'bee5d4')
supports=Part('edge-supports',4,9,'levelling',[.2,2.02,1.85])
# Deliberately exaggerated, static foundation gradient. All four top plates meet one level soffit.
def footing_top(x):
    return 1.14-.062*x
supports.section([(-9.6,.70),(4.8,.70),(4.8,footing_top(4.8)),(-9.6,footing_top(-9.6))],-2.65,2.65,'a4957d')
for x in (-7.1,-3.5,.2,3.1):
    foot=footing_top(x)
    collar=foot+.87
    for z in (-1.80,1.80):
        supports.section([(x-.65,footing_top(x-.65)),(x+.65,footing_top(x+.65)),(x+.65,foot+.20),(x-.65,foot+.20)],z-.58,z+.58,'879990')
        supports.rod((x,foot+.20,z),(x,collar,z),.43,'829189',sides=10)
        supports.rod((x,foot+.24,z),(x,foot+.34,z),.52,'b8aa87',sides=8)
        supports.rod((x,collar-.08,z),(x,collar+.14,z),.51,'b59368',sides=6)
        supports.rod((x,collar+.14,z),(x,3.03,z),.24,'c1c4af',sides=9)
        for j in range(1,5):
            h=collar+.14+(3.03-collar-.14)*j/5
            supports.rod((x,h,z),(x,h+.035,z),.26,'87968e',sides=8)
        supports.box(x-.55,x+.55,3.03,3.24,z-.46,z+.46,'a4b0a0')
apron=Part('edge-apron',4,0,'drawing')
apron.box(-9.8,4.25,.71,3.59,-2.64,2.61,'8b9c98')
for x in (-7,-3.7,-.4,2.9):
    apron.box(x,x+.038,.78,3.52,2.611,2.63,'c5c1ab')
apron.box(-9.8,4.25,1.26,1.32,2.611,2.65,'afad96')

for mbs_part in mbs_parts:
    mbs_part.emit()
