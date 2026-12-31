// Live chat inside one team. It lives outside the game screens, so it stays put while the phases change.
// Messages are kept only for the current game: the big screen clears them when a new game starts, and they are not in the Excel file.
import {el,fill,uid,note,mem} from './ui.js';
const ICON='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" fill="currentColor"/><circle cx="8" cy="10.5" r="1.4" fill="#fff"/><circle cx="12" cy="10.5" r="1.4" fill="#fff"/><circle cx="16" cy="10.5" r="1.4" fill="#fff"/></svg>';
const icon=()=>{const e=el('span.ci');e.innerHTML=ICON;return e},QUICK=['ยึดเลย','เก็บดาวไว้','ใครเล่าดี','เยี่ยมมาก'];
export function teamChat(net,buzz){let room='',off=null,L=[],ctx=null,open=false,first=true,lastAt=0;
 const last=el('span.cl'),badge=el('b.cn',{hidden:true}),bar=el('button.cbar',{ariaLabel:'เปิดแชทในทีม',onclick:()=>show(true)},icon(),last,badge),list=el('div.cm',{role:'log'}),inp=el('input',{type:'text',maxLength:200,placeholder:'พิมพ์ถึงเพื่อนในทีม',autocomplete:'off',enterKeyHint:'send'}),head=el('b'),
  send=t=>{const m=(t??inp.value).trim().slice(0,200);if(!m||!ctx)return;if(Date.now()-lastAt<350)return;lastAt=Date.now();if(t==null)inp.value='';push({m});if(t==null)inp.focus()},push=o=>net.set(`chat/${room}/${uid()}`,{p:ctx.pid,n:ctx.name,at:net.now(),...o}).catch(()=>note('ส่งข้อความไม่สำเร็จ ลองอีกครั้ง')),
  form=el('form.cf',{onsubmit:e=>{e.preventDefault();send()}},inp,el('button',{type:'submit'},'ส่ง')),
  pan=el('section.cpan',{hidden:true,ariaLabel:'แชทในทีม'},el('header',{},icon(),head,el('button',{type:'button',onclick:()=>show(false)},'ปิด')),list,el('div.cq',{},QUICK.map(q=>el('button',{type:'button',onclick:()=>send(q)},q))),form,el('p.ct',{},'เห็นเฉพาะในทีม และลบเมื่อเริ่มเกมใหม่')),
  root=el('div',{id:'chat',hidden:true},bar,pan);document.body.append(root);
 const seen=()=>+(mem.get('ac-seen')||'').split('|')[1]||0,mark=()=>{const m=L[L.length-1];mem.set('ac-seen',room+'|'+(m?m.at:0))};
 function show(v){open=v;pan.hidden=!v;bar.hidden=v;if(v){mark();paint();list.scrollTop=1e6}else{inp.blur();paint()}}
 function paint(){root.hidden=!ctx;if(!ctx)return;root.style.setProperty('--t',ctx.color);head.textContent='แชท '+ctx.team;const m=L[L.length-1],from=(mem.get('ac-seen')||'').startsWith(room+'|')?seen():0,n=open?0:L.filter(x=>x.at>from&&x.p!==ctx.pid&&!x.s).length;
  last.textContent=m?(m.s?m.m:`${m.p===ctx.pid?'คุณ':m.n}: ${m.m}`):'แชทกับเพื่อนในทีม';badge.hidden=!n;badge.textContent=n>9?'9+':n;
  if(!open)return;const near=list.scrollHeight-list.scrollTop-list.clientHeight<90;let prev=null;
  fill(list,L.length?L.map(x=>{const same=prev&&prev.p===x.p&&!prev.s&&x.at-prev.at<18e4;prev=x;return x.s?el('p.cs',{data:{key:x.id}},x.m):el('div.cb'+(x.p===ctx.pid?'.me2':''),{data:{key:x.id}},x.p===ctx.pid||same?null:el('small',{},x.n),el('span',{},x.m))}):el('p.cs',{data:{key:'none'}},'ยังไม่มีข้อความ ทักเพื่อนก่อนได้เลย'));if(near||m?.p===ctx.pid)list.scrollTop=1e6}
 // keep the box above the on-screen keyboard
 const vv=window.visualViewport,kb=()=>root.style.setProperty('--kb',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');vv?.addEventListener('resize',kb);vv?.addEventListener('scroll',kb);
 return{set(c){const r=c?c.sid+'/'+c.t:'';ctx=c;if(r!==room){off?.();off=null;room=r;L=[];first=true;if(open)show(false);if(r)off=net.on('chat/'+r,v=>{const N=Object.entries(v||{}).map(([id,x])=>({id,...x})).filter(x=>x.m).sort((a,b)=>(a.at||0)-(b.at||0)).slice(-80),k=N[N.length-1],fresh=!first&&k&&k.id!==L[L.length-1]?.id&&k.p!==ctx?.pid;L=N;first=false;if(open)mark();paint();if(fresh){buzz(20);bar.animate?.([{scale:1},{scale:1.05},{scale:1}],{duration:300})}},()=>{})}paint()},say:o=>{if(ctx)push(o)},get open(){return open}}}
