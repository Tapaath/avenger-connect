// Two real 3D dice for the phone: they tumble when the phone is shaken, tapped or swiped, fly to the big screen, then land on the team's roll
import * as T from './vendor-three.js';
const GLOW={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,transparent:true,depthWrite:false};
const NV={3:[1,0,0],4:[-1,0,0],1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1]},V=T.Vector3,Q=T.Quaternion,rnd=a=>(Math.random()-.5)*2*a;
let kit=null;
function build(){
 const cv=document.createElement('canvas');cv.className='dice3';const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,60),look=new V(0,.95,0);s.environment=new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(),.03).texture;s.environmentIntensity=.62;
 const key=new T.DirectionalLight('#fff6ea',3.1);key.position.set(3.2,6,3.4);s.add(key);const rim=new T.DirectionalLight('#7fb4ff',2.2);rim.position.set(-4,2.4,-3);s.add(rim);const warm=new T.PointLight('#ff6fb0',9,9);warm.position.set(-2.4,.5,2.4);s.add(warm);
 // faces: the dots are painted as small bowls, darker on the light side and lit on the far side
 const face=n=>{const c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d');x.fillStyle='#fbfaff';x.fillRect(0,0,384,384);({1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]})[n].forEach(p=>{const X=96+p%3*96,Y=96+(p/3|0)*96,R=n===1?62:39,one=n===1,g=x.createRadialGradient(X-R*.1,Y-R*.25,R*.1,X,Y,R);g.addColorStop(0,one?'#c21f5b':'#17133f');g.addColorStop(.75,one?'#ff4f8b':'#38339a');g.addColorStop(1,one?'#ff8fb6':'#7a74d8');x.fillStyle=g;x.beginPath();x.arc(X,Y,R,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#ffffffd0';x.beginPath();x.arc(X,Y+2,R+1,.35,2.8);x.stroke();x.strokeStyle='#0d0a3055';x.beginPath();x.arc(X,Y-1,R,3.5,5.9);x.stroke()});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshPhysicalMaterial({map:t,roughness:.24,metalness:0,clearcoat:.55,clearcoatRoughness:.12})};
 const mats=[3,4,1,6,2,5].map(face),geo=new T.RoundedBoxGeometry(1.24,1.24,1.24,6,.2);
 const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffff');g.addColorStop(.35,'#fffb');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 // landing pad
 const pad=new T.Mesh(new T.CylinderGeometry(2.12,2.3,.26,72),new T.MeshStandardMaterial({color:'#4a3cc0',metalness:.35,roughness:.32}));pad.position.y=-.13;s.add(pad);
 const top=new T.Mesh(new T.CircleGeometry(1.98,72),new T.MeshStandardMaterial({color:'#2b2183',metalness:.5,roughness:.22}));top.rotation.x=-Math.PI/2;top.position.y=.004;s.add(top);
 const glow=new T.MeshBasicMaterial({color:'#ff5f92',toneMapped:false}),ring=new T.Mesh(new T.TorusGeometry(2.05,.04,10,96),glow);ring.rotation.x=Math.PI/2;ring.position.y=.02;s.add(ring);
 const halo=new T.Mesh(new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:dot,color:'#ff5f92',opacity:.34,...GLOW}));halo.rotation.x=-Math.PI/2;halo.position.y=-.36;s.add(halo);
 // a soft curtain of light rises from the edge of the pad
 const beamU={c:{value:new T.Color('#ff5f92')},a:{value:.3}},beam=new T.Mesh(new T.CylinderGeometry(2.5,2.06,2.6,72,1,true),new T.ShaderMaterial({side:T.DoubleSide,uniforms:beamU,vertexShader:'varying float h,e;void main(){h=uv.y;vec3 q=normalize(normalMatrix*normal),w=-normalize((modelViewMatrix*vec4(position,1.)).xyz);e=abs(dot(q,w));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a;varying float h,e;void main(){float k=1.-h;gl_FragColor=vec4(c,a*k*k*k*smoothstep(.05,.75,e));\n#include <colorspace_fragment>\n}',...GLOW}));beam.position.y=1.32;s.add(beam);
 const D=[-1,1].map(k=>{const m=new T.Mesh(geo,mats),sh=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:dot,color:'#05031c',transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;s.add(m,sh);m.quaternion.setFromEuler(new T.Euler(.5*k,.7+k*.4,.2));return{k,m,sh,p:new V(k*.95,1.5,0),v:new V(),w:new V(.5,.9*k,.3),home:new V(k*.95,1.5,0)}});
 const N=70,sp=new Float32Array(N*3).fill(-99),sv=Array.from({length:N},()=>({v:new V(),a:9})),sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));const sparks=new T.Points(sg,new T.PointsMaterial({map:dot,color:'#ffd76a',size:.2,...GLOW}));sparks.frustumCulled=false;s.add(sparks);let si=0;
 const spark=(p,n)=>{for(let i=0;i<n;i++){const j=si++%N,q=sv[j];q.a=0;q.v.set(rnd(2.6),1+Math.random()*3,rnd(2.6));sp.set([p.x,p.y,p.z],j*3)}};
 let mode='hold',hot=0,t0=0,goal=null,done=null,camK=0,run=false,last=0,W=0,H=0;const tmp=new Q(),ax=new V();
 const spin=(d,dt)=>{const a=d.w.length();if(a<1e-4)return;tmp.setFromAxisAngle(ax.copy(d.w).divideScalar(a),a*dt);d.m.quaternion.premultiply(tmp).normalize()};
 // the canvas covers the whole screen; the pad is centred in the box it belongs to
 let bx=0,by=0,bw=0,bh=0;const size=()=>{const w=cv.clientWidth,h=cv.clientHeight,b=cv.parentElement?.getBoundingClientRect();if(!w||!h||!b?.height)return;if(w!==W||h!==H){W=w;H=h;r.setPixelRatio(Math.min(2,devicePixelRatio||1,Math.sqrt(2.6e6/(w*h))));r.setSize(w,h,false)}else if(b.left===bx&&b.top===by&&b.width===bw&&b.height===bh)return;bx=b.left;by=b.top;bw=b.width;bh=b.height;cam.aspect=bw/bh;cam.setViewOffset(bw,bh,-bx,-by,W,H)};
 const bounce=k=>{const n=7.5625,d=2.75;return k<1/d?n*k*k:k<2/d?n*(k-=1.5/d)*k+.75:k<2.5/d?n*(k-=2.25/d)*k+.9375:n*(k-=2.625/d)*k+.984375};
 function frame(now){if(!run)return;if(!cv.isConnected){run=false;return}requestAnimationFrame(frame);const dt=Math.min(.04,(now-last)/1000||.016);last=now;size();const t=now/1000,e=(now-t0)/1000;
  if(mode==='hold'){hot=Math.max(0,hot-dt*.9);const full=api.isFull;
   for(const d of D){const a=t*(full?3.4:.5)+(d.k>0?Math.PI:0),R=full?1.05:.98;d.home.set(full?Math.cos(a)*R:d.k*.98,1.5+Math.sin(t*1.7+d.k)*.1+(full?.25:0),full?Math.sin(a)*R*.7:0);d.v.addScaledVector(ax.subVectors(d.home,d.p),dt*46).multiplyScalar(Math.exp(-dt*5.2));{const v=d.v.length();if(v>8)d.v.multiplyScalar(8/v)}d.p.addScaledVector(d.v,dt);if(d.p.y<.92){d.p.y=.92;d.v.y=Math.abs(d.v.y)*.6}if(d.p.y>2.75){d.p.y=2.75;d.v.y*=-.5}if(Math.abs(d.p.x)>1.5){d.p.x=Math.sign(d.p.x)*1.5;d.v.x*=-.6}if(Math.abs(d.p.z)>1.1){d.p.z=Math.sign(d.p.z)*1.1;d.v.z*=-.6}
    const base=full?8:1.05,w=d.w.length();if(w>base)d.w.multiplyScalar(Math.max(base/w,Math.exp(-dt*1.25)));else d.w.lerp(ax.set(.55,d.k*.9,.35).normalize().multiplyScalar(base),dt*2.4);spin(d,dt)}
   const g=ax.subVectors(D[1].p,D[0].p),q=g.length();if(q<1.5&&q>.01){g.divideScalar(q);const f=(1.5-q)*22;D[0].v.addScaledVector(g,-f*dt*6);D[1].v.addScaledVector(g,f*dt*6)}}
  if(mode==='fly')for(const d of D){d.v.y+=dt*26;d.p.addScaledVector(d.v,dt);spin(d,dt);d.m.scale.setScalar(Math.max(.001,1-Math.max(0,e-.25)*1.3));if(e>1.2)d.m.visible=d.sh.visible=false}
  if(mode==='drop'){const L=1.55;let end=true;D.forEach((d,i)=>{const k=Math.min(1,Math.max(0,(e-i*.13)/L));if(k<1)end=false;const b=bounce(k),z=1-(1-k)**2;d.m.visible=d.sh.visible=e>i*.13;d.m.scale.setScalar(1);d.p.set(d.k*(1.02+(1-z)*.55),.62+(1-b)*6.2,(1-z)*-1.5+d.k*.12);tmp.setFromAxisAngle(d.sa,(1-z)*(13+i*3));d.m.quaternion.copy(tmp).multiply(d.goal);if(b>.985&&d.hit<1&&k>.3){d.hit++;spark(d.p.clone().setY(.1),12);api.onhit?.(i)}});camK+=((e>.7?1:0)-camK)*Math.min(1,dt*3.2);if(end){mode='rest';done?.();done=null}}
  if(mode==='rest')camK+=(1-camK)*Math.min(1,dt*3.2);if(mode==='hold')camK+=(0-camK)*Math.min(1,dt*4);
  for(const d of D){d.m.position.copy(d.p);const h=Math.max(0,d.p.y-.62);d.sh.position.set(d.p.x,.012,d.p.z);d.sh.scale.setScalar(1.05+h*.18);d.sh.material.opacity=Math.max(0,.62-h*.13)}
  for(let j=0;j<N;j++){const q=sv[j];if(q.a>1)continue;q.a+=dt*1.5;q.v.y-=dt*8;sp[j*3]+=q.v.x*dt;sp[j*3+1]+=q.v.y*dt;sp[j*3+2]+=q.v.z*dt;if(q.a>1)sp[j*3+1]=-99}sg.attributes.position.needsUpdate=true;
  const pulse=api.isFull?.75+.25*Math.sin(t*9):.45+hot*.5;halo.material.opacity=.2+pulse*.26;beamU.a.value=(.16+pulse*.3)*(1-camK*.45);ring.scale.setScalar(1+(api.isFull?Math.sin(t*9)*.012:0));
  const wide=Math.max(1,.96/cam.aspect);cam.position.set(0,(2.9+camK*4.1)*(1+(wide-1)*.8),(8.4-camK*2.6)*wide);cam.lookAt(0,.95-camK*.55,camK*.1);r.render(s,cam)}
 const api={el:cv,isFull:false,onhit:null,
  // power 0..1, x and y say from which side the push came
  kick(p,x=rnd(1),y=rnd(1)){if(mode!=='hold')return;hot=Math.min(1,hot+p*.5);for(const d of D){d.w.x+=(y+rnd(.7))*p*17;d.w.y+=(x+rnd(.7))*p*17;d.w.z+=rnd(1)*p*13;d.v.x+=(x*.6+rnd(1))*p*4.6;d.v.y+=(1.3+Math.random()*1.7)*p*4.2;d.v.z+=rnd(1)*p*2.6;const w=d.w.length();if(w>21)d.w.multiplyScalar(21/w)}spark(D[Math.random()*2|0].p,3+p*7|0)},
  full(v){if(v&&!api.isFull)D.forEach(d=>spark(d.p,16));api.isFull=v},
  hold(color){mode='hold';api.isFull=false;hot=0;camK=0;done=null;for(const d of D){d.m.visible=d.sh.visible=true;d.m.scale.setScalar(1);d.p.copy(d.home.set(d.k*.98,1.5,0));d.v.set(0,0,0);d.w.set(.6,d.k,.4)}api.color(color)},
  color(c){if(c){glow.color.set(c);halo.material.color.set(c);beamU.c.value.set(c)}},
  fly(){if(mode!=='hold')return;mode='fly';t0=performance.now();for(const d of D){d.v.set(d.k*.5,5,0);d.w.multiplyScalar(1.5);spark(d.p,14)}},
  gone(){mode='gone';D.forEach(d=>d.m.visible=d.sh.visible=false)},
  drop(v,cb){goal=v;done=cb;t0=performance.now();mode='drop';api.isFull=false;const back=new V(0,.0,1);D.forEach((d,i)=>{d.hit=0;d.m.visible=d.sh.visible=false;d.goal=new Q().setFromAxisAngle(new V(0,1,0),i?-.34:.42).multiply(new Q().setFromUnitVectors(new V(...NV[v[i]]),new V(0,1,0)));d.sa=new V(1,.35*d.k,.5*d.k).normalize()})},
  start(){size();if(run)return api;run=true;last=performance.now();requestAnimationFrame(frame);return api},state:()=>mode};
 return api}
export const diceStage=()=>kit??=build();
