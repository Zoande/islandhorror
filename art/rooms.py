"""Public rooms give way to private quarters, the observation wing and cold storage."""
def supper(x,y,z):
    rug(x,y,z,5.6,4.6)
    table(x,y,z,4.1,1.51)
    box(wine,x,y+.87,z,4.14,.014,.39)
    for i in (-1,0,1):
        a=x+i*1.24
        for t in (-1,1):
            chair(a,y,z+t*1.11,t)
            pillar(lime,a,y+.87,z+t*.49,.197,.025,.225)
            pillar(paper,a,y+.896,z+t*.49,.15,.008)
            for s in (-1,1):box(steel,a+s*.28,y+.88,z+t*.5,.026,.015,.279)
            pillar(brass,a+.3,y+.87,z+t*.274,.024,.15)
            pillar(brass,a+.3,y+1.02,z+t*.274,.042,.095,.073)
        if i:bottle(a,y+.89,z,velvet)
    candles(x,y+.89,z)
    for h in (2.49,2.77):ring(brass,x,y+h,z,.79,.026)
    for i in range(8):
        a=x+.79*cos(i*pi/4)
        b=z+.79*sin(i*pi/4)
        taper(a,y+2.49,b,.27)
        if i%2==0:rod(metal,(a,y+2.51,b),(x,y+4.4,z),.023)
    lights.append([x,y+2.77,z,7,1.1,.62,.27])
def piano(x,y,z):
    table(x,y,z,2.21,.98,black,.79)
    box(black,x,y+.76,z-.24,2.21,.84,.54)
    box(oak,x,y+1.6,z-.24,2.33,.08,.61)
    for i in range(35):
        box(lime,x+(i-17)*.055,y+.79,z+.26,.051,.035,.33)
        if i%7 not in (2,6):box(black,x+(i-16.5)*.055,y+.825,z+.21,.03,.044,.21)
    for t in (-1,1):
        box(gold,x+t*.33,y+.14,z+.44,.064,.05,.36)
        box(paper,x+t*.16,y+.89,z+.05,.303,.44,.03)
        for j in range(8):box(black,x+t*.16,y+.97+j*.04,z+.069,.23,.007,.006)
    table(x,y,z+.98,1.07,.62,leather,.5)
    candles(x-.7,y+1.68,z-.25)
def rangehood(x,y,z):
    box(enamel,x,y,z,3.8,.89,1,0)
    box(steel,x,y+.89,z,3.92,.1,1.1)
    box(metal,x,y+2.26,z,4.1,.32,1.26)
    box(steel,x,y+2.58,z,1.02,1.82,.81)
    for t in (-1,1):
        box(black,x+t*.87,y+.13,z+.51,1.46,.53,.038)
        box(steel,x+t*.87,y+.53,z+.57,1.18,.06,.12)
        for j in range(4):pillar(metal,x+t*(.26+j*.43),y+.99,z,.195,.04)
        pillar(patina,x+t*.71,y+1.03,z,.25,.37,.277)
        pillar(black,x+t*.71,y+1.4,z,.243,.012)
        for i in range(3):
            a=x+t*(.47+i*.52)
            pillar(steel,a,y+1.78,z+.47,.019,.53)
            rod(rust,(a,y+1.77,z+.43),(a,y+1.77,z+.57),.22,n=10)
def wash(x,y,z):
    box(lime,x,y,z,2.5,.57,1.32,0)
    box(enamel,x,y+.56,z,2.26,.028,1.11)
    for s in (-1,1):
        box(lime,x+s*1.19,y+.57,z,.16,.15,1.35)
        box(lime,x,y+.57,z+s*.59,2.37,.15,.14)
        pillar(brass,x+.24*s,y+.71,z-.61,.063,.17)
    pillar(brass,x,y+.71,z-.61,.048,.43)
    rod(brass,(x,y+1.1,z-.61),(x,y+1.1,z-.21),.056)
def console(x,y,z,n=3):
    table(x,y,z,n*1.04,1.07,metal)
    for i in range(n):
        a=x+(i-(n-1)/2)*1.01
        for j in (0,1):
            h=y+.87+j*.75
            box(black,a,h,z,.987,.73,.86)
            box(steel,a,h+.059,z+.43,.87,.62,.057)
            box('67918a06' if (i+j)%3==0 else jade,a-.08,h+.114,z+.47,.61,.49,.032)
            for k in range(4):box(glow if k==1 else metal,a+.32,h+.21+k*.091,z+.47,.06,.044,.044)
        box(black,a,y+.87,z+.48,.61,.04,.108)
    chair(x,y,z+1.22)
    lights.append([x,y+1.68,z+.77,5,.12,.58,.55])
# Hall, carved panelling and portraits
storey(0)
y=Y
for s in (-1,1):
    for z in (-4.65,4.35):portrait(s*5.22,y+1.62,z,-s,True)
    for z in (-25,-13):
        urn(s*4.68,y,z,1.23,patina)
    for z in (-2.44,.44):
        for x,w in ((7.27,2.84),(13,4.1),(18.1,1.31)):
            box(panels,s*x,y,z,w,1.21,.17)
            box(brass,s*x,y+1.17,z,w,.049,.21)
            for j in range(int(w/.7)):box(oak,s*(x-w*.5+.42+j*.7),y+.21,z,.57,.79,.18)
    rug(14.98*s,y,-1,18,1.93,'29534c0e')
    for x in (8,18,26):landing_lamp(s*x,y,-1,warm)
    for x in (7.8,12,16.5,21.5,26.5):drape(x*s,y,7.53,2.33,jade if s<0 else wine)
    for z in (-25,-13):bench(s*16,y,z)
    if s==1:rug(0,y,-11.57,6,2.27)
    for z in (-1,5):portrait(28.74*s,y+1.21,z+(-2.2 if z<0 else -2),-s,True)
# West library, writing room, piano salon, reading annexe and kitchen
for x in (-11.51,-7.51):
    shelf(x,y,1.26,2.53)
    shelf(x,y,-3.31,2.53,s=-1)
rug(-9.7,y,4.37,5.68,4.36)
desk(-10.7,y,3.57)
chair(-7.3,y,5.62,-1)
pile(-7.37,y+.04,4.81,8)
urn(-12.72,y,6.43,.93,brass)
rug(-9.7,y,-6.46,5.5,4.7,'375f520e')
desk(-10.34,y,-6.41,-1)
shelf(-16.5,y,1.33,2.45)
settee(-16.37,y,6.09,1,wine)
table(-16.37,y,4.59,1.74,.81)
pile(-16.6,y+.87,4.48)
lampstand(-15.89,y+.87,4.6)
locker(-16.5,y,-9.27,3.3)
desk(-16.6,y,-5.65,-1)
piano(-26.24,y,3.04)
rug(-24,y,4.51,6.21,5.12)
for a in (-26.44,-24,-21.56):chair(a,y,6.21)
for a in (-27.4,-20.6):portrait(a,y+1.35,1.28)
landing_lamp(-24,y,5.54)
rangehood(-24,y,-9.13)
table(-24,y,-6.35,4,1.23,steel)
for i in range(6):bottle(-25.65+i*.23,y+.87,-6.73,patina)
shelf(-27.61,y,-3.67,1.93,'wine',-1)
landing_lamp(-21.7,y,-6.41,ice)
shelf(-20.94,y,-19.8,2.58,'files')
shelf(-26.66,y,-23.45,2.65,'wine')
# East dining suite, sitting room, winter garden and scullery
supper(9.77,y,4.26)
shelf(16.42,y,1.37,2.73,'wine')
table(16.3,y,5.54,3.52)
for i in range(9):pillar(lime,16.51,y+.87+.042*i,5.48,.21,.038,.24)
candles(15.28,y+.87,5.44)
settee(9.7,y,-8.36,-1)
rug(9.7,y,-6.37,5.43,4.96)
table(9.7,y,-6.57)
lampstand(10.27,y+.87,-6.57)
pile(9.2,y+.87,-6.57)
for i in (-1,1):chair(9.7+i*1.31,y,-4.78)
wash(16.3,y,-8.89)
shelf(16.3,y,-3.32,2.56,'linen',-1)
landing_lamp(16.4,y,-6,ice)
for x in (20.6,27.23):
    for z in (2.2,4.62,6.69):urn(x,y,z,1.33,patina)
settee(24,y,6.61)
table(24,y,4.51)
candles(24,y+.87,4.51)
for i in (-1,1):locker(24+2.85*i,y,-9.32,2.65)
desk(24,y,-5.11,-1)
# Games room and billiard lights
table(24,y,-18,3.96,2.13)
box('21583c07',24,y+.87,-18,3.84,.041,2.03)
for i in range(10):
    pillar(rand.choice([wine,white,brass,black]),23+rand.random()*2,y+.91,-18.7+rand.random()*1.4,.047,.089,n=7)
for x in (23,25):landing_lamp(x,y,-18)
settee(24,y,-26,-1)
locker(27.1,y,-22)
rug(24,y,-18,7.6,6.9)
finish('28 • Supper for six • Society rooms')
storey(1)
y+=4.5
for s in (-1,1):
    rug(s*17.3,y,-1,22.4,2.31)
    for i in (7.1,11.86,14.42,19.1,22.4,27.3):
        portrait(i*s,y+1.22,-2.73)
        portrait(i*s,y+1.22,.73,-1)
    for x in (15,23,27):landing_lamp(s*x,y,-1)
    for x in (9.3,17,25):
        a=s*x
        rug(a,y,4.39,5.87,4.86,'254f4a0e' if s<0 else fabric)
        drape(a,y,7.6,2.2,wine if s>0 else jade)
        if x==25:
            wash(a,y,5.78)
            shelf(a+2.1,y,1.71,2.12,'linen')
            landing_lamp(a,y,4.47,ice)
        else:
            bed(a-.68,y,4.46,wine if x==17 else jade)
            chest(a-.6,y,6.21)
            locker(a+2.26,y,1.77,1.71,oak)
        if x==9.3 and s<0:
            # Nursery cot and an abandoned wooden train
            table(a,y,-7.2,1.9,1,white,.43)
            for t in (-1,1):
                for i in range(11):box(lime,a-.87+i*.174,y+.43,-7.2+.49*t,.035,.72,.034)
                box(white,a,y+1.14,-7.2+t*.49,1.92,.05,.07)
            for i in range(5):
                box([wine,jade,brass,patina,wood][i],a-1+i*.36,y+.12,-5.15,.33,.23,.19)
                for k in (-1,1):rod(black,(a-1+i*.36+k*.093,y+.119,-5.31),(a-1+i*.36+k*.093,y+.119,-5),.084,n=6)
            chair(a+1.66,y,-8.47,-1)
            landing_lamp(a,y,-6,alarm)
        elif x==17:
            for t in (-1,1):locker(a+t*1.79,y,-9.33,3,wood)
            desk(a,y,-5.36,-1)
        elif x==25:
            bed(a,y,-6.65,jade)
            chest(a-2.37,y,-8.39)
        else:
            desk(a,y,-7)
            shelf(a-1.6,y,-9.3,2.19)
    for z in (-24,-13):
        table(6*s,y,z)
        lampstand(6*s,y+.87,z)
        urn(7.78*s,y,z)
    for x in (11,18):
        for z in (-26,-11.2):chest(s*x,y,z)
    settee(14.56*s,y,-26.91,-1)
    landing_lamp(s*24,y,-16)
    shelf(s*26,y,-27.25,4,'linen')
    shelf(s*22,y,-27.25,3.47,'files')
settee(24,y,-15)
desk(25,y,-21)
rug(24,y,-20,6.6,8.65)
finish('29 • Four-posters, dressing rooms, nursery and portrait gallery')
storey(2)
y+=4.5
for s in (-1,1):
    for z in (-7.23,3.66):
        if s<0:
            for a in (-2.7,2.7):
                bed(-15+a,y,z,enamel,True)
                bed(-5+a,y,z,linen,True)
            for x in (-15,-5):
                landing_lamp(x,y,z,ice)
                locker(x+2.5,y,z-1.93,2.28,steel)
        else:
            for x in (5,15):
                for a in (-2.56,2.56):shelf(x+a,y,z-1.86,3.12,'files')
                if x==5:desk(x,y,z+.91)
                elif z>0:console(x,y,z+1.33)
                else:
                    table(x,y,z+.45,4.39,1.24,steel)
                    for i in range(5):box(metal,x+(i-2)*.73,y+.87,z+.36,.66,.07,.87)
                    for i in range(10):
                        a=x+(i-5)*.54
                        box(paper,a,y+1.9,z,.41,.58,.024)
                        box(black,a,y+2,z+.02,.357,.45,.02)
                    box(metal,x,y+2.46,z,8,.04,.04)
                    landing_lamp(x,y,z+1.25,alarm)
    rug(5.32*s,y,-18.55,3.5,15,'3042480e')
    for z in (-23,-16):
        for x in (3.4,7.4):chest(x*s,y,z)
    for z in (-26,-12):shelf(14.5*s,y,z,4.65,'files',-1 if z==-12 else 1)
    for z in (-25,5):bench(24*s,y,z)
    urn(27*s,y,-3,.97,patina)
    landing_lamp(15*s,y,-24,alarm)
    landing_lamp(15*s,y,-1)
shrine(0,y,-24.4,2.81)
finish('30 • Convalescence rooms, surveillance and darkroom')
storey(3)
y+=4.5
for s in (-1,1):
    for x in (4,11,15):
        for z in (-26,-15,-7,4):
            a=x*s
            chest(a,y,z)
            if rand.random()<.58:chest(a+.09,y+.74,z)
            else:notes(a+.61,y+.04,z+1)
            if z in (-26,-7):shelf(a,y,z-1,2.23,'files')
    for z in (-22,-4):
        for i in range(5):
            a=s*(9.6+i*1.15)
            box(metal,a,y+3.01,z,1.17,.06,.09)
            for j in range(10):box('b5ada007',a-.55+j*.114,y+.62+.07*sin(j),z+.061*sin(j*2.7),.12,2.41,.03)
        blocks.append([12*s,z,5.8,.18,1])
    lamp(8*s,y+2.27,-1.34,.83,7)
    chair(s*5,y,1.45)
    portrait(s*6,y+.16,7.62,-1)
piano(0,y,5.54)
finish('31 • Trunks, dust sheets and the second piano')
storey(-1)
y=Y-4.5
for x in (-35,-21,-7,7,21,35):
    pendant(x,-31,alarm if x in (-21,7) else ice)
    for s in (-1,1):
        a=x+3.5*s
        if x==-35:
            for z in (-35.35,-26):shelf(a,y,z,4.24,'wine',-1 if z==-26 else 1)
        elif x==-21:
            pillar(rust,a,y,-33,1.54,3.6)
            blocks.append([a,-33,3,3,1])
            for h in (1.3,2.5,3.7):pillar(metal,a,h,-33,1.62,.12)
            rod(patina,(a,3.4,-33),(a,3.4,-29),.3)
            for i in range(9):
                box(metal,a,y+.5+i*.106,-31.44,.84,.064,.08)
            lights.append([a,y+.87,-31,4,1,.25,.04])
        elif x==-7:
            locker(a,y,-35.28,4.3,steel)
            console(a,y,-32)
        elif x==7:
            locker(a,y,-35.31,4.1,black)
            chest(a,y,-28,metal)
        elif x==21:
            bed(a,y,-30.41,steel,True)
            for i in range(3):
                for j in range(4):
                    box(steel,a+(i-1)*1.4,y+.75*j,-35.31,1.36,.71,.94,1)
                    box(black,a+(i-1)*1.4,y+.75*j+.35,-34.82,.43,.075,.09)
        else:
            shelf(a,y,-33.5,3,'files')
            table(a,y,-28,2.12,1.28,steel)
            for i in range(5):bottle(a+.27*i-.53,y+.87,-28,patina)
shrine(36,y,21,4.44)
for z in (16,26):
    for x in (32,36,40):chair(x,y,z,-1 if z==16 else 1)
finish('32 • Wine, boilers, switchgear, vault and morgue')
storey(0)
