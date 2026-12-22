import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import time
def gobo_leaves(loc,n=26,seed=3,scale=1.0,rot=(0,0,0)):
    import random;random.seed(seed);m=mat('leaf','#33402A',.7);e=empty('gob',loc,rot)
    for b in range(3):
        bx=random.uniform(-.6,.6);ba=random.uniform(-.5,.5)
        for i in range(n):
            t=i/n;side=1 if i%2 else -1;px=bx+math.sin(ba+t*1.1)*t*2.4;pz=t*2.6-1.2
            L=.42*(1-.45*t)*scale;wd=.10*scale
            pts=[(-wd*math.sin(math.pi*k/10)*1,L*k/10) for k in range(11)]+[(wd*math.sin(math.pi*k/10),L*k/10) for k in range(9,0,-1)]
            bm=bmesh.new();bm.faces.new([bm.verts.new((x,0,z)) for x,z in pts]);me=bpy.data.meshes.new('l');bm.to_mesh(me);bm.free()
            o=obj('l',me,m,e);o.location=(px,random.uniform(-.2,.2),pz);o.rotation_euler=(random.uniform(-.6,.6),ba+t*1.1+side*random.uniform(.7,1.2),random.uniform(-.6,.6))
    return e
def arch(m,x,y,w,h,d,t=.0):
    # a wall with an arched opening
    W,H=14,8;bm=bmesh.new();r=w/2;n=40
    out=[(-W/2,0),(-W/2,H),(W/2,H),(W/2,0)];inn=[(x+r,0),(x+r,h-r)]+[(x+r*math.cos(math.pi*i/n),h-r+r*math.sin(math.pi*i/n)) for i in range(1,n)]+[(x-r,h-r),(x-r,0)]
    P=[(-W/2,0),(-W/2,H),(W/2,H),(W/2,0)]+inn
    f=bm.faces.new([bm.verts.new((a,y,b)) for a,b in P]);g=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,verts=[v for v in g['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,d,0))
    bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('arch');bm.to_mesh(me);bm.free();return obj('arch',me,m)
KA=False
def web(kind,w,h,sp,mob=False):
    ws={'kai':('#3A2E24',.16),'savane':('#7C78B8',.42),'solea':('#DCE8F5',.50)}[kind]
    reset(w,h,sp,False,*ws)
    if kind=='kai':
        m=mat('st','#2B2724',.72,bump=.35,scale=22,var=.16,vscale=1.6);cyc(m,3.4)
        box('b',(4.4,1.3,.42),(-.2,.55,.21),mat('wood','#23170F',.45,bump=.25,scale=9,var=.22,vscale=5),.03);box('b2',(1.0,1.0,.22),(1.95,-.35,.11),m,.03)
        a,b='kai/kai-shot-hero-1600.webp','kai/kai-m-menu-780.webp';fr='#4A443E'
        area((-5,-2,4.6),(0,.3,1.2),1.0,430,'#FFC58A');area((4.6,1.8,3.6),(0,.6,1.2),1.4,190,'#FF9C54');area((0,-7,4),(0,0,1),4,60,'#FFE9D2')
    elif kind=='savane':
        m=mat('pl','#A9A3D6',.82,bump=.22,scale=18,var=.05,vscale=1.2);cyc(m,3.6)
        for i in range(4):box('s',(5.6-i*.0,.62,.17*(i+1)),(-.1,.10+.62*i,.085*(i+1)),m,.02)
        box('t',(1.1,1.1,2.9),(-3.1,1.2,1.45),m,.03);box('b2',(1.0,.9,.2),(1.95,-.62,.1),m,.02)
        l='ka' if KA else 'en';a,b=f'savane/savane-city-hero-{l}-1600.webp',f'savane/savane-city-m-hero-{l}-780.webp';fr='#C8C5DE'
        area((5.5,-3.4,3.4),(0,0,1.1),.9,480,'#FFB36B');area((-6,-3,6),(0,0,1),4,260,'#8E8CFF')
    else:
        m=mat('pl','#E2D8C8',.88,bump=.45,scale=12,var=.07,vscale=1.4);cyc(m,6);arch(m,2.3,1.9,1.9,3.1,1.0)
        box('b',(4.0,1.1,.40),(-.4,.6,.20),mat('lime','#D8C8AE',.85,bump=.5,scale=16,var=.10,vscale=3),.05);box('b2',(1.0,.9,.2),(1.95,-.42,.1),m,.04)
        a,b='solea-house/solea-shot-hero-1600.webp',None;fr='#EFE9DF'
        sun((52,0,-38),3.0,1.0,'#FFEFD9');gobo_leaves((-3.6,-3.6,4.6),seed=5,scale=1.3,rot=(20,10,-35))
    z0={'kai':.42,'savane':.34,'solea':.40}[kind];y0={'kai':.55,'savane':.72,'solea':.6}[kind]
    W=3.35;ar=1600/789 if kind=='solea' else 1.6
    e=empty('a',(-.25,y0,z0+W/ar/2+.05),(-3,0,0));slab(a,W,e,1.0,ar=ar,frame=fr,d=.07)
    if b:
        zb={'kai':.22,'savane':.2}[kind];e=empty('b',(1.95,-.40 if kind=='kai' else -.62,zb+.83),(-6,0,-12));phone(b,.72,e,.95)
    if mob:cam((.7,-12.8,2.3),(.2,.3,1.16),96,5.6,12.9)
    else:cam((.9,-12.5,2.2),(.0,.3,1.38),84,5.6,12.9)
def jetour(w,h,sp,mob=False):
    reset(w,h,sp,False,'#2A0604',.10)
    m=mat('fl','#0B0A0B',.13,bump=.05,scale=5,coat=.4);cyc(m,5.5)
    e=empty('a',(0 if not mob else -.35,.4,1.18),(-2,0,0));slab('jetour/jetour-shot-hero-ka-1600.webp' if KA else 'jetour/jetour-shot-hero-1600.webp',3.5,e,1.0,frame='#1C1C1E',d=.07)
    for n,(x,im,a) in enumerate(((-2.75,'jetour/jetour-m-intro-780.webp',16),(2.75,'jetour/jetour-m-countdown-780.webp',-16)) if not mob else ((1.5,'jetour/jetour-m-countdown-780.webp',-12),)):
        e=empty('b',(x,-.15 if not mob else -.9,.98),(-2,0,a));phone(im,.82,e,1.0)
    area((-5,3.8,3.6),(0,0,1),1.6,420,'#FF2A12');area((5,3.8,3.6),(0,0,1),1.6,420,'#FF2A12');area((0,-6,6),(0,0,.8),3,50,'#FFD9CC');area((0,5.2,.3),(0,0,1.8),6,160,'#E01E0C',.4)
    cam((0,-12.6,2.1),(0 if not mob else .1,0,1.16),66 if not mob else 94)
def casa(w,h,sp,mob=False):
    reset(w,h,sp,False,'#FFE9DC',.30)
    m=mat('v','#5A1220',.75,bump=.25,scale=26,sheen=.6,var=.08);cyc(m,3.8)
    c=mat('cr','#E9DDCB',.8,bump=.2,scale=22);box('b',(3.9,1.2,.5),(-.1,.55,.25),c,.03);bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.62,depth=.3,location=(2.1,-.35,.15));bpy.context.object.data.materials.append(c)
    e=empty('a',(-.2,.55,.55+1.03),(-3,0,0));slab('casa-gelso/casa-shot-teaser-1600.webp',3.3,e,.95,frame='#CFC4B4',d=.07)
    e=empty('b',(2.1,-.35,.30+.86),(-5,0,-12));phone('casa-gelso/casa-m-reveal-780.webp',.74,e,.95,'#CFC4B4')
    area((-5,-4,5.5),(0,0,1.1),1.0,520,'#FFE6D0');area((5,-2,3),(0,0,1.1),3,90,'#FFD0C8')
    cam((.7,-12.5,2.3),(.12,.2,1.30),80 if not mob else 92)
def invites(w,h,sp,mob=False):
    # from above, on cloth-textured paper
    reset(w,h,sp,False,'#FFFFFF',.42)
    m=mat('t','#DDE3CF',.9,bump=.4,scale=40,var=.03,vscale=1.1)
    box('table',(30,.2,30),(0,.1,0),m,0)
    L=[('niko-birthday/niko-m-hero-780.webp',-4.0,-.15,-7),('sesili-da-eduardi/se-m-phone-780.webp',-2.42,.42,5),('oto-da-tako/oto-m-invitation-780.webp',-.82,-.22,-3),('keti-birthday/keti-m-centred-780.webp',.80,.36,4),('ana-birthday/ana-m-cover-780.webp',2.42,-.24,-5),('nexora/nexora-m-gala-780.webp',4.02,.34,6)]
    if mob:L=[(L[1][0],-1.15,1.32,4),(L[2][0],.35,1.12,-4),(L[3][0],-.45,-1.42,-5),(L[4][0],1.05,-1.65,4)]
    for im,x,z,r in L:
        e=empty('p',(x,-.10,z),(0,r,0));phone(im,1.12,e,.95,'#D9D4CA')
    sun((0,0,0),0);q=area((-7,-7.5,6.5),(0,0,0),.8,1080,'#FFF8EE');area((6,-8,-2),(0,0,0),5,260,'#EAF1FF')
    gobo_leaves((-3.7,-3.8,3.6),seed=9,scale=1.2,rot=(-40,20,-40))
    c=cam((0,-15,-1.2),(0,0,0),66 if not mob else 96)
S={'kai':lambda *a:web('kai',*a),'savane':lambda *a:web('savane',*a),'solea':lambda *a:web('solea',*a),'jetour':jetour,'casa':casa,'inv':invites}
if __name__=='__main__':
    w,h,sp,mob=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]=='m'
    for k in sys.argv[5:]:
        KA=k.endswith('-ka');nm=k;k=k.replace('-ka','')
        S[k](w,h,sp,mob);q=time.time();render(os.getcwd()+f'/sc_{nm}_{sys.argv[4]}{w}.png');print('TIME',k,time.time()-q,flush=True)
