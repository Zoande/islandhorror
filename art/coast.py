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
        if z%3==0:pile(a,y+.51,z,2)
    lamp(28+2.13*s,y+2.67,-93.41,1.27,10)
    box(stone,28+s*2.35,y,-93.76,.66,9,.81,1)
    for z in (-119,-115):urn(28+s*7.3,y,z,1.34)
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
shrine(28,y,-118.16,3.43)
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
        desk(x+3.47,y,z+1)
        shelf(x+3.47,y,z-5.62,3.31,'files')
    else:
        frame(x,z,14,14,y,c=lime if i%2==0 else 'a3372801')
        for s in (-1,1):
            box(patina,x,y,z+7.17*s,14.74,.26,.41)
            box(patina,x+7.17*s,y,z,.41,.26,14.74)
        for t in (-1,1):chest(x+t*5.81,y,z-5.62,metal)
    if i<3:
        stair(*cut,y,i)
        prior=cut
        landing_lamp(x,y,z-4.77)
        landing_lamp(x,y,z+4.77,ice)
    else:
        service_bench(x-3.41,y,z-5.67)
        console(x+3,y,z,2)
        desk(x+2.37,y,z+3.41)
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
    for a in (106,113):
        console(a,h,-102)
        desk(a,h,-92)
        fluorescent(a,h+4.11,-96,alarm if i else ice)
    openwall(110,-96,16,False,[-2,5],h,patina)
    for a in (104,111):locker(a,h,-96.8,2.16)
    shelf(116.51,h,-89,2.07,'files',-1)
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
        rod(wood,(x-5,y+3.54,z-4+j*2),(x+3.76,y+2.91,z-4+j*2),.12,n=4)
    for j in range(9):box(wood,x-4.74+j*.47,y+3.69,z,.42,.09,9)
    vine(x-3.71,y+3.61,z+4.1,2.5)
    if x==-134:
        shelf(x-2.19,y,z-3.67,2.73,'files')
        desk(x+1.28,y,z-.32)
    else:
        chest(x+1.19,y,z+2)
        bed(x-2,y,z,linen,True)
        candles(x+1.19,y+.73,z+2)
    chair(x-2,y,z+2.28)
    urn(x+4,y,z+3.77,1.22,stone)
finish('43 • The old settlement')
