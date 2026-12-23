/* Brume accrochée au terrain : elle glisse et grandit avec la carte, au lieu de flotter sur l'écran.
   Chaque nappe est repérée en coordonnées de carte. Deux niveaux de détail se fondent l'un dans
   l'autre pendant le zoom, comme les tuiles d'un fond de carte. */
const Brume = (() => {
  const PERIODE = 2048;  // taille du motif, en pixels, à un niveau de zoom entier
  const FINESSE = Version.tel() ? 1 / 5 : 1 / 3; // la brume est floue : inutile de la calculer à pleine définition

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D bruit;uniform vec2 taille,ancre0,ancre1,lampe;uniform float echelle,f,t,force;
float nappe(vec2 u){
  // Matrices entières : le motif reste sans couture quand la carte défile
  vec2 g=vec2(texture2D(bruit,vec2(2.*u.x+u.y,2.*u.y-u.x)+vec2(t*.0011,-t*.0007)).r,texture2D(bruit,vec2(u.x-2.*u.y,2.*u.x+u.y)+vec2(.37-t*.0008,.61)).r)-.5;
  float a=texture2D(bruit,2.*u+g*.16+vec2(t*.0016,t*.0005)).r;
  float b=texture2D(bruit,vec2(3.*u.x+4.*u.y,4.*u.x-3.*u.y)+g*.34+vec2(-t*.0019,t*.0013)).r;
  float c=texture2D(bruit,vec2(9.*u.x-5.*u.y,5.*u.x+9.*u.y)+g*.55+vec2(t*.0031,.2)).r;
  return a*.56+b*.31+c*.13;
}
float densite(vec2 d){
  float n0=nappe(ancre0+d/(${PERIODE}.*echelle))-.5,n1=nappe(ancre1+2.*d/(${PERIODE}.*echelle))-.5;
  return smoothstep(-.10,.24,(n0*(1.-f)+n1*f)/sqrt((1.-f)*(1.-f)+f*f));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,taille.y-gl_FragCoord.y)/${FINESSE.toFixed(6)};
  vec2 d=p-taille*.5/${FINESSE.toFixed(6)};
  float v=densite(d),o=densite(d+vec2(-26.,-34.));
  float lumiere=clamp(.62+(v-o)*.9,.25,1.);
  vec3 teinte=mix(vec3(.24,.32,.39),vec3(.66,.73,.78),lumiere);
  float ecart=length(p-lampe);
  float alpha=v*force*(.42+.58*smoothstep(40.,300.,ecart));
  gl_FragColor=vec4(teinte*alpha,alpha);
}`;

  function bruit(n) { // nuages sans couture, quatre octaves de bruit lissé
    const s = new Float32Array(n * n); let graine = 20261223;
    const hasard = () => (graine = Math.imul(graine ^ graine >>> 15, 2246822519) + 0x6D2B79F5 | 0, (graine >>> 0) / 4294967296);
    for (const [cases, poids] of [[4, .5], [8, .27], [16, .15], [32, .08]]) {
      const g = Float32Array.from({ length: cases * cases }, hasard), doux = x => x * x * x * (x * (6 * x - 15) + 10);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = x / n * cases, v = y / n * cases, i = u | 0, j = v | 0, a = doux(u - i), b = doux(v - j), i1 = (i + 1) % cases, j1 = (j + 1) % cases;
        s[y * n + x] += poids * ((g[j * cases + i] * (1 - a) + g[j * cases + i1] * a) * (1 - b) + (g[j1 * cases + i] * (1 - a) + g[j1 * cases + i1] * a) * b);
      }
    }
    return Uint8Array.from(s, v => Math.max(0, Math.min(255, 255 * (.5 + (v - .5) * 1.7))));
  }

  function attacher(carte, scene, calme) {
    const toile = document.createElement('canvas');
    toile.className = 'brume-carte'; toile.setAttribute('aria-hidden', 'true');
    const gl = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;
    const etage = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, etage(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, etage(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bruit(256));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const U = Object.fromEntries(['taille', 'ancre0', 'ancre1', 'lampe', 'echelle', 'f', 't', 'force'].map(n => [n, gl.getUniformLocation(prog, n)]));
    scene.querySelector('#carte').after(toile);

    // La brume s'ouvre doucement autour du curseur
    const but = [-9999, -9999], lampe = [-9999, -9999];
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      scene.addEventListener('pointermove', e => { const r = toile.getBoundingClientRect(); but[0] = e.clientX - r.left; but[1] = e.clientY - r.top; if (lampe[0] < -999) { lampe[0] = but[0]; lampe[1] = but[1]; } });
    }
    const debut = performance.now(); let dernier = 0;
    function peindre() {
      if (gl.isContextLost()) return;
      const boite = carte.getContainer(), l = boite.clientWidth, h = boite.clientHeight;
      if (!l || !h) return;
      const L = Math.ceil(l * FINESSE), H = Math.ceil(h * FINESSE);
      if (toile.width !== L || toile.height !== H) { toile.width = L; toile.height = H; toile.style.width = l + 'px'; toile.style.height = h + 'px'; gl.viewport(0, 0, L, H); }
      const z = carte.getZoom(), n = Math.floor(z), c = carte.getCenter(), r = c.lat * Math.PI / 180;
      const x = (c.lng + 180) / 360, y = (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2;
      const ancre = k => { const m = 512 * 2 ** k / PERIODE; return [x * m % 1, y * m % 1]; };
      lampe[0] += (but[0] - lampe[0]) * .12; lampe[1] += (but[1] - lampe[1]) * .12;
      dernier = performance.now();
      gl.uniform2f(U.taille, l * FINESSE, h * FINESSE);
      gl.uniform2fv(U.ancre0, ancre(n)); gl.uniform2fv(U.ancre1, ancre(n + 1)); gl.uniform2fv(U.lampe, lampe);
      gl.uniform1f(U.echelle, 2 ** (z - n)); gl.uniform1f(U.f, z - n);
      gl.uniform1f(U.t, calme ? 40 : 40 + (dernier - debut) / 1000);
      gl.uniform1f(U.force, .4 - .16 * Math.min(1, Math.max(0, (z - 7) / 4))); // plus légère sur les cartes de détail
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    carte.on('render', peindre); // même image que la carte : aucun retard pendant le déplacement
    peindre();
    if (!calme) (function boucle() { requestAnimationFrame(boucle); if (!document.hidden && !document.querySelector('dialog[open]') && performance.now() - dernier > (mobile() ? 80 : 40)) peindre(); })();
    return peindre;
  }
  return { attacher };
})();
