"""Lower works. Keep paths on the same layered nav graph as the house."""
storey(-1)
y=Y-4.5
damp='47545402'
rust='84432c04'
ice=(.28,.86,.98)
alarm=(1,.088,.036)
def bulk(x,z,length,side=False,doors=()):
    wall(x,y,z,length,side,[(u,2.4,'door') for u in doors],3.71,damp)
def vault(x,z,w,d,cuts=()):
    slab(x,z,w,d,y,c=stone)
    slab(x,z,w,d,4.87,cuts,damp,ceiling=True)
def pendant(x,z,t=ice,p=1):
    pillar(metal,x,y+2.9,z,.04,.79)
    lamp(x,y+2.78,z,p,8,t)
    pillar(metal,x,y+2.97,z,.38,.16,.09)
def barred(x,z,w,opening=False):
    for i in range(int(w*4)):
        u=i*.25-w/2
        if not opening or abs(u)>.85:box(metal,x+u,y,z,.055,3.68,.055)
    box(rust,x,y+2.88,z,w,.16,.15)
    for s in (-1,1):
        box(metal,x+s*w*.5,y,z,.18,3.63,.18)
        if opening:blocks.append([x+s*(w+1.6)/4,z,(w-1.6)/2,.12,0])
    if not opening:blocks.append([x,z,w,.12,0])
def puddle(x,z,w,d):
    for i in range(13):
        def edge(j):
            a=2*pi*j/13
            r=.87+.13*sin(4*a+x)
            return x+cos(a)*r*w,y+.014,z+r*d*sin(a)
        face('2542460a',(x,y+.014,z),edge(i),edge(i+1))
vault(0,-4,84,64,cellar_cuts)
bulk(0,-36,84,False,[30])
bulk(0,28,84)
bulk(42,-4,64,True)
bulk(-42,-4,64,True,[24])
bulk(0,-24,84,False,[-35,-22,-9,4,19,33])
for x in (-28,-14,0,14,28):bulk(x,-30,12,True,[0])
for x in (-33,-17,0,17,33):
    pendant(x,-12,alarm if x in (-17,17) else ice)
    pendant(x,-21)
    box(stone,x,y,-17,.92,3.66,.92,1)
    for h in (0,3.3):box(black,x,y+h,-17,1.25,.34,1.25)
    puddle(x+2,-18,2,1.32)
for z in (-11,-12,-23):
    rod(rust,(-42,4.33,z),(42,4.33,z),.14)
    for i in range(-39,40,4):box(metal,i,4.1,z,.1,.59,.42)
# Each loop is reproducible and has at least one path to either stairwell.
rand_maze=random.Random(9217)
visited=set()
links=set()
def carve(cell):
    visited.add(cell)
    i,j=cell
    choices=[(i-1,j),(i+1,j),(i,j-1),(i,j+1)]
    rand_maze.shuffle(choices)
    for dest in choices:
        u,v=dest
        if 0<=u<14 and 0<=v<4 and dest not in visited:
            links.add(frozenset([cell,dest]))
            carve(dest)
carve((1,1))
bulk(0,-10,84,False,[-39,-21,-3,15,33])
bulk(0,14,84,False,[-37.5,-10.5,16.5,39])
for i in range(14):
    for j in range(4):
        x,z=-39+i*6,-7+j*6
        for side,other in [(True,(i+1,j)),(False,(i,j+1))]:
            if other[0]>=14 or other[1]>=4:continue
            if frozenset([(i,j),other]) not in links and rand_maze.random()>.16:
                a,b=(x+3,z) if side else (x,z+3)
                box(damp,a,y,b,.42 if side else 6,3.75,6 if side else .42,1)
                for h in (.2,2.73):
                    box(rust if j<2 else patina,a,y+h,b,.46 if side else 6,.09,6 if side else .46)
        if (i+j*2)%4==0:pendant(x,z,ice if i%3 else alarm,.8)
        if rand_maze.random()<.42:puddle(x,z,2.4,1.65)
        if i and j:box(stone,x-3,y,z-3,.72,3.68,.72,1)
        if i%2==0:
            rod(patina,(x-1,4.31,z-3),(x-1,4.31,z+3),.17)
            box(black,x-1,4.09,z-2,.45,.6,.16)
finish('24 • The labyrinth • Cold water lines')
# South ward, aisle between the open and sealed cells, chapel at the far end
for i in range(8):
    x=-37.5+i*9
    for z in (16.25,25.75):
        box(damp,x+4.5,y,z,.33,3.72,4.5,1)
        if z>20 and i%3!=1:fixture('cage',x,y,23.5,1.62)
        barred(x,18.5 if z<20 else 23.5,9,i%3!=1)
        box('75675805',x-2,y+.46,z,1.05,.17,2.26,0)
        box(metal,x-2,y,z,.8,.47,1.9)
        box(plaster,x-2,y+.63,z-.74,.87,.14,.4)
        for k in range(i+1):
            box(rust,x+4.31,y+1.32,z+k*.069,.056,.29,.021)
    if i%2==0:pendant(x,21,alarm)
    puddle(x+1,21,1.5,1.9)
pendant(36,21,alarm,1.46)
finish('25 • Detention ward')
# Escape from the prison through the former sea pumping station.
cave=(-138,30,4,8)
vault(-86,20,88,6)
vault(-139,26,18,18,[cave])
for z in (17,23):bulk(-86,z,88)
bulk(-148,26,18,True)
bulk(-139,35,18)
bulk(-139,17,18)
bulk(-130,29,12,True)
for x in range(-128,-43,6):
    for s in (-1,1):
        box(wood,x,y,20+s*2.52,.38,3.46,.41,1)
        rod(wood,(x,3.3,20+s*2.47),(x,4.46,20+s*1.52),.19,n=4)
    box(wood,x,4.36,20,.46,.32,6)
    if x%12==-128%12:pendant(x,18.5,ice,.87)
    puddle(x,20,3.2,1.92)
for z in (18,18.5):rod(rust,(-133,3.92,z),(-42,3.92,z),.23)
pendant(-141,32,alarm)
for i in range(31):
    a=pi*i/30
    pillar(stone,-147.65+cos(a)*.28,y,26+sin(a)*6,.55,3.7,.37,n=5)
# North conduit to the pool. Dry landing behind the pump shed.
sump=(58,-44,4,8)
vault(30,-38,6,4)
vault(44,-48,34,16,[sump])
bulk(44,-56,34)
bulk(47,-40,28)
bulk(27,-46,20,True)
bulk(33,-38,4,True)
bulk(61,-48,16,True)
for i in range(4):
    x=32+i*6
    pillar(patina,x,y,-52,1.73,3.56,n=12)
    blocks.append([x,-52,3.44,3.44,1])
    for h in (1.3,3.9):pillar(rust,x,h,-52,1.82,.22,n=12)
    rod(rust,(x,2.7,-52),(x,2.7,-49),.17)
    pendant(x,-43,ice)
    puddle(x,-45,3.1,2.1)
for cut in (cave,sump):stair(*cut,y,-1,5-y)
finish('26 • The sea galleries')
storey(0)
for x,z,w,run in (cave,sump):
    for s in (-1,1):
        box(stone,x+s*2,4.84,z-4,.39,1.19,8.35,0)
        box(lime,x+s*2,6,z-4,.49,.09,8.53)
        lamp(x+s*2,6.53,z-7.86,.85,7)
    box(stone,x,4.86,z,4,1.22,.43,0)
finish('27 • Sunken stairheads')
