// Live chat with two rooms: everyone (shown on the big screen too) and the player's own team. It lives outside the game screens, so it stays put while the phases change.
// Messages are kept only for the current game: the big screen clears them when a new game starts, and they are not in the Excel file.
import {el,fill,uid,note,mem,pic} from './ui.js';import {BOTS} from './data.js';
const ICON='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" fill="currentColor"/><circle cx="8" cy="10.5" r="1.4" fill="#fff"/><circle cx="12" cy="10.5" r="1.4" fill="#fff"/><circle cx="16" cy="10.5" r="1.4" fill="#fff"/></svg>';
const icon=()=>{const e=el('span.ci');e.innerHTML=ICON;return e},QUICK={all:['สวัสดีทุกคน','เจ๋งมาก','ขอถามหน่อย','ขอบคุณนะ'],team:['ยึดเลย','เก็บดาวไว้','ใครเล่าดี','เยี่ยมมาก']};
const sorted=v=>Object.entries(v||{}).map(([id,x])=>({id,...x})).filter(x=>x.m).sort((a,b)=>(a.at||0)-(b.at||0)).slice(-80);
export function teamChat(net,buzz){let ctx=null,open=false,tab='all',lastAt=0;const room={all:{k:'',L:[],first:true},team:{k:'',L:[],first:true}};
 const last=el('span.cl'),badge=el('b.cn',{hidden:true}),bar=el('button.cbar',{ariaLabel:'เปิดแชท',onclick:()=>show(true)},icon(),last,badge),list=el('div.cm',{role:'log'}),inp=el('input',{type:'text',maxLength:200,autocomplete:'off',enterKeyHint:'send'}),tabs=el('div.ctab'),quick=el('div.cq'),tip=el('p.ct'),
  push=(o,r=tab)=>net.set(`chat/${room[r].k}/${uid()}`,{p:ctx.pid,n:ctx.name,at:net.now(),...o}).catch(()=>note('ส่งข้อความไม่สำเร็จ ลองอีกครั้ง')),
  send=t=>{const m=(t??inp.value).trim().slice(0,tab==='all'?120:200);if(!m||!ctx||!room[tab].k)return;if(Date.now()-lastAt<(tab==='all'?1200:350))return;lastAt=Date.now();if(t==null)inp.value='';push({m});if(t==null)inp.focus()},
  form=el('form.cf',{onsubmit:e=>{e.preventDefault();send()}},inp,el('button',{type:'submit'},'ส่ง')),
  pan=el('section.cpan',{hidden:true,ariaLabel:'แชทสด'},el('header',{},tabs,el('button',{type:'button',onclick:()=>show(false)},'ปิด')),list,quick,form,tip),
  root=el('div',{id:'chat',hidden:true},bar,pan);document.body.append(root);
 const seen=r=>{const[k,at]=(mem.get('ac-seen-'+r)||'').split('|');return k===room[r].k?+at||0:0},mark=r=>{const L=room[r].L,m=L[L.length-1];mem.set('ac-seen-'+r,room[r].k+'|'+(m?m.at:0))},fresh=r=>open&&tab===r?0:room[r].L.filter(x=>x.at>seen(r)&&x.p!==ctx?.pid&&!x.s).length;
 function show(v){open=v;pan.hidden=!v;bar.hidden=v;if(v){if(fresh('team')&&!fresh('all'))tab='team';mark(tab);paint();list.scrollTop=1e6}else{inp.blur();paint()}}
 const pick=r=>{tab=r;mark(r);paint();list.scrollTop=1e6};
 function paint(){root.hidden=!ctx;if(!ctx)return;if(tab==='team'&&!room.team.k)tab='all';root.style.setProperty('--t',tab==='team'||!open?ctx.color:'#5a4fe0');const A=room.all.L,B=room.team.L,a=A[A.length-1],b=B[B.length-1],m=!a||b&&b.at>a.at?b:a,n=fresh('all')+fresh('team');
  last.textContent=m?(m===b?'ทีม · ':'')+(m.s?m.m:`${m.p===ctx.pid?'คุณ':m.n}: ${m.m}`):'แชทกับทุกคน';badge.hidden=!n;badge.textContent=n>9?'9+':n;if(!open)return;
  fill(tabs,[['all','ทุกคน'],...(room.team.k?[['team',ctx.team]]:[])].map(([r,t])=>{const q=fresh(r);return el('button',{type:'button',data:{key:r},ariaPressed:String(tab===r),onclick:()=>pick(r)},t,q?el('b.cn',{},String(q>9?'9+':q)):null)}));
  fill(quick,QUICK[tab].map(q=>el('button',{type:'button',onclick:()=>send(q)},q)));inp.placeholder=tab==='all'?'พิมพ์ถึงทุกคน':'พิมพ์ถึงเพื่อนในทีม';tip.textContent=tab==='all'?'ทุกคนเห็น และขึ้นจอใหญ่ทันที':'เห็นเฉพาะในทีม และลบเมื่อเริ่มเกมใหม่';
  const L=room[tab].L,near=list.scrollHeight-list.scrollTop-list.clientHeight<90,z=L[L.length-1];let prev=null;
  fill(list,L.length?L.map(x=>{const same=prev&&prev.p===x.p&&!prev.s&&x.at-prev.at<18e4;prev=x;return x.s?el('p.cs',{data:{key:x.id}},x.m):el('div.cb'+(x.p===ctx.pid?'.me2':''),{data:{key:x.id}},x.p===ctx.pid||same?null:el('small',{},x.n),el('span',{},x.m))}):el('p.cs',{data:{key:'none'}},'ยังไม่มีข้อความ ทักกันก่อนได้เลย'));if(near||z?.p===ctx.pid)list.scrollTop=1e6}
 // keep the box above the on-screen keyboard
 const vv=window.visualViewport,kb=()=>root.style.setProperty('--kb',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');vv?.addEventListener('resize',kb);vv?.addEventListener('scroll',kb);
 const join=(r,k)=>{const o=room[r];if(o.k===k)return;o.off?.();o.off=null;Object.assign(o,{k,L:[],first:true});if(k)o.off=net.on('chat/'+k,v=>{const N=sorted(v),z=N[N.length-1],hey=!o.first&&z&&z.id!==o.L[o.L.length-1]?.id&&z.p!==ctx?.pid;o.L=N;o.first=false;if(open&&tab===r)mark(r);paint();if(hey){if(r==='team')buzz(20);bar.animate?.([{scale:1},{scale:1.05},{scale:1}],{duration:300})}},()=>{})};
 return{set(c){if(!c&&open)show(false);ctx=c;join('all',c?c.sid+'/all':'');join('team',c&&c.t!=null?c.sid+'/'+c.t:'');paint()},say:o=>{if(ctx&&room.team.k)push(o,'team')},get open(){return open}}}
// The big screen shows what is said to everyone. The facilitator can answer and take a message down
export function wallChat(net,{color,bot}){let k='',L=[],off=null,big=false;const strip=el('button',{id:'wall',type:'button',hidden:true,ariaLabel:'เปิดแชทรวม',onclick:()=>show(true)}),list=el('div.cm',{role:'log'}),inp=el('input',{type:'text',maxLength:120,placeholder:'พิมพ์ถึงทุกคนในนามผู้จัด',autocomplete:'off'}),
  form=el('form.cf',{onsubmit:e=>{e.preventDefault();const m=inp.value.trim();if(!m||!k)return;inp.value='';net.set(`chat/${k}/${uid()}`,{p:'host',n:'ผู้จัด',h:1,at:net.now(),m}).catch(()=>note('ส่งข้อความไม่สำเร็จ ลองอีกครั้ง'))}},inp,el('button',{type:'submit'},'ส่ง')),
  pan=el('section',{id:'wallp',hidden:true,ariaLabel:'แชทรวม'},el('header',{},icon(),el('b',{},'แชททุกคน'),el('button',{type:'button',onclick:()=>show(false)},'ปิด')),list,form);document.body.append(strip,pan);
 const who=x=>x.h?el('span.wh',{},'ผู้จัด'):[pic(BOTS[bot(x.p)][0]),el('b',{style:{color:color(x.p)}},x.n)];
 function show(v){pan.hidden=!v;strip.hidden=v||!k;paint();if(v){list.scrollTop=1e6;inp.focus()}}
 function paint(){if(!k)return;strip.classList.toggle('tall',big&&L.length>2);fill(strip,L.length?L.slice(-9).map(x=>el('span.wr',{data:{key:x.id}},who(x),el('span',{},x.m))):el('span.wr',{data:{key:'none'}},icon(),el('span',{},'แชทสด พิมพ์จากมือถือได้เลย')));if(pan.hidden)return;const near=list.scrollHeight-list.scrollTop-list.clientHeight<90;
  fill(list,L.length?L.map(x=>el('div.wm',{data:{key:x.id}},who(x),el('span',{},x.m),el('button.quiet',{type:'button',onclick:()=>net.del(`chat/${k}/${x.id}`).catch(()=>{})},'ลบ'))):el('p.cs',{data:{key:'none'}},'ยังไม่มีข้อความ'));if(near)list.scrollTop=1e6}
 return{tall(v){if(v!==big){big=v;paint()}},set(sid){const n=sid?sid+'/all':'';if(n===k)return;off?.();off=null;k=n;L=[];if(!k){pan.hidden=strip.hidden=true;return}strip.hidden=!pan.hidden;paint();off=net.on('chat/'+k,v=>{L=sorted(v);paint()},()=>{})}}}
