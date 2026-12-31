import * as T from './vendor-three.js';import {ZONES,TILES,BOTS,isTopic,tier} from './data.js';
const PI=Math.PI,V3=T.Vector3;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ease=k=>k*k*(3-2*k),back=k=>{const c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2};
let assets;
const base=new URL('.',import.meta.url).href,ver=new URL(import.meta.url).search;
export function loadAssets(on=()=>{}){return assets??=(async()=>{
 const files=['ground.glb','lib.glb','bots.glb','ground.webp','lib.webp','bots.webp','faces.webp'],out={};let got=0;
 const L=new T.GLTFLoader();L.setMeshoptDecoder(T.MeshoptDecoder);
 await Promise.all(files.map(async f=>{const r=await fetch(base+'a/'+f+ver);if(!r.ok)throw new Error(f+' '+r.status);const b=await r.blob();
  if(f.endsWith('.glb'))out[f]=await L.parseAsync(await b.arrayBuffer(),'');
  else{const im=new Image();im.src=URL.createObjectURL(b);await im.decode();const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;t.needsUpdate=true;out[f]=t}
  on(++got/files.length)}));return out})()}

export async function createWorld(canvas,{lite=false,quality='auto',onTile=()=>{},onLoad}={}){
 const A=await loadAssets(onLoad);
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,stencil:false,powerPreference:'high-performance'});r.toneMapping=T.NoToneMapping;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,300),oc=new T.OrbitControls(cam,canvas);
 oc.enablePan=false;oc.enableDamping=true;oc.dampingFactor=.07;oc.minPolarAngle=.35;oc.maxPolarAngle=1.36;oc.rotateSpeed=.7;
 /* materials: light is already painted into the textures; the shader adds a soft rim and a glossy glint */
 const INS='#ifdef USE_INSTANCING\nmat4 M=modelMatrix*instanceMatrix;\n#else\nmat4 M=modelMatrix;\n#endif\n';
 const shade=(map,o={})=>new T.ShaderMaterial({uniforms:{map:{value:map},rim:{value:new T.Color(o.rim||'#b9a6ff')},ra:{value:o.ra??.22},sp:{value:o.sp??.18},tint:{value:new T.Color('#ffffff')},...(o.uni||{})},side:o.side??T.FrontSide,
  vertexShader:`varying vec2 u;varying vec3 n,v;${o.head||''}void main(){vec3 p=position,q=normal;u=uv;
${INS}${o.move||''}vec4 w=M*vec4(p,1.);n=normalize(mat3(M)*q);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'uniform sampler2D map;uniform vec3 rim,tint;uniform float ra,sp;varying vec2 u;varying vec3 n,v;void main(){vec3 N=normalize(n),W=normalize(v);vec4 c=texture2D(map,u);float f=pow(1.-max(dot(N,W),0.),3.);vec3 H=normalize(W+normalize(vec3(.45,.8,.55)));float g=pow(max(dot(N,H),0.),46.);vec3 k=c.rgb*tint+rim*f*ra*(.35+.65*c.rgb)+vec3(1.,.97,.92)*g*sp;k=min(k,vec3(1.));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
 const glowM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:new T.Color(1.12,1.12,1.12)});
 const glassM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec3 n,v,c;attribute vec4 color;void main(){c=vec3(.75,.95,1.);vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec3 n,v,c;void main(){vec3 N=normalize(n),W=normalize(v);float f=pow(1.-abs(dot(N,W)),2.4);vec3 H=normalize(W+normalize(vec3(.35,.85,.6)));float g=pow(max(dot(N,H),0.),60.)+.35*pow(max(dot(N,normalize(W+normalize(vec3(-.7,.5,.3)))),0.),24.);gl_FragColor=vec4(c+g,clamp(.09+f*.72+g*.9,0.,1.));\n#include <colorspace_fragment>\n}'});
 const MT={ground:shade(A['ground.webp'],{ra:.14,sp:.04}),lib:shade(A['lib.webp'],{ra:.2,sp:.2})};
 const kind=(o,m)=>{o.traverse(x=>{if(!x.isMesh)return;const n=x.name+' '+(x.parent?.name||'');x.material=/_glass/.test(n)?glassM:/_glow/.test(n)||/^bolt/.test(x.name)?glowM:m;x.renderOrder=/_glass/.test(n)?3:/_face/.test(n)?1:0});return o};
 const lib=kind(A['lib.glb'].scene.clone(true),MT.lib),bots=A['bots.glb'].scene.clone(true),byName={};
 [lib,bots].forEach(o=>o.traverse(x=>{if(x.name)byName[x.name]=x}));
 const plain=(g,want,add)=>{const n=g.attributes.position.count,o=new T.BufferGeometry();for(const[k,z]of want){const a=g.attributes[k],f=new Float32Array(n*z);for(let i=0;i<n;i++)for(let c=0;c<z;c++)f[i*z+c]=a?(c===0?a.getX(i):c===1?a.getY(i):c===2?a.getZ(i):a.getW(i)):1;o.setAttribute(k,new T.BufferAttribute(f,z))}if(add)for(const[k,z,v]of add){const f=new Float32Array(n*z);for(let i=0;i<n;i++)for(let c=0;c<z;c++)f[i*z+c]=v[c];o.setAttribute(k,new T.BufferAttribute(f,z))}o.setIndex(g.index?new T.BufferAttribute(new Uint32Array(g.index.array),1):new T.BufferAttribute(Uint32Array.from({length:n},(_,i)=>i),1));return o};
 // many copies of one model in a single draw call
 const flock=(name,count)=>{const L=['','_glow','_glass'].map(q=>byName[name+q]).filter(Boolean).map(o=>{const m=new T.InstancedMesh(o.geometry,o.material,count);m.frustumCulled=false;m.renderOrder=o.renderOrder;s.add(m);return m});return{set(i,M){for(const m of L){m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true}}}};
 const X4=new T.Matrix4(),XQ=new T.Quaternion(),XE=new T.Euler(),XS=new V3(),XP=new V3();
 const piece=n=>{const g=new T.Group();for(const q of['','_glow','_glass']){const o=byName[n+q];if(o){const c=o.clone(true);g.add(c)}}return g};
 s.add(kind(A['ground.glb'].scene.clone(true),MT.ground));

 let stars;
 /* sky: drawn once into a cube map */
 {const cr=new T.WebGLCubeRenderTarget(lite?512:1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),q=new T.Scene();
 q.add(new T.Mesh(new T.SphereGeometry(10,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
 float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float F(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*N(p);p=p*2.03+1.7;a*=.5;}return s;}
 void main(){vec3 d=normalize(p);float y=d.y;vec3 c=mix(vec3(.17,.12,.46),vec3(.045,.03,.17),smoothstep(-.5,.75,y));c=mix(c,vec3(.42,.22,.72),smoothstep(.55,-.5,abs(y+.28))*.62);
 vec3 q=d*2.1;float w=F(q+3.),a=F(q+vec3(w*1.7,w*1.3,1.));float m=smoothstep(.47,.86,a);c+=vec3(.86,.26,.72)*m*.55*smoothstep(.95,-.35,y);
 float b=F(d*2.7+vec3(9.,w*2.,4.));c+=vec3(.13,.55,.95)*smoothstep(.45,.82,b)*.8;c+=vec3(1.,.62,.55)*pow(smoothstep(.5,.95,a*b*1.9),2.)*.55;
 c=min(c,vec3(1.35));gl_FragColor=vec4(pow(c,vec3(2.25))*.62+(h(p*91.7)-.5)/160.,1.);}`})));
 new T.CubeCamera(.1,20,cr).update(r,q);s.background=cr.texture;const n=lite?420:1100,a=new Float32Array(n*3),c=new Float32Array(n*3),z=new Float32Array(n);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),t=i*2.39996+Math.sin(i*12.9)*.7;a.set([Math.cos(t)*q*150,y*150+Math.sin(i*7.7)*9,Math.sin(t)*q*150],i*3);const w=.35+.65*Math.abs(Math.sin(i*78.2));c.set([w*(i%3?.82:1),w*.92,w],i*3);z[i]=1.1+2.6*Math.pow(Math.abs(Math.sin(i*39.4)),7)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('z',new T.BufferAttribute(z,1));stars=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pr:{value:1}},vertexShader:'attribute float z;attribute vec3 color;uniform float pr;varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=z*pr;}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.18,d));\n#include <colorspace_fragment>\n}'}));stars.renderOrder=-1;s.add(stars)}

 /* scenery */
 const deco=[],DN={};for(const[n]of DECO)DN[n]=(DN[n]||0)+1;const DF={},DI={};for(const n in DN){DF[n]=flock(n,DN[n]);DI[n]=0}
 const halo=[];const HC={crystal1:['#4fd0ff',1.5,.3],crystal2:['#ff7fcf',1.5,.3],shroom:['#66e4ff',1.1,.25],lamp:['#8ff3ff',.9,.56],alien1:['#ffe27a',.9,.85],alien2:['#8ff3ff',.9,.85]};
 const place=(o,k)=>{XE.set(0,o.a*.35,0);X4.compose(XP.set(o.x,o.y,o.z),XQ.setFromEuler(XE),XS.setScalar(o.k*k));DF[o.n].set(o.i,X4)};
 for(const[n,x,z,k,a]of DECO){const inn=Math.max(Math.abs(x),Math.abs(z))<3.2,o={n,i:DI[n]++,x,z,y:inn?.06:-.34,k,a,tall:!inn&&/alien|lamp|crystal/.test(n),now:1};place(o,1);deco.push(o);if(HC[n])halo.push({o,c:HC[n][0],s:HC[n][1]*k,p:[x,o.y+HC[n][2]*k,z],w:.13})}
 const core=piece('core');core.position.y=.05;s.add(core);
 const bolt=piece('bolt'),rA=piece('ringA'),rB=piece('ringB');bolt.scale.setScalar(.72);rA.scale.setScalar(1.1);rB.scale.setScalar(1.05);for(const o of[bolt,rA,rB]){o.position.y=1.42;s.add(o)}
 const planet=piece('planet');planet.position.set(-31,-1.5,-11);planet.scale.setScalar(4.6);planet.rotation.set(.35,.4,.42);s.add(planet);
 const planet2=piece('asteroid2');planet2.position.set(-6,1,-34);planet2.scale.setScalar(6);s.add(planet2);
 const RF=[flock('asteroid1',7),flock('asteroid2',7)],rocks=[];for(let i=0;i<(lite?8:14);i++){const o=new T.Object3D(),a=i*2.399,d=10+i%5*2.1;o.position.set(Math.cos(a)*d,-3.4+(i*.618%1)*5.2,Math.sin(a)*d);const k=.35+(i*.37%1)*1.0;o.scale.setScalar(k);o.userData={y:o.position.y,v:.05+.12*(i%3)};o.rotation.set(i,i*2,i*3);rocks.push(o)}
 const ufo=piece('ufo');ufo.scale.setScalar(1.25);s.add(ufo);
 const dustN=lite?120:320,dg=new T.BufferGeometry(),dp=new Float32Array(dustN*3);for(let i=0;i<dustN;i++){dp[i*3]=(Math.random()-.5)*26;dp[i*3+1]=Math.random()*9-2;dp[i*3+2]=(Math.random()-.5)*26}dg.setAttribute('position',new T.BufferAttribute(dp,3));
 const spot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 halo.push({c:'#ffd76a',s:1.9,p:[0,1.42,0],w:.24},{c:'#54c8ff',s:9,p:[0,-3.3,0],w:.3});
 {const n=halo.length,a=new Float32Array(n*3),c=new Float32Array(n*3),z=new Float32Array(n);halo.forEach((h,i)=>{a.set(h.p,i*3);const q=new T.Color(h.c).multiplyScalar(h.w);c.set([q.r,q.g,q.b],i*3);z[i]=h.s;h.i=i});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('z',new T.BufferAttribute(z,1));halo.g=g;halo.m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:{value:spot},hs:{value:600}},vertexShader:'attribute float z;attribute vec3 color;uniform float hs;varying vec3 c;void main(){c=color;vec4 w=modelViewMatrix*vec4(position,1.);w.z+=.25;gl_Position=projectionMatrix*w;gl_PointSize=min(z*hs/-w.z,420.);}',fragmentShader:'uniform sampler2D map;varying vec3 c;void main(){float a=1.-min(1.,length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(c*a*a*a,1.);\n#include <colorspace_fragment>\n}'}));halo.m.frustumCulled=false;halo.m.renderOrder=4;s.add(halo.m)}
 const dust=new T.Points(dg,new T.PointsMaterial({map:spot,size:.09,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#bfe9ff'}));s.add(dust);
 const beam=new T.Mesh(new T.CylinderGeometry(.34,.5,7,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},p:{value:.6}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-w.xyz);gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float t,p;void main(){float a=pow(1.-u.y,1.6)*(.3+.12*sin(u.y*36.-t*5.))*p*pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(.45,.85,1.,a);}'}));beam.position.y=5.9;s.add(beam);
 const trail=new T.Mesh(new T.PlaneGeometry(7,.09),new T.MeshBasicMaterial({map:spot,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:'#dff6ff'}));trail.visible=false;s.add(trail);let trailT=4;

 /* tiles: the name plate always turns to the camera side and the building steps behind it */
 const pos=i=>{const k=i%6,e=3.85,v=2.4-1.2*(k-1);return k===0?[[e,e],[-e,e],[-e,-e],[e,-e]][i/6]:[[v,e],[-e,v],[-v,-e],[e,-v]][i/6|0]};
 const side=i=>[0,-PI/2,PI,PI/2][i/6|0]; // outward turn of each street
 const FONT='Mitr,"Noto Sans Thai",sans-serif';
 try{await Promise.race([document.fonts.load('600 40px Mitr','กA'),wait(2500)])}catch(e){}
 const plate=(i,n)=>{const c=document.createElement('canvas'),co=i%6===0;const F=1.35;c.width=(co?512:448)*F|0;c.height=(co?512:304)*F|0;const x=c.getContext('2d'),w=co?512:448,h=co?512:304;x.scale(F,F);
  if(co){x.translate(w/2,h/2);x.fillStyle='#2a2f6b';x.beginPath();x.arc(0,0,214,0,7);x.fill();x.lineWidth=12;x.strokeStyle='#7fe9ff';x.stroke();x.fillStyle='#ffc64d';x.strokeStyle='#ffc64d';x.lineJoin=x.lineCap='round';x.lineWidth=20;const k=TILES[i][0];x.save();x.translate(0,-46);x.beginPath();
   if(k==='go'){x.moveTo(-12,-88);x.quadraticCurveTo(56,-40,44,42);x.lineTo(-44,42);x.quadraticCurveTo(-56,-40,12,-88);x.fill();x.beginPath();x.moveTo(-26,60);x.lineTo(0,96);x.lineTo(26,60);x.fillStyle='#ff7fa8';x.fill();x.fillStyle='#2a2f6b';x.beginPath();x.arc(0,-16,18,0,7);x.fill()}
   if(k==='charge'){[[18,-96],[-58,12],[-6,12],[-24,92],[58,-20],[6,-20]].forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill()}
   if(k==='quiz'){x.font=`600 190px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('?',0,6)}
   if(k==='warp'){for(const q of[84,52,20]){x.beginPath();x.ellipse(0,0,q,q*.62,0,0,7);x.lineWidth=14;x.stroke()}}
   x.restore();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let p=62;for(;p>28;p-=2){x.font=`600 ${p}px ${FONT}`;if(x.measureText(TILES[i][1]).width<330)break}x.fillText(TILES[i][1],0,96)}
  else{const z=ZONES[TILES[i][0]];x.fillStyle='#fff';x.beginPath();x.roundRect(6,6,w-12,h-12,46);x.fill();x.fillStyle=z.c;x.beginPath();x.roundRect(6,h-70,w-12,64,[0,0,46,46]);x.fill();
   x.fillStyle='#2a1f66';x.textAlign='center';x.textBaseline='middle';const t=TILES[i][1];let L=[t],p=84;x.font=`600 72px ${FONT}`;if(x.measureText(t).width>w-50){const B=[...t.matchAll(/\s/g)].map(q=>q.index),seg=B.length?null:typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('th',{granularity:'word'}).segment(t)].map(q=>q.index).slice(1):[],P=B.length?B:seg;if(P.length){const m=P.reduce((a,b)=>Math.abs(b-t.length/2)<Math.abs(a-t.length/2)?b:a);L=[t.slice(0,m).trim(),t.slice(m).trim()]}}for(;p>30;p-=2){x.font=`600 ${p}px ${FONT}`;if(L.every(q=>x.measureText(q).width<w-48)&&L.length*p*1.16<h-92)break}
   L.forEach((q,j)=>x.fillText(q,w/2,(h-72)/2+4+(j-(L.length-1)/2)*p*1.14));x.fillStyle='#fff';x.font=`500 40px ${FONT}`;x.fillText(n?`${n} เรื่อง`:'รอเรื่องแรก',w/2,h-37)}
  const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=r.capabilities.getMaxAnisotropy();return q};
 const lots={},lotTex=z=>lots[z]??=(()=>{const c=document.createElement('canvas');c.width=344;c.height=264;const x=c.getContext('2d');x.strokeStyle=x.fillStyle=ZONES[z].c;x.globalAlpha=.8;x.lineWidth=9;x.setLineDash([26,18]);x.beginPath();x.roundRect(12,12,320,240,40);x.stroke();x.setLineDash([]);x.lineCap='round';x.lineWidth=17;x.beginPath();x.moveTo(172,92);x.lineTo(172,172);x.moveTo(132,132);x.lineTo(212,132);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 const tiles=TILES.map((t,i)=>{const[x,z]=pos(i),g=new T.Group(),co=i%6===0;g.position.set(x,.152,z);const m=new T.Mesh(new T.PlaneGeometry(co?1.42:1.0,co?1.42:.68),new T.MeshBasicMaterial({map:plate(i,0),transparent:true,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-PI/2;m.position.y=.006;const lab=new T.Group();lab.add(m);g.add(lab);
  const slot=new T.Group();g.add(slot);const hit=new T.Mesh(new T.BoxGeometry(co?1.64:1.13,.3,co?1.64:1.64),new T.MeshBasicMaterial({visible:false}));if(!co&&(i/6|0)%2)hit.rotation.y=PI/2;hit.userData.i=i;g.add(hit);
  const lot=co?null:new T.Mesh(new T.PlaneGeometry(.86,.66),new T.MeshBasicMaterial({map:lotTex(TILES[i][0]),transparent:true,depthWrite:false,toneMapped:false}));if(lot){lot.rotation.x=-PI/2;lot.position.y=.012;slot.add(lot)}s.add(g);return{g,lot,lab,m,slot,hit,co,out:side(i),dir:1,k:1,cnt:0,tier:0,b:null,puls:0,turn:PI/4}});
 function setTile(i,cnt,pts,pop){const t=tiles[i],v=tier(pts);if(cnt!==t.cnt){t.cnt=cnt;const o=t.m.material.map;t.m.material.map=plate(i,cnt);o.dispose()}
  if(v!==t.tier){t.tier=v;if(t.b)t.slot.remove(t.b);t.b=null;if(t.lot)t.lot.visible=!v;if(v){t.b=piece(`b${TILES[i][0]}_${v}`);t.slot.add(t.b);if(pop&&!calm){const b=t.b;tween(900,k=>{const q=back(Math.min(1,k*1.15)),w=Math.sin(k*PI*3)*(1-k)*.18;b.scale.set(Math.max(.01,q)*(1-w),Math.max(.01,q)*(1+w),Math.max(.01,q)*(1-w))});const p=worldSpot(i);burst(p.x,.6,p.z,46);ring(p.x,p.z)}}}
  else if(pop){const p=worldSpot(i);burst(p.x,1,p.z,26);ring(p.x,p.z);if(t.b&&!calm){const b=t.b;tween(600,k=>{const w=Math.sin(k*PI*3)*(1-k)*.2;b.scale.set(1-w,1+w,1-w)})}}}
 const relabel=()=>tiles.forEach((t,i)=>{const o=t.m.material.map;t.m.material.map=plate(i,t.cnt);o.dispose()});
 const worldSpot=i=>{const t=tiles[i],v=new V3();(t.b?t.slot:t.g).getWorldPosition(v);return v};

 /* helpers for motion */
 const T_=new Set();const tween=(ms,f)=>new Promise(ok=>{if(calm){f(1);return ok()}const w={t:0,ms,f,ok};T_.add(w);setTimeout(()=>{if(T_.delete(w)){w.f(1);ok()}},ms*2+2500)}); // the timer finishes the move even when the window is covered and drawing pauses
 const pn=260,pm=new T.InstancedMesh(new T.PlaneGeometry(.085,.13),new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),pn),P=[];pm.frustumCulled=false;const PC=['#ffc64d','#ff7fa8','#6fe6ff','#a78bff','#ffffff','#7df0b0'];for(let i=0;i<pn;i++){pm.setColorAt(i,new T.Color(PC[i%6]).multiplyScalar(lite?1:1.2));P.push({a:9})}s.add(pm);let pi=0;const O3=new T.Object3D();
 function burst(x,y,z,n=40){if(calm)return;for(let i=0;i<n;i++){const p=P[pi++%pn],a=Math.random()*7,v=.6+Math.random()*2;Object.assign(p,{x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:2.4+Math.random()*3.4,r:Math.random()*7,a:0})}}
 const rings=[];function ring(x,z,c='#7fe9ff'){if(calm||rings.length>9)return;const m=new T.Mesh(new T.RingGeometry(.86,1,56),new T.MeshBasicMaterial({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.rotation.x=-PI/2;m.position.set(x,.2,z);s.add(m);rings.push({m,t:0})}

 /* robots */
 const PART=['body','head','armL','armR','legL','legR','rotor'],MAXR=lite?12:150;
 const HEAD='attribute float part;attribute vec4 iA,iB;uniform vec3 piv[7];mat3 RX(float a){float s=sin(a),c=cos(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 RY(float a){float s=sin(a),c=cos(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 RZ(float a){float s=sin(a),c=cos(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}';
 // iA: lift, squash, lean, arms up. iB: swing, arm sway, rotor, face
 const MOVE='int k=int(part+.5);mat3 L=mat3(1.);if(k==2)L=RX(iB.x*.9)*RZ(-.32-iA.w*2.25+iB.y);else if(k==3)L=RX(-iB.x*.9)*RZ(.32+iA.w*2.25-iB.y);else if(k==4)L=RX(-iB.x*.8);else if(k==5)L=RX(iB.x*.8);else if(k==6)L=RY(iB.z);p=L*p+piv[k];q=L*q;p=RZ(iA.z)*(p*vec3(1./iA.y,iA.y,1./iA.y));q=RZ(iA.z)*q;p.y+=iA.x;';
 const uniG=fs=>`varying vec3 c;varying vec2 u;varying float f;${HEAD}`;
 const MS=[0,1,2,3,4],MOOD={open:0,blink:1,happy:2,wow:3,love:4},troop={};
 function type(b){return troop[b]??=(()=>{const n=BOTS[b][0],piv=PART.map(p=>byName[n+'_'+p]?byName[n+'_'+p].position.clone():new V3()),bake=[],glow=[],glass=[];PART.forEach((p,i)=>{for(const[q,L,w]of[['',bake,[['position',3],['normal',3],['uv',2]]],['_glow',glow,[['position',3],['normal',3],['color',4]]],['_glass',glass,[['position',3],['normal',3],['color',4]]]]){const o=byName[n+'_'+p+q];if(o)L.push(plain(o.geometry,w,[['part',1,[i]]]))}});
  const iA=new T.InstancedBufferAttribute(new Float32Array(MAXR*4),4),iB=new T.InstancedBufferAttribute(new Float32Array(MAXR*4),4);iA.setUsage(T.DynamicDrawUsage);iB.setUsage(T.DynamicDrawUsage);let mat;const out={ms:[],iA,iB,n:0};
  const add=(g,m,ro)=>{g.setAttribute('iA',iA);g.setAttribute('iB',iB);const x=new T.InstancedMesh(g,m,MAXR);x.frustumCulled=false;x.renderOrder=ro;x.count=0;if(mat)x.instanceMatrix=mat;else{mat=x.instanceMatrix;mat.setUsage(T.DynamicDrawUsage)}s.add(x);out.ms.push(x)},U={piv:{value:piv}};
  add(T.mergeGeometries(bake),shade(A['bots.webp'],{ra:.28,sp:.3,rim:'#d5c8ff',head:HEAD,move:MOVE,uni:U}),0);
  if(glow.length)add(T.mergeGeometries(glow),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 c;attribute vec4 color;${HEAD}void main(){vec3 p=position,q=normal;c=color.rgb;\n${INS}${MOVE}gl_Position=projectionMatrix*viewMatrix*M*vec4(p,1.);}`,fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c*1.12,1.);\n#include <colorspace_fragment>\n}'}),0);
  const fo=byName[n+'_face'];add(plain(fo.geometry,[['position',3],['normal',3],['uv',2]],[['part',1,[1]]]),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{...U,map:{value:A['faces.webp']}},vertexShader:`varying vec2 u;${HEAD}void main(){vec3 p=position,q=normal;float m=floor(iB.w+.5);u=vec2((uv.x+mod(m,3.))/3.,(uv.y+floor(m/3.))/2.);\n${INS}${MOVE}gl_Position=projectionMatrix*viewMatrix*M*vec4(p,1.);}`,fragmentShader:'uniform sampler2D map;varying vec2 u;void main(){vec4 c=texture2D(map,u);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb,c.a);\n#include <colorspace_fragment>\n}'}),1);
  if(glass.length)add(T.mergeGeometries(glass),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`varying vec3 n,v,c;${HEAD}void main(){vec3 p=position,q=normal;c=vec3(.75,.95,1.);\n${INS}${MOVE}vec4 w=M*vec4(p,1.);n=normalize(mat3(M)*q);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:glassM.fragmentShader}),3);
  out.mat=mat;return out})()}
 const shM=new T.InstancedMesh(new T.PlaneGeometry(.95,.95).rotateX(-PI/2),new T.MeshBasicMaterial({map:spot,transparent:true,depthWrite:false,color:'#1a1250',opacity:.5}),MAXR);shM.frustumCulled=false;shM.count=0;s.add(shM);
 const all=new Set();function robot(b,size=.8){const R={b,size,pos:new V3(),rot:0,by:0,q:1,lean:0,up:0,sw:0,idle:0,spin:0,face:0,ph:Math.random()*6,mood:'open',until:0,cheer:0,walk:0,vis:true};type(b);all.add(R);return R}
 const mood=(R,m,ms=1500)=>{R.mood=m;R.until=now+ms};
 function pose(R,dt){const t=now/1000+R.ph;R.face=MOOD[now<R.until?R.mood:(t%3.7)<.13?'blink':'open'];
  R.cheer=Math.max(0,R.cheer-dt);const up=R.cheer>0?1:0,w=R.walk;R.up+=(up-R.up)*Math.min(1,dt*10);R.sw=Math.sin(t*13)*w;R.idle=Math.sin(t*2.2)*.05;R.spin=t*(9+w*20)%6.28318;
  if(!R.hop){R.by=Math.abs(Math.sin(t*(w?13:2.3)))*(w?.05:.022)+up*Math.abs(Math.sin(t*9))*.22;R.q=1+Math.sin(t*4.6)*.012}R.lean=w?Math.sin(t*13)*.07:0}
 function drawRobots(){for(const b in troop)troop[b].n=0;let m=0;for(const R of all){if(!R.vis)continue;const t=troop[R.b],i=t.n++;XE.set(0,R.rot,0);X4.compose(R.pos,XQ.setFromEuler(XE),XS.setScalar(R.size));X4.toArray(t.mat.array,i*16);t.iA.array.set([R.by,R.q,R.lean,R.up],i*4);t.iB.array.set([R.sw,R.idle,R.spin,R.face],i*4);X4.compose(XP.set(R.pos.x,R.pos.y+.012,R.pos.z),XQ.identity(),XS.setScalar(R.size*(1-Math.min(.45,R.by*.5))));shM.setMatrixAt(m++,X4)}
  for(const b in troop){const t=troop[b];if(t.n||t.was){t.mat.needsUpdate=t.iA.needsUpdate=t.iB.needsUpdate=true;t.ms.forEach(x=>x.count=t.n);t.was=t.n}}shM.count=m;shM.instanceMatrix.needsUpdate=true}
 const yaw=(R,a,dt)=>{let d=a-R.rot;d=Math.atan2(Math.sin(d),Math.cos(d));R.rot+=d*Math.min(1,dt*9)};
 const camYaw=()=>Math.atan2(cam.position.x-oc.target.x,cam.position.z-oc.target.z);
 function hop(R,h=.55,ms=520){if(R.hop)return;R.hop=1;tween(ms,k=>{R.by=Math.sin(k*PI)*h;R.q=k<.12?1-.16*Math.sin(k/.12*PI):k>.88?1-.16*Math.sin((k-.88)/.12*PI):1+.08*Math.sin(k*PI);if(k===1)R.hop=0})}

 /* team tokens on the board */
 let tok=[],moving=false,at=[];
 const seat=(i,k,n)=>{const t=tiles[i],[x,z]=pos(i),a=t.co?camYaw():t.out+(t.dir<0?PI:0),fx=Math.sin(a),fz=Math.cos(a),j=k-(n-1)/2;if(n<=3||!t.co&&n<=3){const w=Math.min(.36,.9/n);return[x+fx*(t.co?.15:.42)+fz*j*w,z+fz*(t.co?.15:.42)-fx*j*w]}const row=k%2,m=Math.ceil(n/2),jj=(k>>1)-(m-1)/2,w=t.co?.36:.27;return[x+fx*(t.co?(row?.38:-.14):(row?.62:.26))+fz*jj*w,z+fz*(t.co?(row?.38:-.14):(row?.62:.26))-fx*jj*w]};
 const seats=p=>p.map((i,t)=>{const m=p.map((q,u)=>q===i?u:-1).filter(u=>u>=0);return seat(i,m.indexOf(t),m.length)});
 function setTeams(list,p){if(tok.length!==list.length||tok.some((R,i)=>R.b!==list[i])){tok.forEach(R=>all.delete(R));tok=list.map(b=>robot(b,.66))}at=[...p]}
 async function moveTeams(from,rolls){moving=true;at=[...from];let p=[...from];const n=rolls.map(v=>v[0]+v[1]),max=Math.max(...n);
  for(let k=0;k<max;k++){const a=seats(p),go=n.map(l=>l>k);p=p.map((i,t)=>go[t]?(i+1)%24:i);const b=seats(p);tok.forEach((R,t)=>{if(go[t]){R.ty=Math.atan2(b[t][0]-a[t][0],b[t][1]-a[t][1]);R.hop=1}});snd('hop',k);
   await tween(270,q=>tok.forEach((R,t)=>{const e=go[t]?Math.sin(q*PI)*.62:0;R.pos.set(a[t][0]+(b[t][0]-a[t][0])*ease(q),.158,a[t][1]+(b[t][1]-a[t][1])*ease(q));if(go[t]){R.by=e;R.q=q>.86?.86:1+e*.13}}));
   tok.forEach((R,t)=>{R.hop=0;if(go[t]){tiles[p[t]].puls=1;if(n[t]===k+1){R.ty=null;R.cheer=1.2;mood(R,'happy',1600);burst(R.pos.x,.9,R.pos.z,22);ring(R.pos.x,R.pos.z,BOTS[R.b][2]);snd('land')}}})}
  at=p;moving=false}

 /* dice: each team gets a tray in its colour */
 const dl=new T.Group();s.add(dl);const env=new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(),.04).texture;
 const pip=n=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#eceaf8';x.fillRect(0,0,256,256);x.fillStyle=n===1?'#ff5f92':'#33307a';({1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]})[n].forEach(p=>{x.beginPath();x.arc(64+p%3*64,64+(p/3|0)*64,n===1?44:27,0,7);x.fill()});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,roughness:.28,envMap:env,envMapIntensity:.72})};
 const dm=[3,4,1,6,2,5].map(pip),dg2=new T.RoundedBoxGeometry(1,1,1,5,.19),NV={3:[1,0,0],4:[-1,0,0],1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1]};
 async function throwDice(list,rolls){const dir=cam.position.clone().sub(oc.target).normalize(),rt=new V3().crossVectors(new V3(0,1,0),dir).normalize(),up=new V3().crossVectors(dir,rt),N=rolls.length,cols=innerWidth<innerHeight?2:Math.min(4,N),rows=Math.ceil(N/cols),D=cam.position.distanceTo(oc.target)*.42,hh=D*Math.tan(cam.fov*PI/360)*2,u=Math.min(hh/(rows*1.75+3.2),hh*cam.aspect/(cols*2.4+.7)),b0=cam.position.clone().addScaledVector(dir,-D),E=new T.Euler(),set=[];
  rolls.forEach((v,t)=>{const inRow=(t/cols|0)===rows-1&&N%cols?(cols-N%cols)*1.2:0,cx=((t%cols-(cols-1)/2)*2.4+inRow)*u,cy=((rows-1)/2-(t/cols|0))*1.72*u;const tr=new T.Mesh(new T.RoundedBoxGeometry(2.15*u,1.34*u,.16*u,4,.075*u),new T.MeshStandardMaterial({color:BOTS[list[t]][2],roughness:.4,envMap:env,envMapIntensity:.75}));tr.position.copy(b0).addScaledVector(rt,cx).addScaledVector(up,cy).addScaledVector(dir,-.62*u);tr.lookAt(cam.position);dl.add(tr);
   const ds=v.map((q,i)=>{const d=new T.Mesh(dg2,dm);d.scale.setScalar(.74*u);dl.add(d);const lk=dir.clone().addScaledVector(rt,i?.22:-.22).addScaledVector(up,.32).normalize();return{d,q:new T.Quaternion().setFromUnitVectors(new V3(...NV[q]),lk),x:cx+(i?.48:-.48)*u,y:cy}});set.push({tr,ds})});snd('roll');
  await tween(1700,k=>set.forEach((o,t)=>{const e=(1-Math.min(1,k*1.12))**2;o.tr.scale.setScalar(back(Math.min(1,k*4)));o.ds.forEach(({d,q,x,y},i)=>{d.position.copy(b0).addScaledVector(rt,x).addScaledVector(up,y+(Math.abs(Math.sin(k*9+i+t))*e*1.7+e*2.2)*u);d.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(E.set(e*(17+i*3+t),e*12,e*(9-i*4))))})}));snd('ding');
  await wait(1500);await tween(260,k=>set.forEach(o=>{o.tr.scale.setScalar(Math.max(.001,1-k));o.ds.forEach(x=>x.d.scale.setScalar(Math.max(.001,.74*u*(1-k))))}));set.forEach(o=>{o.tr.geometry.dispose();o.tr.material.dispose()});dl.clear()}

 {const d=new T.Mesh(dg2,dm),t=new T.Mesh(new T.RoundedBoxGeometry(1,1,1,2,.1),new T.MeshStandardMaterial({roughness:.4,envMap:env,envMapIntensity:.75}));d.position.y=t.position.y=-60;d.frustumCulled=t.frustumCulled=false;dl.add(d,t);setTimeout(()=>dl.remove(d,t),4000)}
 /* everyone in the plaza */
 const crowd=new Map();function setCrowd(list){const keep=new Set(list.map(x=>x.id));for(const[k,c]of crowd)if(!keep.has(k)){all.delete(c.R);c.tag.remove();crowd.delete(k)}
  tags.classList.toggle('many',list.length>22);list.forEach((x,i)=>{let c=crowd.get(x.id);if(c&&c.b!==x.bot){all.delete(c.R);c.R=robot(x.bot,.44);c.R.pos.set(c.x,.075,c.z);c.b=x.bot}if(!c){const a=i*2.399,q=1.3+.95*Math.sqrt(((i*.618)%1));c={b:x.bot,R:robot(x.bot,.44),x:Math.cos(a)*q,z:Math.sin(a)*q,vx:0,vz:0,tag:document.createElement('div')};c.tag.className='tag';c.tag.append(document.createElement('b'));tags.append(c.tag);crowd.set(x.id,c);c.R.pos.set(c.x,2.6,c.z);mood(c.R,'happy',1800);c.fall=1;tween(700,k=>{c.R.pos.y=.075+(1-k)*(1-k)*2.6;if(k===1){c.fall=0;hop(c.R,.25,380);ring(c.x,c.z,BOTS[c.b][2]);snd('join')}})}c.tag.firstChild.textContent=x.name;c.tag.style.setProperty('--t',x.col||BOTS[x.bot][2])})}
 const tags=document.createElement('div');tags.className='tags';canvas.after(tags);
 const drive=(id,v)=>{const c=crowd.get(id);if(c){c.dx=v?.[0]||0;c.dz=v?.[1]||0;c.dt=now}},poke=(id,e)=>{const c=crowd.get(id);if(c){hop(c.R,.5);c.R.cheer=.7;mood(c.R,e==='love'?'love':e==='wow'?'wow':'happy',1500);return project(c.R.pos,.62)}},
  pokeTeam=(t,e)=>{const R=tok[t];if(R){hop(R,.4);mood(R,e==='love'?'love':e==='wow'?'wow':'happy',1200);return project(R.pos,.8)}};
 const pv=new V3(),project=(p,h=0)=>{pv.copy(p);pv.y+=h;pv.project(cam);const b=canvas.getBoundingClientRect();return[b.left+(pv.x*.5+.5)*b.width,b.top+(-pv.y*.5+.5)*b.height,pv.z]};

 /* camera */
 let D0=20,free=0,mode='idle',fly=null;const home=new V3(0,lite?-.35:-1.0,0);
 function goTo(tg,dist,az,pol,ms=1400){const a=new T.Spherical().setFromVector3(cam.position.clone().sub(oc.target)),t0=oc.target.clone();let da=(az??a.theta)-a.theta;da=Math.atan2(Math.sin(da),Math.cos(da));const p1=pol??a.phi,d1=dist;fly={};const me=fly;oc.enabled=false;return tween(ms,k=>{if(fly!==me)return;const e=ease(k),q=new T.Spherical(a.radius+(d1-a.radius)*e,a.phi+(p1-a.phi)*e,a.theta+da*e);oc.target.lerpVectors(t0,tg,e);cam.position.setFromSpherical(q).add(oc.target);if(k===1){fly=null;oc.enabled=true}})}
 const overview=(ms)=>{mode='idle';return goTo(home,D0,PI/4,.93,ms)},plaza=ms=>{mode='plaza';return goTo(new V3(0,.1,0),D0*.47,PI/4,1.08,ms)},focus=(i,ms)=>{mode='focus';const t=tiles[i],[x,z]=pos(i),a=t.co?Math.atan2(x,z):t.out;return goTo(new V3(x*.98,-.62,z*.98),D0*.31,a+.38,1.16,ms)};
 oc.addEventListener('start',()=>{free=now+9000});
 let Q=quality,drop=1;const ratio=(w,h)=>{const d=devicePixelRatio||1,px=w*h;if(Q==='smooth')return Math.min(d,1);const cap=lite?1.7e6:Q==='sharp'?9e6:4.2e6;return Math.max(Math.min(1,d),Math.min(d,2,Math.sqrt(cap/px))*(Q==='auto'?drop:1))};
 let cw=0,ch=0,cr0=0;function size(force){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const q=ratio(w,h);if(force!==true&&w===cw&&h===ch&&Math.abs(q-cr0)<.01)return;cw=w;ch=h;cr0=q;r.setPixelRatio(q);r.setSize(w,h,false);stars.material.uniforms.pr.value=q;cam.aspect=w/h;const t=Math.tan(cam.fov*PI/360);halo.m.material.uniforms.hs.value=h*q/(2*t);const d=Math.max((lite?13.2:14.6)/(2*t*cam.aspect),9.9/(2*t)),f=d/D0;D0=d;oc.minDistance=d*.2;oc.maxDistance=d*1.5;if(!fly)cam.position.sub(oc.target).multiplyScalar(f).add(oc.target);cam.updateProjectionMatrix();if(started)r.render(s,cam)} // draw at once, so a resize never shows an empty frame
 let started=false;
 cam.position.setFromSpherical(new T.Spherical(20,.93,PI/4)).add(home);oc.target.copy(home);
 new ResizeObserver(()=>size()).observe(canvas);size();
 const ray=new T.Raycaster();let dn=null;canvas.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];free=now+9000});canvas.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>7)return;const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(tiles.flatMap(t=>[t.hit,t.slot]),true)[0];if(!h)return;let o=h.object,i=o.userData.i;while(i==null&&o){i=tiles.findIndex(t=>t.slot===o);if(i<0)i=null;o=o.parent}if(i!=null)onTile(i)});

 let now=performance.now(),last=now,run=true,snd=()=>{},spin=lite;
 function frame(){if(!run||!canvas.isConnected){if(!canvas.isConnected)r.setAnimationLoop(null);return}now=performance.now();const real=Math.min(260,now-last),dt=Math.min(.05,(now-last)/1000);last=now;const t=calm?1:now/1000;
  for(const w of[...T_]){w.t+=real;const k=Math.min(1,w.t/w.ms);w.f(k);if(k>=1){T_.delete(w);w.ok()}}
  if(!fly){if(spin&&mode==='idle'&&now>free&&!calm&&!moving){const q=new T.Spherical().setFromVector3(cam.position.clone().sub(oc.target)),aim=PI/4+Math.sin(t*.09)*.5;let d=aim-q.theta;d=Math.atan2(Math.sin(d),Math.cos(d));q.theta+=d*dt*.25;cam.position.setFromSpherical(q).add(oc.target)}oc.update()}else cam.lookAt(oc.target);
  const cy=camYaw(),cx=Math.sin(cy),cz=Math.cos(cy);
  tiles.forEach((o,i)=>{const nx=Math.sin(o.out),nz=Math.cos(o.out);if(o.co){let a=Math.round(cy/(PI/4))*(PI/4),d=a-o.turn;d=Math.atan2(Math.sin(d),Math.cos(d));o.turn+=d*Math.min(1,dt*7);o.lab.rotation.y=o.turn}else{const c=nx*cx+nz*cz;if(o.dir>0?c<-.09:c>.09){o.want=-o.dir}if(o.want&&o.want!==o.dir){o.k-=dt*5;if(o.k<=0){o.k=0;o.dir=o.want;o.want=0}}else o.k=Math.min(1,o.k+dt*4);
    const e=back(Math.max(.001,o.k)),a=o.out+(o.dir<0?PI:0);o.lab.position.set(nx*.42*o.dir,0,nz*.42*o.dir);o.lab.rotation.y=a;o.lab.scale.setScalar(Math.max(.001,e));o.slot.position.set(-nx*.41*o.dir,0,-nz*.41*o.dir);o.slot.rotation.y=a;o.slot.scale.setScalar(Math.max(.001,e))}
   if(o.puls>0){o.puls=Math.max(0,o.puls-dt*3);o.m.position.y=.006+Math.sin(o.puls*PI)*.05}});
  deco.forEach(o=>{if(o.tall){const q=(o.x*cx+o.z*cz)/Math.hypot(o.x,o.z),w=q>.35&&mode!=='plaza'?.32:1;if(Math.abs(w-o.now)>.004){o.now+=(w-o.now)*Math.min(1,dt*5);place(o,o.now)}}});
  bolt.rotation.y=t*1.1;bolt.position.y=1.42+Math.sin(t*2)*.05;rA.rotation.set(t*.9,t*.5,.4);rB.rotation.set(.9+t*.4,-t*.8,t*.3);beam.material.uniforms.t.value=t;
  planet.rotation.y=.4+t*.02;rocks.forEach((o,i)=>{o.position.y=o.userData.y+Math.sin(t*.4+i)*.25;o.rotation.y+=dt*o.userData.v;o.rotation.x+=dt*o.userData.v*.6;o.updateMatrix();RF[i%2].set(i>>1,o.matrix)});ufo.position.set(Math.cos(t*.16)*8.6,2.5+Math.sin(t*.9)*.3,Math.sin(t*.16)*8.6);ufo.rotation.set(Math.sin(t*1.3)*.12,t*.8,Math.cos(t*1.1)*.12);dust.rotation.y=t*.012;dust.position.y=Math.sin(t*.3)*.3;
  trailT-=dt;if(trailT<0&&!calm){trailT=5+Math.random()*7;const a=cy+PI+(Math.random()-.5)*1.1,p=new V3(Math.sin(a)*40,14+Math.random()*9,Math.cos(a)*40);trail.visible=true;trail.position.copy(p);trail.lookAt(cam.position);trail.rotateZ(-.5);tween(850,k=>{trail.position.copy(p).add(new V3(Math.cos(a),0,-Math.sin(a)).multiplyScalar((k-.5)*26)).add(new V3(0,-(k-.5)*13,0));trail.material.opacity=Math.sin(k*PI);if(k===1)trail.visible=false})}
  if(!moving&&tok.length){const q=seats(at);tok.forEach((R,t)=>{const p=R.pos;if(!R.set){p.set(q[t][0],.158,q[t][1]);R.set=1}p.x+=(q[t][0]-p.x)*Math.min(1,dt*7);p.z+=(q[t][1]-p.z)*Math.min(1,dt*7);p.y=.158})}
  tok.forEach(R=>{yaw(R,moving&&R.ty!=null?R.ty:cy,dt);pose(R,dt)});
  if(crowd.size){const L=[...crowd.values()];for(const c of L){const on=(c.dx||c.dz)&&now-(c.dt||0)<4000;if(on){const a=cy,mx=c.dx*Math.cos(a)+c.dz*Math.sin(a),mz=-c.dx*Math.sin(a)+c.dz*Math.cos(a);c.vx+=(mx*1.5-c.vx)*dt*8;c.vz+=(mz*1.5-c.vz)*dt*8}else{c.vx*=1-Math.min(1,dt*7);c.vz*=1-Math.min(1,dt*7)}c.x+=c.vx*dt;c.z+=c.vz*dt}
   for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,q=Math.hypot(dx,dz)||.01;if(q<.37){const f=(.37-q)/q*.5*Math.min(1,dt*12);a.x-=dx*f;a.z-=dz*f;b.x+=dx*f;b.z+=dz*f}}
   for(const c of L){const q=Math.hypot(c.x,c.z)||.01,m=Math.min(2.42,Math.max(1.2,q));c.x*=m/q;c.z*=m/q;const v=Math.hypot(c.vx,c.vz);c.R.walk+=((v>.15?1:0)-c.R.walk)*Math.min(1,dt*10);c.R.pos.x=c.x;c.R.pos.z=c.z;if(!c.fall)c.R.pos.y=.075;yaw(c.R,v>.15?Math.atan2(c.vx,c.vz):cy,dt);pose(c.R,dt);const p=project(c.R.pos,c.R.b===0?.66:.58);c.tag.style.transform=`translate(${Math.round(p[0])}px,${Math.round(p[1])}px) translate(-50%,-100%)`}}
  P.forEach((p,i)=>{if(p.a>2.2){O3.scale.setScalar(0)}else{p.a+=dt;p.vy-=6.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;O3.position.set(p.x,p.y,p.z);O3.rotation.set(p.r+p.a*7,p.a*5+i,0);O3.scale.setScalar(Math.min(1,(2.2-p.a)*2))}O3.updateMatrix();pm.setMatrixAt(i,O3.matrix)});pm.instanceMatrix.needsUpdate=true;
  for(let i=rings.length;i--;){const q=rings[i];q.t+=dt*1.5;q.m.scale.setScalar(.3+q.t*1.1);q.m.material.opacity=Math.max(0,1-q.t);if(q.t>=1){s.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();rings.splice(i,1)}}
  drawRobots();r.render(s,cam);started=true;
  // step the sharpness down only when this computer really struggles, at most three times, and never below normal screen sharpness
  if(Q==='auto'&&drop>.62&&document.visibilityState==='visible'){fr.push(real);if(fr.length>=150){const m=[...fr].sort((a,b)=>a-b)[75];fr=[];if(m>24&&m<120){if(++bad>=2){bad=0;drop*=.82;size()}}else bad=0}}}
 let fr=[],bad=0;
 const W={setTile,relabel,setTeams,moveTeams,throwDice,setCrowd,drive,poke,pokeTeam,project,overview,plaza,focus,worldSpot,burst:(i,n)=>{const p=worldSpot(i);burst(p.x,1,p.z,n);ring(p.x,p.z)},party:()=>{for(let i=0;i<6;i++)setTimeout(()=>{const a=Math.random()*7;burst(Math.cos(a)*2.6,1.2,Math.sin(a)*2.6,40)},i*160)},cheer:(t,ms=2000)=>{const R=tok[t];if(R){R.cheer=ms/1000;mood(R,'happy',ms)}},
  showTeams:v=>tok.forEach(R=>R.vis=v),showCrowd:v=>{crowd.forEach(c=>c.R.vis=v);tags.hidden=!v},sound:f=>snd=f,quality:q=>{Q=q;drop=1;size(true)},stats:()=>({calls:r.info.render.calls,tris:r.info.render.triangles,ratio:cr0,w:cw,h:ch}),spin:v=>spin=v,pause:v=>{run=!v;if(run)last=performance.now()},get D0(){return D0},cam,oc,dispose(){run=false;r.setAnimationLoop(null);r.dispose();tags.remove()}};
 r.setAnimationLoop(frame);return W}
export const DECO=/*DECO*/[["alien1",2.5,2.42,0.62,0],["crystal1",2.72,1.35,0.62,0.4],["shroom",1.55,2.74,0.62,0],["alien2",-2.5,-2.42,0.86,0.5],["crystal2",-2.72,-1.3,0.8,0],["lamp",-1.5,-2.75,0.9,0],["alien1",-2.52,2.4,0.78,1],["crystal2",-1.5,2.74,0.62,1],["shroom",-2.75,1.35,0.75,0.5],["alien2",2.52,-2.4,0.8,2],["crystal1",1.45,-2.74,0.74,0.7],["crate",2.75,-1.4,0.9,0.4],["crystal1",5.6,5.55,0.95,0],["shroom",5.0,5.72,0.9,0.4],["lamp",5.7,4.7,0.95,0],["rock",5.75,3.4,1,0],["shroom",5.62,1.0,0.8,1],["crystal2",5.68,-1.1,0.75,0],["rover",5.6,-1.95,1,0.5],["alien1",5.7,-4.4,0.95,0],["crystal1",5.55,-5.5,1.15,1],["lamp",4.6,-5.72,0.95,0],["alien2",2.6,-5.7,1.05,1],["rock",4.4,-5.55,0.9,0.6],["crystal2",0.4,-5.7,1.0,0],["alien1",-0.9,-5.72,1.05,2],["shroom",-3.9,-5.6,1.1,0],["crystal1",-5.55,-5.5,1.25,0.4],["alien2",-5.7,-4.5,1.0,0],["lamp",-5.72,-2.4,0.95,0],["alien1",-5.7,0.2,1.0,1],["crystal2",-5.7,2.05,0.85,1],["rock",-5.65,4.5,1.1,0],["crystal1",-5.55,5.55,1.0,2],["alien2",-4.7,5.72,0.9,0.4],["shroom",-1.8,5.7,0.9,0],["crate",0.9,5.7,1,0.3],["rock",2.0,5.72,0.9,1],["crystal2",4.0,5.72,0.75,0.5],["lamp",-0.4,5.75,0.95,0]]/*END*/;
