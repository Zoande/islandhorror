# Repeated limestone piers alternate with iron grilles and wire panels.
def boundary(axis,side,a,b,wire):
    def part(c,u,y,w,h,d,block=None):
        if axis:box(c,side,y,u,d,h,w,block)
        else:box(c,u,y,side,w,h,d,block)
    n=max(1,round((b-a)/6))
    pitch=(b-a)/n
    for j in range(n):
        u=a+pitch*(j+.5)
        if wire:
            for i in (-1,0,1):
                q=u+i*pitch/3
                fixture('wire',side if axis else q,5,q if axis else side,pitch/3,axis)
            part(metal,u-pitch/2,5,.16,7.52,.16,1)
            part(gold,u-pitch/2,5,.29,.42,.29)
            for h in (7.29,9.76,12.32):part(gold,u,h,pitch,.104,.123)
        else:
            part(stone,u,4.87,pitch,3.94,.61,1)
            part(lime,u,8.81,pitch,.18,.79)
            for k in range(14):part(metal,u+(k-7)*pitch/14,8.99,.062,3.48,.05)
            for h in (9.44,11.97):part(metal,u,h,pitch,.07,.07)
            part(stone,u-pitch/2,4.86,.82,7.74,.82,1)
            part(lime,u-pitch/2,12.6,.96,.24,.96)

def gate(axis,side,at,w):
    for sign in (-1,1):
        x,z=(side,at+sign*w) if axis else (at+sign*w,side)
        box(stone,x,4.95,z,1.18,7.86,1.18,1)
        for h in (5,8.48,12.82):box(lime,x,h,z,1.4,.15,1.4)
        lamp(x,13.3,z,1.28,14)
        if axis:continue
        for j in range(9):box(metal,x,5,z-j*.4,.057,3.1-j*.059,.06)
        for h in (5.5,7.41):box(metal,x,h,z-1.6,.083,.073,3.3,0)
for s in (-1,1):
    for a,b in [(-95,-62),(-59,-4),(4,53),(53,95)]:
        boundary(False,s*75,a,b,a in (-95,53))
    gate(False,75*s,0,4)
    gap=1 if s==1 else 7
    for a,b in [(-75,-41),(-38,gap-3),(gap+3,52),(52,75)]:
        if s==1 and a==-38:
            boundary(True,111,-38,-5,False)
            for z in (-38,-5):boundary(False,z,95,111,False)
            boundary(True,95,-5,-2,False)
        else:boundary(True,s*95,a,b,a in (-75,52))
    gate(True,95*s,gap,3)
finish('19 • Estate perimeter and gates')
