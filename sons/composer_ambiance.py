# Compose l'ambiance sonore du site (synthèse, aucun enregistrement extérieur). Demande numpy et scipy.
# Sortie a.wav, ensuite convertie en angoisse.mp3 avec ffmpeg.
import numpy as np,wave
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100;D=150;N=SR*D;rng=np.random.default_rng(13);t=np.arange(N)/SR
sec=np.zeros((2,N),np.float32);rev=np.zeros((2,N),np.float32)
def filt(x,f,b,o=2):return sosfilt(butter(o,f,b,fs=SR,output='sos'),x)
def pose(x,t0,g=1,pan=0,r=.5):
    i=int(t0*SR);x=x[:N-i];a=(pan+1)*np.pi/4
    for c,p in((0,np.cos(a)),(1,np.sin(a))):sec[c,i:i+len(x)]+=x*g*p*(1-r);rev[c,i:i+len(x)]+=x*g*p*r
def lent(T,k=6):  # courbe aléatoire lente 0..1
    n=int(T)+k;return np.interp(np.linspace(0,n-1,int(T*SR)),np.arange(n),np.convolve(rng.random(n+8),np.hanning(9)/np.hanning(9).sum(),'valid')[:n])
# 1. bourdon : ré grave désaccordé, harmoniques audibles sur petits haut-parleurs
for f,g in((36.71,.30),(36.95,.26),(73.42,.2),(73.9,.17),(77.8,.10),(110.2,.055),(146.5,.05),(155.9,.034),(220.6,.016)):
    m=lent(D);ph=2*np.pi*f*t+1.4*np.sin(2*np.pi*.07*t+f);x=np.sin(ph)+.35*np.sin(2*ph)+.18*np.sin(3*ph);pose((x*(.1+1.3*np.clip(m*1.7-.35,0,1.1))).astype(np.float32),0,g*.36,rng.uniform(-.6,.6),.25)
# 2. vent, souffle
b=rng.standard_normal(N)
for lo,hi,g in((180,420,.35),(600,1100,.13),(2200,4200,.03)):
    x=filt(b,(lo,hi),'band');m=np.clip(lent(D)*2.2-.75,0,1)**1.6;pose((x*m).astype(np.float32),0,g,rng.uniform(-.7,.7),.5);b=rng.standard_normal(N)
# 3. cordes : grappes de secondes mineures qui glissent et gonflent
def cordes(T,notes,gliss=0,tr=5.5):
    n=int(T*SR);u=np.arange(n)/SR;y=np.zeros(n)
    for f in notes:
        for _ in range(3):
            d=2**(rng.normal(0,9)/1200);g=2**(gliss*(u/T)**2/12);vib=1+.004*np.sin(2*np.pi*rng.uniform(4.5,6.5)*u+rng.uniform(0,6))
            ph=2*np.pi*np.cumsum(f*d*g*vib)/SR;y+=sum(np.sin(k*ph)/k**1.25 for k in range(1,9))
    y+=filt(rng.standard_normal(n),(1500,5000),'band')*.6
    e=np.sin(np.pi*np.minimum(u/T/.78,1)/2)**2.6*np.clip((T-u)/(T*.22),0,1)**1.4
    return (2.6*y*e*(.72+.28*np.abs(np.sin(np.pi*tr*u)))/len(notes)/3).astype(np.float32)
pose(cordes(17,[293.7,311.1,329.6]),9,.13,-.4,.6)
pose(cordes(15,[587.3,622.3,659.3,698.5],-1.5),33,.075,.5,.65)
pose(cordes(20,[220,233.1,311.1,329.6],1),55,.15,-.2,.6)
pose(cordes(13,[1174.7,1244.5,1318.5],2),70,.05,.6,.7)
pose(cordes(21,[146.8,155.6,207.7,220,311.1],2),92,.2,.1,.6)
pose(cordes(12,[880,932.3,987.8,1046.5],1),101,.06,-.6,.7)
pose(cordes(16,[277.2,293.7,415.3],-2),126,.11,.4,.65)
# 4. coeur
def coup(f0,T=.5):
    u=np.arange(int(T*SR))/SR;return (np.sin(2*np.pi*(f0*u+f0*.9*.045*(1-np.exp(-u/.045))))*np.exp(-u/.11)+.25*filt(rng.standard_normal(len(u)),(90,240),'band')*np.exp(-u/.03)).astype(np.float32)
def coeur(a,z,p0,p1,g0,g1):
    x=a
    while x<z:
        k=(x-a)/(z-a);g=g0+(g1-g0)*k;pose(coup(52),x,g,0,.18);pose(coup(46),x+.27,g*.7,0,.18);x+=p0+(p1-p0)*k
coeur(22,52,1.75,1.45,.18,.42);coeur(84,113,1.4,.82,.3,.75)
# 5. boîte à musique fêlée (mélodie originale)
def lame(f,T=3.2):
    u=np.arange(int(T*SR))/SR;f*=2**(rng.normal(0,14)/1200);w=1+.0025*np.sin(2*np.pi*1.1*u)
    return (sum(a*np.sin(2*np.pi*f*k*u*w)*np.exp(-u*q) for k,a,q in((1,1,1.6),(2.01,.35,2.6),(3.93,.22,6),(6.8,.1,12)))+.15*rng.standard_normal(len(u))*np.exp(-u/.003)).astype(np.float32)
M=lambda n:440*2**((n-69)/12)
air=[(0,86),(.9,81),(1.8,82),(3.1,77),(4.0,80),(5.4,74),(7.6,86),(8.5,87),(9.4,81),(11.0,80),(12.6,74)]
for d,tr,g,ral in((40,0,.085,1),(76,-1,.075,1.18),(116,0,.08,1.45)):
    for a,n in air:pose(lame(M(n+tr)),d+a*ral,1.25*g*rng.uniform(.7,1.1),rng.uniform(-.35,.35),.62)
# 6. métal frotté, cloche lointaine
def metal(T,b):
    n=int(T*SR);u=np.arange(n)/SR;y=np.zeros(n)
    for r in(1,1.48,2.09,2.83,3.61,4.77,6.13):
        f=b*r*2**((.5*np.sin(2*np.pi*.13*u+r)+rng.normal(0,.2))/12);y+=np.sin(2*np.pi*np.cumsum(f)/SR)*lent(T)[:n]**2/r**.6
    g=np.clip(filt(rng.standard_normal(n),14,'low')*22,-1,1)**2
    return (y*(.25+g)*np.sin(np.pi*u/T)**1.5).astype(np.float32)
for d,T,b,g,p in((27,9,410,.06,.7),(62,11,290,.07,-.75),(110,7,520,.06,.6),(136,9,350,.05,-.6)):pose(metal(T,b),d,g*1.7,p,.75)
def cloche(f,T=11):
    u=np.arange(int(T*SR))/SR;return sum(a*np.sin(2*np.pi*f*k*u+k)*np.exp(-u*q) for k,a,q in((.5,.7,.25),(1,1,.4),(1.19,.8,.5),(1.5,.4,.8),(2,.6,.9),(2.66,.25,1.6),(3.01,.2,2.2))).astype(np.float32)
for d,g in((3,.07),(53,.06),(114.4,.1),(143,.05)):pose(cloche(146.8),d,g*1.5,-.3,.8)
# 7. aspirations et chocs graves
def aspir(T):
    n=int(T*SR);u=np.arange(n)/SR;return (filt(rng.standard_normal(n),(300,2600),'band')*(u/T)**4*np.clip((T-u)/.05,0,1)).astype(np.float32)
def choc():
    u=np.arange(int(6*SR))/SR;return (np.sin(2*np.pi*(34*u+3.2*(1-np.exp(-u/.09))))*np.exp(-u/1.1)+.5*filt(rng.standard_normal(len(u)),160,'low')*np.exp(-u/.35)*4).astype(np.float32)
for d,T,g in((54.5,3.5,.45),(114,5,.7)):pose(aspir(T),d-T,.32*g/.6,.1,.4);pose(choc(),d,g,0,.4)
# murmures : bruit vocal sans paroles
def murmure(T):
    n=int(T*SR);x=rng.standard_normal(n);s=np.clip(np.interp(np.arange(n),np.arange(0,n+SR,SR//7),rng.random(len(range(0,n+SR,SR//7))))*2.2-.8,0,1)
    y=sum(filt(x,(f*.86,f*1.16),'band')*np.interp(np.arange(n),np.arange(0,n+SR,SR//5),rng.random(len(range(0,n+SR,SR//5)))) for f in(520,1150,1850,2600,3700));return (y*s*np.sin(np.pi*np.arange(n)/n)).astype(np.float32)
for d,p in((46,-.95),(80.5,.95),(99,-.9),(121,.9)):pose(murmure(5.5),d,.3,p,.45)
# salle immense
L=int(5.5*SR);u=np.arange(L)/SR
for c in(0,1):
    ir=rng.standard_normal(L)*np.exp(-u/1.25);ir=filt(ir,3200,'low')*.7+filt(rng.standard_normal(L),900,'low')*np.exp(-u/2)*.8;ir/=np.sqrt((ir**2).sum())
    rev[c]=fftconvolve(rev[c],ir)[:N]*1.0
y=sec+rev;y=np.vstack([filt(k,27,'high') for k in y])
y*=np.interp(t,[0,105,113.6,114,117,121,126,150],[1,1.15,1.35,1.3,.75,.5,.8,.9]).astype(np.float32)
f=8*SR;r=np.sin(np.linspace(0,np.pi/2,f));y[:,:f]*=r;y[:,-f:]*=r[::-1]
y=np.tanh(y/np.percentile(np.abs(y),99.93)*.9);y*=.82/np.abs(y).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y.T*32767).astype('<i2').tobytes())
