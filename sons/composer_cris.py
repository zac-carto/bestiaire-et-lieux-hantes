# Fabrique les cris des créatures. Usage : python composer_cris.py dossier_des_prises dossier_de_sortie
# Prises : voir CREDITS.md. Demande numpy, scipy et ffmpeg.
import sys,subprocess,re,numpy as np
from scipy.signal import fftconvolve,butter,sosfiltfilt
SRC,OUT=sys.argv[1],sys.argv[2];SEUL=set(sys.argv[3:]);SR=44100;CIBLE=-19 # la musique joue vers -22
R=np.random.default_rng(5);memo={}
def filt(x,lo=0,hi=0):
    if lo:x=sosfiltfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    if hi:x=sosfiltfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
    return x
def prise(f):
    import glob
    if f not in memo:
        g=[p for p in glob.glob(f'{SRC}/{f}.*') if p.rsplit('.',1)[0].endswith(f)];assert len(g)==1,(f,g)
        memo[f]=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',g[0],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
    return memo[f]
def P(f,at=0,g=1,v=1,a=0,d=None,lo=0,hi=0,pan=0,fi=.01,fo=.08,rev=0,caler=True):
    """une prise : v = vitesse (0.5 : deux fois plus lent et grave), a/d = début et durée dans la source"""
    x=prise(f)[int(a*SR):][:int(d*SR) if d else None]
    if caler:
        e=np.convolve(np.abs(x),np.ones(441)/441,'same');i=int(np.argmax(e>e.max()*.14));x=x[max(0,i-300):];e=e[max(0,i-300):];j=len(e)-int(np.argmax(e[::-1]>e.max()*.02));x=x[:j+800]
    n=int(len(x)/v);x=np.interp(np.arange(n)*v,np.arange(len(x)),x)
    return (S(x,fi,fo,lo,hi),at,g,pan,rev)
def S(x,fi=.01,fo=.08,lo=0,hi=0):
    x=filt(x-x.mean(),lo or 25,hi);m=min(int(fi*SR),len(x)//2);k=min(int(fo*SR),len(x)//2);x=x.copy();x[:m]*=np.linspace(0,1,m);x[-k:]*=np.linspace(1,0,k)**1.5
    r=np.sqrt(np.convolve(x**2,np.ones(2205)/2205,'same').max());return x/(r+1e-9)*.25
def env(n,pts):t,y=zip(*pts);return np.interp(np.arange(n)/SR,t,y)
def souffle(T,lo,hi,pts,trem=0,at=0,g=1,pan=0,rev=0):
    n=int(T*SR);x=filt(R.standard_normal(n),lo,hi);m=np.interp(np.arange(n),np.arange(0,n,1500),1+.35*R.standard_normal(len(range(0,n,1500))));x*=env(n,pts)*np.clip(m,.2,2)
    if trem:x*=.6+.4*np.sin(2*np.pi*trem*np.arange(n)/SR)
    return (S(x),at,g,pan,rev)
def siffle(T=1.8,at=0,g=1,lo=3000,hi=9500,pan=0,rev=0):return souffle(T,lo,hi,[(0,0),(.07,1),(.3,.75),(T*.6,.9),(T,0)],0,at,g,pan,rev)
def sonnette(T=1.6,at=0,g=1,cad=48,pan=0): # crotale
    n=int(T*SR);x=np.zeros(n)
    t=0
    while t<T-.02:
        i=int(t*SR);c=filt(R.standard_normal(600),4200,11000)*np.exp(-np.arange(600)/110);m=min(600,n-i);x[i:i+m]+=c[:m]*(.7+.5*R.random());t+=1/cad*(1+.12*R.standard_normal())
    return (S(x*env(n,[(0,0),(.15,1),(T*.7,.9),(T,0)])),at,g,pan,0)
def hurle(f0=1,T=2.8,at=0,g=1,pan=0,rev=0): # hurlement de loup : une note qui monte, tient et retombe
    n=int(T*SR);u=np.arange(n)/SR;f=f0*np.interp(u,[0,.35,.7,T*.7,T],[265,430,512,490,330]);f=np.convolve(np.pad(f,4000,'edge'),np.ones(8001)/8001,'valid')
    f=f*(1+.007*np.sin(2*np.pi*(4.6+.5*np.sin(u))*u)*np.clip(u-.6,0,1)+.004*np.interp(u,np.arange(0,T+.1,.06),R.standard_normal(len(np.arange(0,T+.1,.06)))));ph=2*np.pi*np.cumsum(f)/SR
    x=sum(a*np.sin(k*ph+k) for k,a in((1,1),(2,.42),(3,.16),(4,.07),(5,.03)))*env(n,[(0,0),(.25,.6),(.7,1),(T*.72,.85),(T,0)]);x+=.05*filt(R.standard_normal(n),500,2500)*env(n,[(0,0),(.4,1),(T,0)])
    return (S(x,.05,.3),at,g,pan,rev)
def cor(notes,at=0,g=1,pan=0,rev=0,h=1): # cor de chasse lointain
    T=sum(d for _,d in notes);n=int((T+.3)*SR);x=np.zeros(n);t=0
    for f,d in notes:
        m=int((d+.12)*SR);u=np.arange(m)/SR;e=np.interp(u,[0,.05,d*.8,d+.12],[0,1,.85,0]);q=2*np.pi*f*h*np.cumsum(1+.03*np.exp(-u*30))/SR
        i=int(t*SR);y=sum(np.sin(k*q)*np.exp(-k*(.62-.22*e)) for k in range(1,12))*e;x[i:i+m]+=y[:n-i];t+=d
    return (S(x,.02,.2,0,2600),at,g,pan,rev)
def voix(mel,at=0,g=1,pan=0,rev=0): # voix de femme sans paroles
    T=sum(d for _,d in mel);n=int(T*SR);u=np.arange(n)/SR;ts=np.cumsum([0]+[d for _,d in mel]);f=np.zeros(n)
    for (h,d),a in zip(mel,ts):f[int(a*SR):int((a+d)*SR)]=h
    f[f==0]=mel[-1][0];f=np.convolve(np.pad(f,3000,'edge'),np.hanning(6001)/np.hanning(6001).sum(),'valid')[:n];f*=1+.011*np.sin(2*np.pi*5.2*u)*np.clip(u*1.6,0,1)
    q=2*np.pi*np.cumsum(f)/SR;x=np.zeros(n)
    for k in range(1,14):
        h=k*f;a=sum(w*np.exp(-((h-c)/b)**2) for c,b,w in((760,190,1),(1180,220,.55),(2850,320,.16)))+.25*(k==1);x+=a*np.sin(k*q+k*k)
    x+=.05*filt(R.standard_normal(n),1500,6000);return (S(x*env(n,[(0,0),(.25,1),(T*.75,.9),(T,0)]),.05,.3),at,g,pan,rev)
def choc(f,ts,g=1,v=1,**k):return [P(f,t,g*(.8+.3*R.random()),v*(1+.05*R.standard_normal()),pan=.3*(-1)**i,**k) for i,t in enumerate(ts)]
def galop(t0,n,g0,g1,pas=.46,v=.9,pan0=-.6,pan1=.6): # trois battues et un silence
    r=[]
    for i in range(n):
        for j,d in enumerate((0,.115,.21)):
            t=t0+i*pas+d*pas/.46;k=(i+j/3)/n;r.append((sabot(v),t,(g0+(g1-g0)*k)*(1 if j<2 else 1.25),pan0+(pan1-pan0)*k,.1))
    return r
def sabot(v):
    n=int(.13*SR);u=np.arange(n)/SR;b=R.uniform(.93,1.07)*v;x=np.sin(2*np.pi*(78*b*u+20*(1-np.exp(-u*60))/60*4))*np.exp(-u*34)+.55*filt(R.standard_normal(n),300,1700)*np.exp(-u*60)+.2*np.sin(2*np.pi*620*b*u)*np.exp(-u*75);return S(x,.001,.03)
def chaine(T,at,g=1,pan=0):
    n=int(T*SR);x=np.zeros(n);t=0
    while t<T-.1:
        i=int(t*SR);m=min(n-i,5000);u=np.arange(m)/SR;b=R.uniform(.85,1.2)
        x[i:i+m]+=R.uniform(.3,1)*sum(a*np.sin(2*np.pi*f*b*u+f)*np.exp(-u*d) for f,a,d in((1730,1,45),(2890,.8,60),(4310,.6,80),(6120,.4,110)));t+=R.exponential(.05)+.012
    return (S(x),at,g,pan,.3)
def mix(nom,couches,salle=1.2,rev=.2,lufs=-18,maxi=4.2):
    if SEUL and nom not in SEUL:return
    L=[]
    for c in couches:L+=c if isinstance(c,list) else [c]
    maxi=2.93;k=min(1,2.05/max(.01,max(c[1] for c in L)));L=[(x,at*k,g,p,r) for x,at,g,p,r in L] # 3 s au plus : un montage trop long est resserré
    T=min(maxi,max(c[1]+len(c[0])/SR for c in L)+salle*.6);n=int(T*SR);sec=np.zeros((2,n));env_=np.zeros((2,n))
    for x,at,g,pan,r in L:
        i=int(at*SR);x=x[:n-i]*g
        for c,p in((0,np.cos((pan+1)*np.pi/4)),(1,np.sin((pan+1)*np.pi/4))):sec[c,i:i+len(x)]+=x*p*1.4;env_[c,i:i+len(x)]+=x*p*1.4*(rev+r)
    k=int(salle*SR);h=np.stack([filt(R.standard_normal(k),160,4200) for _ in(0,1)])*np.exp(-6.9*np.arange(k)/k);h/=np.sqrt((h**2).sum(1,keepdims=True))
    y=sec+np.stack([fftconvolve(env_[c],h[c])[:n] for c in(0,1)]);y=np.tanh(y/np.abs(y).max()*(2.6 if nom.startswith(('dragon','geant','ogre')) else .9)) # les grosses voix sont poussées : elles restent audibles sur un téléphone;m=int(.6*SR);y[:,-m:]*=np.linspace(1,0,m)**1.5
    def ec(y,sortie,opt):return subprocess.run(['ffmpeg','-hide_banner','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',*opt,*sortie],input=y.T.astype('<f4').tobytes(),capture_output=True)
    l=max(float(v) for v in re.findall(r' M:\s*(-?[\d.]+)',ec(y,['-f','null','-'],['-af','ebur128']).stderr.decode()));y=y*10**((CIBLE-l)/20) # au moment le plus fort;p=np.abs(y).max()
    if p>.86:y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.26*np.tanh((np.abs(y)-.6)/.26)),y)
    q=ec(y,[f'{OUT}/{nom}.mp3'],['-c:a','libmp3lame','-b:a','96k']);assert q.returncode==0,q.stderr[-300:];print(f'{nom:18s}{T:4.1f}s {l:6.1f} pic {p:.2f}')
O='oad_animal_';V='vx_mobs_mc_';W='vx_vl_witch_'
# --- Dragons : fauves et éléphants ralentis, feu, roulement
mix('dragon1',[P(O+'lion_attack1',0,1.1,.6,a=2.5),P(O+'elephant_trained1',.1,.5,.5,hi=1400),P('oad_sp_11',.55,.5,.8),P('fm_bass-rumble-long',0,.35)],1.8,.3)
mix('dragon2',[P('oad_attack_lion3',0,1,.55),P(O+'elephant_attack2',.15,.65,.52,hi=1800),P('oad_thunder_10',.2,.25,.8,d=3)],2,.32)
mix('dragon3',[P(V+'bear_growl.2',0,1,.62,hi=1600),P(V+'bear_attack.2',.5,.8,.55),souffle(2,250,3200,[(0,0),(.5,.6),(1,1),(2,0)],0,1.0,.55),P('4-181563-A-12',1.1,.45,.9,d=2)],1.4,.22)
mix('dragon4',[P(O+'elephant_attack3',0,.9,.5,hi=2200),P('3-233151-A-2',.1,.35,.42),P(O+'lion_attack2',.5,.8,.6,a=3.4),P('fm_boom-hit-medium',0,.4)],1.8,.3)
mix('dragon_feu',[souffle(3,120,2600,[(0,0),(.25,.4),(.6,1),(1.8,.9),(3,0)],11,0,1),P('4-182369-A-12',.5,.7,.85,d=3),P(V+'bear_growl.1',0,.7,.7,hi=1200),P('oad_sp_12',.45,.5,.7)],1.2,.2)
mix('dragon_eau1',[P('3-164593-A-15',0,.8,.6),P('oad_attack_lion2',.25,1,.5,hi=900),P('2-122763-A-29',.7,.5,.55,d=2.2),P('fm_props-splash',1.5,.4,.6)],1.6,.35)
mix('dragon_eau2',[P(V+'bear_growl.3',0,.9,.5,hi=900),P('3-164592-A-15',.7,.7,.55),P(O+'lion_attack2',.8,.8,.52,a=3.4,hi=1500),P('4-182613-A-11',0,.3,.7,d=2.6,caler=False,fi=.4,fo=.8)],1.6,.35)
# --- Serpents : sifflement, sonnette, écailles dans les feuilles
mix('serpent1',[siffle(2.1),P(V+'spider_hurt.1',.05,.35,.7),P('3-94342-A-25',.3,.22,.7,d=1.6,lo=700)],.8,.12,-20)
mix('serpent2',[sonnette(2.3),siffle(1.1,1.2,1,3400,10000,.2),P(V+'spider_hurt.2',1.25,.3,.8)],.8,.12,-20)
mix('serpent3',[siffle(1.5,0,.8,1800,7000,-.2),siffle(1.7,.8,.9,2600,9000,.25),P(V+'bear_growl.2',.1,.6,.55,hi=600),P('oad_Footstep_Grass_Walking',.2,.25,.55,d=1.4,lo=500)],1.2,.2,-19)
mix('serpent4',[siffle(.5,0,1,3500,10000),siffle(.45,.62,.8,3500,10000,.3),siffle(1.5,1.2,1.1,2800,9000,-.1),P(V+'spider_death',1.1,.35,.7,lo=900)],.8,.12,-20)
mix('basilic',[P('5-233160-A-1',0,1,.62),siffle(1.5,1.35,.75,2600,9000)],1.6,.3)
# --- Loups et bêtes
mix('loup1',[P(V+'wolf_growl',0,1,.85),P(V+'wolf_growl',.1,.5,.6,pan=-.3),P(V+'wolf_bark.2',2.1,1.2,.8)],1.2,.18)
mix('loup2',[hurle(1,2.8,0,1,-.2,.3),hurle(.84,2.6,1.0,.45,.6,.7),hurle(1.12,2,1.5,.25,-.7,.9)],2.6,.5,-19,4.6)
mix('loup3',[P('2-117271-A-0',0,1,.78,d=2.4),P(V+'wolf_growl',.2,.7,.75),P(V+'wolf_bark.1',1.5,.9,.7)],1.3,.2)
mix('fauve1',[P(V+'bear_attack.2',0,1,.85),P('oad_attack_lion1',.25,.8,.8)],1.4,.22)
mix('fauve2',[P(V+'bear_growl.2',0,.9,.85,d=1.6),P(V+'bear_attack.1',1.15,1.2,.8),P(V+'bear_death.1',1.6,.8,.75)],1.4,.22)
mix('meute',[P('2-117271-A-0',0,.8,.92,d=2.6,pan=-.4),P('4-199261-A-0',.3,.7,.8,pan=.5,d=2.4),hurle(.95,2.4,.7,.5,0,.5)],2,.4)
mix('chevre1',[P('oad_death_goat_12',0,1,.86,pan=-.1),P('oad_death_goat_15',1.5,.35,.9,pan=.6,rev=.8)],2.2,.35)
mix('chevre2',[P('oad_death_goat_16',0,1,.8),P('oad_Footstep_Rock_Running',.9,.5,1.1,d=1.3)],2,.32)
mix('chat1',[P('3-146972-A-5',0,1,.85),siffle(.6,.5,.35,2500,8000)],1.2,.2)
mix('chat2',[P('4-133047-B-5',0,1,.8,a=1.6,d=2.2)],1.6,.28)
mix('corbeau1',[P('1-75162-A-9',0,1,.72,d=1.9),P('fm_foley-fabric-slide',.5,.4,.7),P('fm_foley-fabric-slide',.85,.4,.65)],1.8,.3)
mix('corbeau2',[P('4-188287-A-9',0,1,.7,d=2),P('5-214869-A-9',.6,.4,.8,d=2,pan=.5,rev=.4)],2,.32)
mix('taureau1',[P('5-194899-C-3',0,1,.68,a=1,d=2.2),P(V+'bear_growl.1',.2,.4,.7)],1.6,.25)
mix('taureau2',[P('1-202111-A-3',0,1,.75,a=2.9,d=1.9),choc('fm_impact-deep-soft',(.4,.95,1.5),.45)],1.6,.25)
mix('baveux1',[P('5-207836-A-29',0,1,.6,d=1.2),P('2-122763-A-29',.7,.8,.5,a=3.7),P(V+'bear_growl.3',.5,.5,.5,hi=700)],1.2,.25)
mix('baveux2',[P('3-133977-A-29',0,.9,.55),P('3-166326-A-15',.3,.35,.6,d=1.5),P('5-207836-A-29',.6,.9,.5,d=1.1),souffle(1.4,300,1600,[(0,0),(.5,1),(1.4,0)],0,1.2,.4)],1.4,.3)
mix('singe1',[P('1-260640-A-2',0,1,1.15,d=1.1),P('4-133047-A-5',.8,.6,1.25,d=1.2,pan=.4)],1.3,.25)
# --- Chevaux
mix('cheval1',[P(O+'horse_attack1',0,1,.88),galop(1.0,4,.5,.2)],1.8,.28)
mix('cheval2',[galop(0,4,.2,.7),P('oad_death_death_horse_11',1.35,1,.88)],1.8,.28)
mix('cheval3',[P(O+'horse_idle2',0,.9,.85),P(O+'horse_attack3',.95,1,.85),[(sabot(.85),t,g,0,.1) for t,g in((2.3,.8),(2.62,.9))]],1.5,.24)
mix('cheval4',[P('oad_thunder_11',0,.35,.9,d=3),P(O+'horse_attack2',.2,1,.8),galop(1.3,3,.7,.3,.42,.85,.2,.8)],2,.32)
mix('cheval_eau',[P(V+'horse_random.1',0,1,.85),P('3-164593-A-15',.9,.7,.7),P('2-122763-A-29',1.2,.4,.6,d=1.6)],1.7,.32)
mix('ane1',[P(V+'donkey_random.1',0,1,.85),P(V+'donkey_random.1',1.35,.9,.8),P(V+'donkey_hurt',2.6,.6,.8)],1.6,.25)
mix('ane2',[P(V+'donkey_random.2',0,1,.85),P(V+'donkey_random.1',1.2,.9,.82)],1.6,.25)
# --- Lutins : rires pointus, pas pressés, coups dans le bois
mix('lutin1',[P('4-164243-A-26',0,1,1.3,d=2.3),P('5-259514-A-26',.9,.4,1.6,d=.9,pan=.6)],1.1,.22,-19)
mix('lutin2',[P('5-259514-A-26',0,1,1.45,a=3,d=2),choc('oad_Footstep_Wood_Running',(1.3,),.7,1.35,d=1.2)],1.1,.22,-19)
mix('lutin3',[P('1-52290-A-30',0,.8,1.3,d=.9),P(W+'laugh',.75,1,1.32,pan=-.3),P('1-51805-D-33',.2,.3,1.2,d=.8,pan=.5)],1.2,.24,-19)
mix('lutin4',[P('oad_Footstep_Wood_Running',0,.7,1.4,d=1.4),P('5-244526-A-26',.7,1,1.35,d=1.5,pan=.3)],1.1,.22,-19)
mix('lutin_eau',[P('3-164594-A-15',0,.6,1.1),P('1-36164-B-26',.35,1,1.35,d=1.5),P('4-188293-A-15',1,.4,1,d=1.5)],1.8,.4,-19)
# --- Fées : chant sans paroles, rire doux, eau
mix('fee1',[voix([(440,.7),(523.3,.55),(493.9,.5),(392,1.3)],0,1,0,.5),P('fm_shimmer-medium-soft',0,.25)],2.8,.45,-20,4.6)
mix('fee2',[P('1-72695-A-26',0,1,.95,d=1.6,rev=.4),P('fm_shimmer-long-sparkle',.2,.3,.8),P('4-188293-A-15',1.2,.35,.9,d=1.8,pan=.4)],2.4,.4,-20)
mix('fee3',[voix([(587.3,.5),(523.3,.5),(440,.6),(466.2,1.3)],.1,1,-.2,.5),voix([(293.7,1),(349.2,1.9)],.1,.4,.3,.6),P('4-188293-A-15',0,.35,.8,d=2.5,pan=.4)],2.8,.45,-20,4.6)
mix('fee4',[P('3-118487-A-26',0,1,.9,d=1.8,rev=.4),P('fm_shimmer-short-bright',0,.25,.7)],2.4,.4,-20)
mix('fee_mer1',[P('5-208810-A-11',0,.8,.8,a=.8,d=3,caler=False,fi=.25,fo=1),voix([(392,.8),(466.2,.7),(440,1.5)],.35,.9,0,.6)],2.6,.45,-19,4.6)
mix('fee_mer2',[P('3-164593-A-15',0,.8,.8),P('1-72695-A-26',.5,.8,.85,d=1.5,rev=.5),P('4-182613-A-11',.2,.45,.8,d=3,caler=False,fi=.5,fo=1)],2.4,.42,-19)
# --- Géants et ogres : pas qui font trembler, voix d'ogre, repas
mix('geant1',[choc('fm_impact-deep-hard',(0,.72,1.44,2.16),1,.75),choc('oad_Footstep_Gravel_Walking',(.03,.75,1.47),.25,.6,d=.35),P(V+'bear_growl.3',1.3,.7,.6)],1.7,.28)
mix('geant2',[P('4-167571-A-26',0,1,.62,d=1.9),P('fm_impact-deep-firm',0,.5,.8)],1.8,.3)
mix('geant3',[P('1-20545-A-28',0,1,.6,d=1),P(V+'bear_attack.1',1.5,1,.62),P('fm_impact-heavy-hard',2.1,.8,.7)],1.6,.26)
mix('geant4',[P('5-263775-A-26',0,1,.58,d=.8),choc('fm_impact-heavy-hard',(1.1,1.75),.9,.7),P(V+'bear_attack.2',1.6,.9,.6)],1.7,.28)
mix('ogre1',[P('5-207836-A-29',0,.9,.62,d=1.1),P('3-133977-A-29',1.35,1.1,.55),P('5-207836-A-29',1.7,1,.6,a=4.3),P(V+'bear_random.3',2.1,.9,.6)],1.3,.22)
mix('ogre2',[P('2-158746-A-2',0,.9,.62,d=1.3),P('3-103401-A-33',1.2,.7,.8,d=.5),P('4-167571-A-26',1.7,.8,.55,d=1.1)],1.5,.25)
# --- Revenants et croque-mitaines
VENT=lambda g=.5,T=3.2:P('5-117773-A-16',0,g,.9,d=T,caler=False,fi=.15,fo=1,lo=90)
mix('spectre1',[VENT(.55),P('3-146964-A-5',.1,1,.55,d=1.9,rev=.6),P('3-146965-A-5',1.3,.5,.45,d=1.2,pan=-.5,rev=.8)],2.6,.45)
mix('spectre2',[P('4-132839-A-33',0,.9,.7,d=1.5,pan=-.4),P('1-18631-A-23',1.2,.9,.62,a=1.4,d=1.2),P('5-51149-A-25',2.2,.7,.8,d=.5)],1.8,.3)
mix('spectre3',[P('1-48298-A-46',0,.9,.6,a=2.8,d=2,rev=.5),VENT(.45),P('3-146965-A-5',.9,.7,.5,d=1.3,pan=.4,rev=.8)],2.8,.4)
mix('spectre4',[P(W+'laugh.2',0,1,.68,rev=.4),VENT(.35)],2.4,.4)
mix('ankou',[[P('1-51805-A-33',t,.8,.62,a=.4,d=.75,pan=p) for t,p in((0,-.4),(1.05,0),(2.1,.4))],[(sabot(.8),t,.7,p,.15) for t,p in((.1,-.4),(.55,-.3),(1.1,-.1),(1.6,.1),(2.1,.2),(2.6,.4))],P('4-150364-A-46',.5,.5,.55,a=2.8,d=1.6,rev=.8)],2.4,.35,-18,4.6)
mix('chasse1',[cor([(293.7,.28),(293.7,.2),(440,.95)],0,.8,-.3,.5),P('2-117271-A-0',.9,.55,.92,d=2.4,pan=.4,rev=.4),galop(.8,5,.2,.6)],2.6,.42,-18,4.6)
mix('chasse2',[galop(0,5,.3,.7,.44),P('4-199261-A-0',.2,.6,.8,d=2.2,pan=-.5,rev=.4),cor([(349.2,.24),(440,.24),(587.3,.9)],1.1,.6,.4,.6),VENT(.4)],2.6,.42,-18,4.6)
mix('chaines1',[chaine(1.3,0,1,-.3),P('oad_Footstep_Wood_Walking',.5,.7,.7,d=1.6),P(V+'bear_growl.3',1.5,.6,.7),chaine(.7,1.9,.7,.4)],1.6,.28)
mix('fouet',[P('fm_whoosh-fast-hard',0,.6,.8),P('fm_impact-heavy-firm',.24,.35,1.9,lo=900),P('fm_whoosh-fast-hard',1.0,.6,.75),P('fm_impact-heavy-firm',1.27,.4,1.7,lo=900),P('5-263775-A-26',1.55,.9,.72,d=.8)],1.6,.3)
mix('lavoir',[[P('3-164593-A-15',t,.5,1.1,d=.4,pan=p) for t,p in((0,-.2),(.62,.1),(1.24,-.1))],[P('fm_foley-wood-touch',t,.9,.6) for t in(.02,.64,1.26)],P('3-146964-A-5',1.3,.7,.62,d=1.4,rev=.8)],2,.35)
mix('noyade',[P('2-122763-A-29',0,.9,.6,d=2),P('3-146965-A-5',.6,.8,.5,d=1.4,hi=900,rev=.6),P('4-182613-A-11',0,.4,.7,d=2.6,caler=False,fi=.3,fo=.9)],2.2,.42)
mix('bucheron',[choc('1-223162-A-25',(0,.7,1.4),1,.75,d=.3),P('3-103401-A-33',1.7,1,.62,d=1.2),P('fm_impact-deep-hard',3.0,.9,.7)],2,.35,-18,4.4)
mix('diable',[P('4-167571-A-26',.2,1,.78,d=1.9),P('4-181563-A-12',0,.5,.8,d=2.8),P('oad_sp_13',0,.7,.75)],2,.34)
mix('hachoir',[P('5-51149-A-25',0,.6,.8,d=.9,pan=-.4),P('fm_mechanical-lock-heavy',.95,.6,.7),P('fm_impact-heavy-hard',1.5,1,1),P('3-103401-A-33',1.55,.6,1.1,d=.35),P('5-263775-A-26',1.9,.7,.8,d=.8)],1.7,.3)
