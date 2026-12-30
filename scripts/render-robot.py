import bpy, math, sys
from mathutils import Vector, Matrix
out, W, H, S = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
stage=sys.argv[6] if len(sys.argv)>6 else 'final'
wave=stage=='wave'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def mat(n,c,m=0,r=.4,coat=0,em=None,es=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=next(x for x in M.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=m; b.inputs['Roughness'].default_value=r
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if em: b.inputs['Emission Color'].default_value=(*em,1); b.inputs['Emission Strength'].default_value=es
    return M
white=mat('shell',(.66,.68,.71),.0,.30,.55); dark=mat('dark',(.018,.02,.025),.5,.38); steel=mat('steel',(.42,.44,.47),1,.24); glass=mat('visor',(.004,.005,.008),.2,.04,1); glow=mat('glow',(.3,.7,1),0,.3,0,(.25,.62,1),14)
def finish(o,m,sub=2,bev=0):
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4
    if sub:
        s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def loft(rings,m,seg=28,p=2.0,sub=1,par=None,cap=True):
    """rings: (center(x,y,z), rx, ry[, p]) super-ellipse sections, stacked"""
    v=[];f=[]
    for r in rings:
        (cx,cy,cz),rx,ry=r[:3]; q=r[3] if len(r)>3 else p
        for i in range(seg):
            a=2*math.pi*i/seg; c,s=math.cos(a),math.sin(a)
            v.append((cx+rx*math.copysign(abs(c)**(2/q),c), cy+ry*math.copysign(abs(s)**(2/q),s), cz))
    n=len(rings)
    for k in range(n-1):
        for i in range(seg):
            j=(i+1)%seg; f.append((k*seg+i,k*seg+j,(k+1)*seg+j,(k+1)*seg+i))
    if cap: f+= [tuple(range(seg-1,-1,-1)), tuple((n-1)*seg+i for i in range(seg))]
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('l',me); col.objects.link(o)
    if par: o.parent=par
    return finish(o,m,sub)
def limb(a,b,prof,m,par=None,front=1.0,p=2.3):
    """tapered shell from a to b; prof: [(t, rx, ry)]"""
    a,b=Vector(a),Vector(b); d=b-a; L=d.length
    o=loft([((0,0,t*L),rx,ry*front) for t,rx,ry in prof],m,p=p,par=par)
    z=d.normalized(); x=Vector((1,0,0)); y=z.cross(x).normalized(); x=y.cross(z).normalized()
    o.matrix_local=Matrix.Translation(a)@Matrix((x,y,z)).transposed().to_4x4(); return o
def shell(a,b,prof,par=None,p=2.8,seam=.66):
    t0,x0,y0=prof[0]; t1,x1,y1=prof[-1]
    pr=[(t0+.004,x0*.80,y0*.80),(t0,x0*.90,y0*.90),(t0+.004,x0*.97,y0*.97)]+prof[1:-1]+[(t1-.004,x1*.97,y1*.97),(t1,x1*.90,y1*.90),(t1-.004,x1*.8,y1*.8)]
    o=limb(a,b,pr,white,par,p=p)
    if seam:
        q=next(i for i in range(len(prof)-1) if prof[i][0]<=seam<=prof[i+1][0]); k=(seam-prof[q][0])/(prof[q+1][0]-prof[q][0]); rx=prof[q][1]*(1-k)+prof[q+1][1]*k; ry=prof[q][2]*(1-k)+prof[q+1][2]*k
        L=(Vector(b)-Vector(a)).length; h=.0013/L
        limb(a,b,[(seam-h,rx*1.012,ry*1.012),(seam+h,rx*1.012,ry*1.012)],dark,par,p=p)
    return o
def ball(c,r,m,sc_=(1,1,1),par=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=c); o=bpy.context.object; o.scale=sc_; o.parent=par; return finish(o,m,0)
def disc(c,r,w,axis,m,par=None,bev=.006):
    bpy.ops.mesh.primitive_cylinder_add(vertices=72,radius=r,depth=w,location=c); o=bpy.context.object
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(Vector(axis)); o.parent=par
    o.data.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=len(p.vertices)<10
    return o
def joint(c,r,w,axis,par=None):
    ax=Vector(axis).normalized(); disc(c,r,w,axis,dark,par)
    for s in(-1,1):
        e=Vector(c)+ax*s*(w/2); disc(e,r*.78,.008,axis,steel,par,.003); disc(e+ax*s*.004,r*.5,.008,axis,dark,par,.002)
def E(name,loc=(0,0,0),rot=(0,0,0),par=None):
    o=bpy.data.objects.new(name,None); col.objects.link(o); o.location=loc; o.rotation_euler=[math.radians(x) for x in rot]; o.parent=par; return o
# robot faces -Y; height ~1.72
root=E('root')
# pelvis + waist
loft([((0,0,.90),.075,.07),((0,0,.93),.135,.095),((0,0,.985),.15,.10),((0,0,1.02),.12,.085)],dark,p=2.8)
loft([((0,-.050,.915),.045,.062),((0,-.052,.925),.056,.068),((0,-.052,.955),.078,.070),((0,-.050,.982),.080,.066),((0,-.048,.990),.070,.058)],white,p=3.2)
disc((0,0,1.045),.082,.07,(0,0,1),steel); disc((0,0,1.045),.088,.03,(0,0,1),dark)
torso=E('torso',(0,0,1.07),(3,0,-7))
loft([((0,0,-.01),.092,.075),((0,0,.05),.105,.085),((0,0,.12),.12,.09),((0,0,.16),.12,.09)],dark,p=2.6,par=torso)
# chest shell
loft([((0,-.004,.098),.100,.080),((0,-.004,.094),.112,.090),((0,-.006,.104),.120,.096),((0,-.012,.19),.150,.112),((0,-.014,.28),.178,.120),((0,-.006,.345),.176,.108),((0,.002,.385),.135,.086),((0,.006,.400),.078,.060)],white,p=3.6,par=torso,sub=2)
# chest seam panel + light
loft([((0,-.112,.205),.006,.010),((0,-.118,.208),.019,.012),((0,-.128,.25),.021,.012),((0,-.130,.292),.019,.012),((0,-.124,.296),.006,.010)],dark,p=4,par=torso)
loft([((0,-.131,.222),.0030,.004),((0,-.1365,.25),.0032,.005),((0,-.139,.279),.0030,.004)],glow,p=3,par=torso)
def surf(x,z):
    P=[(.19,-.012,.150,.112),(.28,-.014,.178,.120),(.345,-.006,.176,.108)]
    i=0 if z<.28 else 1; A,B=P[i],P[i+1]; k=(z-A[0])/(B[0]-A[0]); cy,rx,ry=[A[j]*(1-k)+B[j]*k for j in(1,2,3)]; q=3.6
    return cy-ry*max(0,1-abs(x/rx)**q)**(1/q)
for sg in(-1,1):
    for path in ([(.021,.262),(.06,.258),(.10,.248),(.13,.236),(.15,.222)],[(.012,.297),(.012,.32),(.012,.342)]):
        cu=bpy.data.curves.new('sm','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0013; sp=cu.splines.new('POLY'); fine=[]
        for (x0,z0),(x1,z1) in zip(path,path[1:]): fine+=[(x0+(x1-x0)*t/6,z0+(z1-z0)*t/6) for t in range(6)]
        fine.append(path[-1]); sp.points.add(len(fine)-1)
        for i,(x,z) in enumerate(fine): sp.points[i].co=(sg*x,surf(x,z)+.0004,z,1)
        o=bpy.data.objects.new('sm',cu); o.data.materials.append(dark); col.objects.link(o); o.parent=torso
for s in(-1,1):
    for k in range(4): disc((s*(.105+k*.0),-.118+k*.004,.135+k*.013),.0028,.03,(1,-.25*s,0),dark,torso,.001)
# neck + head
disc((0,.004,.402),.056,.03,(0,0,1),dark,torso); disc((0,.004,.428),.040,.05,(0,0,1),dark,torso); [disc((0,.004,.422+.009*k),.0425,.004,(0,0,1),steel,torso,.0015) for k in range(3)]
head=E('head',(0,-.006,.448),((-1,0,-14) if wave else (3,0,14)),torso)
loft([((0,-.012,0),.040,.050),((0,-.012,.02),.062,.076),((0,-.004,.08),.079,.092),((0,.002,.135),.081,.096),((0,.004,.19),.070,.084),((0,.004,.222),.045,.055),((0,.004,.232),.018,.022)],white,p=2.35,par=head,sub=2)
loft([((0,-.030,.032),.036,.056),((0,-.026,.05),.056,.071),((0,-.019,.10),.0715,.083),((0,-.015,.145),.0735,.087),((0,-.015,.175),.064,.081),((0,-.012,.19),.045,.070)],glass,p=2.5,par=head,sub=2)
for s in(-1,1): disc((s*.079,.006,.10),.031,.018,(1,0,0),dark,head); disc((s*.088,.006,.10),.021,.006,(1,0,0),steel,head,.002)
# thin light line on the visor
import numpy as np
cu=bpy.data.curves.new('ln','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0017; sp=cu.splines.new('NURBS'); pts=[]
for i in range(13):
    a=math.radians(-33+5.5*i); q=2.5; c,s_=math.sin(a),-math.cos(a); pts.append((.0738*math.copysign(abs(c)**(2/q),c), -.016+.0875*math.copysign(abs(s_)**(2/q),s_), .122))
sp.points.add(len(pts)-1)
for i,p in enumerate(pts): sp.points[i].co=(*p,1)
sp.use_endpoint_u=True; lo=bpy.data.objects.new('ln',cu); lo.data.materials.append(glow); col.objects.link(lo); lo.parent=head
# arms
def arm(s,sh,el,wr,palm,curl):
    sh,el,wr=Vector(sh),Vector(el),Vector(wr)
    disc(sh-Vector((s*.035,0,0)),.050,.06,(1,0,0),dark,torso); ball(sh,.062,white,(.98,1.0,1.06),torso)
    disc(sh+Vector((s*.058,0,0)),.036,.014,(1,0,0),dark,torso); disc(sh+Vector((s*.066,0,0)),.024,.006,(1,0,0),steel,torso,.002)
    d=(el-sh); limb(sh+d*.12,el-d*.10,[(0,.034,.036),(1,.030,.032)],dark,torso)
    shell(sh+d*.24,el-d*.19,[(0,.044,.047),(.25,.049,.053),(.6,.047,.051),(1,.040,.043)],torso)
    f=wr-el; joint(el,.041,.078,(1,0,0),torso)
    limb(el+f*.1,wr,[(0,.030,.032),(1,.022,.024)],dark,torso)
    shell(el+f*.21,wr-f*.09,[(0,.040,.043),(.25,.044,.047),(.6,.038,.041),(1,.029,.031)],torso,seam=.78)
    disc(wr,.027,.024,f,steel,torso,.003)
    h=f.normalized(); pn=Vector(palm).normalized(); pn=(pn-h*pn.dot(h)).normalized(); w=h.cross(pn)
    limb(wr+h*.01,wr+h*.095,[(0,.020,.024),(.2,.026,.034),(.8,.020,.040),(1,.016,.036)],dark,torso) if False else None
    M=Matrix((w,pn,h)).transposed().to_4x4(); M.translation=wr+h*.012
    o=loft([((0,0,0),.022,.016),((0,0,.018),.034,.020),((0,0,.07),.040,.019),((0,0,.088),.036,.013)],dark,p=3,par=torso); o.matrix_local=M
    o=loft([((0,-.013,.016),.024,.010),((0,-.015,.03),.031,.012),((0,-.015,.066),.033,.011),((0,-.012,.078),.026,.008)],white,p=3.2,par=torso); o.matrix_local=M
    def finger(base,dir0,L,r,cr):
        p=Vector(base); di=Vector(dir0).normalized()
        for k,l in enumerate(L):
            q=p+di*l; a=M@p; b=M@q
            limb(a,b,[(0,r*.8,r*.8),(.12,r,r),(.85,r*.9,r*.9),(1,r*.55,r*.55)],steel if k==0 else dark,torso,p=2.2); ball(a,r*1.02,dark,par=torso)
            p=q; ax=Vector((1,0,0)); di=Matrix.Rotation(-math.radians(cr[k]),3,ax)@di
    for i,x in enumerate((-.028,-.0095,.0095,.028)):
        c=curl[i]; finger((x,0,.086),(x*.6,math.sin(math.radians(c*.5)),math.cos(math.radians(c*.5))),(.034-abs(i-1.5)*.002,.026,.021),.0085,(c,c,c))
    finger((-.036*1,0.002,.03),(-.75,.35,.6),(.032,.027,.02),.0095,(12,12,0))
arm(-1,(-.222,0,.325),(-.268,.030,.062),(-.262,-.085,-.165),(1,0,0),(24,28,32,36))
if wave: arm(1,(.222,0,.325),(.345,-.05,.105),(.375,-.13,.345),(0,-1,-.25),(4,7,10,14))
else: arm(1,(.222,0,.325),(.272,-.01,.068),(.205,-.225,.105),(-.2,.45,1),(14,18,22,26))
# legs
def leg(s,hip,kn,an,yaw):
    hip,kn,an=Vector(hip),Vector(kn),Vector(an)
    joint(hip+Vector((s*.012,0,.0)),.062,.10,(1,0,0)); disc(hip+Vector((-s*.03,0,.03)),.045,.08,(0,1,0),dark)
    d=kn-hip; limb(hip+d*.05,kn-d*.05,[(0,.045,.05),(1,.038,.042)],dark)
    shell(hip+d*.15,kn-d*.13,[(0,.062,.069),(.2,.071,.080),(.5,.067,.076),(.8,.055,.062),(1,.050,.055)],seam=.74)
    joint(kn,.052,.098,(1,0,0))
    f=an-kn; limb(kn+f*.05,an,[(0,.036,.040),(1,.024,.026)],dark)
    shell(kn+f*.15,an-f*.13,[(0,.046,.053),(.25,.053,.063),(.6,.044,.051),(1,.031,.035)],seam=.8)
    joint(an,.034,.066,(1,0,0))
    ft=E('ft',an,(0,0,yaw))
    loft([((0,-.045,-.082),.046,.125),((0,-.045,-.070),.050,.130),((0,-.045,-.058),.049,.128)],dark,p=3,par=ft)
    loft([((0,-.045,-.058),.046,.122),((0,-.040,-.040),.043,.112),((0,-.016,-.014),.035,.066),((0,-.004,.004),.026,.036)],white,p=2.8,par=ft)
leg(-1,(-.092,0,.915),(-.108,-.018,.505),(-.118,.035,.083),-10)
leg(1,(.092,0,.915),(.118,-.05,.508),(.138,-.02,.083),14)
# studio
world=bpy.data.worlds.new('w'); sc.world=world; world.use_nodes=True; bg=next(x for x in world.node_tree.nodes if x.type=='BACKGROUND'); bg.inputs[0].default_value=(.010,.013,.022,1); bg.inputs[1].default_value=1
fl=mat('floor',(.012,.014,.020),.0,.22); 
v=[(-9,-7,0),(9,-7,0),(9,5,0),(-9,5,0)]; me=bpy.data.meshes.new('f'); me.from_pydata(v,[],[(0,1,2,3)]); fo=bpy.data.objects.new('f',me); col.objects.link(fo); me.materials.append(fl)
wl=mat('wall',(.030,.036,.052),0,.9); me=bpy.data.meshes.new('wl'); me.from_pydata([(-12,5,-1),(12,5,-1),(12,5,9),(-12,5,9)],[],[(0,1,2,3)]); wo=bpy.data.objects.new('wl',me); col.objects.link(wo); me.materials.append(wl)
def area(loc,tgt,sx,sy,e,c):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c; o=bpy.data.objects.new('a',l); col.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-2.5,-1.7,2.5),(0,0,1.2),.9,2.0,120,(1,.97,.94))
area((2.3,1.5,1.9),(0,0,1.2),.4,2.6,190,(.60,.76,1))
area((-1.9,1.9,1.8),(0,0,1.2),.35,2.4,120,(.72,.83,1))
area((1.6,-3.4,1.2),(0,0,1.1),1.6,1.6,16,(.7,.82,1))
area((0,-.1,3.8),(0,0,1),1.8,1.0,50,(.92,.96,1))
area((.3,3.0,1.5),(.3,5,1.5),1.6,1.0,26,(.28,.44,1))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
view=sys.argv[5] if len(sys.argv)>5 else 'hero'
if view=='full': loc,t,cam.lens=(-1.55,-6.0,1.34),(-.38,0,1.25),108
elif view=='head': loc,t,cam.lens=(-.62,-1.5,1.66),(.0,0,1.60),80
else: loc,t,cam.lens=(-1.75,-3.6,1.42),(-.47,.02,1.33),86

if stage=='lines':
    ln=mat('lines',(0,0,0),0,1,0,(.62,.78,1),1.5)
    for o in list(col.objects):
        if o.type=='MESH' and o not in(fo,wo):
            for m in list(o.modifiers): o.modifiers.remove(m)
            o.data.materials.clear(); o.data.materials.append(ln); w=o.modifiers.new('w','WIREFRAME'); w.thickness=.0013; w.use_replace=True; w.use_even_offset=False
    for o in col.objects:
        if o.type=='LIGHT': o.data.energy*=.22
if stage=='parts':
    bpy.context.view_layer.update()
    for o in col.objects:
        if o.type=='MESH' and o.data.materials and o.data.materials[0]==white:
            M=o.matrix_world.copy(); c=sum((M@Vector(v) for v in o.bound_box),Vector())/8
            k=Vector((c.x*.42, -.16, (c.z-1.05)*.14))
            if abs(c.x)<.05: k=Vector((0,-.30,(c.z-1.05)*.16+(.10 if c.z>1.5 else 0)))
            M.translation+=k; o.matrix_world=M
co.location=loc; co.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cam.dof.use_dof=False
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.adaptive_threshold=.03; sc.cycles.max_bounces=6
r.resolution_x=W; r.resolution_y=H; r.image_settings.file_format='PNG'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35
r.filepath=out; bpy.ops.render.render(write_still=True)
