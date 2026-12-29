import bpy,sys,math,random
from mathutils import Vector
shot,W,H,S,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(n,c,r=.5,m=0,em=None,es=0,coat=0,bump=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    b.inputs['Coat Weight'].default_value=coat
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=es
    if bump:
        t=M.node_tree;n1=t.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=bump;n1.inputs['Detail'].default_value=4
        bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;bu.inputs['Distance'].default_value=.002
        t.links.new(n1.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],b.inputs['Normal'])
    return M
shell=mat('shell',(.021,.024,.028),.34,.0,coat=.25,bump=900)
deck=mat('deck',(.075,.08,.086),.42,.75)
rub=mat('rub',(.012,.012,.013),.8)
gold=mat('gold',(.72,.46,.17),.24,1)
black=mat('blk',(.004,.004,.005),.12,coat=1)
lens=mat('lens',(.01,.012,.02),.04,coat=1)
light=mat('light',(1,1,1),.4,em=(1,.93,.82),es=3.2)
steel=mat('steel',(.5,.5,.5),.28,1)
red=mat('red',(.55,.02,.015),.35)
tote=mat('tote',(.36,.375,.38),.5,bump=500)
toted=mat('toted',(.62,.40,.15),.5,bump=500)
card=mat('card',(.44,.30,.18),.85,bump=300)
def fin(o,m,bev=.0,seg=5):
    o.data.materials.clear();o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE'
    for p in o.data.polygons:p.use_smooth=True
    if bev:
        w=o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
import bmesh
_C={}
def box(x,y,z,sx,sy,sz,m,bev=.0,seg=4,rot=0):
    k=(round(sx,4),round(sy,4),round(sz,4),m.name,bev,seg)
    if k not in _C:
        bm_=bmesh.new();bmesh.ops.create_cube(bm_,size=1);bmesh.ops.scale(bm_,vec=(sx,sy,sz),verts=bm_.verts)
        if bev:bmesh.ops.bevel(bm_,geom=bm_.edges[:],offset=min(bev,min(sx,sy,sz)*.45),segments=min(seg,3),affect='EDGES',profile=.5)
        me=bpy.data.meshes.new('b');bm_.to_mesh(me);bm_.free();me.materials.append(m);_C[k]=me
    o=bpy.data.objects.new('b',_C[k]);o.location=(x,y,z);o.rotation_euler=(0,0,rot);sc.collection.objects.link(o);return o
def cyl(x,y,z,r,d,m,ax='Z',bev=.003,v=96):
    R={'Z':(0,0,0),'Y':(math.pi/2,0,0),'X':(0,math.pi/2,0)}[ax]
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=v,location=(x,y,z),rotation=R);return fin(bpy.context.object,m,bev,3)
def prism(w,l,r,z0,z1,m,bev,inset=0,n=20):
    # rounded-rectangle extrusion, optional top inset
    def ring(W_,L_,r_,z):
        P=[]
        for cx,cy,a0 in((L_/2-r_,W_/2-r_,0),(-L_/2+r_,W_/2-r_,90),(-L_/2+r_,-W_/2+r_,180),(L_/2-r_,-W_/2+r_,270)):
            for i in range(n+1):
                a=math.radians(a0+90*i/n);P.append((cx+r_*math.cos(a),cy+r_*math.sin(a),z))
        return P
    A=ring(w,l,r,z0);B=ring(w-2*inset,l-2*inset,max(r-inset,.01),z1);N=len(A)
    F=[tuple(range(N))[::-1],tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]
    me=bpy.data.meshes.new('p');me.from_pydata(A+B,[],F);me.update();o=bpy.data.objects.new('p',me);sc.collection.objects.link(o)
    fin(o,m);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=5;b.limit_method='ANGLE';b.angle_limit=math.radians(40);o.modifiers.new('w','WEIGHTED_NORMAL');return o
def cut(o,c):
    c.hide_render=True;c.display_type='WIRE'
    m=o.modifiers.new('c','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT'
    # cut before bevel
    while o.modifiers.find(m.name)>0:
        bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_move_up(modifier=m.name)
def cutbox(o,*a): cut(o,box(*a,rub))
def robot(load=True):
    before=set(bpy.data.objects)
    # +x is front
    prism(.60,.90,.15,.045,.150,shell,.008)               # chassis
    prism(.575,.875,.142,.150,.186,black,.002)            # sensing gap, 360 deg
    up=prism(.62,.92,.16,.186,.268,shell,.012,inset=.012)      # upper shell
    prism(.6215,.9215,.1607,.189,.1945,gold,.0008)           # gold line
    prism(.53,.83,.118,.262,.2735,deck,.003)              # deck plate
    for y in(-.17,-.057,.057,.17): box(-.02,y,.2755,.62,.022,.006,rub,.002)
    for sx in(-1,1):
        for sy in(-1,1): cyl(sx*.355,sy*.205,.2745,.011,.004,steel)
    # wheels showing through side pods
    for s in(-1,1):
        cyl(0,s*.293,.088,.088,.040,rub,'Y',.008)
        cyl(0,s*.3125,.088,.058,.006,steel,'Y',.002);cyl(0,s*.316,.088,.050,.004,shell,'Y',.002);cyl(0,s*.319,.088,.014,.006,gold,'Y',.002)
        for q in(-.33,.33): cyl(q,s*.19,.032,.032,.028,rub,'Y',.006)
    # front face: light bar + depth cameras
    for sx in(1,-1):
        box(sx*.4495,0,.108,.006,.250,.0085,light if sx>0 else gold,.002)
        box(sx*.4465,0,.108,.010,.272,.026,black,.004)
    for y in(-.045,.045): cyl(.437,y,.168,.0095,.006,lens,'X',.002)
    cyl(.437,0,.168,.004,.006,light,'X',.001)
    # lidar pucks at opposite corners in the gap
    for sx,sy in((1,1),(-1,-1)): cyl(sx*.352,sy*.205,.168,.050,.030,lens,'Z',.004)
    # emergency stops and seams
    for s in(-1,1):
        cyl(-.24,s*.3055,.232,.021,.008,gold,'Y',.002);cyl(-.24,s*.313,.232,.0145,.014,red,'Y',.004)
        box(.16,s*.3065,.228,.0016,.004,.066,black);box(-.16,s*.3065,.228,.0016,.004,.066,black)
    fnt=bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf')
    for s in(-1,1):
        cu=bpy.data.curves.new('t','FONT');cu.body='VELTARO';cu.font=fnt;cu.size=.036;cu.space_character=1.35;cu.extrude=.0006;cu.align_x='CENTER';cu.materials.append(gold)
        o=bpy.data.objects.new('t',cu);o.location=(.0,s*.3058,.2125);o.rotation_euler=(math.radians(90-8.5),0,0 if s<0 else math.pi);sc.collection.objects.link(o)
    if load:
        for (x,mm,h) in((-.19,tote,.17),(.17,toted if shot!='hero' else tote,.17)):
            t=prism(.40,.30,.022,.279,.279+h,mm,.004,inset=-.012)
            c=prism(.375,.275,.016,.279+.012,.279+h+.05,mm,.0,inset=-.011);cut(t,c);
            for vx in(-1,1):
                t.location.x=x
            c.location.x=x
            r=prism(.432,.332,.03,.279+h-.012,.279+h-.002,mm,.002);r.location.x=x
            c2=prism(.395,.295,.02,.279+h-.05,.279+h+.05,mm,0);c2.location.x=x;cut(r,c2)
            random.seed(int(x*100))
            for i in range(9):
                box(x+random.uniform(-.1,.1),random.uniform(-.14,.14),.33+random.uniform(0,.075),random.uniform(.05,.1),random.uniform(.05,.11),.05,random.choice([card,card,toted,black]),.002,rot=random.uniform(-.3,.3))
    return [o for o in bpy.data.objects if o not in before]
def area(loc,tgt,sx,sy,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c
    o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);o.visible_camera=False;return o
def cam(loc,tgt,lens_,f=None,fd=None,shx=0,shy=0):
    c=bpy.data.cameras.new('c');c.lens=lens_;c.shift_x=shx;c.shift_y=shy;o=bpy.data.objects.new('c',c);o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=fd or (Vector(tgt)-Vector(loc)).length
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
if shot in('hero','heroM'):
    robot(True)
    fl=mat('floor',(.70,.675,.64),.42)
    # sweep
    prof=[(-6+0*i,0) for i in range(1)]
    V=[];F=[]
    pts=[(6,0)]+[(-3.2-1.6*math.sin(a),1.6-1.6*math.cos(a)) for a in [math.pi/2*i/24 for i in range(25)]]+[(-4.8,7)]
    # sweep runs along camera axis; rotate later
    for s,z in pts: V+= [(s,-14,z),(s,14,z)]
    for i in range(len(pts)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('s');me.from_pydata(V,[],F);o=bpy.data.objects.new('s',me);sc.collection.objects.link(o);fin(o,fl)
    bg.inputs[0].default_value=(.9,.87,.83,1);bg.inputs[1].default_value=.32
    a=math.radians(-38)
    o.rotation_euler=(0,0,a)
    area((.6,-1.6,2.6),(0,0,.15),2.6,1.2,62,(1,.97,.93));area((-1.8,1.2,1.7),(0,0,.2),.5,2.4,60,(1,.93,.84));area((2.8,.4,.9),(.2,0,.15),.35,1.6,20);area((-1,-3,.8),(0,0,.1),.2,2,10)
    d=Vector((math.cos(a),math.sin(a),0))
    if shot=='hero': cam(d*3.5+Vector((0,0,.92)),(0,0,.19),70,shx=-.17,shy=.03)
    else: cam(d*3.5+Vector((0,0,.95)),(0,0,.2),72,shy=.05)
elif shot=='detail':
    robot(False)
    bpy.ops.mesh.primitive_plane_add(size=20);fin(bpy.context.object,mat('f',(.008,.009,.011),.22,coat=.3))
    bg.inputs[0].default_value=(.02,.025,.03,1);bg.inputs[1].default_value=.3
    area((-.6,.2,1.1),(.2,0,.25),.25,1.6,26,(1,.95,.88));area((1.2,-1.5,.65),(.4,-.1,.2),.18,1.3,11,(1,.86,.66));area((1.9,1.2,.7),(.4,.1,.15),.2,1,6,(.75,.85,1))
    cam((1.12,-.62,.43),(.33,-.06,.175),62,f=5.6)
elif shot=='aisle':
    robot(True)
    conc=mat('conc',(.33,.325,.315),.32,coat=.12)
    t=conc.node_tree;b=t.nodes['Principled BSDF'];n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.4;n.inputs['Detail'].default_value=9
    r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=.2;r.inputs[4].default_value=.5;t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Roughness'])
    tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Object'],n.inputs['Vector'])
    bpy.ops.mesh.primitive_plane_add(size=60);fin(bpy.context.object,conc)
    up=mat('up',(.035,.045,.055),.45,.3);bm=mat('bm',(.55,.34,.10),.45,.2);wood=mat('wood',(.38,.27,.16),.8);wall=mat('wall',(.62,.61,.59),.8);wht=mat('wht',(.68,.67,.65),.6);film=mat('film',(.5,.52,.53),.3)
    line=mat('ln',(.75,.72,.66),.6)
    for s in(-1,1): box(-6,s*1.05,.0015,26,.05,.003,line)
    random.seed(7)
    for s in(-1,1):
        y0=s*2.0
        for i in range(8):
            x=2.6-i*2.75
            for yy in(y0,y0+s*1.05): box(x,yy,2.9,.09,.07,5.8,up,.004)
        for i in range(7):
            x=2.6-1.375-i*2.75
            for z in(.0,1.55,3.05,4.5):
                if z:
                    for yy in(y0,y0+s*1.05): box(x,yy,z-.06,2.66,.05,.12,bm,.004)
                for k in(-.66,.66):
                    if random.random()<.1: continue
                    px=x+k;py=y0+s*.55
                    for q in(-.38,0,.38): box(px,py+q,z+.05,1.15,.1,.1,wood,.004)
                    box(px,py,z+.115,1.15,.98,.03,wood,.004)
                    kind=random.random();hh=random.choice([.36,.24,.3]);lv=random.choice([2,3,3]);m_=card if kind<.6 else (wht if kind<.8 else tote)
                    nx,ny=(3,2)
                    for a_ in range(nx):
                        for b_ in range(ny):
                            for c_ in range(lv):
                                box(px-.38+a_*.38+random.uniform(-.006,.006),py-.24+b_*.48,z+.135+hh/2+c_*hh,.37,.465,hh-.006,m_,.006,2,rot=random.uniform(-.01,.01))
    box(-18,0,3,.2,14,8,wall)
    box(-17.85,0,1.7,.06,3,3.4,mat('dr',(.8,.83,.85),.5,em=(.85,.93,1),es=2))
    for i in range(6):
        a=area((1.5-i*3,0,6.1),(1.5-i*3,0,0),.4,2.2,150,(1,.95,.88))
    area((3.6,-1.5,2.2),(0,0,.2),1.2,1.2,38,(1,.95,.9));area((1.5,1.6,1.2),(0,0,.2),.3,1.4,12,(1,.88,.7))
    bg.inputs[0].default_value=(.75,.82,.9,1);bg.inputs[1].default_value=.14
    cam((3.5,-.78,.72),(-.05,.12,.44),50,f=4.0,fd=3.35,shx=-.08)
sc.render.engine='CYCLES';c=sc.cycles;c.samples=S;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure={'hero':.8,'heroM':.8,'detail':.6,'aisle':.35}[shot]
sc.render.image_settings.file_format='PNG';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
