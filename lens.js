// The camera's lens for the 3D model: sharp where it is focused, soft in front of it and behind it, then the film look.
import * as T from 'three';
export const FILM = /* glsl */`
uvec2 pc(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
float gr(float t){vec2 g=vec2(pc(uvec2(gl_FragCoord.xy+floor(t*14.)*vec2(37.,91.))))/4294967295.;return g.x+g.y-1.;}
vec3 film(vec3 c,float t){c=c/(1.+max(vec3(0.),c-.7)*.8);c=pow(max(c,0.),vec3(.4545));float l=clamp(dot(c,vec3(.33)),0.,1.);return clamp(c+gr(t)*(.012+.066*l*(1.-l)*1.5),0.,1.);}`;
const tri = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; };
const V3 = 'in vec3 position; out vec2 u; void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const mat = (frag, uniforms) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V3, fragmentShader: 'precision highp float; precision highp int; in vec2 u; out vec4 o;' + frag, uniforms, depthTest: false, depthWrite: false });
const COC = `vec3 open_(vec3 c){c=clamp(c,0.,1.);return c/max(1.-max(c.r,max(c.g,c.b)),.11);} uniform sampler2D tC,tD; uniform vec4 lens; uniform vec2 nf; float zed(vec2 q){float d=texture(tD,q).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));} float coc(vec2 q){float z=zed(q);float a=z-lens.x;return clamp(sign(a)*max(0.,abs(a)-lens.y)/z*lens.z,-lens.w,lens.w);}`; // lens: focus, sharp range, strength, largest blur
export class Lens {
  constructor(r) { this.r = r; const opt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; this.ok = !!(r.getContext().getExtension('EXT_color_buffer_float') || r.getContext().getExtension('EXT_color_buffer_half_float'));
    this.main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); this.main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); this.half = new T.WebGLRenderTarget(4, 4, opt); this.soft = new T.WebGLRenderTarget(4, 4, opt);
    this.u = { tC: { value: this.main.texture }, tD: { value: this.main.depthTexture }, tH: { value: this.half.texture }, tS: { value: this.soft.texture }, lens: { value: new T.Vector4(30, 2, 60, 18) }, nf: { value: new T.Vector2(1, 200) }, px: { value: new T.Vector2() }, time: { value: 0 }, glow: { value: 0 }, veil: { value: new T.Vector4(0, 0, 0, 0) }, tone: { value: .3 } };
    const cam = new T.Camera(), g = tri(); this.pass = m => { const s = new T.Scene(), e = new T.Mesh(g, m); e.frustumCulled = false; s.add(e); return () => r.render(s, cam); };
    this.down = this.pass(mat(`${COC} uniform vec2 px; void main(){vec3 c=vec3(0.);float w=0.,k=coc(u);for(int i=0;i<4;i++){vec2 q=u+(vec2(i&1,i>>1)-.5)*px;vec3 s=open_(texture(tC,q).rgb);float a=1./(1.+max(s.r,s.g)*.5);c+=s*a;w+=a;float b=coc(q);if(b<k)k=b;}o=vec4(c/w,k*.5);}`, this.u));
    // every sample spreads by its own blur, so lights turn into soft discs
    this.gather = this.pass(mat(`uniform sampler2D tH; uniform vec2 px; uniform vec4 lens; uniform float time; ${FILM}
      void main(){vec4 m=texture(tH,u);float R=lens.w*.5,cs=abs(m.a),tot=1.,front=0.;vec3 acc=m.rgb;float a0=(gr(0.)*.5+.5)*6.283;const int N=40;for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*R,a=a0+float(i)*2.39996323;vec2 q=u+vec2(cos(a),sin(a))*r*px*2.;vec4 s=texture(tH,q);float sc=abs(s.a);if(s.a>m.a)sc=min(sc,cs*2.);float k=smoothstep(r-.9,r+.9,sc);acc+=mix(acc/tot,s.rgb,k);tot+=1.;if(s.a<-.4)front+=k;}
      o=vec4(acc/tot,front/float(N));}`, this.u));
    this.final = this.pass(mat(`${COC} uniform sampler2D tS; uniform vec2 px; uniform float time,glow,tone; uniform vec4 veil; ${FILM}
      void main(){vec3 c=open_(texture(tC,u).rgb);vec4 b=vec4(0.);for(int i=0;i<4;i++)b+=texture(tS,u+(vec2(i&1,i>>1)*2.-1.)*px*.9)*.25;float k=abs(coc(u));float w=max(smoothstep(.5,2.,k),smoothstep(.04,.34,b.a));c=mix(c,b.rgb,w);
      if(veil.w>.001)c=mix(c,vec3(tone),veil.w*smoothstep(veil.y,veil.x,dot(u,vec2(veil.z,1.-abs(veil.z)))+(veil.z<0.?1.:0.))); // while the camera rides along, the picture stays calm behind the words
      vec2 v=u-.5;c*=1.-dot(v,v)*.28;o=vec4(film(c,time),1.);}`, this.u)); }
  size(w, h) { this.main.setSize(w, h); const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.half.setSize(a, b); this.soft.setSize(a, b); this.u.px.value.set(1 / w, 1 / h); }
  // draw the scene through the lens, onto the page
  shoot(scene, camera, time) { const r = this.r; this.u.nf.value.set(camera.near, camera.far); this.u.time.value = time; r.setRenderTarget(this.main); r.setClearColor(0, 1); r.clear(); r.render(scene, camera); r.setRenderTarget(this.half); this.down(); r.setRenderTarget(this.soft); this.gather(); r.setRenderTarget(null); this.final(); }
}
