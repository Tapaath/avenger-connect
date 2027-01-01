/* a little more real: surfaces with grain, and things that shine mirror their surroundings. The colours of the game stay as they were */
import * as T from './vendor-three.js';
export const ENV=`uniform sampler2D envM;
vec3 env(vec3 R,float l){return textureLod(envM,vec2(atan(R.z,R.x)*.1591549+.5,.5-asin(clamp(R.y,-1.,1.))*.3183099),l).rgb;}
`;
export const TRI=`vec3 tri(sampler2D m,vec3 p,vec3 q,out vec3 d){vec3 w=pow(abs(q),vec3(6.));w/=w.x+w.y+w.z;vec3 x=texture2D(m,p.zy).rgb,y=texture2D(m,p.xz).rgb,z=texture2D(m,p.xy).rgb;vec3 X=vec3(0.,-(x.g-.5),x.r-.5)*w.x,Y=vec3(y.r-.5,0.,y.g-.5)*w.y,Z=vec3(z.r-.5,-(z.g-.5),0.)*w.z;d=(X+Y+Z)*2.;return vec3(x.b*w.x+y.b*w.y+z.b*w.z);}
`;
// metal and enamel of the UFO: colour, metal, roughness, normal, view, sun
export const LIT=`vec3 lit(vec3 a,float m,float r,vec3 N,vec3 V,vec3 L,vec3 rd){float nv=max(dot(N,V),.14),d=dot(N,L)*.5+.5;vec3 R=reflect(-V,N),H=normalize(L+V),F0=mix(vec3(.05),a,m),F=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);float e=mix(700.,14.,sqrt(r)),sp=min(pow(max(dot(N,H),0.),e)*(e+2.)*.045,8.);
 vec3 A=mix(vec3(.30,.22,.58),vec3(.72,.74,1.),N.y*.5+.5)*.52+vec3(1.,.95,.87)*.92*smoothstep(.22,1.,d);float b=max(dot(N,rd),0.);return a*(1.-m*.55)*(A+vec3(.45,.5,1.)*b*b*.5)+F*(env(R,r*5.)*1.15+vec3(1.,.97,.9)*sp);}
`;
const data=t=>{t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t};
export function surroundings(A){const e=A['env.webp'];e.wrapS=T.RepeatWrapping;e.generateMipmaps=true;e.minFilter=T.LinearMipmapLinearFilter;e.needsUpdate=true;return{envM:{value:e},rock:{value:data(A['rock5.webp'])},hull:{value:data(A['hull.webp'])}}}

/* light that spills over: a small, soft copy of the bright spots laid over the picture, and a darker rim */
export function makeGlow(r){const gl=r.getContext(),mk=()=>{const t=new T.WebGLRenderTarget(4,4,{depthBuffer:false,generateMipmaps:false});return t},A=mk(),B=mk(),C=mk();let src=null,w=0,h=0;const q=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),geo=new T.PlaneGeometry(2,2);
 const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,un,o={})=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:un,vertexShader:V,fragmentShader:f,...o});
 const pick=M('uniform sampler2D m;uniform vec2 p;varying vec2 u;vec3 s(vec2 o){vec3 c=texture2D(m,u+o*p).rgb;float l=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));return c*smoothstep(.93,1.,l)*(.25+.5*(l-n)/max(l,.01));}void main(){gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.);}',{m:{value:null},p:{value:new T.Vector2()}}),
  blur=M('uniform sampler2D m;uniform vec2 p;varying vec2 u;void main(){vec3 c=texture2D(m,u).rgb*.227;c+=(texture2D(m,u+p*1.385).rgb+texture2D(m,u-p*1.385).rgb)*.316;c+=(texture2D(m,u+p*3.231).rgb+texture2D(m,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{m:{value:null},p:{value:new T.Vector2()}}),
  put=M('uniform sampler2D a,b;varying vec2 u;void main(){vec3 c=texture2D(a,u).rgb*.10+texture2D(b,u).rgb*.26;vec2 q=u-.5;float v=1.-dot(q,q)*.30;gl_FragColor=vec4(c,v);}',{a:{value:null},b:{value:null}},{transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
 const mesh=new T.Mesh(geo,pick);mesh.frustumCulled=false;sc.add(mesh);const go=(m,t)=>{mesh.material=m;r.setRenderTarget(t);r.render(sc,q)};const z=new T.Vector2();
 const step=(from,to,x,y)=>{blur.uniforms.m.value=from;blur.uniforms.p.value.set(x,y);go(blur,to)};
 return{draw(){r.getDrawingBufferSize(z);const W=z.x|0,H=z.y|0;if(W!==w||H!==h||!src){w=W;h=H;src?.dispose();src=new T.FramebufferTexture(w,h);src.format=T.RGBFormat;src.internalFormat='RGB8';src.minFilter=src.magFilter=T.LinearFilter;A.setSize(Math.max(2,w>>2),Math.max(2,h>>2));B.setSize(Math.max(2,w>>4),Math.max(2,h>>4));C.setSize(Math.max(2,w>>4),Math.max(2,h>>4))}
   const ac=r.autoClear;r.autoClear=false;r.copyFramebufferToTexture(src);pick.uniforms.m.value=src;pick.uniforms.p.value.set(1/w,1/h);go(pick,A);step(A.texture,B,1.3/A.width,0);step(B.texture,C,0,1.2/B.height);step(C.texture,B,1.6/B.width,0);step(B.texture,C,0,2./B.height);
   put.uniforms.a.value=A.texture;put.uniforms.b.value=C.texture;go(put,null);r.autoClear=ac},dispose(){for(const t of[A,B,C])t.dispose();src?.dispose()}}}

