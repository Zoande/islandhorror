"""Fitted tool walls, restoration bay and the patron's long bonnet tourers."""
def service_bench(x,y,z):
    table(x,y,z,3.83,1.13,metal)
    box('65482d05',x,y+.87,z-.46,3.81,1.69,.13)
    for h in (1,1.85,2.38):box(walnut,x,y+h,z-.37,3.83,.065,.09)
    # Graduated ring spanners with bifurcated open jaws.
    for i in range(7):
        a=x-1.6+i*.192
        h=y+1.31+i*.062
        rod(steel,(a,h,z-.265),(a,y+2.17,z-.265),.028,.02,n=6)
        for k in range(8):
            def eye(j):return (a+.051*cos(j*pi/4),y+2.19+.051*sin(j*pi/4),z-.265)
            rod(steel,eye(k),eye(k+1),.016,n=4)
        for s in (-1,1):rod(steel,(a,h,z-.265),(a+.048*s,h-.089,z-.265),.03,.019,n=5)
    for i in range(4):
        a=x+.02+.187*i
        rod(steel,(a,y+1.13,z-.21),(a,y+1.72,z-.21),.014)
        pillar(rust if i%2 else ink,a,y+1.64,z-.21,.048,.215,.039)
    box(brass,x+.29,y+1.55,z-.26,.8,.059,.236)
    for i in (0,1):
        a=x+.95+i*.43
        rod(wood,(a-.11,y+1.21,z-.25),(a+.05,y+2.17,z-.25),.043,.051)
        box(steel if i else oak,a+.05,y+2.08,z-.25,.35,.148,.154)
    for j in range(16):
        for h in (1.11,2.29):box(black,x-1.76+.23*j,y+h,z-.39,.017,.024,.013)
    # Clear landing for loose tools and pickups.
    box('b19d7307',x+.31,y+.871,z+.14,1.28,.006,.56)
    if x==35:
        box('dbcb9407',x+.76,y+.88,z+.21,.81,.005,.43)
        tasklamp(x+1.42,y+.87,z+.012,patina)
    for j,(u,v) in enumerate([(-1.59,.18),(-1.38,-.09),(-1.16,.19)]):
        bottle(x+u,y+.87,z+v,[patina,rust,walnut][j])
    box(patina,x-1.22,y+.18,z,.93,.43,.65)
    for i in range(3):
        box(walnut,x+.93,y+.18+.149*i,z,1.44,.14,.81)
        box(brass,x+.93,y+.235+.149*i,z+.43,.39,.031,.072)
    fluorescent(x,y+2.72,z+.17)

def restoration():
    x,y,z=29,1.37,134.25
    for s in (-1,1):
        trestle(x,y,z+s*1.77,3.04,.46,oak,.77)
        for t in (-1,1):
            rod(wood,(x+t*.59,y+.53,z+s*1.77),(x+t*1.43,y+1.87,z+s*1.77),.098,n=4)
    def hull(i,j,s):
        u=i/24
        v=j/7
        return (x+s*(.174+1.16*v**.63)*(.33+.67*sin(u*pi)**.54)*(1-.75*u**8),
                y+.77+1.25*v+.36*(u*2-1)**2,z+3.31-6.62*u)
    for s in (-1,1):
        for i in range(24):
            for j in range(7):
                if s==1 and 7<=i<=13 and j>1+abs(i-10):continue
                if s<0 and i in (17,18,19) and j>3:continue
                face([oak,wood,'7b4b2905',oak,'28504c05','e4dec801','17535605'][j],hull(i,j,s),hull(i+1,j,s),hull(i+1,j+.97,s),hull(i,j+.97,s))
            if i%2==0:
                for j in range(7):rod(walnut,hull(i,j,s),hull(i,j+1,s),.052,n=4)
            rod(wood,hull(i,7,s),hull(i+1,7,s),.059,n=5)
            if i%5==1:rod(oak,hull(i,6,-1),hull(i,6,1),.106,n=4)
    for j in range(7):rod(oak,hull(0,j,-1),hull(0,j,1),.099,n=4)
    blocks.append([x,z,2.7,6.6,1])
    for s in (-1,1):
        a=x+s*3.48
        for b in (-2.23,2.23):
            pillar(wood,a,y,z+b,.11,4.36)
            box(wood,x,y+3.99,z+b,7.36,.27,.25)
            rod(metal,(x+s*.68,y+3.96,z+b),(x+s*1.15,y+1.85,z+b),.023)
            rod(gold,(x+s*.68,y+3.48,z+b),(x+s*.68,y+3.68,z+b),.09)
        for i in range(8):
            box(oak if i%2 else wood,a+.17*s*(i%3),y+3.35+.091*(i//3),z-.38+.14*i,.16,.079,6.41+.34*(i%3))
        for b in (-2,2):box(steel,a+s*.12,y+3.27,z+b,.86,.074,.11)
    for i in range(9):box(wood if i%2 else oak,21.04+.48*(i%3),y+.116*(i//3),134+.13*i,.45,.11,6.6-.28*(i%4))
    blocks.append([21.46,134,1.51,7.41,0])
    for i in range(32):
        a,b=25.3+(i*3.74%7.5),131+(i*1.73%7.1)
        rod(oak if i%3 else wood,(a,y+.013,b),(a+.17*cos(i),y+.014,b+.16*sin(i)),.018,.006,n=3)
    with turn(37.32,135,1):shelf(37.32,y,135,4.29,'store')
    cart_shelf(32.5,y,135.24)
    for i in range(3):trestle(35.6,y+i*.32,138.39,2.4,.74,wood,.32)
    lights.append([29,4.7,134.2,6,1,.59,.28])
    for j in range(3):
        pillar(soot,x,4.61,z-2+j*2,.24,.21,.066)
        pillar(glow,x,4.59,z-2+j*2,.184,.023)

def tourer(x,y,z,c):
    chrome='c4c6bc04'
    box(black,x,y+.26,z,1.84,.39,4.91,1)
    # Swept coachwork, long nose, glazed cabin and boat-tail.
    sections=[(-2.51,.64,.59,.67),(-2.31,.91,.85,.82),(-1.7,1.01,.92,.89),(-1.12,1.02,.92,1.49),(-.21,.99,.97,1.65),(.47,.99,.98,1.57),(.91,.91,1.02,1.09),(1.96,.79,.92,.99),(2.53,.56,.82,.92)]
    def arc(k,j,s):
        u,w,h,r=sections[k]
        a,b=[(.94,.3),(1,.72),(1,h),(.83,h+.045),(.66,r),(.34,r+.05),(0,r+.069)][j]
        return x+s*w*a,y+b,z+u
    for s in (-1,1):
        for i in range(len(sections)-1):
            for j in range(6):
                pane=(2<=i<=5 and j==3) or (i in (2,5) and j>3)
                face('23363910' if pane else c,arc(i,j,s),arc(i+1,j,s),arc(i+1,j+1,s),arc(i,j+1,s))
            rod(chrome,arc(i,2,s),arc(i+1,2,s),.016)
            if i in (3,4,5):rod(chrome,arc(i,3,s),arc(i,4,s),.025)
        for t in (-1,1):
            b=z+t*1.61
            def hub(d):return x+s*d,y+.444,b
            rod(black,hub(.78),hub(1.11),.436,n=24)
            rod(chrome,hub(1.11),hub(1.126),.303,n=20)
            rod(soot,hub(1.127),hub(1.14),.256,n=20)
            rod(chrome,hub(1.14),hub(1.195),.085,n=12)
            for i in range(16):
                def rim(j,h):return x+s*1.15,y+.444+sin(j*pi/8)*h,b+cos(j*pi/8)*h
                rod(chrome,hub(1.147),rim(i,.261),.011,n=4)
                def edge(k,w):return x+s*w,y+.44+.588*sin(k*pi/16),b+.82*cos(k*pi/16)
                face(c,edge(i,.62),edge(i,1.16),edge(i+1,1.16),edge(i+1,.62))
                rod(chrome,edge(i,1.16),edge(i+1,1.16),.017,n=4)
        box(chrome,x+s*1.052,y+.31,z,.32,.073,1.73)
        box(chrome,x+s*1.012,y+.88,z-.65,.066,.046,.228)
        rod(chrome,(x+s*.82,y+.93,z+.71),(x+s*1.1,y+1.06,z+.69),.022)
        box(c,x+s*1.11,y+1.022,z+.68,.21,.11,.11)
        for j in range(2):
            a=x+s*(.661+.273*j)
            rod(chrome,(a,y+.76,z+2.09),(a,y+.76,z+2.39),.148,.125)
            rod('dacb9404',(a,y+.76,z+2.394),(a,y+.76,z+2.412),.106)
        box('97282704',x+s*.51,y+.52,z-2.53,.29,.118,.043)
    box(black,x,y+.28,z+2.51,1.08,.61,.077)
    box(c,x,y+.31,z-2.5,1.31,.38,.05)
    for i in range(17):
        h=.46+.23*sin(i*pi/16)
        box(chrome,x+.052*(i-8),y+.27,z+2.562,.021,h,.049)
    for i in range(16):
        def crown(j):return x+.45*cos(j*pi/16),y+.736+.23*sin(j*pi/16),z+2.595
        rod(chrome,crown(i),crown(i+1),.035)
    box(chrome,x,y+.277,z+2.63,2.12,.094,.1)
    box(gold,x,y+.81,z+2.61,.14,.071,.036)

