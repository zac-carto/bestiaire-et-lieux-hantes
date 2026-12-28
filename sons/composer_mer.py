# Fabrique les sons de la mer : monstres, baleines, tentacules, navires, îles, et le cri de l'apparition surprise.
# Usage : python composer_mer.py dossier_des_prises dossier_de_sortie [noms...]
# Reprend les outils de composer_cris.py. Les voix, souffles, bulles, cornes et cloches sont fabriqués ici ; les prises sont dans CREDITS.txt.
import pathlib
exec(pathlib.Path(__file__).with_name('composer_cris.py').read_text('utf8').split("O='oad_animal_'")[0])
def U(T):return np.arange(int(T*SR))/SR
def courbe(u,pts):
    t,y=zip(*pts);f=np.interp(u,t,y);k=2205;return np.convolve(np.pad(f,k,'edge'),np.ones(2*k+1)/(2*k+1),'valid')
def voix_mer(T,f,vol,form,at=0,g=1,pan=0,rev=.5,rauque=0,vib=.012,souffle_=.15,n=26):
    """Une bête : hauteur (f), force (vol), résonances (form : fréquence, largeur, poids) ; rauque = battement de la gorge."""
    u=U(T);h=courbe(u,f)*(1+vib*np.sin(2*np.pi*4.3*u+R.random()*6)+.01*np.interp(u,np.arange(0,T+.1,.05),R.standard_normal(len(np.arange(0,T+.1,.05)))));q=2*np.pi*np.cumsum(h)/SR
    x=np.zeros(len(u))
    for k in range(1,n):
        a=sum(w*np.exp(-((k*h-c)/b)**2) for c,b,w in form)+.12/k;x+=a*np.sin(k*q+k*k*.7)*(k*h<9000)
    if rauque:r=27+9*np.sin(u*2.1);x*=1-rauque*(.5+.5*np.sin(2*np.pi*np.cumsum(r)/SR))**2
    b=filt(R.standard_normal(len(u)),form[0][0]*.6,form[-1][0]*1.6);x=x/(np.abs(x).max()+1e-9)+souffle_*b/(np.abs(b).max())*2
    return (S(x*courbe(u,vol),.02,.2),at,g,pan,rev)
GUEULE=[(320,130,1),(760,220,.7),(1500,400,.35)];CREUX=[(240,90,1),(520,150,.6),(1100,300,.25)];CRI=[(900,300,1),(1900,500,.8),(3200,700,.5)]
def bulles(T,at=0,g=1,dens=16,pan=0,h=1):
    x=np.zeros(int(T*SR)+4000);t=0
    while t<T:
        d=R.uniform(.03,.11);u=U(d);f=R.uniform(260,900)*h;b=np.sin(2*np.pi*(f*u+f*3.2*u**2))*np.sin(np.pi*u/d)**.7*R.uniform(.3,1);i=int(t*SR);b=b[:len(x)-i];x[i:i+len(b)]+=b;t+=R.exponential(1/dens)
    return (S(x,.02,.2),at,g,pan,.3)
def cloche(f,at=0,g=1,T=2.6,pan=0,rev=.7,hi=0): # une cloche ; hi : entendue sous l'eau
    u=U(T);x=sum(a*np.sin(2*np.pi*f*r*u+r)*np.exp(-u*d) for r,a,d in((.5,.5,.9),(1,1,1.3),(1.19,.7,1.6),(1.5,.4,2),(2,.7,2.4),(2.74,.4,3.6),(3.76,.25,5)));return (S(x,.002,.3,0,hi),at,g,pan,rev)
def corne(f,T,at=0,g=1,pan=0,rev=.6): # corne de brume
    u=U(T);x=sum(np.sin(2*np.pi*f*k*u+k)/k**.55*np.exp(-((k*f-480)/600)**2) for k in range(1,16));x+=.6*sum(np.sin(2*np.pi*f*1.012*k*u)/k**.6*np.exp(-((k*f-480)/600)**2) for k in range(1,12))
    return (S(x*courbe(u,[(0,0),(.12,1),(T-.35,.9),(T,0)]),.03,.25),at,g,pan,rev)
def mouette(at,g=1,pan=0,h=1):
    r=[]
    for i in range(4):
        d=.26-.02*i;r.append(voix_mer(d,[(0,820*h),(.06,1450*h),(d,900*h)],[(0,0),(.04,1),(d*.7,.8),(d,0)],[(2400,900,1),(3900,900,.6)],at+i*.33,g*(1-.15*i),pan,.7,n=8,souffle_=.05))
    return r
def glace(T,at=0,g=1): # la banquise qui travaille
    x=np.zeros(int(T*SR));t=.05
    while t<T-.3:
        d=R.uniform(.08,.35);u=U(d);f=R.uniform(500,2600);b=(np.sin(2*np.pi*(f*np.exp(-u*9)+90)*u)+.7*filt(R.standard_normal(len(u)),800,6000))*np.exp(-u*R.uniform(14,38))*R.uniform(.3,1);i=int(t*SR);b=b[:len(x)-i];x[i:i+len(b)]+=b;t+=R.exponential(.22)
    return (S(x,.001,.2),at,g,0,.5)
def gronde(T,at=0,g=1):u=U(T);return (S(filt(R.standard_normal(len(u)),35,190)*np.sin(np.pi*u/T)**.7,.1,.4),at,g,0,.1)
MER=lambda g=.5,at=0,T=3.2,v=.85,pan=0:P('4-182613-A-11',at,g,v,d=T,caler=False,fi=.35,fo=.9,pan=pan)
HOULE=lambda g=.5,at=0,T=3.2:P('5-208810-A-11',at,g,.8,a=.6,d=T,caler=False,fi=.3,fo=.9)
JAILLIT=lambda at=0,g=.8,v=.7:P('3-164592-A-15',at,g,v,d=1.4)
VENT=lambda g=.5,T=3.4:P('5-117773-A-16',0,g,.9,d=T,caler=False,fi=.15,fo=1,lo=120)
CRAQUE=lambda at,g=.8,v=.55,pan=0,a=0:P('4-132839-A-33',at,g,v,a=a,d=1.3,pan=pan,rev=.3)
GOND=lambda at,g=.8,v=.45,pan=0:P('1-51805-A-33',at,g,v,a=.4,d=.8,pan=pan,rev=.3)
# --- Serpents de mer : l'eau s'ouvre, un cri long, un sifflement qui replonge
mix('serpent_mer1',[JAILLIT(0,.7),voix_mer(1.9,[(0,120),(.4,260),(1.1,210),(1.9,95)],[(0,0),(.15,1),(1.3,.9),(1.9,0)],CRI,.35,1,rauque=.55),siffle(1.1,1.6,.6,1800,6500,.3),MER(.35)],1.8,.35)
mix('serpent_mer2',[MER(.5),siffle(1.4,.15,.8,1500,6000,-.4),voix_mer(1.6,[(0,190),(.5,130),(1.6,70)],[(0,0),(.1,1),(1.6,0)],GUEULE,.9,1,rauque=.75),JAILLIT(1.9,.7,.6)],1.8,.35)
mix('serpent_mer3',[voix_mer(2.3,[(0,85),(.7,150),(1.2,310),(2.3,130)],[(0,0),(.5,.6),(1.2,1),(2.3,0)],CRI,.1,1,rauque=.4),HOULE(.5),JAILLIT(1.7,.8,.55)],2.2,.45)
# --- Bêtes des lacs : des bulles, puis un appel sourd dans la brume
mix('lac1',[bulles(1.4,0,.8,20),voix_mer(1.8,[(0,70),(.6,118),(1.8,62)],[(0,0),(.4,1),(1.2,.8),(1.8,0)],GUEULE,.8,1,rauque=.35),P('3-164593-A-15',2.0,.4,.6)],2.4,.45)
mix('lac2',[voix_mer(1.1,[(0,165),(.3,215),(1.1,110)],[(0,0),(.12,1),(1.1,0)],CREUX,.1,1,-.3,.9),voix_mer(1.1,[(0,150),(.3,190),(1.1,96)],[(0,0),(.12,1),(1.1,0)],CREUX,1.35,.5,.5,1.2),bulles(2.4,.2,.35,9,h=.7)],2.8,.5)
mix('lac3',[JAILLIT(0,1,.6),voix_mer(1.3,[(0,95),(.2,150),(1.3,58)],[(0,0),(.06,1),(.8,.8),(1.3,0)],GUEULE,.45,1,rauque=.85),bulles(1.2,1.6,.6,24,h=.6)],1.6,.32)
# --- Baleines
mix('baleine1',[voix_mer(2.6,[(0,190),(.8,420),(1.5,350),(2.6,520)],[(0,0),(.4,1),(2,.8),(2.6,0)],[(520,240,1),(1050,300,.4)],.1,1,-.2,1.1,vib=.02,souffle_=.03,n=9),gronde(2.4,.2,.35)],2.9,.6)
mix('baleine2',[voix_mer(1.3,[(0,560),(.5,300),(1.3,240)],[(0,0),(.2,1),(1.3,0)],[(480,260,1),(1200,300,.35)],0,1,.3,1.1,vib=.025,souffle_=.03,n=9),voix_mer(1.5,[(0,210),(.9,640),(1.5,700)],[(0,0),(.3,.8),(1.1,1),(1.5,0)],[(600,300,1)],1.3,.7,-.4,1.2,souffle_=.03,n=7),bulles(1.5,.8,.2,7)],2.9,.6)
mix('baleine_seule',[voix_mer(1.0,[(0,208),(1,206)],[(0,0),(.2,1),(.75,.9),(1,0)],[(210,70,1),(416,90,.55),(640,90,.3)],.05,1,0,1.3,vib=.004,souffle_=.01,n=6),voix_mer(1.3,[(0,208),(1.3,200)],[(0,0),(.2,1),(.9,.9),(1.3,0)],[(210,70,1),(416,90,.55),(640,90,.3)],1.4,.7,0,1.5,vib=.004,souffle_=.01,n=6),gronde(2.8,0,.25)],2.9,.65)
# --- Tentacules : ventouses, coque qui cède, souffle énorme
mix('kraken1',[[P('5-207836-A-29',t,.8,v,d=.5,pan=p) for t,v,p in((0,.5,-.5),(.38,.42,.4),(.7,.46,-.1))],CRAQUE(.7,.8,.42),voix_mer(1.7,[(0,52),(.6,84),(1.7,44)],[(0,0),(.3,1),(1.7,0)],GUEULE,.9,1,rauque=.8),MER(.35)],1.6,.32)
mix('kraken2',[bulles(1.1,0,.7,30,h=.5),CRAQUE(.35,.7,.36,-.3),P('2-122763-A-29',.8,.8,.42,d=1.6),voix_mer(1.4,[(0,60),(.4,100),(1.4,42)],[(0,0),(.2,1),(1.4,0)],GUEULE,1.3,1,rauque=.6),JAILLIT(1.5,.7,.5)],1.7,.34)
# --- Hommes-poissons : une voix noyée
mix('ondin1',[voix_mer(1.2,[(0,150),(.3,205),(.7,140),(1.2,170)],[(0,0),(.1,1),(.45,.3),(.65,1),(1.2,0)],[(520,130,1),(980,160,.7),(2300,300,.2)],.1,1,0,.4,rauque=.8),bulles(1.3,.1,.8,26),P('3-164593-A-15',1.3,.8,.8)],1.6,.3)
mix('ondin2',[P('3-164593-A-15',0,.8,.85),bulles(.8,.5,.6,22,h=1.3),voix_mer(1.3,[(0,260),(.5,190),(1.3,150)],[(0,0),(.15,1),(1.3,0)],[(420,120,1),(860,160,.7)],.9,1,.2,.8,rauque=.5)],1.9,.38)
# --- Navires : bois qui travaille, cloche de bord, corne dans la brume, équipage
mix('navire1',[MER(.55),CRAQUE(.1,.9,.5,-.4),cloche(980,.9,.6,1.8,.4),cloche(980,1.3,.45,1.6,.4),GOND(1.8,.8,.42,.2)],2.2,.38)
mix('navire2',[corne(98,1.6,.05,1,-.2,1),HOULE(.5),CRAQUE(1.5,.8,.44,.4),corne(98,.8,2.2,.3,.6,1.5)],2.8,.5)
mix('navire3',[VENT(.8),[voix_mer(1.1+.2*i,[(0,f),(.5,f*1.1),(1.3,f*.85)],[(0,0),(.4,1),(1.1,0)],[(480,140,1),(900,180,.5)],.3+.35*i,.45,p,1.3,souffle_=.4) for i,(f,p) in enumerate(((120,-.6),(150,.5),(101,0),(178,-.2)))],GOND(.2,.7,.5,-.3),CRAQUE(1.7,.7,.48,.3)],2.8,.45)
mix('navire4',[GOND(0,.9,.38,-.4),GOND(.75,.8,.42,.4),bulles(1.4,1.3,.9,24,h=.55),gronde(2.2,.6,.8),MER(.4)],2.2,.4)
mix('navire_feu',[P('4-181563-A-12',0,.9,.8,d=3),souffle(2.8,140,2200,[(0,0),(.4,.6),(1,1),(2.8,0)],9,0,.7),CRAQUE(.6,.9,.45,.3),cloche(860,1.3,.5,1.5,-.4),MER(.35)],1.8,.3)
# --- Îles et terres englouties : ressac, cloche sous l'eau, mouettes, terre qui s'enfonce, banquise
mix('ile1',[HOULE(.8),cloche(262,.35,.9,2.6,.1,1,1500),cloche(262,1.7,.6,1.6,.1,1.2,1200),bulles(1.8,.8,.2,8)],2.8,.5)
mix('ile2',[MER(.8),mouette(.3,.7,-.5),mouette(1.35,.35,.6,.9),VENT(.35)],2.2,.4)
mix('ile3',[gronde(2.6,0,1.1),[choc_ for choc_ in (P('3-164592-A-15',.7,.8,.5,d=1.4),P('3-164592-A-15',1.5,.8,.42,d=1.4,pan=.4))],bulles(1.5,1.4,.6,26,h=.5),MER(.5)],2,.36)
mix('banquise',[VENT(.9),glace(2.6,.1,.9),gronde(2,.6,.6)],2.6,.42)
# --- Les Soufflaculs : trois coups de soufflet, un ricanement
mix('soufflet',[souffle(.5,250,2600,[(0,0),(.08,1),(.3,.6),(.5,0)],0,t,.9,p,.2) for t,p in((0,-.4),(.62,.1),(1.24,.4))]+[GOND(t,.35,.9) for t in(.45,1.07)]+[voix_mer(.14,[(0,340-20*i),(.14,250)],[(0,0),(.02,1),(.14,0)],[(700,200,1),(1500,300,.6)],1.85+i*.19,.7,.2,.5,n=9) for i in range(5)],1.4,.25)
# --- L'apparition : un choc, un cri strident de bête, rien avant
CIBLE=-11
def strident(T,at,g,f,pan):return voix_mer(T,[(0,f*.6),(.07,f),(.35,f*1.12),(T,f*.45)],[(0,0),(.015,1),(.5,.9),(T,0)],[(1300,500,1),(2600,700,.9),(4200,900,.6)],at,g,pan,.25,rauque=.6,vib=.03,souffle_=.6)
for n_,a_ in(('apparition1',520),('apparition2',410)):
    mix(n_,[souffle(.5,60,7000,[(0,1),(.06,.8),(.5,0)],0,0,1.1),gronde(1.2,0,1.2),strident(1.15,.01,1,a_,-.3),strident(1.05,.02,.9,a_*1.06,.3),strident(1.0,.03,.7,a_*1.49,0),voix_mer(1.3,[(0,130),(.2,95),(1.3,48)],[(0,1),(.7,.9),(1.3,0)],GUEULE,.02,1.1,0,.2,rauque=.9)],1.1,.16)
