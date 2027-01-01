// Read-only view of the shared knowledge: stories, who wants them, who really used them
import {TILES,TOPICS,BOTS,ECON,applyCfg,awake} from './data.js';
export function store(net,on){const M={cases:{},want:{},used:{},roster:{},people:{},cfg:{},tn:{},ready:0},seen={};
 for(const k of['cfg','tn','cases','want','used','roster','people'])net.on(k,v=>{M[k]=v||{};if(k==='cfg')applyCfg(v);if(!seen[k]){seen[k]=1;M.ready++}on(k)},e=>on('error',e));
 const n=o=>Object.keys(o||{}).length;
 return Object.assign(M,{wants:c=>n(M.want[c]),uses:c=>n(M.used[c]),list:(f=()=>true)=>Object.entries(M.cases).map(([id,c])=>({id,...c})).filter(c=>c.w&&TILES[c.t]&&f(c)).sort((a,b)=>(b.at||0)-(a.at||0)),
  // z: a tile the black hole wiped starts again, so stories from the rounds before that no longer build on it (they stay in the library)
  points(hold=()=>false,sid,z){const P={};TOPICS.forEach(i=>P[i]={n:0,p:0});for(const[id,c]of Object.entries(M.cases)){const q=P[c.t];if(!q||hold(c)||sid!=null&&c.s!==sid||z&&c.r<(z['x'+c.t]||0))continue;q.n++;q.p+=1+n(M.want[id])*.5+n(M.used[id])*2}return P},
  // stars of every team in this session: what it earned by sharing (votes from its own members do not count), plus bonuses, minus what it paid
  raw(S){const v=Array.from({length:S.n},(_,t)=>ECON.s0*(S.x||1)+(S.bon[t]||0)+(S.pay[t]||0));for(const[id,c]of Object.entries(M.cases)){if(c.s!==S.sid)continue;const t=S.tm[c.p];if(t!=null&&t<S.n)v[t]+=ECON.story+Object.keys(M.want[id]||{}).filter(p=>S.n<2||S.tm[p]!==t).length*ECON.want}return v},
  stars(S){return M.raw(S).map(x=>Math.max(0,x))},
  lands(S){const v=Array(S.n).fill(0);for(const k in S.own)if(v[S.own[k]]!=null)v[S.own[k]]++;return v},
  rank(S){const a=M.lands(S),b=M.stars(S);return a.map((x,t)=>t).sort((p,q)=>a[q]-a[p]||b[q]-b[p]||p-q)},
  // the emptiest building, for a story whose writer did not pick a tile
  spare(k){const P=M.points(),A=TOPICS.filter(i=>awake(i,k)),m=Math.min(...A.map(i=>P[i].n)),L=A.filter(i=>P[i].n===m);return L[Math.random()*L.length|0]},
  tname:t=>M.tn?.[t]||'ทีม'+BOTS[t][1],
  name:p=>M.roster[p]||'เพื่อนร่วมทีม',bot:p=>M.people[p]?.bot??0})}
export const FRESH=()=>({on:0,ph:'idle',r:0,sid:'',tm:{},n:0,pos:[],d:[],end:0,si:0,so:[],bon:[],win:[],g:null,no:0,t0:0,own:{},pay:[],off:[],fee:[],cl:[],hot:'|',x:1,k:5,did:'',sh:{},dk:'',sc:null,z:{},lv:{},in:{},en:0,ct:45,sz:5,mn:4,st:60,qn:5,qt:15});
export const norm=v=>{const o={...FRESH(),...(v||{})};for(const k of['pos','d','so','bon','win','pay','off','fee','cl'])o[k]=Array.isArray(o[k])?o[k]:Object.values(o[k]||{});o.tm=o.tm||{};o.own=o.own||{};o.z=o.z||{};o.lv=o.lv||{};o.in=o.in||{};o.did=String(o.did||'');o.sh=o.sh||{};return o};
// lost in the galaxy: the team stops everything until the next roll. quiet: it stands on a corner (launch base or a mini game), so no story this round
export const lost=(S,t)=>S.ph!=='roll'&&!!S.fee[t]?.w,quiet=(S,t)=>S.ph!=='roll'&&S.pos[t]%6===0;
// how many teams: as close as possible to the wished size, never a team of one, never more teams than robots
export const split=(j,z)=>{let best=1,d=1e9;for(let n=1;n<=Math.min(BOTS.length,Math.floor(j/2)||1);n++){const x=Math.abs(j/n-z);if(x<=d){d=x;best=n}}return best};
