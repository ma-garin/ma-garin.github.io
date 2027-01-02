# 雲：密度の立体に光を通し、ランベルト・ベールの法則（exp(-密度の合計)）で明るさを求めて絵にする
import numpy as np;from scipy import ndimage as nd;from PIL import Image;import time
W,H,D=420,210,130;t=time.time()
def noise(r,sh,sc):
    n=r.random([max(2,int(np.ceil(s/sc))+3) for s in sh]).astype(np.float32);return nd.zoom(n,[(s+2*sc)/m for s,m in zip(sh,n.shape)],order=3)[:sh[0],:sh[1],:sh[2]]
for k in range(3):
    r=np.random.default_rng(11+k*7);x,y,z=np.meshgrid(np.linspace(-2,2,W),np.linspace(-1,1,H),np.linspace(-1.24,1.24,D),indexing='ij',sparse=True)
    d=np.full((W,H,D),-9.,np.float32);n=13
    for i in range(n):
        u=(i+.5)/n*2-1;cx=u*1.28+r.uniform(-.1,.1);R=(.50-.26*abs(u)**1.6)*r.uniform(.80,1.15);cy=-.46+R*.72+max(0,(.30-.34*abs(u)))*r.uniform(0,1.5);cz=r.uniform(-.34,.34)
        d=np.maximum(d,1-np.sqrt(((x-cx)/R)**2+((y-cy)/(R*.86))**2+((z-cz)/R)**2))
    f=sum(noise(r,(W,H,D),s)*a for s,a in ((46,.50),(23,.28),(11,.16),(5.5,.09)));f=f-f.mean();d=d+f*1.75;d-=np.clip((-.44-y)/.10,0,3)*.5
    den=np.clip(d*4.2,0,1).astype(np.float32);den[[0,-1]]=0;den[:,[0,-1]]=0
    # 光の向き（左上の手前から）へ進みながら密度を足す
    L=np.array([-.52,.66,.54]);S=5.;od=np.zeros_like(den)
    for s in range(1,15):
        o=np.round(L*S*s).astype(int);q=np.zeros_like(den);a=[slice(max(0,-v),min(m,m-v)) for v,m in zip(o,den.shape)];b=[slice(max(0,v),min(m,m+v)) for v,m in zip(o,den.shape)];q[tuple(a)]=den[tuple(b)];od+=q
    T=.80*np.exp(-od*S*.085)+.20*np.exp(-od*S*.016);pw=1-np.exp(-den*3.2)
    h=np.clip((y+.6)/1.3,0,1);sun=np.array([1.,.84,.70]);amb=np.array([.50,.38,.74])*.62+h[...,None]*np.array([.20,.20,.26]);bot=np.array([.95,.50,.58])*.30*(1-h[...,None])
    # 手前から奥へ重ねる
    C=np.zeros((W,H,3),np.float32);Tr=np.ones((W,H),np.float32)
    for j in range(D-1,-1,-1):
        a=1-np.exp(-den[:,:,j]*.16);c=(T[:,:,j]*(.55+.45*pw[:,:,j]))[...,None]*sun*.80+amb[:,:,0]*.72+bot[:,:,0]*.8;C+=(Tr*a)[...,None]*c;Tr*=1-a
    A=1-Tr;A=np.clip((A-.02)/.96,0,1);C=C/np.maximum(1-Tr,1e-3)[...,None];C=C**1.12
    im=np.dstack([np.clip(C,0,1),A]).transpose(1,0,2)[::-1];i=Image.fromarray((im*255).astype(np.uint8));i.resize((840,420),Image.LANCZOS).save(f'cloud{k}.webp',quality=84,method=6);print(k,round(time.time()-t,1))
s=Image.new('RGB',(2520,420),(200,110,160))
for k in range(3):i=Image.open(f'cloud{k}.webp');s.paste(i,(k*840,0),i)
s.save('cl.png')
