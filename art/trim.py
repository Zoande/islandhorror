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
