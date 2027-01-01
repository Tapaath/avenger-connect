/* the sound of a war in space: blasters, cannons, reactors and steel, with a quiet bed of music underneath. All of it is made on the spot, nothing is downloaded */
const keep={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let ax,G={},on=keep.get('ac-mute')!=='1',bedOn=keep.get('ac-bed')!=='0',last={};
const curve=(n,f)=>{const c=new Float32Array(n);for(let i=0;i<n;i++)c[i]=f(i/(n-1)*2-1);return c};
function rig(x){const g={},C=x.createDynamicsCompressor();C.threshold.value=-14;C.knee.value=10;C.ratio.value=4;C.attack.value=.006;C.release.value=.22;const mg=x.createGain();mg.gain.value=.95;g.out=x.createGain();g.out.connect(C);C.connect(mg);const lim=x.createWaveShaper();lim.curve=curve(2048,v=>Math.tanh(v*1.3)/Math.tanh(1.3)*.96);mg.connect(lim);lim.connect(x.destination);
 // a hard, hot path for cannons and engines
 const hp=x.createBiquadFilter();hp.type='highpass';hp.frequency.value=28;const ds=x.createWaveShaper();ds.curve=curve(2048,v=>Math.tanh(v*4.5)*.8);ds.oversample='2x';const tl=x.createBiquadFilter();tl.type='lowpass';tl.frequency.value=6800;g.hot=x.createGain();g.hot.connect(hp);hp.connect(ds);ds.connect(tl);tl.connect(g.out);
 // a huge dark room and an echo
 const sr=x.sampleRate,L=sr*3.4|0,ir=x.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let p=0;for(let i=0;i<L;i++){const t=i/sr;p+=(Math.random()*2-1-p)*(.05+.6*Math.exp(-t*5));d[i]=p*Math.exp(-t*1.75)*Math.min(1,t/.02)*1.5}}const cv=x.createConvolver();cv.buffer=ir;g.rev=x.createGain();g.rev.gain.value=.9;g.rev.connect(cv);cv.connect(C);
 const dl=x.createDelay(1),fb=x.createGain(),dp=x.createBiquadFilter();dl.delayTime.value=.19;fb.gain.value=.42;dp.type='bandpass';dp.frequency.value=1500;dp.Q.value=.5;g.echo=x.createGain();g.echo.connect(dl);dl.connect(dp);dp.connect(fb);fb.connect(dl);dp.connect(g.out);dp.connect(g.rev);
 g.nb=x.createBuffer(1,sr*3,sr);const d=g.nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;g.C=C;return g}
function kit(x,t,G){
 const env=(g,at,d,v,a,hold)=>{const s=t+at;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+a);if(hold)g.gain.setValueAtTime(v,s+a+hold);g.gain.exponentialRampToValueAtTime(.0003,s+Math.max(d,a+hold+.01))},
  wire=(e,{pan=0,r=0,ec=0,hot=0})=>{let n=e;if(pan){const p=x.createStereoPanner();p.pan.value=pan;e.connect(p);n=p}n.connect(hot?G.hot:G.out);for(const[v,to]of[[r,G.rev],[ec,G.echo]])if(v){const s=x.createGain();s.gain.value=v;n.connect(s);s.connect(to)}};
 const filt=(ty,f,to,q,at,d)=>{const F=x.createBiquadFilter();F.type=ty;F.Q.value=q;F.frequency.setValueAtTime(f,t+at);if(to)F.frequency.exponentialRampToValueAtTime(to,t+at+d);return F};
 // tone. fm: [ratio, depth, depth at the end], trem: [speed, speed at the end, depth]
 const o=(f,at,d,p={})=>{const{to,ty='sine',v=.2,a=.004,hold=0,lp,lpTo,q=1,det=0,fm,trem,bend=1}=p,n=x.createOscillator(),g=x.createGain();n.type=ty;n.detune.value=det;n.frequency.setValueAtTime(f,t+at);if(to)n.frequency.exponentialRampToValueAtTime(to,t+at+d*bend);
  if(fm){const m=x.createOscillator(),k=x.createGain();m.frequency.setValueAtTime(f*fm[0],t+at);if(to)m.frequency.exponentialRampToValueAtTime(to*fm[0],t+at+d*bend);k.gain.setValueAtTime(f*fm[1],t+at);k.gain.exponentialRampToValueAtTime(Math.max(.01,f*(fm[2]??.01)),t+at+d);m.connect(k);k.connect(n.frequency);m.start(t+at);m.stop(t+at+d+.05)}
  let e=n;if(lp){const F=filt('lowpass',lp,lpTo,q,at,d);n.connect(F);e=F}e.connect(g);env(g,at,d,v,a,hold);let z=g;if(trem){const l=x.createOscillator(),k=x.createGain(),h=x.createGain();l.type='square';l.frequency.setValueAtTime(trem[0],t+at);l.frequency.exponentialRampToValueAtTime(trem[1],t+at+d);h.gain.value=1-trem[2]/2;k.gain.value=trem[2]/2;const s=filt('lowpass',90,0,.5,at,d);l.connect(s);s.connect(k);k.connect(h.gain);g.connect(h);z=h;l.start(t+at);l.stop(t+at+d+.05)}wire(z,p);n.start(t+at);n.stop(t+at+d+.05)};
 const n=(at,d,p={})=>{const{v=.2,ty='bandpass',f=1000,to,q=1,a=.003,hold=0,rate=1}=p,s=x.createBufferSource(),F=filt(ty,f,to,q,at,d),g=x.createGain();s.buffer=G.nb;s.loop=true;s.playbackRate.value=rate;s.connect(F);F.connect(g);env(g,at,d,v,a,hold);wire(g,p);s.start(t+at,Math.random()*2.5);s.stop(t+at+d+.05)};
 // a shot: a hard snap, a falling beam, an echo off the hulls
 const shot=(at,v=1,f=1900,to=95,d=.19,pan=0)=>{n(at,.022,{ty:'highpass',f:2600,v:.55*v,a:.0006,pan});o(f,at,d,{to,ty:'sawtooth',v:.30*v,a:.0008,lp:8200,lpTo:520,q:5,fm:[.5,1.5,.05],pan,r:.18,ec:.30,bend:.72});o(f*.36,at,d*1.2,{to:to*.5,ty:'square',v:.16*v,a:.001,lp:2600,lpTo:240,pan,hot:1,bend:.6})};
 // an explosion: crack, body, rumble, debris
 const blast=(at,v=1,d=1.3)=>{n(at,.035,{ty:'highpass',f:1500,v:.75*v,a:.0005});o(128,at,.75*d,{to:30,v:.55*v,a:.0015,bend:.45});n(at,.26*d,{ty:'lowpass',f:6800,to:420,v:1.1*v,a:.001,hot:1});n(at+.012,1.25*d,{ty:'lowpass',f:1500,to:90,v:.62*v,a:.01,r:.45,rate:.55});for(let i=0;i<7;i++)n(at+.09+Math.random()*.45*d,.04+Math.random()*.05,{f:1400+Math.random()*3400,q:5,v:.13*v,pan:Math.random()*1.6-.8,r:.3})};
 // steel on steel
 const steel=(at,v=1,f=190)=>{o(f,at,.34,{ty:'sine',fm:[2.76,7,.05],v:.20*v,a:.0008,r:.35,lp:5200,lpTo:900});o(f*1.47,at,.16,{fm:[3.9,5,.1],v:.10*v,a:.0008,r:.25});n(at,.018,{f:3100,q:1.2,v:.45*v,a:.0005})};
 // the low horn of a battleship
 const horn=(f,at,d,v=1,open=1)=>{for(const[k,dt]of[[1,0],[2,-11],[2,9],[4,-6],[4,12],[6,3],[8,-4]])o(f*k,at,d,{ty:'sawtooth',det:dt,v:.17*v/k**.35,a:.035,hold:d*.36,lp:480*open,lpTo:2600*open,q:1.6,hot:1,pan:dt/30});o(f,at,d,{ty:'sine',v:.20*v,a:.02,hold:d*.3});n(at,d*.9,{ty:'bandpass',f:420,to:150,q:.7,v:.13*v,a:.05,r:.6})};
 const whoosh=(at,d,v=1,f=180,to=3600,pan=0)=>{n(at,d,{f,to,q:.9,v:.5*v,a:d*.62,r:.3,pan});n(at,d,{f:f*.5,to:to*.35,q:2.2,v:.35*v,a:d*.7,pan:-pan})};
 const servo=(at,d,f,to,v=1,pan=0)=>{o(f,at,d,{to,ty:'sawtooth',v:.13*v,a:.02,hold:d*.6,lp:1900,q:7,fm:[.25,.8,.8],pan});n(at,d,{f:f*9,to:to*9,q:9,v:.16*v,a:.03,hold:d*.6,pan})};
 const data=(at,d,v=1)=>{for(let i=0;i<d*34;i++)if(Math.random()<.72)o(700*2**(Math.random()*2.3),at+i/34,.022,{ty:'square',v:.055*v,a:.001,lp:5200,pan:Math.random()*1.4-.7,ec:.12})};
 return{o,n,shot,blast,steel,horn,whoosh,servo,data}}
export const SOUNDS={
 // a hop on jets
 hop(k){k.n(0,.15,{ty:'bandpass',f:420,to:2100,q:.8,v:.55,a:.012,hot:1});k.o(96,0,.13,{to:48,v:.34,a:.002})},
 land(k){k.o(120,0,.24,{to:36,v:.62,a:.001});k.n(0,.10,{ty:'lowpass',f:2600,to:200,v:.42,a:.001});k.steel(.004,.9,150+Math.random()*60);k.n(.06,.24,{ty:'highpass',f:3800,to:7200,v:.07,a:.02})},
 // warped in
 join(k){k.n(0,.20,{f:600,to:5200,q:2.4,v:.22,a:.18});k.o(1500,.18,.20,{to:110,ty:'sawtooth',v:.26,lp:5200,lpTo:500,q:4,fm:[.5,1.2,.1],ec:.2,r:.25,bend:.6});k.o(130,.18,.18,{to:50,v:.26,a:.002})},
 // the reactor winds up
 roll(k){for(const d of[-13,0,12])k.o(41,0,1.66,{to:165,ty:'sawtooth',det:d,v:.20,a:.3,hold:1.2,lp:260,lpTo:5200,q:6,trem:[6,34,.85],hot:1,pan:d/22});k.n(0,1.66,{f:240,to:5600,q:1.5,v:.42,a:1.5,r:.25});let a=0,g=.26;while(a<1.56){k.o(150,a,.11,{to:46,v:.42,a:.001});k.n(a,.03,{f:2300,q:3,v:.34,a:.0008,pan:Math.sin(a*9)*.6});a+=g;g=Math.max(.058,g*.84)}},
 // and fires
 ding(k){k.blast(0,1.05,1.3);k.horn(36.7,.02,1.5,1.05,1.3);k.steel(0,1,110);k.whoosh(.05,.7,.5,2600,260,.5)},
 card(k){k.data(0,.74,1);k.o(46,0,.82,{to:185,ty:'sawtooth',v:.20,a:.6,lp:200,lpTo:2600,q:7,trem:[11,38,.8],hot:1});k.n(0,.82,{f:500,to:6400,q:2,v:.34,a:.78})},
 // shields up
 good(k){k.blast(0,.55,.8);for(const[f,d]of[[73.4,-9],[73.4,8],[110,-6],[110,7],[146.8,3]])k.o(f,.02,1.7,{ty:'sawtooth',det:d,v:.17,a:.10,hold:.7,lp:320,lpTo:6500,q:3,pan:d/12,r:.25});k.o(55,0,1.3,{to:110,v:.14,a:.02,bend:.35,hold:.5});k.whoosh(.02,.9,.7,300,6200,-.4);k.o(2200,.34,.9,{to:3300,v:.035,a:.3,trem:[22,22,.9],r:.5})},
 // alarm, then the hit
 no(k){for(const a of[0,.34]){for(const[f,d]of[[233,-8],[247,7]])k.o(f,a,.28,{ty:'sawtooth',det:d,v:.17,a:.012,hold:.18,lp:1500,q:2,hot:1});k.o(58,a,.27,{ty:'square',v:.20,a:.01,hold:.17,lp:300})}k.blast(.70,1.15,1.5);k.o(300,.70,1.1,{to:29,ty:'sawtooth',v:.30,lp:1800,lpTo:90,q:5,hot:1})},
 // energy handed over: one light shot
 pop(k,i){k.shot(0,.85,1700*(1+((i*5)%7)*.09),240,.12,((i%3)-1)*.45)},
 // a sector is taken: a volley, the explosion, the horn
 claim(k){[[0,-.7],[.075,.6],[.15,-.3],[.235,.75],[.30,-.55]].forEach(([a,p],i)=>k.shot(a,.9,2200-i*130,85,.18,p));k.blast(.42,1.15,1.5);k.horn(36.7,.46,1.35,.95,1.4);k.steel(.42,.8,130)},
 // a station is built: arms, clamps, and the power comes on
 grow(k){k.servo(0,.24,95,150,1,-.5);k.steel(.24,1,170);k.servo(.30,.22,120,195,1,.5);k.steel(.53,1.1,150);k.n(.53,.16,{ty:'highpass',f:3600,v:.12});k.o(40,.58,.50,{to:160,ty:'sawtooth',v:.24,a:.3,lp:180,lpTo:3400,q:6,trem:[12,44,.8],hot:1});k.whoosh(.50,.58,.7,260,4600);k.blast(1.07,.95,1.1);for(const[f,d]of[[55,-9],[55,8],[82.4,5]])k.o(f,1.08,1.5,{ty:'sawtooth',det:d,v:.14,a:.02,hold:.5,lp:2600,lpTo:160,q:2,pan:d/12,r:.2})},
 // the fleet has won: war drums, four blows of the horn, and the squadron flies over
 win(k){const H=[[0,36.7,.72],[.80,43.65,.72],[1.60,32.7,.72],[2.40,36.7,2.2]];H.forEach(([a,f,d],i)=>{k.horn(f,a,d,i>2?1.2:.95,i>2?2.1:1.4);k.blast(a,i>2?1.2:.62,i>2?1.8:.7)});for(let i=0;i<12;i++){const a=i*.2;if(i%4)k.o(i%2?104:88,a,.20,{to:42,v:.40,a:.001});k.n(a,.05,{f:260,q:1,v:.30,a:.001})}k.whoosh(1.9,1.5,1,150,2600,-.8);k.whoosh(2.5,1.5,.9,2400,140,.8);[[2.62,-.8],[2.74,.5],[2.9,-.2],[3.05,.8]].forEach(([a,p])=>k.shot(a,.42,1900,90,.22,p))},
 // pulled into the black hole
 hole(k){for(const d of[-15,0,14])k.o(190,0,2.05,{to:19,ty:'sawtooth',det:d,v:.20,lp:3200,lpTo:80,q:6,hot:1,trem:[5,30,.7],pan:d/20});k.o(98,0,2.05,{to:26,v:.30,a:.05});k.n(0,2.0,{f:6200,to:110,q:2.2,v:.60,a:1.5,r:.4});let a=.1,g=.2;while(a<1.9){k.n(a,.09,{f:2400-a*1000,q:6,v:.26,a:.02,pan:Math.sin(a*13)*.9});a+=g;g=Math.max(.05,g*.88)}k.blast(2.05,1.3,2);k.o(41,2.05,2.0,{v:.28,a:.01,r:.2})},
 // signal lost
 drift(k){for(let i=0;i<9;i++)k.n(i*.2+Math.random()*.08,.05+Math.random()*.10,{f:900+Math.random()*2800,q:3,v:.42,pan:Math.random()*1.6-.8,ec:.3});k.o(620,0,2.1,{to:74,ty:'sawtooth',v:.26,lp:2400,lpTo:300,q:5,trem:[17,3,.9],ec:.35,r:.4});k.o(61,0,2.2,{to:31,v:.16,a:.1});k.n(0,2.1,{f:2600,to:240,q:1.6,v:.20,a:.5,r:.6})},
 // the last five seconds: a charge about to go off
 tick(k,i){const h=i?6-Math.min(5,i):1;k.o(980,0,.05,{ty:'square',v:.17+h*.02,a:.0008,lp:5200,ec:.15});k.n(0,.02,{f:3600,q:2,v:.34,a:.0006});k.o(140,0,.17,{to:44,v:.34+h*.05,a:.001});k.n(0,.10,{ty:'lowpass',f:900,to:120,v:.20+h*.04,hot:1});if(h>4){k.o(50,.12,.86,{to:210,ty:'sawtooth',v:.20,a:.7,lp:200,lpTo:4200,q:6,trem:[14,46,.8],hot:1});k.n(.12,.86,{f:400,to:6200,q:1.6,v:.30,a:.8})}},
 // engines at full power
 go(k){k.n(0,.34,{f:200,to:2600,q:1.1,v:.42,a:.32});k.o(38,0,.36,{to:120,ty:'sawtooth',v:.22,a:.28,lp:240,lpTo:1800,q:5,hot:1});k.blast(.34,.9,1);k.whoosh(.34,1.0,.9,3000,190,.55);k.horn(36.7,.36,.9,.55,1.1)},
};
/* the bed: a slow dark chord, a far engine, a soft pulse and now and then something distant. It steps back when somebody speaks and when something big happens */
const CH=[[73.4,110,146.8,174.6,261.6],[58.3,116.5,146.8,174.6,220],[49,98,146.8,196,233.1],[55,110,164.8,196,233.1]];
function makeBed(x,G){const g=x.createGain(),duck=x.createGain(),lv=x.createGain();g.gain.value=1;lv.gain.value=0;g.connect(duck);duck.connect(lv);lv.connect(G.C);const rv=x.createGain();rv.gain.value=.55;duck.connect(rv);rv.connect(G.rev);
 const F=x.createBiquadFilter();F.type='lowpass';F.frequency.value=230;F.Q.value=2;F.connect(g);const L=x.createOscillator(),Lg=x.createGain();L.frequency.value=.045;Lg.gain.value=95;L.connect(Lg);Lg.connect(F.frequency);L.start();const all=[L];
 for(const[f,d,v]of[[36.7,0,.016],[73.4,-7,.026],[73.4,6,.026],[110,4,.015]]){const o=x.createOscillator(),q=x.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;q.gain.value=v;o.connect(q);q.connect(F);o.start();all.push(o)}
 const w=x.createBufferSource(),wf=x.createBiquadFilter(),wg=x.createGain(),wl=x.createOscillator(),wk=x.createGain();w.buffer=G.nb;w.loop=true;w.playbackRate.value=.5;wf.type='bandpass';wf.frequency.value=480;wf.Q.value=1.1;wg.gain.value=.024;wl.frequency.value=.07;wk.gain.value=260;wl.connect(wk);wk.connect(wf.frequency);w.connect(wf);wf.connect(wg);wg.connect(g);w.start();wl.start();all.push(w,wl);
 const B=60/96;let t=x.currentTime+.1,i=0,pulse=1;
 const pad=(at,c)=>{c.slice(1).forEach((f,n)=>{for(const d of[-6,7]){const o=x.createOscillator(),q=x.createGain(),l=x.createBiquadFilter(),p=x.createStereoPanner();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;l.type='lowpass';l.frequency.setValueAtTime(260,at);l.frequency.linearRampToValueAtTime(1100,at+5);l.frequency.linearRampToValueAtTime(260,at+12.5);q.gain.setValueAtTime(0,at);q.gain.linearRampToValueAtTime(.0105,at+4);q.gain.linearRampToValueAtTime(0,at+12.8);p.pan.value=d>0?.6:-.6;o.connect(l);l.connect(q);q.connect(p);p.connect(g);o.start(at);o.stop(at+13)}})};
 const beat=(at,f,v)=>{const o=x.createOscillator(),q=x.createGain(),l=x.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;l.type='lowpass';l.Q.value=5;l.frequency.setValueAtTime(950,at);l.frequency.exponentialRampToValueAtTime(190,at+.19);q.gain.setValueAtTime(0,at);q.gain.linearRampToValueAtTime(v,at+.008);q.gain.exponentialRampToValueAtTime(.0004,at+.22);o.connect(l);l.connect(q);q.connect(g);o.start(at);o.stop(at+.25)};
 const far=(at)=>{const k=kit(x,0,{...G,out:g,hot:g}),r=Math.random();if(r<.4)k.n(at,2.6,{ty:'lowpass',f:260,to:45,v:.07,a:.05,rate:.5,pan:Math.random()*1.6-.8,r:.8});else if(r<.72)for(let n=0;n<3;n++)k.o(1300,at+n*.14,.16,{to:150,ty:'sawtooth',v:.016,lp:1500,pan:.7-n*.5,r:1,ec:.5,bend:.7});else k.o(740,at,1.1,{v:.016,a:.004,r:1,ec:.6})};
 // put the next stretch of music in place, a little ahead of time
 const fill=to=>{while(t<to){if(i%64===0)pad(t,CH[(i/64|0)%4]);const c=CH[(i/64|0)%4],s=i%8;if(pulse&&[0,3,6].includes(s))beat(t,c[0]*2*(i%16===14?1.5:1),s?.030:.042);if(i%37===30)far(t+Math.random());t+=B/4*1.0;i++}};
 return{g,duck,lv,fill,set(v,p,s=1.6){pulse=p;lv.gain.cancelScheduledValues(x.currentTime);lv.gain.setTargetAtTime(v,x.currentTime,s)},dip(){const n=x.currentTime;duck.gain.cancelScheduledValues(n);duck.gain.setTargetAtTime(.35,n,.03);duck.gain.setTargetAtTime(1,n+1.3,.7)},stop(){all.forEach(o=>{try{o.stop()}catch(e){}})}}}
let bed,ph='idle',timer;const LV={stage:[.30,0],write:[.55,0],idle:[.8,0],lobby:[.85,1],end:[.8,0]},BIG={ding:1,claim:1,win:1,no:1,good:1,grow:1,hole:1,go:1};
const tune=()=>{if(!bed)return;const[v,p]=LV[ph]||[1,1];bed.set(on&&bedOn?v*.62:0,p,on&&bedOn?1.6:.15)};
export const sfx={get on(){return on},get bed(){return bedOn},toggle(){on=!on;keep.set('ac-mute',on?'0':'1');tune();return on},music(v){bedOn=!!v;keep.set('ac-bed',bedOn?'1':'0');tune()},
 start(){try{if(!ax){ax=new(self.AudioContext||self.webkitAudioContext)();G=rig(ax);bed=makeBed(ax,G);tune();timer=setInterval(()=>{if(ax.state==='running')bed.fill(ax.currentTime+2.5)},700)}ax.resume()}catch(e){}},
 mood(p){if(p!==ph){ph=p;tune()}},
 // the same sound many times at once (40 robots landing) plays only a few of them
 play(k,i=0){if(!on||!ax||ax.state!=='running'||!SOUNDS[k])return;const t=ax.currentTime,gap={land:.07,join:.09,pop:.05,hop:.06}[k]||.12;if(t-(last[k]??-9)<gap)return;last[k]=t;try{if(BIG[k])bed?.dip();SOUNDS[k](kit(ax,t+.01,G),i)}catch(e){}},
 // for the checks: the whole sound as numbers
 async test(k,i=0){const x=new OfflineAudioContext(2,48000*(k==='bed'?40:5),48000),g=rig(x);if(k==='bed'){const b=makeBed(x,g);b.lv.gain.value=.62;b.fill(40)}else SOUNDS[k](kit(x,0,g),i);return await x.startRendering()}};
