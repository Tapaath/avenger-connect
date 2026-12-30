import {$,el,mem,hash} from './ui.js';import {localNet,fireNet} from './net.js';import {bots} from './rehearse.js';
// Address: #<city key> for players, #<city key>.<host word> for the big screen. The key is never stored in these files.
const DB='https://tw-live-translate-default-rtdb.asia-southeast1.firebasedatabase.app',here=location.origin+location.pathname;
const say=(h,p,...k)=>$('app').replaceChildren(el('main.ph.join',{},el('div.hero',{},el('img',{src:'a/p_cat_happy.webp',alt:''})),el('h1',{},h),el('p.mid',{},p),k));
const rehearse=async()=>{const{host}=await import('./host.js');const n=localNet();bots(n);host(n,{demo:true})};
async function start(){const m=location.hash.slice(1).match(/^([A-Za-z0-9_-]{20,64})(?:\.([A-Za-z0-9_-]{8,64}))?$/);
 if(self.claude||location.hash==='#rehearse')return rehearse();
 if(!m)return say('AI Avenger++ City','สแกน QR จากผู้จัด หรือเปิดลิงก์ที่ได้รับ',el('button.cta',{onclick:rehearse},'ลองเล่นด้วยผู้เล่นจำลอง'));
 let slow=setTimeout(()=>say('กำลังเชื่อมต่อ','ถ้านานเกินไป ลองเปลี่ยนจาก Wi-Fi เป็นเน็ตมือถือ'),9000);
 try{const net=await fireNet(DB,m[1]);if(!m[2]){const{phone}=await import('./phone.js');await net.get('live');clearTimeout(slow);return phone(net)}
  const w=await net.get('boss'),h=hash(m[2]);clearTimeout(slow);if(w&&w!==h)return say('ลิงก์ผู้จัดไม่ถูกต้อง','ใช้ลิงก์ผู้จัดล่าสุดที่บันทึกไว้');if(!w)await net.set('boss',h);const{host}=await import('./host.js');host(net,{link:here+'#'+m[1],onDemo:()=>open(here+'#rehearse','_blank')})}
 catch(e){clearTimeout(slow);console.error(e);say('เข้าเมืองไม่ได้',/permission/i.test(String(e))?'เมืองนี้ปิดรับการเชื่อมต่อแล้ว แจ้งผู้จัดให้เปิดอีกครั้ง':'เช็กอินเทอร์เน็ตแล้วรีเฟรชหน้านี้')}}
addEventListener('hashchange',()=>location.reload());start();
