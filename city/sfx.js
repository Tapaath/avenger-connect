/* the sound set: bright, modern, recorded once and played from files (a/s_*.mp3). Only the big screen calls start(), so phones never load any of it */
const keep={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let ax,G,on=keep.get('ac-mute')!=='1',bedOn=keep.get('ac-bed')!=='0',last={},ph='idle',bed,wait_;
// [loudness, shortest gap between two]; strips hold several notes: [count, seconds each]
const SET={hop:[.62,.06],land:[.62,.09],join:[.8,.09],pop:[.75,.06],tick:[.95,.2],roll:[.9,.3],ding:[.95,.3],go:[.95,.3],card:[1,.3],good:[1,.3],claim:[1,.25],grow:[1,.25],warn:[1,.3],storm:[1,.5],rock:[1,.5],leak:[1,.5],park:[1,.5],worm:[1,.5],hole:[1,.5],drift:[1,.5],win:[1,1]},STRIP={hop:[12,.42],join:[8,.60],pop:[8,.45],tick:[6,.55]},BIG={ding:1,claim:1,win:1,good:1,grow:1,hole:1,warn:1,storm:1,rock:1,leak:1,park:1,worm:1};
export const SOUNDS=Object.keys(SET);
const B={},get=k=>B[k]??=fetch(new URL('a/s_'+k+'.mp3',import.meta.url).href+new URL(import.meta.url).search).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ax.decodeAudioData(b,ok,no))).then(b=>B[k]=b).catch(()=>{B[k]=null});
// while a team shares, people speak into a microphone: no music, and every sound steps far back. Reactions are only a breath, once in a while
const TALK={pop:[.07,1.6],tick:[.20,.2],go:[.22,.3],join:[.06,1.6],grow:[.25,.3],claim:[.25,.3]};
// music by phase: [tune, beat]
const LV={stage:[0,0],write:[.55,0],idle:[.75,.35],lobby:[1,1],end:[.6,0]},PERIOD=38.4,LEVEL=.34;
function rig(x){const g={out:x.createGain()},C=x.createDynamicsCompressor();C.threshold.value=-8;C.knee.value=8;C.ratio.value=5;C.attack.value=.004;C.release.value=.16;g.out.connect(C);C.connect(x.destination);g.duck=x.createGain();g.a=x.createGain();g.b=x.createGain();g.a.gain.value=g.b.gain.value=0;g.a.connect(g.duck);g.b.connect(g.duck);g.duck.connect(g.out);return g}
const tune=(s=1.2)=>{if(!G)return;const v=LV[ph]||[.85,.85],k=on&&bedOn?LEVEL:0,t=ax.currentTime;s=k?s:.12;if(ph==='stage')s=.3;for(const[q,a]of[[G.a,v[0]],[G.b,v[1]]]){q.gain.cancelScheduledValues(t);q.gain.setTargetAtTime(a*k,t,s)}};
// the two music tracks share one clock; each round is laid over the tail of the one before
let next=0;const music=()=>{if(ax.state!=='running')return;const a=B.beda,b=B.bedb;if(!(a instanceof AudioBuffer&&b instanceof AudioBuffer))return;if(next<ax.currentTime-.5)next=ax.currentTime+.15;while(next<ax.currentTime+3){for(const[q,d]of[[a,G.a],[b,G.b]]){const s=ax.createBufferSource();s.buffer=q;s.connect(d);s.start(Math.max(next,ax.currentTime))}next+=PERIOD}};
function voice(x,to,k,i,v,t){const b=B[k];if(!(b instanceof AudioBuffer))return;const s=x.createBufferSource(),g=x.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(to);const q=STRIP[k];if(q){const[n,d]=q;let j=k==='tick'?Math.max(0,Math.min(5,5-(i||5))):i<0?0:k==='hop'?Math.min(n-1,i):i%n;s.start(t,j*d+.012,d-.03)}else s.start(t)}
export const sfx={get on(){return on},get bed(){return bedOn},toggle(){on=!on;keep.set('ac-mute',on?'0':'1');tune();return on},music(v){bedOn=!!v;keep.set('ac-bed',bedOn?'1':'0');tune()},
 start(){try{if(!ax){ax=new(self.AudioContext||self.webkitAudioContext)();G=rig(ax);SOUNDS.forEach(get);get('beda');get('bedb');tune();wait_=setInterval(music,800)}ax.resume()}catch(e){}},
 mood(p){if(p!==ph){ph=p;tune()}},
 play(k,i=0){if(!on||!ax||ax.state!=='running'||!SET[k])return;const t=ax.currentTime,q=ph==='stage'?TALK[k]||[.3,.3]:SET[k],gap=q[1];if(t-(last[k]??-9)<gap)return;last[k]=t;try{if(BIG[k]){const n=t;G.duck.gain.cancelScheduledValues(n);G.duck.gain.setTargetAtTime(.25,n,.03);G.duck.gain.setTargetAtTime(1,n+1.1,.7)}voice(ax,G.out,k,i,q[0]*(ph==='stage'?SET[k][0]:1),t+.005)}catch(e){}},
 // for the checks
 level:()=>G?{ph,a:+G.a.gain.value.toFixed(3),b:+G.b.gain.value.toFixed(3),ready:Object.values(B).filter(b=>b instanceof AudioBuffer).length,state:ax.state}:null};
