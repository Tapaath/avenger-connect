import * as T from './vendor-three.js';import {ZONES,TILES,BOTS,isTopic,tier} from './data.js';
const PI=Math.PI,V3=T.Vector3;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ease=k=>k*k*(3-2*k),back=k=>{const c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2};
let assets;
const base=new URL('.',import.meta.url).href;
export function loadAssets(on=()=>{}){return assets??=(async()=>{
 const files=['ground.glb','lib.glb','bots.glb','ground.webp','lib.webp','bots.webp','face_open.webp','face_blink.webp','face_happy.webp','face_wow.webp','face_love.webp'],out={};let got=0;
 const L=new T.GLTFLoader();L.setMeshoptDecoder(T.MeshoptDecoder);
 await Promise.all(files.map(async f=>{const r=await fetch(base+'a/'+f);if(!r.ok)throw new Error(f+' '+r.status);const b=await r.blob();
  if(f.endsWith('.glb'))out[f]=await L.parseAsync(await b.arrayBuffer(),'');
  else{const im=new Image();im.src=URL.createObjectURL(b);await im.decode();const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.flipY=f.startsWith('face_')?false:false;t.anisotropy=4;t.needsUpdate=true;out[f]=t}
  on(++got/files.length)}));return out})()}

export async function createWorld(canvas,{lite=false,onTile=()=>{},onLoad}={}){
 const A=await loadAssets(onLoad);
 const r=new T.WebGLRenderer({canvas,antialias:lite,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,lite?1.75:1.5));r.toneMapping=T.NoToneMapping;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,400),oc=new T.OrbitControls(cam,canvas);
 oc.enablePan=false;oc.enableDamping=true;oc.dampingFactor=.07;oc.minPolarAngle=.35;oc.maxPolarAngle=1.36;oc.rotateSpeed=.7;
 /* materials: light is already painted into the textures; the shader adds a soft rim and a glossy glint */
 const shade=(map,o={})=>new T.ShaderMaterial({uniforms:{map:{value:map},rim:{value:new T.Color(o.rim||'#b9a6ff')},ra:{value:o.ra??.22},sp:{value:o.sp??.18},tint:{value:new T.Color('#ffffff')}},side:o.side??T.FrontSide,
  vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform sampler2D map;uniform vec3 rim,tint;uniform float ra,sp;varying vec2 u;varying vec3 n,v;void main(){vec3 N=normalize(n),W=normalize(v);vec4 c=texture2D(map,u);float f=pow(1.-max(dot(N,W),0.),3.);vec3 H=normalize(W+normalize(vec3(.45,.8,.55)));float g=pow(max(dot(N,H),0.),46.);vec3 k=c.rgb*tint+rim*f*ra*(.35+.65*c.rgb)+vec3(1.,.97,.92)*g*sp;k=min(k,vec3(1.));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
 const G=lite?1.15:1.75,glowM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:new T.Color(G,G,G)});
 const glassM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec3 n,v,c;attribute vec4 color;void main(){c=vec3(.75,.95,1.);vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec3 n,v,c;void main(){vec3 N=normalize(n),W=normalize(v);float f=pow(1.-abs(dot(N,W)),2.4);vec3 H=normalize(W+normalize(vec3(.35,.85,.6)));float g=pow(max(dot(N,H),0.),60.)+.35*pow(max(dot(N,normalize(W+normalize(vec3(-.7,.5,.3)))),0.),24.);gl_FragColor=vec4(c+g,clamp(.09+f*.72+g*.9,0.,1.));\n#include <colorspace_fragment>\n}'});
 const MT={ground:shade(A['ground.webp'],{ra:.16,sp:.05}),lib:shade(A['lib.webp']),bots:shade(A['bots.webp'],{ra:.3,sp:.3,rim:'#d5c8ff'})};
 const faces=Object.fromEntries(['open','blink','happy','wow','love'].map(k=>[k,new T.MeshBasicMaterial({map:A[`face_${k}.webp`],transparent:true,toneMapped:false,depthWrite:false,color:new T.Color(lite?1:1.25,lite?1:1.25,lite?1:1.25),polygonOffset:true,polygonOffsetFactor:-2})]));
 const kind=(o,m)=>{o.traverse(x=>{if(!x.isMesh)return;const n=x.name+' '+(x.parent?.name||'');x.material=/_glass/.test(n)?glassM:/_glow/.test(n)||/^bolt/.test(x.name)?glowM:/_face/.test(n)?faces.open:m;x.renderOrder=/_glass/.test(n)?3:/_face/.test(n)?1:0});return o};
 const lib=kind(A['lib.glb'].scene.clone(true),MT.lib),bots=kind(A['bots.glb'].scene.clone(true),MT.bots),byName={};
 [lib,bots].forEach(o=>o.traverse(x=>{if(x.name)byName[x.name]=x}));
 const piece=n=>{const g=new T.Group();for(const q of['','_glow','_glass']){const o=byName[n+q];if(o){const c=o.clone(true);g.add(c)}}return g};
 s.add(kind(A['ground.glb'].scene.clone(true),MT.ground));

 /* sky: drawn once into a cube map */
 {const cr=new T.WebGLCubeRenderTarget(lite?512:1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),q=new T.Scene();
 q.add(new T.Mesh(new T.SphereGeometry(10,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
 float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float F(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*N(p);p=p*2.03+1.7;a*=.5;}return s;}
 void main(){vec3 d=normalize(p);float y=d.y;vec3 c=mix(vec3(.17,.12,.46),vec3(.045,.03,.17),smoothstep(-.5,.75,y));c=mix(c,vec3(.42,.22,.72),smoothstep(.55,-.5,abs(y+.28))*.62);
 vec3 q=d*2.1;float w=F(q+3.),a=F(q+vec3(w*1.7,w*1.3,1.));float m=smoothstep(.47,.86,a);c+=vec3(.86,.26,.72)*m*.55*smoothstep(.95,-.35,y);
 float b=F(d*2.7+vec3(9.,w*2.,4.));c+=vec3(.13,.55,.95)*smoothstep(.45,.82,b)*.8;c+=vec3(1.,.62,.55)*pow(smoothstep(.5,.95,a*b*1.9),2.)*.55;
 for(int k=0;k<3;k++){float z=60.+float(k)*55.;vec3 g=d*z,i=floor(g),f=fract(g)-.5;float r=h(i+float(k)*7.);if(r>.982-.004*float(k)){float e=length(f-(vec3(h(i+1.),h(i+2.),h(i+3.))-.5)*.5);float st=smoothstep(.17,.0,e)*(.5+.9*h(i+5.));c+=mix(vec3(.75,.88,1.),vec3(1.,.86,.95),h(i+8.))*st;}}
 c=min(c,vec3(1.35));gl_FragColor=vec4(pow(c,vec3(2.25))*.62,1.);}`})));
 new T.CubeCamera(.1,20,cr).update(r,q);s.background=cr.texture}

 /* scenery */
 const deco=[];
 for(const[n,x,z,k,a]of DECO){const g=piece(n);const inn=Math.max(Math.abs(x),Math.abs(z))<3.2;g.position.set(x,inn?.06:-.34,z);g.rotation.y=a*.35;g.scale.setScalar(k);s.add(g);deco.push({g,k,x,z,tall:!inn&&/alien|lamp|crystal/.test(n),now:1,inn,sway:/alien/.test(n)?Math.random()*6:0})}
 const core=piece('core');core.position.y=.05;s.add(core);
 const bolt=piece('bolt'),rA=piece('ringA'),rB=piece('ringB');bolt.scale.setScalar(.72);rA.scale.setScalar(1.1);rB.scale.setScalar(1.05);for(const o of[bolt,rA,rB]){o.position.y=1.42;s.add(o)}
 const planet=piece('planet');planet.position.set(-31,-1.5,-11);planet.scale.setScalar(4.6);planet.rotation.set(.35,.4,.42);s.add(planet);
 const planet2=piece('asteroid2');planet2.position.set(-6,1,-34);planet2.scale.setScalar(6);s.add(planet2);
 const rocks=[];for(let i=0;i<(lite?7:13);i++){const o=piece(i%2?'asteroid1':'asteroid2'),a=i*2.399,d=10+i%5*2.1;o.position.set(Math.cos(a)*d,-3.4+(i*.618%1)*5.2,Math.sin(a)*d);const k=.35+(i*.37%1)*1.0;o.scale.setScalar(k);o.userData={y:o.position.y,v:.05+.12*(i%3)};o.rotation.set(i,i*2,i*3);s.add(o);rocks.push(o)}
 const ufo=piece('ufo');ufo.scale.setScalar(1.25);s.add(ufo);
 const dustN=lite?120:320,dg=new T.BufferGeometry(),dp=new Float32Array(dustN*3);for(let i=0;i<dustN;i++){dp[i*3]=(Math.random()-.5)*26;dp[i*3+1]=Math.random()*9-2;dp[i*3+2]=(Math.random()-.5)*26}dg.setAttribute('position',new T.BufferAttribute(dp,3));
 const spot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const dust=new T.Points(dg,new T.PointsMaterial({map:spot,size:.09,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#bfe9ff'}));s.add(dust);
 const beam=new T.Mesh(new T.CylinderGeometry(.34,.5,7,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},p:{value:.6}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-w.xyz);gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float t,p;void main(){float a=pow(1.-u.y,1.6)*(.3+.12*sin(u.y*36.-t*5.))*p*pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(.45,.85,1.,a);}'}));beam.position.y=5.9;s.add(beam);
 const trail=new T.Mesh(new T.PlaneGeometry(7,.09),new T.MeshBasicMaterial({map:spot,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:'#dff6ff'}));trail.visible=false;s.add(trail);let trailT=4;

 /* tiles: the name plate always turns to the camera side and the building steps behind it */
 const pos=i=>{const k=i%6,e=3.85,v=2.4-1.2*(k-1);return k===0?[[e,e],[-e,e],[-e,-e],[e,-e]][i/6]:[[v,e],[-e,v],[-v,-e],[e,-v]][i/6|0]};
 const side=i=>[0,-PI/2,PI,PI/2][i/6|0]; // outward turn of each street
 const FONT='Mitr,"Noto Sans Thai",sans-serif';
 try{await Promise.race([document.fonts.load('600 40px Mitr','กA'),wait(2500)])}catch(e){}
 const plate=(i,n)=>{const c=document.createElement('canvas'),co=i%6===0;c.width=co?512:448;c.height=co?512:304;const x=c.getContext('2d'),w=c.width,h=c.height;
  if(co){x.translate(w/2,h/2);x.fillStyle='#2a2f6b';x.beginPath();x.arc(0,0,214,0,7);x.fill();x.lineWidth=12;x.strokeStyle='#7fe9ff';x.stroke();x.fillStyle='#ffc64d';x.strokeStyle='#ffc64d';x.lineJoin=x.lineCap='round';x.lineWidth=20;const k=TILES[i][0];x.save();x.translate(0,-46);x.beginPath();
   if(k==='go'){x.moveTo(-12,-88);x.quadraticCurveTo(56,-40,44,42);x.lineTo(-44,42);x.quadraticCurveTo(-56,-40,12,-88);x.fill();x.beginPath();x.moveTo(-26,60);x.lineTo(0,96);x.lineTo(26,60);x.fillStyle='#ff7fa8';x.fill();x.fillStyle='#2a2f6b';x.beginPath();x.arc(0,-16,18,0,7);x.fill()}
   if(k==='charge'){[[18,-96],[-58,12],[-6,12],[-24,92],[58,-20],[6,-20]].forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()}
   if(k==='quiz'){x.font=`600 190px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('?',0,6)}
   if(k==='warp'){for(const q of[84,52,20]){x.beginPath();x.ellipse(0,0,q,q*.62,0,0,7);x.lineWidth=14;x.stroke()}}
   x.restore();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let p=62;for(;p>28;p-=2){x.font=`600 ${p}px ${FONT}`;if(x.measureText(TILES[i][1]).width<330)break}x.fillText(TILES[i][1],0,96)}
  else{const z=ZONES[TILES[i][0]];x.fillStyle='#fff';x.beginPath();x.roundRect(6,6,w-12,h-12,46);x.fill();x.fillStyle=z.c;x.beginPath();x.roundRect(6,h-70,w-12,64,[0,0,46,46]);x.fill();
   x.fillStyle='#2a1f66';x.textAlign='center';x.textBaseline='middle';const t=TILES[i][1];let L=[t],p=84;const cut=t.match(/^(\S+)\s(.+)$/);x.font=`600 72px ${FONT}`;if(x.measureText(t).width>w-50&&cut)L=[cut[1],cut[2]];for(;p>30;p-=2){x.font=`600 ${p}px ${FONT}`;if(L.every(q=>x.measureText(q).width<w-48)&&L.length*p*1.16<h-92)break}
   L.forEach((q,j)=>x.fillText(q,w/2,(h-72)/2+4+(j-(L.length-1)/2)*p*1.14));x.fillStyle='#fff';x.font=`500 40px ${FONT}`;x.fillText(n?`${n} เรื่อง`:'รอเรื่องแรก',w/2,h-37)}
  const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=r.capabilities.getMaxAnisotropy();return q};
 const lots={},lotTex=z=>lots[z]??=(()=>{const c=document.createElement('canvas');c.width=344;c.height=264;const x=c.getContext('2d');x.strokeStyle=x.fillStyle=ZONES[z].c;x.globalAlpha=.8;x.lineWidth=9;x.setLineDash([26,18]);x.beginPath();x.roundRect(12,12,320,240,40);x.stroke();x.setLineDash([]);x.lineCap='round';x.lineWidth=17;x.beginPath();x.moveTo(172,92);x.lineTo(172,172);x.moveTo(132,132);x.lineTo(212,132);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 const tiles=TILES.map((t,i)=>{const[x,z]=pos(i),g=new T.Group(),co=i%6===0;g.position.set(x,.152,z);const m=new T.Mesh(new T.PlaneGeometry(co?1.42:1.0,co?1.42:.68),new T.MeshBasicMaterial({map:plate(i,0),transparent:true,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-PI/2;m.position.y=.006;const lab=new T.Group();lab.add(m);g.add(lab);
  const slot=new T.Group();g.add(slot);const hit=new T.Mesh(new T.BoxGeometry(co?1.64:1.13,.3,co?1.64:1.64),new T.MeshBasicMaterial({visible:false}));if(!co&&(i/6|0)%2)hit.rotation.y=PI/2;hit.userData.i=i;g.add(hit);
  const lot=co?null:new T.Mesh(new T.PlaneGeometry(.86,.66),new T.MeshBasicMaterial({map:lotTex(TILES[i][0]),transparent:true,depthWrite:false,toneMapped:false}));if(lot){lot.rotation.x=-PI/2;lot.position.y=.012;slot.add(lot)}s.add(g);return{g,lot,lab,m,slot,hit,co,out:side(i),dir:1,k:1,cnt:0,tier:0,b:null,puls:0,turn:PI/4}});
 function setTile(i,cnt,pts,pop){const t=tiles[i],v=tier(pts);if(cnt!==t.cnt){t.cnt=cnt;const o=t.m.material.map;t.m.material.map=plate(i,cnt);o.dispose()}
  if(v!==t.tier){t.tier=v;if(t.b)t.slot.remove(t.b);t.b=null;if(t.lot)t.lot.visible=!v;if(v){t.b=piece(`b${TILES[i][0]}_${v}`);t.slot.add(t.b);if(pop&&!calm){const b=t.b;tween(900,k=>{const q=back(Math.min(1,k*1.15)),w=Math.sin(k*PI*3)*(1-k)*.18;b.scale.set(Math.max(.01,q)*(1-w),Math.max(.01,q)*(1+w),Math.max(.01,q)*(1-w))});const p=worldSpot(i);burst(p.x,.6,p.z,46);ring(p.x,p.z)}}}
  else if(pop){const p=worldSpot(i);burst(p.x,1,p.z,26);ring(p.x,p.z);if(t.b&&!calm){const b=t.b;tween(600,k=>{const w=Math.sin(k*PI*3)*(1-k)*.2;b.scale.set(1-w,1+w,1-w)})}}}
 const worldSpot=i=>{const t=tiles[i],v=new V3();(t.b?t.slot:t.g).getWorldPosition(v);return v};

 /* helpers for motion */
 const T_=new Set();const tween=(ms,f)=>new Promise(ok=>{if(calm){f(1);return ok()}const w={t:0,ms,f,ok};T_.add(w);setTimeout(()=>{if(T_.delete(w)){w.f(1);ok()}},ms*2+2500)}); // the timer finishes the move even when the window is covered and drawing pauses
 const pn=260,pm=new T.InstancedMesh(new T.PlaneGeometry(.085,.13),new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),pn),P=[];pm.frustumCulled=false;const PC=['#ffc64d','#ff7fa8','#6fe6ff','#a78bff','#ffffff','#7df0b0'];for(let i=0;i<pn;i++){pm.setColorAt(i,new T.Color(PC[i%6]).multiplyScalar(lite?1:1.2));P.push({a:9})}s.add(pm);let pi=0;const O3=new T.Object3D();
 function burst(x,y,z,n=40){if(calm)return;for(let i=0;i<n;i++){const p=P[pi++%pn],a=Math.random()*7,v=.6+Math.random()*2;Object.assign(p,{x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:2.4+Math.random()*3.4,r:Math.random()*7,a:0})}}
 const rings=[];function ring(x,z,c='#7fe9ff'){if(calm)return;const m=new T.Mesh(new T.RingGeometry(.86,1,56),new T.MeshBasicMaterial({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.rotation.x=-PI/2;m.position.set(x,.2,z);s.add(m);rings.push({m,t:0})}

 /* robots */
 const cache={};function parts(b){return cache[b]??=(()=>{const n=BOTS[b][0],out={};for(const k in byName){if(k.startsWith(n+'_')&&byName[k].isMesh!==undefined)out[k.slice(n.length+1)]=byName[k]}return out})()}
 const shT=new T.MeshBasicMaterial({map:spot,transparent:true,depthWrite:false,color:'#1a1250',opacity:.5});
 function robot(b,size=.8){const g=new T.Group(),body=new T.Group(),p=parts(b),R={g,body,size,b,ph:Math.random()*6,mood:'open',until:0,cheer:0,walk:0,face:null,arm:{},leg:{},rot:null};g.add(body);
  for(const k in p){const m=p[k].clone(true),q=k.replace(/_(glow|glass)$/,'');if(/^(arm|leg)[LR]$|^rotor$/.test(q)){const h=q==='rotor'?'rot':q.slice(0,3);let gr=h==='rot'?R.rot:R[h][q[3]];if(!gr){gr=new T.Group();gr.position.copy(m.position);body.add(gr);if(h==='rot')R.rot=gr;else R[h][q[3]]=gr}m.position.set(0,0,0);gr.add(m)}else{body.add(m);if(k==='face'){R.face=m}}}
  const sh=new T.Mesh(new T.PlaneGeometry(.95,.95),shT);sh.rotation.x=-PI/2;sh.position.y=.012;g.add(sh);R.sh=sh;g.scale.setScalar(size);s.add(g);return R}
 const mood=(R,m,ms=1500)=>{R.mood=m;R.until=now+ms};
 function pose(R,dt){const t=now/1000+R.ph,bl=(t%3.7)<.13;const m=now<R.until?R.mood:bl?'blink':'open';if(R.face){const f=R.face.isMesh?R.face:R.face.children[0];if(f.material!==faces[m])f.material=faces[m]}
  const ch=R.cheer=Math.max(0,R.cheer-dt),w=R.walk,up=ch>0?1:0;R.up=(R.up||0)+(up-(R.up||0))*Math.min(1,dt*10);
  const sw=Math.sin(t*13)*w;if(R.arm.L){R.arm.L.rotation.set(sw*.9,0,-.32-R.up*2.25+Math.sin(t*2.2)*.05);R.arm.R.rotation.set(-sw*.9,0,.32+R.up*2.25-Math.sin(t*2.2)*.05)}if(R.leg.L){R.leg.L.rotation.x=-sw*.8;R.leg.R.rotation.x=sw*.8}
  if(R.rot)R.rot.rotation.y=t*(9+w*20);if(!R.hop){R.body.position.y=Math.abs(Math.sin(t*(w?13:2.3)))*(w?.05:.022)+up*Math.abs(Math.sin(t*9))*.22;const q=1+Math.sin(t*4.6)*.012;R.body.scale.set(1/q,q,1/q)}R.body.rotation.z=w?Math.sin(t*13)*.07:0}
 const yaw=(R,a,dt)=>{let d=a-R.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));R.g.rotation.y+=d*Math.min(1,dt*9)};
 const camYaw=()=>Math.atan2(cam.position.x-oc.target.x,cam.position.z-oc.target.z);
 function hop(R,h=.55,ms=520){if(R.hop)return;R.hop=1;tween(ms,k=>{R.body.position.y=Math.sin(k*PI)*h;const q=k<.12?1-.16*Math.sin(k/.12*PI):k>.88?1-.16*Math.sin((k-.88)/.12*PI):1+.08*Math.sin(k*PI);R.body.scale.set(1/q,q,1/q);if(k===1)R.hop=0})}

 /* team tokens on the board */
 let tok=[],moving=false,at=[];
 const seat=(i,k,n)=>{const t=tiles[i],[x,z]=pos(i),a=t.co?camYaw():t.out+(t.dir<0?PI:0),fx=Math.sin(a),fz=Math.cos(a),j=k-(n-1)/2;if(n<=3||!t.co&&n<=3){const w=Math.min(.36,.9/n);return[x+fx*(t.co?.15:.42)+fz*j*w,z+fz*(t.co?.15:.42)-fx*j*w]}const row=k%2,m=Math.ceil(n/2),jj=(k>>1)-(m-1)/2,w=t.co?.36:.27;return[x+fx*(t.co?(row?.38:-.14):(row?.62:.26))+fz*jj*w,z+fz*(t.co?(row?.38:-.14):(row?.62:.26))-fx*jj*w]};
 const seats=p=>p.map((i,t)=>{const m=p.map((q,u)=>q===i?u:-1).filter(u=>u>=0);return seat(i,m.indexOf(t),m.length)});
 function setTeams(list,p){if(tok.length!==list.length||tok.some((R,i)=>R.b!==list[i])){tok.forEach(R=>s.remove(R.g));tok=list.map(b=>robot(b,.66))}at=[...p]}
 async function moveTeams(from,rolls){moving=true;at=[...from];let p=[...from];const n=rolls.map(v=>v[0]+v[1]),max=Math.max(...n);
  for(let k=0;k<max;k++){const a=seats(p),go=n.map(l=>l>k);p=p.map((i,t)=>go[t]?(i+1)%24:i);const b=seats(p);tok.forEach((R,t)=>{if(go[t]){R.ty=Math.atan2(b[t][0]-a[t][0],b[t][1]-a[t][1]);R.hop=1}});snd('hop',k);
   await tween(270,q=>tok.forEach((R,t)=>{const e=go[t]?Math.sin(q*PI)*.62:0;R.g.position.set(a[t][0]+(b[t][0]-a[t][0])*ease(q),.158,a[t][1]+(b[t][1]-a[t][1])*ease(q));if(go[t]){R.body.position.y=e;const z=q>.86?.86:1+e*.13;R.body.scale.set(1/z,z,1/z)}}));
   tok.forEach((R,t)=>{R.hop=0;if(go[t]){tiles[p[t]].puls=1;if(n[t]===k+1){R.ty=null;R.cheer=1.2;mood(R,'happy',1600);burst(R.g.position.x,.9,R.g.position.z,22);ring(R.g.position.x,R.g.position.z,BOTS[R.b][2]);snd('land')}}})}
  at=p;moving=false}

 /* dice: each team gets a tray in its colour */
 const dl=new T.Group();s.add(dl);const env=new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(),.04).texture;
 const pip=n=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#eceaf8';x.fillRect(0,0,256,256);x.fillStyle=n===1?'#ff5f92':'#33307a';({1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]})[n].forEach(p=>{x.beginPath();x.arc(64+p%3*64,64+(p/3|0)*64,n===1?44:27,0,7);x.fill()});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,roughness:.28,envMap:env,envMapIntensity:.72})};
 const dm=[3,4,1,6,2,5].map(pip),dg2=new T.RoundedBoxGeometry(1,1,1,5,.19),NV={3:[1,0,0],4:[-1,0,0],1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1]};
 async function throwDice(list,rolls){const dir=cam.position.clone().sub(oc.target).normalize(),rt=new V3().crossVectors(new V3(0,1,0),dir).normalize(),up=new V3().crossVectors(dir,rt),N=rolls.length,cols=innerWidth<innerHeight?2:Math.min(4,N),rows=Math.ceil(N/cols),D=cam.position.distanceTo(oc.target)*.42,u=D*Math.tan(cam.fov*PI/360)*2/ (rows*1.75+3.2),b0=cam.position.clone().addScaledVector(dir,-D),E=new T.Euler(),set=[];
  rolls.forEach((v,t)=>{const inRow=(t/cols|0)===rows-1&&N%cols?(cols-N%cols)*1.2:0,cx=((t%cols-(cols-1)/2)*2.4+inRow)*u,cy=((rows-1)/2-(t/cols|0))*1.72*u;const tr=new T.Mesh(new T.RoundedBoxGeometry(2.15*u,1.34*u,.16*u,4,.075*u),new T.MeshStandardMaterial({color:BOTS[list[t]][2],roughness:.4,envMap:env,envMapIntensity:.75}));tr.position.copy(b0).addScaledVector(rt,cx).addScaledVector(up,cy).addScaledVector(dir,-.62*u);tr.lookAt(cam.position);dl.add(tr);
   const ds=v.map((q,i)=>{const d=new T.Mesh(dg2,dm);d.scale.setScalar(.74*u);dl.add(d);const lk=dir.clone().addScaledVector(rt,i?.22:-.22).addScaledVector(up,.32).normalize();return{d,q:new T.Quaternion().setFromUnitVectors(new V3(...NV[q]),lk),x:cx+(i?.48:-.48)*u,y:cy}});set.push({tr,ds})});snd('roll');
  await tween(1700,k=>set.forEach((o,t)=>{const e=(1-Math.min(1,k*1.12))**2;o.tr.scale.setScalar(back(Math.min(1,k*4)));o.ds.forEach(({d,q,x,y},i)=>{d.position.copy(b0).addScaledVector(rt,x).addScaledVector(up,y+(Math.abs(Math.sin(k*9+i+t))*e*1.7+e*2.2)*u);d.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(E.set(e*(17+i*3+t),e*12,e*(9-i*4))))})}));snd('ding');
  await wait(1500);await tween(260,k=>set.forEach(o=>{o.tr.scale.setScalar(Math.max(.001,1-k));o.ds.forEach(x=>x.d.scale.setScalar(Math.max(.001,.74*u*(1-k))))}));dl.clear()}

 /* everyone in the plaza */
 const crowd=new Map();function setCrowd(list){const keep=new Set(list.map(x=>x.id));for(const[k,c]of crowd)if(!keep.has(k)){s.remove(c.R.g);c.tag.remove();crowd.delete(k)}
  tags.classList.toggle('many',list.length>22);list.forEach((x,i)=>{let c=crowd.get(x.id);if(c&&c.b!==x.bot){s.remove(c.R.g);c.R=robot(x.bot,.44);c.R.g.position.set(c.x,.075,c.z);c.b=x.bot}if(!c){const a=i*2.399,q=1.3+.95*Math.sqrt(((i*.618)%1));c={b:x.bot,R:robot(x.bot,.44),x:Math.cos(a)*q,z:Math.sin(a)*q,vx:0,vz:0,tag:document.createElement('div')};c.tag.className='tag';c.tag.append(document.createElement('b'));tags.append(c.tag);crowd.set(x.id,c);c.R.g.position.set(c.x,2.6,c.z);mood(c.R,'happy',1800);c.fall=1;tween(700,k=>{c.R.g.position.y=.075+(1-k)*(1-k)*2.6;if(k===1){c.fall=0;hop(c.R,.25,380);ring(c.x,c.z,BOTS[c.b][2]);snd('join')}})}c.tag.firstChild.textContent=x.name;c.tag.style.setProperty('--t',x.col||BOTS[x.bot][2])})}
 const tags=document.createElement('div');tags.className='tags';canvas.after(tags);
 const drive=(id,v)=>{const c=crowd.get(id);if(c){c.dx=v?.[0]||0;c.dz=v?.[1]||0;c.dt=now}},poke=(id,e)=>{const c=crowd.get(id);if(c){hop(c.R,.5);c.R.cheer=.7;mood(c.R,e==='love'?'love':e==='wow'?'wow':'happy',1500);return project(c.R.g.position,.62)}},
  pokeTeam=(t,e)=>{const R=tok[t];if(R){hop(R,.4);mood(R,e==='love'?'love':e==='wow'?'wow':'happy',1200);return project(R.g.position,.8)}};
 const pv=new V3(),project=(p,h=0)=>{pv.copy(p);pv.y+=h;pv.project(cam);const b=canvas.getBoundingClientRect();return[b.left+(pv.x*.5+.5)*b.width,b.top+(-pv.y*.5+.5)*b.height,pv.z]};

 /* camera */
 let D0=20,free=0,mode='idle',fly=null;const home=new V3(0,lite?-.35:-1.0,0);
 function goTo(tg,dist,az,pol,ms=1400){const a=new T.Spherical().setFromVector3(cam.position.clone().sub(oc.target)),t0=oc.target.clone();let da=(az??a.theta)-a.theta;da=Math.atan2(Math.sin(da),Math.cos(da));const p1=pol??a.phi,d1=dist;fly={};const me=fly;oc.enabled=false;return tween(ms,k=>{if(fly!==me)return;const e=ease(k),q=new T.Spherical(a.radius+(d1-a.radius)*e,a.phi+(p1-a.phi)*e,a.theta+da*e);oc.target.lerpVectors(t0,tg,e);cam.position.setFromSpherical(q).add(oc.target);if(k===1){fly=null;oc.enabled=true}})}
 const overview=(ms)=>{mode='idle';return goTo(home,D0,PI/4,.93,ms)},plaza=ms=>{mode='plaza';return goTo(new V3(0,.1,0),D0*.47,PI/4,1.08,ms)},focus=(i,ms)=>{mode='focus';const t=tiles[i],[x,z]=pos(i),a=t.co?Math.atan2(x,z):t.out;return goTo(new V3(x*.98,-.62,z*.98),D0*.31,a+.38,1.16,ms)};
 oc.addEventListener('start',()=>{free=now+9000});
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*PI/360);const d=Math.max((lite?13.2:14.6)/(2*t*cam.aspect),9.9/(2*t));const f=d/D0;D0=d;oc.minDistance=d*.22;oc.maxDistance=d*1.5;if(!fly)cam.position.sub(oc.target).multiplyScalar(f).add(oc.target);cam.updateProjectionMatrix();cam.far=400;comp?.setPixelRatio(r.getPixelRatio());comp?.setSize(w,h)}
 cam.position.setFromSpherical(new T.Spherical(20,.93,PI/4)).add(home);oc.target.copy(home);
 let comp=null,bloom;if(!lite){const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});comp=new T.EffectComposer(r,rt);comp.addPass(new T.RenderPass(s,cam));bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.34,.75,1.0);comp.addPass(bloom);comp.addPass(new T.OutputPass())}
 new ResizeObserver(size).observe(canvas);size();
 const ray=new T.Raycaster();let dn=null;canvas.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];free=now+9000});canvas.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>7)return;const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(tiles.flatMap(t=>[t.hit,t.slot]),true)[0];if(!h)return;let o=h.object,i=o.userData.i;while(i==null&&o){i=tiles.findIndex(t=>t.slot===o);if(i<0)i=null;o=o.parent}if(i!=null)onTile(i)});

 let now=performance.now(),last=now,slow=0,frames=0,fT=now,run=true,snd=()=>{},spin=true;
 function frame(){if(!run||!canvas.isConnected){if(!canvas.isConnected)r.setAnimationLoop(null);return}now=performance.now();const real=Math.min(260,now-last),dt=Math.min(.05,(now-last)/1000);last=now;const t=calm?1:now/1000;
  for(const w of[...T_]){w.t+=real;const k=Math.min(1,w.t/w.ms);w.f(k);if(k>=1){T_.delete(w);w.ok()}}
  if(!fly){if(spin&&mode!=='focus'&&now>free&&!calm&&!moving){const q=new T.Spherical().setFromVector3(cam.position.clone().sub(oc.target)),aim=PI/4+Math.sin(t*.09)*.5;let d=aim-q.theta;d=Math.atan2(Math.sin(d),Math.cos(d));q.theta+=d*dt*.25;cam.position.setFromSpherical(q).add(oc.target)}oc.update()}else cam.lookAt(oc.target);
  const cy=camYaw(),cx=Math.sin(cy),cz=Math.cos(cy);
  tiles.forEach((o,i)=>{const nx=Math.sin(o.out),nz=Math.cos(o.out);if(o.co){let a=Math.round(cy/(PI/4))*(PI/4),d=a-o.turn;d=Math.atan2(Math.sin(d),Math.cos(d));o.turn+=d*Math.min(1,dt*7);o.lab.rotation.y=o.turn}else{const c=nx*cx+nz*cz;if(o.dir>0?c<-.09:c>.09){o.want=-o.dir}if(o.want&&o.want!==o.dir){o.k-=dt*5;if(o.k<=0){o.k=0;o.dir=o.want;o.want=0}}else o.k=Math.min(1,o.k+dt*4);
    const e=back(Math.max(.001,o.k)),a=o.out+(o.dir<0?PI:0);o.lab.position.set(nx*.42*o.dir,0,nz*.42*o.dir);o.lab.rotation.y=a;o.lab.scale.setScalar(Math.max(.001,e));o.slot.position.set(-nx*.41*o.dir,0,-nz*.41*o.dir);o.slot.rotation.y=a;o.slot.scale.setScalar(Math.max(.001,e))}
   if(o.puls>0){o.puls=Math.max(0,o.puls-dt*3);o.m.position.y=.006+Math.sin(o.puls*PI)*.05}});
  deco.forEach(o=>{if(o.tall){const q=(o.x*cx+o.z*cz)/Math.hypot(o.x,o.z),w=q>.35&&mode!=='plaza'?.32:1;o.now+=(w-o.now)*Math.min(1,dt*5);o.g.scale.setScalar(o.k*o.now)}if(o.sway)o.g.rotation.z=Math.sin(t*.9+o.sway)*.03});
  bolt.rotation.y=t*1.1;bolt.position.y=1.42+Math.sin(t*2)*.05;rA.rotation.set(t*.9,t*.5,.4);rB.rotation.set(.9+t*.4,-t*.8,t*.3);beam.material.uniforms.t.value=t;
  planet.rotation.y=.4+t*.02;rocks.forEach((o,i)=>{o.position.y=o.userData.y+Math.sin(t*.4+i)*.25;o.rotation.y+=dt*o.userData.v;o.rotation.x+=dt*o.userData.v*.6});ufo.position.set(Math.cos(t*.16)*8.6,2.5+Math.sin(t*.9)*.3,Math.sin(t*.16)*8.6);ufo.rotation.set(Math.sin(t*1.3)*.12,t*.8,Math.cos(t*1.1)*.12);dust.rotation.y=t*.012;dust.position.y=Math.sin(t*.3)*.3;
  trailT-=dt;if(trailT<0&&!calm){trailT=5+Math.random()*7;const a=cy+PI+(Math.random()-.5)*1.1,p=new V3(Math.sin(a)*40,14+Math.random()*9,Math.cos(a)*40);trail.visible=true;trail.position.copy(p);trail.lookAt(cam.position);trail.rotateZ(-.5);tween(850,k=>{trail.position.copy(p).add(new V3(Math.cos(a),0,-Math.sin(a)).multiplyScalar((k-.5)*26)).add(new V3(0,-(k-.5)*13,0));trail.material.opacity=Math.sin(k*PI);if(k===1)trail.visible=false})}
  if(!moving&&tok.length){const q=seats(at);tok.forEach((R,t)=>{const p=R.g.position;if(!R.set){p.set(q[t][0],.158,q[t][1]);R.set=1}p.x+=(q[t][0]-p.x)*Math.min(1,dt*7);p.z+=(q[t][1]-p.z)*Math.min(1,dt*7);p.y=.158})}
  tok.forEach(R=>{yaw(R,moving&&R.ty!=null?R.ty:cy,dt);pose(R,dt)});
  if(crowd.size){const L=[...crowd.values()];for(const c of L){const on=(c.dx||c.dz)&&now-(c.dt||0)<4000;if(on){const a=cy,mx=c.dx*Math.cos(a)+c.dz*Math.sin(a),mz=-c.dx*Math.sin(a)+c.dz*Math.cos(a);c.vx+=(mx*1.5-c.vx)*dt*8;c.vz+=(mz*1.5-c.vz)*dt*8}else{c.vx*=1-Math.min(1,dt*7);c.vz*=1-Math.min(1,dt*7)}c.x+=c.vx*dt;c.z+=c.vz*dt}
   for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,q=Math.hypot(dx,dz)||.01;if(q<.37){const f=(.37-q)/q*.5*Math.min(1,dt*12);a.x-=dx*f;a.z-=dz*f;b.x+=dx*f;b.z+=dz*f}}
   for(const c of L){const q=Math.hypot(c.x,c.z)||.01,m=Math.min(2.42,Math.max(1.2,q));c.x*=m/q;c.z*=m/q;const v=Math.hypot(c.vx,c.vz);c.R.walk+=((v>.15?1:0)-c.R.walk)*Math.min(1,dt*10);c.R.g.position.x=c.x;c.R.g.position.z=c.z;if(!c.fall)c.R.g.position.y=.075;yaw(c.R,v>.15?Math.atan2(c.vx,c.vz):cy,dt);pose(c.R,dt);const p=project(c.R.g.position,c.R.b===0?.66:.58);c.tag.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`}}
  P.forEach((p,i)=>{if(p.a>2.2){O3.scale.setScalar(0)}else{p.a+=dt;p.vy-=6.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;O3.position.set(p.x,p.y,p.z);O3.rotation.set(p.r+p.a*7,p.a*5+i,0);O3.scale.setScalar(Math.min(1,(2.2-p.a)*2))}O3.updateMatrix();pm.setMatrixAt(i,O3.matrix)});pm.instanceMatrix.needsUpdate=true;
  for(let i=rings.length;i--;){const q=rings[i];q.t+=dt*1.5;q.m.scale.setScalar(.3+q.t*1.1);q.m.material.opacity=Math.max(0,1-q.t);if(q.t>=1){s.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();rings.splice(i,1)}}
  if(comp)comp.render(dt);else r.render(s,cam);
  frames++;if(now-fT>2500){const f=frames*1000/(now-fT);frames=0;fT=now;if(f>7&&f<27&&document.visibilityState==='visible'&&!W.fixed){slow++;if(slow===2){r.setPixelRatio(Math.max(.75,r.getPixelRatio()*.7));size()}if(slow===4&&comp){comp=null;glowM.color.setScalar(1.15);size()}if(slow===6){r.setPixelRatio(.75);size()}}else if(f>45)slow=0}}
 const W={setTile,setTeams,moveTeams,throwDice,setCrowd,drive,poke,pokeTeam,project,overview,plaza,focus,worldSpot,burst:(i,n)=>{const p=worldSpot(i);burst(p.x,1,p.z,n);ring(p.x,p.z)},party:()=>{for(let i=0;i<6;i++)setTimeout(()=>{const a=Math.random()*7;burst(Math.cos(a)*2.6,1.2,Math.sin(a)*2.6,40)},i*160)},cheer:(t,ms=2000)=>{const R=tok[t];if(R){R.cheer=ms/1000;mood(R,'happy',ms)}},
  showTeams:v=>tok.forEach(R=>R.g.visible=v),showCrowd:v=>{crowd.forEach(c=>c.R.g.visible=v);tags.hidden=!v},sound:f=>snd=f,spin:v=>spin=v,pause:v=>{run=!v;if(run)last=performance.now()},get D0(){return D0},cam,oc,dispose(){run=false;r.setAnimationLoop(null);r.dispose();tags.remove()}};
 r.setAnimationLoop(frame);return W}
export const DECO=/*DECO*/[["alien1",2.5,2.42,0.62,0],["crystal1",2.72,1.35,0.62,0.4],["shroom",1.55,2.74,0.62,0],["alien2",-2.5,-2.42,0.86,0.5],["crystal2",-2.72,-1.3,0.8,0],["lamp",-1.5,-2.75,0.9,0],["alien1",-2.52,2.4,0.78,1],["crystal2",-1.5,2.74,0.62,1],["shroom",-2.75,1.35,0.75,0.5],["alien2",2.52,-2.4,0.8,2],["crystal1",1.45,-2.74,0.74,0.7],["crate",2.75,-1.4,0.9,0.4],["crystal1",5.6,5.55,0.95,0],["shroom",5.0,5.72,0.9,0.4],["lamp",5.7,4.7,0.95,0],["rock",5.75,3.4,1,0],["shroom",5.62,1.0,0.8,1],["crystal2",5.68,-1.1,0.75,0],["rover",5.6,-1.95,1,0.5],["alien1",5.7,-4.4,0.95,0],["crystal1",5.55,-5.5,1.15,1],["lamp",4.6,-5.72,0.95,0],["alien2",2.6,-5.7,1.05,1],["rock",4.4,-5.55,0.9,0.6],["crystal2",0.4,-5.7,1.0,0],["alien1",-0.9,-5.72,1.05,2],["shroom",-3.9,-5.6,1.1,0],["crystal1",-5.55,-5.5,1.25,0.4],["alien2",-5.7,-4.5,1.0,0],["lamp",-5.72,-2.4,0.95,0],["alien1",-5.7,0.2,1.0,1],["crystal2",-5.7,2.05,0.85,1],["rock",-5.65,4.5,1.1,0],["crystal1",-5.55,5.55,1.0,2],["alien2",-4.7,5.72,0.9,0.4],["shroom",-1.8,5.7,0.9,0],["crate",0.9,5.7,1,0.3],["rock",2.0,5.72,0.9,1],["crystal2",4.0,5.72,0.75,0.5],["lamp",-0.4,5.75,0.95,0]]/*END*/;
