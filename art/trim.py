"""Architectural finishes and narrative traces. No new obstructions in walk lanes."""
# Thin framed dado, dentil moulding and a matching picture rail on unbroken walls.
def panels_at(x,y,z,w,c=walnut,q=0):
    with turn(x,z,q):
        n=int(w/.7)
        box(c,x,y,z,w,1.08,.068)
        for h in (.09,.97,1.073,3.54):
            box(oak,x,y+h,z,w,.049,.119)
        for i in range(n):
            a=x-w/2+w*(i+.5)/n
            box(wood,a,y+.206,z+.041,w/n-.12,.66,.033)
            box(c,a,y+.26,z+.063,w/n-.214,.553,.025)
# Soft weight under freestanding pieces. Three nested, worn contact patches.
def contact(x,y,z,w,d):
    for j in range(3):
        c=['392e2813','2a231f13','1e1b1813'][j]
        a=(w+.19-.098*j)*.5
        b=(d+.19-.098*j)*.5
        h=y+.027+j*.001
        face(c,*[(x+cos(i*pi/6)*a,h,z+sin(i*pi/6)*b) for i in range(12)])
# Leaded-glass displays and paired sill mouldings
for n in (0,1,2):
    storey(n)
    y=Y+4.5*n
    for s in (-1,1):
        for x in (8,12,16) if n==0 else (7.2,12.1,14.4,19.1):
            box(brass,s*x,y+3.51,-2.61 if n else -2.37,1.11,.031,.067)
        if n==1:
            for a in (7.1,12.22,14.49,19.32,22.64,27.28):
                panels_at(a*s,y,-2.77,1.74)
                panels_at(a*s,y,.78,1.74)

        if n==2:
            for i in (2,9,12,18):
                box(steel,i*s,y+.08,-2.77,2.1,.13,.076)
            conduit(10*s-4,y,-2.71,7.44,3.63)
            for x in (6,15):
                a=x*s
                box(metal,a,y+3.5,-2.65,.7,.21,.139)
                for j in range(1+int(x==15)+int(s>0)*2):box(lime,a+j*.08-.128,y+3.54,-2.56,.027,.107,.04)
        if n==0:
            panels_at(26.77*s,y,1.21,3.61)
            panels_at(21.54*s,y,1.21,2.72)
            panels_at(12.05*s,y,-2.426,2.14)

            for z in (-26,-11.2):
                light_strip(15.71*s,y+3.84,z,1.54)
            # Polished narrow stair rails pinned to each masonry cheek
            box(oak,3.48*s,y+.077,-22.18,.136,3.57,.14)
            for i in range(4):
                box(brass,3.48*s,y+.58+i*.73,-22.26,.146,.069,.157)
    if n==1:light_strip(0,y+3.61,-22.39,3.49)
storey(0)
y=Y
for x,z,w,d in [(-16.57,5.29,1.65,.77),(9.71,-6.47,1.59,1.59),(-24,-6.36,2.88,1.18),(9.77,4.26,4.06,1.58),(24,-18,3.96,2.11)]:
    contact(x,y+.01,z,w,d)
# Rejected place card on the supper table, stamped wax, folded napkin
for i in range(6):
    a=9.77+(i%3-1)*1.24
    b=4.26+(.234 if i<3 else -.234)
    box(bone,a,y+.884,b,.306,.122,.041)
    box(brass,a,y+.94,b+.026,.19,.021,.017)
    if i!=1:pillar(wine,a,y+.915,b+.041,.042,.024,n=6)
# Mud tracking and damp umbrellas at arrival
for x in (-6.22,6.22):
    pillar(patina,x,y,8.77,.277,.646,.307)
    pillar(black,x,y+.647,8.77,.264,.021)
    for j in range(3):
        a=x-.116+j*.123
        rod(ink,(a,y+.62,8.77),(a-.123+j*.114,y+1.23,8.71),.038,.079,n=7)
        rod(brass,(a-.123+j*.114,y+1.23,8.71),(a-.124+j*.114,y+1.43,8.71),.028)
        rod(walnut,(a-.124+j*.114,y+1.43,8.71),(a-.124+j*.114,y+1.39,8.86),.041)
for x,z,w,d in [(56.24,-.19,3.1,.91),(46,40,2.27,4.42),(58,40,2.27,4.42),(-61.46,44.31,7.13,1.57)]:contact(x,5.07,z,w,d)
# Personal belongings at the mess and bunks
panels_at(-57.04,5.07,40.23,2.68)
box(walnut,-57.04,6.45,40.26,2.57,1.55,.085)
box(ink,-57.04,6.52,40.318,2.41,1.39,.039)
for i in range(6):
    for j in range(5):box(bone,-57.84+.317*i,6.72+.123*j,40.34,.23 if i else .45,.01,.011)
    box(brass,-57.84+.317*i,7.58,40.361,.193,.103,.035)
for j in range(3):box(wood,-61.36,5.973+j*.048,44.31,1.03,.047,.439)
storey(1)
for x in (-68,-60.62):
    for i in range(3):
        box(leather,x-.34+i*.31,9.578,37.14,.232,.191,.44)
        box(black,x-.34+i*.31,9.741,37.03,.204,.253,.205)
storey(0)
finish('48 • Picture rails, cabinet work and supper cards')

# The island's visitors. Small belongings tell you who sleeps on which side.
def cornet(x,y,z):
    # Walnut gramophone, beeswax disc, petal seams on the flared bell.
    for h,w,c in [(0,.624,oak),(.058,.568,walnut),(.139,.626,wood)]:
        box(c,x,y+h,z,w,.071,w*.82)
    pillar(black,x-.061,y+.21,z+.035,.193,.022,n=20)
    pillar(wine,x-.061,y+.233,z+.035,.063,.01)
    pillar(brass,x-.061,y+.24,z+.035,.011,.036)
    rod(brass,(x+.241,y+.22,z-.152),(x+.241,y+.445,z-.152),.029)
    rod(brass,(x+.241,y+.445,z-.152),(x+.071,y+.32,z+.085),.02)
    pillar(steel,x+.071,y+.259,z+.085,.038,.071)
    def flare(a,t):
        r=.04+.307*t**2.62*(1+.049*cos(a*8))
        return x+.235-.273*t+r*cos(a),y+.394+.397*t+r*sin(a)*.734,z-.15+.35*t-r*sin(a)*.676
    for j in range(32):
        a,b=j*pi/16,(j+1)*pi/16
        for k in range(5):
            u,v=k/5,(k+1)/5
            face(brass if j%4 else '96633504',flare(a,u),flare(b,u),flare(b,v),flare(a,v))
        rod('dbbe8204',flare(a,1),flare(b,1),.012,n=4)
    rod(black,(x+.21,y+.422,z-.11),(x+.195,y+.454,z-.085),.048,.052)
def correspondence(x,y,z):
    for k in range(4):
        box(linen,x+.006*k,y+.013*k,z,.267,.013,.193)
    for s in (-1,1):
        rod(oak,(x+.132*s,y+.054,z-.086),(x,y+.055,z+.014),.003,n=3)
    pillar(wine,x,y+.056,z+.015,.026,.008,n=7)
def parcel(x,y,z,c):
    box(c,x,y,z,.454,.164,.297)
    for j in (-1,1):
        box(brass,x+j*.12,y+.164,z,.013,.009,.316)
        box(brass,x+j*.12,y,z+.151,.013,.168,.011)
    box(bone,x,y+.166,z,.14,.006,.094)
storey(1)
y=Y+4.5
cornet(16.28,y+.511,5.21)
landing_lamp(16.21,y,4.14,(.86,.42,.18))
for j in range(3):pillar(black,17.119,y+.682+j*.011,5.21,.222,.011,n=20)
pillar(ink,17.119,y+.716,5.21,.057,.007)
correspondence(18.86,y+.95,1.87)
# The palm suite. A sun-faded travelling case lies open on a made bed.
box(walnut,27.56,y+.795,-7.42,.84,.16,.541)
box(ink,27.56,y+.956,-7.42,.768,.024,.467)
box(leather,27.56,y+.887,-7.682,.84,.576,.068)
box(wine,27.56,y+.946,-7.643,.721,.428,.02)
for s in (-1,1):
    box(brass,27.56+.31*s,y+.825,-7.141,.088,.097,.022)
    box(brass,27.56+.29*s,y+.947,-7.629,.032,.422,.023)
    box(linen,27.56+.177*s,y+.976,-7.44,.317,.052,.333)
correspondence(27.632,y+1.031,-7.394)
for s in (-1,1):
    x=22.83*s
    if s>0:
        bottle(x-.64,y+.95,-9.21)
        correspondence(x+.67,y+.95,-9.17)
    else:
        parcel(x-.619,y+.95,-9.14,leather)
        pile(x+.664,y+.95,-9.11,4)
    # Framed miniature portraits above the washboard.
    portrait(26.124*s,y+1.51,-9.71)
    landing_lamp(26.35*s,y,-6.47,(.57,.412,.296))
    a=14.77*s
    pillar(ink,a-.794,y+.888,-3.96,.167,.041)
    for i in range(8):
        t=i*pi*.25
        pillar(brass,a-.794+.114*cos(t),y+.932,-3.96+.114*sin(t),.018,.034,.007,n=6)
    matting(17*s,y,-6.7,1.31,2.428,claret if s>0 else jade)
correspondence(7.13,y+.951,7.23)
correspondence(7.26,y+.908,-8.957)
parcel(-26.99,y+1.315,-20.4,oak)
storey(0)
y=Y
# Chipped cushions and brass pocket liners on the games table
for s in (-1,1):
    for i in (-1,1):box(walnut,24+.956*i,y+.909,-18+.979*s,1.677,.107,.116)
    box(walnut,24+1.916*s,y+.909,-18,.13,.107,1.682)
    for j in (-1,0,1):
        pillar(brass,24+1.904*j,y+.917,-18+.954*s,.105,.049)
        pillar(black,24+1.904*j,y+.966,-18+.954*s,.087,.009)
    for i in range(7):box(bone,24-1.45+.481*i,y+1.017,-18+.981*s,.031,.009,.031)
# Copper pans, crockery, baskets of limes and a handwritten kitchen ticket rail
for i in range(4):
    a=-24.41+i*.34
    box(brass,a,y+1.52,-9.472,.077,.088,.078)
    box(paper,a,y+1.34+.023*i,-9.442,.184,.198,.013)
    for j in range(3):box(ink,a,y+1.37+.023*i+.026*j,-9.427,.118,.007,.006)
for i in range(6):plate(-20.87,y+.953+i*.045,-9.31)
pillar(oak,-23.077,y+.887,-6.26,.136,.142,.239)
for i in range(7):pillar(['91873507','747c3607','8a5d2307'][i%3],-23.077+.133*cos(i),y+1.021,-6.26+.133*sin(i),.064,.078,.047,n=7)
correspondence(-10.52,y+.909,-8.91)
correspondence(-11.92,y+.909,6.451)
# Small stacks and a pen pot sit clear of the ward key bank.
for i in range(4):
    box(patina,55.19,5.96+i*.038,-.18,.39,.036,.311)
    box(linen,55.19,5.968+i*.038,-.187,.378,.02,.317)
pillar(steel,55.616,5.955,-.294,.082,.135)
for i in (-1,0,1):rod(ink,(55.616,6.032,-.294),(55.616+i*.05,6.268-.014*i,-.309+.019*i),.008)
finish('49 • Travellers, music and unfinished business')
