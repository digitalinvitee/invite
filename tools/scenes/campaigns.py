"""Scenes of the campaigns page: the Casa Gelso set (three parts of the campaign), the three packages."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pages import *
CG='casa-gelso/'
def wine(w,h,sp,col='#5A1220'):
    reset(w,h,sp,False,'#FFE9DC',.30);cyc(mat('v',col,.75,bump=.25,scale=26,sheen=.6,var=.08),3.8)
    area((-5,-4,5.5),(0,0,1.1),1.0,520,'#FFE6D0');area((5,-2,3),(0,0,1.1),3,90,'#FFD0C8')
    return mat('cr','#E9DDCB',.8,bump=.2,scale=22)
def soon(w,h,sp,mob,KA=False):
    c=wine(w,h,sp);box('b',(4.4,1.3,.36),(0,.55,.18),c,.03)
    e=empty('a',(0,.5,.36+1.10),(-3,0,0));slab(CG+'casa-shot-comingsoon-1600.webp',3.4,e,.92,frame='#CFC4B4',d=.07)
    cam((.5,-12.5,2.3),(0,.2,1.24),88)
def visuals(w,h,sp,mob,KA=False):
    """the pictures of the campaign, printed and standing"""
    c=wine(w,h,sp,'#C9BBA6');box('b',(2.0,1.0,.3),(1.75,.5,.15),mat('wn','#5A1220',.7,bump=.2,scale=22,sheen=.4),.03);box('b2',(1.5,1.0,.62),(-1.85,.7,.31),c,.03)
    for im,x,y,z0,W,ar,r in((CG+'casa-photo-2-1280.webp',-1.85,.62,.62,1.15,1280/1920,14),(CG+'casa-reveal-sketch-1122.webp',-.10,.25,.0,1.95,1122/1402,-3),(CG+'casa-photo-4-1280.webp',1.80,.42,.30,1.35,None,-15)):
        if ar is None:
            q=PI.open(R+im).size;ar=q[0]/q[1]
            if ar>1:W*=1.25
        e=empty('p',(x,y,z0+W/ar/2+.01),(-5,0,r));card(im,W,W/ar,e,r=.012,d=.03)
    cam((.4,-12.5,2.5),(0,.2,1.24),88)
def rsvp(w,h,sp,mob,KA=False):
    c=wine(w,h,sp);bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=1.05,depth=.3,location=(-.55,.2,.15));bpy.context.object.data.materials.append(c)
    box('b',(1.3,1.0,.7),(1.25,.7,.35),c,.03)
    e=empty('a',(-.55,.0,.30+1.12),(-5,0,10));phone(CG+'casa-m-invitation-780.webp',.98,e,.92,'#CFC4B4')
    e=empty('b',(1.25,.5,.70+.86),(-5,0,-14));phone(CG+'casa-m-rsvp-780.webp',.74,e,.92,'#CFC4B4')
    cam((.4,-12.5,2.5),(.25,.2,1.30),88)
def pk(kind):
    def f(w,h,sp,mob,KA=False):
        studio(w,h,sp)
        e=empty('a',(-.35,.45,.84),(-6,0,9));slab(CG+'casa-shot-comingsoon-1600.webp',2.35,e,.95,frame='#CFC4B4',d=.06)
        n=[(CG+'casa-photo-2-1280.webp',1.10,.0,.72,1280/1920,-14),(CG+'casa-reveal-sketch-1122.webp',.42,-.55,.70,1122/1402,-8)]
        for im,x,y,W,ar,r in n:
            e=empty('p',(x,y,W/ar/2+.01),(-7,0,r));card(im,W,W/ar,e,r=.01,d=.02)
        if kind>1:e=empty('b',(-1.15,-.62,.66),(-6,0,14));phone(CG+'casa-m-invitation-780.webp',.57,e,.92,'#CFC4B4')
        if kind>2:e=empty('c',(-.42,-1.0,.58),(-6,0,4));phone(CG+'casa-m-ad-780.webp',.50,e,.92)
        cam((.2,-12,2.6),(0,0,.80),100)
    return f
C={'soon':soon,'visuals':visuals,'rsvp':rsvp,'pk1':pk(1),'pk2':pk(2),'pk3':pk(3)}
if __name__=='__main__':
    w,h,sp,mob=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]=='m'
    for k in sys.argv[5:]:C[k](w,h,sp,mob);render(os.getcwd()+f'/cp_{k}_{sys.argv[4]}{w}.png')
