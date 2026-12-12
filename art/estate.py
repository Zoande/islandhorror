"""Generate the editable island architecture in Blender and bake gameplay data.
Run with npm run model. Construction coordinates are Y up, south is +Z.
"""
import bpy
import json
import random
import struct
import gzip
from math import sin, cos, pi, sqrt
from mathutils import Vector
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(810)
# Last byte selects the surface in the island shader.
lime='e0d5bd01'
white='fff4da01'
stone='766e6202'
roof='62b9c503'
metal='37343104'
gold='bd865004'
wood='64423105'
black='231e1f05'
light='ffba6306'
tile='c8bda509'
red='8e242209'
glow='ff522406'
water='16565c0a'
verts,faces,colors=[],[],[]
level=0
class Barriers(list):
    def append(self,b):
        super().append(b+[level] if len(b)==5 else b)
blocks,lights=Barriers(),[]
mats={}
fixtures=[]
# Actor approach marks live with the furniture. The walking capsule stays in
# the aisle while the local rig settles into the actual seat.
stations=[]
def station(role,leg,index,kind,x,z,stopX,stopZ,yaw=0):
    stations.append(dict(role=role,leg=leg,index=index,kind=kind,x=x,z=z,
                         stopX=stopX,stopZ=stopZ,level=level,yaw=yaw))
def fixture(kind,x,y,z,w=1,side=False,s=1):
    fixtures.append(dict(kind=kind,x=x,y=y,z=z,w=w,side=side,s=s,level=level))

def face(c,*points):
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    verts.extend((x,-z,y) for x,y,z in points)
    colors.append(c)

# Each module moves as a unit with its lights and colliders.
placement = {'05':(-17,-28),'06':(-10,-32),'07':(5,-32),'08':(45,25),'09':(-26,-11),
 'Pool':(35,-26),'11':(0,96),'12':(.28,105),'14 • Canvas loggia -29':(-17,-28),'14 • Canvas loggia -10':(-10,-32),'14 • Canvas loggia 15':(5,-32),'15':(0,-21),'16':(45,25),'17':(35,-26),'18':(-26,-11)}
last_block=last_light=last_fixture=0
def finish(name):
    global last_block,last_light,last_fixture
    dx,dz=placement.get(name,placement.get(name[:2],(0,0)))
    for f in fixtures[last_fixture:]:
        f['x']+=dx
        f['z']+=dz
    last_fixture=len(fixtures)
    for b in blocks[last_block:]:
        b[0]+=dx
        b[1]+=dz
    for light in lights[last_light:]:
        light[0]+=dx
        light[2]+=dz
    last_block,last_light=len(blocks),len(lights)
    verts[:]=[(x+dx,y-dz,z) for x,y,z in verts]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    palette=list(dict.fromkeys(colors))
    for c in palette:
        if c not in mats:
            m=bpy.data.materials.new(c)
            m.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(c)[:3]]+[1]
            mats[c]=m
        mesh.materials.append(mats[c])
    mesh.polygons.foreach_set('material_index',[palette.index(c) for c in colors])
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    verts.clear()
    faces.clear()
    colors.clear()

def box(c,x,y,z,w,h,d,block=None):
    if block is not None: blocks.append([x,z,w,d,block])
    a,b=x-w/2,x+w/2
    l,r=z-d/2,z+d/2
    for v in (a,b): face(c,(v,y,l),(v,y,r),(v,y+h,r),(v,y+h,l))
    for v in (l,r): face(c,(a,y,v),(b,y,v),(b,y+h,v),(a,y+h,v))
    for v in (y,y+h): face(c,(a,v,l),(b,v,l),(b,v,r),(a,v,r))

def rod(c,a,b,r,t=None,n=8):
    a,b=Vector(a),Vector(b)
    axis=(a-b).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    ring=[cos(i*2*pi/n)*u+sin(i*2*pi/n)*v for i in range(n)]
    for i,p in enumerate(ring):
        q=ring[i-1]
        face(c,a+p*r,a+q*r,b+q*(t or r),b+p*(t or r))
    face(c,*[a+p*r for p in ring])
    face(c,*[b+p*(t or r) for p in ring])

def pillar(c,x,y,z,r,h,t=None,n=10):
    rod(c,(x,y,z),(x,y+h,z),r,t,n)

def hip(x,y,z,w,d,h):
    box(black,x,y-.26,z,w,.16,d)
    box(white,x,y-.1,z,w+.14,.12,d+.14)
    a,b=w/2,d/2
    j,k=max(.03,a-b),max(.03,b-a)
    for s in (-1,1):
        face(roof,(x-a,y,z+s*b),(x+a,y,z+s*b),(x+j,y+h,z+s*k),(x-j,y+h,z+s*k))
        face(roof,(x+s*a,y,z-b),(x+s*a,y,z+b),(x+s*j,y+h,z+k),(x+s*j,y+h,z-k))
        for t in (-1,1):
            rod('92cdd203',(x+s*a,y,z+t*b),(x+s*j,y+h,z+t*k),.095,n=5)
    rod(roof,(x-j,y+h,z-k),(x+j,y+h,z+k),.13)

def lamp(x,y,z,p=1,r=8,color=(1,.45,.17)):
    lights.append([x,y,z,r,*[q*p for q in color]])
    pillar(metal,x,y-.31,z,.17,.08)
    pillar(light if color[1]>.22 else glow,x,y-.23,z,.11,.44,.145)
    pillar(metal,x,y+.21,z,.24,.18,.045)
    for i in (-1,1):
        for j in (-1,1): box(metal,x+i*.102,y-.24,z+j*.102,.019,.48,.019)

def arch(x,y,z,w,h):
    a=w/2
    box(lime,x,y+3.99,z,w,h-3.99,.6)
    for i in range(20):
        u,v=i*pi/20,(i+1)*pi/20
        def at(t,ofs=0,d=.31):
            return x+cos(t)*(a+ofs),y+2.55+sin(t)*(1.44+ofs),z+d
        for s in (-.3,.3):
            p,q=at(u,0,s),at(v,0,s)
            face(lime,p,q,(q[0],y+4,z+s),(p[0],y+4,z+s))
            face(white,at(u,0,s*1.1),at(v,0,s*1.1),at(v,.135,s*1.1),at(u,.135,s*1.1))
        face(lime,at(u,0,-.3),at(v,0,-.3),at(v,0,.3),at(u,0,.3))
    box(white,x,y+3.91,z+.32,.26,.38,.16)

def wall(x,y,z,length,side,openings,h=4.5,c=stone):
    """Openings are local centre, clear width and type (door/window)."""
    def span(col,u,v,w,height,depth,block=None):
        if side: box(col,x,y+v,z+u,depth,height,w,block)
        else: box(col,x+u,y+v,z,w,height,depth,block)
    cursor=-length/2
    for a,w,kind in sorted(openings)+[(length/2,0,'end')]:
        size=a-w/2-cursor
        if size>.001:
            mid=cursor+size/2
            span(c,mid,0,size,h,.32,1)
            span(lime,mid,0,size,.26,.42)
            span(white,mid,.26,size,.07,.45)
        if not w: break
        top=min(h-.32,3.3 if kind=='door' else 3.08)
        span(c,a,top,w,h-top,.32)
        fx,fz=(x,z+a) if side else (x+a,z)
        if kind=='door' and w<=2.45 and (level!=-1 or z==-24):
            fixture('door',fx,y,fz,w,side)
            fixtures[-1]['height']=top-.047
            fixtures[-1]['style']='ward' if 49<=fx<=71 and -17<=fz<=3 else 'plant' if level==-1 or level==2 or (fx>=40 and fz>=16) else 'service' if abs(fx)>30 or level==3 else 'wood'
            for k in (-1,1):
                span(metal if fixtures[-1]['style'] in ('plant','ward') else wood,a+k*(w*.5+.092),0,.072,top,.467)
            span(white,a,top+.018,w+.32,.049,.52)
        bottom=0
        if kind=='win':
            bottom=.83
            span(c,a,0,w,bottom,.32,0)
            span(white,a,bottom-.1,w+.4,.14,.56)
            if w>=1.3:
                fixture('window',fx,y,fz,w,side)
                fixtures[-1]['height']=top-bottom
                span(lime,a,2.77,w,.06,.12)
            else:
                for i in range(1,4):span(lime,a+w*(i/4-.5),bottom,.045,top-bottom,.07)
                for i in (1,2):span(lime,a,bottom+(top-bottom)*i/3,w,.05,.07)
        for t in (-1,1):
            span(white,a+t*w/2,bottom,.15,top-bottom,.44)
        span(white,a,top,w+.25,.13,.45)
        span(lime,a,top+.13,w+.46,.09,.54)
        cursor=a+w/2
    span(lime,0,h-.3,length,.31,.47)

Y=5.54
for z in (-10,8):
    wall(0,Y,z,38,False,[(0,3.2,'door')]+[(s*u,2.4,'door' if z==-10 and u==7.8 else 'win') for s in (-1,1) for u in (3.85,7.8,12,16.5) if not(z==8 and s>0 and u in (7.8,12))])
for x in (-19,19):
    wall(x,Y,-1,18,True,[(-6.1,2.6,'win'),(0,2,'door'),(5.5,2.6,'win')])
# Four rooms per wing around a continuous east-west passage
for s in (-1,1):
    for x in (5.6,13.8):
        wall(x*s,Y,-1,18,True,[(0,2.7,"door"),(-6,1.43,"door"),(5,1.46,"door")],c=lime)
    for z in (-2.65,.65):
        wall(s*12.3,Y,z,13.4,False,[(-2.6*s,1.9,'door'),(4*s,1.8,'door')],c=lime)
finish('02 • East and west suites')
for i in range(-2,3):arch(i*4.05,Y,12.42,3.64,4.65)
for i in range(6):
    x=(i-2.5)*4.05
    box(lime,x,Y,12.42,.45,4.65,.6,1)
    for y,h,w in [(0,.45,.72),(.45,.1,.76),(2.43,.16,.71),(2.59,.08,.8)]:
        box(white,x,Y+y,12.42,w,h,w)
    if i in (1,4):
        box(metal,x,Y+2.25,12.91,.09,.07,.6)
        lamp(x,Y+2.52,13.14,1.4,9)
box(lime,0,Y+4.55,10.48,21,.3,5.3)
hip(0,Y+4.99,10.45,21.5,5.6,1.21)
for x in (-3.75,3.75):
    for z in (-8.2,-2.8,.85,6.45):
        pillar(lime,x,Y,z,.31,5,.235,14)
        blocks.append([x,z,.65,.65,1])
        for h,r in [(0,.47),(.22,.38),(4.6,.39),(4.81,.49)]:
            pillar(white,x,Y+h,z,r,.2)
        box(wood,x,Y+5,z,.45,3.72,.45)
    box(wood,x,Y+5,-1,.6,.3,18)
for z in (-8.2,-2.8,.85,6.45):box(wood,0,Y+8.41,z,11.3,.3,.38)
finish('03 • Arcade and gallery')
for i in range(-7,7):
    for j in range(-12,10):
        box('36343409' if (i+j)%2 else 'd7cdb409',(i+.5)*.775,Y,j*.8+.4,.771,.016,.796)
box('7b201607',0,Y+.017,-1,2.52,.012,17.92)
for s in (-1,1):
    for x in (1.07,1.18):box(gold,x*s,Y+.029,-1,.028,.004,17.85)
    # Panelled doors left standing open
    x=s*1.67
    box(wood,x,Y,7.17,.16,3.26,1.57,1)
    for z in (6.83,7.5):
        for y in (.22,1.69):
            box(black,x,Y+y,z,.196,1.3,.54)
            box(wood,x,Y+y+.085,z,.21,1.13,.42)
    box(gold,x,Y+1.23,6.57,.34,.29,.07)
    for z in (-4.12,1.52):
        box(wood,s*5.05,Y+.85,z,.76,.14,1.71,0)
        for j in (-1,1):
            for k in (-1,1):pillar(black,s*5.05+j*.3,Y,z+k*.72,.068,.88)
        box(gold,s*5.35,Y+1.58,z,.075,2.26,1.86)
        box('1b282705',s*5.29,Y+1.67,z,.08,2.08,1.68)
        for j in (-1,1):
            pillar(white,s*4.86,Y+1,z+j*.9,.061,.4)
            pillar(light,s*4.86,Y+1.4,z+j*.9,.04,.14,.006)
        lights.append([s*4.72,Y+1.5,z,4,.9,.28,.08])
for z in (3.5,-5.5):
    pillar(metal,0,Y+4,z,.026,5)
    pillar(gold,0,Y+3.35,z,.12,.87,.04)
    for i in range(10):
        a,b=i*pi/5,(i+1)*pi/5
        p,q=cos(a),sin(a)
        rod(gold,(p,Y+3.55,z+q),(cos(b),Y+3.55,z+sin(b)),.048)
        rod(gold,(0,Y+4,z),(p,Y+3.55,z+q),.018)
        pillar(light,p,Y+3.58,z+q,.058,.27,.032)
        pillar(gold,p,Y+3.25,z+q,.009,.29,.04)
    lights.append([0,Y+3.37,z,8,1.28,.6,.22])
finish('04 • Reception and chandeliers')
def cottage(name,x,z,w,d,front=1,y=5):
    box(tile,x,y-.22,z,w,.27,d)
    laundry=name.startswith('09')
    glass=[(-w*.32,1.42,'win')]
    if not laundry:glass.append((w*.32,1.42,'win'))
    wall(x,y,z+d*front/2,w,False,[(0,1.9,'door')]+glass,3.7)
    wall(x,y,z-d*front/2,w,False,[] if laundry or name.startswith('08') else [(0,2.4,'win')],3.7)
    for s in (-1,1):
        if laundry and s==1:
            wall(x+w*s/2,y,z,d,True,[(-1.6,1.53,'door')],3.7)
            lamp(x+w*s/2+.47,y+2.55,z-.46,.69,6)
        else:wall(x+w*s/2,y,z,d,True,[] if laundry else [(0,1.8,'win')],3.7)
        for t in (-1,1):box(lime,x+w*s/2,y,z+t*d/2,.56,3.8,.56)
    box(wood,x,y+3.68,z,w,.16,d)
    hip(x,y+3.98,z,w+1.6,d+1.6,2.37)
    lamp(x+1.44,y+2.55,z+(d*.5+.42)*front,.83,7)
    finish(name)
cottage('05 • Bathhouse',-29,-25,11,8)
cottage('06 • North lodge',-10,-27,9,9)
cottage('07 • Treatment rooms',15,-27,11,9)
cottage('08 • Generator shed',34,-3,8,7)
cottage('09 • Staff bungalow',-32,11,10,9,-1)
# Swimming pool and raised coping
box(tile,32,4.96,-23,14,.08,20)
box(water,32,5.05,-23,10,.03,16,0)
for s in (-1,1):
    box(lime,32+s*5.15,5,-23,.3,.2,16.6)
    box(lime,32,5,-23+s*8.15,10,.2,.3)
    for j in range(3):
        x,z=41,-27+j*4+s*.38
        rod(metal,(x,5,z),(x+1.1,5.76,z),.045)
        rod(metal,(x+1.1,5.76,z),(x+1.7,5,z),.045)
        if s==1:
            box(white,x,5.32,z-.38,1.98,.12,.87,0)
            face('adc3b801',(x+.62,5.4,z),(x+.62,5.4,z-.8),(x+1.2,6,z-.8),(x+1.2,6,z))
finish("Pool")
for i in range(2):
    for j in (-1,1):
        x=(-21,23)[i]
        box(stone,x,4.87,20,20,1.25,.48,0) if j==1 else None
        box(lime,x,6.12,20,20,.14,.67) if j==1 else None
        box(stone,x+j*10,4.8,20,.85,1.74,.85,1)
        box(lime,x+j*10,6.54,20,1,.14,1)
for x in (-5.8,5.8):
    box(stone,x,4.85,21,1.26,2.9,1.26,1)
    box(lime,x,7.75,21,1.58,.23,1.58)
    lamp(x,8.29,21,1,7)
    s=1 if x>0 else -1
    for i in range(13):
        b=x+s*i*.45
        box(metal,b,5,21,.058,1.9+.38*cos(i*.53),.058,0)
    for h in (5.32,6.34):box(metal,x+2.75*s,h,21,5.5,.07,.07)
for x,z,w,d in [(-50,-13,.54,19),(44,13,.54,15),(-18,-45,15,.48),(18,-45,15,.48),(-76,-13,.48,22)]:
    box(stone,x,4.81,z,w,1.96,d,1)
    box(lime,x,6.77,z,w+.14,.12,d+.14)
for x in (-38,38):
    for i in range(5):
        box(wood,x,5,-11+i*2,.24,2.95,.24,1)
        box(wood,x,7.8,-11+i*2,4.2,.26,.25)
    for i in range(-2,3):box(wood,x+i*.9,8.04,-7,.16,.17,9)
finish('10 • Pool court and gardens')
# Wharf with timber joists, sagging hemp ropes, fixtures and cargo
for i in range(86):
    c=random.choice(['79543c05','83624c05','96745805','684d3905'])
    z=48+i*.256+.128
    box(c,9,1.143,z,3.85+random.uniform(-.05,.05),.157,.247)
    for s in (-1,1):box(metal,9+1.53*s,1.3,z,.029,.006,.029)
for s in (-1,1):
    x=9+s*1.78
    box(wood,x,.92,59,.22,.24,22)
    for i in range(7):
        z=48.2+i*3.59
        pillar(wood,x,-1,z,.172,3.32,.154)
        blocks.append([x,z,.36,.36,0])
        pillar(metal,x,2.24,z,.163,.093)
        for j in range(3):pillar('b5946107',x,1.91+j*.056,z,.168,.044)
        if i and not (s==-1 and i==6):
            def rope(t):return x,1.97-.4*sin(t*pi),z-3.59*t
            for j in range(9):rod('ab845807',rope(j/9),rope((j+1)/9),.032,n=5)
        if (s,i) in [(-1,5),(1,3),(-1,1)]:
            lamp(x,2.6,z,.97,7)
    for i in (0,1,2,3,4):
        z=49+3.6*i
        pillar(black,x,.6,z,.34,.28)
for x,y,z,w in [(7.68,1.3,59,.8),(7.7,2.1,59,.57),(7.7,1.3,58,.88),(10.32,1.3,63,.77),(10.3,1.3,53,.86)]:
    box(wood,x,y,z,w,w,w,0)
    for i in (-1,1):
        for j in (-1,1):
            box('ae865e05',x+i*w*.45,y,z+j*w*.45,.09,w,.09)
            box('a47a5105',x,y+w*.46+i*w*.44,z+j*w*.49,w,.08,.07)
    rod('a87a5205',(x-w*.44,y,z+w*.51),(x+w*.44,y+w,z+w*.51),.056,n=4)
for i in range(36):
    def ring(j):return 10.51,1.86+sin(j*pi/18)*.455,55.38+cos(j*pi/18)*.455
    rod(white if i%9<2 else 'da3a1407',ring(i),ring(i+1),.101)
# Hinged boarding plate, open between the aft bollards
for j in range(7):
    box(wood,6.99,1.116,66.61+j*.238,1.56,.116,.226)
    for x in (6.4,7.58):box(gold,x,1.232,66.61+j*.238,.042,.007,.042)
for z in (66.5,68.14):box(metal,7.01,1.23,z,1.62,.044,.058)
finish('11 • Jetty')
# A derelict launch moored to port
for i in range(12):
    def hull(t,s,h):
        return 5.2+s*(.87+h*.48)*sin(pi*t)**.54,h*.84-.11-.83*max(0,1-h/.60)+.28*(1-t)**5,54+t*7
    a,b=i/12,(i+1)/12
    for s in (-1,1):
        for j,k,c in [(0,.69,'26434404'),(.69,.85,'b8452404'),(.85,1,white)]:
            face(c,hull(a,s,j),hull(b,s,j),hull(b,s,k),hull(a,s,k))
        rod(wood,hull(a,s,1),hull(b,s,1),.055)
    face(wood,hull(a,1,.6),hull(b,1,.6),hull(b,-1,.6),hull(a,-1,.6))
box(lime,5.2,.46,56,1.71,.56,1.7)
box('15232504',5.2,1.01,56,1.66,.68,1.59)
box(lime,5.2,1.69,56,1.92,.1,1.83)
for s in (-1,1):
    for t in (-1,1):box(white,5.2+s*.84,1,56+t*.79,.09,.75,.09)
    rod(black,(5.2,.82,57.5+s*3.34),(7.2,1.85,57.18+s*1.8),.025)
pillar(metal,5.2,1.78,56,.036,2.16)
pillar(glow,5.2,3.94,56,.072,.15)
box(black,5.2,.21,61,.64,.99,.6)
for z in (55.82,):
    box(wood,5.2,.51,z,1.76,.14,.35)
for s in (-1,1):
    for h in (.59,.67):rod(gold,(5.2+s*.84,h,57.4),(5.2+s*.64,h,60.3),.034)
    rod(metal,(5.2+s*.74,.61,58),(5.2+s*.74,.92,58),.036)
    box('64453407',5.2+s*.49,.65,57.91,.73,.11,.39)
box(metal,5.2,.39,59.89,1.21,.41,.81)
for i in range(9):box(black,4.76+.11*i,.8,59.89,.052,.025,.59)
box(gold,5.2,.79,60.31,.29,.12,.04)
for j in range(20):
    def wheel(a):return 6.02+.24*cos(a),1.33+.24*sin(a),57.29
    rod(wood,wheel(j*pi/10),wheel((j+1)*pi/10),.026)
    if j%5==0:rod(metal,wheel(j*pi/10),(6.02,1.33,57.29),.019)
box(wood,6.02,.52,57.05,.64,.85,.39)
box(black,6.02,1.38,57.05,.66,.08,.42)
box(glow,6.21,1.46,57.1,.07,.03,.18)
rod(gold,(6.02,1.33,57.29),(6.02,1.33,57.04),.054)
for j in range(10):
    box('73503805',5.2,.391,57.08+j*.251,1.99,.031,.243)
# Give the aft cockpit a continuous floor just below the jetty
verts[:]=[(x,y,z+.81) for x,y,z in verts]
finish('12 • Launch')
exec((root/'art/grounds.py').read_text())
exec((root/'art/perimeter.py').read_text())
exec((root/'art/house.py').read_text())
exec((root/'art/cellar.py').read_text())
exec((root/'art/fittings.py').read_text())
exec((root/'art/craft.py').read_text())
exec((root/'art/rooms.py').read_text())
exec((root/'art/campus.py').read_text())
exec((root/'art/coast.py').read_text())
exec((root/'art/patina.py').read_text())
exec((root/'art/trim.py').read_text())
exec((root/'art/departure.py').read_text())
exec((root/'art/landing.py').read_text())
# Bake triangles from Blender meshes. Packed sRGB and surface occupy one word.
assert all(-1<=f["level"]<=3 for f in fixtures) and all(-1<=b[-1]<=3 for b in blocks)
with gzip.GzipFile(filename=str(root/'public/estate.bin'),mode='wb',mtime=0,compresslevel=6) as out:
    for obj in bpy.context.scene.objects:
        mesh=obj.data
        # The two high bits of the material byte bind a whole vessel to
        # its departure transform, including submerged faces and ropes.
        vessel={'12':64,'52':128}.get(obj.name[:2],0)
        mesh.calc_loop_triangles()
        for tri in mesh.loop_triangles:
            n=tri.normal
            c=bytes.fromhex(mesh.materials[tri.material_index].name)
            if vessel:c=c[:3]+bytes([c[3]|vessel])
            for i in tri.vertices:
                p=mesh.vertices[i].co
                out.write(struct.pack('<6f4s',p.x,p.z,-p.y,n.x,n.z,-n.y,c))
(root/'public/estate.json').write_text(json.dumps(dict(stations=stations,fixtures=fixtures,blocks=blocks,lights=lights,floors=floors,stairs=stairs),separators=(',',':')))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/estate.blend'))
