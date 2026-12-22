"""Scenes of the invitations page: the four guests' phones (sealed and opened), the four packages."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
PL=ROOT+'/assets/img/play/'
def part(n,name,top):
    """one phone screen cut out of the long picture of an opened invitation"""
    p=CV+f'{name}-{n}.png'
    if not os.path.exists(p):
        im=PI.open(PL+name+'-inside.webp').convert('RGB');W=im.size[0];im.crop((0,top,W,top+int(W*1688/780))).resize((780,1688),PI.LANCZOS).save(p)
    return p
def room(w,h,sp,col):
    reset(w,h,sp,False,'#FFFFFF',.38);cyc(mat('pl',col,.85,bump=.12,scale=30),4.4,2.0)
    area((-4.5,-4,6.5),(0,0,.9),1.5,430,'#FFF3E6');area((5.5,-2.5,3),(0,0,1),3,70,'#EAF0FF')
    return mat('pd',col,.8,bump=.15,scale=24)
def drum(m,x,y,z,r):
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=z,location=(x,y,z/2));o=bpy.context.object;o.data.materials.append(m)
    b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=5;b.limit_method='ANGLE'
    for p in o.data.polygons:p.use_smooth=len(p.vertices)<5
# where the four guests are looking when the invitation is open
LOOK=(0,1180,2215,3010)
def guests(opened):
    def f(w,h,sp):
        m=room(w,h,sp,'#F6E7BF')
        for i,(z,r) in enumerate(((.42,-7),(.16,5),(.60,-4),(.28,8))):
            x=(i-1.5)*1.20;drum(m,x,.1,z,.50)
            e=empty('g',(x,.05,z+.818),(-4,0,r));phone(part(i,'sesili',LOOK[i]) if opened else 'sesili-da-eduardi/se-m-phone-780.webp',.72,e,.96,'#D9D4C8')
        cam((0,-15,2.7),(0,0,1.32),112)
    return f
def simple(w,h,sp):
    room(w,h,sp,'#F6E7BF');e=empty('a',(0,0,.90),(-6,0,-14));phone('niko-birthday/niko-m-hero-780.webp',.80,e,.96,'#D9C9A8');cam((0,-12,2.5),(0,0,.90),140)
def ready(w,h,sp):
    m=room(w,h,sp,'#D9E4C4')
    e=empty('n',(.50,.75,0),(0,0,-16));e.scale=(.66,)*3
    envelope(e,0,mat('paper','#4C5A30',.85,bump=.5,scale=95,sheen=.15,var=.05,vscale=2.2),mat('lin','#EFE7D6',.85),seal=mat('wax','#B8863B',.30,coat=.5,bump=.05,scale=14,metal=.35))
    e=empty('a',(-.80,-.35,.88),(-6,0,14));phone('oto-da-tako/oto-m-invitation-780.webp',.78,e,.96,'#C9C4BA');cam((0,-12,2.5),(.05,0,.88),128)
def custom(w,h,sp):
    room(w,h,sp,'#F1D3D3')
    for x,y,W,r,im in((-1.02,.25,.70,16,'ana-birthday/ana-m-cover-780.webp'),(1.02,.25,.70,-16,'keti-birthday/keti-m-centred-780.webp'),(0,-.45,.80,0,part(0,'giorgi',0))):
        e=empty('a',(x,y,W*1.082+.045),(-6,0,r));phone(im,W,e,.96,'#C9B8B0')
    cam((0,-12,2.5),(0,0,.88),128)
def corporate(w,h,sp):
    room(w,h,sp,'#CCDAEC');e=empty('a',(-.32,.4,.86),(-6,0,9));slab('nexora/nexora-shot-hero-ka-1600.webp' if KA else 'nexora/nexora-shot-hero-en-1600.webp',2.4,e,.96,frame='#2A2E38',d=.06)
    e=empty('b',(1.10,-.45,.78),(-6,0,-14));phone('nexora/nexora-m-pass-780.webp',.68,e,.92);cam((0,-12,2.5),(.05,0,.86),126)
KA=False
S={'sealed':guests(False),'opened':guests(True),'simple':simple,'ready':ready,'custom':custom,'corporate':corporate}
if __name__=='__main__':
    w,h,sp=map(int,sys.argv[1:4])
    for k in sys.argv[4:]:
        n=k.replace('-ka','');KA=k!=n;S[n](w,h,sp);render(os.getcwd()+f'/iv_{k}_{w}.png')
