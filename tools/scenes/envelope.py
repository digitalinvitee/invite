"""The envelope of the invitations page: closed with wax, the flap opens, the invitation comes out on a phone."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
def ease(t):t=max(0,min(1,t));return t*t*(3-2*t)
def out(t):t=max(0,min(1,t));return 1-(1-t)**3
def build(t,w,h,sp):
    reset(w,h,sp,True,'#FFFFFF',.42)
    paper=mat('paper','#4C5A30',.85,bump=.5,scale=95,sheen=.15,var=.05,vscale=2.2);lin_=mat('lin','#EFE7D6',.85,bump=.3,scale=110)
    wax=mat('wax','#B8863B',.30,coat=.5,bump=.05,scale=14,metal=.35)
    o=ease(t/.45);u=out((t-.40)/.60)
    root=empty('root',(0,0,-.35*u),(0,0,-14*(1-u)))
    envelope(root,o,paper,lin_,seal=wax)
    p=empty('p',(0,-.0+(-.0)*u,1.0+1.36*u),(0,0,0));p.parent=root;phone('oto-da-tako/oto-m-invitation-780.webp',.88,p,.95,'#C9C4BA')
    fl=box('floor',(30,30,.02),(0,0,-.012-.35*u),mat('f','#FFFFFF',.8),0);fl.is_shadow_catcher=True
    area((-4.6,-4.2,6.2),(0,0,1.4),1.0,460,'#FFF3E6');area((6,-3,2.5),(0,0,1.5),4,70,'#E6EDFF');area((-1,3.5,5),(0,0,2.4),2.4,190)
    cam((0,-12.8,2.5),(0,0,1.42),88)
def place():
    from bpy_extras.object_utils import world_to_camera_view as W
    s=bpy.context.scene;bpy.context.view_layer.update();o=bpy.data.objects['p'].matrix_world.translation;hh=.88*1688/780/2
    a=W(s,s.camera,Vector((o.x-.44,o.y-.052,o.z+hh)));b=W(s,s.camera,Vector((o.x+.44,o.y-.052,o.z-hh)));print('PLACE phone %.2f %.2f %.2f %.2f'%(a.x*100,(1-a.y)*100,(b.x-a.x)*100,(a.y-b.y)*100),flush=True)
if __name__=='__main__':
    w,h,sp=map(int,sys.argv[1:4])
    for a in sys.argv[4:]:
        n=int(a);p=os.getcwd()+f'/env/{n:03d}.png'
        if os.path.exists(p):continue
        build(n/60,w,h,sp);place();render(os.getcwd()+f'/env/{n:03d}.png')
