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
    lamp(s*6.53,7.2,-7.51,.71,7)
    urn(s*2.71,Y,-8.19,.78)
    if s==1:
        for j in range(3):box(tile,0,4.995,-11.7-j*1.28,3.15,.048,1.23)
finish("15 • Fountain")
for x in (-38,38):
    for z in (-11,-7,-3):vine(x,8.13,z+.09,2,18)
    lamp(x+1.33,7.54,-3,.88,7)
    bench(x+1.37,5,-8.5)
finish('Garden arbours')

# East service lane. Rusted corrugated lean-to, an open yard and detached tank.
def drum(x,z,c=rust):
    pillar(c,x,5,z,.34,1.03,n=14)
    for h in (0,.29,.69,.97):pillar(metal,x,5+h,z,.358,.048,n=14)
    pillar(metal,x+.16,6.03,z,.052,.044)
    blocks.append([x,z,.63,.63,0])

box('938b7c01',34,4.92,2.4,10.6,.126,4.44)
for j in range(34):
    x=28.74+j*.308
    c=random.choice([rust,'7c584304','54473b04','73453104'])
    for k in (0,1):
        a,b=x+k*.154,x+(k+1)*.154
        h,H=8.65+.062*k,8.65+.062*(1-k)
        face(c,(a,h,.38),(b,H,.38),(b,H-.59,4.42),(a,h-.59,4.42))
box(metal,34,7.89,4.19,10.58,.21,.18)
for x in (29.2,32.2,35.8,38.8):
    box(metal,x,5,4.17,.145,2.98,.145,1)
    rod(metal,(x,7.23,4.18),(x,8.27,2.94),.063)
    rod(metal,(x,8.54,.46),(x,8,4.24),.072)
    box(rust,x,5,4.17,.227,.54,.227)
    for h in (5.16,5.37):box('e5ab4d04',x,h,4.17,.232,.078,.232)
# Generator with inset radiator fins, warning stripes, leads and exhaust
box(black,30.73,5.05,2.92,2.29,.19,1.28,1)
box('b7832a04',30.73,5.24,2.92,2.14,1.29,1.18)
box(metal,30.73,6.53,2.92,2.19,.084,1.26)
box(black,30.47,5.41,3.52,1.34,.92,.07)
for i in range(13):box('827c6b04',30.47,5.46+i*.065,3.57,1.25,.029,.054)
box(metal,31.48,5.72,3.52,.42,.58,.06)
for i in range(4):box(glow if i==0 else lime,31.36+i*.077,6.18,3.56,.039,.037,.036)
pillar(metal,30,6.53,2.69,.105,3.38)
pillar(rust,30,8.52,2.69,.15,.37)
rod(metal,(30,9.91,2.69),(29.7,10.17,2.69),.109)
for j in range(3):
    x=30.62+j*.27
    pillar(copper,x,6.56,2.6,.041,.5)
    rod(copper,(x,7.05,2.6),(x,7.05,.58),.041)
    pillar(copper,x,7.04,.74,.042,1.51)
for i in range(22):
    def lead(t):
        return 31.54+4.8*t,5.063+.69*max(0,1-t*6)**2,3.64+.44*sin(t*12)+.19*sin(t*31)
    rod(black,lead(i/22),lead((i+1)/22),.025,n=5)
box(metal,37,5.05,1.28,1.49,2.34,.58,1)
for x in (36.65,37.35):
    box('44635904',x,5.21,1.61,.66,2,.079)
    box(white,x,6.49,1.66,.35,.17,.036)
    for i in range(5):box(metal,x,6.81+i*.061,1.67,.54,.031,.044)
    for i in range(3):box(metal,x-.13+i*.13,6.53,1.68,.041,.085,.028)
box(metal,30.83,7.89,3.28,1.98,.13,.28)
box('a8ffed06',30.83,7.78,3.28,1.87,.1,.167)
lights.append([30.83,7.64,3.47,7,.21,1.11,1.09])
for x,z in [(36.6,3.6),(37.45,3.76),(38.17,2.82),(39.2,6.23),(29,6)]:
    drum(x,z)
for i in range(5):
    box(wood,38,5.05+.19*i,6.3,1.32,.11,1.1,0)
    for j in (-1,1):box(wood,38+j*.43,5.15+.19*i,6.3,.12,.1,1.1)
for i in range(10):
    x=36+i*.38
    box(wood,x,4.95,7.54,.29,1.51+random.random()*.54,.094,1)
for h in (5.36,6.19):box(black,37.8,h,7.47,3.96,.144,.084)
for i in range(7):
    z=-4+i*1.95
    pillar(metal,39.82,5,z,.067,2.2)
    if i==6:break
    for y in (5.16,7):box(metal,39.82,y,z+.975,.056,.055,2.04)
    for s in (-1,1):
        rod(metal,(39.82,5.16,z+.975+s*.975),(39.82,7,z+.975-s*.975),.021,n=4)
blocks.append([39.82,1.85,.13,11.76,1])
# Water tower beacon
for i in (-1,1):
    for j in (-1,1):
        x,z=38+i*1.34,-10+j*1.34
        box(rust,x,5,z,.19,6.36,.19,1)
        for brace_height in (5,8):
            rod(metal,(x,brace_height,z),(38-i*1.34,brace_height+3,z),.052)
            rod(metal,(x,brace_height,z),(x,brace_height+3,-10-j*1.34),.052)
pillar(metal,38,11,-10,2.16,.22,n=20)
pillar('85644305',38,11.21,-10,1.92,3.24,n=20)
for j in range(6):pillar(metal,38,11.4+j*.56,-10,1.97,.081,n=20)
pillar(copper,38,14.45,-10,2.19,.8,.054,20)
pillar(glow,38,15.25,-10,.095,.34)
vine(36.75,8.12,4.32,.65,6)
finish('16 • Service lane and header tank')

# Pool deck. Canvas parasols, wet towels, maintenance steps and lifebuoy.
for x,z in [(40.4,-25.1),(40.4,-20.9),(38.33,-28.3)]:
    pillar(wood,x,5,z,.052,3.37)
    pillar(lime,x,5,z,.32,.16)
    blocks.append([x,z,.31,.31,0])
    for i in range(12):
        def canopy(a,r):return x+cos(a)*r,8.35-r*.37,z+sin(a)*r
        a,b=i*pi/6,(i+1)*pi/6
        c='a0392807' if i%2 else 'e2c89307'
        p,q=canopy(a,1.97),canopy(b,1.97)
        face(c,(x,8.35,z),p,q)
        face(c,p,q,(q[0],q[1]-.12,q[2]),(p[0],p[1]-.12,p[2]))
        rod(wood,(x,7.23,z),canopy(a,1.56),.017,n=4)
    pillar(gold,x,8.34,z,.081,.11)
for x,z in [(37.95,-18.7),(37.95,-23.6),(25.42,-27.76)]:
    pillar(lime,x,5.08,z,.078,.69)
    pillar(lime,x,5.74,z,.59,.056,n=14)
    blocks.append([x,z,.92,.92,0])
    for j in range(2):
        pillar(pine,x+.24*j,5.8,z,.074,.21,.062)
        pillar(pine,x+.24*j,6.01,z,.06,.12,.021)
        pillar(copper,x+.24*j,6.13,z,.022,.057)
for j in range(9):
    c=white if j%2 else '347e8d07'
    box(c,41.38,5.445,-23.34+.09*j,.68,.02,.09)
    box(c,41.11,5.19,-23.34+.09*j,.08,.28,.09)
for x in (29.3,30.1):
    for i in range(10):
        def rail(t):return x,5.59+.47*sin(pi*t),-15.15+.52*cos(pi*t)
        rod('cbd8d504',rail(i/10),rail((i+1)/10),.046)
    for z in (-15.67,-14.63):pillar('cbd8d504',x,5,z,.047,.59)
box(wood,36.64,5,-14,.18,2.38,.18,0)
for i in range(32):
    def life(j):return 36.64+cos(j*pi/16)*.49,6.54+sin(j*pi/16)*.49,-13.82
    rod(white if i%8<2 else 'ec4c1a07',life(i),life(i+1),.115)
for x in (27.23,36.77):
    for z in (-18,-27.8):
        pillar('83e7cf06',x,5.083,z,.091,.024)
        lights.append([x,5.44,z,5,.06,.73,.68])
for x in (25.52,38.52):
    for z in (-14,-32):
        garden_light(x,5,z)
    for z in (-16,-30):
        urn(x,5.04,z,.83,'99665201')
for i in range(9):
    x=24.36+1.91*i
    box(stone,x,5,-33.5,1.87,.74,.43,0)
    box(lime,x,5.73,-33.5,1.94,.13,.54)
    if i%2==0:
        pillar(wood,x,5.82,-33.5,.095,3.25)
        blocks.append([x,-33.5,.23,.23,1])
        if i<8:
            for j in range(14):
                def festoon(t):return x+t*3.82,8.92-.59*sin(t*pi),-33.5
                rod(black,festoon(j/14),festoon((j+1)/14),.018,n=4)
                if j%3==1:
                    a,b,d=festoon(j/14)
                    pillar(light if j%4 else metal,a,b-.146,d,.052,.109)
finish('17 • Pool deck and festoons')

# The staff garden has a worktable, a shaded wash line and a potting rack.
for s in (-1,1):
    x=-32+s*4
    pillar(wood,x,5,2,.095,3.24)
    blocks.append([x,2,.25,.25,1])
    pillar(lime,x,5,2,.177,.64)
    box(wood,x,7.84,2,.18,.16,2)
    urn(x,5,5,.93,'86513701')
for z in (1.24,2.76):
    def sag(t):return -36+t*8,7.92-.44*sin(t*pi),z
    for j in range(32):rod(rope,sag(j/32),sag((j+1)/32),.018,n=4)
    for j in range(4):
        t=.04+j*.24
        c=random.choice(['ddd3c40d','bdb1930d','6d87790d'])
        h=1.79 if j!=2 else 1.16
        def sheet(k,y):
            x,b,u=sag(t+k*.17)
            return x+y*.21,b-y,u+.084*sin(26*k)+y*.106
        for i in range(12):
            a,b=i/12,(i+1)/12
            face(c,sheet(a,0),sheet(b,0),sheet(b,h),sheet(a,h))
            if i in (0,11):
                x,y,u=sheet(a,0)
                box(wood,x,y-.081,u,.047,.18,.067)
        blocks.append([-36+(t+.084)*8,z,1.33,.24,1])
for i in range(6):
    box(wood,-34.79,5.86,5.33+i*.139,3.43,.107,.116,0)
    for x in (-36.30,-33.28):box(wood,x,5,5.33+i*.139,.17,.89,.16)
    pillar('a85d3501',-36.18+i*.37,5.96,5.56,.116,.27,.15)
    pillar(black,-36.18+i*.37,6.23,5.56,.128,.021)
lamp(-33.51,6.87,6.03,1.2,8)
for i in range(4):
    urn(-26.1,5,[7.1,11.86,13.55,15.25][i],.74,'a76a4501')
vine(-28.5,8.89,15.87,1.49)
vine(-35.6,8.91,15.87,1.45)
bench(-32,5,16.51)
garden_light(-28,5,17.41)
for x in (-35.01,-29.24):
    fixture('linen',x,5,2.76,1.34)
finish('18 • West laundry court')
