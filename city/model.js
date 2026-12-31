// Read-only view of the shared knowledge: stories, who wants them, who really used them
import {TILES,TOPICS,applyCfg} from './data.js';
export function store(net,on){const M={cases:{},want:{},used:{},roster:{},people:{},cfg:{},ready:0},seen={};
 for(const k of['cfg','cases','want','used','roster','people'])net.on(k,v=>{M[k]=v||{};if(k==='cfg')applyCfg(v);if(!seen[k]){seen[k]=1;M.ready++}on(k)},e=>on('error',e));
 const n=o=>Object.keys(o||{}).length;
 return Object.assign(M,{wants:c=>n(M.want[c]),uses:c=>n(M.used[c]),list:(f=()=>true)=>Object.entries(M.cases).map(([id,c])=>({id,...c})).filter(c=>c.w&&TILES[c.t]&&f(c)).sort((a,b)=>(b.at||0)-(a.at||0)),
  points(hold=()=>false){const P={};TOPICS.forEach(i=>P[i]={n:0,p:0});for(const[id,c]of Object.entries(M.cases)){const q=P[c.t];if(!q||hold(c))continue;q.n++;q.p+=1+n(M.want[id])*.5+n(M.used[id])*2}return P},
  // the emptiest building, for a story whose writer did not pick a tile
  spare(){const P=M.points(),m=Math.min(...TOPICS.map(i=>P[i].n)),L=TOPICS.filter(i=>P[i].n===m);return L[Math.random()*L.length|0]},
  name:p=>M.roster[p]||'เพื่อนร่วมทีม',bot:p=>M.people[p]?.bot??0})}
export const FRESH=()=>({on:0,ph:'idle',r:0,sid:'',tm:{},n:0,pos:[],d:[],end:0,si:0,so:[],bon:[],win:[],g:null,sz:5,mn:4,st:60,qn:5,qt:15});
export const norm=v=>{const o={...FRESH(),...(v||{})};for(const k of['pos','d','so','bon','win'])o[k]=Array.isArray(o[k])?o[k]:Object.values(o[k]||{});o.tm=o.tm||{};return o};
