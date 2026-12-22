import bpy,bmesh,math,os,sys
from mathutils import Vector,Matrix,Euler
from PIL import Image as PI
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R=ROOT+'/assets/img/work/'
CV=os.getcwd()+'/tex/';os.makedirs(CV,exist_ok=True)
def lin(h):
    h=h.lstrip('#');f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
def reset(w=1400,h=1400,samples=64,alpha=False,world='#FFFFFF',ws=.5):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles
    c.device='CPU';c.samples=samples;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True
    try:c.denoiser='OPENIMAGEDENOISE'
    except Exception as e:print(e)
    c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.caustics_reflective=False;c.caustics_refractive=False
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=alpha
    s.view_settings.view_transform='Standard';s.view_settings.look='None'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'
    s.render.use_persistent_data=True
    wo=bpy.data.worlds.new('w');s.world=wo;wo.use_nodes=True
    b=wo.node_tree.nodes['Background'] if 'Background' in wo.node_tree.nodes else wo.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=lin(world);b.inputs[1].default_value=ws
    return s
def mat(name,col,rough=.6,metal=0,bump=0,scale=300,coat=0,sheen=0,var=0,vscale=3):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=lin(col);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=coat;p.inputs['Sheen Weight'].default_value=sheen
    tc=n.new('ShaderNodeTexCoord')
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=6
        b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01
        l.new(tc.outputs['Object'],t.inputs['Vector']);l.new(t.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
    if var:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=vscale;t.inputs['Detail'].default_value=8
        r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=1-var;r.inputs[4].default_value=1+var
        h=n.new('ShaderNodeHueSaturation');h.inputs['Color'].default_value=lin(col)
        l.new(tc.outputs['Object'],t.inputs['Vector']);l.new(t.outputs[0],r.inputs[0]);l.new(r.outputs[0],h.inputs['Value']);l.new(h.outputs[0],p.inputs['Base Color'])
    return m
def screen(path,strength=1.0,rough=.08,crop=None):
    src=path if path.startswith('/') else R+path
    png=CV+os.path.basename(src).rsplit('.',1)[0]+(('_%d_%d'%crop) if crop else '')+'.png'
    if not os.path.exists(png):
        im=PI.open(src).convert('RGB')
        if crop: im=im.crop((0,0,im.size[0],int(im.size[0]*crop[1]/crop[0])))
        im.save(png)
    m=bpy.data.materials.new('scr');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF']
    t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(png);t.interpolation='Cubic'
    p.inputs['Base Color'].default_value=(.004,.004,.004,1);p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=.25
    l.new(t.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=strength
    return m
def obj(name,me,m=None,parent=None):
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if m:me.materials.append(m)
    if parent:o.parent=parent
    return o
def empty(name='e',loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];return o
def rr(w,h,r,n=12):
    p=[]
    for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1):
            t=math.radians(a+90*i/n);p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return p
def prism(name,pts,d,m,bevel=.01,parent=None,seg=4):
    # outline in XZ, thickness along Y; front face at y=-d/2
    bm=bmesh.new();v=[bm.verts.new((x,-d/2,z)) for x,z in pts];f=bm.faces.new(v)
    g=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,verts=[e for e in g['geom'] if isinstance(e,bmesh.types.BMVert)],vec=(0,d,0))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    o=obj(name,me,m,parent)
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(50)
    for p in me.polygons:p.use_smooth=len(p.vertices)<5
    o.modifiers.new('wn','WEIGHTED_NORMAL').keep_sharp=True
    return o
def face(name,w,h,r,y,m,parent):
    pts=rr(w,h,r,16);bm=bmesh.new();v=[bm.verts.new((x,y,z)) for x,z in pts];f=bm.faces.new(v)
    if f.normal.y>0 or (f.normal_update() or f.normal.y>0):f.normal_flip()
    uv=bm.loops.layers.uv.new()
    for lp in f.loops:lp[uv].uv=(lp.vert.co.x/w+.5,lp.vert.co.z/h+.5)
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();return obj(name,me,m,parent)
def phone(img,w=.62,parent=None,strength=1.0,frame='#1A1A1C'):
    h=w*1688/780;e=empty('phone');e.parent=parent
    b=w*.045;prism('ph',rr(w+2*b,h+2*b,w*.17),w*.115,mat('phf',frame,.28,.9),w*.03,e,6)
    face('phg',w+b*1.35,h+b*1.35,w*.155,-w*.0585,mat('blk','#050505',.12),e)
    face('phs',w,h,w*.125,-w*.0592,screen(img,strength),e);return e
def slab(img,w=2.4,parent=None,strength=1.0,ar=1.6,frame='#C9C7C3',crop=None,d=.05,met=.9):
    h=w/ar;e=empty('slab');e.parent=parent;b=w*.012
    prism('sl',rr(w+2*b,h+2*b,w*.022),d,mat('slf',frame,.32,met),.012,e,5)
    face('slg',w+b*1.1,h+b*1.1,w*.018,-d/2-.0008,mat('blk','#050505',.12),e)
    face('sls',w,h,w*.013,-d/2-.0016,screen(img,strength,crop=crop),e);return e
def card(img,w,h,parent=None,m=None,r=.02,d=.012,strength=None):
    # printed paper: picture is lit, not emitting
    e=empty('card');e.parent=parent;prism('cd',rr(w,h,r),d,m or mat('cdm','#F7F5F0',.7),.002,e,2)
    s=screen(img,0,.55);p=s.node_tree.nodes['Principled BSDF'];l=s.node_tree.links;l.new(s.node_tree.nodes['Image Texture'].outputs[0],p.inputs['Base Color']);
    face('cdf',w,h,r,-d/2-.001,s,e);return e
def area(loc,target,size,power,col='#FFFFFF',sizey=None,spread=180):
    L=bpy.data.lights.new('a','AREA');L.energy=power;L.color=lin(col)[:3];L.size=size;L.spread=math.radians(spread)
    if sizey:L.shape='RECTANGLE';L.size_y=sizey
    o=bpy.data.objects.new('a',L);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def sun(rot,power,angle=2,col='#FFFFFF'):
    L=bpy.data.lights.new('s','SUN');L.energy=power;L.angle=math.radians(angle);L.color=lin(col)[:3]
    o=bpy.data.objects.new('s',L);bpy.context.collection.objects.link(o);o.rotation_euler=[math.radians(a) for a in rot];return o
def cam(loc,target,lens=70,fstop=None,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.shift_x,c.shift_y=shift
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=focus or (Vector(target)-Vector(loc)).length
    bpy.context.scene.camera=o;return o
def box(name,size,loc,m,bevel=.03,rot=(0,0,0)):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,verts=bm.verts,vec=size);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    o=obj(name,me,m);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=5
    for p in me.polygons:p.use_smooth=True
    o.modifiers.new('wn','WEIGHTED_NORMAL');return o
def cyc(m,y=3,r=1.2,w=30,h=12,front=-12):
    # seamless studio floor and wall
    prof=[(front,0)]+[(y-r+r*math.sin(t*math.pi/40),r-r*math.cos(t*math.pi/40)) for t in range(21)]+[(y,h)]
    bm=bmesh.new();a=[bm.verts.new((-w/2,p,q)) for p,q in prof];b=[bm.verts.new((w/2,p,q)) for p,q in prof]
    for i in range(len(prof)-1):bm.faces.new((a[i],b[i],b[i+1],a[i+1]))
    me=bpy.data.meshes.new('cyc');bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    return obj('cyc',me,m)
def render(path):
    s=bpy.context.scene;s.render.filepath=path;bpy.ops.render.render(write_still=True)

# ---------- the envelope, standing in XZ, front towards -Y, bottom edge at z=0
def sheet(name,poly,fn,m,parent,th=.008,cuts=26,W=3.2,H=2.1):
    bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,0,z)) for x,z in poly])
    xs=[p[0] for p in poly];zs=[p[1] for p in poly]
    for ax,lo,hi in((0,min(xs),max(xs)),(2,min(zs),max(zs))):
        for i in range(1,cuts):
            co=[0,0,0];co[ax]=lo+(hi-lo)*i/cuts;no=[0,0,0];no[ax]=1
            bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no)
    for v in bm.verts:v.co=Vector(fn(v.co.x,v.co.z))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    o=obj(name,me,m,parent);s=o.modifiers.new('s','SOLIDIFY');s.thickness=th;s.offset=0;return o
def tri(a,apex,b,r,n=10):
    a,p,b=Vector(a),Vector(apex),Vector(b);u=(a-p).normalized();v=(b-p).normalized();A=p+u*r;B=p+v*r
    pts=[a]+[(1-t)**2*A+2*t*(1-t)*p+t*t*B for t in[i/n for i in range(n+1)]]+[b];return [(q.x,q.y) for q in pts]
def envelope(parent,op,out,inn,W=3.2,H=2.1,puff=.17,seal=None):
    """op 0 closed .. 1 open"""
    e=empty('env',(0,0,.014));e.parent=parent
    def pf(x,z):return puff*max(0,1-(2*x/W)**2)**.7*max(0,1-(2*z/H-1)**2)**.6
    sheet('back',rr(W,H,.05,6) and [(x,z+H/2) for x,z in rr(W,H,.05,6)],lambda x,z:(x,.03+pf(x,z)*.25,z),out,e)
    def ins(x,z):return (x,.018+pf(x,z)*.22,z)
    sheet('in',[(-W/2+.02,.02),(W/2-.02,.02),(W/2-.02,H-.02),(-W/2+.02,H-.02)],ins,inn,e,.003)
    for s in(-1,1):
        P=tri((s*W/2,H-.01),(s*.1,H*.47),(s*W/2,.01),.16);P=P if s>0 else P[::-1]
        sheet('side',P,lambda x,z:(x,-.03-pf(x,z),z),out,e)
    sheet('bot',tri((-W/2,.0),(0,H*.60),(W/2,.0),.2)[::-1],lambda x,z:(x,-.045-pf(x,z)*1.02,z),out,e)
    # flap: hinge at z=H, length L; bends as it turns
    L=H*.63;ang=math.pi*(1-op)*.985+ -.06*op
    bend=.55*math.sin(math.pi*op)+.10*(op)
    def flap(off):
        def f(x,z):
            d=z-H;n=14;y=0;zz=0;st=d/n
            for i in range(n):
                a=ang+bend*((i+.5)/n)*(1 if op<1 else 1)
                # a=0 up, pi down; turns through the front (-Y)
                y-=math.sin(a)*st;zz+=math.cos(a)*st
            nx=math.cos(ang+bend*d/L)*off;ny=math.sin(ang+bend*d/L)*off
            yy=y+nx*1.0;zq=H+zz+ny
            if op<.5:
                k=1-op*2;yy-=k*(pf(x*.98,max(0,H-d))*1.04+.062) *min(1,d/.25)
            return (x,yy,zq)
        return f
    P=tri((-W/2+.01,H),(0,H+L),(W/2-.01,H),.24)[::-1]
    sheet('flap',P,flap(0),out,e,.008)
    P2=tri((-W/2+.10,H+.0),(0,H+L-.06),(W/2-.10,H+.0),.22)[::-1]
    sheet('flapin',P2,flap(-.007),inn,e,.002)
    if seal:
        f=flap(.006);c=Vector(f(0,H+L-.27));u=(Vector(f(0,H+L-.22))-Vector(f(0,H+L-.32))).normalized();x=Vector((1,0,0));n=x.cross(u)
        q=empty('seal');q.parent=e;M=Matrix((x,-n if False else n*-1,u)).transposed()
        q.matrix_local=Matrix.Translation(c)@Matrix((x,n,-u)).transposed().to_4x4()
        import random;random.seed(4);k=[random.uniform(-1,1) for _ in range(6)]
        N=96
        def ring(r,y,j):return[((r*(1+j*.035*sum(k[m]*math.sin((m+2)*2*math.pi*i/N+k[m]*5) for m in range(6)))*math.cos(2*math.pi*i/N)),y,(r*(1+j*.035*sum(k[m]*math.sin((m+2)*2*math.pi*i/N+k[m]*5) for m in range(6)))*math.sin(2*math.pi*i/N))) for i in range(N)]
        S=-1
        prof=[(.262,0,1),(.268,.018,1),(.255,.04,1),(.225,.052,1),(.205,.05,.4),(.196,.036,0),(.185,.030,0),(.02,.030,0)]
        bm=bmesh.new();rs=[[bm.verts.new(p) for p in ring(r,S*y,j)] for r,y,j in prof]
        for a,b in zip(rs,rs[1:]):
            for i in range(N):bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
        bm.faces.new(rs[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('seal');bm.to_mesh(me);bm.free()
        for p in me.polygons:p.use_smooth=True
        obj('seal',me,seal,q)
        cu=bpy.data.curves.new('t','FONT');cu.body='É';cu.size=.27;cu.extrude=.010;cu.bevel_depth=.005;cu.bevel_resolution=3;cu.align_x='CENTER';cu.align_y='CENTER'
        ff=CV+'arch.ttf'   # Archivo 600, made from assets/fonts/archivo-var.woff2
        if os.path.exists(ff):cu.font=bpy.data.fonts.load(ff)
        t=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(t);cu.materials.append(seal);t.parent=q;t.rotation_euler=(math.pi/2,0,0);t.location=(0,-.034,-.012)
    return e
