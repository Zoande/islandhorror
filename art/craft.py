"""Furniture in metres. Quarter turns transform mesh, fixtures, light and collision together."""
from contextlib import contextmanager
bone='c9bea511'
porcelain='adc6b311'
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
        elif tag=='library':
            # Leave the window clear, with a low book rest on the blotter.
            for s in (-1,1):
                box(c,x+s*.218,y+.886,z-.213,.048,.172,.051)
                rod(brass,(x+s*.218,y+1.045,z-.213),(x+s*.218,y+.91,z-.037),.013)
            for s in (-1,1):
                a=x+s*.159
                for b,d in ((leather,.171),(paper,.159)):
                    h=y+(.906 if b==leather else .918)
                    face(b,(a-d,h,z+.051),(a+d,h,z+.051),(a+d,h+.164,z-.24),(a-d,h+.164,z-.24))
                for i in range(7):
                    box(ink,a,y+.944+i*.018,z+.01-i*.032,.21,.005,.006)
            pile(x+.81,y+.89,z+.11,3)
        elif style in ('study','registrar','gate'):
            for s in (-1,1):
                box(c,x+s*(w*.5-.031),y+.88,z-.34,.062,.28,.284)
                rod(brass,(x+s*(w*.5-.031),y+.89,z-.194),(x+s*(w*.5-.031),y+1.174,z-.041),.018)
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


def pegs(x,y,z,n=5,q=0,c=wood):
    with turn(x,z,q):
        box(c,x,y+1.79,z,n*.46,.22,.11)
        for i in range(n):
            a=x+(i-(n-1)*.5)*.46
            rod(brass,(a,y+1.85,z),(a,y+1.94,z+.19),.022,n=5)
            if i==n//2:continue
            h=.47+.12*sin(2*i)
            for k in range(5):
                box([wine,jade,walnut,ink,linen][i%5],a+(k-2)*.066,y+h+.04*cos(i+k),z+.155+.031*cos(k*3),.074,1.42-h+.39,.064)
            pillar(brass,a,y+1.62,z+.237,.052,.061)
def padded(x,y,z,w=2,c=jade,q=0):
    with turn(x,z,q):
        box(walnut,x,y+.169,z,w,.21,.94,0)
        box(c,x,y+.368,z,w-.19,.212,.89)
        box(c,x,y+.5,z-.361,w, .678,.23)
        for s in (-1,1):
            box(c,x+s*(w/2-.117),y+.38,z,.232,.428,.97)
            rod(c,(x+s*(w/2-.117),y+.801,z-.43),(x+s*(w/2-.117),y+.801,z+.49),.124)
            for t in (-1,1):pillar(walnut,x+s*(w/2-.16),y,z+t*.396,.048,.221,.08,n=5)
        for i in range(int(w*4)):
            box(brass,x-w*.5+.147+i*.25,y+.87,z-.237,.034,.034,.02)
        rod(brass,(x-w/2,y+1.18,z-.34),(x+w/2,y+1.18,z-.34),.023)
def trestle(x,y,z,w,d,c=oak,h=.87):
    box(c,x,y+h-.108,z,w,.108,d,0)
    for i in range(4):box(walnut,x,y+h+.001,z+(i-1.5)*d*.21,w,.004,.009)
    for s in (-1,1):
        a=x+w*.34*s
        for t in (-1,1):rod(wood,(a,y,z+t*d*.38),(a,y+h-.05,z-t*d*.26),.086,n=4)
    rod(walnut,(x-w*.41,y+h*.38,z),(x+w*.41,y+h*.38,z),.072,n=4)
def berth_bed(x,y,z,c,style='iron',q=0):
    # No medical equipment in private rooms, bunk drawers open from the foot.
    w=1.27 if style in ('bunk','iron','cot') else 1.87
    bunk=style=='bunk'
    mat=steel if w<1.4 else walnut
    fixture('bed',x,y,z,w)
    with turn(x,z,q):
        for s in (-1,1):
            for t in (-1,1):
                a,b=x+s*w*.5,z+t*1.14
                pillar(mat,a,y,b,.053,2.34 if bunk else 1.11,n=6)
                pillar(brass,a,y+(2.34 if bunk else 1.11),b,.069,.081,.031,n=6)
        for lift in ([0,1.29] if bunk else [0]):
            h=y+lift
            box(mat,x,h+.44,z,w,.11,2.32,0 if not lift else None)
            box(linen,x,h+.55,z,w-.037,.19,2.3)
            box(c,x,h+.69,z+.336,w+.044,.103,1.679)
            for s in (-1,1):
                box(c,x+s*w*.5,h+.491,z+.4,.044,.232,1.52)
                box(bone,x,h+.796,z+.78+s*.029,w,.01,.021)
            box(paper,x,h+.74,z-.786,w*.72,.16,.48)
            for t in (-1,1):box(mat,x,h+1,z+t*1.14,w,.058,.042)
        if bunk:
            box(steel,x,y+.09,z+.721,w,.31,.77)
            for i in range(5):box(metal,x+w*.42,y+.21+i*.301,z+.3,.127,.049,.731)
            for i in (-1,1):pillar(steel,x+w*.42,y,z+.3+i*.35,.035,1.96)
        if style=='sleigh':
            for j in range(8):
                box(oak,x,y+.58+.121*j,z-1.11-.003*j*j,w,.126,.112)
            box(claret,x,y+.85,z-1.04,w-.19,.49,.11)
            rod(brass,(x-w/2,y+1.53,z-1.24),(x+w/2,y+1.53,z-1.24),.074)
def seat(x,y,z,c=wood,q=0):
    with turn(x,z,q):
        for t in (-1,1):
            for s in (-1,1):
                rod(walnut,(x+s*.262,y,z+t*.249),(x+s*.202,y+.494,z+t*.207),.028,.051,n=5)
            rod(walnut,(x+t*.22,y+.449,z+.25),(x+t*.24,y+1.124,z+.341),.044,n=5)
        box(walnut,x,y+.43,z,.562,.082,.55,0)
        box(c,x,y+.51,z,.531,.076,.523)
        for i in range(-2,3):rod(c,(x+i*.082,y+.565,z+.25),(x+i*.085,y+1.01,z+.317),.019,n=5)
        box(walnut,x,y+.972,z+.323,.569,.158,.092)
        box(brass,x,y+1.094,z+.374,.53,.019,.016)
def mannequin(x,y,z,c=wine):
    pillar(walnut,x,y,z,.29,.12,.064)
    pillar(brass,x,y+.12,z,.035,.76)
    pillar(c,x,y+.684,z,.344,.34,.174)
    pillar(c,x,y+.99,z,.18,.43,.341)
    pillar(c,x,y+1.42,z,.346,.158,.12)
    pillar(wood,x,y+1.578,z,.11,.14)
    for i in range(5):box(brass,x,y+1.04+i*.089,z+.214+i*.029,.031,.03,.044)
    blocks.append([x,z,.56,.58,1])
def light_strip(x,y,z,w,c=warm):
    box(metal,x,y,z,w,.103,.304)
    box('f1cd8806' if c==warm else '92ccc506',x,y-.068,z,w-.12,.067,.166)
    lights.append([x,y-.19,z,6,*c])
def matting(x,y,z,w,d,c='59392507'):
    box(c,x,y+.019,z,w,.015,d)
    for i in range(6):box(black,x,y+.036,z+(i-2.5)*d*.146,w-.062,.01,.018)
def lattice(x,y,z,w,h):
    box(glass,x,y,z,w,h,.063)
    for i in (-1,0,1):
        box(brass,x+i*w*.5,y,z+.034,.026,h,.042)
        box(wood,x,y+h*(i+1)*.5,z+.034,w,.035,.042)

