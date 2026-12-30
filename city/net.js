// Shared data. The game only talks to this small interface, so it runs on Firebase or, for rehearsal, in memory.
export function localNet(){const root={},L=new Set();
 const get=p=>p.split('/').reduce((o,k)=>o==null?null:o[k]??null,root);
 const put=(p,v)=>{const k=p.split('/'),l=k.pop();let o=root;for(const x of k)o=o[x]??={};if(v==null)delete o[l];else o[l]=structuredClone(v)};
 const fire=p=>L.forEach(s=>{if((p+'/').startsWith(s.p+'/')||(s.p+'/').startsWith(p+'/')){if(!s.q){s.q=1;setTimeout(()=>{s.q=0;if(L.has(s))s.f(structuredClone(get(s.p)))},12)}}});
 return{kind:'local',now:()=>Date.now(),set:async(p,v)=>{put(p,v);fire(p)},update:async(p,o)=>{const q=k=>p?p+'/'+k:k;for(const k in o)put(q(k),o[k]);for(const k in o)fire(q(k))},del:async p=>{put(p,null);fire(p)},
  on(p,f){const s={p,f};L.add(s);setTimeout(()=>L.has(s)&&f(structuredClone(get(p))),0);return()=>L.delete(s)},get:async p=>structuredClone(get(p)),
  gone(){},status(f){f(true)}}}
export async function fireNet(url,key){const F=await import('./vendor-fb.js'),db=F.getDatabase(F.initializeApp({databaseURL:url})),r=p=>F.ref(db,`avcity/${key}`+(p?'/'+p:''));let off=0;F.onValue(F.ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);
 return{kind:'fire',now:()=>Date.now()+off,set:(p,v)=>F.set(r(p),v),update:(p,o)=>F.update(r(p),o),del:p=>F.remove(r(p)),on:(p,f,e)=>F.onValue(r(p),s=>f(s.val()),e),get:p=>new Promise((y,n)=>F.onValue(r(p),s=>y(s.val()),n,{onlyOnce:true})),
  gone(p){F.onValue(F.ref(db,'.info/connected'),s=>{if(s.val()){F.onDisconnect(r(p)).remove();F.set(r(p),F.serverTimestamp())}})},
  status(f){F.onValue(F.ref(db,'.info/connected'),s=>f(!!s.val()))}}}
