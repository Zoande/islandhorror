"""From delivery to dinner, a clear rear route and a formal entrance."""
for s in (-1,1):
    matting(s*7.1,y,9.12,2.2,1.25)
    pegs(3.43*s,y,-22.29,3,2)
    with turn(28.68*s,-4,1 if s==1 else -1):
        pegs(28.68*s,y,-4,4,c=brass)
    for k in range(3):box(wood,s*(4.42+k*.43),y,-22.22,.043,2.93,.11)
    for z in (-22.8,-14.2):
        box(metal,s*13.4,y+.012,z,2.2,.015,.44)
        for i in range(8):box(black,s*13.4+i*.184-.66,y+.03,z,.06,.02,.37)
# The bell annunciator and the china niche face down opposite wings.
for a in (-22,22):
    box(walnut,a,y+1.16,-2.698,1.71,1.31,.24)
    box(ink,a,y+1.22,-2.569,1.56,1.19,.041)
    for i in range(3):
        for j in range(2):
            u,v=a-.5+i*.5,y+1.46+j*.57
            if a<0:
                rod(brass,(u,v,-2.56),(u,v,-2.49),.16,n=10)
                box(wine if i==j else black,u,v-.044,-2.45,.07,.17,.03)
                box(linen,u,v-.22,-2.51,.25,.049,.036)
            else:
                rod(lime,(u,v,-2.56),(u,v,-2.49),.21,n=12)
                rod(patina,(u,v,-2.491),(u,v,-2.47),.151,n=12)
# Reception ticket rail and a bow-front counter beside the red runner
pegs(0,y,-22.23,9,2,walnut)
with turn(-2.91,2.89,-1):
    for i in range(-4,5):
        a=-2.91+.287*i
        box(walnut,a,y,2.84+.014*i*i,.291,1.08,.472,0)
        box(oak,a,y+.16,2.593+.014*i*i,.234,.74,.05)
        box(brass,a,y+.98,2.84+.014*i*i,.299,.058,.504)
        box(black,a,y+1.08,2.84+.014*i*i,.303,.066,.58)
    pillar(brass,-2.55,y+1.15,2.85,.136,.112,.055)
    notes(-3.43,y+1.15,2.92,2)
# West side, stacks flank a reading recess
for x in (-11.91,-7.41):
    shelf(x,y,1.27,1.78)
    shelf(x,y,-3.22,1.69,s=-1)
rug(-9.7,y,4.37,5.68,4.36)
bureau(-11.72,y,6.52,'study',2,'library',2)
padded(-8.27,y,6.76,2,ink,2)
for a in (-12.59,-11.99):
    rod(oak,(a,y,2.76),(a,y+2.67,1.61),.043)
for j in range(7):box(oak,-12.29,y+.264+j*.34,2.64-j*.147,.67,.06,.108)
pile(-8.68,y+.59,6.83,4)
rug(-9.7,y,-6.46,5.5,4.7,'375f520e')
bureau(-10.51,y,-8.99,'study',0,'writing')
padded(-7.76,y,-4.06,1.67,jade,2)
notes(-9.44,y+.03,-7,2)
locker(-18.27,y,-9.38,1.02)
bureau(-15.69,y,-9.17,'engineer',0,'engineer')
with turn(-18.17,-3.01,2):dials(-18.17,y+1.16,-3.01,1.149)
rug(-16.41,y,4.91,4.71,3.98)
portrait(-17.94,y+1.23,1.04)

padded(-16.65,y,6.79,3.18,wine,2)
padded(-18.16,y,5.17,1.22,jade,-1)
trestle(-16.57,y,5.29,1.63,.69,walnut,.54)
pile(-16.86,y+.55,5.44,2)
plate(-16.18,y+.56,5.31)
table(-14.69,y,6.67,.66,.72)
lampstand(-14.69,y+.87,6.67)
with turn(-18.46,2.29,-1):shelf(-18.46,y,2.29,1.56)
# Music. Bench and feet point towards the keyboard.
piano(-26.84,y,1.94)
rug(-24,y,4.51,6.21,5.12)
seat(-26,y,5.67,claret,2)
seat(-22.07,y,5.94,leather,1)
padded(-24,y,6.92,2.97,claret,2)
portrait(-21.41,y+1.34,1.31)
landing_lamp(-24,y,5.54)
for s in (-1,1):pillar(brass,-26.84+s*.96,y,2.23,.07,.78)
# Preparation, cold store and wash station
rangehood(-23.69,y,-9.13)
station(1,0,0,"cook",-23.69,-8.25,-23.69,-8.05)
trestle(-23.97,y,-6.34,2.94,1.21,oak)
box('ae825405',-24,y+.89,-6.48,.91,.04,.5)
for i in range(3):bottle(-25.22+i*.226,y+.881,-6.73,patina)
with turn(-28.36,-4.47,-1):shelf(-28.36,y,-4.47,1.86,'wine')
millwork(-20.62,y,-9.32,1.76,2,steel)
sink(-20.54,y,-6.28,1)
landing_lamp(-21.7,y,-6.41,ice)
shelf(-27,y,-27.38,2.6,'wine')
millwork(-22,y,-26.99,3.33,4,oak)
pillar(steel,-21,y+.96,-27,.34,.06)
pillar(brass,-21,y+1.01,-27,.081,.38)
pillar(steel,-21,y+1.38,-27,.13,.16,.431)
with turn(-28.39,-18.95,-1):shelf(-28.39,y,-18.95,4,'store')
pegs(-24,y,-22.21,5,2)
tasklamp(-23,y+.96,-26.95,patina)
cart_shelf(-26.87,y,-16)
# Dining and pantry
supper(9.77,y,4.26)
box(claret,9.81,y+.905,4.78,.356,.066,.24)
for s in (-1,1):rod(brass,(9.77+s*.239,y+1.099,5.71),(9.77+s*.239,y+1.57,5.71),.034)
box(velvet,9.77,y+1.07,5.69,.49,.5,.062)
millwork(16.34,y,6.96,4.28,5,walnut,2)
for i in range(9):plate(16.52,y+.95+.047*i,6.95)
candles(15.28,y+.95,6.84)
with turn(18.47,2.26,1):shelf(18.47,y,2.26,1.93,'wine')
lattice(14.86,y+1.11,1.1,1.41,1.63)
cart_shelf(17.92,y,4.26)
# Cards under an articulated brass pendant
rug(9.7,y,-6.36,5.14,4.96)
table(9.75,y,-6.47,1.52,1.52)
box(jade,9.75,y+.87,-6.47,1.45,.018,1.45)
for i in range(7):
    a,b=9.76+.47*cos(i),-6.49+.46*sin(i)
    box(paper,a,y+.892,b,.113,.013,.17)
    box(wine if i%2 else ink,a,y+.908,b,.04,.006,.05)
seat(10.82,y,-6.44,claret,-1)
seat(8.67,y,-6.44,claret,1)
seat(9.71,y,-7.51,jade,2)
millwork(11.7,y,-9.33,2.39,3,walnut)
lampstand(11.08,y+.95,-9.34)
landing_lamp(9.71,y,-6.44)
sink(16.04,y,-9.26,0,2.92)
conduit(14.38,y,-9.64,3.89)
cart_shelf(18.16,y,-5.27)
matting(16.09,y,-8.24,2.9,.78)
landing_lamp(16.4,y,-6,ice)
for x in (20.34,27.61):
    for z in (2.12,4.48,6.52):urn(x,y,z,1.14+.24*sin(x*z),patina)
padded(22.13,y,6.58,2.28,ink,2)
pillar(wood,22.69,y,4.98,.14,.62)
pillar(oak,22.69,y+.62,4.98,.49,.064)
candles(22.69,y+.7,4.98)
matting(24.51,y,7.26,1.83,.77)
locker(27.27,y,-9.37,2.49)
bureau(21.19,y,-9.12,'gate',0,'steward')
pegs(21.62,y,-3.45,5,2)
# Games room
table(24,y,-18,3.96,2.13)
box('21583c07',24,y+.87,-18,3.84,.041,2.03)
for i in range(10):pillar(rand.choice([wine,white,brass,black]),23+rand.random()*2,y+.91,-18.7+rand.random()*1.4,.047,.089,n=7)
rod(brass,(22.6,y+2.86,-18),(25.4,y+2.86,-18),.043)
for x in (22.81,24,25.19):
    pillar(brass,x,y+2.83,-18,.026,1.59)
    pillar(jade,x,y+2.48,-18,.431,.376,.094)
    pillar(light,x,y+2.46,-18,.367,.021)
    lights.append([x,y+2.38,-18,6,*warm])
for m in (-1,1):box(wood,28.51,y+1.18+m*.66,-19,.3,.11,3.43)
for i in range(7):
    b=-20.34+i*.43
    pillar(oak,28.47,y+.36,b,.037,2.34,.017)
    pillar(black,28.47,y+.36,b,.039,.49)
padded(24,y,-26.48,5,leather)
millwork(26.47,y,-12.09,2.79,3,wood,2)
rug(24,y,-18,7.6,6.9)

