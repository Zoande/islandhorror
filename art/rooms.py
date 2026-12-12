"""Public rooms give way to private quarters, the observation wing and cold storage."""
def supper(x,y,z):
    rug(x,y,z,5.6,4.6)
    table(x,y,z,4.1,1.51)
    box(wine,x,y+.87,z,4.14,.014,.39)
    for i in (-1,0,1):
        a=x+i*1.24
        if level==0:station([10,9,11][i+1],1,0,"supper",a,z+1.11,a,z+1.94)
        for t in (-1,1):
            seat(a,y,z+t*1.11,wine,0 if t==1 else 2)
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
    table(x,y,z+.98,1.07,.62,walnut,.46)
    box(leather,x,y+.466,z+.98,1.11,.102,.628)
    for i in range(5):
        for j in (-1,1):pillar(brass,x+.198*(i-2),y+.566,z+.98+j*.121,.014,.006)
    for j in (-1,1):
        rod(brass,(x+j*.49,y+.37,z+.98),(x+j*.61,y+.37,z+.98),.062)
    if level==0:
        leg,index=(2,1) if y>7 else (0,0)
        station(10,leg,index,"keys",x,z+.98,x,z+1.78)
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
    stool(x,y,z+1.22,leather)
    lights.append([x,y+1.68,z+.77,5,.12,.58,.55])
# Hall, carved panelling and portraits
storey(0)
y=Y
for s in (-1,1):
    for z in (-4.12,1.52):portrait(s*5.22,y+1.62,z,-s,True)
    for z in (-24,-15):
        urn(s*4.68,y,z,1.23,patina)
    for z in (-2.44,.44):
        for x,w in ((7.27,2.7),(13,4.07),(18.1,1.31)):
            box(panels,s*x,y,z,w,1.21,.17)
            box(brass,s*x,y+1.17,z,w,.049,.21)
            for j in range(int(w/.7)):box(oak,s*(x-w*.5+.42+j*.7),y+.21,z,.57,.79,.18)
    rug(14.98*s,y,-1,18,1.93,'29534c0e')
    for x in (8,18,26):landing_lamp(s*x,y,-1,warm)
    for x in (7.8,12,16.5,21.5,27):drape(x*s,y,7.53,2.33,jade if s<0 else wine)
    for z in (-25,-13):bench(s*16,y,z)
    if s==1:rug(0,y,-11.57,6,2.27)
    for z in (-1,5):portrait(28.74*s,y+1.21,z+(-2.2 if z<0 else -2),-s,True)
exec((root/'art/public.py').read_text())
finish('28 • Supper for six • Society rooms')
exec((root/'art/upstairs.py').read_text())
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
            for h in (1.3,2.5,3.7):pillar(metal,a,y+h-.21,-33,1.62,.12)
            rod(patina,(a,y+2.39,-33),(a,y+2.39,-29),.3)
            for i in range(9):
                box(metal,a,y+.5+i*.106,-31.44,.84,.064,.08)
            lights.append([a,y+.87,-31,4,1,.25,.04])
        elif x==-7:
            millwork(a,y,-35.13,4,5,steel)
            dials(a,y+1,-35.35,3.98)
            conduit(a-2,y,-35.54,4.18,3.08)
            matting(a,y,-33.5,3.95,1.29)
            for i in range(3):box(black,a+i*.12,y+.01,-29.95,.069,.023,11.3)
        elif x==7:
            millwork(a,y,-34.96,4.42,5,soot,0,'property' if a<7 else 'returns')
            shelf(a,y+.95,-35.45,4.42,'files')
            for k in range(6):box(brass,a+(k-2.5)*.62,y+2.84,-35.16,.41,.162,.043)
        elif x==21:
            if s==1:
                table(a,y,-30.41,1.18,2.54,steel)
                for k in (-1,1):
                    box(steel,a+k*.57,y+.87,-30.41,.054,.084,2.51)
                    for j in (-1,1):rod(black,(a+k*.49,y+.121,-30.41+j),(a+k*.56,y+.121,-30.41+j),.129)
                matting(a,y,-32.62,1.81,.78)
            else:
                sink(a,y,-26.05,2)
                cart_shelf(a,y,-32.37)
            for i in range(3):
                for j in range(4):
                    box(steel,a+(i-1)*1.4,y+.75*j,-35.31,1.36,.71,.94,1)
                    box(black,a+(i-1)*1.4,y+.75*j+.35,-34.82,.43,.075,.09)
                    box(linen,a+(i-1)*1.4+.42,y+.75*j+.483,-34.82,.197,.09,.04)
        else:
            millwork(a,y,-35.24,4.41,5,patina)
            light_strip(a,y+2.72,-35,3.47,ice)
            for i in range(7):bottle(a+.27*i-.53,y+.96,-35,patina)
            if s==1:
                sink(a,y,-24.76,2,2.8)
                box(steel,a,y+2.56,-35,3.52,.371,1.27)
                pillar(metal,a,y+2.83,-35,.34,.82)
            else:cart_shelf(a,y,-32.77)
# Linked return pipes, cellar casks and property office
for x in (-24.5,-17.5):
    pillar(copper,x,y+2.37,-29,.294,.88)
    dials(x,y+.76,-31.34)
rod(rust,(-24.5,y+3.26,-29),(-17.5,y+3.26,-29),.288)
for x in (-38.3,-31.68):
    rod(walnut,(x-.96,y+.83,-32),(x+.96,y+.83,-32),.73,n=12)
    for dx in (-.81,.81):
        rod(black,(x+dx,y+.83,-32),(x+dx+.096,y+.83,-32),.758,n=12)
        box(wood,x+dx,y,-32,.129,.367,1.72)
    blocks.append([x,-32,2,1.59,1])
# Witness chamber
for r in (1.72,1.88,2.252,2.327):ring(brass,36,y+.044,21,r,.028,24)
pillar(stone,36,y,21,1.17,.54,1.31,24)
pillar(soot,36,y+.54,21,1.09,.017,n=24)
blocks.append([36,21,2.34,2.34,0])
for z in (16.1,25.9):
    for x in (32,36,40):padded(x,y,z,2.74,claret,0 if z<20 else 2)
for t in range(9):taper(36+1.23*cos(t*.698),y+.54,21+1.23*sin(t*.698),.29+.17*cos(t))
lights.append([36,y+1.04,21,7,1,.29,.081])
for i in range(8):
    a=-37.5+9*i
    for z in (14.33,27.62):
        if i%3==1:
            rod(wood,(a-3,y+.21,z),(a+3,y+2.67,z),.18,n=4)
            box(patina,a,y,z,.77,.42,.611)
        else:
            box(steel,a,y+.71,z,.91,.051,.47)
            if i==0:plate(a,y+.78,z)
            if i==2:gauze(a,y+.85,z,.73,1.02,linen)
            if i==3:box(linen,a,y+.77,z,.344,.281,.191)
            if i==5:pegs(a,y,z,3)
            if i==6:taper(a,y+.78,z)
    if i%3!=1:
        box(steel,a,y+2.49,23.46,1.49,.18,.388)
        box('e5ab7a06',a,y+2.46,23.434,.834,.053,.131)
        lights.append([a,y+2.34,23.15,3,.83,.49,.21])
        for j in range(i+1):box(bone,a+j*.121-.41,y+2.51,23.24,.048,.13,.03)
for i in range(3):
    with turn(-34+i*27,-10.51,2):dials(-34+i*27,y+.87,-10.51)
    conduit(-35+i*27,y,-10.27,3,2.65)
dials(39,y+1,-55.76)
conduit(36,y,-55.71,17.4)
for a in (-112,-85,-61):
    with turn(a,17.37,0):dials(a,y+.74,17.37)
    for i in range(7):box(bone,a-1.6,y+.37+i*.286,17.25,.25+.14*(i%2),.04,.065)
finish('32 • Wine, boilers, switchgear, vault and morgue')
storey(0)
