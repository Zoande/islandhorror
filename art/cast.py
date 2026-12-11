"""Saltwake cast. Separate rigid skin groups share a thirteen-joint hierarchy.
The editable scene shows each group at its rest offset. Exports are joint-local.
"""
import bpy, gzip, json, struct, random
from math import sin,cos,pi
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(310)
cast=[
 ('Elias','353f46','48576b','c89570','29201e'),
 ('Mara','d99825','323938','b37a55','39261c'),
 ('Daniel','244560','5d5c51','bd8560','645349'),
 ('Nora','d4c6a5','333338','d3a280','211b19'),
 ('Isaac','66633c','484542','805238','1a1717'),
 ('June','7d3035','4a585b','966044','322121')]
black='181819';brass='cc974e';boot='382822';bone='e1d3ac';red='922325'
materials={}
packed=bytearray()
counts=[]
def tint(c,m):return bytes(min(255,int(n*m)) for n in bytes.fromhex(c)).hex()
def face(c,*ps):
    f.append(tuple(range(len(v),len(v)+len(ps))))
    v.extend((x,-z,y) for x,y,z in ps)
    cols.append(c)
def form(c,sections,n=12,x=0,z=0):
    rings=[]
    for h,w,d,*off in sections:
        rings.append([(x+w*cos(i*2*pi/n),h,z+d*sin(i*2*pi/n)+(off[0] if off else 0)) for i in range(n)])
    for a,b in zip(rings,rings[1:]):
        for i in range(n):face(c,a[i-1],a[i],b[i],b[i-1])
    face(c,*rings[0]);face(c,*rings[-1])
def ball(c,x,y,z,w,h,d,n=9):
    form(c,[(y+h*sin(i*.495),w*cos(i*.495),d*cos(i*.495)) for i in range(-3,4)],n,x,z)
def bar(c,a,b,r,t=None,n=7):
    a,b=Vector(a),Vector(b)
    axis=(a-b).normalized()
    u=axis.orthogonal().normalized();w=axis.cross(u)
    ring=[u*cos(2*pi*i/n)+w*sin(2*pi*i/n) for i in range(n)]
    for i,p in enumerate(ring):
        q=ring[i-1]
        face(c,a+p*r,a+q*r,b+q*(t or r),b+p*(t or r))
    face(c,*[a+p*r for p in ring]);face(c,*[b+p*(t or r) for p in ring])
def finish(j,x,y,z):
    mesh=bpy.data.meshes.new(f'{name} {j}')
    mesh.from_pydata(v,[],f)
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=(x+index*1.35,-z,y)
    palette=list(dict.fromkeys(cols))
    for c in palette:
        if c not in materials:
            mat=bpy.data.materials.new(c)
            mat.diffuse_color=[(n/255)**2.2 for n in bytes.fromhex(c)]+[1]
            materials[c]=mat
        mesh.materials.append(materials[c])
    mesh.polygons.foreach_set('material_index',[palette.index(c) for c in cols])
    mesh.update();mesh.calc_loop_triangles()
    counts.append(len(mesh.loop_triangles)*3)
    for tri in mesh.loop_triangles:
        normal=tri.normal
        c=bytes.fromhex(palette[tri.material_index])
        for k in tri.vertices:
            p=mesh.vertices[k].co
            packed.extend(struct.pack('<3f3bB3sB',p.x,p.z,-p.y,*[int(127*q) for q in (normal.x,normal.z,-normal.y)],index*14+j,c,7))
    v.clear();f.clear();cols.clear()
v=[];f=[];cols=[]
for index,(name,coat,denim,skin,hair) in enumerate(cast):
    cuff=tint(coat,.69);hand=boot if index==4 else skin
    form(denim,[(-.125,.134,.101),(-.066,.183,.131),(.07,.16,.103)])
    form(boot,[(.029,.174,.125),(.084,.169,.119)])
    finish(1,0,.91,0)
    for s in (-1,1):
        form(denim,[(-.43,.07,.07),(-.369,.074,.072),(-.353,.082,.08),(-.28,.078,.084),(-.138,.093,.099),(-.056,.095,.105),(.037,.081,.086)])
        bar(tint(denim,1.3),(s*.089,-.05,0),(s*.074,-.39,0),.005)
        if index in (1,4,5):
            ball(tint(denim,.86),s*.081,-.215,0,.023,.078,.069)
            ball(denim,s*.093,-.17,0,.016,.028,.074)
        finish(2+(s>0),s*.093,.91,0)
    for s in (-1,1):
        form(denim,[(-.38,.059,.067),(-.34,.073,.072),(-.31,.062,.066),(-.19,.079,.081,.018),(-.06,.067,.067),(.012,.074,.072),(.055,.058,.06)])
        form(boot,[(-.487,.073,.143,-.06),(-.439,.075,.144,-.062),(-.425,.074,.129,-.056),(-.396,.065,.09,-.013),(-.32,.066,.069)])
        form(black,[(-.49,.074,.145,-.061),(-.463,.076,.146,-.061)])
        for k in range(4):bar('927349',(-.045,-.411+k*.016,-.095+.009*k),(.045,-.411+k*.016,-.095+.009*k),.004)
        finish(4+(s>0),s*.093,.49,0)
    # Ribcage, storm flap, pockets, double collar, straps
    wide=[1,.94,1.06,.9,1.07,.95][index]
    form(coat,[(h,w*wide,d) for h,w,d in [(-.124 if index==1 else -.012,.204,.149),(.042,.194,.145),(.087,.199,.15),(.137,.175,.132),(.32,.204,.153),(.454,.227,.148),(.51,.21,.122),(.55,.126,.098)]],18)
    form(cuff,[(.476,.158,.147),(.552,.133,.125),(.597,.151,.117)])
    form(skin,[(.527,.079,.075),(.672,.068,.072)])
    for s in (-1,1):
        if index!=3:
            ball(cuff,.112*s,.341,-.127,.074,.082,.024)
            ball(coat,.112*s,.389,-.141,.078,.033,.02)
            ball(brass,.11*s,.38,-.16,.009,.009,.006,6)
        bar(cuff,(s*.016,.026,-.146),(s*.012,.47,-.15),.011)
        bar(tint(coat,1.24),(s*.118,.558,-.074),(s*.048,.418,-.16),.037,.018)
        bar(cuff,(s*.163,.071,-.086),(s*.108,.199,-.118),.014)
    for i in range(6):ball(brass,0,.074+i*.071,-.155,.008,.008,.006,6)
    if index==1:
        ball(cuff,0,.435,.136,.214,.158,.108)
        ball(coat,0,.478,.172,.181,.126,.094)
        form(bone,[(.258,.199,.155),(.282,.201,.156)])
    if index==3:
        form(red,[(.503,.136,.144),(.551,.173,.153),(.61,.122,.128)])
        bar(red,(.05,.544,-.118),(.11,.205,-.168),.054,.038,6)
    if index in (2,4):bar(boot,(-.18,.014,-.129),(.158,.532,-.127),.035,n=4)
    if index in (0,2,5):
        bag=[boot,'595444','8e6546'][index%3]
        ball(bag,0,.269,.17,.184,.236,.109)
        ball(tint(bag,1.21),0,.276,.24,.155,.137,.062)
        ball(bag,0,.363,.262,.156,.07,.051)
        for s in (-1,1):
            bar(boot,(s*.109,.201,.298),(s*.109,.39,.293),.018,n=4)
            bar(brass,(s*.109,.238,.297),(s*.109,.265,.297),.021,n=4)
            bar(boot,(s*.193,.18,-.066),(s*.139,.537,-.099),.027)
    finish(6,0,.91,0)
    # Hand-shaped jaw and brow, ears, lips, eye sockets, hair silhouettes
    form(skin,[(-.039,.044,.058,-.043),(-.009,.076,.092,-.021),(.045,.097,.109,-.012),(.107,.102,.107,-.003),(.16,.097,.096),(.214,.067,.074),(.228,.027,.039)],16)
    for s in (-1,1):
        ball(skin,s*.101,.065,.003,.021,.036,.023)
        ball(tint(skin,.7),s*.038,.087,-.104,.03,.016,.009)
        ball('998278',s*.038,.085,-.112,.018,.006,.004)
        ball(black,s*.036,.085,-.116,.006,.007,.004)
        bar(hair,(s*.013,.104,-.112),(s*.063,.109,-.088),.006,.004)
    bar(skin,(0,.097,-.101),(0,.045,-.132),.009,.019)
    bar(tint(skin,.56),(-.028,.012,-.11),(.028,.012,-.11),.005)
    ball(hair,0,.163,.012,.116,.094,.127,14)
    ball(hair,0,.091,.058,.111,.115,.084,12)
    if index==2:ball(hair,0,-.013,-.064,.079,.059,.061)
    if index==1:ball(hair,0,.167,.143,.078,.082,.079)
    if index==4:form('383631',[(.132,.12,.128),(.154,.122,.132),(.226,.101,.112),(.28,.025,.032)])
    for i in range(22 if index!=4 else 0):
        a=i*2.399
        h=[.102,.08,.063,.149,.036,.107][index]
        ball(tint(hair,rng.uniform(.72,1.36)),.092*cos(a),.156+.043*sin(i*3)+(h*.44 if sin(a)<-.54 else -.013),.097*sin(a)+.025,.034,h,.038,6)
    finish(7,0,1.542,0)
    for s in (-1,1):
        form(coat,[(-.344,.068,.072),(-.292,.078,.079),(-.27,.071,.071),(-.11,.088,.089),(-.028,.09,.092),(.038,.081,.076),(.071,.058,.055),(.082,.036,.033)])
        if index==1:form(bone,[(-.174,.088,.09),(-.148,.09,.092)])
        ball(cuff,s*.079,-.106,0,.012,.06,.044)
        finish(8+(s>0),s*.222,1.337,0)
    for s in (-1,1):
        form(skin if index==0 else coat,[(-.29,.047,.046),(-.23,.052,.054),(-.18,.064,.061),(-.155,.059,.058),(-.07,.073,.072),(.02,.068,.067),(.052,.049,.048)])
        form(cuff,[(-.285,.053,.051),(-.242,.058,.059)] if index!=0 else [(-.08,.084,.085),(-.013,.079,.078)])
        if s<0:
            form(boot,[(-.258,.059,.058),(-.216,.061,.061)])
            bar(brass,(0,-.237,-.043),(0,-.237,-.067),.034)
            bar(black,(0,-.237,-.066),(0,-.237,-.069),.029)
        finish(10+(s>0),s*.222,1.017,0)
    for s in (-1,1):
        ball(hand,0,-.042,0,.044,.073,.051)
        for j in range(4):
            a=(j-1.5)*.021
            bar(hand,(0,-.076,a),(-.019*s,-.144+abs(a)*.58,a),.014,.01)
        bar(hand,(-s*.024,-.017,-.022),(-s*.043,-.081,-.045),.022,.014)
        finish(12+(s>0),s*.222,.742,0)
with gzip.GzipFile(filename=str(root/'public/cast.bin'),mode='wb',mtime=0) as out:out.write(packed)
(root/'public/cast.json').write_text(json.dumps(counts))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/cast.blend'))
