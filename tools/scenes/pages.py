"""Scenes of the websites page. The camera looks straight at the screen, so the live film sits on it as a plain rectangle;
the script prints where, in percent of the picture (left, top, width, height), for css/websites.css."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scenes import *
def front(w,h,sw,cx,cz,y,lens,low):
    """camera level with the middle of the screen; `low` moves the picture down so that the floor is seen"""
    d=12.5;c=cam((cx,y-d,cz),(cx,y,cz),lens,8,d);c.data.shift_y=-low;return c
def place(o,w,h,sw,ar):
    from bpy_extras.object_utils import world_to_camera_view as W
    s=bpy.context.scene;bpy.context.view_layer.update();y=o.matrix_world.translation.y-.036
    X,Z=o.matrix_world.translation.x,o.matrix_world.translation.z
    a=W(s,s.camera,Vector((X-sw/2,y,Z+sw/ar/2)));b=W(s,s.camera,Vector((X+sw/2,y,Z-sw/ar/2)))
    print('PLACE %.3f %.3f %.3f %.3f'%(a.x*100,(1-a.y)*100,(b.x-a.x)*100,(a.y-b.y)*100),flush=True)
def savane(w,h,sp,mob,shot=None):
    reset(w,h,sp,False,'#4A45A8',.10)
    m=mat('pl','#9C96CF',.80,bump=.25,scale=18,var=.05,vscale=1.2);cyc(m,4.6)
    for i in range(5):box('s',(9.5,.7,.16*(i+1)),(0,.9+.7*i,.08*(i+1)),m,.02)
    for x,hh,ww in((-3.35,3.3,.9),(3.25,2.5,1.1),(4.5,3.9,1.1),(-4.7,2.2,1.2)):box('t',(ww,.9,hh),(x,2.6+.1*x*0,hh/2),m,.03)
    # lit windows in the blocks behind, the colour the site gives to a free flat
    win=mat('w','#000000');p=win.node_tree.nodes['Principled BSDF'];p.inputs['Emission Color'].default_value=lin('#FFB052');p.inputs['Emission Strength'].default_value=1.0
    dark=mat('wd','#2B2858',.3)
    import random;random.seed(11)
    for x,hh,ww in((-3.35,3.3,.9),(3.25,2.5,1.1),(4.5,3.9,1.1),(-4.7,2.2,1.2)):
        for r in range(int(hh/.42)-2):
            for k in(-1,1):box('w',(.2,.03,.24),(x+k*ww*.22,2.145,hh-.35-.42*r),win if random.random()<.45 else dark,.004)
    SW=3.7;Z=.18+SW/1.6/2+.05;e=empty('a',(0,.35,Z));slab(shot or os.environ['SAVANE_SHOT'],SW,e,1.0,frame='#C8C5DE',d=.07)
    area((6.5,-3,3.6),(0,.6,1.0),1.0,420,'#FFAE62');area((-6,-3.5,6),(0,.5,1),4,170,'#7C7BFF');area((0,-1.4,.5),(0,1.2,.2),3,14,'#B9B0FF',.6)
    front(w,h,SW,0,Z,.35,72 if not mob else 104,.035 if not mob else 0);place(e,w,h,SW,1.6)
def solea(w,h,sp,mob,shot=None):
    reset(w,h,sp,False,'#DCE8F5',.45)
    m=mat('pl','#E2D8C8',.88,bump=.45,scale=12,var=.07,vscale=1.4);cyc(m,6);arch(m,-3.35,2.2,1.7,3.3,1.0)
    l=mat('lime','#D8C8AE',.85,bump=.5,scale=16,var=.10,vscale=3)
    box('b',(4.7,1.2,.34),(.2,.6,.17),l,.05);box('b2',(1.2,1.0,.18),(3.1,-.1,.09),l,.04);box('b3',(1.5,1.2,.62),(-3.3,1.1,.31),l,.05)
    # a clay bowl with water, the blue of the pool
    import math as M
    clay=mat('clay','#B9623C',.75,bump=.3,scale=20,var=.1);bm=bmesh.new();N=96;pr=[(.0,.0),(.24,.0),(.36,.07),(.44,.20),(.46,.26),(.43,.27),(.40,.20),(.32,.09),(.0,.06)]
    rs=[[bm.verts.new((r*M.cos(2*M.pi*i/N),r*M.sin(2*M.pi*i/N),z)) for i in range(N)] for r,z in pr]
    for a,b in zip(rs,rs[1:]):
        for i in range(N):bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('bowl');bm.to_mesh(me);bm.free()
    for f in me.polygons:f.use_smooth=True
    o=obj('bowl',me,clay);o.location=(3.1,-.1,.18)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.41,depth=.004,location=(3.1,-.1,.40));bpy.context.object.data.materials.append(mat('wat','#3FA9A6',.04,bump=.1,scale=6))
    SW=3.7;AR=16/9;Z=.34+SW/AR/2+.05;e=empty('a',(.2,.5,Z));slab(shot or os.environ['SOLEA_SHOT'],SW,e,1.0,ar=AR,frame='#EFE9DF',d=.07)
    sun((52,0,-38),3.0,1.0,'#FFEFD9');gobo_leaves((-3.6,-3.6,4.6),seed=5,scale=1.3,rot=(20,10,-35))
    front(w,h,SW,.2,Z,.5,72 if not mob else 104,.035 if not mob else 0);place(e,w,h,SW,AR)
def studio(w,h,sp):
    reset(w,h,sp,False,'#FFFFFF',.38);cyc(mat('pl','#CFCDC8',.85,bump=.12,scale=30),4.4,2.0)
    area((-4.5,-4,6.5),(0,0,.9),1.5,430,'#FFF3E6');area((5.5,-2.5,3),(0,0,1),3,70,'#EAF0FF')
def one(w,h,sp,mob,KA=False):
    """one page: a single tall sheet that leans back"""
    studio(w,h,sp);e=empty('a',(-.05,.35,1.30),(-10,0,-20));slab('kai/kai-page-1400.webp',1.5,e,1.0,ar=1400/3238,frame='#4A443E',d=.05)
    cam((0,-12,2.6),(0,.1,1.08),88)
def five(w,h,sp,mob,KA=False):
    """up to five pages, one behind the other"""
    studio(w,h,sp);l='ka' if KA else 'en'
    for i,n in enumerate(('garden','flat','homes','facade','hero')):
        t=i-2;e=empty('a',(t*.46,.95-.50*i,.62+.05*(4-i)*0),(-6,0,-24));slab(f'savane/savane-city-{n}-{l}-960.webp',1.78,e,1.0,frame='#C8C5DE',d=.045)
    cam((1.2,-12,4.2),(.02,-.05,.56),104)
def more(w,h,sp,mob,KA=False):
    """a site that does things: the booking screen and the same booking on a phone"""
    studio(w,h,sp);e=empty('a',(-.30,.3,.86),(-6,0,8));slab('kai/kai-shot-booking-1600.webp',2.5,e,1.0,frame='#4A443E',d=.06)
    e=empty('b',(1.12,-.5,.80),(-6,0,-14));phone(os.environ['BOOKING_SHOT'],.70,e,.95)
    cam((0,-12,2.5),(.06,0,.86),100)
P={'savane':savane,'solea':solea,'one':one,'five':five,'more':more}
if __name__=='__main__':
    w,h,sp,mob=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]=='m'
    for k in sys.argv[5:]:
        n=k.replace('-ka','');P[n](w,h,sp,mob,*([True] if k!=n else []));render(os.getcwd()+f'/pg_{k}_{sys.argv[4]}{w}.png')
