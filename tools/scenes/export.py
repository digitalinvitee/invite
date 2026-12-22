import os,sys;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from PIL import Image
from post import fix
O=os.path.join(HERE,'../../assets/img/home/');os.makedirs(O,exist_ok=True)
def sv(im,n,w,q=82):
    r=im.resize((w,round(im.size[1]*w/im.size[0])),Image.LANCZOS);r.save(O+f'{n}-{w}.webp',quality=q,method=6)
def flat(p):
    m=fix(p);b=Image.new('RGB',m.size,'#F7F7F5');b.paste(m,(0,0),m);return b
for n,(f,alt) in {'web':('ring/n000.png','ring/000.png'),'cam':('ring/n036.png','ring/120.png'),'inv':('ring/n072.png','ring_240.png')}.items():
    if not os.path.exists(f):continue
    im=flat(f if os.path.exists(f) else alt)
    for w in(720,1200):sv(im,f'ring-{n}',w,84)
M={'kai':'kai','savane':'savane-en','savane-ka':'savane-ka','solea':'solea','jetour':'jetour-en','jetour-ka':'jetour-ka','casa':'casa','inv':'invitations'}
for k,n in M.items():
    p=f'sc_{k}_d2400.png'
    if not os.path.exists(p):p=f"sc_{k.replace('-ka','')}_d800.png"
    im=Image.open(p).convert('RGB')
    for w in(1600,2400):sv(im,n,w)
    p=f'sc_{k}_m900.png'
    if not os.path.exists(p):p=f"sc_{k.replace('-ka','')}_d800.png";im=Image.open(p).convert('RGB');im=im.crop((175,0,625,450))
    else:im=Image.open(p).convert('RGB')
    a,b,c=(n.rpartition('-')) if n[-3:] in('-en','-ka') else (n,'','')
    for w in(720,900):sv(im,f'{a}-m-{c}' if c else f'{n}-m',w)
p='dark_1200.png' if os.path.exists('dark_1200.png') else 'dark_480.png'
sv(Image.open(p).convert('RGB'),'ring-dark',960)
O=O[:-5]+'websites/';os.makedirs(O,exist_ok=True)
J=[(f'pg_{k}_d2000.png',f'pg_{k}_d720.png',k,(1600,2000)) for k in('savane','solea')]+[(f'pg_{k}_m900.png',f'pg_{k}_m400.png',k+'-m',(900,)) for k in('savane','solea')]+[(f'pg_{k}_d960.png',f"pg_{k.split('-')[0]}_d480.png",n,(960,)) for k,n in(('one','plan-one'),('five','plan-five-en'),('five-ka','plan-five-ka'),('more','plan-more'))]
for p,q,n,ws in J:
    im=Image.open(p if os.path.exists(p) else q).convert('RGB')
    for w in ws:sv(im,n,w)
O=O[:-len('websites/')]+'campaigns/';os.makedirs(O,exist_ok=True)
for p,q,n,w in(('cp_visuals_d1280.png','cp_visuals_d480.png','visuals',1280),('cp_rsvp_d1280.png','cp_rsvp_d480.png','rsvp',1280),('cp_pk1_d960.png','cp_pk1_d480.png','pack-1',960),('cp_pk2_d960.png','cp_pk1_d480.png','pack-2',960),('cp_pk3_d960.png','cp_pk3_d480.png','pack-3',960)):
    sv(Image.open(p if os.path.exists(p) else q).convert('RGB'),n,w)
O=O[:-len('campaigns/')]+'play/'
for k,n,w in(('sealed_1760','guests-sealed',1760),('opened_1760','guests-opened',1760),('simple_760','pack-simple',760),('ready_760','pack-ready',760),('custom_760','pack-custom',760),('corporate_760','pack-corporate-en',760),('corporate-ka_760','pack-corporate-ka',760)):
    if os.path.exists(f'iv_{k}.png'):sv(Image.open(f'iv_{k}.png').convert('RGB'),n,w)
