export const $=i=>document.getElementById(i);
// el('div.card#id',{onclick},child,...): text always goes in as text, never as markup
export function el(t,o={},...k){const[n,...c]=t.split('.'),e=document.createElement(n||'div');if(c.length)e.className=c.join(' ');for(const a in o){const v=o[a];if(v==null)continue;if(a==='style')for(const s in v)e.style.setProperty(s,v[s]);else if(a==='data')Object.assign(e.dataset,v);else if(a.startsWith('on')||a in e)e[a]=v;else e.setAttribute(a,v)}e.append(...k.flat(3).filter(x=>x!=null&&x!==false));return e}
// Update a box in place: only what really changed is touched, so nothing on screen blinks when new data arrives
const ON=['onclick','oninput','onchange','onpointerdown','onpointerup'];
function patch(a,b){if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}if(a.namespaceURI!==b.namespaceURI||a instanceof SVGElement){if(!a.isEqualNode(b))a.replaceWith(b);return}
 for(const x of[...a.attributes])if(!b.hasAttribute(x.name))a.removeAttribute(x.name);for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);for(const h of ON)if(a[h]!==b[h])a[h]=b[h];
 const t=a.tagName;if(t==='INPUT'||t==='TEXTAREA'){if(a!==document.activeElement&&a.value!==b.value)a.value=b.value;return}const v=t==='SELECT'?b.value:null;fill(a,...b.childNodes);if(v!=null&&a!==document.activeElement)a.value=v}
export function fill(box,...k){const N=k.flat(3).filter(x=>x!=null&&x!==false).map(x=>x.nodeType?x:new Text(String(x))),K=new Map([...box.childNodes].filter(c=>c.dataset?.key).map(c=>[c.dataset.key,c])),S=new Set(N);let at=box.firstChild;
 for(const n of N){const o=n.parentNode===box?n:n.dataset?.key?K.get(n.dataset.key):at&&!at.dataset?.key&&!S.has(at)&&at.nodeName===n.nodeName?at:null;
  if(o&&o.nodeName===n.nodeName){if(o===at)at=at.nextSibling;else box.insertBefore(o,at);if(o!==n)patch(o,n)}else box.insertBefore(n,at)}
 while(at){const x=at.nextSibling;at.remove();at=x}}
export const mmss=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
export const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const url=p=>new URL('a/'+p,import.meta.url).href+new URL(import.meta.url).search;
export const pic=(b,m='open')=>el('img',{src:url(`p_${b}_${m}.webp`),alt:'',draggable:false,decoding:'sync'});
// the whole robot: stand, run, float, jump, flag, sit
export const fig=(b,m='stand')=>el('img.fig',{src:url(`p_${b}_${m}.webp`),alt:'',draggable:false,decoding:'async'});
// keep every portrait ready, so changing a face never shows an empty picture
export const preload=names=>preload.k=names.flatMap(b=>['open','happy'].map(m=>{const i=new Image();i.src=url(`p_${b}_${m}.webp`);i.decode?.().catch(()=>{});return i}));
const S={base:'<ellipse cx="32" cy="53" rx="27" ry="7" fill="#8f7ff0"/><path d="M13 50V38h38v12c-6 5-32 5-38 0Z" fill="#fff"/><path d="M12 38a20 20 0 0 1 40 0Z" fill="#54c8ff" stroke="#fff" stroke-width="3"/><path d="M32 18V7" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="7" r="4.5" fill="#ffc22e"/><path d="M21 44h5M30 44h5M39 44h5" stroke="#ffb01f" stroke-width="5"/>',go:'<path d="M10 32h38M34 17l16 15-16 15" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',shield:'<path d="M32 5c8 6 15 8 22 8 1 22-6 37-22 46C16 50 9 35 10 13c7 0 14-2 22-8Z" fill="#54c8ff" stroke="#1c86cf" stroke-width="4" stroke-linejoin="round"/><path d="M36 18 24 34h8l-3 12 12-17h-7Z" fill="#fff"/>',flag:'<path d="M16 6v54" stroke="#6a5bc4" stroke-width="7" stroke-linecap="round"/><path d="M19 9c12-6 20 6 36 0v28c-16 6-24-6-36 0Z" fill="currentColor"/>',love:'<path d="M32 55C4 36 6 12 20 11c7 0 11 5 12 9 1-4 5-9 12-9 14 1 16 25-12 44Z" fill="#ff5f92"/><path d="M17 19c-4 3-4 9-2 13" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>',star:'<path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2Z" fill="#ffc21a" stroke="#f39a00" stroke-width="3" stroke-linejoin="round"/>',bolt:'<path d="M36 4 12 36h15l-5 24 26-34H33Z" fill="#35c4ff" stroke="#0f86d8" stroke-width="3" stroke-linejoin="round"/>',wow:'<circle cx="32" cy="32" r="27" fill="#8460f2"/><circle cx="22" cy="26" r="5" fill="#fff"/><circle cx="42" cy="26" r="5" fill="#fff"/><ellipse cx="32" cy="43" rx="6" ry="8" fill="#fff"/>',ha:'<circle cx="32" cy="32" r="27" fill="#ffb01f"/><path d="M15 27q6-8 12 0M37 27q6-8 12 0" stroke="#5a2d00" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M17 36h30c0 11-7 16-15 16s-15-5-15-16Z" fill="#5a2d00"/><path d="M23 47c3-4 15-4 18 0-3 4-15 4-18 0Z" fill="#ff7f8f"/>'};
export const stick=k=>{const e=el('span.stk');e.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">${S[k]||S.star}</svg>`;return e};
export const STN={love:'รักเลย',star:'เยี่ยม',bolt:'พลังมา',wow:'ว้าว',ha:'ฮา'};
export const hash=n=>{let a=5381,b=52711;for(const c of n){a=a*33^c.codePointAt(0);b=b*31^c.codePointAt(0)}return'p'+(a>>>0).toString(36)+(b>>>0).toString(36)};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export const shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const ago=(t,now)=>{const d=(now-t)/864e5;return d<.04?'เมื่อสักครู่':d<1?'วันนี้':d<2?'เมื่อวาน':d<30?`${d|0} วันก่อน`:`${d/30|0} เดือนก่อน`};
export const note=t=>{document.querySelector('.note')?.remove();const n=el('p.note',{role:'status'},t);document.body.append(n);setTimeout(()=>n.remove(),3600)};
export {sfx} from './sfx.js';
