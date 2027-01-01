/* sound effects, built on the spot: deep hits, engines, lasers, risers and brass. Nothing is downloaded */
const keep={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let ax,out,rev,nb,on=keep.get('ac-mute')!=='1',last={};
function rig(x){const C=x.createDynamicsCompressor();C.threshold.value=-16;C.knee.value=12;C.ratio.value=5;C.attack.value=.004;C.release.value=.18;const g=x.createGain();g.gain.value=.95;out=x.createGain();out.connect(C);C.connect(g);
 const lim=x.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++){const v=i/511.5-1;c[i]=Math.tanh(v*1.25)/Math.tanh(1.25)*.97}lim.curve=c;g.connect(lim);lim.connect(x.destination);
 const sr=x.sampleRate,L=sr*2.3|0,ir=x.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let p=0;for(let i=0;i<L;i++){const t=i/sr,a=.75*Math.exp(-t*12);p+=(Math.random()*2-1-p)*(.12+a*.8);d[i]=p*Math.exp(-t*2.5)*(t<.012?t/.012:1)}}const cv=x.createConvolver();cv.buffer=ir;rev=x.createGain();rev.gain.value=.8;rev.connect(cv);cv.connect(C);
 nb=x.createBuffer(1,sr*2,sr);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
// x: audio context, t: start. o = tone, n = noise, and the bigger sounds made of both
function kit(x,t){
 const env=(g,at,d,v,a,hold=0)=>{g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(v,t+at+a);if(hold)g.gain.setValueAtTime(v,t+at+a+hold);g.gain.exponentialRampToValueAtTime(.0004,t+at+d)},wire=(a,at,d,r,pan)=>{let e=a;if(pan){const p=x.createStereoPanner();p.pan.value=pan;a.connect(p);e=p}e.connect(out);if(r){const s=x.createGain();s.gain.value=r;e.connect(s);s.connect(rev)}};
 const o=(f,at,d,{to,ty='sine',v=.2,a=.006,r=0,lp,lpTo,q=1,det=0,vib=0,vr=6,pan=0,hold=0,bend=1}={})=>{const n=x.createOscillator(),g=x.createGain();n.type=ty;n.detune.value=det;n.frequency.setValueAtTime(f,t+at);if(to)n.frequency.exponentialRampToValueAtTime(to,t+at+d*bend);if(vib){const l=x.createOscillator(),k=x.createGain();l.frequency.value=vr;k.gain.value=vib;l.connect(k);k.connect(n.detune);l.start(t+at);l.stop(t+at+d+.05)}let e=n;if(lp){const F=x.createBiquadFilter();F.type='lowpass';F.Q.value=q;F.frequency.setValueAtTime(lp,t+at);if(lpTo)F.frequency.exponentialRampToValueAtTime(lpTo,t+at+d*.9);n.connect(F);e=F}e.connect(g);env(g,at,d,v,a,hold);wire(g,at,d,r,pan);n.start(t+at);n.stop(t+at+d+.05)};
 const n=(at,d,{v=.2,ty='bandpass',f=1000,to,q=1,a=.004,r=0,pan=0,hold=0,rate=1}={})=>{const s=x.createBufferSource(),F=x.createBiquadFilter(),g=x.createGain();s.buffer=nb;s.loop=true;s.playbackRate.value=rate;F.type=ty;F.Q.value=q;F.frequency.setValueAtTime(f,t+at);if(to)F.frequency.exponentialRampToValueAtTime(to,t+at+d);s.connect(F);F.connect(g);env(g,at,d,v,a,hold);wire(g,at,d,r,pan);s.start(t+at,Math.random()*1.5);s.stop(t+at+d+.05)};
 const boom=(at,v=1,d=1)=>{o(170,at,.95*d,{to:31,v:.85*v,bend:.5,a:.002,r:.12});o(92,at,.5*d,{to:40,ty:'triangle',v:.35*v,bend:.6,a:.002});n(at,.14,{ty:'lowpass',f:3200,to:300,v:.55*v,a:.001,r:.25});n(at+.01,1.0*d,{ty:'lowpass',f:420,to:60,v:.45*v,r:.3})};
 const clang=(at,v=1,f=420)=>{[1,2.41,3.87,5.33,7.1].forEach((m,i)=>o(f*m,at,.5/(1+i*.45),{v:.075*v/(1+i*.3),a:.001,r:.35}));n(at,.05,{ty:'highpass',f:4200,v:.20*v,a:.001})};
 const brass=(F,at,d,v=1,b=1)=>F.forEach((f,i)=>{for(const k of[-9,7])o(f,at,d,{ty:'sawtooth',v:.085*v,a:.025,lp:420*b,lpTo:undefined,det:k,q:.8,r:.22,hold:d*.45,pan:(i-1)*.22});o(f,at,d,{ty:'sawtooth',v:.10*v,a:.018,lp:3600*b,lpTo:700*b,q:1.2,r:.3,hold:d*.35})});
 const rise=(at,d,v=1,f=90,to=760)=>{for(const k of[-14,0,13])o(f,at,d,{ty:'sawtooth',to,v:.075*v,a:d*.92,lp:260,lpTo:6500,q:5,det:k,r:.25});n(at,d,{f:380,to:7200,q:1.4,v:.30*v,a:d*.94,r:.3})};
 const zap=(at,v=1,f=2600,to=150,d=.2)=>{o(f,at,d,{to,ty:'sawtooth',v:.17*v,lp:7500,lpTo:900,a:.001,r:.3});o(f*.5,at,d,{to:to*.6,ty:'square',v:.07*v,lp:5000,a:.001});n(at,d*.55,{f:5200,to:900,q:.9,v:.22*v,a:.001,r:.25})};
 const shine=(at,v=1,b=1047)=>[1,1.5,2,2.5,3,4].forEach((m,i)=>o(b*m,at+i*.045,.55,{v:.05*v,r:.6,a:.003,pan:(i%2?.4:-.4)}));
 return{o,n,boom,clang,brass,rise,zap,shine}}
const P=[0,3,5,7,10,12,15,17,19,22,24,27],nt=(b,s)=>b*2**(s/12);
export const SOUNDS={
 // a hop: a jet puff and a pluck that climbs
 hop(k,i){k.n(0,.17,{f:500,to:3000,q:.8,v:.50});k.o(nt(220,P[i%12]),0,.20,{ty:'sawtooth',v:.30,lp:3800,lpTo:700,q:4,a:.002,r:.22});k.o(nt(82,P[i%12]),0,.16,{v:.30,to:nt(60,P[i%12]),a:.002})},
 land(k){k.boom(0,.50,.42);k.clang(.005,.9,360+Math.random()*90);k.n(.02,.26,{ty:'highpass',f:2400,to:5200,v:.09})},
 join(k){k.n(0,.34,{f:700,to:6800,q:3,v:.17,a:.16,r:.4});[0,7,12,19].forEach((s,i)=>k.o(nt(440,s),.05+i*.045,.22,{ty:'triangle',v:.16,a:.002,r:.5,pan:i%2?.3:-.3}));k.o(150,.2,.22,{to:70,v:.16})},
 // the dice: an engine winds up, the pulse gets faster, metal rattles
 roll(k){k.rise(0,1.62,1,70,620);let at=0,g=.24;while(at<1.58){k.o(118,at,.13,{to:44,v:.52,a:.002});k.n(at,.045,{ty:'highpass',f:5600,v:.13,a:.001});at+=g;g=Math.max(.062,g*.86)}for(let i=0;i<22;i++){const a=.05+i*.072*(1+Math.random()*.2);k.n(a,.035,{f:1700+Math.random()*2800,q:7,v:.50,a:.001,pan:Math.random()*1.2-.6,r:.1})}},
 // the dice stop: one big hit and an open chord
 ding(k){k.boom(0,1.1,1.1);k.clang(0,1.2,520);k.brass([147,220,294,440],.01,.85,.95,1.25);k.shine(.06,.9,1175);k.n(0,1.1,{ty:'highpass',f:6500,to:2600,v:.15,r:.4})},
 card(k){k.rise(0,.80,.9,140,1100);for(let i=0;i<16;i++)k.n(i*.05,.055,{f:420+i*60,q:.9,v:.35+i*.045,a:.001});k.o(98,0,.82,{ty:'sawtooth',lp:500,lpTo:2400,v:.12,a:.5})},
 good(k){k.boom(0,.8);k.brass([196,247,294],0,.22,1,1.2);k.brass([196,247,294],.18,.18,.9,1.2);k.brass([262,330,392,523],.36,1.05,1.15,1.5);k.shine(.40,1.2,1047);k.boom(.36,.7)},
 no(k){k.boom(0,1,1.2);for(const a of[0,.30,.60]){k.o(466,a,.25,{ty:'sawtooth',v:.13,lp:2100,hold:.14,r:.25});k.o(330,a,.25,{ty:'square',v:.09,lp:1700,hold:.14})}k.o(190,.05,1.3,{to:42,ty:'sawtooth',v:.24,lp:950,lpTo:120,r:.3});k.n(0,1.0,{ty:'lowpass',f:800,to:90,v:.35,r:.3})},
 pop(k,i){const f=nt(740,P[i%8]);k.zap(0,.8,f*2.4,f*.7,.10);k.o(f,.02,.17,{ty:'triangle',v:.26,a:.002,r:.35});k.o(f*1.5,.07,.20,{v:.11,a:.002,r:.4})},
 // a base is taken: three shots, a hit, a short call of brass
 claim(k){k.zap(0,.9,2900,180,.15);k.zap(.11,.9,3200,200,.15);k.zap(.22,1,3600,120,.24);k.boom(.34,1.05);k.clang(.34,1,300);k.brass([147,220,294],.36,.20,1,1.2);k.brass([196,294,392],.56,.20,1,1.3);k.brass([220,330,440,554],.76,1.0,1.15,1.6);k.shine(.80,1,1109);k.boom(.76,.6)},
 // a station grows: motors, bolts, power on
 grow(k){for(const[a,f]of[[0,110],[.26,147],[.52,196]]){k.o(f,a,.25,{to:f*1.9,ty:'sawtooth',v:.17,lp:1500,lpTo:4200,q:6,a:.02,r:.15});k.n(a,.22,{f:900,to:3600,q:4,v:.16,a:.05});k.clang(a+.22,1,300+f);k.o(95,a+.22,.18,{to:45,v:.5,a:.002})}k.boom(.80,1);k.brass([196,294,392,494],.80,1.1,1.1,1.5);k.shine(.84,1.2,988);k.o(49,.8,1.2,{ty:'sawtooth',v:.16,lp:300})},
 win(k){const B=.15;for(const i of[0,1,2,4])k.brass([196,247,294],i*B,.16,1,1.3);k.brass([233,294,349],6*B,.20,1.05,1.4);k.brass([262,330,392],8*B,.22,1.1,1.5);k.brass([294,370,440,587],10*B,1.9,1.3,1.9);for(const i of[0,2,4,6,8,10])k.boom(i*B,i===10?1.15:.55,i===10?1.3:.4);for(let i=0;i<20;i++)k.n(i*B/2,.07,{ty:'highpass',f:7000,v:i%4?.05:.11,a:.001});k.shine(10*B,1.5,1175);k.shine(10*B+.35,1,1480);k.n(10*B,1.6,{ty:'highpass',f:5200,v:.20,r:.5})},
 // pulled into the black hole: everything drops, whirls faster, then a deep hit
 hole(k){k.o(340,0,2.0,{to:24,ty:'sawtooth',v:.26,lp:2600,lpTo:90,q:7,r:.4,vib:120,vr:9});k.o(170,0,2.0,{to:22,v:.55,a:.02});k.n(0,1.95,{f:5200,to:120,q:2.4,v:.50,a:1.1,r:.5});let a=0,g=.22;while(a<1.85){k.n(a,.11,{f:2600-a*1100,q:5,v:.26,a:.03,pan:Math.sin(a*14)*.9});a+=g;g=Math.max(.05,g*.87)}k.boom(2.0,1.3,1.7);k.o(36,2.0,1.6,{v:.5,r:.3})},
 drift(k){for(let i=0;i<7;i++)k.o(880*.84**i,i*.2,.75,{to:880*.84**i*.72,v:.15,a:.03,vib:45,vr:5+i*.6,r:.9,pan:Math.sin(i*1.7)*.8});k.o(140,0,2.1,{to:58,ty:'sawtooth',v:.16,lp:700,lpTo:160,q:5,vib:30,vr:3,r:.5});k.n(0,2.0,{f:1800,to:260,q:3,v:.22,a:.7,r:.7})},
 // the last five seconds: a heart that beats harder
 tick(k,i){const h=i?6-Math.min(5,i):1;k.o(1560+h*90,0,.055,{ty:'square',v:.15+h*.014,lp:6500,a:.001,r:.2});k.n(0,.03,{f:3400,q:2,v:.4,a:.001});k.o(150,0,.15,{to:52,ty:'triangle',v:.34+h*.07,a:.002});k.o(95,.15,.15,{to:40,v:.25+h*.06,a:.002});if(h>4)k.rise(.1,.85,.7,200,900)},
 // next step: engines ignite and the ship leaves
 go(k){k.boom(0,.75,.8);k.n(0,1.0,{f:260,to:4600,q:.8,v:.36,a:.20,r:.35,pan:-.2});k.o(82,0,.85,{to:247,ty:'sawtooth',v:.20,lp:600,lpTo:4200,q:5,a:.05,r:.25});k.brass([147,220,294],.10,.20,.8,1.3);k.brass([220,330,440],.28,.75,.95,1.6)},
};
export const sfx={get on(){return on},toggle(){on=!on;keep.set('ac-mute',on?'0':'1');return on},start(){try{if(!ax){ax=new(self.AudioContext||self.webkitAudioContext)();rig(ax)}ax.resume()}catch(e){}},
 // the same sound many times at once (40 robots landing) plays only a few of them
 play(k,i=0){if(!on||!ax||ax.state!=='running'||!SOUNDS[k])return;const t=ax.currentTime,gap={land:.07,join:.08,pop:.05,hop:.05}[k]||.12;if(t-(last[k]??-9)<gap)return;last[k]=t;try{SOUNDS[k](kit(ax,t+.01),i)}catch(e){}},
 // for the checks: the whole sound as numbers
 async test(k,i=0){const keepOut=[out,rev,nb],x=new OfflineAudioContext(2,48000*4.5,48000);rig(x);SOUNDS[k](kit(x,0),i);const b=await x.startRendering();[out,rev,nb]=keepOut;return b}};
