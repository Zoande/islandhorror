"""Furniture in metres. Quarter turns transform mesh, fixtures, light and collision together."""
from contextlib import contextmanager
bone='c9bea50d'
porcelain='adc6b30d'
soot='1a232304'
glass='42615b10'
walnut='3e261c05'
claret='64152407'
@contextmanager
def turn(x,z,q):
    starts=tuple(map(len,(verts,blocks,fixtures,lights)))
    yield
    c,s=[(1,0),(0,1),(-1,0),(0,-1)][q%4]
    def pos(a,b):return x+(a-x)*c-(b-z)*s,z+(a-x)*s+(b-z)*c
    for i in range(starts[0],len(verts)):
        a,b,h=verts[i]
        u,v=pos(a,-b)
        verts[i]=(u,-v,h)
    for b in blocks[starts[1]:]:
        b[0],b[1]=pos(*b[:2])
        if s:b[2],b[3]=b[3],b[2]
    for f in fixtures[starts[2]:]:
        f['x'],f['z']=pos(f['x'],f['z'])
        f['side']=bool(s)
        f['s']*=c-s
    for l in lights[starts[3]:]:l[0],l[2]=pos(l[0],l[2])

def drawer_bank(x,y,z,w=.73,n=3,c=wood,tag='',slot=1):
    box(soot,x,y,z-.341,w,n*.25,.042)
    for s in (-1,1):box(c,x+s*(w/2-.022),y,z,.044,.25*n,.73)
    for j in range(n):
        fixture('drawer',x,y+j*.25,z+.34,w-.097)
        fixtures[-1]['paint']=int(c[:6],16)
        fixtures[-1]['metal']=c in (steel,patina,enamel,soot)
        if tag and j==slot:fixtures[-1]['socket']=tag

def bureau(x,y,z,style='study',q=0,tag='',slot=1):
    # Different carcasses with actual open wells and side rails.
    long=style in ('nurse','chart','registrar','gate')
    c=dict(nurse=enamel,chart=patina,gate=ink,vanity=oak,engineer=steel,registrar=walnut).get(style,wood)
    w=3.12 if long else 2.26
    with turn(x,z,q):
        box(c,x,y+.775,z,w,.106,.98,0)
        box(brass if c!=steel else black,x,y+.79,z,w+.02,.024,1.01)
        drawer_bank(x-w/2+.43,y+.025,z+.09,.76,3,c,tag,slot)
        box(c,x,y+.16,z-.35,w-.2,.61,.082)
        if long:
            drawer_bank(x+w/2-.43,y+.025,z+.09,.76,3,c)
            box(c,x,y+.87,z-.427,w,.2,.11)
            box(lime,x,y+1.062,z-.43,w+.055,.05,.255)
            box(black,x+.26,y+.885,z,.52,.021,.34)
            for i in range(3):box(paper,x+.28,y+.91+.01*i,z+.02,.43,.01,.31)
            for i in range(4):box(ink,x+.27,y+.943,z-.063+i*.052,.33,.003,.008)
        else:
            for a in (-.33,.33):
                pillar(c,x+.99,y,z+a,.042,.8,.069,6)
                pillar(brass,x+.99,y,z+a,.051,.07)
            box(jade,x+.24,y+.885,z,1.15,.014,.63)
        if style=='vanity':
            mirror(x,y+.9,z-.41,1.19,1.34)
            for i in range(3):bottle(x-.85+i*.21,y+.88,z,patina if i else wine)
        elif style in ('study','registrar','gate'):
            box(c,x,y+1.1,z-.41,w,1.04,.092)
            for j in range(3):box(c,x,y+1.14+j*.45,z-.28,w,.04,.32)
            for i in range(7):
                box(c,x+(i-3)*w/6,y+1.16,z-.28,.032,.91,.33)
                if i<6:box(paper,x+(i-2.5)*w/6,y+1.175,z-.27,w/7,.03+.18*rand.random(),.29)
            pile(x+.81,y+.89,z+.11,3)
        elif style=='engineer':
            box(paper,x+.12,y+.903,z,.98,.014,.59)
            for i in range(5):box(ink,x-.24+.15*i,y+.921,z,.015,.006,.42)
            rod(brass,(x-.51,y+.94,z-.22),(x+.54,y+.94,z+.097),.021)
        if style!='vanity':tasklamp(x-.77,y+.89,z+.14,c)
        if style not in ('gate','nurse','chart'):stool(x+.2,y,z+1.12,c)

def tasklamp(x,y,z,c):
    pillar(black,x,y,z,.144,.048,.12)
    rod(brass,(x,y+.04,z),(x-.15,y+.43,z),.019)
    rod(metal,(x-.15,y+.43,z),(x+.17,y+.62,z),.026)
    pillar(c,x+.17,y+.47,z,.191,.17,.068)
    pillar('ffdc9906',x+.17,y+.46,z,.156,.02)
    lights.append([x+.17,y+.36,z,4.4,1,.59,.27])
def stool(x,y,z,c=wood):
    pillar(c,x,y+.45,z,.298,.092,.271,12)
    pillar(black,x,y,z,.223,.09,.071)
    pillar(metal,x,y+.06,z,.04,.41)
    blocks.append([x,z,.48,.48,0])
def mirror(x,y,z,w,h):
    box(walnut,x,y,z,w,h,.107)
    box(brass,x,y+.034,z+.051,w-.084,h-.068,.04)
    box(glass,x,y+.072,z+.075,w-.15,h-.144,.02)
    for a in (-1,1):
        for i in range(3):box(patina,x+a*(w*.5-.1-i*.05),y+.08,z+.087,.037,.19/(i+1),.008)
def millwork(x,y,z,w,n,c=wood,q=0,tag=''):
    with turn(x,z,q):
        box(black,x,y,z,w-.08,.122,.69,0)
        for i in range(n):drawer_bank(x+(i-(n-1)*.5)*w/n,y+.115,z,w/n,3,c,tag if i==0 else '')
        box(c,x,y+.867,z,w+.1,.082,.86)
        box(brass,x,y+.898,z,w+.117,.015,.87)
        blocks.append([x,z,w,.82,0])
def sink(x,y,z,q=0,w=1.28):
    with turn(x,z,q):
        box(steel,x,y+.64,z,w,.137,.74,0)
        box(soot,x,y+.78,z,w-.13,.014,.59)
        for a in (-1,1):
            box(lime,x+a*(w/2-.044),y+.761,z,.09,.12,.79)
            box(lime,x,y+.76,z+a*.35,w,.12,.09)
            pillar(steel,x+.23*a,y+.84,z-.34,.06,.105)
            pillar(copper,x+.23*a,y,z-.25,.031,.67)
        pillar(steel,x,y+.83,z-.32,.031,.31)
        rod(steel,(x,y+1.14,z-.32),(x,y+1.14,z),.03)
        pillar(steel,x,y+1.07,z,.032,.09)
        pillar(patina,x,y+.38,z,.074,.29)
        rod(patina,(x,y+.39,z),(x,y+.39,z-.54),.069)
        box(porcelain,x,y+.87,z-.49,w+.08,.79,.07)
def clockface(x,y,z,r=.32):
    for rad,c,d in [(r,black,0),(r*.89,linen,.05)]:
        rod(c,(x,y,z+d),(x,y,z+d+.048),rad,n=16)
    for i in range(12):
        a=i*pi/6
        box(black,x+sin(a)*r*.76,y+cos(a)*r*.76,z+.11,.026,.048,.02)
    for a,l in [(.94,.74),(-1.6,.56)]:
        rod(black,(x,y,z+.13),(x+sin(a)*l*r,y+cos(a)*l*r,z+.13),.017,n=4)
def conduit(x,y,z,length,h=2.6):
    for d in (0,.092):
        rod(steel,(x,y+h+d,z),(x+length,y+h+d,z),.031,n=6)
    for i in range(int(length/1.6)+1):box(black,x+i*1.6,y+h-.04,z,.064,.17,.083)
    pillar(steel,x,y+1.31,z,.031,h-1.3)
    box(steel,x,y+1.16,z,.19,.28,.11)
    box(bone,x,y+1.26,z+.063,.082,.096,.03)
def cart_shelf(x,y,z):
    for h in (.18,.83):
        box(steel,x,y+h,z,.96,.04,.61)
        for a in (-1,1):box(enamel,x,y+h,z+.3*a,.96,.07,.03)
    for i in (-1,1):
        for j in (-1,1):
            a,b=x+.446*i,z+.265*j
            pillar(steel,a,y+.08,b,.021,.93)
            rod(black,(a-.037,y+.081,b),(a+.037,y+.081,b),.082)
        rod(steel,(a,y+1,b),(a,y+1,z-.265),.021)
    for i in range(3):bottle(x+i*.18-.31,y+.87,z,patina)
    blocks.append([x,z,.93,.6,0])
def checker(x,y,z,w,d):
    for i in range(w):
        for j in range(d):
            box('974d3612' if (i+j)%2 else 'decba412',x+(i-w*.5+.5)*.454,y+.009,z+(j-d*.5+.5)*.454,.454,.012,.454)
def gauze(x,y,z,w,h,c=linen):
    for i in range(12):
        a=x+w*(i/12-.5)
        box(c,a+w/24,y+.043*cos(i*2),z+.04*sin(i*2),w/12+.003,h,.043)
    rod(steel,(x-w*.54,y+h,z),(x+w*.54,y+h,z),.03)
    blocks.append([x,z,w,.14,1])
def plate(x,y,z,c=linen):
    pillar(c,x,y,z,.134,.038,.186,12)
    pillar(bone,x,y+.039,z,.136,.013,.162)
def dials(x,y,z,w=2):
    box(soot,x,y,z,w,1.46,.24)
    for i in range(3):
        a=x+(i-1)*w*.318
        box(patina,a,y+.05,z+.13,w*.304,1.36,.06)
        rod(black,(a,y+1.1,z+.16),(a,y+1.1,z+.22),.178,n=10)
        rod(bone,(a,y+1.1,z+.21),(a,y+1.1,z+.23),.141,n=10)
        rod(soot,(a,y+1.06,z+.245),(a+.095*sin(i*3+1),y+1.19,z+.245),.011,n=4)
        for j in range(3):
            box(black,a,y+.23+j*.221,z+.18,w*.195,.127,.046)
            box(glow if i==j else jade,a-.087,y+.264+j*.221,z+.21,.066,.049,.043)

