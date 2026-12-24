// The photo as a small studio: a wall with his name standing on it, Ahmed, the rest of his name, and the phone in his hand.
// Every pixel is worked out in one shader, so the light can move and the camera can travel into the phone's lens.
import * as T from 'three';

const vert = `void main(){gl_Position=vec4(position.xy,0.,1.);}`;
const frag = /* glsl */`
precision highp float; precision highp int;
uniform sampler2D tL,tM,tN,tName,tBev; uniform vec2 res,P0,cam,nameSize; uniform vec3 lamp;
uniform float bevW,k,D,D0,F,time,on,night,iris,over,floorY,fade,front,man,soft; uniform vec2 rise; out vec4 outc;
#define NM(t) dot((t).rb,rise)
const vec2 B0=vec2(380.,30.),BS=vec2(700.,610.),LENS=vec2(920.9,277.5); const float PI=3.14159265;
uvec2 pc(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 h2(vec2 p){return vec2(pc(uvec2(ivec2(floor(p))+32768)))/4294967295.;} float h1(vec2 p){return h2(p).x;}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
#define G(o) dot(h2(i+o)*2.-1.,f-o)
return mix(mix(G(vec2(0,0)),G(vec2(1,0)),u.x),mix(G(vec2(0,1)),G(vec2(1,1)),u.x),u.y);}
float vn(vec2 p){return .5+.7*gn(p);}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float dt; // how far the camera has gone, 0 at rest and 1 at the phone
vec2 at(vec2 p,float d){return P0+(p/k*(d-dt)+cam)/d;}                     // screen point to a point on the plane at depth d
vec2 nuv(vec2 X){vec2 q=(X-P0)*k/res;return vec2(q.x+.5,.5-q.y);}           // a point on a plane to the name picture
vec2 huv(vec2 X){return vec2((X.x-B0.x)/BS.x,1.-(X.y-B0.y)/BS.y);}
// the photo, in focus or not: during the opening the lens finds him
vec4 ph(sampler2D t,vec2 u,float lod){if(soft<.02)return textureLod(t,u,lod);float w=exp2(soft)*.62,a=h1(gl_FragCoord.xy*1.7+floor(time*14.))*6.2832;vec2 z=w/vec2(textureSize(t,0));vec4 s=vec4(0.);for(int i=0;i<7;i++){float f=float(i)+.5;s+=textureLod(t,u+vec2(cos(a+f*2.39996),sin(a+f*2.39996))*sqrt(f/7.)*z,max(lod,soft-1.7));}return s/7.;}
float inbox(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(u.y,1.);}

/* ---- the lens ---- */
const int NR=9; const float ZI=36.;
float ringZ(int i){return i==0?.6:i==1?2.6:i==2?5.6:i==3?9.:i==4?13.:i==5?17.5:i==6?22.5:i==7?28.:ZI;}
float ringR(int i){return i==0?8.35:i==1?7.7:i==2?7.05:i==3?6.45:i==4?5.9:i==5?5.4:i==6?4.95:i==7?4.55:4.55;}
float turned(vec2 q,float r,float sharp){vec2 l=normalize(vec2(lamp.x-LENS.x,lamp.y-LENS.y)+1e-3);vec2 n=q/max(length(q),1e-4);float a=abs(dot(n,l)),b=abs(dot(n,vec2(-l.y,l.x)));float g=.85+.15*sin(r*61.)*sin(r*23.+1.3);return (pow(a,sharp)+.28*pow(b,sharp*2.2))*g;}
vec4 barrel(vec2 p){ // everything behind the front glass, by casting the ray through a stack of rings
  vec2 o=LENS-P0-cam;float px=1./k;vec3 col=vec3(0.);float a=1.;float Rw=9.3;bool hit=false;
  for(int i=0;i<NR;i++){float z=ringZ(i),u=D+z;if(u<.35){Rw=ringR(i);continue;}
    vec2 q=(p-F*o/u)*u/F;float r=length(q),aa=max(u/F*1.2,1e-4);
    if(r>Rw){float zz=Rw/max(r/u,1e-5)-D;float th=.5+.5*sin(zz*13.);float d=exp(-max(zz,0.)*.03);col=vec3((.02+.085*th*turned(q,Rw,10.))*d);hit=true;break;}
    if(i==NR-1)break;
    float ri=ringR(i),m=smoothstep(ri-aa,ri+aa,r);
    if(m>.001){float d=exp(-z*.026);float w=(Rw-ri);float t=(r-ri)/w;float s=.016+.085*turned(q,r,16.)*d;float edge=exp(-pow((r-ri)/(w*.13+aa),2.))*(.05+.75*turned(q,r,5.))*d;float lip=exp(-pow((r-Rw)/(w*.16+aa),2.))*.09*d;
      vec3 c=vec3(s+edge+lip);if(m>.999){col=c;hit=true;break;}col=c*m;if(m>.5){hit=true;break;}}
    Rw=ri;}
  if(!hit){float u=max(D+ZI,.02);vec2 q=(p-F*o/u)*u/F;float r=length(q),aa=max(u/F*1.3,1e-4);const float N=9.;float h=iris*4.9,rot=iris*1.15+.2;float mo=-9.,id=0.,prev=dot(q,vec2(cos(rot),sin(rot)))-h,best=9.;
    for(float j=0.;j<N;j++){float a1=rot+(j+1.)*2.*PI/N;float nx=dot(q,vec2(cos(a1),sin(a1)))-h;mo=max(mo,prev);if(prev>0.&&nx<=0.){id=j;best=prev;}prev=nx;}
    float sh=.030+.050*pow(.5+.5*cos(id*2.*PI/N-1.1),1.6)*(1.-.5*smoothstep(0.,2.6,best))+.20*exp(-best/(.03+aa))*(.25+.75*pow(.5+.5*cos(id*2.*PI/N-.7),2.));sh*=mix(1.,.5,smoothstep(.5,4.55,r));
    float hole=smoothstep(aa,-aa,mo)*step(.0005,iris);col=vec3(sh)*(1.-hole);a=1.-hole;}
  // glass: the studio window mirrored on the front element, and again, smaller, inside
  float g=smoothstep(-6.,4.,D);vec2 l=normalize(vec2(lamp.x-LENS.x,lamp.y-LENS.y)+1e-3);
  if(g>0.&&D>.4){vec2 q=(p-F*o/max(D,.4))*max(D,.4)/F;float r=length(q);if(r<9.3){vec2 w=q*(1.+.012*r*r);vec2 c=w-l*4.6;float s=smoothstep(.55,-.25,rr(c,vec2(1.7,2.3),.5));s*=1.-.8*smoothstep(.16,.05,abs(c.x))-.0;vec2 c2=w+l*3.1;float s2=smoothstep(.5,-.3,rr(c2,vec2(.8,1.1),.3));float rim=pow(r/9.3,9.)*.10*(.4+.6*pow(.5+.5*dot(q/max(r,.01),l),2.));float add=(s*.34+s2*.07+rim)*g*(.35+.65*on);col+=add;a=min(1.,a+add);}}
  return vec4(col,a);}

/* ---- the top of the phone, drawn sharp at any size ---- */
float phoneTop(vec2 X,float S,vec2 l){
  float grain=vn(X*7.)*.5+vn(X*19.)*.5;float c=.052+.016*(grain-.5);
  float e=rr(X-vec2(891.,371.5),vec2(55.,117.5),15.);c+=.16*exp(-pow((e+1.3)/.8,2.))*(.35+.65*max(0.,dot(normalize(X-vec2(891.,330.)),l)));
  vec2 pc=X-vec2(888.9,278.3);float pl=rr(pc,vec2(49.4,19.6),19.6);float w=1./S;
  float ang=dot(normalize(pc+1e-3),-l);
  c=mix(c,.10+.05*ang,smoothstep(w,-w,pl));                                   // the cut in the case
  c+=(.30+.45*max(0.,ang))*exp(-pow((pl+1.5)/.55,2.))*step(pl,0.);             // its bright lip
  float inn=pl+4.6;float plate=.60-.10*smoothstep(860.,935.,X.x)+.035*(vn(X*3.)-.5)+.03*(h1(floor(X*14.))-.5);plate*=1.-.35*exp(inn*.55);
  c=mix(c,plate,smoothstep(.35+w,-.35-w,inn));
  float fl=length(X-vec2(859.4,277.8)),mi=length(X-vec2(870.2,277.8)),le=length(X-LENS);
  c=mix(c,.40+.05*sin(fl*9.)*smoothstep(2.,8.,S),smoothstep(4.3+w,4.3-w,fl));c=mix(c,.20,smoothstep(1.7+w,1.7-w,mi)*.8);
  c*=1.-.30*smoothstep(14.5,9.6,le);
  float ring=smoothstep(10.35+w,10.35-w,le);c=mix(c,.10+.62*turned(X-LENS,le,7.),ring*smoothstep(3.,14.,S));
  return c;}

/* ---- his name on the wall: real thickness, a rounded edge, and a shadow that follows the light ---- */
const float DW=1.75,TH=.05;
vec3 rel(vec2 u){vec2 e=vec2(1.25)/res;vec2 a=vec2(NM(texture(tBev,u+vec2(e.x,0.)))-NM(texture(tBev,u-vec2(e.x,0.))),NM(texture(tBev,u-vec2(0.,e.y)))-NM(texture(tBev,u+vec2(0.,e.y))));return vec3(a*bevW*.4,NM(texture(tBev,u)));} // slope and height of the rounded edge
float wallShade(vec2 X,float N0,out float key){vec2 v=lamp.xy-X;float d2=dot(v,v)/(lamp.z*lamp.z);key=pow(1./(1.+d2),1.15);return key;}
vec3 wall(vec2 p){
  float j0=h1(gl_FragCoord.xy+floor(time*14.)*vec2(7.,13.));float hit=0.;float side=0.;vec2 X=at(p,DW);
  if(front>.0){vec2 Xf=at(p,DW-TH);float m=NM(texture(tName,nuv(Xf)));hit=m;if(m<.98){for(int i=1;i<=9;i++){vec2 Xi=at(p,DW-TH*(1.-(float(i)-.5+j0*.5)/9.));side=max(side,NM(texture(tName,nuv(Xi))));}}if(hit>.5)X=Xf;}
  float key;wallShade(X,0.,key);vec2 l=(lamp.xy-X)/lamp.z;
  // plaster: slow waves and a fine tooth
  float a=.84+.03*gn(X*.006+3.);vec2 e0=vec2(1.4,0.);
  #define PL(q) (gn((q)*.021)*3.2+gn((q)*.055+9.)*1.1+gn((q)*.16+4.)*.42)
  float p0=PL(X);float grade=1.+.075*dot(vec2(PL(X+e0)-p0,PL(X+e0.yx)-p0),l);
  float sh=0.;float lod=log2(nameSize.x/res.x);
  if(front>0.){for(int i=0;i<12;i++){float t=(float(i)+j0)/12.;vec2 q=X+l*t*62.;float s=NM(textureLod(tName,nuv(q),max(0.,1.2+3.6*t+lod)));sh=max(sh,smoothstep(.25,.75,s)*(1.-.45*t));}}
  float ao=front>0.?NM(textureLod(tName,nuv(X),5.4+lod))*.5+NM(textureLod(tName,nuv(X),3.6+lod))*.5:0.;
  // his own soft shadow
  vec2 b=X+(lamp.xy-X)*.24;vec2 u=huv(b);u.y=max(u.y,.02);vec3 mb=textureLod(tM,clamp(u,vec2(.0),vec2(1.)),5.6).rgb;float him=max(mb.r,mb.g)*smoothstep(-.12,.05,u.x)*smoothstep(1.12,.95,u.x)*smoothstep(1.1,.96,u.y)*man;
  float amb=mix(.40,.028,night);float keyI=mix(.74,.62,night)*on;
  float flat_=a*grade*(amb*(1.-.38*ao)+keyI*key*(1.-.86*sh*(1.-hit))*(1.-.62*him));
  // face and edge of the letters
  float bev=0.;if(hit>.003){vec3 g=rel(nuv(X));bev=clamp(dot(-g.xy,normalize(l+1e-3))*(1.-g.z*g.z)*.78,-.72,.85);}float face=a*1.13*(amb+keyI*key*(1.-.55*him))*(1.+bev);
  float sd=a*(amb*.55+keyI*key*.10);float c=mix(flat_,sd,smoothstep(.2,.8,side)*(1.-hit));c=mix(c,face,hit);return vec3(c);}

// the second word: white over him, black over the wall
vec3 surname(vec2 p,vec3 c,float white){vec2 Xt=at(p,1.10);float g=texture(tName,nuv(Xt)).g*front*rise.x;if(g<.002)return c;vec2 v=lamp.xy-Xt;float key=1./(1.+dot(v,v)/(lamp.z*lamp.z*1.7));float e=mix(.62,.05,night)+.42*key*on;return mix(c,vec3(mix(.035,min(.95,.98*e),white)),g);}
void main(){
  vec2 p=vec2(gl_FragCoord.x-res.x*.5,res.y*.5-gl_FragCoord.y);dt=1.-D/D0;float S=k/max(1.-dt,1e-4);vec3 c=vec3(0.);float alpha=1.;
  vec2 li=normalize(lamp.xy-LENS+1e-3);bool inside=D<1.5;
  if(!inside){
    vec2 X=at(p,1.),u=huv(X);u.y=max(u.y,.003);float ap=inbox(u)*(soft<.02?texture(tM,u).g:ph(tM,u,0.).g)*man;float le=length(X-LENS);
    float top=smoothstep(2.2,5.,S)*smoothstep(312.,302.,X.y);float ea=smoothstep(.6/S,-.6/S,rr(X-vec2(891.,371.5),vec2(55.,117.5),15.));ap=mix(ap,ea,top);
    float dark=1.-smoothstep(floorY-fade,floorY,p.y+res.y*.5)*clamp(man*4.,0.,1.);
    if(ap<.995){
      c=wall(p);
      float dB=1.28;vec2 Xb=at(p,dB);vec2 ub=huv(Xb);float hh=texture(tN,clamp(ub,0.,1.)).b;dB=1.28-.05*(hh-.5);Xb=at(p,dB);ub=huv(Xb);ub.y=max(ub.y,.003);
      float blur=clamp(log2(max(S*.5,1.))*.9-.6,0.,5.);vec3 m=ph(tM,ub,blur).rgb;float ab=inbox(ub)*m.r*man;
      if(ab>.002){float L=ph(tL,ub,blur).r;L=mix(L,.05,smoothstep(.25,.6,m.b)*step(.62,ub.x));vec3 n=soft<.02?texture(tN,ub).rgb:ph(tN,ub,0.).rgb;vec3 N=normalize(vec3(n.x*2.-1.,n.y*2.-1.,.55));
        vec3 l=normalize(vec3(lamp.xy-Xb,lamp.z*.62));float nl=max(dot(N,l),0.);float key=pow(1./(1.+dot(lamp.xy-Xb,lamp.xy-Xb)/(lamp.z*lamp.z*2.2)),1.);
        float f=mix(.50,.05,night)+mix(1.18,2.0,night)*nl*key*on;f*=mix(.12,1.,max(on,.0));
        float s2=front>0.?textureLod(tName,nuv(at(p,1.10)+(lamp.xy-Xb)*.035),4.).g:0.;f*=1.-.55*s2*(1.-night);
        L=L*f;L+=.035*pow(1.-N.z,2.)*nl*on;c=mix(c,vec3(L),ab);}
      c*=dark;
      if(front>0.&&over<.5)c=surname(p,c,max(ab*step(300.,Xb.y),smoothstep(.75,.35,dark)));
    }
    if(ap>.004){float L=soft<.02?texture(tL,u).r:ph(tL,u,0.).r;vec3 n=soft<.02?texture(tN,clamp(u,0.,1.)).rgb:ph(tN,clamp(u,0.,1.),0.).rgb;vec3 N=normalize(vec3(n.x*2.-1.,n.y*2.-1.,.6));vec3 l=normalize(vec3(lamp.xy-X,lamp.z*.6));float nl=max(dot(N,l),0.);float key=pow(1./(1.+dot(lamp.xy-X,lamp.xy-X)/(lamp.z*lamp.z*2.2)),1.);
      float f=mix(.55,.06,night)+mix(1.05,1.9,night)*nl*key*on;f*=mix(.12,1.,on);L*=f;
      if(top>.001){L=mix(L,phoneTop(X,S,li)*(.35+.75*on),top);if(le<10.4){vec4 b=barrel(p);float a=smoothstep(9.3+.6/S,9.3-.6/S,le)*smoothstep(2.4,6.,S);L=mix(L,b.r,a);alpha=mix(1.,b.a,a);}}
      c=mix(c,vec3(L)*dark,ap);if(ap<.99)alpha=1.;}
    if(over>.5&&front>0.&&S<4.)c=surname(p,c,1.);
  } else {vec4 b=barrel(p);c=b.rgb;alpha=b.a;}
  // film: soft shoulder, then grain that is strongest in the greys
  c=c/(1.+max(vec3(0.),c-.82)*1.2);float Lm=clamp(c.r,0.,1.);
  float f12=floor(time*14.);vec2 gg=h2(gl_FragCoord.xy/max(1.,res.y/1400.)+f12*vec2(37.,91.));float gr=gg.x+gg.y-1.;c+=gr*(.018+.085*Lm*(1.-Lm)*1.6)*mix(1.,.5,step(1.,-D+2.))*alpha;
  if(!inside&&S<2.4){vec2 cell=floor((gl_FragCoord.xy+vec2(h1(vec2(f12,3.)),h1(vec2(f12,7.)))*400.)/170.);float q=h1(cell+f12*1.7);if(q>.982){vec2 w=fract((gl_FragCoord.xy+vec2(h1(vec2(f12,3.)),h1(vec2(f12,7.)))*400.)/170.)-.5;w+=.04*vec2(vn(w*30.+f12),vn(w*30.+9.+f12))-.02;c+=.35*smoothstep(.011,.004,length(w*vec2(1.,1.+2.*h1(cell))));}}
  c=clamp(c,0.,1.);outc=vec4(c*alpha,alpha);}
`;

export class Portrait {
  constructor(renderer, textures) {
    this.r = renderer; this.u = { tL: { value: textures.L }, tM: { value: textures.M }, tN: { value: textures.N }, tName: { value: null }, tBev: { value: null }, res: { value: new T.Vector2() }, P0: { value: new T.Vector2() }, cam: { value: new T.Vector2() }, nameSize: { value: new T.Vector2(1, 1) }, lamp: { value: new T.Vector3(1250, 60, 620) }, rise: { value: new T.Vector2(1, 0) } };
    for (const [n, v] of Object.entries({ bevW: 4, k: 1, D: 1, D0: 1, F: 1, time: 0, on: 1, night: 0, iris: 0, over: 0, floorY: 1e5, fade: 1, front: 1, man: 1, soft: 0 })) this.u[n] = { value: v };
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, vertexShader: 'in vec3 position;' + vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.scene = new T.Scene(); this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.scene.add(this.mesh); this.camera = new T.Camera();
    this.canvas = document.createElement('canvas'); this.edge = document.createElement('canvas');
  }
  // where he stands and how large his name is, for this screen
  layout(vw, vh, dpr, lang, vis = vh, low = vis, mark = null) { // vis: the height that is always visible on a phone. low: where the words under his name begin, or on a wide screen how tall the words beside him are
    const tall = vw / vis < .92, u = this.u, mx = Math.max(16, Math.min(84, vw * .044), vw / 2 - 876), W = vw - mx * 2, G = window.GLYPHS, set = G[lang ? 'ar' : 'en'];
    // the wordmark: both lines of it are equally wide. The Arabic name has a bar in the middle that takes up what is left
    const fit = (g, h) => { const w = g.b[2] - g.b[0]; if (!lang) return { g, sc: h / 729, h, w: w * h / 729, ex: 0 }; const all = g.b[3] - g.b[1], sc = Math.min(h / all, W / w); return { g, sc, h: all * sc, w: W, ex: W / sc - w }; };
    const ru = W / 884.75, t1 = Math.max(1.5, 1.94 * ru), gp = Math.max(4, 7.95 * ru), t2 = Math.max(2.25, 2.72 * ru), rl = t1 + gp + t2, yr = tall ? Math.max(74, vis * .088) : Math.max(80, vis * .09); // two lines, the outer one thinner, as in the logo
    let a, b, y1, y2, g2; for (let f = 1; f > .3; f -= .03) { // smaller on very wide or low screens, so the words beside him keep their place
      a = fit(set[0], lang ? vis * (tall ? .17 : .30) * f : W * f * .18591); b = fit(set[1], lang ? vis * (tall ? .115 : .225) * f : W * f * .14218); y1 = yr + rl + Math.max(12, a.h * (lang ? .05 : .13)); g2 = Math.max(10, b.h * (lang ? .06 : .12)); y2 = vis - Math.max(20, vis * .03) - rl - g2;
      if (tall ? a.h <= vis * .19 : y2 - b.h - 34 - low - (y1 + a.h) >= 26) break; }
    const head = y1 + a.h * (tall ? .74 : .46), RW = lang ? W : Math.max(a.w, b.w); let k, foot;
    if (tall) { k = Math.min(vw / 480, (Math.min(vis * .745, low - 26 - g2 - rl + vis * .018) - head) / 570); foot = head + 570 * k; } else { foot = vis; k = (foot - head) / 570; }
    const cx = tall ? 735 + 91 * Math.min(1, Math.max(0, (827 - vw / k) / 347)) : 735; if (tall) y2 = foot - vis * .018; // where the second word ends
    this.box = { y1, h1: a.h, y2, h2: b.h, k, foot, mx, tall, head, cx, cy: 640 - (foot - vh / 2) / k };
    u.res.value.set(vw * dpr, vh * dpr); u.k.value = k * dpr; u.P0.value.set(cx, 640 - (foot - vh / 2) / k); u.F.value = Math.max(vh * 1.45, vw * .9) * dpr; u.D0.value = u.F.value / u.k.value; u.D.value = u.D0.value;
    u.over.value = tall ? 1 : 0; this.ground = tall ? [(foot - 2) * dpr, vis * .2 * dpr] : [1e6, 1]; [u.floorY.value, u.fade.value] = this.ground;
    const s = Math.min(1, 2048 / (vw * dpr)), c = this.canvas; c.width = Math.round(vw * dpr * s); c.height = Math.round(vh * dpr * s); const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'lighter'; q.scale(dpr * s, dpr * s);
    const word = f => new Path2D(!lang ? f.g.d : f.g.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => (+x > f.g.xm ? +x + f.ex : x) + ' ' + y));
    const at = (to, p, x, y, sc, b) => to.addPath(p, new DOMMatrix([sc, 0, 0, sc, x - b[0] * sc, y])), lines = (to, y, up) => { const x = (vw - RW) / 2; to.rect(x, y, RW, up ? t1 : t2); to.rect(x, y + (up ? t1 : t2) + gp, RW, up ? t2 : t1); }, fill = (p, col, how = 'nonzero') => { q.fillStyle = col; q.fill(p, how); };
    const top = new Path2D(), low2 = new Path2D(); at(top, word(a), (vw - a.w) / 2, lang ? y1 - a.g.b[1] * a.sc : y1 + a.h, a.sc, a.g.b); lines(top, yr, 1); fill(top, '#f00'); at(low2, word(b), (vw - b.w) / 2, lang ? y2 - b.g.b[3] * b.sc : y2, b.sc, b.g.b); lines(low2, y2 + g2, 0); fill(low2, '#0f0');
    // the mark for the opening sits exactly where the loading screen shows it (its face stands closer to the camera, so it is drawn a touch smaller)
    let aa = null; if (mark) { const m = G.mark, z = 1.75 / 1.70, sc = mark.h / 1000 / z; aa = new Path2D(); at(aa, new Path2D(m.d), vw / 2 + (mark.x - vw / 2) / z - m.b[2] * sc / 2, vh / 2 + (mark.y - vh / 2) / z + 500 * sc, sc, m.b); fill(aa, '#00f', 'evenodd'); }
    // how far every point of a letter is from its edge, drawn as thinner and thinner lines along it: that is what the light rounds off
    const bw = tall ? 2.6 : 3.4, e = this.edge; e.width = c.width; e.height = c.height; const w2 = e.getContext('2d'); w2.fillStyle = '#000'; w2.fillRect(0, 0, e.width, e.height); u.bevW.value = bw * dpr;
    const ramp = (p, how, ch) => { const t = ch === 2 ? document.createElement('canvas') : null; if (t) { t.width = e.width; t.height = e.height; } const x = t ? t.getContext('2d') : w2; x.save(); x.scale(dpr * s, dpr * s); x.clip(p, how); const col = v => ch ? `rgb(0,0,${v})` : `rgb(${v},0,0)`; x.fillStyle = col(255); x.fillRect(0, 0, vw, vh); for (let i = 9; i >= 0; i--) { x.lineWidth = 2 * bw * (i + .5) / 10; x.strokeStyle = col(Math.round(i * 25.5)); x.stroke(p); } x.restore(); if (t) { w2.globalCompositeOperation = 'lighter'; w2.drawImage(t, 0, 0); w2.globalCompositeOperation = 'source-over'; } };
    ramp(top, 'nonzero', 0); if (aa) ramp(aa, 'evenodd', 2); this.bev?.dispose(); this.bev = new T.CanvasTexture(e); Object.assign(this.bev, { generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, colorSpace: T.NoColorSpace }); u.tBev.value = this.bev;
    this.tex?.dispose(); this.tex = new T.CanvasTexture(c); Object.assign(this.tex, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, colorSpace: T.NoColorSpace }); u.tName.value = this.tex; u.nameSize.value.set(c.width, c.height);
  }
  // go: 0 at rest, 1 past the iris. x, y: pointer from -1 to 1
  pose(go, x, y) { const u = this.u, D0 = u.D0.value, z = 36, a = D0 + z, end = 1.2; u.D.value = a * Math.pow(end / a, go) - z; const w = 1 + go * go * 40; u.floorY.value = this.ground[0] * w; u.fade.value = this.ground[1] * w; const e = Math.min(1, go / .42), s = e * e * (3 - 2 * e), L = [920.9 - u.P0.value.x, 277.5 - u.P0.value.y], sway = Math.max(0, 1 - go * 2.2); u.cam.value.set(L[0] * s + x * 16 * sway, L[1] * s + y * 9 * sway); }
  // the last scene: same studio, lights low, Ahmed to one side
  rest(shiftX, x, y, lift = 0) { const u = this.u, b = this.box; u.P0.value.set(b.cx - shiftX / b.k, b.cy + lift / b.k); u.D.value = u.D0.value; u.floorY.value = this.ground[0] - lift * u.k.value / b.k; u.fade.value = this.ground[1]; u.cam.value.set(x * 16, y * 9); }
  home() { this.u.P0.value.set(this.box.cx, this.box.cy); }
  draw() { this.r.render(this.scene, this.camera); }
}
