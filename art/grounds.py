"""Exterior dressing. Executed inside estate.py to share the construction kit."""
rust='99412504'
copper='4f716404'
seafoam='99bcab04'
pine='22535205'
rope='b98a5c07'

def ring(c,x,y,z,r,thick,n=16):
    for i in range(n):
        a,b=2*pi*i/n,2*pi*(i+1)/n
        rod(c,(x+r*cos(a),y,z+r*sin(a)),(x+r*cos(b),y,z+r*sin(b)),thick,n=5)

def urn(x,y,z,scale=1,c=lime):
    s=scale
    blocks.append([x,z,.61*s,.61*s,0])
    for h,r,t,d in [(0,.33,.32,.13),(.13,.25,.16,.17),(.3,.16,.43,.32),(.62,.43,.34,.26),(.88,.405,.41,.09)]:
        pillar(c,x,y+h*s,z,r*s,d*s,t*s,12)
    pillar(black,x,y+.961*s,z,.34*s,.02, n=12)
    for i in range(24):
        a=i*2.4
        reach=s*random.uniform(.32,.93)
        lift=s*random.uniform(.22,.62)
        leaf=random.choice(['40612d08','61944608','80964008','31583a08'])
        def point(u,d):
            r=reach*u
            return x+r*cos(a)-sin(a)*d,y+s*.975+lift*u*(3.3-3.1*u)-abs(d)*.48,z+r*sin(a)+cos(a)*d
        for j in range(4):
            for side in (-1,1):
                u,v=j/4,(j+1)/4
                face(leaf,point(u,0),point(v,0),point(v,.103*side*s*sin(pi*v)),point(u,.103*side*s*sin(pi*u)))
        if i%5==1:
            rod('79843808',(x,y+.98*s,z),(x+.23*cos(a),y+1.6*s,z+.23*sin(a)),.021)
            rod('da482608',(x+.23*cos(a),y+1.6*s,z+.23*sin(a)),(x+.32*cos(a),y+1.72*s,z+.32*sin(a)),.055,.006)

def shutter(x,y,z,w,c=pine):
    box(c,x,y,z,w,2.25,.079)
    for j in (-1,1):
        box(c,x+j*(w/2-.045),y,z+.048,.083,2.25,.08)
        box(metal,x,y+1.07+j*.78,z+.104,w,.054,.03)
    for i in range(14):box(c,x,y+.08+i*.144,z+.07,w-.155,.058,.086)

def bench(x,y,z):
    for j in range(5):box(wood,x,y+.44,z+.127*j,2.16,.075,.105)
    for j in range(4):box(wood,x,y+.61+j*.14,z-.05,2.16,.105,.063)
    for s in (-.87,.87):
        box(metal,x+s,y,z,.082,1.14,.083)
        box(metal,x+s,y,z+.48,.082,.64,.083)
        box(metal,x+s,y+.64,z+.24,.082,.074,.54)
    blocks.append([x,z+.25,2.17,.64,0])

def garden_light(x,y,z):
    box(stone,x,y,z,.54,.67,.54,0)
    box(lime,x,y+.67,z,.67,.11,.67)
    lamp(x,y+1.08,z,.71,5)

def vine(x,y,z,width,count=12):
    for i in range(count):
        u=x+random.uniform(-width,width)
        l=random.uniform(.25,1.98)
        for j in range(int(l*10)):
            a=u+.072*sin(j*.7)
            h=y-j*.105
            d=z+.032*sin(i+j)
            rod('45462e08',(a,h,d),(u+.072*sin((j+1)*.7),h-.136,d),.014,n=3)
            b=random.uniform(.083,.175)*(-1)**j
            c=random.choice(['28482708','3f622f08','77783a08'])
            face(c,(a,h,d),(a+b*.2,h+.037,d+.062),(a+b,h-.092,d+.135),(a+b*.4,h-.153,d+.076))

# The arcade opens onto an enclosed carriage court. Keep travel down the centre free.
box(tile,0,4.92,17.92,5.1,.105,6.12)
for s in (-1,1):
    for j in range(5):
        box(lime,2.58*s,4.99,15.57+j*1.22,.19,.095,1.195)
    garden_light(3.12*s,5,16.3)
    urn(3.12*s,5,18.3,.91)
    urn(2.33*s,Y,8.94,.97,'a0563401')
    urn(10.98*s,Y,11.74,1.24)
    urn(18.64*s,Y,10.36,.98)
    bench(14*s,Y,8.8)
    for x in (10.29,13.65,14.82,18.15):shutter(x*s,Y+.83,8.235,.71)
    lamp(14.24*s,Y+3.1,8.56,.83,7)
    for i in range(4):
        box(lime,s*(11.6+2.55*i),Y,12.76,.49,1,.49,0)
        box(white,s*(11.6+2.55*i),Y+1,12.76,.59,.13,.59)
        if i==3:continue
        box(lime,s*(12.875+2.55*i),Y+.84,12.76,2.55,.14,.34,0)
        for j in range(6):
            x=s*(11.94+2.55*i+j*.37)
            pillar(lime,x,Y,12.76,.136,.37,.075)
            pillar(lime,x,Y+.37,12.76,.075,.46,.121)
            pillar(white,x,Y+.53,12.76,.105,.085)
    for x in (8.1,4.05):
        pillar(metal,s*x,Y+3.27,10.51,.02,1.34)
        if x==8.1:lamp(s*x,Y+3.1,10.51,.81,6)
        else:
            pillar(copper,s*x,Y+3.05,10.51,.18,.24,.31)
            vine(s*x,Y+3.25,10.63,.32,6)
    for j in range(8):
        x=s*(11+j*1.16)
        box(stone,x,5,18.6,1.14,.32,.51,0)
        if j%3==0:urn(x,5.32,18.6,.72,'97543801')
    # Copper downpipes and gutter straps
    for z in (-10.23,8.26):
        pillar(copper,18.8*s,Y+.13,z,.075,4.5)
        for j in range(4):pillar(metal,18.8*s,Y+.36+j*1.22,z,.094,.084)
        rod(copper,(18.8*s,Y+.13,z),(18.8*s,Y+.08,z+.36),.076)
    vine(9.46*s,Y+4.64,12.81,1.02,10)
    vine(s*16.31,Y+4.54,8.42,2.4,11)
    for j in range(3):box(lime,s*19.86,Y+4.18,-7+j*6,.39,.39,.44)
for i in range(11):
    for j in range(3):
        box(white,0,Y+4.03+j*.18,12.78,20.8,.044,.114) if i==0 else None
    box(lime,(i-5)*1.96,Y+4.09,12.85,.075,.36,.078)
finish('13 • Carriage court, limestone rails and hanging garden')

# Distinct west and north terraces. Private cabanas with scalloped canvas awnings.
for x,z,w,style in [(-29,-21,11,'96452f07'),(-10,-22.5,9,'37595607'),(15,-22.5,11,'28585607')]:
    box(tile,x,4.975,z+1.39,w+.87,.09,2.88)
    for s in (-1,1):
        for i in (-1,1):shutter(x+s*w*.32+i*1.08,5.83,z+.225,.47)
        urn(x+s*(w*.5-.25),5.07,z+1.85,.82,'b97b5201')
        pillar(wood,x+s*1.72,5,z+2.36,.084,2.87)
        blocks.append([x+s*1.72,z+2.36,.2,.2,1])
        rod(wood,(x+s*1.72,7.89,z+2.36),(x+s*1.72,8.49,z+.05),.064)
    for i in range(12):
        a=x-2.04+i*.34
        c=style if i%2 else lime
        face(c,(a,8.63,z),(a+.34,8.63,z),(a+.34,7.94,z+2.52),(a,7.94,z+2.52))
        face(c,(a,7.94,z+2.52),(a+.34,7.94,z+2.52),(a+.34,7.77,z+2.53),(a+.17,7.67,z+2.55),(a,7.77,z+2.53))
    vine(x-w*.38,8.74,z+.43,1.5,12)
    bench(x-w*.31,5.07,z+.61)
    finish('14 • Canvas loggia '+str(x))
# Tiered fountain landmark and court
x,z=0,-20
pillar(stone,x,4.94,z,3.54,.12,n=24)
pillar(lime,x,5.06,z,2.58,.41,n=24)
pillar(water,x,5.47,z,2.34,.04,n=24)
ring(lime,x,5.54,z,2.45,.14,24)
blocks.append([0,z,4.54,4.54,0])
for y,r in [(5.48,1.22),(6.66,.72),(7.54,.32)]:
    pillar(lime,x,y,z,r*.44,.65,r*.23,12)
    pillar(lime,x,y+.64,z,r*.21,.24,r,16)
    ring(white,x,y+.89,z,r,.055)
    if r>.5:
        for i in range(12):
            a=i*pi/6
            rod('76a3970a',(r*cos(a),y+.86,z+r*sin(a)),(1.16*r*cos(a),y-.07,z+1.16*r*sin(a)),.015)
blocks.append([0,z,1.53,1.53,1])
for s in (-1,1):
    garden_light(s*3.47,5,-18.04)
    bench(s*3.9,5,-25)
    lamp(s*6.53,7.2,-10.51,.71,7)
    urn(s*2.71,Y,-10.68,.78)
    for j in range(3):box(tile,0,4.995,-13.7-j*1.28,3.15,.048,1.23)
for x in (-26,27):
    for z in (-11,-7,-3):vine(x,8.13,z+.09,2,18)
    lamp(x+1.33,7.54,-3,.88,7)
    bench(x+1.37,5,-8.5)
finish('15 • Fountain and arbours')
