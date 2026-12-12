# West lawn landing pad. Cast concrete with inset seams, raised perimeter
# lights, bleached landing marks and a pair of striped wind indicators.
storey(0)
px,pz=-48,15
pillar('565c5909',px,4.96,pz,10.43,.094,n=64)
def arc(r,i):return px+cos(i*pi/32)*r,5.066,pz+sin(i*pi/32)*r
for j in range(64):
    for a,b,c in [(7.68,7.99,'dfd7af09'),(9.98,10.21,'ce9c4509')]:
        face(c,arc(a,j),arc(a,j+1),arc(b,j+1),arc(b,j))
    if j%4==0:
        u,v,w=arc(9.5,j)
        pillar(metal,u,v,w,.19,.09)
        pillar('77ebe506',u,v+.09,w,.124,.084)
        if j%8==0:lights.append([u,5.31,w,3,.18,.89,.83])
    if j%8==0:rod('37393209',arc(.13,j),arc(10.39,j),.018,n=4)
for s in (-1,1):
    box('ece0be09',px+s*2.35,5.08,pz,1.26,.012,8.48)
    for j in range(3):box('efb33309',px-1.6+j*1.6,5.08,pz+s*6.19,1.14,.015,.28)
box('ece0be09',px,5.08,pz,3.54,.012,1.34)
for s in (-1,1):
    u,w=px+s*9,pz-9
    for j in range(10):pillar(white if j%2 else red,u,5+j*.4,w,.058,.4)
    for j in range(6):
        def cloth(t):return u+.34*t,8.8-.026*t*t,w+.09*t
        rod('ad402307' if j%2 else white,cloth(j),cloth(j+1),.29-.025*j,.265-.025*j)
    pillar(glow,u,9,w,.091,.13)
finish('53 • Western rescue apron')

