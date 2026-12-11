# Repeated limestone piers alternate with iron grilles and wire panels.
def boundary(axis,side,a,b,wire):
    def part(c,u,y,w,h,d,block=None):
        if axis:box(c,side,y,u,d,h,w,block)
        else:box(c,u,y,side,w,h,d,block)
    n=round((b-a)/6)
    pitch=(b-a)/n
    for j in range(n):
        u=a+pitch*(j+.5)
        if wire:
            part(metal,u,5,pitch,.093,.083,0)
            for k in range(1,8):part(metal,u,5+k*.31,pitch,.02,.027)
            for k in range(12):part(metal,u+(k-6)*pitch/12,5,.026,2.24,.026)
            part(rust,u-pitch/2,5,.12,2.47,.12)
        else:
            part(stone,u,4.87,pitch,1.35,.48,0)
            part(lime,u,6.22,pitch,.11,.63)
            for k in range(14):part(metal,u+(k-7)*pitch/14,6.33,.048,1.38,.05)
            for h in (6.6,7.36):part(metal,u,h,pitch,.07,.07)
            part(stone,u-pitch/2,4.86,.68,2.95,.68,1)
            part(lime,u-pitch/2,7.8,.82,.16,.82)

def gate(axis,side,at,w):
    for sign in (-1,1):
        x,z=(side,at+sign*w) if axis else (at+sign*w,side)
        box(stone,x,4.95,z,1.18,3.98,1.18,1)
        for h in (5,8.48,8.92):box(lime,x,h,z,1.4,.15,1.4)
        lamp(x,9.34,z,1.28,10)
        if axis:continue
        for j in range(9):box(metal,x,5,z-j*.4,.057,3.1-j*.059,.06)
        for h in (5.5,7.41):box(metal,x,h,z-1.6,.083,.073,3.3,0)
for s in (-1,1):
    for a,b in [(-95,-62),(-59,-4),(4,53),(53,95)]:
        boundary(False,s*75,a,b,a in (-95,53))
    gate(False,75*s,0,4)
    gap=1 if s==1 else 7
    for a,b in [(-75,-41),(-38,gap-3),(gap+3,52),(52,75)]:
        boundary(True,s*95,a,b,a in (-75,52))
    gate(True,95*s,gap,3)
finish('19 • Estate perimeter and gates')
