// การ์ดจักรวาล: the surprise card of the team that lands on its corner. Half of the deck helps, half of it hurts.
// Kind of effect: s = stars from the bank (times the price unit), half = half of all its stars, all = stars between this team and every other team (gift: about one tile price in total, fine: one and a half), up = one station one size up, or gone, sh = the next toll is free, pos = back to the launch base
import {el} from './ui.js';
export const DECK={
 meteor:{g:1,t:'ฝนดาวตก',d:'ดาวร่วงลงมาเต็มยาน',s:3},
 sat:{g:1,t:'ดาวเทียมหลงทาง',d:'ช่วยพากลับวงโคจร ได้รางวัลตอบแทน',s:2},
 gift:{g:1,t:'ของฝากจากต่างดาว',d:'ทุกทีมแบ่งดาวให้ทีมนี้',all:1},
 ship:{g:1,t:'ยานขนส่งแวะมา',d:'ต่อเติมสถานีให้ฟรี 1 ขั้น',up:1},
 shield:{g:1,t:'เกราะพลังงาน',d:'ตกพิกัดทีมอื่นครั้งหน้า ไม่ต้องจ่ายค่าผ่านทาง',sh:1},
 storm:{g:0,t:'พายุสุริยะ',d:'แผงพลังงานระเบิด ดาวหายไปครึ่งหนึ่ง',half:1},
 leak:{g:0,t:'ถังเชื้อเพลิงรั่ว',d:'ระเบิดกลางลาน ดาวกระเด็นหายไป',s:-3},
 park:{g:0,t:'ค่าจอดยาน',d:'จอดผิดที่ จ่ายค่าปรับให้ทุกทีม',all:-1},
 rock:{g:0,t:'อุกกาบาตชนสถานี',d:'สถานีของทีมพังทั้งหลัง',up:-9},
 worm:{g:0,t:'รูหนอน',d:'โดนดูดกลับฐานปล่อย ดาวหล่นหายระหว่างทาง',pos:1,s:-2}};
const url=n=>new URL('a/card_'+n+'.webp',import.meta.url).href+new URL(import.meta.url).search,art=n=>el('img.ci2',{src:url(n),alt:'',draggable:false});
// fetched a little after the page, so a card never opens without its picture
setTimeout(()=>['back',...Object.keys(DECK)].forEach(n=>{new Image().src=url(n)}),5000);
// what the card did, in one short label
export const gain=(id,n)=>{const c=DECK[id];return n?(n>0?'+':'−')+Math.abs(n)+' ดาว'+(c.pos?' กลับฐานปล่อย':''):c.up>0?'สถานีโตขึ้น 1 ขั้น':c.up<0?'สถานีพังทั้งหลัง':c.sh?'ผ่านฟรี 1 ครั้ง':c.pos?'กลับฐานปล่อย':'ดาวเท่าเดิม'};
const title=(small)=>el('span.bt',{},el('b',{},'การ์ดจักรวาล'),small?el('small',{},small):null);
export const back=(o={})=>el('button.sc.bk',{type:'button',...o},art('back'),title('แตะเพื่อเปิด'));
export const face=(id,n,where)=>{const k=DECK[id]?id:'meteor',c=DECK[k];return el('div.sc.fc'+(c.g?'.good':'.bad'),{},art(k),el('i',{},c.g?'โชคดี':'โชคร้าย'),el('div.ft',{},el('b',{},c.t),el('p',{},c.d+(where?` ที่ ${where}`:'')),el('strong',{},gain(k,n))))};
// the back turns away while the face turns in
export const flip=(id,n,where)=>el('div.flip'+((DECK[id]||DECK.meteor).g?'.fg':'.fb0'),{},el('span.ray'),el('div.sc.bk',{},art('back'),title()),face(id,n,where));
