/* Portraits animés : une œuvre et sa carte de profondeur, mises en mouvement par la carte graphique.
   Relief qui bouge, respiration, brume selon la distance, lueurs vacillantes, cendres. */
const Portrait = (() => {
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;uniform sampler2D img,prof;uniform float t,app,graine;uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float cendre(vec2 p,float e,float vit){p*=e;p.y+=t*vit;p.x+=sin(t*.3+p.y*.7)*.35;vec2 c=floor(p);float r=h(c+graine);vec2 q=fract(p)-.5-.32*vec2(sin(r*40.),cos(r*70.));return step(.82,r)*smoothstep(.055,.0,length(q))*(.5+.5*sin(t*(1.+r*3.)+r*30.));}
void main(){
  vec2 uv=(v-.5)*.93+.5;
  vec2 dep=vec2(sin(t*.31),.55*cos(t*.23))*.5+m;
  vec2 p=uv;
  for(int i=0;i<7;i++)p=uv+dep*.034*(texture2D(prof,p).r-.45);
  float d=texture2D(prof,p).r,pres=smoothstep(.42,.8,d);
  p-=(p-vec2(.5,.62))*pres*(.011+.011*sin(t*1.25));
  p.x+=pres*.0016*sin(p.y*16.-t*1.7);
  vec3 c=texture2D(img,p).rgb;d=texture2D(prof,p).r;
  float vac=.86+.2*n(vec2(t*2.1,graine))+.07*n(vec2(t*9.,3.));
  float chaud=smoothstep(.36,.62,c.r-c.b)*smoothstep(.45,.8,c.r);
  c*=vac;c+=c*chaud*(.55+.75*sin(t*2.3+graine)*n(vec2(t*1.4,9.)));
  float loin=1.-smoothstep(.15,.75,d);
  float b1=fbm(vec2(uv.x*2.2-t*.045,uv.y*3.1+graine)),b2=fbm(vec2(uv.x*3.+t*.07,uv.y*4.2-graine));
  float br=loin*smoothstep(.32,.8,b1)*.62+smoothstep(.55,1.,v.y)*smoothstep(.3,.75,b2)*.42;
  c=mix(c,vec3(.30,.36,.40)*(.55+.5*b2),br*.8);
  c+=vec3(.95,.62,.4)*(cendre(v,9.,.5)*.35+cendre(v+.37,15.,.8)*.22);
  vec2 q=v-.5;c*=1.-1.05*smoothstep(.32,.82,length(q*vec2(1.,.92)));
  c+=(h(v*900.+fract(t)*50.)-.5)*.05;
  float r=smoothstep(0.,.28,app*1.35-fbm(v*3.+graine)*.75-.25*length(q));
  gl_FragColor=vec4(max(c,0.)*r,1.);
}`;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl, cv, prog, U, tex = {}, boucle = 0, jeton = 0;
  let souris = [0, 0], cible = [0, 0];

  function preparer() {
    if (cv) return !!gl;
    cv = document.createElement('canvas');
    gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return false;
    const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
    prog = gl.createProgram();
    try { gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { console.warn(e); gl = null; return false; }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['img', 'prof', 't', 'app', 'graine', 'm'].map(k => [k, gl.getUniformLocation(prog, k)]));
    ['img', 'prof'].forEach((k, i) => {
      tex[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.uniform1i(U[k], i);
    });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(boucle); cv = null; gl = null; });
    return true;
  }
  const charger = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

  async function montrer(boite, id, nom) {
    const moi = ++jeton;
    cancelAnimationFrame(boucle);
    const secours = () => {
      const i = new Image(); i.alt = 'Portrait : ' + nom; i.src = `portraits/${id}.webp`;
      boite.classList.add('simple'); boite.prepend(i);
    };
    // Ouverte par double-clic, la page n'a pas le droit de donner ses images à la carte graphique.
    if (location.protocol === 'file:' || calme || !preparer()) return secours();
    let a, b;
    try { [a, b] = await Promise.all([charger(`portraits/${id}.webp`), charger(`portraits/${id}_profondeur.webp`)]); } catch { return moi === jeton && secours(); }
    if (moi !== jeton) return;
    [[a, 0], [b, 1]].forEach(([i, k]) => { gl.activeTexture(gl.TEXTURE0 + k); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); });
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Portrait animé : ' + nom);
    boite.prepend(cv);
    boite.onpointermove = e => { const r = boite.getBoundingClientRect(); cible = [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5].map(x => -x * 1.3); };
    boite.onpointerleave = () => { cible = [0, 0]; };
    const graine = [...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 97 / 9.7;
    const debut = performance.now(); let avant = 0;
    const image = maintenant => {
      if (moi !== jeton || !cv || !cv.isConnected) return;
      boucle = requestAnimationFrame(image);
      if (document.hidden || maintenant - avant < 24) return; // une quarantaine d'images par seconde suffit
      avant = maintenant;
      const e = Math.min(devicePixelRatio || 1, 2), l = Math.min(1040, Math.round(cv.clientWidth * e)), ha = Math.round(l * 16 / 13);
      if (cv.width !== l || cv.height !== ha) { cv.width = l; cv.height = ha; gl.viewport(0, 0, l, ha); }
      souris = souris.map((s, i) => s + (cible[i] - s) * .06);
      const t = (maintenant - debut) / 1000;
      gl.uniform1f(U.t, t + graine * 10); gl.uniform1f(U.graine, graine); gl.uniform1f(U.app, Math.min(1.15, .12 + t / 2.2)); gl.uniform2f(U.m, souris[0], souris[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    boucle = requestAnimationFrame(image);
  }
  const arreter = () => { jeton++; cancelAnimationFrame(boucle); };
  return { montrer, arreter };
})();
