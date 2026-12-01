"""Original teaching plates for caverns-r1. Coordinates describe the model only."""
import random
from mathutils import Vector

# A prism takes an anticlockwise outline in the section plane and gives it depth.
def plate(role, outline, near_y, far_y, material):
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(outline, outline[1:] + outline[:1]))
    if abs(area) < 0.0001:
        return
    if area < 0:
        outline = list(reversed(outline))
    count = len(outline)
    verts = [(x, y, z) for y in (near_y, far_y) for x, z in outline]
    faces = [tuple(range(count)), tuple(reversed(range(count, count * 2)))]
    faces += [(i, i + count, (i + 1) % count + count, (i + 1) % count) for i in range(count)]
    mesh = bpy.data.meshes.new(role)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(role, mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj, role, material)['role'] = role
    return obj

def block(role, pos, size, material):
    obj = box(role, pos, size, material)
    obj['role'] = role
    return obj

def clip(points, signed_distance):
    result = []
    for a, b in zip(points, points[1:] + points[:1]):
        da, db = signed_distance(*a), signed_distance(*b)
        if da >= 0:
            result.append(a)
        if (da < 0) != (db < 0):
            t = da / (da - db)
            result.append((a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t))
    return result

def stone(role, loc, size, material, seed):
    rng = random.Random(seed)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=loc)
    obj = bpy.context.object
    for vert in obj.data.vertices:
        vert.co *= rng.uniform(0.82, 1.12)
    obj.scale = size
    obj.rotation_euler = (0.11, rng.uniform(-0.3, 0.3), rng.uniform(-1, 1))
    finish(obj, role, material)['role'] = role

mud = mat('cavern-mudstone', (.255,.298,.258))
silt = mat('cavern-siltstone', (.425,.409,.303))
stonebed = mat('cavern-sandstone', (.655,.518,.335))
seam = mat('cavern-dark-lamina', (.135,.181,.164))
clay = mat('cavern-recess', (.14,.185,.17))
ground = mat('cavern-industrial-land', (.32,.44,.34))
white = mat('cavern-porcelain', (.75,.77,.67))
frame = mat('cavern-teal-structure', (.135,.365,.342))
bronze = mat('cavern-local-support', (.82,.55,.24))
blue = mat('cavern-groundwater', (.12,.56,.65))
amber = mat('cavern-stored-liquid', (.72,.37,.094))
detail_gray = mat('cavern-concrete', (.58,.61,.55))

# Build bedded ground from clipped strips. The complementary intact plug is
# removed in excavation and restored for the hypothetical surface alternative.
half_width = 10.8
spring = 6.2
floor = 1.25
arc = [(half_width*math.cos(math.pi*i/20), spring+5.8*math.sin(math.pi*i/20)) for i in range(20,-1,-1)]
cuts = [(-27,0)] + arc + [(27,0)]
layers = [(0,mud),(3.25,silt),(4.45,seam),(4.72,mud),(7.3,stonebed),(8.35,silt),
          (10.15,seam),(10.48,mud),(13.1,stonebed),(14.2,silt),(16.1,seam),(16.4,mud)]
def bed_height(base, x):
    if base == 0 or base == 18:
        return base
    return base + 0.055*x + 0.27*math.sin(x/7 + base/6)
for k, (base, material) in enumerate(layers):
    top = layers[k+1][0] if k+1 < len(layers) else 18
    for j, ((left, a), (right, b)) in enumerate(zip(cuts,cuts[1:])):
        q = [(left,bed_height(base,left)),(right,bed_height(base,right)),
             (right,bed_height(top,right)),(left,bed_height(top,left))]
        if j in (0,len(cuts)-2):
            plate('beds',q,-6.5,7.5,material)
            continue
        roof = lambda x: a + (b-a)*(x-left)/(right-left)
        for role, poly in [('beds',clip(q,lambda x,z:z-roof(x))),
                           ('beds',clip(q,lambda x,z:floor-z)),
                           ('plug',clip(clip(q,lambda x,z:roof(x)-z),lambda x,z:z-floor))]:
            if len(poly) >= 3:
                plate(role,poly,-6.5,7.5,material)

# Thin tapering laminae give the exposed face a reading scale. Their shapes are schematic.
for start, end, height in [(-26,-12,3.8),(-23,-11,6.0),(-26,-16,12.0),(-21,-5,15.2),
                           (11.8,24,3.5),(14,26,6.0),(11,24,12.4),(6,25,15.1)]:
    line=[(start+(end-start)*i/8, bed_height(height,start+(end-start)*i/8)+.10*math.sin(i*1.8+height)) for i in range(9)]
    ribbon=line+[(x,z+.12*math.sin(math.pi*i/8)) for i,(x,z) in reversed(list(enumerate(line)))]
    plate('beds',ribbon,-6.53,-6.505,seam)
block('land',(0,0,18.15),(54,14,.30),ground)
# Both surface proposals share the same land and camera.
for x in (-9.5,3.8):
    block('workshop',(x,1,19.85),(10,7.2,3.2),white)
    for j in range(3):
        xl=x-5+j*10/3
        plate('workshop',[(xl,21.4),(xl+10/3,21.4),(xl+10/3,22.8)],-2.7,4.7,frame)
    for j in range(5):
        block('workshop',(x-4+j*1.85,-2.63,20.0),(1.2,.12,.9),frame)
for x,y in [(-8,0),(4,1)]:
    cylinder('surface-storage',(x,y,20.7),3.6,4.8,white)['role']='surface-storage'
    cylinder('surface-storage',(x,y,23.15),3.68,.22,frame)['role']='surface-storage'

# Enlarged study specimen, separate from the exposed face.
block('sample',(-13.6,-13.4,.45),(11.3,6.0,.90),silt)
sample_profile=[(-18,1),(-12,.8),(-8,2.0),(-9,8.0),(-14,9.0),(-18.8,6.7)]
for lo, hi, material in [(0,3.6,mud),(3.6,4.3,stonebed),(4.3,6.6,silt),(6.6,11,mud)]:
    poly=clip(clip(sample_profile,lambda x,z:z-lo-.09*(x+13)),lambda x,z:hi+.09*(x+13)-z)
    plate('sample',poly,-16,-11,material)
plate('sample-match',[(-18.25,3.26),(-9,4.09),(-9,4.38),(-18.25,3.55)],-16.10,-16.03,bronze)
plate('face-match',[(12,8.08),(25,8.47),(25,8.76),(12,8.37)],-6.63,-6.54,bronze)

stage=1
# Short freestanding construction vignette. It has no connection to a real access location.
plate('access',[(-22,.0),(-10,.0),(-10,3),(-22,.65)],-16,-12,frame)
for x in (-20,-17,-14,-11):
    z=.65+(x+22)*.19
    block('access',(x,-15.9,z+.68),(.23,.24,1.35),frame)
beam('access-rail',(-20,-15.9,2.28),(-11,-15.9,3.98),.19,frame)['role']='access'

stage=2
# A recessed face and threshold identify the empty space without a second chamber.
arch_outline=[(-half_width,floor),(half_width,floor)] + list(reversed(arc))
plate('chamber',arch_outline,7.0,7.35,clay)
block('chamber',(0,0,1.28),(21.3,13.6,.12),clay)
for j,(x,y,s) in enumerate([(12,-12,2),(15,-13,1.4),(17,-11,1.1),(10,-11,.95)]):
    stone('spoil',(x,y,s*.61),(s,1.25*s,.72*s),silt,70+j)
stage=3
# A short patch over part of the roof. The rest remains visibly unlined.
patch=arc[5:13]
plate('support',patch+[(x*.954,z-.58) for x,z in reversed(patch)],-6.65,-2.55,bronze)

stage=4
block('fitout',(0,3.7,1.53),(12,.45,.35),white)
stage=5
block('product',(0,.25,2.93),(21.1,13.9,3.04),amber)
# Separate drawn symbols for wet rock, inward direction and collected water.
for side in (-1,1):
    for j in range(3):
        x=side*(14+j*2.35)
        plate('wet-rock',[(x-.75,6.2+j*.26),(x+.45,6.35+j*.26),(x+.9,7.35+j*.26),(x-.30,7.2+j*.26)],-6.81,-6.7,blue)
    base_arrow=[(11.8,8.3),(14.4,9.75),(14.14,9.02),(18.8,9.63),(18.9,9.04),(14.2,8.39),(14.62,7.8)]
    plate('direction',[(side*x,z) for x,z in base_arrow],-7.0,-6.82,blue)
plate('seepage',[(-8.4,1.55),(-5.2,1.55),(-5.7,2.2),(-8,2.2)],-7.05,-6.79,blue)
# A separate materials plate. Chip, graded aggregate and a cut concrete prism.
stone('chip',(-16,.5,3.15),(5.7,4.7,4.0),silt,41)
for j,(x,y,s) in enumerate([(-2,0,1.9),(2,-1,1.6),(-.5,-3,1.1),(3.5,1.8,1.35),(-1,2.6,1.7),(1,1,1.6),(0,.3,1.25)]):
    stone('aggregate',(x,y,s*.68),(s,1.2*s,.85*s),stonebed,95+j)
block('concrete',(16,0,3.3),(10,7,6.6),detail_gray)
rng=random.Random(55)
for j in range(35):
    x,z=rng.uniform(11.4,20.6),rng.uniform(.4,6.1)
    radius=rng.uniform(.13,.49)
    stone('inclusions',(x,-3.50,z),(radius,.035,radius*.70),silt,55+j)
