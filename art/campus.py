"""Estate services, detached wards, waterfront and outer stations."""
def pavilion(x,z,w,d,y,c=stone,upper=None,opening=2.4,back=True):
    storey(0)
    slab(x,z,w,d,y,c=tile,thickness=.47)
    for s in (-1,1):
        a,b=x+s*w/2,z+s*d/2
        wall(a,y,z,d,True,windows(d),c=c)
        holes=[(0,opening,'door')]+[(w*t*.334,1.67,'win') for t in (-1,1)]
        wall(x,y,b,w,False,holes if s>0 or back else windows(w),c=c)
        for t in (-1,1):
            box(lime,a,y,z+d*t/2,.67,4.5,.67)
            box(white,a,y+3.76,z+d*t/2,.82,.22,.82)
        box(wood,x+s*(opening/2+.24),y,z+d/2,.23,3.8,.58)
        lamp(x+s*(opening/2+.24),y+2.72,z+d/2+.56,1,8)
        urn(x+s*(w/2-.65),y-.07,z+d/2+.65,.91,patina)
        if back and s<0:lamp(x+opening/2+.2,y+2.48,b-.47)
    box(wood,x,y+3.69,z+d/2+.84,opening+2.47,.16,2)
    box(roof,x,y+3.83,z+d/2+.84,opening+2.67,.17,2.13)
    for s in (-1,1):rod(wood,(x+s*(opening/2+.21),y+2.79,z+d/2+.22),(x+s*(opening/2+.21),y+3.73,z+d/2+1.66),.076)
    if upper:
        stair(*upper,y,0)
        storey(1)
        y+=4.5
        slab(x,z,w,d,y,[upper])
        frame(x,z,w,d,y,c=plaster)
    box(wood,x,y+4.36,z,w,.16,d)
    hip(x,y+4.72,z,w+1.47,d+1.47,min(4.24,w*.25))
    storey(0)
def fluorescent(x,y,z,c=ice):
    box(metal,x,y,z,2.58,.14,.53)
    for t in (-1,1):
        rod('c0e0d806' if c==ice else glow,(x-1.19,y-.072,z+t*.15),(x+1.19,y-.072,z+t*.15),.065,n=6)
    lights.append([x,y-.19,z,9,*c])
def cart(x,y,z,c=jade):
    # Stripped island utility wagon, two seats, open windscreen and luggage bed
    box(black,x,y+.31,z,2.21,.38,4.94,1)
    box(c,x,y+.66,z,2.21,.57,4.69)
    for s in (-1,1):
        for t in (-1,1):
            rod(black,(x+s*.85,y+.5,z+t*1.52),(x+s*1.27,y+.5,z+t*1.52),.484,n=12)
            rod(steel,(x+s*1.28,y+.5,z+t*1.52),(x+s*1.29,y+.5,z+t*1.52),.294,n=10)
            box(steel,x,y+.47,z+t*2.39,2.37,.19,.18)
            rod(c,(x+s*1.03,y+1.18,z+t*.82),(x+s*.96,y+2.22,z+t*.61),.065,n=5)
        box(leather,x+s*.53,y+1.16,z-.44,.84,.83,.16)
        rod(lime,(x+s*.79,y+1,z+2.27),(x+s*.79,y+1,z+2.4),.15,n=10)
        box(c,x+s*1.04,y+1.18,z-1.54,.12,.43,1.56)
        box(glow,x+s*.78,y+.96,z-2.37,.26,.13,.06)
    box(lime,x,y+2.18,z,2.17,.16,1.63)
    rod(black,(x+.51,y+1.42,z+.61),(x+.51,y+1.59,z+.38),.196)
    box(metal,x,y+.72,z+2.35,1.23,.48,.06)
    for i in range(8):box(steel,x-.49+.14*i,y+.76,z+2.39,.047,.39,.04)
    chest(x,y+1.24,z-1.52)
def service_bench(x,y,z):
    table(x,y,z,3.96,1.13,metal)
    box(oak,x,y+.87,z-.44,3.88,1.69,.13)
    for i in range(13):
        a=x-1.67+.27*i
        box(steel,a,y+1.36+rand.random()*.32,z-.31,.061,.65,.056)
        box(rust,a,y+1.33,z-.31,.094,.24,.1)
        box(steel,a,y+1.98,z-.31,.16,.09,.13)
    for i in range(5):bottle(x-.124+.24*i,y+.87,z+.11,rust)
    box(patina,x-1.2,y+.87,z+.05,.69,.32,.38)
    fluorescent(x,y+2.62,z+.17)
y=5.07
pavilion(60,-7,22,20,y,enamel,(52,-3,3,8))
for s in (-1,1):
    for w,h in ((.56,2.36),(2.36,.56)):
        box('bf231e06',60+s*7.26,y+6.85-h*.5,3.33,w,h,.11)
    lights.append([60+s*7.26,y+6.88,3.66,6,.86,.036,.027])
    for z in (-13,-6,0):fluorescent(60+s*4,y+4.14,z)
    openwall(62.5,-7+s*4,17,False,[-5,.5],y,enamel)
    if s==1:
        for i in range(4):chair(63+i*1.49,y,1.12,-1,enamel)
    else:
        desk(55.8,y,-.6)
openwall(61,-7,8,True,[0],y,enamel)
for x in (56,58,64,68):bed(x,y,-7.41,enamel,True)
for x in (52,56,64,68):
    locker(x,y,-16.22,3.19,white)
    table(x,y,-13.81,3.08,.87,steel)
    for i in range(4):bottle(x+i*.39-1,y+.87,-13.75,rust)
storey(1)
for x in (56,60,64,68):
    for z in (-12,0):bed(x,y+4.5,z,linen,True)
    fluorescent(x,y+8.54,-6)
    shelf(x,y+4.5,-16.32,3.7,'linen')
openwall(62,-5,18,False,[-4,3],y+4.5)
desk(67,y+4.5,-7.5)
locker(56,y+4.5,-7)
storey(0)
bench(65,y,4.16)
finish('33 • Infirmary • Triage, isolation ward, dispensary')
pavilion(-64,41,20,16,y,panels,(-71,45,3,8))
openwall(-62.5,40,17,False,[-3,3],y,ink)
for x in (-65,-58):
    supper(x,y,44.22)
    rangehood(x,y,34.03)
    shelf(x,y,39.23,4,'linen',-1)
    landing_lamp(x,y,36.69)
storey(1)
for i in range(5):
    x=-68+i*2.88
    for z in (36,46):
        bed(x,y+4.5,z,jade,True)
        chest(x,y+4.5,z+1.74)
    locker(x,y+4.5,39.74,2.64,oak)
    landing_lamp(x,y+4.5,41.45)
storey(0)
for x in (-70,-58):bench(x,y,50.14)
finish('34 • Dormitory and refectory')
pavilion(52,40,22,16,y,'99795a02',opening=5.4)
for x in (45,54,60):
    service_bench(x,y,33.05)
    fluorescent(x,y+3.94,41)
    shelf(x,y,47.26,3.68,'store',-1)
for x in (46,58):cart(x,y,40,'93452c04' if x==46 else patina)
for z in (37,43):
    for i in range(4):pillar(black,42.52,y+.33*i,z,.59,.31,n=12)
for x in (45,59):
    box(metal,x,y,49.57,.14,3.61,.14,1)
    box(roof,x,y+3.46,49,6.6,.31,3.08)
    for i in range(3):drum(x+i*.91,50.26)
finish('35 • Motor pool')
pavilion(48,-52,14,14,y,plaster)
for x in (43,53):
    locker(x,y,-57.93,2.73)
    shelf(x,y,-45.72,2.7,'linen',-1)
    wash(x,y,-52)
    landing_lamp(x,y,-53,ice)
openwall(48,-54,14,False,[0],y,enamel)
for z in (-53,-50):bench(48,y,z)
# Previous detached buildings now have equipment and personal effects inside
y=5.05
for x in (-49,-43):
    wash(x,y,-54.47)
    shelf(x,y,-49.67,2.87,'linen',-1)
    landing_lamp(x,y-.68,-51.83)
bed(-22.22,y,-59.86)
desk(-17.58,y,-61.36)
rug(-20,y,-56.82,5.63,2.49)
chest(-17.42,y,-56.42)
for x in (17,23):
    bed(x,y,-58.63,jade,True)
    locker(x,y,-62.69,2.87,white)
    fluorescent(x,y+3.31,-59)
for x in (-61,-55):
    shelf(x,y,3.85,3.26,'linen',-1)
    table(x,y,-1.03,3.09,1.57)
    for i in range(4):box(paper,x,y+.87+.11*i,-1,1.21,.1,.76)
    fluorescent(x,y+3.36,.27)
service_bench(78,y,19.5)
locker(81.25,y,20.13)
shelf(76.96,y,24.76,2,'store',-1)
for i in range(3):drum(81.33,21.7+i*.89)
finish('36 • Bathhouses, cabanas, laundry and generator shop')
# Dock and drive
pavilion(20,86,10,9,5.07,ink)
console(22,5.07,83)
locker(16.47,5.07,82.34)
desk(17.44,5.07,88.36,-1)
pavilion(29,134,18,14,1.37,panels,opening=4.8)
for x in (23,35):
    service_bench(x,1.37,128.18)
    fluorescent(x,5.37,135)
    for z in (132,135,138):
        chest(x,1.37,z,oak)
        for j in range(4):ring(rope,x,2.14+j*.077,z,.39,.044,12)
        for j in (-1,1):rod(wood,(x+j*1.65,1.4,z),(x+j*1.85,5.25,z+.47),.069)
for z in (132,136):
    table(29,1.37,z,3.4,1.62,oak)
    for i in range(4):box(wood,29,2.24+i*.1,z,4.68,.084,.63)
cart(-19,4.04,112,rust)
for i in range(3):
    lamp(-19,4.61+i*.38,108.56,.42,4,alarm) if not i else chest(-16.52,4.01,112+i*1.49)
for z in (109,111,113,115):
    box(black,-22.85,4,z,2.47,.049,2.12)
    box(water,-22.85,4.04,z,2.03,.024,2.11)
finish('37 • Gate office, boatworks and the stranded wagon')
