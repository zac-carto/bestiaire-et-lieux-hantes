# Dessine les ombres de l’apparition surprise (textures/apparition-*.webp). Usage : python construire_apparitions.py textures. Demande numpy, opencv-python, cairocffi.
import numpy as np, cv2, cairocffi as C, sys, math
N=900
def segs(l): # capsules : x1,y1,r1,x2,y2,r2 en millièmes
    return [tuple(v*N/1000 for v in s) for s in l]
def champ(S):
    y,x=np.mgrid[0:N,0:N].astype(np.float32);d=np.full((N,N),1e9,np.float32)
    for x1,y1,r1,x2,y2,r2 in S:
        vx,vy=x2-x1,y2-y1;L=vx*vx+vy*vy+1e-6;t=np.clip(((x-x1)*vx+(y-y1)*vy)/L,0,1)
        q=np.hypot(x-x1-t*vx,y-y1-t*vy)-(r1+(r2-r1)*t);k=26*N/1000;h=np.clip(.5+.5*(q-d)/k,0,1) if d.max()<1e8 else 0*q
        d=q if d.max()>1e8 else q*(1-h)+d*h-k*h*(1-h)
    return d
def surf():
    s=C.ImageSurface(C.FORMAT_ARGB32,N,N);return s,C.Context(s)
def tab(s):return np.frombuffer(s.get_data(),np.uint8).reshape(N,N,4).astype(np.float32)/255
def bruit(n,o,g):
    r=np.random.default_rng(g);a=np.zeros((N,N),np.float32);p=1
    for i in range(o):
        a+=p*cv2.resize(r.random((n*2**i,n*2**i)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC);p*=.55
    return (a-a.min())/(a.max()-a.min())
def croc(c,x,y,l,w,ang,courbe,lum):
    k=N/1000;c.save();c.translate(x*k,y*k);c.rotate(math.radians(ang));l*=k;w*=k
    c.move_to(-w/2,0);c.curve_to(-w*.55,l*.5,courbe*w-w*.1,l*.85,courbe*w,l);c.curve_to(courbe*w+w*.18,l*.75,w*.6,l*.4,w/2,0);c.close_path()
    g=C.LinearGradient(-w/2,0,w/2,0);g.add_color_stop_rgba(0,.12*lum,.05*lum,.04*lum,1);g.add_color_stop_rgba(.55,.80*lum,.68*lum,.55*lum,1);g.add_color_stop_rgba(1,.3*lum,.12*lum,.1*lum,1);c.set_source(g);c.fill();c.restore()
def bete(nom,S,oreilles,gueule,yeux,griffes,graine,poil=1,dents=True):
    R=np.random.default_rng(graine);k=N/1000;d=champ(segs(S));gx=cv2.GaussianBlur(cv2.Sobel(d,cv2.CV_32F,1,0),(0,0),7);gy=cv2.GaussianBlur(cv2.Sobel(d,cv2.CV_32F,0,1),(0,0),7);m=np.hypot(gx,gy)+1e-6;gx/=m;gy/=m
    s,c=surf();c.set_line_cap(C.LINE_CAP_ROUND)
    for o in oreilles:
        c.move_to(o[0]*k,o[1]*k);c.curve_to(*(v*k for v in o[2:8]));c.curve_to(*(v*k for v in o[8:14]));c.close_path();c.set_source_rgba(0,0,0,1);c.fill()
    ys,xs=np.where((d<4)&(d>-34*k));I=R.integers(0,len(ys),int(26000*poil))
    for i in I: # le poil déborde du corps, vers le dehors et vers le bas
        x,y=xs[i],ys[i];L=k*R.uniform(16,52)*(.6+.8*(R.random()<.18));a=math.atan2(gy[y,x]+.55,gx[y,x])+R.normal(0,.33);c.set_line_width(R.uniform(.8,2.6)*k)
        c.set_source_rgba(0,0,0,R.uniform(.5,1));c.move_to(x,y);c.curve_to(x+math.cos(a)*L*.4,y+math.sin(a)*L*.4,x+math.cos(a+.2)*L*.7,y+math.sin(a+.2)*L*.7,x+math.cos(a+.35)*L,y+math.sin(a+.35)*L);c.stroke()
    A=np.maximum(tab(s)[...,3],np.clip(.5-d/2,0,1))
    # lumière rouge qui vient de derrière : le bord s'allume, le milieu reste noir
    bord=np.exp(-np.clip(-d,0,None)/(20*k))*A;n=bruit(9,5,graine);rgb=np.zeros((N,N,3),np.float32);rgb[...,2]=.026+.2*bord*(.35+.9*n)*np.clip(.55-gy*.6,0,1);rgb[...,1]=.018+.035*bord*n;rgb[...,0]=.02+.04*bord*n
    s2,c2=surf()
    if gueule:
        x,y,w,h=gueule;c2.save();c2.translate(x*k,y*k);c2.scale(w*k,h*k);c2.arc(0,0,1,0,7);c2.restore();g=C.RadialGradient(x*k,(y+h*.2)*k,2,x*k,y*k,max(w,h)*k);g.add_color_stop_rgba(0,.01,0,0,1);g.add_color_stop_rgba(.6,.10,.008,.01,1);g.add_color_stop_rgba(1,.25,.03,.03,.95);c2.set_source(g);c2.fill()
        # langue et gencives
        c2.save();c2.translate(x*k,(y+h*.62)*k);c2.scale(w*.5*k,h*.33*k);c2.arc(0,0,1,0,7);c2.restore();c2.set_source_rgba(.24,.03,.035,.9);c2.fill()
        def cd(t,haut):a=math.pi*(1+t) if haut else math.pi*(1-t);return x+w*.9*math.cos(a),y+h*.9*math.sin(a)
        for haut in(1,0):
            for t in np.linspace(.1,.9,9):
                px,py=cd(t,haut);can=abs(abs(t-.5)-.2)<.04;L=h*(.62 if can else R.uniform(.2,.3));croc(c2,px,py,L,w*(.17 if can else .11),(0 if haut else 180)+(t-.5)*(-26 if haut else 26),R.uniform(-.25,.25),R.uniform(.55,.8))
    for gx_,gy_,l,w,a,q in griffes:croc(c2,gx_,gy_,l,w,a,q,.5)
    T=tab(s2);ta=T[...,3:];rgb=rgb*(1-ta)+T[...,:3];A=np.maximum(A,ta[...,0])
    # yeux : deux fentes et leur halo
    e=np.zeros((N,N),np.float32)
    for x,y,r,a in yeux:cv2.ellipse(e,(int(x*k),int(y*k)),(int(r*k),max(2,int(r*.36*k))),a,0,360,1.,-1,cv2.LINE_AA)
    h1,h2=cv2.GaussianBlur(e,(0,0),7*k),cv2.GaussianBlur(e,(0,0),24*k);e=cv2.GaussianBlur(e,(0,0),1.6*k)
    rgb+=e[...,None]*np.array([.25,.62,1.])+h1[...,None]*np.array([.02,.22,.95])*.8+h2[...,None]*np.array([.0,.06,.7])*.9
    grain=np.random.default_rng(1).normal(0,.012,(N,N,1)).astype(np.float32);rgb=np.clip(rgb+grain,0,1)
    # le bas se perd dans la brume ; léger flou de vitesse, plus fort loin de la gueule
    yy,xx=np.mgrid[0:N,0:N]/N;A=A*np.clip((1.0-yy)/.16+ (bruit(5,4,graine+3)-.5)*1.1,0,1)*np.clip(np.minimum(xx,1-xx)/.05,0,1)
    P=np.dstack([rgb*A[...,None],A]).astype(np.float32);cx,cy=yeux and (sum(q[0] for q in yeux)/len(yeux)*k,(sum(q[1] for q in yeux)/len(yeux)+90)*k) or (N/2,N/2)
    acc=sum(cv2.warpAffine(P,np.float32([[z,0,cx*(1-z)],[0,z,cy*(1-z)]]),(N,N)) for z in np.linspace(1,1.07,14))/14;w=np.clip(np.hypot(xx*N-cx,yy*N-cy)/(420*k)-.25,0,1)[...,None];P=P*(1-w)+acc*w
    a=np.clip(P[...,3:],1e-4,1);o=np.dstack([np.clip(P[...,:3]/a,0,1),P[...,3:]]);cv2.imwrite(f'{sys.argv[1]}/apparition-{nom}.webp',(o*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
bete('loup',[(500,330,120,500,430,105),(500,300,95,500,380,120),(400,400,60,440,470,60),(600,400,60,560,470,60),(500,540,190,500,900,300),(330,560,130,250,760,150),(670,560,130,750,760,150)],
 [(385,290,330,210,330,130,352,95,400,150,440,200,460,240),(615,290,670,210,670,130,648,95,600,150,560,200,540,240)],(500,482,92,96),[(438,335,30,22),(562,335,30,-22)],
 [],7)
bete('cornu',[(500,300,92,500,460,78),(430,340,52,470,440,50),(570,340,52,530,440,50),(500,560,170,500,900,300),(320,570,150,230,820,170),(680,570,150,770,820,170)],
 [(420,250,330,215,215,190,190,40,225,140,330,165,468,215),(580,250,670,215,785,190,810,40,775,140,670,165,532,215)],(500,492,58,74),[(448,345,25,28),(552,345,25,-28)],[],11)
bete('rampant',[(500,470,130,500,560,110),(410,520,60,450,600,55),(590,520,60,550,600,55),(500,330,170,500,420,150),(300,330,110,180,520,75),(700,330,110,820,520,75),(180,520,66,120,760,46),(820,520,66,880,760,46),(420,200,120,580,200,120)],
 [(400,425,350,360,335,300,340,262,390,300,430,340,452,380),(600,425,650,360,665,300,660,262,610,300,570,340,548,380)],(500,610,84,92),[(436,470,31,20),(564,470,31,-20)],
 [(70,770,120,22,14,.9),(100,790,135,24,5,.5),(135,792,135,24,-5,-.5),(166,772,115,21,-15,-.9),(930,770,120,22,-14,-.9),(900,790,135,24,-5,-.5),(865,792,135,24,5,.5),(834,772,115,21,15,.9)],23)
