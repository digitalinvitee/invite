import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import time
R0=1.98;TILT=9
def torus(R,r,m,parent,n=220,k=40,flat=1.0):
    bm=bmesh.new();v=[[bm.verts.new(((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*flat*math.sin(b))) for b in[2*math.pi*j/k for j in range(k)]] for a in[2*math.pi*i/n for i in range(n)]]
    for i in range(n):
        for j in range(k):bm.faces.new((v[i][j],v[(i+1)%n][j],v[(i+1)%n][(j+1)%k],v[i][(j+1)%k]))
    me=bpy.data.meshes.new('t');bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    return obj('t',me,m,parent)
def build(turn,res=1200,samples=32):
    """turn in degrees; 0 = websites in front, 120 = campaigns, 240 = invitations"""
    s=reset(res,round(res*.8),samples,True,'#FFFFFF',.55)
    hub=empty('hub',(0,0,.62),(TILT,0,0))
    lac=mat('lac','#D2521F',.16,coat=1.0);torus(R0,.135,lac,hub)
    for n,off in enumerate((0,120,240)):
        a=math.radians(-90+off-turn);f=(1-math.sin(a))/2           # 1 front, 0 back
        sc=.62+.48*f**1.5;x,y=R0*math.cos(a),R0*math.sin(a)
        rel=math.degrees(math.atan2(math.sin(a+math.pi/2),math.cos(a+math.pi/2)))
        g=empty('g');g.parent=hub;g.rotation_mode='QUATERNION';g.location=(x,y,.20);g.rotation_quaternion=(Matrix.Rotation(math.radians(-TILT),3,'X')@Matrix.Rotation(math.radians(rel*.26-3*f),3,'Z')@Matrix.Rotation(math.radians(-4),3,'X')).to_quaternion();g.scale=(sc,)*3
        if n==0:
            e=empty('a',(-.12,0,.83));e.parent=g;slab('kai/kai-shot-hero-1600.webp',2.42,e,1.0,frame='#8F8B85',d=.055)
            e=empty('b',(1.12,-.34,.60),(0,0,-9));e.parent=g;phone('kai/kai-m-menu-780.webp',.52,e,.92)
        elif n==1:
            e=empty('a',(.10,0,.83));e.parent=g;slab('jetour/jetour-shot-hero-1600.webp',2.42,e,1.0,frame='#2A2A2C',d=.055)
            e=empty('b',(-1.10,-.34,.60),(0,0,9));e.parent=g;phone('casa-gelso/casa-m-teaser-780.webp',.52,e,.95)
        else:
            e=empty('a',(0,-.16,.90));e.parent=g;phone('oto-da-tako/oto-m-invitation-780.webp',.80,e,.95,'#C9C4BA')
            e=empty('b',(-.98,.10,.80),(0,-5,12));e.parent=g;phone('sesili-da-eduardi/se-m-phone-780.webp',.68,e,.93,'#D9D6D0')
            e=empty('c',(.98,.10,.80),(0,5,-12));e.parent=g;phone('keti-birthday/keti-m-centred-780.webp',.68,e,1.0)
    fl=box('floor',(60,60,.02),(0,0,-.011),mat('f','#FFFFFF',.8),0);fl.is_shadow_catcher=True
    area((-5,-4.6,6.4),(0,0,1.0),1.8,560,'#FFF4E8');area((6.5,-3,3),(0,0,1.2),4,110,'#E8EFFF',7);area((0,5,6),(0,0,1.2),3.5,330);area((-3,-7,1.4),(0,0,.7),.5,40,'#FFFFFF',5)
    cam((0,-12.8,3.5),(0,0,1.22),66)
def angle(n,per=36):
    k,t=divmod(n,per);t/=per;e=4*t**3 if t<.5 else 1-(-2*t+2)**3/2
    e=.65*e+.35*(t*t*(3-2*t));return 120*(k+e)
if __name__=='__main__':
    res,sp,part,parts=map(int,sys.argv[1:5]);T=range(108);T=[0,36,72]+[n for n in T if n%36]
    for n in T[part::parts]:
        p=os.getcwd()+f'/ring/n{n:03d}.png'
        if os.path.exists(p):continue
        q=time.time();build(angle(n),res,sp);render(p);print('TIME',n,time.time()-q,flush=True)
