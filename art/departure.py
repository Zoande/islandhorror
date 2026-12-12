"""East wing, invitation-only pier and shared story props."""
storey(0)
y=5.07
slab(94,-22,24,26,y,c=tile,thickness=.42)
for s in (-1,1):
    wall(94,y,-22+s*13,24,False,[(0,4.3,'door')]+[(a,2.1,'win') for a in (-9,-5,5,9)] if s==1 else [(8,2.2,'door')],9.1,plaster)
    wall(94+s*12,y,-22,26,True,[(a,2.2,'win') for a in (-10,-5,5,10)]+([(0,3.8,'door')] if s<0 else [(0,2.2,'win')]),9.1,stone)
    for i in range(-2,3):
        a,b=94+11.6*s,-22+i*5
        box(panels,a,10.31,b,1.3,2.65,3.55)
        box('588e9610',a,10.53,b,1.35,2.3,3.25)
        for j in range(5):box(wood,a,10.44,b-1.6+j*.8,1.41,2.51,.06)
        if i%2:lamp(a-s,8.35,b,.89,8)
    for x in ((83,88,100,105) if s==1 else ()):
        pillar(lime,x,y,-7.21,.26,4.54,.21)
        for h in (0,.26,4.21):pillar(white,x,y+h,-7.21,.369,.18)
box(wood,94,14.18,-22,24.3,.33,26.4)
hip(94,14.62,-22,25.39,27.23,5)
box(white,94,9.52,-8,24,.34,4.55)
box(roof,94,9.86,-8,24,.12,4.6)
# Vestibule and cloakroom. Both openings bypass the checkroom.
wall(87,y,-18,18,True,[(-4,3.25,'door'),(3,2.8,'door')],4.5,panels)
millwork(84.62,y,-10.17,3.14,4,walnut,2)
pegs(84.6,y,-9.41,6)
matting(84.55,y,-16,3.52,4.21)
wall(94,y,-30.5,24,False,[(-9,2.6,'door'),(8,3.1,'door')],4.5,ink)
for x,z in [(84.3,-13.21),(103.8,-19.5)]:stair(x,z,2.27,7.4,y,0)
for i in range(2):
    a=93.97+(-1 if i==0 else 1)*4.46
    for j in range(10):
        box(claret if j%2 else velvet,a+(j-4.5)*.167,y,-29.95,.191,8.69,.36+.084*(j%2))
    candles(a,y+.41,-29.52)
    lamp(a,8.35,-29.18,1,7)
box(walnut,94,y+.34,-30.22,7.53,7.61,.3)
box('79675207',94,y+.61,-29.99,7.11,7.11,.16)
for j in range(3):box(gold,93.84+.16*j,y+.92,-29.74,.073,.37,.09)
for i in range(24):
    a,b=i*pi/12,(i+1)*pi/12
    def disc(a,r,h):return 94+sin(a)*r,y+h,-22+cos(a)*r
    face('42192407',disc(a,.01,.015),disc(a,5.51,.015),disc(b,5.51,.015),disc(b,.01,.015))
    for r in (2,4.91,5.32):rod(gold,disc(a,r,.03),disc(b,r,.03),.022,n=4)
    for h,r in ((5.21,2.7),(6.32,1.63),(7.22,.91)):
        rod(brass,disc(a,r,h),disc(b,r,h),.059)
        if i%2==0:
            x,v,z=disc(a,r,h)
            taper(x,v,z,.31)
            rod(brass,(x,v,z),disc(a,r*.51,h+1.06),.022)
            rod(glass,(x,v-.04,z),(x,v-.41,z),.081,.018,n=5)
    if i%2:
        x,v,z=disc(a,4.36,.017)
        pillar(walnut,x,v,z,.32,.49,.35)
        pillar(claret,x,v+.49,z,.345,.115)
        for da in (-.054,.054):rod(brass,disc(a+da,4.58,.44),disc(a+da,4.58,1.26),.023)
        face(claret,disc(a-.063,4.58,.69),disc(a+.063,4.58,.69),disc(a+.063,4.58,1.21),disc(a-.063,4.58,1.21))
        blocks.append([x,z,.56,.56,0])
pillar(brass,94,10.18,-22,.07,4.15)
lights.append([94,9.4,-22,13,1.42,.73,.34])
rug(94,y,-12.85,3.05,7.51)
seat(94,y+.025,-22,claret)
for s in (-1,1):
    pillar(brass,94+s*.27,y+.16,-22.3,.049,1.65)
    pillar(gold,94+s*.27,y+1.81,-22.3,.089,.21,.01)
box(velvet,94,y+.75,-22.29,.49,1.04,.133)
for i in range(3):box(brass,94+.068*(i-1),y+1.45,-22.2,.018,.16,.031)
finish('49 • The Sitting • Chamber and west checkroom')
storey(1)
for x,z in [(84.3,-13.21),(103.8,-19.5)]:
    a=84.5 if x<90 else 103.5
    slab(a,-22,5,26,9.57,[(x,z,2.27,7.4)])
    for u in (-1,1):box(panels,a+2.42*u,9.57,-21.75,.15,1.04,17.4,0)
    for t in range(49):pillar(brass,a+(2.43 if x<90 else -2.43),10.57,-34+t*.5,.036,.16)
    lamp(a,12.42,-31,1,8)
slab(94,-32.75,14,4.5,9.57)
slab(94,-11.01,14,4,9.57)
for z in (-30.52,-13):
    rail(94,z,14,9.57)
table(94,9.57,-11.34,2,1.22,oak)
box(soot,94,10.43,-11.34,.73,.51,.98)
for z in (-11.65,-11.01):
    rod(steel,(93.9,11.21,z),(94.1,11.21,z),.31,n=14)
    rod(black,(93.87,11.21,z),(94.13,11.21,z),.166)
rod(brass,(94,10.73,-11.8),(94,10.73,-12.31),.12,.158)
finish('50 • Gallery and lantern booth')
storey(0)
# Path lights and guarded mooring
for i in range(8):
    a=103+i*8
    b=3+(a-103)*.27
    h=5-(a-103)*.059
    for s in (-1,1):
        pillar(wood,a,h-.65,b+s*3.23,.118,2.19)
        if s==(1 if i%2 else -1):lamp(a,h+1.71,b+s*3.23,1,8)
for i in range(66):
    box(wood if i%3 else oak,164+i*.37,1.07,20,.36,.23,5.72)
for i in range(43):box(walnut if i%3 else oak,185,1.085,10.3+i*.46,6.43,.215,.45)
for x in range(165,184,4):
    for s in (-1,1):
        pillar(wood,x,-2,20+s*2.7,.18,4.38)
        lamp(x,2.66,20+s*2.7,.86,6)
for x in (182.6,187.31):
    for z in (11,16,24,29):
        pillar(wood,x,-2,z,.17,6.61)
        if z in (16,24):lamp(x,3.66,z,.83,7)
box(walnut,185,4.56,20,7,.21,19.86)
hip(185,4.86,20,7.25,20,1.89)
for x,z in [(183.6,12.5),(184,27.52)]:
    box(wood,x,1.31,z,1.44,.95,1.67,0)
    box(steel,x,2.27,z,1.5,.04,1.75)
    for i in range(4):ring(rope,x,2.33+.068*i,z,.49,.041)
pillar(steel,170,1.3,21.82,.095,1.37)
pillar(brass,170,2.61,21.82,.292,.28,.124)
box(claret,170,2,21.82,.38,.38,.28)
box(wood,190.31,1.18,20,4.93,.13,2.76)
for s in (-1,1):
    for j in range(5):pillar(brass,188+j,1.31,20+s*1.35,.043,.92)
    for h in (1.69,2.23):rod(rope,(188,h,20+s*1.35),(192,h,20+s*1.35),.051)
    pillar(glow,192,2.23,20+s*1.35,.082,.16)
box(claret,190.31,1.31,20,4.9,.016,1.88)
finish('51 • Passenger pier and freight bell')
# Tapered displacement hull, long band of brass portlights and stepped sun decks
for i in range(36):
    def hull(u,s,h):
        return 197+s*(3.74+.79*h)*(1-.98*max(0,(11-u)/11)**1.73-.11*max(0,(u-32)/4)), -.81+3.27*h+.69*max(0,1-u/10),2+u
    for s in (-1,1):
        for h,k,c in [(0,.33,soot),(.33,.41,brass),(.41,.91,'172e3b04'),(.91,1,white)]:
            if s==-1 and 16<=i<20 and h>.4:continue
            face(c,hull(i,s,h),hull(i+1,s,h),hull(i+1,s,k),hull(i,s,k))
        if i%2 and 11<i<34 and i not in (17,19):
            a,h,b=hull(i,s,.71)
            rod(brass,(a-.076,h,b),(a+.076,h,b),.25,n=12)
            rod('f1b26906',(a-.081,h,b),(a+.081,h,b),.172,n=12)
        a,h,b=hull(i,s,1)
        u,v,w=hull(i+1,s,1)
        if s==-1 and 16<=i<20:continue
        pillar(steel,a,h,b,.033,.78)
        for j in (.39,.78):rod(steel,(a,h+j,b),(u,v+j,w),.036)
    if i<16 or i>=20:face(oak,hull(i,-1,1),hull(i,1,1),hull(i+1,1,1),hull(i+1,-1,1))
# Recessed boarding companionway with a brass-edged runner and saloon doors
for j in range(7):
    box(walnut,192.85+j*.35,1.11,20,.36,.19+.185*j,4.02)
    box(claret,192.85+j*.35,1.31+.185*j,20,.36,.025,1.88)
    box(brass,192.69+j*.35,1.31+.185*j,20,.03,.032,1.9)
for s in (-1,1):
    box(walnut,193.26,.53,20+s*2,1.8,2.78,.17)
    box(brass,193.26,3.31,20+s*2,1.8,.08,.2)
    box(glow,193,2.61,20+s*1.9,.32,.49,.11)
for j in range(3):
    h=2.46+j*2.47
    a,b=10+2*j,33-j*5
    block=6.7-j*.9
    box(white,197,h,(a+b)/2,block,2.49,b-a)
    box(soot,197,h+.92,(a+b)/2,block+.04,1.21,b-a+.11)
    box(lime,197,h+2.35,(a+b)*.5,block+1.28,.25,b-a+2)
    for s in (-1,1):
        for k in range(a,b,2):
            box(white,197+s*block*.5,h+.92,k,.19,1.36,.115)
            if k%4==0:box('d6a56306',197+s*(block*.5+.03),h+1,k+.74,.043,.9,1.29)
        for k in range(4):box(white,197+s*k*.81,h+.92,a,.089,1.36,.19)
for s in (-1,1):
    box(walnut,193.48,2.46,20+s*.57,.32,2.42,1.13)
    for h in (2.65,3.85):
        box(brass,193.31,h,20+s*.57,.035,.83,.88)
        box(oak if h<3 else 'efa45206',193.28,h+.06,20+s*.57,.032,.71,.76)
    pillar(brass,193.21,3.36,20+s*.13,.041,.44)
pillar(steel,197,9.95,19,.156,5.91,.068)
for h in (11.4,13.4):box(white,197,h,19,4.81,.11,.39)
pillar(glow,197,15.87,19,.102,.18)
for z in (6,34):rod(metal,(197,14.8,19),(197,3.28,z),.016)
box(soot,197,-.42,38,7.57,2.81,.11)
finish('52 • The Argosy')

