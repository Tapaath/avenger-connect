// the blow of a surprise card on the big screen: red alert, the strike in the world, cracked glass, and the number that slams in
import {el} from './ui.js';
import {DECK} from './card.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),NS='http://www.w3.org/2000/svg';
const crack=([x,y],W,H)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('class','crack');let a='',b='';const n=11,R=Math.hypot(W,H)*.52,ring=[];for(let i=0;i<n;i++){let t=i/n*6.283+Math.random()*.4,px=x,py=y,d=`M${x} ${y}`;const L=R*(.35+Math.random()*.65);ring[i]=[];for(let k=1;k<=6;k++){t+=(Math.random()-.5)*.34;const q=L/6*(.7+k*.09);px+=Math.cos(t)*q;py+=Math.sin(t)*q;d+=`L${px|0} ${py|0}`;ring[i][k]=[px|0,py|0];if(k>1&&Math.random()<.5){const u=t+(Math.random()<.5?.7:-.7),z=q*(.5+Math.random());b+=`M${px|0} ${py|0}l${Math.cos(u)*z|0} ${Math.sin(u)*z|0}`}}a+=d}
 for(const k of[1,2,3])for(let i=0;i<n;i++)if(Math.random()<.72){const p=ring[i][k],q=ring[(i+1)%n][k];b+=`M${p}L${q}`}
 for(const[d,c]of[[a,'c1'],[b,'c2'],[a,'c3']]){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class',c);s.append(p)}return s};
const big=(id,n)=>{const c=DECK[id];return n?[(n>0?'+':'−')+Math.abs(n),'ดาว'+(c.pos?' และกลับฐานปล่อย':'')]:c.up>0?['+1 ขั้น','สถานีโตขึ้น']:c.up<0?['พังทั้งหลัง','สถานีหายไป']:c.sh?['ผ่านฟรี','1 ครั้ง']:c.pos?['กลับฐานปล่อย','']:['0','ดาวเท่าเดิม']};
export async function blow({W,sfx,stage,t,id,r}){const c=DECK[id],host=stage.parentElement,fx=el('div.fx'+(c.g?'.gold':''));host.append(fx);stage.classList.add('duel');
 if(!c.g){fx.append(el('div.alarm'));sfx.play('warn')}
 await W.aim(t,r.i);if(c.g)await wait(60);
 if(!c.g)sfx.play(id);const at=W.spotOf(t,r.i),done=W.strike(id,t,r.i);if(c.g){await done;sfx.play('good')}else await(c.pos?wait(700):done);
 const show=r.show();const b=fx.getBoundingClientRect(),p=W.project(at,.2),[x,y]=[Math.max(0,Math.min(b.width,p[0]-b.left)),Math.max(0,Math.min(b.height,p[1]-b.top))];
 fx.style.setProperty('--x',x+'px');fx.style.setProperty('--y',y+'px');fx.append(el('div.flash'));if(!c.g&&!matchMedia('(prefers-reduced-motion:reduce)').matches){fx.append(crack([x,y],b.width,b.height));stage.classList.add('quake')}
 const[v,w]=big(id,r.n);stage.append(el('div.slam'+(c.g?'.g':''),{},el('b',{style:{'--n':v.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g,'').length}},v),w?el('span',{},w):null));
 await wait(c.g?2700:2900);if(c.pos)await done;fx.classList.add('bye');if(!c.pos)await W.overview(700);fx.remove();stage.classList.remove('duel','quake')}
