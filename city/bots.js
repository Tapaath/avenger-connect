/* the eight robots: real 3D models, one draw call per kind. Joints come from rig.js, eyes and light are worked out for every pixel */
import * as T from './vendor-three.js';import {soul,live,BN} from './rig.js';
export function readBots(buf){const d=new DataView(buf),n=d.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,D=T.MeshoptDecoder;
 return H.map(h=>{const V=new Uint8Array(h.n*20),I=new Uint32Array(h.t),I2=new Uint32Array(h.t2),sl=r=>new Uint8Array(buf,o+r[0],r[1]);D.decodeGltfBuffer(V,h.n,20,sl(h.v),'ATTRIBUTES');D.decodeGltfBuffer(new Uint8Array(I.buffer),h.t,4,sl(h.i),'TRIANGLES');D.decodeGltfBuffer(new Uint8Array(I2.buffer),h.t2,4,sl(h.i2),'TRIANGLES');
  const v=new DataView(V.buffer),N=h.n,p=new Float32Array(N*3),q=new Int8Array(N*4),u=new Uint16Array(N*2),b=new Uint8Array(N*4);for(let i=0;i<N;i++){const a=i*20;for(let c=0;c<3;c++){p[i*3+c]=v.getInt16(a+c*2,true)/24000;q[i*4+c]=v.getInt8(a+8+c)}u[i*2]=v.getUint16(a+12,true);u[i*2+1]=v.getUint16(a+14,true);b[i*4]=V[a+16];b[i*4+1]=V[a+17];b[i*4+2]=V[a+7];b[i*4+3]=V[a+6]}
  return{...h,p,q,u,b,I,I2}})}
const VS=`attribute vec4 nq,bw,iE,iS;uniform sampler2D bt;varying vec2 u;varying vec3 n,w,o;flat varying vec4 e,s;flat varying int mt;
void main(){int r=int(iS.w+.5);mat3x4 A,B;for(int k=0;k<3;k++){A[k]=texelFetch(bt,ivec2(int(bw.x+.5)*3+k,r),0);B[k]=texelFetch(bt,ivec2(int(bw.y+.5)*3+k,r),0);}
float t=bw.z/255.;vec4 p=vec4(position,1.);vec3 a=p*A,b=p*B;w=mix(a,b,t);n=mix(nq.xyz*mat3(A[0].xyz,A[1].xyz,A[2].xyz),nq.xyz*mat3(B[0].xyz,B[1].xyz,B[2].xyz),t);u=uv;o=position;e=iE;s=iS;mt=int(bw.w+.5);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const FS=`uniform sampler2D map;uniform vec3 tc,dk,kd,rd,cr,cu;uniform vec4 ey,bx;varying vec2 u;varying vec3 n,w,o;flat varying vec4 e,s;flat varying int mt;
float el(vec2 p,vec2 r){float k=length(p/r),l=length(p/(r*r));return k*(k-1.)/max(l,1e-4);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float eye(vec2 p,float sd,vec2 r,int m,float op){p.x*=sd;
 if(m==1){vec2 q=p+vec2(0.,r.y*.25);float R=r.x*1.25;q.y=max(q.y,-9.);float a=abs(length(q)-R)-r.x*.36;a=max(a,-q.y);return min(a,length(vec2(abs(q.x)-R,q.y))-r.x*.36);}
 if(m==3){vec2 q=vec2(abs(p.x),p.y+r.y*.55)/(r.x*2.3);float h=q.x+q.y>1.?sqrt(dot(q-vec2(.25,.75),q-vec2(.25,.75)))-.3536:sqrt(min(dot(q-vec2(0.,1.),q-vec2(0.,1.)),dot(q-.5*max(q.x+q.y,0.),q-.5*max(q.x+q.y,0.))))*sign(q.x-q.y);return h*r.x*2.3;}
 if(m==4){float c=.7071;vec2 q=vec2(c*(p.x+p.y),c*(p.y-p.x));float L=r.x*1.15;return min(seg(q,vec2(-L,0.),vec2(L,0.)),seg(q,vec2(0.,-L),vec2(0.,L)))-r.x*.3;}
 if(m==2)r=vec2(max(r.x,r.y)*1.08);
 return el(p,vec2(r.x*(1.+.25*(1.-op)),max(r.y*op,r.x*.16)));}
void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);if(dot(N,V)<-.2)N=-N;float nv=max(dot(N,V),0.),F=pow(1.-nv,mt==1||mt==4?4.:3.);vec3 R=reflect(-V,N),c,k;
 float gl=mt==1||mt==4?.34:1.;
 if(mt==4){float x=u.x*26.+(w.x*0.+(o.x>0.?s.x:s.y)),v=abs(u.y-.5)*2.,y=fract(x+v*.55);float lug=smoothstep(.0,.07,y)*smoothstep(.62,.55,y)*smoothstep(1.02,.94,v);c=mix(dk*.42,mix(dk*1.15,tc,.06),lug)+tc*.10*smoothstep(.5,.6,y)*smoothstep(.66,.6,y)*lug;}
 else c=texture2D(map,u).rgb;
 // soft studio light that stays over the viewer's shoulder: warm key, violet shade, cool edge
 float d=dot(N,kd)*.5+.5,h=N.y*.5+.5;vec3 L=mix(vec3(.36,.26,.68),vec3(.74,.74,1.),h)*.44+vec3(1.,.94,.85)*.84*smoothstep(.16,1.,d)+rd.x*0.;
 k=c*L;float rim=pow(max(dot(N,rd),0.),3.)*pow(1.-nv,1.6);k+=mix(vec3(.72,.62,1.),tc,.35)*rim*.85*(gl*.6+.4);
 // glossy shell: a wide window of light, a small bright one, and the sky at the edge
 float q=dot(R,kd),bxl=smoothstep(.90,.955,q)*.34+smoothstep(.983,.991,q)*.6+pow(max(q,0.),9.)*.10;vec2 sb=vec2(dot(R,cr),dot(R,cu));bxl+=smoothstep(.10,.02,abs(sb.x-.74))*smoothstep(.5,.2,abs(sb.y-.1))*.16;
 k+=vec3(1.,.98,.96)*bxl*gl+mix(vec3(.5,.45,.95),vec3(.72,.92,1.),h)*F*.26*gl;
 if(mt==2){float z=smoothstep(.2,.95,nv);k=mix(mix(tc,vec3(1.),.45),vec3(1.06),z)+tc*.15*F;}
 if(mt==3){vec2 p=o.xy;vec2 m=(p-bx.xy)/(bx.zw-bx.xy);vec3 b=mix(dk*.45,tc*.12+dk*.5,smoothstep(.15,1.05,m.y));float cv=m.y-.34-.5*m.x+.28*m.x*m.x;b=mix(b,tc*.3+vec3(.03,.022,.05),smoothstep(-.006,.006,cv)*.6*smoothstep(0.,.4,m.y));b+=vec3(.9,.95,1.)*(smoothstep(.93,.97,q)*.16+F*.2)+tc*pow(max(dot(N,rd),0.),4.)*.3;
  int M=int(e.y+.5);vec2 r=ey.zw;p-=vec2(e.z,e.w);float sd=p.x<0.?-1.:1.;vec2 P=vec2(p.x-sd*ey.x,p.y-ey.y);float D=eye(P,sd,r,M,e.x),aa=max(fwidth(p.x)+fwidth(p.y),1e-5)*.6;
  vec3 g=mix(tc,vec3(1.),.18);b+=g*(exp(-max(D,0.)*52.)*.42+exp(-max(D,0.)*150.)*.55);b=mix(b,mix(vec3(1.05),mix(tc,vec3(1.),.72),smoothstep(-r.x*.38,0.,D)),smoothstep(aa,-aa,D));k=b;}
 k+=s.z;k=mix(k,1.-exp(-k*1.9),smoothstep(.82,1.3,max(k.r,max(k.g,k.b)))*.35);gl_FragColor=vec4(min(k,vec3(1.)),1.);
#include <colorspace_fragment>
}`;
export const MOOD={open:0,happy:1,wow:2,love:3,dizzy:4};
/* scene, the numbers from readBots, the picture, room for so many robots */
export function makeCrew(scene,bots,map,max){
 const W=BN*3,bt=new T.DataTexture(new Float32Array(W*max*4),W,max,T.RGBAFormat,T.FloatType);bt.needsUpdate=true;
 const lin=c=>new T.Color().setRGB(...c.map(x=>Math.min(1,x)),T.SRGBColorSpace),all={bt:{value:bt},map:{value:map},kd:{value:new T.Vector3()},rd:{value:new T.Vector3()},cr:{value:new T.Vector3()},cu:{value:new T.Vector3()}};
 const sets=bots.map((b,i)=>{const at=(a,n,norm)=>new T.BufferAttribute(a,n,norm),P=at(b.p,3),Q=at(b.q,4),U=at(b.u,2,true),Bw=at(b.b,4),mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...all,tc:{value:lin(b.col.team)},dk:{value:lin(b.col.dark)},ey:{value:new T.Vector4(...b.face.eyes)},bx:{value:new T.Vector4(...b.face.box)}},vertexShader:VS,fragmentShader:FS});
  const iE=new T.InstancedBufferAttribute(new Float32Array(max*4),4),iS=new T.InstancedBufferAttribute(new Float32Array(max*4),4);iE.setUsage(T.DynamicDrawUsage);iS.setUsage(T.DynamicDrawUsage);
  return[b.I,b.I2].map(I=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',P);g.setAttribute('nq',Q);g.setAttribute('uv',U);g.setAttribute('bw',Bw);g.setAttribute('iE',iE);g.setAttribute('iS',iS);g.setIndex(at(I,1));g.instanceCount=0;const m=new T.Mesh(g,mat);m.frustumCulled=false;m.visible=false;scene.add(m);return{m,g,iE,iS}})});
 const v=new T.Vector3();
 return{sets,bots,J:bots.map(b=>({...b.J,ax:b.ax})),soul,live,
  // L: robots that have a soul s and a flash; far picks the lighter model
  draw(L,cam,far){const D=bt.image.data,c=sets.map(()=>0);all.cr.value.setFromMatrixColumn(cam.matrixWorld,0);all.cu.value.setFromMatrixColumn(cam.matrixWorld,1);const r=all.cr.value,u=all.cu.value;v.setFromMatrixColumn(cam.matrixWorld,2);
   all.kd.value.set(0,0,0).addScaledVector(r,-.46).addScaledVector(u,.66).addScaledVector(v,.6).normalize();all.rd.value.set(0,.25,0).addScaledVector(r,.75).addScaledVector(u,.3).addScaledVector(v,-.55).normalize();
   let i=0;for(const R of L){if(i>=max)break;const s=R.s,o=i*W*4;for(let b=0;b<BN;b++)D.set(s.m[b],o+b*12);const S=sets[s.b][0],n=c[s.b]++;S.iE.array.set([s.eye,MOOD[R.look]||0,s.lk[0]*.018,s.lk[1]*.012],n*4);S.iS.array.set([-s.sp[0]*3.1,-s.sp[1]*3.1,R.flash||0,i],n*4);i++}
   if(i)bt.needsUpdate=true;sets.forEach((S,b)=>{const q=S[far?1:0],z=S[far?0:1];q.g.instanceCount=c[b];q.m.visible=c[b]>0;z.m.visible=false;if(c[b])S[0].iE.needsUpdate=S[0].iS.needsUpdate=true});return i}}}
