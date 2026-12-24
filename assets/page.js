/* The moving parts of the page. Links and the closing date live in links.js. */
(function () {
  "use strict";
class Watch3D {
  // The competition photo wrapped over real depth. Units are photo pixels, origin at the dial centre.
  constructor(canvas, urls, outline, onReady) {
    this.c = canvas; this.ok = false; this.date = '';
    const g = this.g = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!g) return;
    this.build(outline);
    const vs = `attribute vec3 p,n,q,j;uniform mat3 r;uniform vec4 mo;uniform vec4 v;uniform vec2 h;uniform vec3 sh;varying vec3 P,N,M,O,Q,J;
      void main(){float c=cos(h.x),s=sin(h.x);vec3 o=vec3(c*p.x+s*p.y,-s*p.x+c*p.y,p.z+h.y),m=vec3(c*n.x+s*n.y,-s*n.x+c*n.y,n.z);
      if(sh.z>0.){o.xy+=sh.xy*(o.z/30.);o.z=.6+sh.z*.01;}
      J=j;if(j.x>0.&&sh.z<=0.){float d=j.x,u=d/150.,g=smoothstep(760.,240.,d),sg=sign(p.y),A=7.*sin(mo.x*1.15+(sg>0.?0.:1.3))+mo.z*9.,B=2.2;
        float f=g*(A*u*u/(1.+.35*u)+B*u*sin(mo.x*1.7-d*.022)),e=1.5,u2=(d+e)/150.,g2=smoothstep(760.,240.,d+e),f2=g2*(A*u2*u2/(1.+.35*u2)+B*u2*sin(mo.x*1.7-(d+e)*.022));
        vec3 S=vec3(0.,sin(j.y),cos(j.y)),T=vec3(0.,S.z,-S.y)*sg;o+=S*f;m=normalize(m-T*((f2-f)/e));}
      O=o;Q=q;M=n;if(sh.z>0.||j.x<=0.)M=m;P=r*o;N=r*m;float w=1.-P.z/v.z;gl_Position=vec4(P.xy*v.xy,(-P.z/1500.)*w,w);}`;
    const fs = `precision highp float;varying vec3 P,N,M,O,Q,J;uniform sampler2D d,a,t,z;uniform vec4 v;uniform vec3 sh,tint;uniform float ex;uniform mat3 r;
      float box(vec3 R,vec3 D,float i,float o){return smoothstep(o,i,distance(R,normalize(D)));}
      vec3 env(vec3 R){float y=R.y;vec3 c=mix(vec3(.10,.105,.12),vec3(.40,.42,.47),smoothstep(-.9,.9,y));
        c+=vec3(1.15,1.12,1.06)*box(R,vec3(-.34,.55,.85),.25,.70);
        c+=vec3(.95)*smoothstep(.20,.04,abs(R.x-.74))*smoothstep(-.8,-.3,y)*smoothstep(.9,.4,y);
        c+=vec3(.75,.8,.9)*smoothstep(.17,.03,abs(R.x+.80))*smoothstep(-.7,-.2,y);
        c+=vec3(.45,.42,.38)*box(R,vec3(.25,-.75,.6),.12,.55);
        c+=vec3(.55)*box(R,vec3(.08,.02,1.),.10,.80);
        return c+tint*(.3-.3*y);}
      vec3 soft(vec3 R){return (env(R)*2.+env(normalize(R+vec3(.2,.1,0.)))+env(normalize(R-vec3(.2,.1,0.)))+env(normalize(R+vec3(0.,-.22,0.)))+env(normalize(R+vec3(0.,.22,0.))))/6.;}
      vec3 gold(float L){vec3 c=mix(vec3(.15,.09,.018),vec3(.52,.355,.09),smoothstep(.0,.34,L));c=mix(c,vec3(.85,.665,.27),smoothstep(.28,.72,L));c=mix(c,vec3(1.,.885,.53),smoothstep(.66,1.15,L));return mix(c,vec3(1.,.975,.86),smoothstep(1.1,1.75,L));}
      void main(){
        if(sh.z>0.){float k=smoothstep(262.,250.,length(O.xy));gl_FragColor=vec4(0.,0.,0.,.030*k*ex);return;}
        float m=Q.z;vec3 V=normalize(vec3(0.,0.,v.z)-P),n=normalize(N),b=normalize(M);
        if(m>6.5){ // polished inner ring
gl_FragColor=vec4(0.);return;}
        if(m>5.5){ // fluted bezel, re-lit
          // the light in the photo, ridge by ridge: turning the watch slides that same light round the ring
          float d0=atan(M.y,M.x),d1=atan(N.y,N.x),dd=d1-d0;dd=mod(dd+3.14159265,6.2831853)-3.14159265;dd*=smoothstep(.0,.06,length(N.xy))*74./6.2831853;
          float kf=floor(dd),w=dd-kf;w=smoothstep(0.,1.,w);vec2 uv=vec2((Q.x+kf)/74.,Q.y);vec3 c=mix(texture2D(z,uv).rgb,texture2D(z,uv+vec2(1./74.,0.)).rgb,w);
          float g=1.+.10*(soft(reflect(-V,n)).g-soft(reflect(vec3(0.,0.,-1.),M)).g);gl_FragColor=vec4(min(c*g,1.)*ex,1.);return;}
        if(m>2.5&&m<3.5){ // date magnifier: clear glass, bevelled edge, date enlarged to fill it
          vec2 p=Q.xy;float da=length(p)-62.6,db=abs(p.y)-49.,dd=max(da,db);if(dd>5.)discard;float ins=smoothstep(.6,-.6,dd);
          vec3 Vo=V*r;vec2 sl=Vo.xy/max(Vo.z,.4);vec2 w=p-sl*9.*smoothstep(0.,-16.,dd);
          vec3 x=texture2D(a,vec2((w.x-.6+74.3)/148.6*.5,(61.-w.y+.2)/122.*.41015625)).rgb;
          vec2 k=(w-vec2(-.6,-8.6))/vec2(41.,20.5);k=vec2(k.x*.5+.5,.5-k.y*.5);float ink=(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)?texture2D(t,k).r:0.;x=mix(x,vec3(.10,.095,.10),smoothstep(.15,.85,ink));
          vec3 h=env(reflect(-V,normalize(r*vec3(p*.005,1.))));x+=smoothstep(1.2,2.1,h.g)*.10+smoothstep(20.,0.,abs(p.x*.8+p.y-30.+Vo.x*120.))*.05;
          float drop=smoothstep(5.,0.,dd)*(1.-ins)*.14*step(p.y,20.);gl_FragColor=vec4(min(x,vec3(1.))*ins*ex,ins+drop);return;}
        if(m>4.5){ // crystal: only reflections
          vec3 h=env(reflect(-V,n));float F=pow(1.-max(dot(n,V),0.),4.),s=smoothstep(1.05,1.9,h.g),al=s*.09+F*.4*h.g;gl_FragColor=vec4(h*al*ex,al*.5*ex);return;}
        if(m>3.5){if(dot(n,V)<0.)n=-n;vec3 G=Q.x<.5||Q.x>1.5?vec3(.86,.87,.89):vec3(.96,.71,.26),e=soft(reflect(-V,n));float J=Q.y>.5?.35+.65*smoothstep(0.,.10,abs(fract(Q.y/46.)-.5)*2.-.0)*smoothstep(1.,.86,abs(fract(Q.y/46.)-.5)*2.):1.;vec3 w=G*(e*.60+.07)*J;if(Q.x>1.5)w=vec3(.60,.61,.64)*(e*.55+.10)*mix(.55,1.,J);w=w/(1.+max(w-.9,0.)*.5);gl_FragColor=vec4(w*ex,1.);return;}
        vec3 x=m<1.5?texture2D(d,Q.xy).rgb:texture2D(a,Q.xy).rgb;
        float al=1.,Y=dot(x,vec3(.3,.59,.11));
        float l=length(O.xy);vec3 c;
        if(m<.5){ // white lacquer dial: only a soft sheen and the bezel's moving shadow
          vec3 e=soft(reflect(-V,n)),e0=soft(vec3(0.,0.,1.));c=x*clamp(1.+.16*(e.g-e0.g),.90,1.02);
          vec2 q=O.xy+vec2(r[2].x,r[2].y)*40.;c*=1.-.22*smoothstep(238.,280.,length(q))*smoothstep(0.,.3,length(r[2].xy));
        } else {
          // each bezel ridge leans one way or the other, read from the photo itself
          if(m<1.5){float g=(Y-.6)*.12;vec3 k=vec3(0.,g,0.);if(J.z>=0.)k.y+=(.5-J.z)*.85*sign(O.y);n=normalize(n+r*k);b=normalize(b+k);}
          if(dot(n,V)<0.){n=-n;b=-b;}
          vec3 e=soft(reflect(-V,n)),e0=soft(reflect(vec3(0.,0.,-1.),b));float side=smoothstep(.40,.05,M.z);
          float k=clamp((e.g+.42)/(e0.g+.42),.60,1.5);if(l<262.)k=max(k,.86);if(l<262.)k=mix(k,max(k,.97),smoothstep(.74,.90,min(x.r,x.b)));c=mix(k<1.?x*mix(1.,k,.85)*((m>1.5||(l>286.&&l<346.)||(l>=346.&&abs(O.x)<76.))?mix(vec3(1.),vec3(1.,.85,.50),(1.-k)*1.4):vec3(1.)):1.-pow(1.-min(x,.985),vec3(1.+(k-1.)*.75)),x*(e*1.05+.14),side);
          if(m<1.5&&l>343.&&O.x<345.){float ds=length(O.xy-vec2(2.,-4.))-343.;c*=1.-.30*smoothstep(12.,0.,ds);}float w=max(e.g-e0.g,0.);c+=x/max(Y,.25)*w*.07*smoothstep(.15,.6,Y);
        }
        c*=ex;c=min(c,vec3(1.));gl_FragColor=vec4(c*al,al);}`;
    const mk = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
    const p = g.createProgram(); g.attachShader(p, mk(g.VERTEX_SHADER, vs)); g.attachShader(p, mk(g.FRAGMENT_SHADER, fs)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    g.useProgram(p); this.u = {}; ['r', 'v', 'h', 'sh', 'ex', 'd', 'a', 't', 'tint', 'mo', 'z'].forEach((k) => { this.u[k] = g.getUniformLocation(p, k); });
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); this.count = this.V.length / 12; g.bufferData(g.ARRAY_BUFFER, new Float32Array(this.V), g.STATIC_DRAW); this.V = null;
    [['p', 0], ['n', 12], ['q', 24], ['j', 36]].forEach(([k, o]) => { const l = g.getAttribLocation(p, k); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 48, o); });
    g.uniform1i(this.u.d, 0); g.uniform1i(this.u.a, 1); g.uniform1i(this.u.t, 2); g.uniform1i(this.u.z, 3); g.uniform3f(this.u.tint, 0, 0, 0);
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    let left = 3; const an = g.getExtension('EXT_texture_filter_anisotropic');
    [urls.photo, urls.bits, urls.bezel].forEach((src, i) => {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { if (i === 1) this.bits = im; try {
        g.activeTexture(g.TEXTURE0 + (i === 2 ? 3 : i)); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
        if (i < 2) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
        ['S', 'T'].forEach((k) => g.texParameteri(g.TEXTURE_2D, g['TEXTURE_WRAP_' + k], i === 2 && k === 'S' ? g.REPEAT : g.CLAMP_TO_EDGE)); if (an && i < 2) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        if (!--left) { this.ok = true; if (onReady) onReady(); } } catch (e) { console.warn('3D watch: ' + e.message); } };
      im.src = src;
    });
  }
  setDate(s) { // the number is set in the watch's own numerals, sized to fill the magnifier
    if (s === this.date || !this.g || !this.bits) return; this.date = s; const D = [[6,440,85,110],[103,440,75,110],[190,440,84,110],[286,440,86,110],[384,440,88,110],[484,440,85,110],[581,440,86,110],[679,440,85,110],[776,440,86,110],[874,440,85,110]], k = document.createElement('canvas'); k.width = 384; k.height = 192; const x = k.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 384, 192);
    const H = 166, z = H / 110, gap = 13, f = 1.17, W = [...s].reduce((a, c) => a + D[c][2] * z * f + gap, -gap); let X = 192 - W / 2; [...s].forEach((c) => { const q = D[c], w = q[2] * z * f; x.drawImage(this.bits, q[0], q[1], q[2], q[3], X, 96 - H / 2, w, H); X += w + gap; });
    const g = this.g; g.activeTexture(g.TEXTURE2); if (!this.dt) this.dt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.dt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k);
    ['MIN_FILTER', 'MAG_FILTER'].forEach((f) => g.texParameteri(g.TEXTURE_2D, g['TEXTURE_' + f], g.LINEAR)); ['S', 'T'].forEach((f) => g.texParameteri(g.TEXTURE_2D, g['TEXTURE_WRAP_' + f], g.CLAMP_TO_EDGE));
  }
  build(outline) {
    const V = this.V = [], R = this.R = {}, PI = Math.PI;
    const mark = (k, f) => { const s = V.length / 12; f(); R[k] = [s, V.length / 12 - s]; };
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    // every surface takes the photo pixel directly in front of it
    const uv = (p) => [(p[0] + 346) / 744, (563 - p[1]) / 1408];
    const vert = (p, n, t, m, j) => V.push(p[0], p[1], p[2], n[0], n[1], n[2], t[0], t[1], m, j ? j[0] : 0, j ? j[1] : 0, j ? j[2] : -1);
    const quad = (q, m, ns, tx, js) => { let n = ns; if (!n) { let f = nrm(crs(sub(q[2], q[0]), sub(q[3], q[1]))); if (f[2] < -.02) f = [-f[0], -f[1], -f[2]]; n = [f, f, f, f]; } const t = tx || q.map(uv); [0, 1, 2, 0, 2, 3].forEach((i) => vert(q[i], n[i], t[i], m, js && js[i])); };
    const lathe = (pr, m, N = 128, k = null) => { for (let j = 0; j < pr.length - 1; j++) { const [r0, z0] = pr[j], [r1, z1] = pr[j + 1], l = Math.hypot(r1 - r0, z1 - z0) || 1, nr = -(z1 - z0) / l, nz = (r1 - r0) / l;
      for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI, P = (r, t, z) => [r * Math.cos(t), r * Math.sin(t), z], q = [P(r0, a, z0), P(r1, a, z1), P(r1, b, z1), P(r0, b, z0)], A = [nr * Math.cos(a), nr * Math.sin(a), nz], B = [nr * Math.cos(b), nr * Math.sin(b), nz];
        quad(q, k === null ? m : 4, [A, A, B, B], k === null ? null : [[k, 0], [k, 0], [k, 0], [k, 0]]); } } };
    mark('body', () => {
      lathe([[0, 0], [130, 0], [259, 0]], 0);
      lathe([[259, 0], [262, 12], [272, 27], [287.5, 37]], 1);
      const FL = 74, F0 = 0.052692, PP = (r, t, z) => [r * Math.cos(t), r * Math.sin(t), z];
      for (let i = 0; i < FL; i++) { const a = F0 + i / FL * 2 * PI, h = PI / FL, b = a + h, c = a + 2 * h, rows = [[293, 40, 293, 42.5], [297, 42, 295.5, 46], [335, 34, 336, 38], [337.5, 32, 339, 34.5]]; // valley, crest, valley
        for (let k = 0; k < rows.length - 1; k++) { const [r0, z0, s0, y0] = rows[k], [r1, z1, s1, y1] = rows[k + 1], V0 = (r) => Math.max(.01, Math.min(.99, (r - 292.7) / 43.4));
          quad([PP(r0, a, z0), PP(r1, a, z1), PP(s1, b, y1), PP(s0, b, y0)], 6, null, [[i, V0(r0)], [i, V0(r1)], [i + .5, V0(s1)], [i + .5, V0(s0)]]); quad([PP(s0, b, y0), PP(s1, b, y1), PP(r1, c, z1), PP(r0, c, z0)], 6, null, [[i + .5, V0(s0)], [i + .5, V0(s1)], [i + 1, V0(r1)], [i + 1, V0(r0)]]); } }
      const smooth = (pr) => { for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < 128; i++) { const [r0, z0, n0] = pr[j], [r1, z1, n1] = pr[j + 1], a = i / 128 * 2 * PI, b = (i + 1) / 128 * 2 * PI, N = (t, k) => [Math.cos(t) * Math.sin(k), Math.sin(t) * Math.sin(k), Math.cos(k)]; quad([PP(r0, a, z0), PP(r1, a, z1), PP(r1, b, z1), PP(r0, b, z0)], 1, [N(a, n0), N(a, n1), N(b, n1), N(b, n0)]); } };
      smooth([[286.5, 35, -.9], [289, 39, -.4], [293.5, 40.5, .1]]); smooth([[335, 31, 0], [339, 33.6, .3], [342.6, 29, 1]]); lathe([[342.6, 29], [343, -4]], 4, 128, 1);       lathe([[343, -4], [334, -60]], 4, 128, 0); lathe([[334, -60], [0, -66]], 4, 48, 0);
      // case, lugs and bracelet: one surface that falls away round the wrist
      const T0 = 330, TH = .286, prof = (y) => { const a = Math.abs(y), up = y > 0; if (a <= 180) return [6, 0]; if (a <= T0) { const k = (a - 180) / 150; return [6 - 22 * k * k, Math.atan(44 * k / 150)]; }
        const s1 = up ? 330 : 560, Rr = up ? 350 : 470, z1 = -16 - (s1 - T0) * Math.tan(TH); if (a <= s1) return [-16 - (a - T0) * Math.tan(TH), TH]; const th = Math.asin(Math.min(.95, Math.sin(TH) + (a - s1) / Rr)); return [z1 - Rr * (Math.cos(TH) - Math.cos(th)), th]; }, zt = (y) => prof(y)[0];
      // link seams, read off the photo
      const hinge = (y) => { const up = y > 0, st = up ? 402 : 434, a = Math.abs(y), sm = up ? [400, 476, 535, 571] : [430, 519, 611, 694, 762]; if (a <= st) return [0, 0, -1]; let i = 0; while (i < sm.length - 2 && a > sm[i + 1]) i++; return [a - st + .01, 1, Math.max(0, Math.min(1, (a - sm[i]) / (sm[i + 1] - sm[i])))]; };
      const lug = (y) => Math.abs(y) < 396 && y > -432, nz = (y) => { const t = prof(y)[1]; return [0, Math.sign(y) * Math.sin(t), Math.cos(t)]; };
      for (let i = 0; i < outline.length - 1; i++) { const A = outline[i], B = outline[i + 1], ya = A[0], yb = B[0], na = nz(ya), nb = nz(yb), za = zt(ya), zb = zt(yb); let ja = hinge(ya), jb = hinge(yb); if (Math.abs(ja[2] - jb[2]) > .5) { const top = ya > 0; if (top) { if (jb[2] > ja[2]) jb = [jb[0], 1, 0]; } else if (ja[2] > jb[2]) ja = [ja[0], 1, 0]; } if (ja[2] < 0 || jb[2] < 0) { ja = [ja[0], 1, -1]; jb = [jb[0], 1, -1]; } { const ta = Math.atan2(na[1], na[2]), tb = Math.atan2(nb[1], nb[2]); ja = [ja[0], ta, ja[2]]; jb = [jb[0], tb, jb[2]]; } const jq = [ja, ja, jb, jb], je = [[ja[0], ja[1], -1], [ja[0], ja[1], -1], [jb[0], jb[1], -1], [jb[0], jb[1], -1]];
        [[1, -1], [2, 1]].forEach(([ix, sg]) => { let xa = A[ix], xb = B[ix]; const jump = Math.abs(xa - xb) > 22; if (jump) xb = xa = sg * Math.min(Math.abs(xa), Math.abs(xb));
          const bev = 9, th = 34, half = (x) => x - sg * bev, S = 6;
          const hole = (y, x) => sg * Math.min(Math.abs(x) - .5, Math.sqrt(Math.max(0, 330 * 330 - y * y))), ha = hole(ya, half(xa)), hb = hole(yb, half(xb)), at = (h, x, f) => h + (x - h) * f;
          const inLug = Math.min(Math.abs(xa), Math.abs(xb)) > 186, nj = [ja, ja, jb, jb].map((q) => [q[0], q[1], -1]), mid = (h) => inLug ? sg * Math.max(181, Math.abs(h)) : null;
          const strip = (a0, a1, b0, b1, n, js) => { for (let j = 0; j < n; j++) { const f = j / n, h = (j + 1) / n; quad([[at(a0, a1, f), ya, za], [at(a0, a1, h), ya, za], [at(b0, b1, h), yb, zb], [at(b0, b1, f), yb, zb]], 1, [na, na, nb, nb], null, js); } };
          if (inLug) { const ma = mid(ha), mb = mid(hb); if (Math.abs(ha) < 180) strip(ha, sg * 181, hb, sg * 181, 4, jq); strip(ma, half(xa), mb, half(xb), 3, nj); } else strip(ha, half(xa), hb, half(xb), S, jq);
          const s1 = nrm([sg * .18, na[1], na[2]]), s2 = nrm([sg * .18, nb[1], nb[2]]);
          quad([[half(xa), ya, za], [xa, ya, za - 7], [xb, yb, zb - 7], [half(xb), yb, zb]], 1, [na, s1, s2, nb], [uv([half(xa), ya]), uv([half(xa) + sg * 3, ya]), uv([half(xb) + sg * 3, yb]), uv([half(xb), yb])], inLug ? nj : jq);
          const lk = Math.abs(ya) > 386, sa = [0, lk ? Math.abs(ya) + 100 : 0], sb = [0, lk ? Math.abs(yb) + 100 : 0], sn = [sg, 0, .12];
          quad([[xa, ya, za - 7], [xa - sg * 3, ya, za - th], [xb - sg * 3, yb, zb - th], [xb, yb, zb - 7]], 4, [sn, sn, sn, sn], [sa, sa, sb, sb], je); }); }
      [[0, 1, 476, 535, 1.32, 150, 330], [outline.length - 1, -1, 611, 694, 1.12, 210, 420]].forEach(([i, sg, A, Bq, grow, L1, L2]) => { // out of the photo's sight the bracelet carries on round, repeating one photographed link
        const E = outline[i], ye = Math.abs(E[0]), ze = zt(E[0]), te = prof(E[0])[1], st = sg > 0 ? 402 : 434, L = Bq - A, size = L * grow, p = [[ye, ze], [ye + L1 * Math.cos(te), ze - L1 * Math.sin(te)], [L2, -640 - (sg > 0 ? 0 : 5)], [-34, -640 - (sg > 0 ? 0 : 5)]];
        const at = (u) => { const v = 1 - u, b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], d = [-3 * v * v, 3 * v * v - 6 * v * u, 6 * v * u - 3 * u * u, 3 * u * u], S = (w, k) => w[0] * p[0][k] + w[1] * p[1][k] + w[2] * p[2][k] + w[3] * p[3][k], dy = S(d, 0), dz = S(d, 1), l = Math.hypot(dy, dz); return [S(b, 0), S(b, 1), -dz / l, dy / l, l]; };
        let u = 0, rest = Math.max(0, Math.min(.999, (ye - A) / L)) % 1, prev = null, row = 0, acc = ye - st, guard = 0; if (rest > .97) rest = 0;
        const near = (yt) => outline.reduce((b, o) => Math.abs(o[0] - yt) < Math.abs(b[0] - yt) ? o : b), mk = (v, y, z, ny, nz2, w) => { const yt = sg * (A + (.004 + .992 * v) * L), ro = near(yt), th = Math.atan2(sg * ny, nz2); return { y: sg * y, z, l: E[1] * w, r: E[2] * w, tl: uv([ro[1] + 2, yt]), tr: uv([ro[2] - 2, yt]), nn: [0, sg * ny, nz2], j: [acc + .01, th, v], jy: (row + v) * 46 + 23 }; };
        while (u < 1 && guard++ < 900) { let [y, z, ny, n2, sp] = at(u); if (!guard || guard === 1) { y -= n2 * 2; z += ny * 2 - .5; } const w = 1 - .16 * u, cur = mk(rest, y, z, ny, n2, w);
          if (prev) { const a = prev, b = cur, In = (e, x) => [x, e.y - e.nn[1] * 26, e.z - e.nn[2] * 26], i2 = [[2, a.jy], [2, a.jy], [2, b.jy], [2, b.jy]], jq = [a.j, a.j, b.j, b.j], je = jq.map((q) => [q[0], q[1], -1]);
            quad([[a.l, a.y, a.z], [a.r, a.y, a.z], [b.r, b.y, b.z], [b.l, b.y, b.z]], 1, [a.nn, a.nn, b.nn, b.nn], [a.tl, a.tr, b.tr, b.tl], jq);
            quad([In(a, a.l), In(a, a.r), In(b, b.r), In(b, b.l)], 4, [a.nn, a.nn, b.nn, b.nn], i2, je);
            [[a.l, b.l, -1], [a.r, b.r, 1]].forEach(([xa, xb, q]) => { const t = [q, 0, .12]; quad([[xa, a.y, a.z], In(a, xa), In(b, xb), [xb, b.y, b.z]], 4, [t, t, t, t], [[0, a.jy], [0, a.jy], [0, b.jy], [0, b.jy]], je); }); }
          prev = cur; if (rest >= 1) { row++; rest = 0; prev = mk(0, y, z, ny, n2, w); }
          const step = Math.min(size / 6, Math.max(.5, (1 - rest) * size)); u += step / sp; acc += step; rest = rest + step / size; if (1 - rest < .01) rest = 1; } });
      // winder, rounded, wearing the photo
      const K = 28, cz = -22, rr = 51; for (let i = 0; i < K; i++) { const a = -PI * .5 + PI * i / K * 1.0, b = -PI * .5 + PI * (i + 1) / K, C = (x, r, t) => [x, -3.3 + r * Math.sin(t), cz + r * Math.cos(t)], n = (t) => [0, Math.sin(t), Math.cos(t)];
        [[338, 352, 40, 40], [352, 354, 40, rr], [354, 381, rr, rr], [381, 389, rr, 44]].forEach(([x0, x1, r0, r1]) => { const q = [C(x0, r0, a), C(x1, r1, a), C(x1, r1, b), C(x0, r0, b)], o = x1 > 384 ? .6 : 0; quad(q, 1, [n(a), n(a), n(b), n(b)].map((e) => nrm([o, e[1], e[2]]))); });
        const e = [1, 0], en = [1, 0, .25].map((q, i) => i === 2 ? .25 + .2 * Math.cos(a) : q); quad([C(389, 44, a), C(393, 0, a), C(393, 0, b), C(389, 44, b)], 4, [en, en, en, en].map(nrm), [e, e, e, e]); }
      // hour markers stand up from the dial
      [[[73.0,151.8],[94.9,139.1],[128.6,197.5],[106.7,210.1]],[[138.3,90.9],[150.6,69.2],[211.7,104.1],[199.3,125.7]],[[150.2,-75.2],[137.7,-96.9],[196.6,-130.5],[209.0,-108.8]],[[93.0,-140.2],[71.8,-152.5],[105.8,-210.9],[127.0,-198.5]],[[12.7,-167.9],[-12.7,-167.9],[-12.7,-235.3],[12.7,-235.3]],[[-71.7,-153.3],[-94.4,-140.1],[-128.1,-197.9],[-105.4,-211.2]],[[-138.3,-98.1],[-151.8,-74.4],[-209.9,-107.3],[-196.4,-131.1]],[[-168.7,-15.9],[-168.7,9.3],[-235.1,9.3],[-235.1,-15.9]],[[-150.6,69.2],[-138.3,90.9],[-199.3,125.7],[-211.7,104.1]],[[-94.9,139.1],[-73.0,151.8],[-106.7,210.1],[-128.6,197.5]]].forEach((o) => { const z = 9, mx = (o[0][0] + o[1][0] + o[2][0] + o[3][0]) / 4, my = (o[0][1] + o[1][1] + o[2][1] + o[3][1]) / 4, ux = nrm([o[1][0] - o[0][0], o[1][1] - o[0][1], 0]), uy = nrm([o[3][0] - o[0][0], o[3][1] - o[0][1], 0]), w = Math.hypot(o[1][0] - o[0][0], o[1][1] - o[0][1]) / 2 + .2, h = Math.hypot(o[3][0] - o[0][0], o[3][1] - o[0][1]) / 2 + .2, f = (x, y, Z) => [mx + ux[0] * x + uy[0] * y, my + ux[1] * x + uy[1] * y, Z], bv = 3.2, O = [[-w, -h], [w, -h], [w, h], [-w, h]], I = [[-w + bv, -h + bv], [w - bv, -h + bv], [w - bv, h - bv], [-w + bv, h - bv]], ins = (p) => [p[0] * (1 - 1.2 / w), p[1] * (1 - 1.2 / h)];
        for (let j = 0; j < 4; j++) { const k = (j + 1) % 4, tj = uv(f(...ins(O[j]), 0)), tk = uv(f(...ins(O[k]), 0)); quad([f(...O[j], 0), f(...O[k], 0), f(...O[k], z - 2), f(...O[j], z - 2)], 1, null, [tj, tk, tk, tj]); quad([f(...O[j], z - 2), f(...O[k], z - 2), f(...I[k], z + 1), f(...I[j], z + 1)], 1, null, [tj, tk, uv(f(...I[k], 0)), uv(f(...I[j], 0))]); }
        quad([f(...I[0], z + 1), f(...I[1], z + 1), f(...I[2], z + 1), f(...I[3], z + 1)], 1); });
    });
    // the photo's own hands, folded along their ridge
    const hand = (x, tip, tail, w, z, h) => { const L = tip + tail, tu = (u, y) => [(x + 1.5 + 61 * u) / 1024, (571.5 + (tip - y) / L * 437) / 1024], wd = (y) => { for (let i = 0; i < w.length - 1; i++) if (y <= w[i][0] && y >= w[i + 1][0]) { const t = (w[i][0] - y) / (w[i][0] - w[i + 1][0]); return w[i][1] + (w[i + 1][1] - w[i][1]) * t; } return w[w.length - 1][1]; };
      const Y = [tip, 0, -tail]; for (let i = 0; i < 2; i++) { const a = Y[i], b = Y[i + 1], p = wd(a), q = wd(b), nl = nrm([-h, 0, p]), nr = nrm([h, 0, p]);
        quad([[-p, a, z], [0, a, z + h], [0, b, z + h], [-q, b, z]], 2, [nl, nl, nl, nl], [tu(0, a), tu(.5, a), tu(.5, b), tu(0, b)]); quad([[0, a, z + h], [p, a, z], [q, b, z], [0, b, z + h]], 2, [nr, nr, nr, nr], [tu(.5, a), tu(1, a), tu(1, b), tu(.5, b)]);
        [[-1, 0], [1, 1]].forEach(([s, u]) => quad([[s * p, a, z], [s * p, a, z - 4], [s * q, b, z - 4], [s * q, b, z]], 2, null, [tu(u, a), tu(u, a), tu(u, b), tu(u, b)])); }
      [tip, -tail].forEach((y) => { const p = wd(y), e = tu(.8, y); quad([[-p, y, z - 4], [p, y, z - 4], [p, y, z], [-p, y, z]], 2, null, [e, e, e, e]); }); };
    mark('h', () => hand(0, 147, 43.5, [[147, 8.3], [0, 11.5], [-43.5, 12.2]], 13, 3)); mark('m', () => hand(80, 226.8, 44, [[226.8, 7.2], [0, 10.6], [-44, 11.5]], 20, 3)); mark('s', () => hand(160, 240, 75, [[240, 1.5], [12, 4.1], [-12, 4.2], [-75, 5.4]], 27, 1.5));
    mark('hub', () => { const N = 40, u = (x, y) => [(335 + x * 95 / 14.5) / 1024, (665 - y * 95 / 14.5) / 1024]; for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI, P = (r, t, z) => [r * Math.cos(t), r * Math.sin(t), z];
      [[0, 32, 10.5, 31.5], [10.5, 31.5, 12.4, 29], [12.4, 29, 12.4, 10]].forEach(([r0, z0, r1, z1]) => { const q = [P(r0, a, z0), P(r1, a, z1), P(r1, b, z1), P(r0, b, z0)]; quad(q, 2, null, q.map((p) => u(p[0], p[1]))); }); } });
    mark('lens', () => { const N = 10, P = (i, j) => { const u = -68 + 136 * i / N, v = 56 - 112 * j / N; return { p: [176.4 + u, 4.2 + v, 46 + 4 * (1 - (u * u + v * v) / 9400)], n: [0, 0, 1], t: [u, v] }; };
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; quad(q.map((e) => e.p), 3, q.map((e) => e.n), q.map((e) => e.t)); } });
    mark('glass', () => { const S = 6, N = 56; for (let j = 0; j < S; j++) for (let i = 0; i < N; i++) { const P = (r, t) => { const x = r * Math.cos(t), y = r * Math.sin(t); return { p: [x, y, 47 - r * r * 4e-5], n: nrm([x * .0011, y * .0011, 1]) }; }, r0 = 291 * j / S, r1 = 291 * (j + 1) / S, a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI, q = [P(r0, a), P(r1, a), P(r1, b), P(r0, b)]; quad(q.map((e) => e.p), 5, q.map((e) => e.n)); } });
  }
  // angles in radians; hands clockwise from 12; scale in device pixels per photo pixel
  draw(o) {
    const g = this.g; if (!this.ok) return; const W = this.c.width, H = this.c.height, k = o.scale;
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), cx = Math.cos(o.pitch), sx = Math.sin(o.pitch);
    const r = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    g.uniformMatrix3fv(this.u.r, false, r); g.uniform4f(this.u.v, 2 * k / W, 2 * k / H, 3000, 0); g.uniform1f(this.u.ex, o.light); g.uniform4f(this.u.mo, o.time || 0, o.sway || 0, o.lift || 0, 0); if (o.tint) g.uniform3f(this.u.tint, o.tint[0], o.tint[1], o.tint[2]);
    const part = (n, a) => { g.uniform2f(this.u.h, a || 0, 0); g.drawArrays(g.TRIANGLES, this.R[n][0], this.R[n][1]); };
    g.uniform3f(this.u.sh, 0, 0, 0); part('body'); g.depthMask(false);
    [['h', o.h], ['m', o.m], ['s', o.s]].forEach(([n, a], j) => { for (let i = 0; i < 18; i++) { const t = i * 2.4, q = Math.sqrt((i + .5) / 18) * (j === 2 ? 2.6 : 4.6 + j); g.uniform3f(this.u.sh, 6 + q * Math.cos(t), -9 + q * Math.sin(t), 1 + j); part(n, a); } });
    g.depthMask(true); g.uniform3f(this.u.sh, 0, 0, 0); part('h', o.h); part('m', o.m); part('s', o.s); part('hub', 0); part('lens'); g.depthMask(false); part('glass'); g.depthMask(true);
  }
}

const OUTLINE = [[548,-156.4,155.2],[543,-157.5,156.3],[538,-158.8,157.6],[533,-160.5,159.2],[528,-162.1,160.9],[523,-163.6,162.3],[518,-164.6,163.4],[513,-165.4,164.2],[508,-166.0,164.8],[503,-166.4,165.2],[498,-166.8,165.6],[493,-167.1,165.8],[488,-167.6,166.3],[483,-168.4,167.1],[478,-169.5,168.2],[473,-170.9,169.7],[468,-172.3,171.1],[463,-173.5,172.2],[458,-174.4,173.1],[453,-174.9,173.7],[448,-175.5,174.2],[443,-175.9,174.7],[438,-176.3,175.1],[433,-176.7,175.5],[428,-177.0,175.8],[423,-177.2,176.0],[418,-177.5,176.2],[413,-177.6,176.4],[408,-177.7,176.5],[403,-177.7,176.5],[398,-193.8,193.3],[393,-222.0,220.7],[388,-224.2,223.0],[383,-226.4,225.2],[378,-228.5,227.3],[373,-230.6,229.4],[368,-232.8,231.5],[363,-234.9,233.7],[358,-237.1,235.8],[353,-239.2,237.9],[348,-241.2,239.9],[343,-243.1,241.9],[338,-245.0,243.8],[333,-247.0,245.7],[328,-248.9,247.7],[323,-250.9,249.7],[318,-252.9,251.7],[313,-254.9,253.6],[308,-256.9,255.6],[303,-258.8,257.6],[298,-260.8,259.6],[293,-262.8,261.6],[288,-264.8,263.6],[283,-266.8,265.5],[278,-268.7,267.4],[273,-270.7,269.3],[268,-272.6,271.2],[263,-274.5,273.2],[258,-276.5,275.1],[253,-278.4,277.1],[248,-280.3,279.1],[243,-282.2,281.1],[238,-284.1,283.0],[233,-286.0,284.9],[228,-288.0,286.8],[223,-289.9,288.8],[218,-291.9,290.7],[213,-293.8,292.5],[208,-295.7,294.4],[203,-297.6,296.2],[198,-299.4,298.0],[193,-301.2,299.9],[188,-303.0,301.7],[183,-304.8,303.5],[178,-306.6,305.3],[173,-308.3,307.1],[168,-310.1,308.9],[163,-311.7,310.5],[158,-313.4,312.2],[153,-315.1,313.9],[148,-316.8,315.5],[143,-318.5,317.2],[138,-320.1,318.9],[133,-321.8,320.5],[128,-323.3,322.1],[123,-324.7,323.6],[118,-326.1,325.0],[113,-327.4,326.4],[108,-328.8,327.7],[103,-330.2,329.1],[98,-331.6,330.4],[93,-332.9,331.7],[88,-334.1,332.9],[83,-335.2,334.1],[78,-336.3,335.3],[73,-337.3,336.5],[68,-338.3,337.7],[63,-339.2,338.8],[58,-340.0,339.9],[53,-340.9,340.8],[48,-341.6,341.6],[43,-342.3,342.3],[38,-343.0,343.0],[33,-343.6,343.6],[28,-344.1,344.1],[23,-344.6,344.6],[18,-345.0,345.0],[13,-345.2,345.2],[8,-345.4,345.4],[3,-345.4,345.4],[-2,-345.4,345.4],[-7,-345.4,345.4],[-12,-345.4,345.4],[-17,-345.3,345.3],[-22,-345.1,345.1],[-27,-344.8,344.8],[-32,-344.5,344.5],[-37,-344.0,344.0],[-42,-343.6,343.6],[-47,-343.0,343.0],[-52,-342.3,342.3],[-57,-341.6,341.6],[-62,-340.8,340.8],[-67,-340.0,340.0],[-72,-339.0,339.0],[-77,-338.0,337.8],[-82,-337.0,336.6],[-87,-336.0,335.2],[-92,-334.9,333.9],[-97,-333.7,332.5],[-102,-332.4,331.1],[-107,-331.0,329.8],[-112,-329.7,328.5],[-117,-328.4,327.1],[-122,-327.0,325.8],[-127,-325.6,324.3],[-132,-324.1,322.9],[-137,-322.6,321.3],[-142,-321.0,319.8],[-147,-319.5,318.3],[-152,-318.0,316.8],[-157,-316.5,315.2],[-162,-314.9,313.7],[-167,-313.3,312.0],[-172,-311.6,310.4],[-177,-309.8,308.6],[-182,-308.1,306.9],[-187,-306.3,305.1],[-192,-304.6,303.3],[-197,-302.8,301.6],[-202,-301.1,299.9],[-207,-299.4,298.1],[-212,-297.6,296.3],[-217,-295.7,294.5],[-222,-293.9,292.7],[-227,-292.1,290.8],[-232,-290.3,289.0],[-237,-288.4,287.2],[-242,-286.5,285.3],[-247,-284.6,283.4],[-252,-282.8,281.6],[-257,-280.9,279.7],[-262,-279.1,277.9],[-267,-277.3,276.1],[-272,-275.5,274.2],[-277,-273.6,272.4],[-282,-271.7,270.6],[-287,-269.8,268.7],[-292,-268.0,266.9],[-297,-266.2,265.1],[-302,-264.4,263.2],[-307,-262.5,261.3],[-312,-260.6,259.5],[-317,-258.7,257.6],[-322,-256.9,255.8],[-327,-255.1,254.0],[-332,-253.3,252.2],[-337,-251.6,250.5],[-342,-249.8,248.7],[-347,-248.0,246.9],[-352,-246.2,245.1],[-357,-244.3,243.3],[-362,-242.5,241.4],[-367,-240.8,239.6],[-372,-239.0,237.8],[-377,-237.2,236.0],[-382,-235.4,234.2],[-387,-233.5,232.3],[-392,-231.7,230.5],[-397,-229.9,228.7],[-402,-228.1,226.9],[-407,-226.2,225.0],[-412,-224.1,222.9],[-417,-222.0,220.7],[-422,-179.3,178.0],[-427,-179.0,177.8],[-432,-178.7,177.4],[-437,-178.3,177.1],[-442,-177.9,176.7],[-447,-177.6,176.3],[-452,-177.2,175.9],[-457,-176.8,175.6],[-462,-176.4,175.2],[-467,-176.0,174.8],[-472,-175.6,174.4],[-477,-175.2,173.9],[-482,-174.7,173.5],[-487,-174.2,172.9],[-492,-173.7,172.5],[-497,-173.2,171.9],[-502,-172.6,171.4],[-507,-172.0,170.8],[-512,-171.4,170.2],[-517,-170.8,169.6],[-522,-170.3,169.1],[-527,-169.9,168.7],[-532,-169.6,168.4],[-537,-169.4,168.1],[-542,-169.1,167.8],[-547,-168.7,167.5],[-552,-168.4,167.2],[-557,-168.0,166.8],[-562,-167.6,166.4],[-567,-167.2,166.0],[-572,-166.7,165.5],[-577,-166.2,165.0],[-582,-165.6,164.4],[-587,-165.1,163.8],[-592,-164.4,163.1],[-597,-163.5,162.3],[-602,-162.6,161.3],[-607,-161.6,160.3],[-612,-160.8,159.5],[-617,-160.3,158.9],[-622,-159.9,158.5],[-627,-159.6,158.2],[-632,-159.3,157.9],[-637,-158.9,157.6],[-642,-158.5,157.3],[-647,-158.1,156.9],[-652,-157.7,156.5],[-657,-157.3,156.1],[-662,-156.8,155.6],[-667,-156.3,155.0],[-672,-155.5,154.2],[-677,-154.5,153.2],[-682,-153.5,152.1],[-687,-152.3,150.8],[-692,-151.2,149.8],[-697,-150.5,149.1],[-702,-149.9,148.6],[-707,-149.5,148.3],[-712,-149.3,148.0],[-717,-148.9,147.7],[-722,-148.6,147.4],[-727,-148.3,147.1],[-732,-148.0,146.8]];
const SHAPES = {"crown":[[[-1.0,0.5245000123977661],[-0.7044000029563904,-0.2937000095844269],[-0.5332000255584717,-0.7348999977111816],[-0.2558000087738037,-0.1429000049829483],[-0.00930000003427267,-0.30149999260902405],[0.19099999964237213,-0.17599999904632568],[0.24699999392032623,-0.15039999783039093],[0.525600016117096,-0.7434999942779541],[1.0,0.5388000011444092],[0.302700012922287,0.08489999920129776],[-0.003800000064074993,0.7434999942779541],[-0.046799998730421066,0.6758000254631042],[-0.31769999861717224,0.08489999920129776]],[[-0.000699999975040555,0.39570000767707825],[0.17389999330043793,0.009399999864399433],[0.11379999667406082,-0.045099999755620956],[0.004100000020116568,-0.11509999632835388],[-0.024399999529123306,-0.1128000020980835],[-0.06379999965429306,-0.09099999815225601],[-0.18770000338554382,0.000699999975040555],[-0.07020000368356705,0.2671999931335449]],[[-0.7188000082969666,0.16660000383853912],[-0.4758000075817108,0.011599999852478504],[-0.38580000400543213,-0.056299999356269836],[-0.520799994468689,-0.35100001096725464]],[[0.7002000212669373,0.16910000145435333],[0.5083000063896179,-0.36959999799728394],[0.3707999885082245,-0.04879999905824661]]],"chev":[[[-0.858,0.9966],[-0.934,0.99],[-0.9792,0.976],[-0.9928,0.9646],[-0.999,0.9513],[-1.0,0.9367],[-0.9935,0.9158],[-0.9362,0.8443],[-0.2296,0.0249],[-0.2061,-0.0081],[-0.1981,-0.034],[-0.2007,-0.0502],[-0.2105,-0.0691],[-0.3202,-0.2102],[-0.4361,-0.3451],[-0.7049,-0.6412],[-0.8332,-0.7942],[-0.8981,-0.8817],[-0.9168,-0.9173],[-0.9171,-0.9302],[-0.9113,-0.9443],[-0.8822,-0.9611],[-0.824,-0.9691],[-0.7625,-0.9592],[-0.7435,-0.9507],[-0.7283,-0.9378],[-0.5506,-0.7226],[-0.0542,-0.1533],[0.0613,-0.0109],[0.0755,0.0162],[0.0788,0.0404],[0.0702,0.0777],[0.0496,0.1088],[-0.4155,0.6465],[-0.5846,0.855],[-0.6758,0.9546],[-0.6994,0.9746],[-0.7269,0.9872]]],"arm":[[[0.446,0.6104],[0.4286,0.601],[0.4114,0.5842],[0.0455,0.1456],[0.0406,0.1327],[0.0421,0.123],[0.0679,0.0857],[0.0775,0.0615],[0.0804,0.0404],[0.0781,0.0194],[0.0578,-0.0183],[-0.0161,-0.1096],[-0.0212,-0.1308],[-0.0131,-0.1456],[0.6866,-0.9753],[0.7194,-0.9912],[0.7793,-0.9966],[0.9103,-0.9941],[0.9734,-0.9846],[0.9921,-0.9719],[1.0,-0.9529],[0.9991,-0.9286],[0.9885,-0.9092],[0.1945,0.034],[0.1931,0.0469],[0.1988,0.0631],[0.2301,0.1068],[0.3258,0.2233],[0.5361,0.4593],[0.5989,0.5387],[0.6042,0.5614],[0.6029,0.584],[0.596,0.5976],[0.5819,0.6082],[0.556,0.6156],[0.5156,0.6192],[0.4735,0.617]]]};
class LiveIcon {
  // Two little 3D worlds drawn on a canvas. crown: Black Crown's crown as polished metal. festx: the FestX X as a lit sign over the bay.
  constructor(canvas, kind, src, delay, o) {
    this.q = Object.assign({ W: 180, H: 180, cx: 90, cy: 90, s: 1, tile: true, hz: 136, palm: 1 }, o || {});
    this.c = canvas; this.x = canvas.getContext('2d'); this.kind = kind; this.delay = delay; this.ready = kind === 'crown';
    const p = this.tile = new Path2D(), n = 5, H = 90; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), X = H + H * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), Y = H + H * Math.sign(s) * Math.pow(Math.abs(s), 2 / n); i ? p.lineTo(X, Y) : p.moveTo(X, Y); }
    let seed = kind === 'crown' ? 7 : 23; const R = this.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, q = this.q;
    if (kind === 'crown') {
      this.solid = [this.prep(SHAPES.crown, .13, .036)];
      this.stars = Array.from({ length: Math.round(34 * Math.max(1, q.W * q.H / 60000)) }, () => ({ x: R(), y: R(), s: .4 + R() * 1.1, w: R() * 6.283, v: .01 + R() * .03 }));
    } else {
      this.solid = [this.prep(SHAPES.arm, .13, .028), this.prep(SHAPES.chev, .16, .034)];
      const im = this.im = new Image(); im.onload = () => { this.ready = true; }; im.src = src; this.o = document.createElement('canvas'); this.ox = this.o.getContext('2d');
      this.gl = Array.from({ length: Math.round(30 * Math.max(1, q.s * 1.4)) }, () => ({ x: R(), y: Math.pow(R(), 1.2), w: R() * 6.283, l: 5 + R() * 16, v: 1 + R() * 2 }));
      this.cl = Array.from({ length: 7 }, () => ({ x: R(), y: .08 + R() * .42, w: .22 + R() * .35, v: .006 + R() * .012, a: .10 + R() * .16 }));
    }
  }
  // outline -> outline plus a bevelled inner edge
  prep(loops, d, b) {
    return { d, b, loops: loops.map((l) => { let A = 0; l.forEach((p, i) => { const q = l[(i + 1) % l.length]; A += p[0] * q[1] - q[0] * p[1]; }); return { l, A }; }).map(({ l, A }, li) => { const out = li === 0 ? 1 : -1, sg = (A > 0 ? 1 : -1) * out, n = l.length, N = l.map((p, i) => { const q = l[(i + 1) % n], x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [y / L * sg, -x / L * sg]; });
      const inn = l.map((p, i) => { const a = N[(i + n - 1) % n], c = N[i], m = [a[0] + c[0], a[1] + c[1]], k = Math.min(2.6, 2 / Math.max(.25, m[0] * m[0] + m[1] * m[1])); return [p[0] - m[0] * k * b, p[1] - m[1] * k * b]; }); return { l, N, inn }; }) };
  }
  // light on a face, 0..1.6
  lum(n) { const L = (a, b, c, p) => Math.pow(Math.max(0, n[0] * a + n[1] * b + n[2] * c), p); return .16 + .62 * L(-.42, .72, .55, 1.3) + .85 * L(-.30, .55, .78, 9) + .42 * L(.86, .10, .50, 5) + .20 * Math.max(0, -n[1]); }
  ramp(st, v) { v = Math.max(0, Math.min(.999, v / 1.45)) * (st.length - 1); const i = Math.floor(v), f = v - i, a = st[i], b = st[i + 1]; return `rgb(${a.map((k, j) => Math.round(k + (b[j] - k) * f)).join(',')})`; }
  // draws one bevelled solid; returns the screen path of its front
  mesh(x, sh, o) {
    const cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), S = o.S, P = (p, z) => { z += o.z0 || 0; const X = p[0] * cy + z * sy, Z = -p[0] * sy + z * cy, Y = p[1] * cp - Z * sp, z2 = p[1] * sp + Z * cp, k = S / (1 - z2 * .16); return [o.cx + X * k, o.cy - Y * k * (o.flip ? -1 : 1), z2]; };
    const rn = (a, b, c) => { const X = a * cy + c * sy, Z = -a * sy + c * cy; return [X, b * cp - Z * sp, b * sp + Z * cp]; }, back = cy < 0, F = back ? -1 : 1, d = sh.d, b = sh.b, q = [];
    sh.loops.forEach(({ l, N, inn }) => { const n = l.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, N3 = rn(N[i][0], N[i][1], 0); if (N3[2] > .002) { const v = [P(l[i], F * (d - b)), P(l[j], F * (d - b)), P(l[j], -F * d), P(l[i], -F * d)]; q.push([(v[0][2] + v[2][2]) / 2, v, N3, 0]); }
      const M = rn(N[i][0] * .72, N[i][1] * .72, F * .69); if (M[2] > 0) { const v = [P(l[i], F * (d - b)), P(l[j], F * (d - b)), P(inn[j], F * d), P(inn[i], F * d)]; q.push([v[2][2] + 5, v, M, 1]); } } });
    q.sort((a, c) => a[0] - c[0]); x.lineWidth = .5; q.forEach(([, v, N, t]) => { const c = this.ramp(t ? o.bevel : o.side, this.lum(N) * (o.gain || 1)); x.fillStyle = c; x.strokeStyle = c; x.beginPath(); v.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.closePath(); x.fill(); x.stroke(); });
    const f = new Path2D(); sh.loops.forEach(({ inn }) => { inn.forEach((p, i) => { const s = P(p, F * d); f[i ? 'lineTo' : 'moveTo'](s[0], s[1]); }); f.closePath(); }); x.fillStyle = o.face(this.lum(rn(0, 0, F)), P); x.fill(f, 'evenodd'); return f;
  }
  outline(sh, o) { const cy = Math.cos(o.yaw), f = new Path2D(); sh.loops.forEach(({ l }) => { l.forEach((p, i) => { const X = o.cx + p[0] * cy * o.S, Y = o.cy - p[1] * o.S; f[i ? 'lineTo' : 'moveTo'](X, Y); }); f.closePath(); }); return f; }
  ease(a) { a = Math.max(0, Math.min(1, a)); return a < .5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2; }
  draw(ms, still) {
    if (!this.ready) return; const x = this.x, q = this.q, k = this.c.width / q.W, t = still ? 4 : Math.max(0, ms / 1000 - this.delay);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.c.width, this.c.height); x.setTransform(k, 0, 0, k, 0, 0); x.save(); if (q.tile) x.clip(this.tile); this[this.kind](x, t, q, k); x.restore(); this.on = true; if (!q.tile) return;
    x.lineWidth = 1.6; const e = x.createLinearGradient(0, 0, 180, 180); e.addColorStop(0, 'rgba(255,255,255,.6)'); e.addColorStop(.45, 'rgba(255,255,255,.06)'); e.addColorStop(1, 'rgba(255,255,255,.3)'); x.strokeStyle = e; x.stroke(this.tile);
  }
  // Black Crown's own look: a black page, violet light from below, a fine drift of stars, the white crown
  ['crown'](x, t, Q, K) {
    const { W, H, cx, cy, s } = Q, S = 56 * s, z = Math.max(W, H); x.fillStyle = '#07040f'; x.fillRect(0, 0, W, H);
    const pu = .5 + .5 * Math.sin(t * .8); let g = x.createRadialGradient(cx, cy + 40 * s, 0, cx, cy + 40 * s, z * .78); g.addColorStop(0, `rgba(124,58,237,${.62 + .10 * pu})`); g.addColorStop(.45, 'rgba(76,29,149,.42)'); g.addColorStop(1, 'rgba(20,6,50,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    this.stars.forEach((p) => { const Y = (((p.y - t * p.v * .35) % 1) + 1) % 1 * H, X = ((p.x + t * p.v * .15) % 1) * W; x.globalAlpha = .12 + .5 * Math.pow(.5 + .5 * Math.sin(t * 1.1 + p.w), 2); x.fillStyle = p.s > 1 ? '#c4b5fd' : '#ffffff'; x.beginPath(); x.arc(X, Y, p.s * .8 * (s > 1 ? 1.25 : 1), 0, 6.3); x.fill(); }); x.globalAlpha = 1;
    const inn = this.ease(t / 1.1), yaw = .30 * Math.sin(t * .75) + .5 * (1 - inn), by = Math.sin(t * 1.1) * 1.2 * s, V = [[46, 16, 104], [109, 60, 214], [167, 139, 250], [221, 208, 255], [255, 255, 255], [255, 255, 255]];
    const o = { yaw, pitch: .05, S: S * (.94 + .06 * inn), cx, cy: cy + by, bevel: V.slice(1), side: V.slice(0, 5), face: () => '#ffffff' };
    x.save(); x.globalAlpha = inn; x.shadowColor = 'rgba(139,92,246,.75)'; x.shadowBlur = 17 * s * K; x.fillStyle = '#6d28d9'; x.fill(this.outline(this.solid[0], o), 'evenodd'); x.shadowBlur = 0; const f = this.mesh(x, this.solid[0], o);
    const u = ((t - 1.6) % 5.5) / 1.3; if (u > 0 && u < 1) { x.clip(f, 'evenodd'); const c = cx - 90 * s + 180 * s * u, h = x.createLinearGradient(c - 20 * s, cy - 20 * s, c + 20 * s, cy + 12 * s); h.addColorStop(0, 'rgba(139,92,246,0)'); h.addColorStop(.5, 'rgba(139,92,246,.55)'); h.addColorStop(1, 'rgba(139,92,246,0)'); x.fillStyle = h; x.fillRect(0, 0, W, H); } x.restore();
  }
  // FestX's own look: the X lit in neon over their sunset bay, teal water, palms moving in the breeze
  ['festx'](x, t, Q, K) {
    const { W, H, cx, cy, s, hz } = Q, ps = Q.palm, b = .5 + .5 * Math.sin(t * .6); let g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#241a55'); g.addColorStop(.34, '#5a2f7d'); g.addColorStop(.64, '#b04a82'); g.addColorStop(.86, '#f0785f'); g.addColorStop(1, '#ffb45c'); x.fillStyle = g; x.fillRect(0, 0, W, hz + 1);
    this.cl.forEach((c) => { const X = ((c.x + t * c.v * .4) % 1.5 - .25) * W, Y = c.y * hz, w = c.w * W; const h = x.createRadialGradient(X, Y, 1, X, Y, w / 2); h.addColorStop(0, `rgba(255,150,130,${c.a * 1.6})`); h.addColorStop(1, 'rgba(255,130,140,0)'); x.save(); x.translate(X, Y); x.scale(1, .12); x.translate(-X, -Y); x.fillStyle = h; x.fillRect(X - w / 2, Y - w / 2, w, w); x.restore(); });
    x.globalCompositeOperation = 'lighter'; g = x.createRadialGradient(cx, hz, 2 * s, cx, hz, (96 + 6 * b) * s); g.addColorStop(0, `rgba(255,224,140,${.72 + .10 * b})`); g.addColorStop(.22, 'rgba(255,170,90,.38)'); g.addColorStop(1, 'rgba(255,90,110,0)'); x.fillStyle = g; x.fillRect(0, 0, W, hz); x.globalCompositeOperation = 'source-over';
    x.save(); x.beginPath(); x.rect(0, 0, W, hz); x.clip(); x.fillStyle = '#ffeeb0'; x.beginPath(); x.arc(cx, hz + 1 * s, 13 * s, 0, 6.3); x.fill(); x.restore();
    g = x.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#8a5f86'); g.addColorStop(.22, '#2f6c8c'); g.addColorStop(1, '#0d2f4f'); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
    const deep = H - hz; x.globalCompositeOperation = 'lighter'; g = x.createLinearGradient(cx - 46 * s, 0, cx + 46 * s, 0); g.addColorStop(0, 'rgba(255,170,90,0)'); g.addColorStop(.5, 'rgba(255,190,110,.34)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(cx - 46 * s, hz, 92 * s, deep);
    this.gl.forEach((p) => { const Y = hz + 1 + p.y * (deep - 2), sp = (10 + p.y * 64) * s, X = cx + (p.x - .5) * 2 * sp + Math.sin(t * p.v * .7 + p.w) * 3; x.globalAlpha = .10 + .7 * Math.pow(.5 + .5 * Math.sin(t * p.v * 1.3 + p.w), 3); x.fillStyle = '#ffd592'; x.fillRect(X - p.l * s / 2, Y, p.l * s * (.5 + p.y), 1.3 * Math.min(1.6, s)); }); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    const st = [[0, .1], [.45, .9], [.53, .3], [.68, 1]]; let on = 1; st.forEach(([a, v]) => { if (t >= a && t < 1) on = v; });
    const z = Math.ceil(150 * s * K), O = this.o, y = this.ox; if (O.width !== z) O.width = O.height = z; y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, z, z); const M = z / 150; y.setTransform(M, 0, 0, M, 0, 0);
    const yaw = .24 * Math.sin(t * .7), RR = [[70, 0, 6], [120, 0, 8], [190, 6, 12], [255, 40, 34], [255, 140, 110], [255, 226, 208]], base = { yaw, pitch: 0, S: 49, cx: 75, cy: 75, bevel: RR.slice(1), side: RR.slice(0, 5), gain: .35 + .65 * on };
    const face = (dark) => (L, P) => { const a = P([-1, 1], 0), e = P([1, -1], 0), G = y.createLinearGradient(a[0], a[1], e[0], e[1]); if (dark) { G.addColorStop(.30, '#4a0207'); G.addColorStop(.50, '#5e0308'); G.addColorStop(.74, '#d40a0d'); G.addColorStop(1, '#ff0f0f'); } else { G.addColorStop(0, '#ff1a12'); G.addColorStop(1, '#ff0808'); } return G; };
    [[this.solid[0], true, -.035], [this.solid[1], false, .035]].forEach(([sh, dark, z0]) => this.mesh(y, sh, { ...base, z0, face: face(dark) }));
    const X0 = cx - 75 * s, Y0 = cy - 75 * s + Math.sin(t * 1.1) * 1.1 * s, D = 150 * s; x.save(); x.beginPath(); x.rect(0, hz, W, deep); x.clip(); const n = 14; for (let i = 0; i < n; i++) { const f = i / n; x.globalAlpha = .30 * (1 - f) * on; x.drawImage(O, 0, Math.max(0, 128 - f * 110 - 110 / n) * M, z, 110 / n * M, X0 + Math.sin(t * 1.8 + i * 1.1) * (1 + f * 3) * s, hz + f * deep, D, deep / n + .6); } x.restore();
    x.save(); x.globalAlpha = .3 + .7 * on; x.shadowColor = `rgba(255,45,48,${.9 * on})`; x.shadowBlur = (13 + 4 * b) * on * K * s; x.drawImage(O, X0, Y0, D, D); x.shadowColor = `rgba(255,235,230,${.7 * on})`; x.shadowBlur = 2.4 * K * s; x.drawImage(O, X0, Y0, D, D); x.restore();
    const palm = (X, Y, r, z, al) => { x.save(); x.translate(X, Y); x.rotate(r); x.globalAlpha = al; x.drawImage(this.im, 320, 0, 320, 230, -z / 2, -z * .42, z, z * .72); x.restore(); };
    palm(10 * s * ps, H - 16 * s * ps, -.12 + Math.sin(t * .9) * .05, 98 * s * ps, .88); palm(W - 4 * s * ps, -4, 2.75 + Math.sin(t * .75 + 1) * .05, 96 * s * ps, .82); x.globalAlpha = 1;
  }
}

  /* ---------- the page itself ---------- */
  const root = document.documentElement, $ = (s) => document.querySelector(s), img = 'assets/';
  const pc = matchMedia('(min-width: 1000px) and (min-aspect-ratio: 11/10)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const partners = ['crown', 'festx'].map((k) => ({ k, el: $('.' + k), c: $('.' + k + ' canvas') }));
  const prize = $('.prize'), lead = $('.lead'), cells = [...document.querySelectorAll('.count b')], shade = $('.shade'), still = $('.watch img');
  const now = () => Date.now() + skew, open = () => root.classList.contains('now');
  let skew = 0, slow = 0, unit = 1, watch = null, wt = 0, wall = null, icons = [], shown = [], n = 0, done = '', cx = 0, cy = 0, sway = 0, lift = 0, py = 0, pp = 0;
  const start = performance.now();

  // the scenes behind each partner once the two of them have the page to themselves
  const SCENES = {
    phone: { crown: { W: 350, H: 304, cx: 175, cy: 112, s: 1.35, tile: false }, festx: { W: 350, H: 304, cx: 175, cy: 108, s: 1.42, tile: false, hz: 176, palm: 1 } },
    pc: { crown: { W: 626, H: 592, cx: 313, cy: 232, s: 2.55, tile: false }, festx: { W: 626, H: 592, cx: 313, cy: 222, s: 2.6, tile: false, hz: 348, palm: .95 } }
  };

  /* ---------- wallpaper ---------- */
  function makeWall() {
    const c = $('.wall canvas'), g = c.getContext('webgl', { antialias: false, alpha: false }); if (!g) return null;
    const sh = (k, src) => { const o = g.createShader(k); g.shaderSource(o, src); g.compileShader(o); return o; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 s;uniform float t,z;uniform vec2 m;
      void main(){vec2 u=gl_FragCoord.xy/s.x;u=u*z+m*.06;vec2 p=u+vec2(.3,.1);float w=t*.16;
      for(int i=1;i<5;i++){float f=float(i);p.x+=.42/f*sin(f*1.7*p.y+w+f*1.3);p.y+=.38/f*cos(f*1.5*p.x-w*.8+f*.7);}
      float a=sin(p.x*3.1+p.y*2.2),b=sin(p.y*3.4-p.x*1.3+w);
      vec3 c=mix(vec3(.03,.07,.38),vec3(.06,.27,.86),smoothstep(-1.,.7,a));
      c=mix(c,vec3(.45,.36,.98),smoothstep(.45,1.,b)*.55);
      c+=vec3(.6,.85,1.)*pow(max(0.,1.-abs(a-.15)*1.1),5.)*.2;c+=vec3(.6,.85,1.)*pow(max(0.,1.-abs(b+.1)*1.5),7.)*.12;
      c*=.8+.2*smoothstep(-1.,1.,a+b);gl_FragColor=vec4(c,1.);}`));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const U = (k) => g.getUniformLocation(p, k), s = U('s'), t = U('t'), z = U('z'), m = U('m'); c.style.opacity = '1';
    return { c, draw(time) { g.viewport(0, 0, c.width, c.height); g.uniform2f(s, c.width, c.height); g.uniform1f(z, 1.25 * Math.max(1, Math.min(1.85, innerWidth / 780))); g.uniform1f(t, time + 20); g.uniform2f(m, cx, cy); g.drawArrays(g.TRIANGLES, 0, 3); } };
  }

  /* ---------- sizes: canvases are kept as sharp as the screen, within reason ---------- */
  function fit(c, w, h, cap) {
    const k = Math.min(Math.max(devicePixelRatio || 1, 1.5), 2.5, Math.sqrt(cap / (w * h))) * [1, .85, .7][Math.min(slow, 2)], W = Math.round(w * k), H = Math.round(h * k);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  }
  function layout(fresh) {
    unit = $('.unit').getBoundingClientRect().width / 100; done = '';
    const W = innerWidth, H = Math.max(innerHeight, $('.wall').clientHeight), k = Math.min(.67, 640 / Math.max(W, H));
    if (wall) { wall.c.width = Math.round(W * k); wall.c.height = Math.round(H * k); }
    partners.forEach(({ c }) => { const r = c.parentNode; fit(c, r.clientWidth, r.clientHeight, 1.1e6); });
    if (watch) { const b = $('.watch'); fit(watch.c, b.clientWidth, b.clientHeight, 1.5e6); }
    if (fresh) icons = partners.map(({ k: key, el, c }, i) => ({ el, i: new LiveIcon(c, key, img + 'palms.webp', open() ? .7 + i * .25 : .5 + i * .2, open() ? {} : SCENES[pc.matches ? 'pc' : 'phone'][key]), t0: performance.now() }));
  }

  /* ---------- the watch ---------- */
  function makeWatch() {
    const old = $('.watch canvas'), c = old.cloneNode(); old.replaceWith(c); c.width = c.height = 2;
    const w = new Watch3D(c, { photo: img + 'watch-photo.webp', bits: img + 'watch-parts.webp', bezel: img + 'watch-bezel.webp' }, OUTLINE, () => { wt = performance.now(); done = ''; });
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); w.ok = false; if (watch === w) photo(true); });
    c.addEventListener('webglcontextrestored', () => { if (watch === w && open()) { watch = makeWatch(); layout(false); } });
    return w;
  }
  // devices that can't run the 3D watch get a photo of it
  function photo(on) { if (on && !still.src) still.src = still.dataset.src; still.style.opacity = on ? '1' : '0'; }
  function drawWatch(t, calmNow) {
    if (!watch) return; if (!watch.ok) { if (t - start > 2500) photo(true); return; }
    const d = new Date(), a = t - wt, D = Math.PI / 180, s = calmNow ? 0 : d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
    const e = calmNow ? 0 : Math.pow(1 - Math.min(1, a / 3400), 4), sw = calmNow ? 0 : Math.exp(-a / 620) * Math.cos(a / 420), lim = (v, l) => l * Math.tanh(v / l);
    const yaw = lim(cx * .36 - sw * .85, .56), pitch = lim(cy * .13 + sw * .22 + .02, .34);
    // the bracelet trails behind the case, link by link
    sway += (lim((py - yaw) * 34, 1) - sway) * .09; lift += (lim((pp - pitch) * 34, 1) - lift) * .09; py = yaw; pp = pitch;
    watch.setDate(String(d.getDate())); const big = pc.matches;
    watch.draw({ yaw, pitch, scale: (big ? .545 : .25) * watch.c.width / (big ? 640 : 310), light: calmNow ? 1 : Math.min(1, a / 1500), tint: [.05, .10, .30], time: calmNow ? 0 : t / 1000, sway, lift, h: (h * 30 - 360 * e) * D, m: (m * 6 - 1440 * e) * D, s: (s * 6 - 720 * e) * D });
    if (still.style.opacity === '1') photo(false); shade.style.transform = `translate3d(${-yaw * 34}px, ${10 - pitch * 26}px, 0)`;
  }

  /* ---------- countdown, and the switch when it reaches zero ---------- */
  function count(calmNow) {
    if (!open()) return; const left = Math.ceil((window.ROLEX_CLOSES_AT - now()) / 1000); if (!(left > 0)) return close();
    const p = (v) => String(v).padStart(2, '0'), d = Math.floor(left / 86400), v = [String(d), p(Math.floor(left / 3600) % 24), p(Math.floor(left / 60) % 60), p(left % 60)];
    if (v.join() === shown.join()) return;
    lead.textContent = d >= 7 ? 'Entries close in' : d >= 1 ? 'Final week. Entries close in' : 'Last day. Entries close in';
    v.forEach((x, i) => { if (x === shown[i]) return; cells[i].textContent = x; if (!calmNow && shown.length && cells[i].animate) cells[i].animate([{ transform: 'translateY(-55%) scale(.8)', opacity: 0 }, { transform: 'translateY(6%) scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' }); }); shown = v;
  }
  function close() {
    root.className = root.className.replace(/\bnow\b/, 'after'); const w = watch; watch = null; prize.remove();
    if (w && w.g) { const x = w.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } layout(true);
  }
  // a phone whose clock is wrong still follows the real time
  try { fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then((r) => { const t = Date.parse(r.headers.get('date')) + (Number(r.headers.get('age')) || 0) * 1000, o = t - Date.now(); if (Math.abs(o) > 120000 && open()) skew = o; }).catch(() => {}); } catch (e) {}

  /* ---------- run ---------- */
  let last = 0, gaps = [], before = 0, settled = false;
  function pace(t) { // if a device struggles, do less work; if that doesn't help, put it back
    const g = t - last; last = t; if (settled || t - start < 3500 || g > 400) return; gaps.push(g); if (gaps.length < 70) return;
    const mid = gaps.sort((a, b) => a - b)[35]; gaps = [];
    if (before && mid > before * .9) { slow--; settled = true; } else if (mid > 25 && slow < 3) { before = mid; slow++; } else { settled = true; return; }
    root.classList.toggle('lite', slow >= 2); layout(false);
  }
  function frame(t) {
    requestAnimationFrame(frame); t = performance.now(); const c = calm.matches; n++; count(c); if (!c) pace(t);
    if (c) { const k = new Date().getMinutes() + (watch && watch.ok ? 'w' : '') + icons.map(({ i }) => i.ready).join(); if (k === done) return; done = k; }
    cx = c ? 0 : Math.sin(t / 1900) * .7 + Math.sin(t / 3100 + 2) * .3; cy = c ? 0 : Math.sin(t / 2700 + 1) * .7;
    drawWatch(t, c);
    icons.forEach((o, i) => { if (c || (n + i) % (slow ? 3 : 2) === 0) { o.i.draw(t - o.t0, c); if (o.i.on) o.el.classList.add('live'); } });
    if (wall && (c || n % (slow > 2 ? 4 : 2) === 1)) wall.draw(c ? 9 : t / 1000);
  }
  if (!open()) prize.remove(); count(true); if (open()) watch = makeWatch();
  wall = makeWall(); layout(true); requestAnimationFrame(frame);
  let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => layout(false), 120); });
  const flip = () => layout(true); pc.addEventListener ? pc.addEventListener('change', flip) : pc.addListener(flip);
})();
