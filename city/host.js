import {ZONES,TILES,TOPICS,BOTS,SAMPLES,DEF,isTopic} from './data.js';import {$,el,fill,preload,mmss,pic,stick,hash,uid,shuffle,ago,note,sfx,mem} from './ui.js';import {store,norm,FRESH} from './model.js';import {createWorld,wait} from './world.js';
export async function host(net,{link='',demo=false,onDemo,exit}={}){
 document.body.className='host';let S=null,here={},A={},pw={},W=null,busy=false,live=false,got={},hideCard=0,Q={},QK={},dl=null;preload(BOTS.map(b=>b[0]));const lastFx={};
 const leave=(t,c='')=>typeof exit==='string'?el('a.btn'+c,{href:exit,target:'_blank',rel:'noopener'},t):el('button.btn'+c,{onclick:exit},t);
 $('app').replaceChildren(el('canvas',{id:'cv'}),el('div.logo',{},el('h1',{},el('span',{},'AI Avenger++'),'Space Station'),demo?el('p',{},'โหมดซ้อม ผู้เล่นจำลอง'):null),
  el('aside.panel',{id:'side'}),el('section',{id:'stage',hidden:true}),el('div',{id:'fly'}),el('div.dock',{},demo?leave('เล่นจริง','.gold'):null,el('button',{id:'b1'},'คลัง'),el('button',{id:'b4'},'ทีม'),el('button',{id:'b5'},'คำถาม'),el('button',{id:'b2'},'ตั้งค่า'),el('button',{id:'b3'},sfx.on?'ปิดเสียง':'เปิดเสียง')),
  el('button.go',{id:'go',disabled:true},'กำลังโหลดสถานี'),el('dialog',{id:'dlg'}));
 const M=store(net,k=>{if(k==='error')return note('เชื่อมต่อฐานข้อมูลไม่ได้');ready(k);if(k==='cfg')W?.relabel();soon()});
 const fail=e=>{console.error(e);note('บันทึกไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง')};
 const save=()=>net.set('live',{...S,at:net.now()}).catch(fail),k=()=>S.sid+':'+S.r,act=p=>A[p]?.k===k()?A[p]:{};
 const roster=()=>Object.entries(M.roster).map(([id,n])=>({id,n})),joined=()=>roster().filter(x=>here[x.id]),team=t=>joined().filter(x=>S.tm[x.id]===t),mine=t=>roster().filter(x=>S.tm[x.id]===t);
 const col=t=>BOTS[t][2],held=c=>S.on&&['write','stage'].includes(S.ph)&&c.s===S.sid&&c.r===S.r;
 const stars=()=>{const v=Array.from({length:S.n},(_,t)=>S.bon[t]||0);M.list(c=>c.s===S.sid).forEach(c=>{const t=S.tm[c.p];if(t!=null)v[t]+=1+M.wants(c.id)});return v};
 const reps=()=>Array.from({length:S.n},(_,t)=>{const m=mine(t).filter(x=>act(x.id).cid&&M.cases[act(x.id).cid]);if(!m.length)return null;const v=m.map(x=>mine(t).filter(y=>act(y.id).like===x.id).length),b=v.indexOf(Math.max(...v));return{t,cid:act(m[b].id).cid,p:m[b].id}}).filter(Boolean);
 function city(pop){if(!W)return;const P=M.points(held);TOPICS.forEach(i=>{const old=city.v?.[i];W.setTile(i,P[i].n,P[i].p,pop&&old&&(old.n!==P[i].n||old.p!==P[i].p))});const ch=city.v&&TOPICS.filter(i=>city.v[i].n!==P[i].n||city.v[i].p!==P[i].p);city.v=P;return ch}

 const step={
  idle:()=>['เปิดห้องสด',async()=>{S={...S,...FRESH(),sz:S.sz,mn:S.mn,st:S.st,qn:S.qn,qt:S.qt,on:1,ph:'lobby',sid:uid()};await Promise.all([net.del('act'),net.del('pw'),net.del('mv')]);W.plaza()}],
  lobby:()=>['สุ่มทีม',async()=>{const j=shuffle(joined()),n=Math.max(1,Math.min(8,Math.round(j.length/S.sz)));S.n=n;S.tm={};j.forEach((x,i)=>S.tm[x.id]=i%n);S.pos=Array(n).fill(0);S.bon=Array(n).fill(0);S.ph='team';sfx.play('go')},!joined().length],
  team:()=>['เริ่มรอบแรก',next],
  roll:()=>['ทอยทุกทีม',roll],
  move:()=>['กำลังเดิน',null,1],
  write:()=>{const n=joined().filter(x=>act(x.id).cid).length;return['ขึ้นเวทีแบ่งปัน',async()=>{S.so=reps();if(!S.so.length){S.ph='grow';return}S.ph='stage';S.si=0;S.end=net.now()+S.st*1e3;sfx.play('go')},!n]},
  stage:()=>[S.si<S.so.length-1?'ทีมถัดไป':'ดูสถานีโต',async()=>{if(S.si<S.so.length-1){S.si++;S.end=net.now()+S.st*1e3;sfx.play('go')}else{const w=S.so.map(o=>M.wants(o.cid)),m=Math.max(...w);S.win=m>0?S.so.filter((o,i)=>w[i]===m).map(o=>o.t):[];S.ph='grow';sfx.play('win')}}],
  grow:()=>{const c=S.pos.find(p=>p===6||p===12);if(c&&S.did!==S.r)return[c===6?'แข่งชาร์จพลัง':'เล่นจริงหรือมั่ว',c===6?charge:quiz];return['รอบต่อไป',next]},
  game:()=>S.g?.k==='quiz'?(S.g.show?[S.g.i<S.g.q.length-1?'ข้อต่อไป':'ดูผล',async()=>{if(S.g.i<S.g.q.length-1){S.g.i++;S.g.show=0;S.g.x=null;S.g.end=net.now()+S.qt*1e3}else endGame()}]:['เฉลย',async()=>reveal()]):['กำลังชาร์จ',null,1],
  gres:()=>['รอบต่อไป',next],end:()=>['ปิดห้องสด',async()=>{S={...S,on:0,ph:'idle'};W.overview()}]};
 async function next(){S.r++;S.ph='roll';S.win=[];S.so=[];S.g=null;await net.del('act')}
 async function roll(){const from=[...S.pos];S.d=from.map(()=>[1+Math.random()*6|0,1+Math.random()*6|0]);S.pos=from.map((p,t)=>(p+S.d[t][0]+S.d[t][1])%24);S.ph='move';await save();draw();W.overview(700);await wait(700);await W.throwDice(from.map((_,t)=>t),S.d);await W.moveTeams(from,S.d);await wait(700);S.ph='write';S.end=net.now()+S.mn*6e4}
 async function charge(){await net.del('pw');pw={};S.did=S.r;S.ph='game';S.g={k:'charge',st:net.now()+4e3,end:net.now()+19e3};sfx.play('go')}
 const qs=()=>Object.entries(Q).map(([id,q])=>({id,...q})).filter(q=>q.q).sort((a,b)=>(a.o||0)-(b.o||0));
 async function quiz(){const L=qs().sort((a,b)=>(a.used||0)-(b.used||0)||(a.o||0)-(b.o||0)).slice(0,S.qn);if(!L.length){quizEdit();note('ใส่คำถามก่อน แล้วกดเล่นได้เลย');return}
  L.forEach(q=>QK[q.id]=q);S.did=S.r;S.ph='game';S.g={k:'quiz',q:L.map(q=>({i:q.id,q:q.q})),A:[],i:0,show:0,end:net.now()+S.qt*1e3};sfx.play('go')}
 function reveal(){const id=S.g.q[S.g.i].i,q=Q[id]||QK[id]||{};(S.g.A??=[])[S.g.i]=q.a?1:0;S.g.x=q.x||null;S.g.show=1;if(Q[id])net.set(`quiz/${id}/used`,net.now()).catch(()=>{});sfx.play('ding')}
 function gscore(){if(S.g.k==='charge')return Array.from({length:S.n},(_,t)=>{const m=team(t);return m.length?m.reduce((a,x)=>a+(pw[x.id]||0),0)/m.length:0});return Array.from({length:S.n},(_,t)=>{const m=mine(t).filter(x=>act(x.id).z);let ok=0,all=0;m.forEach(x=>S.g.q.forEach((q,i)=>{const a=act(x.id).z?.[i];if(a!=null){all++;if(+a===S.g.A?.[i])ok++}}));return all?ok/(m.length*S.g.q.length)*100:0})}
 function endGame(){const v=gscore(),o=v.map((x,t)=>[x,t]).sort((a,b)=>b[0]-a[0]);S.g.res=v.map(x=>Math.round(x));o.forEach(([x,t],i)=>{if(x>0)S.bon[t]=(S.bon[t]||0)+([5,3,2][i]||1)});S.win=o[0]?.[0]>0?[o[0][1]]:[];S.ph='gres';sfx.play('win')}
 async function go(f){if(busy||!f)return;sfx.start();busy=true;$('go').disabled=true;try{await f();await save()}catch(e){fail(e)}busy=false;enter();draw()}
 $('go').onclick=()=>go(step[S.ph]()[1]);

 /* camera and actors follow the phase */
 let lastEnter='';function enter(){if(!W||!live)return;const e=[S.ph,S.r,S.si,S.sid].join();if(e===lastEnter)return;lastEnter=e;const plaza=['lobby','end'].includes(S.ph);W.showCrowd(plaza);W.showTeams(!plaza&&S.on);
  if(S.on&&S.n)W.setTeams(Array.from({length:S.n},(_,t)=>t),S.pos);else W.setTeams([],[]);
  if(plaza)W.plaza();else if(S.ph==='stage'){const o=S.so[S.si],c=M.cases[o.cid];if(c){W.present(o.t,c.t);W.focus(c.t);W.cheer(o.t,3500)}}else if(S.ph!=='move')W.overview();if(S.ph!=='stage')W.present(null);
  if(S.ph==='grow'){setTimeout(()=>{const ch=city(true)||[];if(ch.length)sfx.play('grow')},900);S.win.forEach(t=>setTimeout(()=>W.cheer(t,4000),900))}if(S.ph==='gres'||S.ph==='end')W.party()}

 /* side panel */
 const qr=(()=>{let n;return()=>{if(n)return n;if(!link)return null;const q=qrcode(0,'M');q.addData(link);q.make();const c=q.getModuleCount();let d='';for(let y=0;y<c;y++)for(let x=0;x<c;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox',`-2 -2 ${c+4} ${c+4}`);s.setAttribute('role','img');s.setAttribute('aria-label','QR สำหรับเข้าเล่น');p.setAttribute('d',d);p.setAttribute('fill','#221a5e');s.append(p);return n=el('div.qr',{},s)}})();
 const copy=async()=>{try{await navigator.clipboard.writeText(link);note('คัดลอกลิงก์แล้ว วางในแชต Teams ได้เลย')}catch(e){const d=$('dlg');dl=null;d.className='';d.replaceChildren(el('h2',{},'ลิงก์ผู้เล่น'),el('textarea',{readOnly:true,rows:3,value:link}),el('button',{onclick:()=>d.close()},'ปิด'));d.showModal()}};
 const clk=el('p.clock',{id:'clock'}),done=x=>{const a=act(x.id);return S.ph==='roll'?!!a.roll:S.ph==='write'?!!a.cid:S.ph==='game'&&S.g.k==='quiz'?a.z?.[S.g.i]!=null:null};
 function side(){const j=joined(),box=$('side');
  if(['idle','lobby'].includes(S.ph)){const idle=S.ph==='idle';let t,mid;
   if(idle){const P=M.list(),since=S.last||0,nw=P.filter(c=>(c.at||0)>since),us=Object.entries(M.used).flatMap(([c,o])=>Object.entries(o||{}).map(([p,u])=>({c,p,...u}))).sort((a,b)=>b.at-a.at);
    t=!roster().length?'เริ่มจากกด "ใส่รายชื่อ"':P.length?`${P.length} เรื่องในสถานี`+(since?` ใหม่ตั้งแต่ครั้งก่อน ${nw.length}`:''):'ยังไม่มีเรื่องในสถานี เปิดห้องสดเพื่อเริ่มสร้าง';
    mid=[us.length?el('h3',{},'เพื่อนเอาไปใช้แล้ว'):null,us.slice(0,4).map(u=>el('div.mini',{data:{key:u.c+u.p}},pic(BOTS[M.bot(u.p)][0],'happy'),el('p',{},el('b',{},M.name(u.p)),` ใช้เรื่อง "${M.cases[u.c]?.w||''}"`,u.note?el('i',{},u.note):null)))]}
   else{t=j.length?`เข้ามาแล้ว ${j.length} คน`:roster().length?'รอเพื่อนสแกนเข้ามา':'ยังไม่มีรายชื่อ กด "ใส่รายชื่อ" ก่อน';mid=j.map(x=>el('span',{data:{key:x.id},style:{'--t':col(M.bot(x.id))}},x.n))}
   return fill(box,el('h2',{},idle?'สถานีของเรา':'สแกนแล้วเลือกชื่อ'),demo?null:qr(),el('p.mid',{},t),el('div.fill'+(idle?'':'.names'),{},mid),demo?leave('ไปหน้าเล่นจริง'):el('div.row',{},el('button',{onclick:copy},'คัดลอกลิงก์ผู้เล่น'),el('button',{onclick:settings},'ใส่รายชื่อ')),demo||!onDemo?null:el('button.quiet',{onclick:()=>onDemo()},'ลองซ้อมด้วยผู้เล่นจำลอง 40 คน'))}
  const v=stars(),title={team:'ทีมของวันนี้',roll:'เขย่ามือถือเพื่อชาร์จ',move:'ออกเดินทาง',write:'ช่วงเล่าเรื่อง',stage:'เวทีแบ่งปัน',grow:'สถานีโตขึ้นแล้ว',game:S.g?.k==='quiz'?'จริงหรือมั่ว':'แข่งชาร์จพลัง',gres:'ผลการแข่งขัน',end:'ขอบคุณทุกทีม'}[S.ph],after=['grow','gres'].includes(S.ph);
  const ord=Array.from({length:S.n},(_,t)=>t);if(after||S.ph==='end')ord.sort((a,b)=>v[b]-v[a]);
  fill(box,el('h2',{},title),S.ph==='write'||S.ph==='stage'||(S.ph==='game'&&S.g.k==='quiz'&&!S.g.show)?clk:null,
   el('div.teams',{},ord.map(t=>{const m=team(t),all=mine(t),ok=m.filter(done).length,p=S.pos[t],lead=S.ph==='stage'&&S.so[S.si]?.t===t;let sub='',f=0;const bar=w=>{sub=`${w} ${ok}/${m.length}`;f=m.length?ok/m.length:0};
    if(S.ph==='team'||S.ph==='end')sub=m.length+' คน';if(S.ph==='roll')bar('พร้อม');if(S.ph==='move')sub=`ทอยได้ ${S.d[t][0]+S.d[t][1]}`;if(S.ph==='write')bar('ส่งแล้ว');
    if(S.ph==='stage'){const i=S.so.findIndex(o=>o.t===t);sub=i<0?'ยังไม่ส่ง':lead?'กำลังเล่า':i<S.si?`${M.wants(S.so[i].cid)} คนอยากใช้`:'รอขึ้นเวที'}
    if(S.ph==='grow')sub=TILES[p][1];if(S.ph==='game'){if(S.g.k==='quiz')bar('ตอบแล้ว');else sub='กำลังเขย่า'}if(S.ph==='gres')sub=S.g.k==='quiz'?`ถูก ${S.g.res?.[t]??0}%`:`พลัง ${S.g.res?.[t]??0}`;
    const tel=S.ph==='stage'&&lead?S.so[S.si].p:null,win=S.win.includes(t);
    return el('button.team'+(lead?'.lead':'')+(win&&after?'.win':''),{data:{key:'t'+t},title:'ดูสมาชิกทุกทีม',onclick:teams,style:{'--t':col(t),'--f':(f*100|0)+'%'}},pic(BOTS[t][0],win&&(after||S.ph==='end')?'happy':'open'),
     el('span.tx',{},el('span.t1',{},el('b',{},'ทีม'+BOTS[t][1]),el('em',{},sub),el('strong',{title:'ดาวของทีม'},stick('star'),String(v[t]))),el('span.nm'+(['roll','write'].includes(S.ph)||S.ph==='game'&&S.g.k==='quiz'||S.ph==='stage'?'.st8':''),{},all.map(x=>{const d=done(x);return el('i'+(!here[x.id]?'.off':d||tel===x.id?'.did':d===false?'.no':''),{data:{key:x.id}},x.n)}))))})),
   after?el('div.row',{},el('button',{onclick:()=>go(charge)},'แข่งชาร์จพลัง'),el('button',{onclick:()=>go(quiz)},'จริงหรือมั่ว'),step[S.ph]()[0]!=='รอบต่อไป'?el('button',{onclick:()=>go(next)},'รอบต่อไป'):null,el('button',{onclick:()=>go(async()=>{S.ph='end';S.last=net.now();sfx.play('win')})},'จบกิจกรรม')):null)}

 /* centre stage */
 let stKey='';
 function stage(){const o=$('stage'),kk=[S.ph,S.r,S.si,S.g?.k,S.g?.i,S.g?.show,S.sid].join();const show=['team','write','stage','game','gres','end'].includes(S.ph);o.hidden=!show;if(!show){stKey='';return}
  if(hideCard===kk){if(stKey!=='h'+kk){stKey='h'+kk;o.className='min';o.replaceChildren(el('button.pill',{onclick:()=>{hideCard=0;stage()}},'แสดงการ์ด'))}return}
  const tuck=el('button.pill',{onclick:()=>{hideCard=kk;stage()}},'ซ่อนการ์ด ดูกระดาน');
  if(S.ph==='team'){if(stKey!==kk){stKey=kk;o.className='team0';o.replaceChildren(el('div.cards.n'+S.n),tuck)}fill(o.firstChild,...S.pos.map((_,t)=>el('article',{data:{key:'c'+t},style:{'--t':col(t)}},el('header',{},pic(BOTS[t][0],'happy'),el('b',{},'ทีม'+BOTS[t][1]),el('small',{},mine(t).length+' คน')),el('div.ppl',{},mine(t).map(x=>el('span'+(here[x.id]?'':'.off'),{data:{key:x.id}},x.n))))));return}
  if(stKey!==kk){stKey=kk;const was=o.className;o.className=S.ph;let c=[];
   if(S.ph==='write')c=[el('div.cards.n'+S.n,{},S.pos.map((p,t)=>{const z=isTopic(p)?ZONES[TILES[p][0]]:null;return el('article',{style:{'--t':col(t),'--z':z?z.c:'#3d3aa8'}},el('header',{},pic(BOTS[t][0]),el('b',{},'ทีม'+BOTS[t][1])),el('h3',{},TILES[p][1]),el('p',{},TILES[p][2]))})),el('p.hint',{},'ข้อความบนช่องเป็นแค่ตัวชวนคิด เล่าเรื่องไหนก็ได้'),tuck];
   if(S.ph==='stage'){const q=S.so[S.si],u=M.cases[q.cid],z=ZONES[TILES[u.t][0]];c=[el('article.show',{style:{'--t':col(q.t),'--z':z.c}},el('div.who',{},pic(BOTS[q.t][0],'happy'),el('b',{},M.name(q.p)),el('small',{},'ทีม'+BOTS[q.t][1])),el('div.txt',{},el('span.chip',{},TILES[u.t][1]),el('h3',{},u.w),u.h?el('p',{},u.h):null,u.e?el('p',{},el('b',{},'ผลที่ได้ '),u.e):null),el('div.want',{},el('strong',{id:'wn'},'0'),el('span',{},'คนอยาก\nเอาไปใช้')))]}
   if(S.ph==='game'&&S.g.k==='charge')c=[el('div.race',{},el('h3',{id:'rh'},'เตรียมเขย่ามือถือ'),el('div.lanes',{},Array.from({length:S.n},(_,t)=>el('div.lane',{style:{'--t':col(t)}},el('span',{id:'ln'+t},pic(BOTS[t][0],'happy')),el('b',{},BOTS[t][1])))))];
   if(S.ph==='game'&&S.g.k==='quiz'){const q=S.g.q[S.g.i],a=S.g.A?.[S.g.i];c=[el('div.quiz'+(S.g.show?a?'.yes':'.no':''),{},el('p.chip',{},`ข้อ ${S.g.i+1} จาก ${S.g.q.length}`),el('h3',{},q.q),S.g.show?el('div.ans',{},el('b',{},a?'จริง':'มั่ว'),S.g.x?el('p',{},S.g.x):null):null,el('div.split',{},el('span.a',{id:'qa'},'จริง'),el('span.b',{id:'qb'},'มั่ว')))]}
   if(S.ph==='gres'){const t=S.win[0];c=t==null?[]:[el('div.bye',{style:{'--t':col(t)}},pic(BOTS[t][0],'happy'),el('h3',{},`ทีม${BOTS[t][1]} ชนะ`),el('p',{},'ดาวโบนัสเข้าทีมแล้ว'))]}
   if(S.ph==='end'){const L=M.list(u=>u.s===S.sid).sort((a,b)=>M.wants(b.id)-M.wants(a.id));c=[el('div.bye.wide',{},el('h3',{},`วันนี้เราได้ ${L.length} เรื่องใหม่`),el('ol',{},L.slice(0,3).map(u=>el('li',{},el('b',{},u.w),el('small',{},`${M.name(u.p)} · ${M.wants(u.id)} คนอยากเอาไปใช้`)))),el('p',{},'เปิดลิงก์เดิมบนมือถือได้ทุกวัน เพื่ออ่าน ลองใช้ และส่งเรื่องเพิ่ม'))]}
   // the answer appears on the same card, so the card never blinks
   if(was==='game'&&S.ph==='game'&&S.g.k==='quiz')fill(o,...c);else o.replaceChildren(...c)}
  if(S.ph==='stage'){const n=M.wants(S.so[S.si].cid),e=$('wn');if(e&&e.textContent!==String(n)){e.textContent=n;e.animate?.([{scale:1.5},{scale:1}],{duration:320,easing:'ease-out'});if(n)sfx.play('pop')}}
  if(S.ph==='game'&&S.g.k==='quiz'){let a=0,b=0;joined().forEach(x=>{const z=act(x.id).z?.[S.g.i];if(z!=null)+z?a++:b++});if($('qa')){$('qa').textContent=S.g.show?`จริง ${a} คน`:'จริง';$('qb').textContent=S.g.show?`มั่ว ${b} คน`:'มั่ว';$('qa').style.flexGrow=S.g.show?a+.6:1;$('qb').style.flexGrow=S.g.show?b+.6:1}}}

 /* stickers from phones float over the city */
 function float(e,x,y){const s=stick(e);s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--dx',(Math.random()-.5)*160+'px');s.style.setProperty('--r',(Math.random()-.5)*50+'deg');$('fly').append(s);setTimeout(()=>s.remove(),2300);if($('fly').childElementCount>90)$('fly').firstChild.remove()}
 net.on('fx',v=>{for(const p in v||{}){const f=v[p];if(!f||lastFx[p]===f.n)continue;const first=!(p in lastFx);lastFx[p]=f.n;if(first&&net.now()-(f.at||0)>4000||!W||!S)continue;let q=null;if(['lobby','end'].includes(S.ph))q=W.poke(p,f.e);else if(S.tm[p]!=null&&!['move'].includes(S.ph))q=W.pokeTeam(S.tm[p],f.e);if(f.e==='jump')continue;const w=$('cv').clientWidth;if(S.ph==='stage'||!q||q[2]>1)q=[w*(.12+Math.random()*.76),innerHeight*.6];float(f.e,q[0],q[1])}});
 net.on('mv',v=>{for(const p in v||{})W?.drive(p,v[p])});net.on('pw',v=>{pw=v||{}});
 net.on('here',v=>{here=v||{};ready('here');soon()});net.on('act',v=>{A=v||{};ready('act');soon()});
 net.on('quiz',v=>{Q=v||{};ready('quiz');if(dl&&$('dlg').open)dl()});
 net.on('live',v=>{if(got.live)return;S=norm(v);if(S.ph==='game'&&S.g?.k==='quiz'&&!S.g.q?.[0]?.q)S.ph='grow';if(S.ph==='move'){S.ph='write';S.end=net.now()+S.mn*6e4}ready('live')});
 function ready(x){got[x]=1;if(!live&&['live','here','act','cfg','quiz','cases','want','used','roster','people'].every(q=>got[q])){live=true;boot()}}
 const boot=()=>{if(!live||!W)return;city(false);enter();draw()};
 let dt=0,cT=0;const soon=()=>{if(!dt)dt=setTimeout(()=>{dt=0;draw();if(live&&W&&S.ph!=='move'&&net.now()>cT){const c=city(true);if(c?.length&&S.ph!=='idle')sfx.play('grow')}},110)};
 let auto='';function draw(){if(!live||!S)return;
  if(S.on&&S.n&&!['lobby','idle'].includes(S.ph)&&!busy){const late=joined().filter(x=>S.tm[x.id]==null);if(late.length){late.forEach(x=>{const c=Array.from({length:S.n},(_,t)=>mine(t).length);S.tm[x.id]=c.indexOf(Math.min(...c))});save()}}
  if(W&&['lobby','end'].includes(S.ph))W.setCrowd(joined().map(x=>({id:x.id,name:x.n,bot:S.ph==='end'&&S.tm[x.id]!=null?S.tm[x.id]:M.bot(x.id)})));
  side();stage();if(dl===people&&$('dlg').open)dl();const[t,f,off]=step[S.ph]();if(W){if(!busy||S.ph==='move'){$('go').textContent=t;$('go').disabled=busy||!!off}}
  if(S.ph==='roll'&&!busy&&joined().length&&joined().filter(x=>S.tm[x.id]!=null).every(x=>act(x.id).roll)&&auto!==k()){auto=k();setTimeout(()=>S.ph==='roll'&&go(roll),900)}}
 let lt=-1;setInterval(()=>{if(!live||!S)return;const c=$('clock'),l=Math.max(0,Math.ceil((S.ph==='game'?S.g?.end:S.end)-net.now())/1e3|0);if(c){c.textContent=l?mmss(l):'หมดเวลา';c.classList.toggle('late',l<11);if(l<6&&l!==lt&&l)sfx.play('tick');lt=l}
  if(S.ph==='write'&&!l&&!busy)$('go').disabled=!joined().some(x=>act(x.id).cid);
  if(S.ph==='game'&&!busy){if(S.g.k==='charge'){const n=net.now(),h=$('rh');if(h)h.textContent=n<S.g.st?`อีก ${Math.ceil((S.g.st-n)/1e3)}`:n<S.g.end?`เขย่า! ${Math.ceil((S.g.end-n)/1e3)}`:'หมดเวลา';const gs=gscore(),mx=Math.max(70,...gs);gs.forEach((v,t)=>{const e=$('ln'+t);if(e)e.style.bottom=v/mx*62+'%'});if(n>S.g.end+700)go(async()=>endGame())}
   else if(!S.g.show&&(net.now()>S.g.end||joined().length&&joined().every(x=>act(x.id).z?.[S.g.i]!=null)))go(async()=>reveal())}},200);

 /* dialogs: library, tiles, teams, questions, settings */
 const row=c=>el('li',{data:{key:c.id},style:{'--z':ZONES[TILES[c.t][0]].c}},el('span.chip',{},TILES[c.t][1]),el('h3',{},c.w),c.h?el('p',{},c.h):null,c.e?el('p',{},el('b',{},'ผลที่ได้ '),c.e):null,el('small',{},`${M.name(c.p)} · ${ago(c.at,net.now())} · ${M.wants(c.id)} คนอยากลอง · ${M.uses(c.id)} คนใช้แล้ว`),demo?null:el('button.x',{title:'ลบเรื่องนี้',onclick:e=>{const b=e.target;if(b.textContent==='ลบ'){b.textContent='ยืนยันลบ';return}net.update('',{['cases/'+c.id]:null,['want/'+c.id]:null,['used/'+c.id]:null}).then(()=>b.closest('li').remove()).catch(fail)}},'ลบ'));
 const shut=()=>el('button',{onclick:()=>$('dlg').close()},'ปิด'),box=(cls,...k)=>{const d=$('dlg');dl=null;d.className=cls;d.replaceChildren(...k.flat(2).filter(Boolean));if(!d.open)d.showModal();d.scrollTop=0;return d};
 const open=(title,list,extra)=>box('big',el('header',{},el('h2',{},title),shut()),extra,list.length?el('ul.lib',{},list.map(row)):el('p.none',{},'ยังไม่มีเรื่องตรงนี้ เปิดลิงก์บนมือถือแล้วส่งเป็นคนแรกได้เลย'));
 let filt=-1,sort=0;function library(){const L=M.list(c=>filt<0||TILES[c.t][0]===filt);if(sort)L.sort((a,b)=>M.uses(b.id)*3+M.wants(b.id)-M.uses(a.id)*3-M.wants(a.id));open('คลังเรื่องที่แบ่งปัน',L,el('div.tabs',{},[['ทั้งหมด',-1],...ZONES.map((z,i)=>[z.n,i])].map(([n,i])=>el('button',{ariaPressed:String(filt===i),onclick:()=>{filt=i;library()}},n)),el('button',{ariaPressed:String(!!sort),onclick:()=>{sort=1-sort;library()}},'เรียงตามที่นิยม')))}
 const topic=i=>{if(!live)return;if(!isTopic(i))return note(TILES[i][1]);open(TILES[i][1],M.list(c=>c.t===i),el('p',{},TILES[i][2]))};
 // who is in which team, live, with a way to move people
 let mv=false;const people=()=>{const on=S.on&&S.n&&!['lobby','idle'].includes(S.ph),j=joined(),out=roster().filter(x=>on?S.tm[x.id]==null:!here[x.id]);
  fill($('dlg'),el('header',{},el('h2',{},on?`${S.n} ทีม ${Object.keys(S.tm).length} คน`:`เข้ามาแล้ว ${j.length} จาก ${roster().length} คน`),on?el('button',{ariaPressed:String(mv),onclick:()=>{mv=!mv;people()}},mv?'ย้ายเสร็จแล้ว':'ย้ายคน'):null,shut()),
   on?el('div.tms',{data:{key:'tms'}},Array.from({length:S.n},(_,t)=>el('section',{data:{key:'s'+t},style:{'--t':col(t)}},el('header',{},pic(BOTS[t][0]),el('b',{},'ทีม'+BOTS[t][1]),el('small',{},`อยู่ ${team(t).length}/${mine(t).length}`)),
    el('ul',{},mine(t).map(x=>el('li'+(here[x.id]?'':'.off'),{data:{key:x.id}},el('span',{},x.n),mv?el('select',{ariaLabel:'ย้าย '+x.n,onchange:e=>{S.tm[x.id]=+e.target.value;save();draw()}},Array.from({length:S.n},(_,q)=>el('option',{value:q,selected:q===t},BOTS[q][1]))):here[x.id]?null:el('small',{},'หลุดไป'))))))):
    el('div.names',{data:{key:'in'}},j.map(x=>el('span',{data:{key:x.id},style:{'--t':col(M.bot(x.id))}},x.n)),j.length?null:el('p.none',{},'ยังไม่มีใครเข้ามา ทีมจะขึ้นที่นี่หลังกด "สุ่มทีม"')),
   out.length?el('h3',{},`ยังไม่เข้า ${out.length} คน`):null,out.length?el('div.names.gone',{data:{key:'out'}},out.map(x=>el('span',{data:{key:x.id}},x.n))):null)};
 function teams(){if(!live)return;mv=false;box('big');dl=people;people()}
 // the facilitator's own questions
 const YES=/^(จริง|ถูก|ถูกต้อง|ใช่|true|t|yes|y|1)$/i,NO=/^(มั่ว|เท็จ|ผิด|ไม่จริง|ไม่ใช่|ไม่ถูก|false|f|no|n|0)$/i;
 function quizEdit(){if(!live)return;let a=1,ed=null;const q=el('textarea',{rows:2,maxLength:160,placeholder:'พิมพ์ประโยคให้ทีมทายว่าจริงหรือมั่ว'}),x=el('input',{maxLength:200,placeholder:'คำอธิบายตอนเฉลย (ไม่บังคับ)'}),add=el('button.main',{},'เพิ่มคำถาม'),list=el('ol.qs'),
   seg=el('div.seg',{},[['จริง',1],['มั่ว',0]].map(([n,v])=>el('button',{type:'button',data:{v},ariaPressed:String(v===a),onclick:()=>{a=v;mark()}},n))),mark=()=>[...seg.children].forEach(b=>b.ariaPressed=String(+b.dataset.v===a)),
   reset=()=>{ed=null;q.value=x.value='';add.textContent='เพิ่มคำถาม'},put=(id,o)=>net.set('quiz/'+id,o).catch(fail),sel=(o,k)=>el('select',{onchange:e=>{S[k]=+e.target.value;save()}},o.map(([v,l])=>el('option',{value:v,selected:v===S[k]},l)));
  add.onclick=()=>{const t=q.value.trim();if(t.length<4){note('พิมพ์คำถามก่อน');q.focus();return}const id=ed||uid(),old=Q[ed]||{};put(id,{q:t,a,x:x.value.trim()||null,o:old.o||net.now(),used:ed?old.used||null:null});reset();q.focus()};
  const paste=el('textarea',{rows:4,placeholder:'1 บรรทัดต่อ 1 ข้อ เช่น\nประโยคที่ให้ทาย | จริง | คำอธิบาย\nหรือคัดลอก 3 คอลัมน์จาก Excel มาวางได้เลย'});
  const many=el('details',{},el('summary',{},'ใส่ทีละหลายข้อ'),paste,el('button',{onclick:()=>{const bad=[],o={};let n=0;paste.value.split('\n').map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{const p=l.split(/\t|\|/).map(s=>s.trim()),v=YES.test(p[1]||'')?1:NO.test(p[1]||'')?0:null;if(v==null||p[0].length<4)return bad.push(l);n++;o[uid()+i]={q:p[0].slice(0,160),a:v,x:p.slice(2).join(' ').trim().slice(0,200)||null,o:net.now()+i}});if(n)net.update('quiz',o).catch(fail);paste.value=bad.join('\n');note(bad.length?`เพิ่ม ${n} ข้อ เหลือ ${bad.length} บรรทัดที่ยังไม่ได้บอกว่าจริงหรือมั่ว`:n?`เพิ่มแล้ว ${n} ข้อ`:'ยังไม่มีข้อความให้เพิ่ม')}},'เพิ่มทั้งหมด'));
  const head=el('h3'),eg=el('button',{onclick:()=>{const o={};SAMPLES.forEach((s,i)=>o[uid()+i]={q:s[0],a:s[1],x:s[2],o:net.now()+i});net.update('quiz',o).catch(fail)}},'ใส่ตัวอย่าง 10 ข้อไปแก้ต่อ'),play=el('button.main',{onclick:()=>{$('dlg').close();go(quiz)}},'เริ่มเล่นเลย');
  box('big',el('header',{},el('h2',{},'คำถามจริงหรือมั่ว'),shut()),el('div.qf',{},q,el('div.qr2',{},seg,x,add)),many,head,list,el('div.three',{},el('label',{},'เล่นครั้งละ',sel([[3,'3 ข้อ'],[5,'5 ข้อ'],[8,'8 ข้อ'],[10,'10 ข้อ']],'qn')),el('label',{},'เวลาตอบต่อข้อ',sel([[10,'10 วินาที'],[15,'15 วินาที'],[20,'20 วินาที'],[30,'30 วินาที'],[45,'45 วินาที']],'qt')),el('div',{},eg,play)));
  dl=()=>{const L=qs();head.textContent=L.length?`มี ${L.length} ข้อ ระบบหยิบข้อที่ยังไม่เคยเล่นก่อน`:'ยังไม่มีคำถาม';eg.hidden=!!L.length;play.hidden=!L.length||!['grow','gres'].includes(S.ph);
   fill(list,L.map(k=>el('li',{data:{key:k.id}},el('button.tf'+(k.a?'.y':'.n'),{title:'กดเพื่อสลับคำตอบ',onclick:()=>net.set(`quiz/${k.id}/a`,k.a?0:1).catch(fail)},k.a?'จริง':'มั่ว'),el('p',{},k.q,k.x?el('small',{},k.x):null,k.used?el('small.pl',{},'เล่นแล้ว'):null),el('button.quiet',{onclick:()=>{ed=k.id;a=k.a?1:0;q.value=k.q;x.value=k.x||'';mark();add.textContent='บันทึกการแก้ไข';q.focus()}},'แก้ไข'),el('button.quiet',{onclick:()=>{if(ed===k.id)reset();net.del('quiz/'+k.id).catch(fail)}},'ลบ'))))};dl()}
 // wording on the tiles
 function tileEdit(){const I={},inp=(k,v,n,l)=>I[k]=el('input',{value:v,maxLength:n,ariaLabel:l});
  box('big',el('header',{},el('h2',{},'ข้อความบนช่อง'),shut()),el('p',{},'เปลี่ยนได้ทุกเมื่อ เรื่องที่เพื่อนส่งไว้ยังอยู่ที่ช่องเดิม'),ZONES.map((z,i)=>el('fieldset',{style:{'--z':z.c}},el('label',{},'ชื่อโซน',inp('z'+i,z.n,18,'ชื่อโซน')),TOPICS.filter(t=>TILES[t][0]===i).map(t=>el('div.tl',{},inp(t+'n',TILES[t][1],20,'ชื่อช่อง'),inp(t+'q',TILES[t][2],100,'ประโยคชวนคุย'))))),
   el('div.row',{},el('button.main',{onclick:()=>{const o={};TOPICS.forEach(t=>{const n=I[t+'n'].value.trim(),q=I[t+'q'].value.trim(),e={};if(n&&n!==DEF.t[t][1])e.n=n;if(q&&q!==DEF.t[t][2])e.q=q;if(e.n||e.q)o[t]=e});ZONES.forEach((z,i)=>{const n=I['z'+i].value.trim();if(n&&n!==DEF.z[i])o['z'+i]={n}});net.set('cfg/tiles',Object.keys(o).length?o:null).then(()=>{note('เปลี่ยนข้อความแล้ว');$('dlg').close()}).catch(fail)}},'บันทึก'),el('button',{onclick:()=>{TOPICS.forEach(t=>{I[t+'n'].value=DEF.t[t][1];I[t+'q'].value=DEF.t[t][2]});ZONES.forEach((z,i)=>I['z'+i].value=DEF.z[i])}},'ใส่ข้อความตั้งต้น')))}
 function settings(){const ta=el('textarea',{id:'rs',rows:8,placeholder:'ใส่ 1 ชื่อต่อ 1 บรรทัด',value:roster().map(x=>x.n).join('\n')}),sel=(id,o,v)=>el('select',{id},o.map(([x,l])=>el('option',{value:x,selected:x===v},l)));
  const keep=async done=>{const L=[...new Set(ta.value.split('\n').map(x=>x.trim().slice(0,40)).filter(Boolean))].slice(0,120),o={};L.forEach(n=>o[hash(n)]=n);S.sz=+$('s1').value;S.mn=+$('s2').value;S.st=+$('s3').value;mem.set('ac-q',$('s4').value);W?.quality($('s4').value);if(done)d.close();try{await net.set('roster',o);await save();if(done)note('บันทึกแล้ว')}catch(e){fail(e)}};
  const d=box('',el('header',{},el('h2',{},'ตั้งค่า'),shut()),el('label',{htmlFor:'rs'},'รายชื่อผู้เล่น'),ta,el('div.three',{},el('label',{},'คนต่อทีม',sel('s1',[[3,'3 คน'],[4,'4 คน'],[5,'5 คน'],[6,'6 คน']],S.sz)),el('label',{},'เวลาเขียน',sel('s2',[[2,'2 นาที'],[3,'3 นาที'],[4,'4 นาที'],[6,'6 นาที'],[8,'8 นาที']],S.mn)),el('label',{},'เวลาบนเวที',sel('s3',[[30,'30 วินาที'],[45,'45 วินาที'],[60,'1 นาที'],[90,'1 นาทีครึ่ง']],S.st))),
   el('label',{},'ภาพบนเครื่องนี้',sel('s4',[['auto','อัตโนมัติ'],['sharp','คมชัดที่สุด'],['smooth','ลื่นที่สุด']],mem.get('ac-q')||'auto')),
   el('div.row',{},el('button.main',{onclick:()=>keep(1)},'บันทึก'),el('button',{onclick:()=>{keep();tileEdit()}},'แก้ข้อความบนช่อง'),el('button',{onclick:()=>{keep();quizEdit()}},'ใส่คำถามเกม')),
   S.on?el('button.quiet',{onclick:()=>{d.close();go(async()=>{S={...S,on:0,ph:'idle'}})}},'ปิดห้องสดตอนนี้'):null)}
 $('b1').onclick=library;$('b2').onclick=()=>live&&settings();$('b4').onclick=teams;$('b5').onclick=quizEdit;$('dlg').onclose=()=>dl=null;$('b3').onclick=()=>{sfx.start();$('b3').textContent=sfx.toggle()?'ปิดเสียง':'เปิดเสียง'};document.addEventListener('pointerdown',()=>sfx.start(),{once:true});
 try{W=await createWorld($('cv'),{quality:mem.get('ac-q')||'auto',onTile:topic,onLoad:p=>$('go').textContent=`กำลังโหลดสถานี ${p*100|0}%`});W.sound((a,b)=>sfx.play(a,b));self.__w=W;boot()}catch(e){console.error(e);$('go').textContent='เครื่องนี้แสดงภาพ 3D ไม่ได้'}
}
