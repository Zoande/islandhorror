"""Infirmary. Clear entry-to-bed run through a glazed central double leaf."""
y=5.07
pavilion(60,-7,22,20,y,enamel,(52,-3,3,8))
# Suspended porcelain cross on the steel canopy fascia
box(soot,60,y+3.46,4.91,5,.37,.11)
box(steel,60,y+3.02,4.99,1.67,1.67,.17)
box(soot,60,y+3.09,5.08,1.53,1.53,.031)
for w,h in ((.36,1.32),(1.32,.36)):box('de211c06',60,y+3.85-h/2,5.13,w,h,.054)
for s in (-1,1):
    rod(steel,(60+s*.68,y+4.57,5),(60+s*.68,y+4.8,3.21),.042)
    for z in (-13,-6,0):fluorescent(60+s*4,y+4.14,z)
    for z in (-8.4,-5.7):
        a=60+s*10.67
        box(porcelain,a,y,z,.06,1.58,2.7)
        box(patina,a,y+1.58,z,.09,.079,2.7)
lights.append([60,y+3.86,5.8,4,.26,.028,.017])
wall(62.5,y,-3,17,False,[(-2.5,2.39,'door'),(4.5,1.44,'door')],c=porcelain)
openwall(62.5,-11,17,False,[-5,2.5],y,enamel)
openwall(61.94,-7,8,True,[0],y,porcelain)
# Public side
bureau(56.24,y,-.19,'nurse',2,'admissions')
station(5,0,0,"chart",56.24,-1.05,56.24,-1.23,pi)
box(enamel,54.89,y,-1.23,.41,1.04,1.43,0)
box(lime,54.89,y+1.04,-1.23,.5,.067,1.43)
for w,h in ((.108,.434),(.434,.108)):box(wine,56.21,y+.58-h/2,.222,w,h,.023)
box(ink,56.16,y+.18,-2.75,3.49,2.52,.083)
for i in range(6):
    for j in range(2):
        a=54.81+i*.54
        box(bone,a,y+1.31+j*.66,-2.69,.448,.57,.036)
        for k in range(3):box(steel,a,y+1.52+j*.66+k*.069,-2.66,.35-.08*k,.012,.014)
clockface(56.13,y+3.2,-2.66,.414)
conduit(62.28,y,-2.74,3.82,2.73)
for a in (63,68.72):
    with turn(a,2.09,2):
        for i in (-1,0,1):
            box(jade,a+i*.839,y+.46,2.09,.79,.124,.63,0)
            box(jade,a+i*.839,y+.59,1.83,.765,.58,.113)
            box(enamel,a+i*.839,y+1.09,1.825,.744,.077,.13)
        for s in (-1,1):
            box(steel,a+s*.91,y+.035,2.09,.108,.41,.42)
            box(steel,a+s*.91,y,2.09,.35,.043,.66)
        box(metal,a,y+.4,2.09,2.52,.092,.13)
checker(52,y,-1.2,7,8)
# Wall-side refill station and call lamp
dials(64.07,y+1,-2.62)
box(steel,68.85,y+1.58,-2.78,1.52,1.13,.11)
box(ink,68.85,y+1.62,-2.72,1.44,1.03,.026)
for i in range(5):box(bone,68.85,y+1.82+i*.148,-2.695,.94+.147*sin(i*2),.028,.01)
for i in range(8):box(steel,69.46,y+1.27+.055*i,-2.7,.41,.026,.067)
for x in (54.51,65.9,69.86):
    box(ink,x,y,2.77,.25,3.8,.17)
    for i in range(3):box(steel,x,y+.94+i*.31,2.65,.145,.153,.089)

sink(70.25,y,-.39,1)
with turn(70.74,-.39,1):mirror(70.74,y+1.74,-.39,1.16,1.16)
# Triangular wall recess under the descent is left clear for a wheeled gurney.
for a in (55.66,59.23,64.51,68.12):
    bed(a,y,-7.41,enamel,True)
    box(jade,a,y+.72,-6.077,.98,.283,.045)
    box(lime,a,y+.766,-6.047,.062,.197,.013)
    box(lime,a,y+.834,-6.04,.212,.064,.017)
    for s in (-1,1):
        for t in (-1,1):
            rod(black,(a+s*.47-.035,y+.103,-7.41+t*1.12),(a+s*.47+.035,y+.103,-7.41+t*1.12),.109)
    rod(steel,(a-.8,y+3.52,-9.41),(a+.8,y+3.52,-9.41),.043)
    box(steel,a,y+1.31,-9.55,1.64,.27,.12)
    for k in range(4):box(paper,a-.58+k*.36,y+1.38,-9.47,.15,.13,.051)
    for dx in (-.68,.68):pillar(steel,a+dx,y+.13,-9.55,.028,3.39)
for a in (57.41,66.45):
    with turn(a-.19,-8.29,1):gauze(a-.19,y+.36,-8.29,2.47,2.42,'799f9607')
    cart_shelf(a+.91,y,-5.11)
sink(70.22,y,-8.3,1)
# Dispensary. Stock sits on worktops below glazed, shallow medicine cupboards.
for a in (52.1,55.55,64.35,67.84):
    millwork(a,y,-16.29,3.19,4,enamel)
    box(glass,a,y+1.36,-16.62,3.21,1.59,.18)
    for j in range(3):
        box(steel,a,y+1.34+.545*j,-16.43,3.21,.046,.42)
        for i in range(7):
            if (i+j)%5:bottle(a-1.25+i*.38,y+1.39+.545*j,-16.44,patina if j else rust)
    for i in range(4):box(enamel,a-1.57+i*1.05,y+1.34,-16.19,.042,1.61,.062)
    box(bone,a,y+2.94,-16.38,3.21,.069,.51)
locker(69.54,y,-16.22,2.02,steel)
cart_shelf(62,y,-14.72)
storey(1)
y+=4.5
for x in (56,60,64,68):
    for z in (-12.99,.53):
        bed(x,y,z,linen,True)
        box(patina,x,y+.74,z+1.34,.98,.24,.051)
        millwork(x+1.28,y,z-.66,.71,1,enamel)
        tasklamp(x+1.28,y+.95,z-.66,patina)
    fluorescent(x,y+4.06,-6)
    shelf(x,y,-16.32,3.7,'linen')
openwall(62,-5,18,False,[-4,3],y+0,porcelain)
for x in (58,66):
    with turn(x,.51,1):gauze(x,y+.27,.51,3.21,2.56,'58766e07')
bureau(68.05,y,-6.16,'chart',2,'casebook')
locker(55.42,y,-7.27,2.18)
conduit(55.11,y,-4.73,8)
clockface(61.87,y+2.65,-4.74)
cart_shelf(63,y,-8.47)
storey(0)
y=5.07
bench(65,y,4.16)
finish('33 • Infirmary • Triage, isolation ward, dispensary')
