"""Nested floor slabs, stair structures, and the stacked wings of the house."""
floors=[]
stairs=[]
level=0
panels='58382705'
plaster='bdb19501'
ink='2d4a4501'
patina='55746a04'
velvet='6d172407'

def storey(n):
    global level
    level=n

def slab(x,z,w,d,y,cut=(),c=wood,thickness=.19,ceiling=False):
    if not ceiling:floors.append(dict(x=x,z=z,w=w,d=d,level=level,y=y))
    pieces=[(x-w/2,z-d/2,x+w/2,z+d/2)]
    for a,b,width,depth in cut:
        l,r=a-width/2,a+width/2
        t,u=b-depth,b
        new=[]
        for i,j,k,m in pieces:
            if k<=l or i>=r or m<=t or j>=u:
                new.append((i,j,k,m))
                continue
            new.extend([(i,j,l,m),(r,j,k,m),(max(i,l),j,min(k,r),t),(max(i,l),u,min(k,r),m)])
        pieces=new
    for i,j,k,m in pieces:
        if k-i>.001 and m-j>.001:
            box(c,(i+k)/2,y-thickness,(j+m)/2,k-i,thickness,m-j)

def stair(x,z,w,run,y,low,rise=4.5,grand=False):
    """Ascend north. The slab above is cut from z-run to z."""
    stairs.append(dict(x=x,z=z,w=w,run=run,y=y,rise=rise,low=low))
    hospital=x==52
    tread=lime if grand else ('aeb4a312' if hospital else wood)
    frame_color=metal if hospital else wood
    for i in range(24):
        h=y+rise*i/24
        v=z-(i+.5)*run/24
        box(tread,x,y-.02,v,w,h-y+rise/24+.02,run/24+.003)
        box(gold if grand else black,x,h+rise/24-.04,v+run/48,w,.043,.036)
        if grand:box(velvet,x,h+rise/24-.015,v,w*.54,.033,run/24)
    for s in (-1,1):
        a=x+s*w/2
        for i in range(13):
            h=y+rise*i/12
            pillar(frame_color,a,h,z-run*i/12,.047,1.08)
            pillar(gold,a,h+.85,z-run*i/12,.087,.13)
        rod(frame_color,(a,y+1.08,z),(a,y+1.08+rise,z-run),.097)
        # Sloped stringer, leaving the space above open to the upper landing.
        rod(frame_color,(a,y+.09,z),(a,y+rise+.09,z-run),.153,n=4)
        if hospital:
            rod(steel,(a,y+.62,z),(a,y+rise+.62,z-run),.047)

        box(metal,a,y+rise+.9,z-run/2,.087,.083,run)
        for i in range(int(run*3)+1):
            box(metal,a,y+rise,z-i/3,.04,.95,.04)
        for floor in (low,low+1):blocks.append([a,z-run/2,.15,run,1 if floor==low else 0,floor])
    box(frame_color,x,y+rise+.9,z,w,.097,.083)
    for i in range(int(w*4)):box(metal,x-w/2+i*.25,y+rise,z,.055,.9,.055)
    blocks.append([x,z,w,.12,0,low+1])
    blocks.append([x,z-run,w,.12,1,low])

def openwall(x,z,w,side,doors,y,c=plaster,h=4.5):
    wall(x,y,z,w,side,[(u,1.93,'door') for u in doors],h,c)

def windows(span):
    n=max(1,int(span/4.55))
    return [(span*((i+.5)/n-.5),2.02,'win') for i in range(n)]

def frame(x,z,w,d,y,height=4.5,c=stone):
    for s in (-1,1):
        wall(x,y,z+s*d/2,w,False,[o for o in windows(w) if not(level==2 and s>0 and o[0]>16)],height,c)
        holes=windows(d)
        if level==2 and w==41:
            holes[1]=(holes[1][0],2.2,'door')
        wall(x+s*w/2,y,z,d,True,holes,height,c)
        for t in (-1,1):
            box(lime,x+s*w/2,y,z+t*d/2,.56,height,.56)

def landing_lamp(x,y,z,tint=(1,.46,.18)):
    pillar(metal,x,y+3.37,z,.023,.95)
    lamp(x,y+3.16,z,.94,8,tint)

def rail(x,z,w,y):
    box(white,x,y+.83,z,w,.14,.26,0)
    for i in range(int(w/.32)):
        pillar(lime,x-w/2+.18+i*.32,y,z,.066,.84,.098)

# Ground floor new side entries, two new side wings and rear stair court.
cellar_cuts=[(s*10,-14,4,8) for s in (-1,1)]
slab(0,-8,60,42.4,Y,cellar_cuts,tile,.65)
for i in range(3):
    for s in (-1,1):
        box(lime,0,4.9,-8+s*(21.5+i*.6),60,.46-i*.18,.6)
        box(lime,s*(30.3+i*.6),4.9,-8,.6,.46-i*.18,42.4)
for s in (-1,1):
    wall(24*s,Y,8,10,False,windows(10) if s<0 else [(-2.5,2,"win"),(.52,1.71,"door"),(3,1.61,"win")])
    wall(29*s,Y,-10,36,True,[(-15,2,'win'),(-9,2,'win'),(-4,2,'win'),(2,2,'win'),(9,2.4,'door'),(15,2,'win')])
    openwall(24*s,-10,10,False,[-3.4 if s<0 else 0],Y)
    openwall(24*s,-3,10,False,[0],Y)
    openwall(24*s,1,10,False,[0],Y)
    openwall(19*s,-19,18,True,[-6,6],Y)
    openwall(6*s,-19,18,True,[-6,6],Y)
    box(ink,s*15,Y,-17,5,.9,.53,0)
    lamp(s*12.82,Y+2.42,-18,.94,8,(.25,.78,.85))
    pillar(metal,s*12.82,Y,-18,.045,2.28)
    for z in (-26,-12):landing_lamp(s*20,Y,z)
    for x in (20,28):box(lime,s*x,Y,8.16,.45,4.5,.49)
    for x in (21.5,26.5):
        shutter(s*(x-.3),Y+.83,8.23,.54)
    urn(s*27,Y,10.43)
    bench(s*22,Y,9.12)
wall(0,Y,-28,58,False,[(0,3.2,'door')]+[(s*x,2.24,'win') for s in (-1,1) for x in (4,9,14,19,24)])
grand=(0,-13,5,9)
service=(-24,-14,3,8)
for args in (grand,service):stair(*args,Y,0,grand=args==grand)
for args in cellar_cuts:stair(*args,Y-4.5,-1)
for s in (-1,1):
    pillar(lime,s*3.1,Y,-13,.34,4.4)
    lamp(s*3.1,Y+2.85,-12.49,1.02,7)
    for i in range(7):
        x=s*(4+i*3.9)
        box(lime,x,Y,-27.66,.47,4.5,.47)
landing_lamp(0,Y,-25)
finish('20 • Enter from the garden • Grand and service stairs')

# First upper floor wraps around the two-storey reception.
storey(1)
y=Y+4.5
slab(0,-10,58,36,y,[grand,service,(0,8,11.2,18)],panels)
frame(0,-10,58,36,y,c=plaster)
for s in (-1,1):
    wall(5.6*s,y,-1,18,True,[(-6.3,1.96,'win'),(0,2.23,'win'),(6.3,1.96,'win')],c=panels)
    for z in (-10,-3,1):
        openwall(s*17.3,z,23.4,False,[s*u for u in ((-6.25 if z==-10 else -8),-.4,7.8)],y,c=ink)
    for x in (13,21):
        for z in (-6.5,4.5):openwall(x*s,z,7,True,[0],y)
    openwall(s*9,-19,18,True,[-5.7,6],y)
    openwall(s*20,-19,18,True,[-5.7,6],y)
    for z in (-22,-13,-1):landing_lamp(s*10.4,y,z)
    for j in range(6):
        x=s*(6.85+j*3.78)
        box(white,x,y,8.22,.31,4.25,.48)
        box(lime,x,y+3.66,8.22,.61,.29,.63)
    # Accessible belvederes over the side galleries.
    storey(2)
    slab(s*25,-10,9,36,y+4.5,c=tile)
    box(roof,s*25,y+4.16,-10,10,.26,37.6)
    for end in (-28,8):rail(s*25,end,9,y+4.5)
    box(white,s*29.25,y+5.34,-10,.24,.14,36,0)
    for i in range(90):pillar(lime,s*29.25,y+4.5,-27.8+i*.4,.074,.84,.105,n=6)
    for z in (-27,-10,7):
        box(stone,s*29.25,y+4.5,z,.68,1.15,.68,0)
        lamp(s*29.25,y+6,z,.74,6)
    storey(1)
    box(wood,s*24.75,y+4.27,-10,8.54,.21,36)
    lamp(s*20.8,y+2.51,8.47,1.28,10)
rail(0,-10,11.22,y)
landing_lamp(0,y,-25)
study_cuts=[(s*15,-13,3,8) for s in (-1,1)]
for args in study_cuts:stair(*args,y,1)
finish('21 • Private suites and portrait gallery')

# Third floor and roof structure
storey(2)
y+=4.5
slab(0,-10,41,36,y,study_cuts,wood)
frame(0,-10,41,36,y,c=stone)
for z in (-10,-3,1):
    openwall(0,z,41,False,[-15,-6,6,15],y,ink)
for x in (-10,0,10):
    for z in (-6.5,4.5):openwall(x,z,7,True,[0],y)
for s in (-1,1):
    openwall(9*s,-19,18,True,[-5.4,6],y)
    for z in (-24,-12,-1):landing_lamp(s*6,y,z,(.59,.78,.86))
    for x in (5,10,15,20):
        box(white,x*s,y,8.16,.36,4.45,.43)
        box(lime,x*s,y+3.69,8.16,.63,.24,.55)
    for z in (-21,-3):
        box(stone,s*18,y+4,z,1.36,5.2,1.36)
        box(white,s*18,y+9.13,z,1.71,.32,1.71)
    lamp(s*2.85,y+2.62,8.5,1.5,10)
attic=(0,-13,3,8)
stair(*attic,y,2)
finish('22 • Observation floor and archive')
storey(3)
y+=4.5
slab(0,-10,41,36,y,[attic],panels)
for s in (-1,1):
    wall(0,y,-10+18*s,41,False,[(0,3,'win')],3.42,panels)
    box(wood,s*20.5,y,-10,.24,3.42,36,1)
    for z in (-25,-19,-13,-7,-1,5):
        box(wood,0,y+3.18,z,41,.37,.31)
        for x in (8,17):
            box(wood,x*s,y,z,.3,3.45,.3,1)
            rod(wood,(x*s,y+1.9,z),((x-2)*s,y+3.28,z),.14,n=4)
    openwall(s*10,-10,20,False,[-5,4],y,panels,3.4)
    landing_lamp(s*7,y-.59,-16)
hip(0,y+3.67,-10,43,38,5.85)
box(black,0,y+3.4,-10,41,.14,36)
for s in (-1,1):
    box(white,0,y+.1,-10+s*18.15,41,.24,.42)
    for x in (-13,13):
        box(stone,x,y+.46,-10+s*18.08,4.1,2.91,.37)
        for i in range(7):box(patina,x,y+.69+i*.32,-10+s*18.31,3.62,.17,.18)
finish('23 • Truss loft')
storey(0)
