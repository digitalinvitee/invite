import os,sys;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from PIL import Image
from post import fix
O=os.path.join(HERE,'../../assets/img/home/');os.makedirs(O,exist_ok=True)
def sv(im,n,w,q=82):
    r=im.resize((w,round(im.size[1]*w/im.size[0])),Image.LANCZOS);r.save(O+f'{n}-{w}.webp',quality=q,method=6)
def flat(p):
    m=fix(p);b=Image.new('RGB',m.size,'#F7F7F5');b.paste(m,(0,0),m);return b
for n,(f,alt) in {'web':('ring/n000.png','ring/000.png'),'cam':('ring/n036.png','ring/120.png'),'inv':('ring/n072.png','ring_240.png')}.items():
    im=flat(f if os.path.exists(f) else alt)
    for w in(720,1200):sv(im,f'ring-{n}',w,84)
M={'kai':'kai','savane':'savane-en','savane-ka':'savane-ka','solea':'solea','jetour':'jetour-en','jetour-ka':'jetour-ka','casa':'casa','inv':'invitations'}
for k,n in M.items():
    p=f'sc_{k}_d2400.png'
    if not os.path.exists(p):p=f"sc_{k.replace('-ka','')}_d800.png"
    im=Image.open(p).convert('RGB')
    for w in(1600,2400):sv(im,n,w)
    p=f'sc_{k}_m1080.png'
    if not os.path.exists(p):p=f"sc_{k.replace('-ka','')}_d800.png";im=Image.open(p).convert('RGB');im=im.crop((175,0,625,450))
    else:im=Image.open(p).convert('RGB')
    a,b,c=(n.rpartition('-')) if n[-3:] in('-en','-ka') else (n,'','')
    for w in(720,1080):sv(im,f'{a}-m-{c}' if c else f'{n}-m',w)
p='dark_1200.png' if os.path.exists('dark_1200.png') else 'dark_480.png'
sv(Image.open(p).convert('RGB'),'ring-dark',960)
