# Fabrique les sons des lieux hantés et les petits bruitages de la carte.
# Usage : python composer_lieux.py dossier_des_prises dossier_de_sortie
# Prises : voir CREDITS.txt (Freesound, CC0, reprises du corpus ESC-50). Demande numpy, scipy et ffmpeg.
import sys, os, re, glob, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfiltfilt
SRC, OUT = sys.argv[1], sys.argv[2]; SR = 44100; R = np.random.default_rng(12); memo = {}

def filt(x, lo=0, hi=0):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def finir(x, fi=.01, fo=.1):
    x = np.array(x, float); m, k = min(int(fi*SR), len(x)//2), min(int(fo*SR), len(x)//2)
    x[:m] *= np.linspace(0, 1, m); x[-k:] *= np.linspace(1, 0, k)**1.5
    return x/(np.sqrt(np.convolve(x**2, np.ones(2205)/2205, 'same').max())+1e-9)*.25
def P(f, at=0, g=1, v=1, a=0, d=None, lo=30, hi=0, pan=0, rev=0, fi=.01, fo=.15, caler=True):
    """Une prise : v = vitesse (0.5 : deux fois plus lent et grave), a et d = début et durée dans la source."""
    if f not in memo:
        c = glob.glob(f'{SRC}/{f}.*')[0]
        memo[f] = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', c, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    x = memo[f][int(a*SR):][:int(d*SR) if d else None]
    if caler:
        e = np.convolve(np.abs(x), np.ones(441)/441, 'same'); x = x[max(0, int(np.argmax(e > e.max()*.14))-300):]
    n = int(len(x)/v); x = np.interp(np.arange(n)*v, np.arange(len(x)), x)
    return finir(filt(x-x.mean(), lo, hi), fi, fo), at, g, pan, rev
def U(T): return np.arange(int(T*SR))/SR
def souffle(T, lo, hi, pts, at=0, g=1, pan=0, rev=0):
    t, y = zip(*pts); u = U(T); x = filt(R.standard_normal(len(u)), lo, hi)*np.interp(u, t, y)
    return finir(x*np.interp(u, np.arange(0, T+.2, .12), 1+.4*R.standard_normal(len(np.arange(0, T+.2, .12)))).clip(.2, 2)), at, g, pan, rev
def chouette(at=0, g=1, h=1, pan=0, rev=.6):  # hulotte : une note, un silence, un trille qui tremble
    x = np.zeros(int(2.1*SR))
    for t, d, trem in ((0, .42, 0), (.95, 1.05, 11)):
        u = U(d); f = h*(395+38*np.sin(np.pi*u/d)); y = np.sin(2*np.pi*np.cumsum(f)/SR)+.12*np.sin(4*np.pi*np.cumsum(f)/SR)
        y *= np.sin(np.pi*np.clip(u/d, 0, 1))**.6*(1-(.45*(.5+.5*np.sin(2*np.pi*trem*u)) if trem else 0)); i = int(t*SR); x[i:i+len(y)] += y
    return finir(x), at, g, pan, rev
def goutte(at, h=900, g=1, pan=0, rev=1):
    u = U(.16); return finir(np.sin(2*np.pi*(h*u+h*.9*u**2*3))*np.exp(-u*32), .002, .03), at, g, pan, rev
def gronde(T, at=0, g=1, f=46):  # la terre qui bouge
    u = U(T); x = filt(R.standard_normal(len(u)), 28, 130)*np.sin(np.pi*u/T)**.8+.25*np.sin(2*np.pi*f*u)*np.sin(np.pi*u/T); return finir(x, .1, .4), at, g, 0, .1
def pierre(at, g=1, h=1, pan=0):  # caillou qui roule
    u = U(.12); x = sum(np.sin(2*np.pi*k*h*u+k)*np.exp(-u*a) for k, a in ((640, 60), (1130, 80), (1870, 110)))+.7*filt(R.standard_normal(len(u)), 500, 5000)*np.exp(-u*90); return finir(x, .001, .03), at, g, pan, .4
def cloche(at, h=220, T=2.6, g=1, pan=0, rev=.4):
    u = U(T); return finir(sum(a*np.sin(2*np.pi*h*r*u+p)*np.exp(-u*d) for r, a, d, p in ((.5, .5, 1, 0), (1, 1, 1.5, 1), (1.19, .55, 2, 2), (1.5, .4, 2.6, 0), (2, .6, 3, 1), (2.74, .3, 5, 0), (5.4, .12, 9, 2))), .002, .3), at, g, pan, rev
def choeur(T, notes, at=0, g=1, rev=.8):  # moines sans paroles
    u = U(T); x = np.zeros(len(u))
    for n in notes:
        for det in (-.006, 0, .007):
            q = 2*np.pi*n*(1+det)*u+.12*np.sin(2*np.pi*4.6*u+n)
            for k in range(1, 12): x += (np.exp(-((k*n-520)/190)**2)+.5*np.exp(-((k*n-900)/170)**2)+.2*(k == 1))*np.sin(k*q+k*k)
    return finir(filt(x, 80, 2200)*np.sin(np.pi*u/T)**.7, .2, .5), at, g, 0, rev
def mix(nom, couches, salle=2, rev=.3, cible=-19, maxi=2.95):
    n = int(maxi*SR); sec = np.zeros((2, n)); env = np.zeros((2, n))
    for x, at, g, pan, r in couches:
        i = int(at*SR); x = x[:max(0, n-i)]*g
        for c, p in ((0, np.cos((pan+1)*np.pi/4)), (1, np.sin((pan+1)*np.pi/4))): sec[c, i:i+len(x)] += x*p*1.4; env[c, i:i+len(x)] += x*p*1.4*(rev+r)
    k = int(salle*SR); h = np.stack([filt(R.standard_normal(k), 160, 4200) for _ in (0, 1)])*np.exp(-6.9*np.arange(k)/k); h /= np.sqrt((h**2).sum(1, keepdims=True))
    y = sec+np.stack([fftconvolve(env[c], h[c])[:n] for c in (0, 1)]); y = np.tanh(y/np.abs(y).max()*1.1)
    a = np.abs(y).max(0); fin = min(n, len(a)-int(np.argmax(a[::-1] > .004))+400); y = y[:, :fin]; m = min(int(.5*SR), fin//3); y[:, -m:] *= np.linspace(1, 0, m)**1.5
    ec = lambda z, opt: subprocess.run(['ffmpeg', '-hide_banner', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', *opt], input=z.T.astype('<f4').tobytes(), capture_output=True)
    pad = np.pad(y, ((0, 0), (0, max(0, SR-y.shape[1])))); l = max(float(v) for v in re.findall(r' M:\s*(-?[\d.]+)', ec(pad, ['-af', 'ebur128', '-f', 'null', '-']).stderr.decode()))
    y = y*10**((cible-l)/20); p = np.abs(y).max(); y = np.where(np.abs(y) > .6, np.sign(y)*(.6+.26*np.tanh((np.abs(y)-.6)/.26)), y) if p > .86 else y
    q = ec(y, ['-c:a', 'libmp3lame', '-b:a', '96k', f'{OUT}/{nom}.mp3']); assert q.returncode == 0, q.stderr[-300:]; print(f'{nom:16s}{y.shape[1]/SR:4.1f} s  {l:6.1f}  pic {np.abs(y).max():.2f}')

VENT = lambda g=.5, v=.9: P('5-117773-A-16', 0, g, v, d=3, caler=False, fi=.3, fo=1, lo=90)
FEUILLES = '3-94342-A-25'
# --- Châteaux : la porte, l'escalier, les couloirs
mix('chateau1', [P('4-132839-A-33', .1, 1, .62, d=1.6, pan=-.3, rev=.3), P('1-223162-A-25', 1.9, .8, .6, d=.35, pan=.3, rev=.8), VENT(.3)], 2.6, .4)
mix('chateau2', [P('5-51149-A-25', 0, .8, .72, d=1.5, pan=-.5, rev=.3), P('1-51805-A-33', 1.35, .9, .55, d=.9, pan=.2, rev=.5), VENT(.35)], 2.6, .4)
mix('chateau3', [P('1-52290-A-30', .1, 1.1, .55, d=.7, rev=.7), P('3-146964-A-5', .9, .55, .5, d=1.1, rev=1, hi=1200), VENT(.45)], 3, .5)
# --- Abbayes, églises, cimetières : cloches et voix graves
mix('sacre1', [cloche(0, 196, 2.9), cloche(1.25, 185, 1.7, .6, .4), VENT(.18)], 3, .4)
mix('sacre2', [choeur(2.9, (98, 146.8, 196)), cloche(.1, 98, 2.8, .5), P('4-188287-A-9', 1.5, .25, .8, d=1, pan=.6, rev=.8)], 3.2, .5)
mix('sacre3', [P('1-48298-A-46', 0, .9, .62, a=2.8, d=1.8, rev=.5), choeur(2.4, (110, 130.8), .5, .6)], 3, .4)
# --- Forêts : chouette, pas dans les feuilles, branches
mix('foret1', [chouette(.2, 1, 1, -.4), VENT(.35), P(FEUILLES, .9, .25, .8, d=1.6, pan=.4, lo=500)], 2.4, .3)
mix('foret2', [P(FEUILLES, 0, .8, .8, d=2.4, lo=250), P('1-223162-A-25', 1.7, .5, 1.7, d=.2, lo=700, pan=.5, rev=.5), chouette(.8, .35, .86, .6, 1)], 2, .28)
mix('foret3', [P('1-75162-A-9', .1, .8, .75, d=1.6, pan=.3, rev=.5), VENT(.55, .8), P('1-51805-D-33', 1.2, .5, .5, d=.8, pan=-.5, rev=.5)], 2.4, .32)
# --- Lacs, fontaines, mer : gouttes, remous
mix('eau1', [goutte(.05), goutte(.62, 720, .8, .5), goutte(.98, 1050, .6, -.5), goutte(1.7, 640, .9, .2), P('2-122763-A-29', 1, .35, .5, d=1, hi=900)], 3.2, .6)
mix('eau2', [P('2-122763-A-29', 0, .9, .5, d=1.3, hi=1400), P('3-164593-A-15', 1.1, .7, .65, rev=.5), goutte(2.1, 800, .5, .4)], 2.6, .45)
mix('eau3', [P('4-182613-A-11', 0, .9, .8, d=2.3, caler=False, fi=.3, fo=.9), P('3-146964-A-5', .7, .4, .48, d=1.1, rev=1, hi=1000), P('3-166326-A-15', .2, .3, .8, d=2)], 2.6, .4)
# --- Rochers, grottes, montagnes : la terre gronde, un caillou roule
mix('pierre1', [gronde(2.8), *[pierre(t, g, h, p) for t, g, h, p in ((.5, .9, 1, -.5), (.72, .7, 1.2, -.3), (.9, .8, .9, -.1), (1.04, .5, 1.3, .1), (1.16, .45, 1.1, .3), (1.27, .3, 1.35, .5))]], 2.6, .4)
mix('pierre2', [souffle(2.8, 180, 900, [(0, 0), (.8, 1), (1.8, .7), (2.8, 0)], 0, .9), goutte(.9, 760, .7, .4), goutte(2, 900, .5, -.4), gronde(2.4, .2, .5)], 3.2, .55)
mix('pierre3', [P('1-223162-A-25', .1, .9, .5, d=.5, hi=900, rev=.6), gronde(2.4, .2, .9, 40), pierre(1.2, .6, .8, .4), pierre(1.42, .4, 1.1, .55), VENT(.3)], 2.8, .45)
# --- Rues, ponts, maisons : on marche derrière vous, on frappe
mix('ville1', [*[P('1-223162-A-25', t, g, .95, d=.22, pan=p, rev=.4) for t, g, p in ((0, .45, -.7), (.52, .6, -.4), (1.04, .8, -.1), (1.56, 1, .2))], P('1-18631-A-23', 1.9, .6, .7, a=1.4, d=.8, pan=.3)], 1.6, .3)
mix('ville2', [P('1-52290-A-30', 0, 1, .8, d=.9), P('4-132839-A-33', 1.1, .9, .7, d=1.3, pan=.3)], 1.6, .3)
mix('ville3', [cloche(0, 330, 2, .6, -.4), P('5-51149-A-25', .7, .8, .9, d=1.1, pan=.3, rev=.3), P('1-51805-A-33', 1.9, .7, .7, d=.6)], 2.2, .35)
# --- Figures de légende : orgue de l'Opéra, cloches de Notre-Dame, pas du Louvre
def orgue(T, notes, at=0, g=1):
    u = U(T); return finir(sum(np.sin(2*np.pi*n*k*u+k)/k**1.1 for n in notes for k in (1, 2, 3, 4, 6, 8))*np.minimum(u/.03, 1), .02, .5), at, g, 0, .6
mix('orgue', [orgue(.38, (293.7, 146.8, 73.4)), orgue(.3, (277.2, 138.6, 69.3), .4), orgue(2, (146.8, 174.6, 207.7, 246.9, 73.4), .75, 1.1)], 3, .5)
mix('bourdon', [cloche(0, 185, 2.9, 1), cloche(.75, 220, 2.1, .8, -.4), cloche(1.5, 185, 1.4, .8, .4), VENT(.2)], 3, .35)
mix('louvre', [*[P('1-223162-A-25', t, .8, .7, d=.3, pan=p, rev=1) for t, p in ((.1, -.6), (.8, 0), (1.5, .6))], choeur(2.4, (92.5, 98), .4, .5)], 3.2, .6)
# --- Petits bruitages de la carte (très courts et discrets)
def tac(at, h, g=1, d=70):
    u = U(.09); return finir(np.sin(2*np.pi*h*u)*np.exp(-u*d)+.5*filt(R.standard_normal(len(u)), 900, 6000)*np.exp(-u*160), .001, .02), at, g, 0, .15
u = U(.32); page = filt(R.standard_normal(len(u)), 1400, 7000)*(np.sin(np.pi*np.clip(u/.2, 0, 1))**2+.5*np.exp(-((u-.22)/.03)**2))
mix('clic', [tac(0, 420)], .4, .12, -30, .4)
mix('page', [(finir(page, .01, .06), 0, 1, 0, .1)], .5, .12, -27, .6)
mix('departement', [tac(0, 150, 1, 30), (finir(np.sin(2*np.pi*(74*U(.5)+16*(1-np.exp(-U(.5)*28))/28*4))*np.exp(-U(.5)*9), .002, .2), 0, 1, 0, .4), souffle(.5, 300, 1600, [(0, 0), (.08, 1), (.5, 0)], .02, .4)], 1.2, .35, -24, 1.1)
mix('fermer', [tac(0, 230, 1, 45), tac(.07, 170, .7, 45)], .5, .15, -28, .5)
mix('famille', [tac(0, 330, .8), (finir(np.sin(2*np.pi*660*U(.25))*np.exp(-U(.25)*16), .002, .08), .02, .5, 0, .5)], .9, .3, -29, .7)
