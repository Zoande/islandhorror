"""Loose period furniture and fittings. Geometry and navigation share origins."""
paper='dac69e07'
brass='c5964b04'
enamel='849d9104'
linen='d3c7b607'
oak='82533305'
leather='3c231c07'
wine='51152607'
jade='23404107'
steel='77858604'
warm=(1,.45,.16)
fabric='95342f0e'
rand=random.Random(29291)
def rug(x,y,z,w,d,c=fabric):
    box(c,x,y+.019,z,w,.012,d)
    for s in (-1,1):
        for k,r in enumerate((.05,.17,.22)):
            box(brass if k!=1 else black,x,y+.031,z+s*(d/2-r),w-r*2,.004,.03+k*.01)
            box(brass if k!=1 else black,x+s*(w/2-r),y+.031,z,.03+k*.01,.004,d-r*2)
def table(x,y,z,w=2,d=1,c=wood,h=.87):
    box(c,x,y+h-.11,z,w,.11,d,0)
    box(black,x,y+h-.21,z,w-.19,.1,d-.19)
    for s in (-1,1):
        for t in (-1,1):
            box(c,x+s*(w*.5-.13),y,z+t*(d*.5-.13),.125,h-.12,.125)
def chair(x,y,z,s=1,c=wine):
    table(x,y,z,.61,.59,wood,.49)
    box(c,x,y+.49,z,.55,.09,.55)
    box(c,x,y+.6,z+s*.26,.48,.58,.063)
    for t in (-1,1):box(wood,x+t*.265,y+.42,z+s*.26,.064,.84,.065)
    box(gold,x,y+1.15,z+s*.26,.56,.05,.083)
def settee(x,y,z,s=1,c=jade):
    box(wood,x,y,z,2.88,.39,1,0)
    for i in (-1,0,1):
        box(c,x+i*.863,y+.36,z,.853,.25,.92)
        box(c,x+i*.863,y+.51,z+s*.38,.86,.61,.23)
        for t in (-1,1):box(brass,x+i*.863+.17*t,y+.85,z+s*.255,.035,.038,.03)
    for t in (-1,1):
        box(c,x+t*1.35,y+.34,z,.27,.54,1.1)
        rod(c,(x+t*1.35,y+.86,z-.54),(x+t*1.35,y+.86,z+.54),.143)
def pile(x,y,z,n=4):
    for i in range(n):
        a,b=x+rand.uniform(-.046,.046),z+rand.uniform(-.04,.04)
        box(rand.choice([wine,jade,oak,leather]),a,y+i*.078,b,.36,.078,.26)
        box(paper,a,y+i*.078+.012,b+.01,.34,.049,.26)
def notes(x,y,z,n=6):
    for i in range(n):
        a,b=x+rand.uniform(-.45,.45),z+rand.uniform(-.31,.31)
        box(paper,a,y+.005*i,b,.25,.004,.32)
        for j in range(3):box('82796a07',a,y+.005*i+.004,b-.05+j*.03,.17,.001,.012)
def taper(x,y,z,h=.32):
    pillar(brass,x,y,z,.12,.054,.053,7)
    pillar(linen,x,y+.05,z,.047,h,n=6)
    pillar(light,x,y+h+.05,z,.033,.098,.003,5)
def candles(x,y,z):
    for t in range(5):taper(x+.24*cos(t*1.26),y,z+.2*sin(t*1.26),.17+rand.random()*.38)
    lights.append([x,y+.56,z,5,1.2,.43,.105])
def bottle(x,y,z,c=jade):
    pillar(c,x,y,z,.074,.26,n=6)
    pillar(paper,x,y+.068,z,.077,.096,n=6)
    pillar(c,x,y+.26,z,.075,.05,.028,6)
    pillar(c,x,y+.31,z,.028,.1,n=6)
def lampstand(x,y,z):
    pillar(brass,x,y,z,.19,.09,.06)
    pillar(brass,x,y+.07,z,.027,.5)
    pillar('e8a65106',x,y+.42,z,.31,.32,.182)
    pillar(brass,x,y+.42,z,.323,.023)
    lights.append([x,y+.45,z,6,1.16,.52,.163])
def desk(x,y,z,s=1,c=wood):
    table(x,y,z,2.42,1.12,c)
    for t in (-1,1):box(c,x-.77+.297*t,y,z,.032,.77,.9)
    box(black,x-.77,y,z-.43*s,.61,.77,.043)
    for j in range(3):fixture('drawer',x-.77,y+.25*j,z+.47*s,.57,False,s)
    chair(x+.18,y,z+s*1.09,s)
    lampstand(x-.79,y+.87,z-.15*s)
    notes(x,y+.87,z)
    pile(x+.85,y+.87,z)
    notes(x-.4,y+.04,z+s*1.7)
def shelf(x,y,z,w=2.5,mode='books',s=1):
    c=wood if mode in ('books','wine') else enamel
    box(black,x,y,z-.24*s,w,2.69,.09,1)
    for t in (-1,1):box(c,x+t*w*.48,y,z,.12,2.72,.59)
    for j in range(6):
        h=y+.13+.49*j
        box(c,x,h-.08,z,w,.08,.56)
        if j==5:break
        if mode=='books':
            u=x-w/2+.18
            while u<x+w/2-.31:
                thick=rand.uniform(.084,.202)
                col=rand.choice([oak,black,jade,leather,ink,wine,patina])
                a=u+thick/2
                box(col,a,h,z,thick-.008,rand.uniform(.27,.406),.37)
                if rand.random()<.54:box(brass,a,h+.085,z+s*.19,thick*.85,.023,.013)
                u+=thick
        elif mode=='wine':
            for k in range(int(w*3)):bottle(x-w/2+.29+k*.31,h,z)
        elif mode=='linen':
            for i in (-.26,.26):
                for k in range(3):box(linen if k!=1 else enamel,x+w*i,h+k*.12,z,w*.34,.113,.44)
        else:
            for i in (-.31,0,.31):
                a=x+w*i
                box(rand.choice([ink,leather,plaster,oak]),a,h,z,w*.29,.35,.47)
                box(paper,a,h+.1,z+.24*s,.23,.11,.015)
                box(black,a,h+.135,z+.25*s,.086,.03,.01)
    box(c,x,y+2.67,z,w+.14,.12,.73)
    blocks.append([x,z,w,.59,1])
def locker(x,y,z,w=2,c=patina):
    blocks.append([x,z,w,.71,1])
    box(black,x,y,z-.34,w,2.36,.06)
    for h in (0,2.28):box(c,x,y+h,z,w,.08,.74)
    for i in range(4):box(c,x+(i-1.5)*w/3,y,z,.042,2.36,.72)
    for i in range(3):
        a=x+(i-1)*w/3
        fixture('wardrobe' if c in (oak,wood) else 'locker',a,y+.08,z+.36,w*.333-.039)
def chest(x,y,z,c=leather):
    if z>120:
        box(c,x,y,z,1.28,.73,.68,0)
        for t in (-1,1):box(brass,x+t*.42,y,z,.07,.74,.71)
        box(brass,x,y+.34,z,.16,.21,.76)
        return
    blocks.append([x,z,1.28,.68,0])
    box(black,x,y,z,1.28,.13,.68)
    for t in (-1,1):
        box(c,x+.6*t,y,z,.08,.52,.68)
        box(c,x,y,z+.31*t,1.28,.52,.06)
        box(brass,x+t*.42,y,z+.35,.07,.52,.02)
    fixture('chest',x,y+.52,z,1.3)
def bed(x,y,z,c=wine,medical=False):
    frame=steel if medical else wood
    w=1.16 if medical else 2
    fixture('clinic' if 49<x<71 and -17<z<3 else 'bed',x,y,z,w)
    table(x,y,z,w,2.58,frame,.53)
    box(linen,x,y+.53,z,w,.24,2.58)
    box(c,x,y+.73,z+.45,w+.09,.12,1.74)
    box(linen,x,y+.85,z-.29,w+.105,.086,.23)
    for i in (0,) if medical else (-.48,.48):
        box(paper,x+i,y+.77,z-.9,.83,.16,.54)
    for t in (-1,1):
        for s in (-1,1):
            a,b=x+t*w/2,z+s*1.29
            pillar(frame,a,y,b,.046,1.24 if medical else 2.98)
            if not medical:pillar(gold,a,y+2.98,b,.089,.15,.025)
        box(frame,x,y+1.09,z+t*1.29,w,.085,.076)
        if medical:
            for i in range(5):box(steel,x+(i-2)*.18,y+.56,z+t*1.29,.033,.55,.033)
    if medical:
        pillar(steel,x-.91,y,z-.74,.03,2.25)
        box(steel,x-.91,y+2.22,z-.74,.5,.041,.045)
        box(enamel,x-.71,y+1.79,z-.74,.21,.4,.11)
        rod(black,(x-.71,y+1.8,z-.74),(x-.52,y+.73,z),.01,n=4)
    else:
        box(c,x,y+2.85,z,w+.19,.12,2.73)
        box(wood,x,y+.35,z-1.29,w,1.32,.15)
        for t in (-1,1):
            for i in range(5):
                box(c,x+t*(w/2-.06*i),y+.2,z-1.24+(i%2)*.046,.073,2.7,.1)
        table(x+1.72,y,z-.91,.77,.68)
        lampstand(x+1.72,y+.87,z-.91)
def drape(x,y,z,w=2.5,c=wine):
    rod(brass,(x-w*.5-.25,y+3.46,z),(x+w*.5+.25,y+3.46,z),.05)
    box(c,x,y+3.14,z,w+.2,.32,.13)
    for s in (-1,1):
        for i in range(7):
            a=x+s*(w/2+.15-i*.106)
            b=z+.06*(i%2)
            v=a+s*.054*i
            face(c,(a,y+3.4,b),(a+.11,y+3.4,b+.055),(v+.11,y+1.24,b+.055),(v,y+1.24,b))
            face(c,(v,y+1.24,b),(v+.11,y+1.24,b+.055),(a+.11,y+.11,b+.055),(a,y+.11,b))
        box(brass,x+s*w/2,y+1.23,z+.02,.46,.085,.26)
def portrait(x,y,z,s=1,side=False):
    """Layered gilt silhouette miniature, deliberately scratched out at the eyes."""
    def plaque(c,u,h,w,d,offset):
        if side:box(c,x+s*offset,y+h,z+u,.042,d,w)
        else:box(c,x+u,y+h,z+s*offset,w,d,.042)
    plaque(wood,0,0,1.7,2.18,0)
    plaque(brass,0,.042,1.62,2.1,.03)
    plaque(black,0,.104,1.49,1.974,.058)
    plaque(rand.choice([jade,leather,wine]),0,.153,1.4,1.87,.085)
    for j in range(15):
        f=j/14
        plaque(black,0,.16+j*.05,1.34-.82*f*f,.055,.12)
        plaque(plaster,0,.16+j*.05,.03+.32*f,.055,.143)
    for j in range(17):
        r=sqrt(1-((j-8)/8.5)**2)
        plaque(black,0,.9+j*.056,r*.83,.066,.132)
        if j<13:plaque('a8886907',.044,.9+j*.056,r*.566,.063,.164)
    for j in range(5):plaque(black,.11*sin(j),1.25+j*.031,.94-.23*sin(j*4),.038,.191)
    plaque(brass,0,.026,.29,.098,.174)
def shrine(x,y,z,r=2.8):
    for q in (r,r-.14,r*.59):
        for i in range(24):
            def mark(j):return (x+cos(j*pi/12)*q,y+.04,z+sin(j*pi/12)*q)
            rod('661b1407',mark(i),mark(i+1),.027,n=4)
    for i in range(7):
        def at(j):return (x+r*.94*cos(j*2*pi/7),y+.04,z+r*.94*sin(j*2*pi/7))
        rod('661b1407',at(i),at(i+3),.023,n=4)
        a,h,b=at(i)
        for t in range(3):taper(a+t*.146,h,b,.21+rand.random()*.48)
    box(stone,x,y,z,2.1,.83,1.03,0)
    box(black,x,y+.83,z,2.4,.15,1.22)
    box(wine,x,y+.98,z,.97,.027,1.24)
    box(wine,x,y+.33,z+.62,.97,.66,.035)
    for s in (-1,1):candles(x+s*.87,y+.99,z)
    pillar(brass,x,y+1,z,.16,.22,.33)
    pillar('530a0b04',x,y+1.219,z,.306,.01)
    lights.append([x,y+1.65,z,8,1.61,.111,.04])
