// How to play, in moving pictures filmed from the game itself. The big screen shows all of them at once, phones swipe through them one by one.
import {el,stick} from './ui.js';import {ECON,TILES} from './data.js';
const url=f=>new URL('a/'+f,import.meta.url).href;
const STEPS=[['roll','ทอยแล้วเดิน','ทุกคนในทีมเขย่ามือถือให้เต็ม แล้วหุ่นเดินไปตามแต้ม'],['share','เล่าเรื่องได้ดาว','เล่าตามหัวข้อบนพิกัด ยิ่งเพื่อนอยากเอาไปใช้ ยิ่งได้ดาวเพิ่ม'],['claim','ยึดพิกัด สร้างสถานี','จ่ายดาวยึดพิกัดที่ยืนอยู่ แล้วจ่ายเพิ่มเพื่อสร้างสถานี'],['toll','ตกพิกัดทีมอื่นต้องจ่าย','สถานียิ่งใหญ่ ค่าผ่านทางยิ่งแพง ดาวเข้าทีมเจ้าของ'],['card','การ์ดจักรวาล','ตกมุมนี้ได้เปิดการ์ด 1 ใบ มีทั้งโชคดีและโชคร้าย'],['galaxy','แวะกาแล็กซี','โดนหักดาว แล้วหยุดทุกอย่าง 1 รอบ'],['hole','ดาวหมด เจอหลุมดำ','พิกัดและสถานีหายหมด เริ่มใหม่ที่ฐานปล่อย'],['win','พิกัดมากที่สุดชนะ','จบเกมนับพิกัดก่อน ถ้าเท่ากันดูดาวที่เหลือ']];
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function clip(k){const v=el('video',{muted:true,loop:true,playsInline:true,preload:'none',poster:url(`how_${k}.jpg`),src:url(`how_${k}.mp4`),controls:still(),ariaHidden:'true'});for(const a of['muted','playsinline'])v.setAttribute(a,'');return v}
// only the pictures in view are moving
const watch=(root,at)=>{if(still())return;const o=new IntersectionObserver(L=>L.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{root:at,threshold:.55});root.querySelectorAll('video').forEach(v=>o.observe(v))};
const card=([k,t,d],i)=>el('li',{data:{i}},clip(k),el('div',{},el('b',{},el('i',{},String(i+1)),t),el('p',{},d)));
export function grid(){const g=el('ol.how',{},STEPS.map(card));requestAnimationFrame(()=>watch(g,null));return g}
export function swipe(){const g=el('ol.how.sw',{},STEPS.map(card)),dots=el('div.dots',{},STEPS.map((_,i)=>el('button',{type:'button',ariaLabel:'ภาพที่ '+(i+1),onclick:()=>to(i)}))),nx=el('button.cta',{type:'button',onclick:()=>{const i=at();i<STEPS.length-1?to(i+1):nx.closest('dialog')?.close()}}),at=()=>Math.round(g.scrollLeft/Math.max(1,g.firstChild.offsetWidth+12)),to=i=>g.scrollTo({left:g.children[i].offsetLeft-g.firstChild.offsetLeft,behavior:still()?'auto':'smooth'}),mark=()=>{const i=at();[...dots.children].forEach((b,j)=>b.ariaPressed=String(i===j));nx.textContent=i<STEPS.length-1?'ถัดไป':'เข้าใจแล้ว'};
 g.addEventListener('scroll',mark,{passive:true});mark();requestAnimationFrame(()=>watch(g,g));return el('div.swb',{},g,dots,nx)}
// the exact numbers of this round
export function numbers(r){const st=n=>el('b',{},n,stick('star'));return el('div.nums',{},
 el('p.aim',{},stick('flag'),'ทีมที่ยึดพิกัดได้มากที่สุดชนะ ถ้าเท่ากันดูดาวที่เหลือ'),
 el('h3',{},`ราคาในรอบที่ ${r||1} (แพงขึ้นทุกรอบ)`),el('table',{},el('tr',{},['','ใช้ดาว','ค่าผ่านทาง','ยึดต่อจากทีมอื่น'].map(x=>el('th',{},x))),['ยึดพิกัดว่าง','สร้างสถานีเล็ก','สร้างสถานีกลาง','สร้างสถานีใหญ่'].map((n,i)=>el('tr',{},el('td',{},n),el('td',{},String(i?ECON.build[i-1]:ECON.price)),el('td',{},String(ECON.toll[i])),el('td',{},String(ECON.toll[i]*ECON.take))))),
 el('h3',{},'ได้ดาวจาก'),el('ul.rl',{},[['เริ่มเกม',ECON.s0*ECON.x],['เล่า 1 เรื่อง',ECON.story],['เพื่อนทีมอื่นกดอยากเอาไปใช้ 1 คน',ECON.want],['เดินผ่านฐานปล่อย',ECON.go],['กลับมาตกพิกัดของตัวเอง',ECON.home],['มินิเกม ที่ 1 ถึง 3',ECON.mini.slice(0,3).join(', ')]].map(([a,b])=>el('li',{},a,st('+'+b)))),
 el('h3',{},'มุมกระดานทั้ง 4 ไม่ต้องเล่าเรื่อง'),el('ul.rl.cn4',{},[[0,`ผ่านหรือจอด รับ ${ECON.go} ดาว`],[6,'เปิดการ์ด 1 ใบ โชคดีหรือโชคร้าย'],[12,'ทุกทีมเล่นทายจริงหรือมั่วท้ายรอบ'],[18,`หัก ${ECON.warp} ดาว หยุดทุกอย่าง 1 รอบ`]].map(([i,t])=>el('li',{},el('b',{},TILES[i][1]),el('span',{},t)))),
 el('p.tip2',{},'ใช้ดาวได้เฉพาะพิกัดที่ทีมยืนอยู่ รอบละ 1 พิกัด ต้องยึดก่อนจึงสร้างได้ และสร้างจากเล็กไปใหญ่ ค่าผ่านทางเท่ากับดาวที่ลงไปกับพิกัดนั้นทั้งหมด หลังจ่ายต้องเหลืออย่างน้อย 1 ดาว'),
 el('p.tip2',{},'ถ้าเล่นไม่เกิน 6 ทีม กระดานจะสั้นลงเอง พิกัดที่มืดคือพิกัดที่ปิดในเกมนี้ หุ่นจะกระโดดข้ามไป'))}
