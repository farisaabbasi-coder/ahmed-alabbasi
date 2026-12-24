// The wall his name stands on, further along: engraved certificates screwed to it, the years standing on it, and Ahmed in front of it.
// The page lays everything out. This draws it with real thickness, shadows and shine, all from the one lamp.
import * as T from 'three';
const frag = /* glsl */`
precision highp float; precision highp int; out vec4 outc;
uniform vec2 res,Cc,aSize; uniform float dpr,time,Dc,bevW; uniform vec3 lamp; uniform sampler2D tA,tF,tM,tN; uniform vec4 pr[6],pu[6],yr[2],yu[2],fr,lg; uniform vec3 pk[6];
uvec2 pc(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 h2(vec2 p){return vec2(pc(uvec2(ivec2(floor(p))+32768)))/4294967295.;} float h1(vec2 p){return h2(p).x;}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
#define G(o) dot(h2(i+o)*2.-1.,f-o)
return mix(mix(G(vec2(0,0)),G(vec2(1,0)),u.x),mix(G(vec2(0,1)),G(vec2(1,1)),u.x),u.y);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 boxn(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;vec2 n=q.x>0.&&q.y>0.?normalize(q):q.x>q.y?vec2(1.,0.):vec2(0.,1.);return n*sign(p);}
const float WD=26.,YH=20.,R0=5.;
float keyAt(vec2 X){vec2 v=lamp.xy-X;float d=dot(v,v)/(lamp.z*lamp.z);return pow(1./(1.+d*.62),1.05);}
vec2 under(vec2 p,float b){return Cc+(p-Cc)*(1.+b/Dc);}                       // the point seen b pixels behind the page
float yearAt(int i,vec2 X,float lod){vec2 q=(X-yr[i].xy)/yr[i].zw;if(abs(q.x)>1.||abs(q.y)>1.)return 0.;return textureLod(tA,mix(yu[i].xy,yu[i].zw,q*.5+.5),lod).b;}
float yearS(int i,vec2 X){vec2 q=(X-yr[i].xy)/yr[i].zw;if(abs(q.x)>1.||abs(q.y)>1.)return 0.;return textureLod(tA,mix(yu[i].xy,yu[i].zw,q*.5+.5),0.).g;} // distance from the edge of a numeral
// one certificate: metal, chamfer, engraved words, four screws
float plate(int i,vec2 X,float sd){vec2 b=pr[i].zw,q=X-pr[i].xy;float kind=pk[i].x,key=keyAt(X);vec2 uv=mix(pu[i].xy,pu[i].zw,q/b*.5+.5),e=vec2(1.15)/aSize;float m=texture(tA,uv).r;
  vec2 g=vec2(texture(tA,uv+vec2(e.x,0.)).r-texture(tA,uv-vec2(e.x,0.)).r,texture(tA,uv+vec2(0.,e.y)).r-texture(tA,uv-vec2(0.,e.y)).r);vec2 l=normalize(lamp.xy-X+1e-3);float slope=dot(g,l);
  vec2 hl=mix(Cc,lamp.xy,Dc/(Dc+lamp.z)),d=X-hl;float r2=dot(d,d),t;
  if(kind<.5){float sheen=.215*exp(-r2/(430.*430.))+.115*exp(-r2/(1100.*1100.));t=.040+.034*key+sheen*(1.+.10*gn(X*.9)+.10*gn(X*2.3))+.010*gn(X*1.9);float txt=(.66+.32*key)*(1.+.05*gn(X*vec2(.05,1.3)));t=mix(t,txt,m)+slope*.34*(.4+key);}
  else if(kind<1.5){float st=gn(vec2(X.x*.012,X.y*1.45))*.6+gn(vec2(X.x*.05,X.y*2.6))*.4;float band=.30*exp(-d.x*d.x/(250.*250.))+.17*exp(-d.x*d.x/(820.*820.));t=(.50+.20*key+band)*(1.+.11*st);t=mix(t,.055,m*.96)-slope*.30*(.4+key);}
  else{t=(.76+.20*key)+.10*exp(-r2/(170.*170.));t=mix(t,.06,m*.96)-slope*.22;}
  float k=smoothstep(-3.8,-2.4,sd);vec2 n=boxn(q,b,R0);float f=max(dot(n,l),0.);float ch=kind<.5?.10+.72*pow(f,1.4)*(.35+key):kind<1.5?.42+.62*pow(f,1.4)*(.35+key):.62+.38*f;t=mix(t,ch,k);
  // screws
  vec2 s=abs(q)-(b-vec2(20.));vec2 sg=sign(q);float sr=length(s);if(sr<8.5){float a=h1(vec2(float(i)*7.+sg.x*3.+5.,sg.y*5.+9.))*3.14159;vec2 o=s*sg;float base=kind<.5?.19:.62;float hd=base*(.55+.6*key)*(1.+.7*dot(o/6.2,l))+.05*gn(vec2(sr*3.,0.));float slot=smoothstep(1.35,.75,abs(dot(o,vec2(cos(a),sin(a)))))*smoothstep(5.6,5.,sr);hd=mix(hd,.02,slot*.92);float rim=smoothstep(7.8,6.6,sr);t=mix(t*mix(1.,.35,smoothstep(8.5,7.,sr)),hd,rim);}
  return t;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr;float jit=h1(gl_FragCoord.xy+floor(time*14.)*vec2(7.,13.));float c=-1.;float cover=1.;
  for(int i=0;i<6;i++){if(pr[i].z<1.)continue;vec2 X=under(p,-pk[i].y);float sd=box(X-pr[i].xy,pr[i].zw,R0);if(sd<.6){float a=smoothstep(.6,-.6,sd*dpr);c=plate(i,X,min(sd,0.));cover=a;break;}
    bool hit=false;vec2 Xs;for(int j=1;j<=5;j++){Xs=under(p,mix(-pk[i].y,WD-4.,(float(j)-.5+jit*.5)/5.));if(box(Xs-pr[i].xy,pr[i].zw,R0)<0.){hit=true;break;}}
    if(hit){vec2 n=boxn(Xs-pr[i].xy,pr[i].zw,R0);float f=max(dot(n,normalize(lamp.xy-Xs)),0.);float bs=pk[i].x<.5?.05:pk[i].x<1.5?.40:.66;c=bs*(.28+1.1*f);cover=1.;break;}}
  if(c<0.&&lg.z>1.){vec2 X=under(p,-34.),q=X-lg.xy;float sd=box(q,lg.zw,3.);if(sd<.6){float key=keyAt(X);vec2 l=normalize(lamp.xy-X+1e-3);cover=smoothstep(.6,-.6,sd*dpr);float f=dot(boxn(q,lg.zw,3.),l);c=.86*(.55+.50*key)*(1.+.02*gn(X*.05))+max(0.,f)*.20*smoothstep(-4.,-1.5,sd)-max(0.,-f)*.26*smoothstep(-4.,-1.5,sd);}
    else{bool hit=false;vec2 Xs;for(int j=1;j<=7;j++){Xs=under(p,mix(-34.,WD,(float(j)-.5+jit*.5)/7.));if(box(Xs-lg.xy,lg.zw,3.)<0.){hit=true;break;}}if(hit){float up=step(Xs.y,lg.y);c=.84*mix(.50,.74+.22*keyAt(Xs),up);cover=1.;}}}
  if(c<0.||cover<1.){float top=c;
    vec2 X=under(p,WD);float key=keyAt(X);vec2 l=(lamp.xy-X)/lamp.z;float hit=0.,side=0.;vec2 Xy=X;int which=-1;
    for(int i=0;i<2;i++){if(yr[i].z<1.)continue;if(abs(X.x-yr[i].x)>yr[i].z+240.||abs(X.y-yr[i].y)>yr[i].w+170.)continue;vec2 Xf=under(p,WD-YH);float m=yearAt(i,Xf,0.);if(which<0||abs(X.y-yr[i].y)<abs(X.y-yr[which].y))which=i;if(m>hit){hit=m;}if(m<.98)for(int j=1;j<=7;j++)side=max(side,yearAt(i,under(p,WD-YH*(1.-(float(j)-.5+jit*.5)/7.)),0.));}
    if(hit>.5)Xy=under(p,WD-YH);
    float a=.84+.03*gn(X*.0055+3.);vec2 e0=vec2(1.5,0.);
    #define PL(q) (gn((q)*.018)*3.2+gn((q)*.047+9.)*1.1+gn((q)*.14+4.)*.42)
    float p0=PL(X);float grade=1.+.075*dot(vec2(PL(X+e0)-p0,PL(X+e0.yx)-p0),l);
    float sh=0.,ao=0.;vec2 to=lamp.xy-X;
    for(int i=0;i<6;i++){if(pr[i].z<1.)continue;vec2 q0=X-pr[i].xy;float far=box(q0,pr[i].zw,R0);if(far>170.)continue;float H=WD+pk[i].y;for(int j=0;j<6;j++){float t=(float(j)+jit)/6.;float h=t*H;float w=1.2+t*t*15.+t*4.;sh=max(sh,smoothstep(w,-w,box(q0+to*(h/lamp.z),pr[i].zw,R0+w*.8))*(1.-.30*t));}ao=max(ao,exp(-max(far,0.)/16.)*.34);}
    if(which>=0){for(int j=0;j<11;j++){float t=(float(j)+jit)/11.;vec2 Xl=X+to*(t*YH*1.9/lamp.z);float lo=max(0.,.6+3.3*t),s=max(yearAt(0,Xl,lo),yearAt(1,Xl,lo));sh=max(sh,smoothstep(.25,.75,s)*(1.-.45*t));}ao=max(ao,yearAt(which,X,4.6)*.55);}
    if(lg.z>1.){vec2 q0=X-lg.xy;float far=box(q0,lg.zw,3.);if(far<150.){for(int j=0;j<6;j++){float t=(float(j)+jit)/6.;float w=1.5+t*t*22.+t*4.;sh=max(sh,smoothstep(w,-w,box(q0+to*(t*60./lamp.z),lg.zw,3.+w*.8))*(1.-.35*t));}ao=max(ao,exp(-max(far,0.)/20.)*.30);}}
    if(fr.z>1.){vec2 q=(X+to*.15-fr.xy)/fr.zw;if(abs(q.x)<1.3&&q.y>-1.35&&q.y<1.1){vec2 u=clamp(q*.5+.5,vec2(.0),vec2(1.));float s=textureLod(tM,vec2(u.x,1.-u.y),5.).r*smoothstep(1.3,.92,abs(q.x))*smoothstep(1.02,.97,q.y);sh=max(sh,s*.60);}}
    float amb=.52,K=.60;float w0=a*grade*(amb*(1.-ao)+K*key*(1.-.84*sh*(1.-hit)));
    if(which>=0){float bev=0.;if(hit>.003){vec2 px=vec2(1.25/dpr,0.);vec2 g=vec2(yearS(which,Xy+px)-yearS(which,Xy-px),yearS(which,Xy+px.yx)-yearS(which,Xy-px.yx))*bevW*dpr*.4;float v=yearS(which,Xy);bev=clamp(dot(-g,normalize(l+1e-3))*(1.-v*v)*.70,-.66,.8);}float face=a*1.12*(amb+K*key)*(1.+bev);float sd=a*(amb*.6+K*key*.12);w0=mix(w0,sd,smoothstep(.2,.8,side)*(1.-hit));w0=mix(w0,face,hit);}
    if(fr.z>1.){vec2 Xf=under(p,-16.);vec2 q=(Xf-fr.xy)/fr.zw;if(abs(q.x)<1.&&abs(q.y)<1.){vec2 u=vec2(q.x*.5+.5,.5-q.y*.5);float m=texture(tM,u).r;if(m>.003){vec3 nm=texture(tN,u).rgb;vec3 n=normalize(vec3(nm.xy*2.-1.,.62)),Lp=normalize(vec3(lamp.xy-Xf,lamp.z*.95));float f=texture(tF,u).r*(.74+.34*max(dot(n,Lp),0.)*(.6+.55*keyAt(Xf)));vec2 gs=floor(time*14.)*vec2(17.3,9.1);f+=(gn(Xf*.83+gs)*.6+gn(Xf*1.7+gs.yx)*.7)*.105*sqrt(max(f*(1.04-f),0.));w0=mix(w0,f,m);}}}
    c=top<0.?w0:mix(w0,top,cover);
}
  c=c/(1.+max(0.,c-.82)*1.2);float gg=h1(gl_FragCoord.xy/max(1.,dpr*.9)+floor(time*14.)*vec2(37.,91.))+h1(gl_FragCoord.yx/max(1.,dpr*.9)+floor(time*14.)*vec2(17.,53.))-1.;c+=gg*(.014+.066*c*(1.-c)*1.6);outc=vec4(vec3(clamp(c,0.,1.)),1.);}`;

// copies the words of an element onto the canvas exactly where the page puts them
const WIDTHS = [[81, 'condensed'], [94, 'semi-condensed'], [106, 'normal'], [119, 'semi-expanded'], [999, 'expanded']];
function words(q, e, x0, y0, k, edge = 0) {
  const c = getComputedStyle(e), rtl = c.direction === 'rtl', st = WIDTHS.find(w => parseFloat(c.fontStretch) < w[0])[1]; q.font = `${c.fontWeight} ${st} ${parseFloat(c.fontSize) * k}px ${c.fontFamily}`; try { q.letterSpacing = (parseFloat(c.letterSpacing) || 0) * k + 'px'; } catch { /* older Safari */ } q.direction = c.direction; q.textAlign = rtl ? 'right' : 'left'; q.textBaseline = 'alphabetic';
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(), lines = []; let n; while ((n = w.nextNode())) for (const m of n.data.matchAll(/\S+\s*/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].trimEnd().length); const b = r.getClientRects()[0]; if (!b) continue; const l = lines[lines.length - 1]; if (l && Math.abs(l.y - b.top) < b.height * .5) { l.t += m[0]; l.x0 = Math.min(l.x0, b.left); l.x1 = Math.max(l.x1, b.right); } else lines.push({ t: m[0], y: b.top, h: b.height, x0: b.left, x1: b.right }); }
  const M = q.measureText('Hg'), up = M.fontBoundingBoxAscent, dn = M.fontBoundingBoxDescent; q.globalAlpha = parseFloat(c.opacity) || 1; const all = f => { for (const l of lines) f(l.t.trimEnd(), (((rtl ? l.x1 : l.x0) - x0) * k), (l.y - y0) * k + (l.h * k - up - dn) / 2 + up); };
  if (!edge) all((...a) => q.fillText(...a)); else { q.lineJoin = 'round'; q.fillStyle = 'rgb(0,255,0)'; all((...a) => q.fillText(...a)); q.globalCompositeOperation = 'source-atop'; for (let i = 9; i >= 0; i--) { q.lineWidth = 2 * edge * k * (i + .5) / 10; q.strokeStyle = `rgb(0,${Math.round(i * 25.5)},0)`; all((...a) => q.strokeText(...a)); } } q.globalAlpha = 1; }

export class Wall {
  constructor(r, tex) { this.r = r; const v4 = n => Array.from({ length: n }, () => new T.Vector4()); this.u = { res: { value: new T.Vector2() }, Cc: { value: new T.Vector2() }, aSize: { value: new T.Vector2(1, 1) }, dpr: { value: 1 }, time: { value: 0 }, Dc: { value: 1500 }, bevW: { value: 3.2 }, lamp: { value: new T.Vector3() }, tA: { value: null }, tF: { value: tex.L }, tM: { value: tex.M }, tN: { value: tex.N }, pr: { value: v4(6) }, pu: { value: v4(6) }, yr: { value: v4(2) }, yu: { value: v4(2) }, fr: { value: new T.Vector4() }, lg: { value: new T.Vector4() }, pk: { value: Array.from({ length: 6 }, () => new T.Vector3()) } };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, vertexShader: 'in vec3 position; void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag, depthTest: false, depthWrite: false })); m.frustumCulled = false; this.scene = new T.Scene(); this.scene.add(m); this.cam = new T.Camera(); this.canvas = document.createElement('canvas'); this.lift = [0, 0, 0, 0, 0, 0]; }
  // draw all words once into one picture; the shader engraves them
  build(dpr) { this.plates = [...document.querySelectorAll('.plate')]; this.years = [...document.querySelectorAll('.year')]; this.face = document.getElementById('face'); this.ledge = document.getElementById('ledge'); const list = [...this.plates.map((e, i) => ({ e, i })), ...this.years.map((e, i) => ({ e, i, y: 1 }))].map(o => ({ ...o, b: o.e.getBoundingClientRect() })); let k = Math.min(2, Math.max(dpr, 1.25)), W = 2048, H = 0; const pad = 10;
    const pack = () => { let x = pad, y = pad, row = 0; for (const o of list) { const w = Math.ceil(o.b.width * k), h = Math.ceil(o.b.height * k); if (x + w + pad > W) { x = pad; y += row + pad; row = 0; } if (w + 2 * pad > W) return 1e9; o.at = [x, y, w, h]; x += w + pad; row = Math.max(row, h); } return y + row + pad; }; while ((H = pack()) > 2048 && k > .5) k *= .94;
    const c = this.canvas; c.width = W; c.height = 2048; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, W, 2048); q.globalCompositeOperation = 'lighter';
    for (const o of list) { const [x, y, w, h] = o.at; q.save(); q.beginPath(); q.rect(x, y, w, h); q.clip(); q.translate(x, y); q.fillStyle = o.y ? '#00f' : '#f00'; if (o.y) { words(q, o.e, o.b.left, o.b.top, k); const t = document.createElement('canvas'); t.width = w; t.height = h; words(t.getContext('2d'), o.e, o.b.left, o.b.top, k, this.u.bevW.value); q.drawImage(t, 0, 0); } else o.e.querySelectorAll('.by,.big,h3,.tx').forEach(t => words(q, t, o.b.left, o.b.top, k)); q.restore(); (o.y ? this.u.yu : this.u.pu).value[o.i].set(x / W, y / 2048, (x + w) / W, (y + h) / 2048); if (!o.y) this.u.pk.value[o.i].x = { k: 0, s: 1, w: 2 }[o.e.classList[1]]; }
    this.tex?.dispose(); this.tex = new T.CanvasTexture(c); Object.assign(this.tex, { flipY: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, colorSpace: T.NoColorSpace, anisotropy: 4 }); this.u.tA.value = this.tex; this.u.aSize.value.set(W, 2048).multiplyScalar(1); }
  draw(vw, vh, dpr, lamp, t, dt, hover) { const u = this.u, put = (v, e) => { const b = e.getBoundingClientRect(); if (b.bottom < -160 || b.top > vh + 160) v.set(0, 0, 0, 0); else v.set(b.left + b.width / 2, b.top + b.height / 2, b.width / 2, b.height / 2); }; this.plates.forEach((e, i) => { put(u.pr.value[i], e); this.lift[i] += ((hover === e ? 12 : 0) - this.lift[i]) * Math.min(1, dt * 7); u.pk.value[i].y = this.lift[i]; }); this.years.forEach((e, i) => put(u.yr.value[i], e)); put(u.fr.value, this.face); put(u.lg.value, this.ledge);
    u.res.value.set(vw * dpr, vh * dpr); u.dpr.value = dpr; u.Cc.value.set(vw / 2, vh / 2); u.Dc.value = Math.max(1100, vw * .95); u.lamp.value.copy(lamp); u.time.value = t; this.r.render(this.scene, this.cam); }
}
