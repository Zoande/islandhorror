"""Private apartments. Preserve the through lanes between suites."""
storey(1)
y=Y+4.5
for s in (-1,1):
    rug(s*17.3,y,-1,22.4,2.31)
    for i in (7.1,11.86,14.42,19.1,22.4,27.3):
        if s>0 or i!=14.42:portrait(i*s,y+1.22,-2.73)
        portrait(i*s,y+1.22,.73,-1)
        if i in (11.86,22.4):light_strip(i*s,y+3.68,-2.39,1.52)
    for x in (15,23,27):landing_lamp(s*x,y,-1)
    for x in (9.3,17):
        a=s*x
        rug(a,y,5.08,5.72,4.52,'254f4a0e' if s<0 else fabric)
        drape(a,y,7.6,2.2,wine if s>0 else jade)
    # Both dressing rooms have unbroken rails on the wall returns.
    for k in (-1,):
        a=s*(17+k*2.15)
        pegs(a,y,-9.62,3,c=walnut)
    bureau(s*14.77,y,-3.87,'vanity',2)
    locker(19.21*s,y,-9.24,2.09,oak)
    landing_lamp(17*s,y,-6.47)
    # Guests sleep away from the swing of the communicating doors
    berth_bed(27.54*s,y,-7.95,jade if s<0 else claret,'iron')
    millwork(22.83*s,y,-9.17,2.31,2,oak)
    tasklamp(22.83*s,y+.95,-9.15,ink)
    pegs(27.44*s,y,-3.39,4,2)
    rug(25*s,y,-6,3.8,3.3)
    # Distinct plumbing, no carpet under water
    a=25*s
    landing_lamp(a,y,4.35,ice)
    matting(a,y,4.31,2.21,.84)
    box(porcelain,a,y+.002,4.59,7.5,.018,6.52)
    if s<0:
        wash(-25,y,6.71)
        stool(-22.54,y,6.91,wood)
        for i in range(3):box(linen,-22.54,y+.54+i*.067,6.91,.54,.066,.381)
        with turn(-27.69,5.62,1):lattice(-27.69,y+.24,5.62,3,2.37)
    else:
        for xx in (23,24.64):
            sink(xx,y,7.24,2)
            with turn(xx,7.67,2):mirror(xx,y+1.76,7.67,1.19,1.4)
        gauze(27.32,y+.18,5.3,2.48,2.5,jade)
    for z in (-24,-13):
        table(6*s,y,z)
        lampstand(6*s,y+.87,z)
    padded(14.56*s,y,-26.91,4.8,leather)
    landing_lamp(s*24,y,-16)
    for a in (11.2,18.42):pegs(a*s,y,-27.64,3)
# West rooms
berth_bed(-10.92,y,6.19,'325e5a07','sleigh',2)
millwork(-8.66,y,6.87,1.51,2,oak,2)
lampstand(-8.66,y+.95,6.98)
bottle(-8.19,y+.95,6.87,jade)
gauze(-11.11,y+.21,3.32,2.39,2.66,'687a7207')
padded(-7.12,y,2,1.59,leather)
berth_bed(-18.82,y,6.24,claret,'sleigh',2)
piano(-14.68,y,1.79)
pile(-14.69,y+1.68,1.79,4)
mannequin(-19.42,y,-4.59)
pillar(oak,-17,y,-7.91,.69,.109,n=16)
# Nursery
a=-7.65
table(a,y,-8.92,1.9,1,white,.43)
for t in (-1,1):
    for i in range(11):box(lime,a-.87+i*.174,y+.43,-8.92+.49*t,.035,.72,.034)
    box(white,a,y+1.12,-8.92+.49*t,1.94,.075,.069)
seat(-8.1,y,-4.37,velvet,2)
rug(-9.33,y,-6.57,4.89,3.16)
for j in range(17):
    t=j*pi/8.5
    x,z=-9.62+1.29*cos(t),-6.57+.88*sin(t)
    for h in (.82,.91):
        rod(oak,(-9.62+1.29*h*cos(t),y+.063,-6.57+.88*h*sin(t)),(-9.62+1.29*h*cos(t+.37),y+.063,-6.57+.88*h*sin(t+.37)),.026,n=4)
    if j<4:
        box([red,ink,oak,patina][j],x,y+.12,z,.36,.19,.24)
        for k in (-1,1):rod(black,(x+k*.1,y+.112,z-.14),(x+k*.1,y+.112,z+.14),.071)
table(-9.18,y,-8.94,.69,.68)
lampstand(-9.18,y+.87,-8.94)
landing_lamp(-9.3,y,-6,alarm)
# East apartments
bed(9.64,y,6.21,wine)
millwork(7.54,y,7.19,1.74,2,walnut,2)
candles(7.55,y+.95,7.19)
padded(17,y,6.89,4.32,jade,2)
for i in range(2):
    pillar(oak,16.28+i*.84,y,5.21,.12,.438+i*.171)
    pillar(wood,16.28+i*.84,y+.436+i*.171,5.21,.408,.075)
millwork(19.41,y,1.87,2.19,3,oak)
lampstand(19.41,y+.95,1.87)
mannequin(18.86,y,-4.21,black)
bureau(6.99,y,-9.15,'study')
padded(11.54,y,-4.21,1.79,wine,2)
# Linen and accounts
shelf(-26,y,-27.25,4,'linen')
shelf(-22,y,-27.25,3.47,'linen')
trestle(-27.1,y,-20,1.54,3.29)
for i in range(4):box(linen,-27.18,y+.882+i*.108,-20.4,1.07,.103,.58)
pegs(-24,y,-22.22,5,2)
cart_shelf(-21.33,y,-16.66)
bureau(24,y,-20.87,'registrar',0)
rug(24,y,-18.54,6.6,8.65)
shelf(24,y,-27.25,6.61,'files')
padded(24,y,-14,3.11,claret,2)
for x in (21.22,26.77):lattice(x,y+.92,-21,2.31,2.04)
millwork(26.77,y,-21,2.28,3,wood)
millwork(21.22,y,-21,2.28,3,wood)
clockface(24,y+3.21,-27.24)
finish('29 • Alterations, reception suites, nursery and accounts')
storey(2)
y+=4.5
for s in (-1,1):
    rug(5.32*s,y,-18.55,3.5,15,'3042480e')
    for z in (-25,5):bench(24*s,y,z)
    urn(27*s,y,-3,.97,patina)
    landing_lamp(15*s,y,-24,alarm)
    landing_lamp(15*s,y,-1)
    light_strip(6*s,y+3.8,-1,2.36,ice)
    with turn(28.7*s,-15,1 if s>0 else -1):
        pegs(28.7*s,y,-15,3)
    pegs(5.9*s,y,-26.83,6,c=brass)
    millwork(6*s,y,-26.41,3.4,4,walnut)
    mannequin(3.21*s,y,-24.39,black if s>0 else claret)
    candles(6*s,y+.96,-26.39)
    for j in range(3):
        box(brass,6*s,y+.116+j*.063,-26.84,3.55,.021,.84)
    for z in (-19.7,-16.29):padded(7.74*s,y,z,2.62,claret,s)
mirror(0,y+.87,-27.53,3.69,2.86)
matting(0,y,-24.78,4.81,2.93)
# Mechanical landing and wash station
sink(-11.81,y,-27.3)
conduit(-19.21,y,-27.6,7.28)
pegs(18,y,-27.62,6)
dials(12.32,y+1,-27.57)
millwork(13.45,y,-26.98,3.89,5,patina)
# Clinical wing
for x in (-17.9,-12.5,-3.21):
    bed(x,y,-7.91,enamel,True)
    box(steel,x,y+1.3,-9.59,1.98,.49,.108)
    for i in range(3):box(lime,x+.38*(i-1),y+1.44,-9.49,.28,.19,.087)
    if x!=-12.5:landing_lamp(x,y,-6,ice)
seat(-14.6,y,-4.29,leather)
bureau(-8.35,y,-8.99,'engineer',0)
cart_shelf(-1.61,y,-4)
box('738a7812',-10.18,y+.014,-1,20,.02,3.55)
conduit(-18.17,y,.76,9,3.32)
# One procedure table on a pedestal and one purpose-built casting chair.
for a in (-15,-5):
    box('829e9211',a,y+.012,4.51,9.44,.024,6.52)
    matting(a,y+.022,4.51,3.21,3.32)
    pillar(soot,a,y+.059,4.42,.62,.18,.43)
    pillar(steel,a,y+.231,4.42,.21,.53)
    if a==-15:
        box(steel,a,y+.76,4.43,1.09,.135,2.59,0)
        box(jade,a,y+.893,4.43,1.033,.135,2.5)
        box(linen,a,y+1.03,3.58,.91,.162,.52)
        cart_shelf(-12.93,y,5.49)
        with turn(-17.7,5.5,1):gauze(-17.7,y+.4,5.5,3.27,2.36,patina)
    else:
        box(walnut,a,y+.687,4.42,1.39,.133,1.23,0)
        box(leather,a,y+.82,4.43,1.13,.124,1.19)
        for i in range(10):box(leather,a,y+.91+.106*i,3.89-.03*i,1.17,.111,.166)
        box(walnut,a,y+1.97,3.5,.76,.32,.26)
        box(steel,a,y+.337,5.27,1.29,.087,.66)
        for s in (-1,1):
            rod(steel,(a+s*.62,y+.821,4.83),(a+s*.62,y+1.23,4.83),.06)
            box(wood,a+s*.62,y+1.198,4.37,.23,.093,1.29)
            rod(steel,(a+s*.52,y+.72,4.58),(a+s*.52,y+.37,5.24),.036)
        pillar(steel,a+4.63,y,1.34,.067,2.72)
        for i in range(9):rod(black,(a+.67+i*.44,y+.069,4.27-.336*i+.24*sin(i)),(a+1.11+i*.44,y+.069,3.934-.336*i+.24*sin(i+1)),.037)
    sink(a+2.67,y,7.23,2)
    dials(a-2.84,y+1.21,1.44)
    conduit(a-4.1,y,1.28,3.04)
    millwork(a-3.13,y,1.97,2.33,3,patina)
    for i in range(4):
        b=a-3.72+i*.58
        pillar(linen,b,y+1,2,.119,.307,.157)
        for k in (-1,1):box(black,b+k*.052,y+1.19,2.139,.058,.034,.02)
# East wing. Separate dry and wet processes.
bureau(2.22,y,-8.96,'registrar',0,'index',2)
for x in (9.11,):
    with turn(x,-8.49,-1 if x==1 else 1):shelf(x,y,-8.49,1.39,'files')
shelf(2.84,y,-3.65,3.62,'files',-1)
millwork(5.8,y,7.17,5.21,6,oak,2,'records')
bureau(2.32,y,2.09,'study')
for a in (2.47,6.53):
    with turn(9.41,a,1):shelf(9.41,y,a,1.96,'files')
with turn(.59,6.92,-1):shelf(.59,y,6.92,1.34,'files')
matting(5.2,y,4.43,3.88,2.42)
clockface(7.86,y+2.42,1.29)
for i in range(4):pile(4+i,y+.96,7.11,2+i)
box(black,15,y,-9.69,5.72,3.88,.113)
table(14.99,y,-5.45,4.61,1.24,steel)
for i in range(5):box(metal,13.43+i*.76,y+.88,-5.45,.64,.063,.87)
for i in range(10):
    a=15+(i-4.5)*.51
    box(paper,a,y+1.92,-5.32,.414,.52,.023)
    box(black,a,y+1.98,-5.306,.35,.416,.012)
    box(brass,a,y+2.41,-5.32,.053,.1,.049)
    pillar(wood,a,y+1.01,-5.32,.02,.03)
rod(metal,(10.19,y+2.46,-5.32),(20.3,y+2.46,-5.32),.018)
sink(18.26,y,-9.25,0,2.54)
millwork(12.11,y,-9.26,2.72,3,soot)
pillar(steel,12,y+1,-9.18,.046,.99)
box(black,12,y+1.86,-8.91,.35,.42,.71)
pillar(metal,12,y+1.67,-8.71,.109,.19)
landing_lamp(14.81,y,-6.48,alarm)
console(12.79,y,2.13,2)
millwork(17.92,y,2.02,2.64,3,soot)
dials(17.91,y+.98,1.81)
conduit(10.8,y,1.29,8.41,3)
for x in (17.31,18.02):
    rod(steel,(x,y+1.24,2.25),(x,y+1.24,2.36),.281,n=12)
    rod(black,(x,y+1.24,2.36),(x,y+1.24,2.41),.138)
locker(18.56,y,7.31,1.74)
finish('30 • Mask foundry, surveillance and investiture')
storey(3)
y+=4.5
for s in (-1,1):
    for z in (-22,-4):gauze(12*s,y+.48,z,5.72,2.41,'b5ada007')
    lamp(8*s,y+2.27,-1.34,.83,7)
    seat(s*5,y,1.45,claret)
    portrait(s*6,y+.16,7.62,-1)
    for i in range(3):
        a=s*(6+4*i)
        shelf(a,y,-27.22,3.31,'files' if s<0 else 'linen')
        millwork(a,y,-16.63,2.63,3,oak if s<0 else walnut)
        if s>0:
            pegs(a,y,-17.07)
            box(walnut,a,y+.94,-17.06,2.64,1.18,.09)
        else:
            for j in range(4):pile(a+.42*j-.67,y+.97,-16.71,j+2)
    for j in range(3):
        x=s*(10.3+j*3)
        padded(x,y,5.68,2.1,'a69c8907',2)
        box('b7ad9e07',x,y+.3,5.62,2.07,.68,.94)
        matting(x,y,5.41,2.43,1.53)
mannequin(14.4,y,-18.21)
trestle(-11,y,-6.32,4.73,1.26)
pegs(-18.34,y,-9.64,5)
for i in range(7):box(linen,-12+.26*i,y+.884,-6.25,.25,.043,.89)
with turn(0,5.54,2):piano(0,y,5.54)
for j in range(19):pillar(brass,-.82+j*.092,y+.91,5.44,.012,.61,n=4)
finish('31 • Costume loft and discarded instruments')

