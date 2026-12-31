// Content of the game. Tile wording can also be changed by the facilitator inside the game (Settings), without touching this file.
export const ZONES=[
 {n:'เล่าสู่กันฟัง',c:'#ff5f92',l:'#ffe3ec'},{n:'ลองแล้วรู้',c:'#1f97ee',l:'#dcf0ff'},{n:'ไอเดียฟุ้ง',c:'#f79400',l:'#fff1c9'},{n:'ส่งต่อ',c:'#7f5af0',l:'#ebe3ff'}];
// 24 tiles. A number is the tile's district; a string is a corner
export const TILES=[
['go','ฐานปล่อย','อยากเล่าอะไรก็เล่าได้เลย'],
[0,'เรื่องที่ภูมิใจ','เรื่องไหนที่นึกถึงแล้วแอบภูมิใจ'],
[0,'เล็กแต่เวิร์ก','เรื่องเล็กๆ อะไรที่ทำให้วันของคุณง่ายขึ้น'],
[0,'ครั้งแรกของฉัน','ครั้งแรกที่ลองเป็นอย่างไรบ้าง'],
[0,'ใช้จนติด','อะไรที่ใช้บ่อยจนขาดไม่ได้แล้ว'],
[0,'เล่าอะไรก็ได้','วันนี้อยากเล่าอะไรให้เพื่อนฟัง'],
['charge','แข่งชาร์จพลัง','อยากเล่าอะไรก็เล่าได้เลย'],
[1,'ลองแล้วเวิร์ก','ลองอะไรแล้วดีกว่าที่คิด'],
[1,'ลองแล้วไม่เวิร์ก','ไม่สำเร็จก็เล่าได้ เพื่อนจะได้รู้ไปด้วยกัน'],
[1,'ไม่คาดคิด','เคยเจออะไรที่ทำให้ร้องว้าวหรือร้องอ้าว'],
[1,'ทริคส่วนตัว','มีเคล็ดลับอะไรที่อยากบอกต่อ'],
[1,'เพิ่งค้นพบ','ช่วงนี้ไปเจออะไรใหม่มาบ้าง'],
['quiz','จริงหรือมั่ว','อยากเล่าอะไรก็เล่าได้เลย'],
[2,'ถ้าทำได้คงดี','มีอะไรที่อยากให้เกิดขึ้นจริงบ้าง'],
[2,'อยากลองต่อ','เรื่องไหนที่เล็งไว้ว่าจะลองเร็วๆ นี้'],
[2,'ไอเดียแปลกๆ','ไอเดียไหนที่ฟังดูแปลกแต่อยากลอง'],
[2,'ถามเพื่อน','มีเรื่องไหนที่อยากให้เพื่อนช่วยคิด'],
[2,'นอกเรื่องงาน','นอกเวลางานเอาไปใช้ทำอะไรสนุกๆ บ้าง'],
['warp','แวะกาแล็กซี','อยากเล่าอะไรก็เล่าได้เลย'],
[3,'ของฝากเพื่อน','อยากฝากอะไรให้เพื่อนเอากลับไปลอง'],
[3,'ใครๆ ก็ทำได้','เรื่องไหนที่คนเพิ่งเริ่มก็ทำตามได้'],
[3,'ต่อยอดเพื่อน','ได้ไอเดียจากใคร แล้วเอาไปทำอะไรต่อ'],
[3,'ชวนกันทำ','มีเรื่องไหนที่อยากหาเพื่อนทำด้วยกัน'],
[3,'ขอบคุณเพื่อน','อยากขอบคุณใคร เรื่องอะไร']];
// wording set by the facilitator goes over these defaults
export const DEF={t:TILES.map(t=>[...t]),z:ZONES.map(z=>z.n)};
export function applyCfg(c){const t=c?.tiles||{};TILES.forEach((x,i)=>{x[1]=t[i]?.n||DEF.t[i][1];x[2]=t[i]?.q||DEF.t[i][2]});ZONES.forEach((z,i)=>z.n=t['z'+i]?.n||DEF.z[i])}
// The star economy. Stories earn stars; stars buy tiles and buildings
// Prices follow the number of players (S.x, fixed when teams are drawn): a big room earns stars faster. Buildings are bought with stars only, on a tile the team already holds. The toll is everything that was put into the tile
export const BN=['','อาคารเล็ก','อาคารกลาง','อาคารใหญ่'];
export const ECON={s0:3,story:2,want:1,take:2},rateFor=n=>Math.max(1,Math.min(5,Math.round(n/8)));
export function setRate(x=1){if(ECON.x===x)return false;const b=[2,3,5].map(v=>v*x),p=2*x;Object.assign(ECON,{x,start:ECON.s0*x,go:2*x,home:x,price:p,build:b,toll:[p,p+b[0],p+b[0]+b[1],p+b[0]+b[1]+b[2]],mini:[5,3,2,1].map(v=>v*Math.ceil(x/2))});return true}
setRate(1);
export const TOPICS=TILES.map((t,i)=>i).filter(i=>typeof TILES[i][0]==='number');
export const BOTS=[['bunny','บันนี่','#ff5f92'],['cat','เหมียว','#1f9bf0'],['tv','ทีวี','#eba500'],['orb','ดาวน้อย','#1fb271'],['uni','ยูนิ','#8460f2'],['dj','ดีเจ','#f4622a'],['aqua','อควา','#0fa8a5'],['copter','คอปเตอร์','#4657d8']];
// Sample questions for rehearsal. A real game starts empty: the facilitator writes the questions.
export const SAMPLES=[['AI อาจอ้างแหล่งข้อมูลที่ไม่มีอยู่จริงได้',1,'เรียกว่าอาการหลอน ต้องเปิดแหล่งข้อมูลดูเองเสมอ'],['ถ้า AI ตอบด้วยน้ำเสียงมั่นใจ แปลว่าคำตอบถูก',0,'น้ำเสียงกับความถูกต้องเป็นคนละเรื่องกัน'],['ใส่ตัวอย่างผลลัพธ์ที่อยากได้ ช่วยให้คำตอบตรงขึ้น',1,'ตัวอย่างดีๆ 1 ชิ้นช่วยได้มากกว่าคำอธิบายยาวๆ'],['ถามคำถามเดิมซ้ำ AI จะตอบเหมือนเดิมทุกคำเสมอ',0,'คำตอบเปลี่ยนได้ทุกครั้ง งานสำคัญควรเก็บฉบับที่ใช้จริง'],['ใส่ข้อมูลลูกค้าใน AI ตัวไหนก็ได้ ถ้าลบแชตทีหลัง',0,'ใช้เฉพาะเครื่องมือที่บริษัทอนุมัติ และทำตามนโยบายข้อมูล'],['AI คิดเลขผิดได้ จึงควรตรวจตัวเลขก่อนใช้',1,'เทียบกับไฟล์ต้นฉบับหรือคำนวณซ้ำเสมอ'],['Prompt ยิ่งยาว คำตอบยิ่งดีเสมอ',0,'ความชัดเจนสำคัญกว่าความยาว'],['บอกว่าใครเป็นคนอ่าน ช่วยให้ AI ใช้ภาษาเหมาะกับงาน',1,'ระบุผู้อ่าน เป้าหมาย และรูปแบบที่ต้องการ'],['AI รู้ข่าวล่าสุดในบริษัทเราได้เอง ไม่ต้องให้ข้อมูล',0,'ต้องแนบไฟล์หรือเชื่อมแหล่งข้อมูลให้ก่อน'],['ให้ AI ตรวจงานตัวเอง แทนการตรวจโดยคนได้ทั้งหมด',0,'AI ช่วยหาจุดผิดได้ แต่คนต้องรับผิดชอบขั้นสุดท้าย']];
export const STICK=['love','star','bolt','wow','ha'];
// only for sessions played before buildings were bought with stars: their size came from the stories
// the steps rise with the number of players, so a big group does not reach the tallest building in one round
export const tier=(p,n=0)=>p>=Math.max(7,n*.5)?3:p>=Math.max(3,n*.2)?2:p>0?1:0;
export const isTopic=i=>typeof TILES[i][0]==='number';
