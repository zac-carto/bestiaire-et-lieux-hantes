# Compose les deux bruitages du questionnaire (synthèse, aucun enregistrement extérieur). Demande numpy, scipy et ffmpeg.
import numpy as np,wave,subprocess
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100;rng=np.random.default_rng(29)
f=lambda x,b,k='band':sosfilt(butter(2,b,k,fs=SR,output='sos'),x)
def salle(x,T,g):
    n=int(T*SR);r=np.stack([rng.standard_normal(n) for _ in(0,1)])*np.exp(-6.5*np.arange(n)/n);r=np.stack([f(c,(180,5200)) for c in r]);r/=np.sqrt((r**2).sum(1,keepdims=True))
    return np.stack([np.pad(x,(0,n))[:len(x)]+g*fftconvolve(x,c)[:len(x)] for c in r])
def ecrire(nom,y,niveau):
    y=y/np.abs(y).max()*niveau;m=int(.12*SR);y[:,-m:]*=np.linspace(1,0,m);w=wave.open('/tmp/s.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y.T*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/s.wav','-b:a','128k',nom],check=True)
def pose(b,x,t,g=1):i=int(t*SR);x=x[:len(b)-i];b[i:i+len(x)]+=g*x
def cloche(h,T=2.2):
    u=np.arange(int(T*SR))/SR;return sum(a*np.sin(2*np.pi*h*r*u+p)*np.exp(-u*d) for r,a,d,p in((.5,.35,1.5,0),(1,1,2.1,1),(1.19,.5,2.8,2),(1.5,.35,3.4,0),(2,.55,3.9,1),(2.74,.25,6,0),(4.07,.12,10,2)))*np.minimum(u/.003,1)
# Bonne réponse : trois cloches qui montent, claires dans la nuit
b=np.zeros(int(2.4*SR));[pose(b,cloche(h),t,g) for h,t,g in((440,0,.7),(554.4,.11,.75),(659.3,.22,1))];ecrire('juste.mp3',salle(b,1.8,.55),.62)
# Mauvaise réponse : la lame siffle, le hachoir tombe sur le billot, un grondement reste
b=np.zeros(int(2.2*SR));n=int(.2*SR);u=np.arange(n)/SR
s=f(rng.standard_normal(n),(1800,7000))*np.sin(np.pi*u/.2)**2;pose(b,s,0,.4)
n=int(.5*SR);u=np.arange(n)/SR;pose(b,np.sin(2*np.pi*(52*u+34*(1-np.exp(-u*32))/32*3))*np.exp(-u*11),.19,1.5)   # choc sourd
pose(b,f(rng.standard_normal(n),(350,2600))*np.exp(-u*48),.19,1.3);pose(b,f(rng.standard_normal(n),(2500,9000))*np.exp(-u*110),.19,.5) # bois, éclat
for t in(.245,.275,.292):pose(b,f(rng.standard_normal(int(.02*SR)),(900,4200))*np.exp(-np.arange(int(.02*SR))/SR*220),t,.5) # craquement
n=int(1.9*SR);u=np.arange(n)/SR;g=sum(np.sin(2*np.pi*h*u*(1-.02*u)+k)/k for h in(73.4,77.8,110.2) for k in(1,2,3));pose(b,np.tanh(g*.6)*np.minimum(u/.05,1)*np.exp(-u*2.3),.21,.36)
ecrire('faux.mp3',salle(b,1.3,.35),.8)
