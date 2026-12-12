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
    for i in range(-7,8):box(steel,x+i*.168,y-.167,z,.022,.112,.68)
    for t in (-1,1):
        box(soot,x,y-.16,z+t*.33,2.61,.189,.044)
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
    for j in range(4):ring(rope,x,y+1.29+j*.076,z-1.51,.59,.041)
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
exec((root/'art/clinic.py').read_text())
pavilion(-64,41,20,16,y,panels,(-71,45,3,8))
openwall(-62.5,40,17,False,[-3,3],y,ink)
rangehood(-59.65,y,34.06)
sink(-67.71,y,33.85,0,2.77)
millwork(-62.54,y,39.27,3.54,4,steel,2)
shelf(-55.96,y,39.39,2.53,'linen',-1)
for x in (-66,-59):landing_lamp(x,y,36.69)
trestle(-61.46,y,44.31,7.19,1.52)
for sign in (-1,1):
    trestle(-61.46,y,44.31+sign*1.17,6.53,.39,oak,.465)
    for i in range(5):
        a,b=-64.06+i*1.29,44.31+sign*.44
        plate(a,y+.879,b)
        if i%2:pillar(steel,a+.34,y+.876,b,.078,.147,.106)
    landing_lamp(-61.46+sign*2.39,y,44.31)
pegs(-68.31,y,40.31,6)
clockface(-68.32,y+2.64,40.31)
matting(-64,y,47.87,2.26,1.06)
storey(1)
for i in range(4):
    x=-68+i*3.69
    for z in (34.96,46.94):
        berth_bed(x,y+4.5,z,jade if i%2 else ink,'bunk' if i%2==0 else 'iron')
        tag='porter' if i==0 and z<40 else 'mender' if i==2 and z>40 else ''
        millwork(x+1.35,y+4.5,z,.86,1,steel,0 if z<40 else 2,tag)
        if i==0:tasklamp(x+1.35,y+5.45,z,patina)
        if i==2:box(linen,x+1.35,y+5.45,z,.431,.113,.291)
    if i in (0,3):locker(x,y+4.5,39.71,2.42,patina)
    landing_lamp(x,y+4.5,41.45)
pegs(-62.36,y+4.5,33.39,7)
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
matting(46,y,40.31,1.61,3.61)
cart_shelf(48.49,y,41.39)
millwork(49,y,33.02,2.59,3,steel)
conduit(44,y,32.31,11.21)
for a in (44.69,47.31):
    pillar(metal,a,y+3.33,40,.031,1.08)
light_strip(46,y+3.31,40,2.76,ice)
finish('35 • Motor pool')
pavilion(48,-52,14,14,y,plaster)
for x in (43,53):
    locker(x,y,-57.93,2.73)
    shelf(x,y,-45.72,2.7,'linen',-1)
    landing_lamp(x,y,-53,ice)
    bench(x,y,-49.76)
    matting(x,y,-52.51,2.79,1.28)
    for i in (-1,0,1):
        a=x+i*1.26
        box(porcelain,a,y,-53.74,1.26,2.78,.11)
        pillar(steel,a,y+1.06,-53.59,.035,1.45)
        rod(steel,(a,y+2.49,-53.59),(a,y+2.49,-53.03),.033)
        pillar(steel,a,y+2.35,-53.03,.15,.142,.046)
        box(steel,a,y+1.14,-53.55,.18,.181,.14)
        box(glass,a+.586,y+.239,-52.97,.057,2.31,1.49)
    pegs(x,y,-54.39,5,2)
openwall(48,-54,14,False,[0],y,enamel)
stool(51,y,-56.43)
checker(48,y,-46.22,5,5)
# Separate baths share a wet wall.
y=5.05
for x in (-49,-43):
    wash(x,y,-55.91)
    shelf(x,y,-49.67,2.87,'linen',-1)
    landing_lamp(x,y-.68,-51.83)
    matting(x,y,-54.72,2.49,.89)
    pillar(copper,x+.51,y,-56.59,.035,3.59)
    stool(x+.95,y,-53.46)
    for j in range(3):box(linen,x+.95,y+.54+j*.094,-53.46,.51,.092,.403)
with turn(-46,-55,1):lattice(-46,y+.081,-55,3.26,2.68)
blocks.append([-46,-55,.112,3.24,1])
bed(-22.22,y,-59.86)
bureau(-17.58,y,-62.05,'vanity',0,'lodge')
rug(-20,y,-56.82,5.63,2.49)
pegs(-17.96,y,-54.92,4,2)
for x in (17,23):
    padded(x,y,-61.36,3.11,jade)
    trestle(x,y,-59.74,1.54,.72,wood,.49)
    plate(x,y+.51,-59.71)
    stool(x+1.3,y,-59.22)
    fluorescent(x,y+3.31,-59)
sink(20,y,-62.83,0,2.41)
mannequin(15.71,y,-57.2)
millwork(23.41,y,-55.41,2.58,3,walnut,2)
for x in (-61,-55):
    shelf(x,y,3.85,3.26,'linen',-1)
    if x==-61:sink(x,y,-3.69,0,2.67)
    fluorescent(x,y+3.36,.27)
trestle(-55.41,y,.16,2.72,1.38)
station(3,0,1,"fold",-55.47,-.92,-55.47,-1.3,pi)
for i in range(4):box(paper,-55.98,y+.87+.11*i,.16,1.21,.1,.76)
millwork(-61.32,y,.43,2.63,3,enamel)
for h in (1.066,1.354):rod(linen,(-62.32,y+h,.4),(-60.33,y+h,.4),.142)
for x in (-62.32,-60.33):box(steel,x,y+.94,.41,.091,.66,.33)
pegs(-55.28,y,-4.18,5)
cart_shelf(-61,y,2.31)
service_bench(78,y,19.5)
locker(81.25,y,20.13)
shelf(76.96,y,24.76,2,'store',-1)
with turn(81.09,24.87,2):dials(81.09,y+1.08,24.87)
conduit(79.3,y,25.17,3.32,2.89)
for i in range(3):drum(81.33,21.7+i*.89)
finish('36 • Bathhouses, cabanas, laundry and generator shop')
pavilion(20,86,10,9,5.07,ink)
console(22.9,5.07,82.61,1)
locker(16.47,5.07,82.34)
bureau(16.79,5.07,87.33,'gate',-1,'gate',2)
clockface(22.38,7.89,81.89)
matting(20,5.07,89.43,2.16,1.13)
pavilion(29,134,18,14,1.37,panels,opening=4.8)
for x in (23,35):
    service_bench(x,1.37,128.18)
    fluorescent(x,5.37,135)
    for z in (132,135,138):
        trestle(x,1.37,z,1.52,.83,oak,.73)
        for j in range(4):ring(rope,x,2.14+j*.077,z,.39,.044,12)
        for j in (-1,1):rod(wood,(x+j*1.65,1.4,z),(x+j*1.85,5.25,z+.47),.069)
trestle(29,1.37,135.41,3.49,1.69,wood,.82)
for i in range(8):
    a=27.54+i*.42
    for s in (-1,1):rod(oak,(a,2.214,135.4),(a,2.81,135.4+s*(.82-.044*(i-3)**2)),.051,n=4)
rod(wood,(27.02,2.27,135.4),(31.21,2.27,135.4),.083,n=4)
cart(-19,4.04,112,rust)
lamp(-19,4.61,108.56,.42,4,alarm)
for i in (1,2):drum(-16.52,112+i*1.49)
for z in (109,111,113,115):
    box(black,-22.85,4,z,2.47,.049,2.12)
    box(water,-22.85,4.04,z,2.03,.024,2.11)
finish('37 • Gate office, boatworks and the stranded wagon')
