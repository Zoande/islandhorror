"""Salt damage, obsolete infrastructure, and clues left by the household."""
# The dry north mouth of the old sea gallery.
def basalt(x,y,z,w,h,d):
    seed=rand.random()
    def vertex(i,j):
        a=i*pi/4
        r=(.88+.12*sin(2*a+seed*9+j))*(1,.98,.79,.51)[j]
        return (x+w*r*cos(a)+j*.12,y+h*((0,.36,.78,1)[j]+.04*cos(3*a+seed*2)),z+d*r*sin(a))
    for j in range(3):
        for i in range(8):
            c=rand.choice(['534f470f','4a48430f','6561580f','4344420f'])
            face(c,vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1))
    face('35432b0f',*[vertex(i,3) for i in range(8)])
for s in (-1,1):
    for i in range(7):
        x,z=-138+s*(5.8+.97*sin(i*.8)),21+i*1.89
        basalt(x,4.52,z,3.38,4+rand.random()*3,2.52)
        blocks.append([x,z,5.87,3.82,1])
    for i in range(8):
        x,z=-138+s*(4+rand.random()*4.6),18.6+rand.random()*1.1
        basalt(x,4.6,z,.47+rand.random(),.91+rand.random(),1)
        blocks.append([x,z,1.22,1.24,0])
    pillar(wood,-138+s*2.35,5,21.5,.19,3.21)
    rod(wood,(-138+s*2.35,7,21.5),(-138+s*1.01,8.17,21.5),.136,n=4)
for z in (22,25.6,29,32):
    basalt(-138.5,8.19,z,6,3.34+rand.random(),4.02)
    box(wood,-138,7.99,z,5.87,.31,.31)
for i in range(4):
    basalt(-142+i*2.7,4.4,33,2.61,5.83,2.8)
box(stone,-138,4.78,33,11,4.82,3.52,1)
for x in (-142,-139,-135):vine(x,8.87,19.1,2.11,18)
finish('44 • Basalt portal')
storey(-1)
y=Y-4.5
# Wet channels reflect the industrial lights. Low walkable water is cosmetic.
box('2a48490a',-86,y+.016,20,87.7,.018,5.45)
box('2340400a',45,y+.016,-46.5,20,.018,8.97)
for i in range(10):
    x=-126+i*8.46
    for j in range(8):box(black,x+j*.101,y+.044,20,.051,.035,5.54)
    for t in (-1,1):box(rust,x+.35,y+.051,20+t*2.34,.88,.076,.14)
for i in range(14):
    x=-39+i*6
    for j in (0,1):
        z=-9.62 if not j else 13.62
        for a in range(3):box(metal,x+2.42,y+.13+a*.26,z,.24,.093,.19)
    if i%2==0:
        # Distinct station stripes and enamel roundels on the piers
        for z in (-4,2,8):
            for h in (.38,1.77,1.96):
                box(['c8893904',patina,'a6372304'][i//5],x+3,y+h,z,.745,.112,.745)
for x in range(-38,32,9):
    for z in (18.4,23.57):
        for j in range(13):
            h=y+3.46-.18*j
            if j%2==0:
                box(metal,x,h,z,.042,.23,.115)
            else:
                for s in (-1,1):box(rust,x+s*.064,h,z,.023,.24,.036)
                for k in (0,.21):box(rust,x,h+k,z,.139,.028,.037)
for x,z in [(-20,-14),(9,-11),(17,-27),(-33,21),(32,21),(-5,9)]:
    for i in range(18):
        r=rand.uniform(.018,.169)
        pillar('4919140a',x+rand.uniform(-.57,.57),y+.025,z+i*.094,r,.007,n=6)
finish('45 • Tide marks and marked bays')
storey(0)
# Operating lights and curtains separate the examination bays.
def screens(x,y,z):
    for j in range(14):
        a=x+j*.162
        box('436d6907',a,y+.28,z+sin(j*3.9)*.062,.17,2.17,.06)
        box(enamel,a,y+2.41,z+sin(j*3.9)*.062,.17,.1,.07)
    for a in (x,x+2.11):
        pillar(steel,a,y,z,.03,2.65)
        box(steel,a,y+.03,z,.06,.044,.66)
    blocks.append([x+1.06,z,2.31,.2,1])
def operating_light(x,y,z):
    rod(steel,(x+.86,y+4.4,z),(x+.86,y+3.28,z),.083)
    rod(steel,(x+.86,y+3.28,z),(x,y+2.76,z),.074)
    pillar(enamel,x,y+2.58,z,.63,.24,.27)
    for i in range(6):
        a=i*pi/3
        pillar('c2e6df06',x+.37*cos(a),y+2.54,z+.37*sin(a),.128,.07)
    lights.append([x,y+2.36,z,4.5,.55,1.05,1])
for x in (56,68):
    operating_light(x,5.07,-7.41)
    screens(x-1.09,5.07,-9.73)
    notes(x,5.11,-5.22)
for x in (52,68):
    for z in (1.41,-12.35):urn(x,5.07,z,.91,white)
for x,z in [(60,-1),(60,-15),(67,-6)]:
    box(ink,x,5.083,z,1.75,.012,1.62)
    box(lime,x,5.095,z,.38,.008,1.18)
    box(lime,x,5.095,z,1.18,.008,.38)
for x in (49.41,70.59):
    for i in range(3):
        box(steel,x,5.07,3.33+i*.15,.1,9.12,.1)
    vine(x,9.63,3.49,.62,7)
# Distinct interior wear and ceremony on the upper levels
storey(1)
for s in (-1,1):
    for x in (7.2,12.1,15.2,19.1,22.53,27.23):
        box(panels,s*x,10.05,-2.81,1.37,1.1,.07)
        box(brass,s*x,11.1,-2.74,1.43,.04,.06)
    for x in (9.17,17.4):
        for z in (3.33,4.54):
            notes(x*s+2.42,10.08,z,3)
storey(2)
for x in (-17.7,-12.3,-7.7,-2.3):
    operating_light(x,Y+9,3.66)
    screens(x-1.12,Y+9,6.42)
    for j in range(7):box(wine,x-.43+j*.154,Y+9.86,3.68+.24*sin(j),.13,.027,.093)
for x in (5,15):
    for i in range(5):notes(x+rand.uniform(-3.8,3.8),Y+9.03,rand.uniform(-8,-4),4)
for s in (-1,1):
    for i in range(5):
        a=s*(2.5+.91*i)
        box(velvet,a,Y+9.94,-27.42,.82,3.38,.074)
        box(brass,a,Y+10.43,-27.37,.044,2.59,.028)
        taper(a,Y+9,-27,.37)
finish('46 • Isolation screens and the ritual gallery')
storey(0)
# Moon garden and drive. Glimpses of paired limestone lights from the road.
for s in (-1,1):
    for z in (32,47,63):
        garden_light(4.62*s,5,z)
        for k in (-1,1):
            box(stone,4.62*s,5,z+1.5*k,.43,.33,2.27,0)
            box(lime,4.62*s,5.33,z+1.5*k,.47,.07,2.27)
    for x in (34,52):
        garden_light(s*x,5,52)
    for z in (16,26):garden_light(s*36,5,z)
    for z in (-33,-52):garden_light(s*32,5,z)
    for x in (47,57):
        vine(x,9.53,48.38,1.53)
    for z in (-23,-8,6):
        box(copper,s*29.33,Y,z,.16,8.8,.17)
        for j in range(8):box(rust,s*29.33,Y+.35+j,z,.25,.081,.29)
    for x in (4,13.58,20.54,28.27):
        vine(s*x,14.4,8.58,1.12)
    for z in (10,12):
        box(panels,s*10.1,Y+4.22,z,.23,.24,2.1)
finish('47 • The moon garden')
