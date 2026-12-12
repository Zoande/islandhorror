"""Outer landmarks are visible on the skyline between the palms."""
def cross(x,y,z,k,c=wood):
    box(c,x,y,z,.24*k,3.21*k,.23*k)
    box(c,x,y+2.17*k,z,1.91*k,.24*k,.23*k)
def spire(x,y,z,w,h):
    for i in range(4):
        def at(j):return (x+w*cos(j*pi/2+pi/4),y,z+w*sin(j*pi/2+pi/4))
        face(roof,at(i),at(i+1),(x,y+h,z))
        rod(patina,at(i),(x,y+h,z),.084)
    cross(x,y+h-.23,z,.84,brass)
# Chapel nave, organ loft, transept and belfry
y=8.07
slab(28,-108,18,28,y,c=tile)
wall(28,y,-94,18,False,[(-5,2,'win'),(0,3.27,'door'),(5,2,'win')],8.3,plaster)
wall(28,y,-122,18,False,[(-6.5,2,'door'),(6.5,2,'door')],8.3,stone)
for s in (-1,1):
    x=28+9*s
    wall(x,y,-108,28,True,windows(28),8.3,stone)
    for z in range(-121,-93,5):
        box(lime,x,y,z,.86,8.35,.86,1)
        rod(lime,(x+s*.91,y,z),(x,y+5.51,z),.36,n=4)
        box(panels,28,y+7.82,z,18,.4,.43)
        rod(wood,(x,y+4.5,z),(x-s*4,y+7.92,z),.24,n=4)
        if z%2==0:
            pillar(brass,x-2*s,y+3.45,z,.027,4.54)
            lamp(x-2*s,y+3.37,z,1.65,11,warm)
    for z in range(-113,-99,2):
        a=28+s*4
        table(a,y,z,4.62,.63,wood,.51)
        box(panels,a,y+.49,z+.27,4.62,.72,.126)
        box(brass,a,y+1.17,z+.27,4.69,.062,.17)
        box(velvet,a,y+.16,z-.46,4.23,.099,.216)
        for t in (-1,1):
            box(oak,a+2.29*t,y,z,.129,1.17,.76)
            pillar(brass,a+2.29*t,y+1.19,z,.088,.168,.025)
        if z%3==0:pile(a,y+.51,z,2)
    lamp(28+2.13*s,y+2.67,-93.41,1.27,10)
    box(stone,28+s*2.35,y,-93.76,.66,9,.81,1)
    for z in (-116.75,):urn(28+s*5.25,y,z,1.14)
# A pair of carved confessionals. A narrow break in each curtain
# looks down the nave toward the doors.
for u in (22,34):
    z=-116.4
    blocks.append([u,z,1.81,1.51,1])
    box(wood,u,y,z-.7,1.82,3.04,.13)
    for h in (.06,2.77,3.01):
        box(wood,u,y+h,z,1.96,.14,1.64)
        box(brass,u,y+h+.09,z,1.98,.036,1.67)
    for s in (-1,1):
        box(panels,u+s*.84,y,z,.147,2.84,1.48)
        pillar(wood,u+s*.78,y+.14,z+.744,.105,2.72)
        for h in (.21,.38,2.49,2.63):pillar(brass,u+s*.78,y+h,z+.744,.12,.064)
        for j in range(8):
            box('65203107' if j%2 else '4a192007',u+s*(.163+j*.071),y+.21,z+.71+.027*(j%2),.083,2.42,.09)
    box(wood,u,y+.21,z-.43,1.52,.38,.45)
    cross(u,y+3.11,z,.34,brass)
    fixture('booth',u,y,z+.77,1.56)
rug(28,y,-105,3.01,21.6)
piano(28,y,-120.68)
for s in (-1,1):
    padded(28+s*3.05,y,-118.94,1.91,claret)
    candles(28+s*2,y,-118.81)
    pegs(28+s*4,y,-94.49,4,2)
light_strip(28,y+3.14,-120.65,3.14)
cross(28,y+1.01,-121.4,1.97,brass)
for i in range(-11,12):
    a=28+i*.412
    h=6.9-abs(i)*.27
    if abs(i)>2:pillar(steel,a,y,-121.47,.171,h)
    if i%3==0:taper(a,y,-120.83,.54)
hip(28,y+8.54,-108,19.5,29.52,6.14)
box(wood,28,y+8.24,-108,18,.14,28)
box(white,28,y+7.91,-97,5.49,5.25,5.5)
for s in (-1,1):
    box(black,28,y+9.57,-97+2.77*s,3.18,2.96,.21)
    box(black,28+2.77*s,y+9.57,-97,.2,2.96,3.18)
    for i in range(7):
        box(patina,28,y+9.62+i*.41,-97+2.9*s,3.18,.23,.19)
        box(patina,28+2.9*s,y+9.62+i*.41,-97,.19,.23,3.18)
spire(28,y+13.15,-97,4.29,8)
box(white,28,y+13.04,-97,6,.24,6)
cross(28,y+3.69,-93.62,1.18,black)
lights.append([28,y+5.76,-92.96,6,1.25,.39,.1])
finish('38 • Chapel of the Sound')
# Alternating flights lead up to the lantern room.
x,z=-98,-114
for i in range(4):
    storey(i)
    y=14.07+4.5*i
    cut=(x+(-3 if i%2==0 else 3),z+3.5,2.68,7)
    slab(x,z,14,14,y,[prior] if i else (),tile)
    if i==0:
        wall(x,y,z+7,14,False,[(0,2.41,'door'),(-4,1.77,'win'),(4,1.77,'win')],c=lime)
        wall(x,y,z-7,14,False,windows(14),c=lime)
        for t in (-1,1):
            wall(x+t*7,y,z,14,True,windows(14),c=lime)
            lamp(x+t*1.73,y+2.47,z+7.48)
        bureau(x+4.89,y,z+1,'engineer',1)
        pegs(x+3.21,y,z+6.65,5,2)
        matting(x,y,z+5.71,2.72,1.46)
        shelf(x+3.47,y,z-5.62,3.31,'files')
    else:
        frame(x,z,14,14,y,c=lime if i%2==0 else 'a3372801')
        for s in (-1,1):
            box(patina,x,y,z+7.17*s,14.74,.26,.41)
            box(patina,x+7.17*s,y,z,.41,.26,14.74)
        if i==1:
            berth_bed(x+5,y,z-4.39,jade,'cot')
            locker(x-4.77,y,z-5.93,2.62)
            tasklamp(x+4,y+.95,z-4.87,steel)
            millwork(x+3.74,y,z-4.87,.81,1,patina)
        elif i==2:
            millwork(x+3.74,y,z-5.98,3.73,4,patina)
            for k in range(6):pillar(glass,x+2.53+k*.52,y+.95,z-6,.217,.59,.036,6)
            dials(x-4.43,y+.89,z-6.64)
    if i<3:
        stair(*cut,y,i)
        prior=cut
        landing_lamp(x,y,z-4.77)
        landing_lamp(x,y,z+4.77,ice)
    else:
        service_bench(x-3.41,y,z-5.67)
        bureau(x+3.76,y,z-5.91,'engineer')
        dials(x+3.75,y+1.81,z-6.6)
        pillar(steel,x+4.78,y,z-1.54,.078,1.39)
        ring(brass,x+4.78,y+1.41,z-1.54,.493,.033)
        rod(brass,(x+4.17,y+1.62,z-1.54),(x+5.56,y+1.49,z-1.54),.112,.167)
        blocks.append([x+4.78,z-1.54,.51,.51,0])
box(metal,x,y+4.36,z,15.92,.31,15.92)
pillar(lime,x,y+4.59,z,3.63,1.1,n=16)
pillar('ffce8106',x,y+5.69,z,2.75,3.08,n=16)
for j in range(16):
    a=j*pi/8
    pillar(black,x+cos(a)*2.89,y+5.67,z+sin(a)*2.89,.116,3.12)
    if j%4==0:lights.append([x+3*cos(a),y+7,z+3*sin(a),15,3.3,1.31,.37])
pillar(patina,x,y+8.73,z,3.84,2.4,.33,16)
pillar(black,x,y+11,z,.13,2.66)
for t in (-1,1):
    rail(x,z+t*7.7,15.66,y+4.67)
    for j in range(24):box(lime,x+t*7.68,y+4.67,z-7.5+j*.65,.068,.88,.068)
    box(white,x+t*7.68,y+5.48,z,.18,.13,15.68)
storey(0)
finish('39 • North light and watch station')
y=10.07
pavilion(108,-96,20,16,y,ink,(101,-92,2.84,8))
for i in range(2):
    storey(i)
    h=y+i*4.5
    for a in (106,113):fluorescent(a,h+4.11,-96,alarm if i else ice)
    openwall(110,-96,16,False,[-2,5],h,patina)
    locker(104,h,-97.42,2.16)
    if i:
        trestle(112,h,-91.76,3.32,1.76)
        box(paper,112,h+.881,-91.76,2.82,.019,1.31)
        for j in range(5):box(ink,111.1+j*.463,h+.904,-91.76,.013,.012,1.29)
        for j in range(3):clockface(111+j*.97,h+2.61,-95.68)
        console(113,h,-102.82,2)
        dials(114.99,h+.82,-103.65)
        for a in (111.6,112.3):
            rod(steel,(a,h+2.91,-103.64),(a,h+2.91,-103.45),.283)
    else:
        bureau(112.39,h,-94.78,'gate')
        padded(114,h,-89.04,3.63,leather,2)
        for a in (103.52,111.67,115.34):
            dials(a,h+.93,-103.49,2.91)
            millwork(a,h,-103,3.24,3,steel)
            matting(a,h,-101.86,3.29,1.18)
    conduit(102.61,h,-103.55,13.21,3.51)
def mast(j,k):
    a=k*2*pi/3
    r=2.19-j*.118
    return 108+cos(a)*r,19+j*2.5,-96+sin(a)*r
for j in range(13):
    c=rust if j%4<2 else white
    for i in range(3):
        rod(c,mast(j,i),mast(j+1,i),.102)
        rod(c,mast(j,i),mast(j,i+1),.093)
        rod(c,mast(j,i),mast(j+1,i+1),.058)
    if j%3==0:rod(steel,(104,19+2.5*j,-96),(112,19+2.5*j,-96),.105)
pillar(glow,108,51.47,-96,.41,.72)
lights.append([108,51,-96,15,4,.075,.04])
storey(0)
finish('40 • Coast wireless station')
# Burial ground, abandoned labour village and far altar
y=8.07
pavilion(-154,-57,10,12,y,panels,back=False)
shrine(-154,y,-57,3.38)
pegs(-156.84,y,-51.48,4,2)
pegs(-151.16,y,-51.48,4,2)
for j in range(5):plate(-155+j*.5,y+.991,-57.41)
for t in (-1,1):
    for i in range(5):
        x=-154+t*(.96+i*.64)
        box(wine,x,y+.31,-62.47,.59,3.72,.083)
        box(brass,x,y+1.34,-62.41,.054,2.32,.031)
        for j in range(4):taper(x+j*.15,y,-62.01,.14+rand.random()*.54)
    lights.append([-154+t*2,y+1,-62,5,.95,.18,.06])
    for z in (-60,-54):portrait(-154+4.67*t,y+1.4,z,-t,True)
    cross(-154+t*3.93,y,-50.32,1.26)
    vine(-154+t*2.63,y+4.49,-50.51,2.8)
finish('41 • The votive shed')
for s in (-1,1):
    for i in range(4):
        z=-44+i*4.91
        for j in range(3):
            x=-126+s*(3.52+j*3.61)
            box(stone,x,6.93,z,1.61,.26,3.26,0)
            box(lime,x,7.19,z,1.46,.11,3.11)
            if (i+j)%3:cross(x,7.3,z-1.11,.68,stone)
            else:
                box(stone,x,7.29,z-1.12,1,1.21,.34,1)
                box(black,x,7.62,z-.94,.76,.53,.056)
                taper(x,7.31,z-.61,.36)
    for z in (-46,-26):lamp(-126+s*1.74,7.58,z,.82,8)
    box(stone,-126+s*12,6.87,-36,.43,1.21,21,0)
finish('42 • The lost names')
for x,z in [(-134,-6),(-116,5),(-116,-6),(-134,5)]:
    y=6.05
    slab(x,z,10,9,y,c=panels)
    wall(x,y,z-4.5,10,False,windows(10),3.7,damp)
    wall(x-5,y,z,9,True,windows(9),3.7,damp)
    for i in range(13):
        h=.31+rand.random()*2.9
        box(panels,x+5,y,z-4.2+i*.68,.17,h,.58,int(h>1.46))
    for j in range(5):
        rod(wood,(x-5,y+3.54,z-4+j*2),(x+2.36+1.72*sin(j*2.65),y+2.91,z-4+j*2),.12,n=4)
    for j in range(9):
        length=6.9+1.91*(.5+.5*sin(j*4.4+x))
        box(wood,x-4.74+j*.47,y+3.69,z-4.5+length/2,.42,.09,length)
        for k in (-1,1):box(wood,x-4.74+j*.47+k*.141,y+3.69,z-4.5+length,.074,.073,.27+.22*sin(k+j))
    vine(x-3.71,y+3.61,z+4.1,2.5)
    if x==-134 and z<0:
        shelf(x-2.37,y,z-3.74,2.17,'files')
        millwork(x-2.94,y,z-2.51,2.91,4,wood)
        clockface(x-3.86,y+2.84,z-4.19)
        notes(x-2.8,y+.953,z-2.39)
    elif x==-134:
        trestle(x-2.39,y,z-2.76,3.3,1.22)
        for i in range(11):
            a=x-3.83+i*.269
            rod(rope,(a,y+.99,z-3),(a,y+2.82,z-3.3),.019,n=4)
            if i%2==0:rod(rope,(x-3.8,y+1+i*.17,z-3),(x-1.12,y+1+i*.17,z-3.32),.021,n=4)
        for a in (-3.82,-1.12):pillar(wood,x+a,y,z-3.32,.055,2.94)
        stool(x-3.01,y,z-1.77)
    elif z<0:
        berth_bed(x-3.4,y,z-1.51,linen,'cot')
        sink(x+.5,y,z-3.76)
        for i in range(6):box(bone,x-4.79,y+.76+i*.117,z+.77,.041,.016,.23)
    else:
        berth_bed(x-3.4,y,z-1.61,ink,'iron')
        millwork(x-1.76,y,z-2.9,1.63,2,walnut)
        candles(x-1.51,y+.95,z-2.9)
        pegs(x-2,y,z-4.04,3)
    seat(x-2,y,z+2.28,leather)
    urn(x+4,y,z+3.77,1.22,stone)
finish('43 • The old settlement')
