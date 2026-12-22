import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from ring import *
def dark(w,h,sp):
    s=reset(w,h,sp,False,'#101010',.25)
    m=mat('fl','#0A0A0A',.16,bump=.04,scale=4,coat=.3);cyc(m,7,2.5,w=50)
    hub=empty('hub',(0,0,1.62),(74,0,-26));torus(1.42,.17,mat('lac','#D2521F',.16,coat=1.0),hub)
    area((-6.5,-5,8.5),(0,0,1.4),1.6,620,'#FFE9DA');area((5,1.5,3),(0,0,1.4),2.5,150,'#FFB08A');area((0,-6,.6),(0,0,.8),3,16,'#FFFFFF',.5)
    cam((0,-12.6,2.0),(0,0,1.42),74)
w,h,sp=map(int,sys.argv[1:4]);dark(w,h,sp);render(os.getcwd()+f'/dark_{w}.png')
