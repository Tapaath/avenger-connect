import {$,el,mem,hash} from './ui.js';import {localNet,fireNet} from './net.js';import {bots} from './rehearse.js';
// Address: #<city key> for players, #<city key>.<host word> for the big screen. The key is never stored in these files.
const DB='https://tw-live-translate-default-rtdb.asia-southeast1.firebasedatabase.app',here=location.origin+location.pathname;
const say=(h,p,...k)=>$('app').replaceChildren(el('main.ph.join',{},el('div.hero',{},el('img',{src:'a/p_cat_happy.webp',alt:''})),el('h1',{},h),el('p.mid',{},p),k));
// This browser remembers the facilitator's own link (never stored in these files), so rehearsal can lead back to the real game
const SITE='https://tapaath.github.io/avenger-connect/space/',real=()=>{location.hash=mem.get('ac-host')||'host'};
const rehearse=async()=>{const{host}=await import('./host.js');const n=localNet();bots(n,Math.max(4,Math.min(40,+location.hash.slice(9)||40)));host(n,{demo:true,exit:self.claude?SITE+'#host':real})};
const lobby=msg=>{const h=mem.get('ac-host'),p=mem.get('ac-play');say('AI Avenger++ Space Station',msg||(h||p?'ยินดีต้อนรับกลับสู่อวกาศ':'สแกน QR จากผู้จัด หรือเปิดลิงก์ที่ได้รับ'),h?el('button.cta',{onclick:()=>location.hash=h},'เปิดจอผู้จัด'):null,p?el('button.cta',{onclick:()=>location.hash=p},'เข้าเล่นด้วยมือถือ'):null,el('button.quiet',{onclick:()=>location.hash='rehearse'},'ลองเล่นด้วยผู้เล่นจำลอง'))};
async function start(){const m=location.hash.slice(1).match(/^([A-Za-z0-9_-]{20,64})(?:\.([A-Za-z0-9_-]{8,64}))?$/);
 if(self.claude||/^#rehearse\d*$/.test(location.hash))return rehearse();
 if(location.hash==='#host'){const h=mem.get('ac-host');if(h)return real();return lobby('เปิดลิงก์ผู้จัดบนเครื่องนี้ 1 ครั้ง แล้วครั้งต่อไปปุ่มเล่นจริงจะพาเข้าได้เลย')}
 if(!m)return lobby();
 let slow=setTimeout(()=>say('กำลังเชื่อมต่อ','ถ้านานเกินไป ลองเปลี่ยนจาก Wi-Fi เป็นเน็ตมือถือ'),9000);
 try{const net=await fireNet(DB,m[1]);if(!m[2]){const{phone}=await import('./phone.js');await net.get('live');clearTimeout(slow);mem.set('ac-play',m[1]);return phone(net)}
  const w=await net.get('boss'),h=hash(m[2]);clearTimeout(slow);if(w&&w!==h)return say('ลิงก์ผู้จัดไม่ถูกต้อง','ใช้ลิงก์ผู้จัดล่าสุดที่บันทึกไว้');if(!w)await net.set('boss',h);mem.set('ac-host',m[0].replace(/^#/,''));const{host}=await import('./host.js');host(net,{link:here+'#'+m[1],onDemo:()=>location.hash='rehearse'})}
 catch(e){clearTimeout(slow);console.error(e);say('เข้าเกมไม่ได้',/permission/i.test(String(e))?'ห้องนี้ปิดรับการเชื่อมต่อแล้ว แจ้งผู้จัดให้เปิดอีกครั้ง':'เช็กอินเทอร์เน็ตแล้วรีเฟรชหน้านี้')}}
addEventListener('hashchange',()=>location.reload());start();
