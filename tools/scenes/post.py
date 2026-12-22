# keep the objects, soften the caught shadow and let it end before the frame does
import sys,numpy as np
from PIL import Image
def fix(p,k=.62,edge=.13):
    a=np.asarray(Image.open(p).convert('RGBA')).astype('f')/255;h,w=a.shape[:2]
    x=np.minimum(np.arange(w),np.arange(w)[::-1])/w;y=np.arange(h)[::-1]/h
    s=lambda t:(np.clip(t,0,1)**2)*(3-2*np.clip(t,0,1));m=np.outer(s(y/edge),s(x/edge))
    lum=a[...,:3].max(-1);sh=np.clip((.035-lum)/.02,0,1)*np.clip((.97-a[...,3])/.03,0,1)   # only black see-through pixels are shadow
    from PIL import ImageFilter
    near=np.asarray(Image.fromarray(((a[...,3]>.985)*255).astype('u1')).filter(ImageFilter.MaxFilter(5))).astype('f')/255
    sh=sh*(1-near)
    a[...,3]*=1-sh*(1-k*m);return Image.fromarray((a*255+.5).astype('u1'),'RGBA')
