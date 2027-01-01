/* joints and movement of the eight robots. Plain numbers only: each robot becomes 16 small matrices (3 rows of 4).
   Feet are placed first and the limbs follow, so a standing foot stays where it stands. Loose parts hang on springs. */
const S=Math.sin,C=Math.cos,PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hy=Math.hypot;
export const BN=16,B={body:0,head:1,armL:2,foreL:3,armR:4,foreR:5,legL:6,shinL:7,legR:8,shinR:9,exA:10,exA2:11,exB:12,exB2:13,tail:14,tail2:15};
// what each robot walks with. feet: the joint that carries it; stride and lift in its own size
export const KIND=[
 {k:'legs',foot:[.082,0,.012],st:.2,up:.055,arms:1,ears:1,tail:1,hip:.16,rate:1.25},
 {k:'legs',foot:[.116,0,.008],st:.23,up:.055,arms:1,ears:1,hip:.16,rate:1.05},
 {k:'uni',r:.166,arms:1,ant:1,hip:.166},
 {k:'paws',foot:[.275,0,.02],st:.34,up:.09,leaf:1,hip:.5,rate:.9},
 {k:'duo',r:.168,w:.285,arms:1,mitt:1,ant:1,hip:.17},
 {k:'legs',foot:[.108,0,0],st:.24,up:.07,hip:.25,rate:1.2},
 {k:'track',r:.16,w:.335,ears:1,hip:.1},
 {k:'paws',foot:[.305,0,.01],st:.32,up:.08,hip:.42,rate:.85}];
/* 3x4 matrices in flat arrays */
const TM=new Float64Array(12),M=()=>new Float64Array(12),mul=(o,a,b)=>{if(o===b){TM.set(b);b=TM}for(let r=0;r<3;r++){const i=r*4,x=a[i],y=a[i+1],z=a[i+2];const p=x*b[0]+y*b[4]+z*b[8],q=x*b[1]+y*b[5]+z*b[9],s=x*b[2]+y*b[6]+z*b[10],t=x*b[3]+y*b[7]+z*b[11]+a[i+3];o[i]=p;o[i+1]=q;o[i+2]=s;o[i+3]=t}return o};
// turn x, then z, then y, round the point j, and move by d
const rot=(o,j,x,y,z,dx=0,dy=0,dz=0,sy=1)=>{const a=C(x),b=S(x),c=C(y),d=S(y),e=C(z),f=S(z);
 const m0=c*e,m1=-c*f*a+d*b,m2=c*f*b+d*a,m4=f,m5=e*a,m6=-e*b,m8=-d*e,m9=d*f*a+c*b,m10=-d*f*b+c*a;
 o[0]=m0;o[1]=m1*sy;o[2]=m2;o[4]=m4;o[5]=m5*sy;o[6]=m6;o[8]=m8;o[9]=m9*sy;o[10]=m10;
 o[3]=j[0]+dx-(o[0]*j[0]+o[1]*j[1]+o[2]*j[2]);o[7]=j[1]+dy-(o[4]*j[0]+o[5]*j[1]+o[6]*j[2]);o[11]=j[2]+dz-(o[8]*j[0]+o[9]*j[1]+o[10]*j[2]);return o};
const axis=(o,j,n,a)=>{const c=C(a),s=S(a),t=1-c,[x,y,z]=n;o[0]=t*x*x+c;o[1]=t*x*y-s*z;o[2]=t*x*z+s*y;o[4]=t*x*y+s*z;o[5]=t*y*y+c;o[6]=t*y*z-s*x;o[8]=t*x*z-s*y;o[9]=t*y*z+s*x;o[10]=t*z*z+c;for(let r=0;r<3;r++)o[r*4+3]=j[r]-(o[r*4]*j[0]+o[r*4+1]*j[1]+o[r*4+2]*j[2]);return o};
// the shortest turn that brings direction a to direction b, round j
const aim=(o,j,a,b)=>{const la=hy(...a)||1e-6,lb=hy(...b)||1e-6,x=(a[1]*b[2]-a[2]*b[1])/la/lb,y=(a[2]*b[0]-a[0]*b[2])/la/lb,z=(a[0]*b[1]-a[1]*b[0])/la/lb,c=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/la/lb,l=hy(x,y,z);if(l<1e-7)return axis(o,j,[1,0,0],0);return axis(o,j,[x/l,y/l,z/l],Math.atan2(l,c))};
const ap=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
const back=(m,p)=>{const x=p[0]-m[3],y=p[1]-m[7],z=p[2]-m[11];return[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z]}; // inverse of a pure turn and move
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
/* springs: place and speed for each loose thing */
const NS=40,P=i=>i;const X={y:0,pit:1,rol:2,yaw:3,hp:4,hy:5,hr:6,aLx:7,aLz:8,eL:9,aRx:10,aRz:11,eR:12,a1:13,a2:14,b1:15,b2:16,t1:17,t2:18,sx:19,e1z:20,e2z:21,t1y:22,wv:23,lf:24,sit:25};
export function soul(b,seed=Math.random()*1e3){return{b,x:new Float64Array(NS),v:new Float64Array(NS),m:Array.from({length:BN},M),seed,ph:seed%1,t:seed*3.7,sp:[0,0],lp:null,vel:[0,0],ac:[0,0],yw:0,yr:0,bl:1+seed%2,eye:1,lk:[0,0],lt:[0,0],ln:0,foot:[[0,0,0],[0,0,0]],air:0,ga:0}}
const R0=M(),Q1=M(),Q2=M(),Q3=M(),ID=axis(M(),[0,0,0],[1,0,0],0);
/* I: {x,y,z,rot,size,h (height above the floor), jump (0..1 while in the air, or null), cheer, wave, happy, lost, sunk, flag, fix} */
export function live(s,J,I,dt){dt=Math.min(dt,.05);const K=KIND[s.b],x=s.x,v=s.v,m=s.m,sz=I.size;const big=Math.max(sz,.3);s.t+=dt;const t=s.t;
 // how it really moves: speed along its nose, turning speed, and the push that follows
 if(!s.lp||hy(I.x-s.lp[0],I.z-s.lp[1])>1.2){s.lp=[I.x,I.z];s.vel=[0,0];s.yw=I.rot}
 const k0=Math.min(1,dt*16),vx=(I.x-s.lp[0])/Math.max(dt,1e-4)/big,vz=(I.z-s.lp[1])/Math.max(dt,1e-4)/big;s.lp[0]=I.x;s.lp[1]=I.z;const ox=s.vel[0],oz=s.vel[1];s.vel[0]+=(vx-ox)*k0;s.vel[1]+=(vz-oz)*k0;
 let dy=I.rot-s.yw;dy=Math.atan2(S(dy),C(dy));s.yw=I.rot;s.yr+=(dy/Math.max(dt,1e-4)-s.yr)*k0;
 const sr=S(I.rot),cr=C(I.rot),vf=vx*sr+vz*cr,vs=vx*cr-vz*sr,sf=s.vel[0]*sr+s.vel[1]*cr,ss_=s.vel[0]*cr-s.vel[1]*sr,ax=cl(((s.vel[0]-ox)*sr+(s.vel[1]-oz)*cr)/Math.max(dt,1e-4),-14,14),al=cl(((s.vel[0]-ox)*cr-(s.vel[1]-oz)*sr)/Math.max(dt,1e-4),-14,14),spd=hy(sf,ss_);
 const j=I.jump,air=j!=null&&j>.1&&j<.9,roll=K.k==='uni'||K.k==='duo'||K.k==='track',free=I.lost||I.sunk,on=!air&&!free;
 if(s.air&&!air){v[X.y]-=1.5;v[X.hp]+=3.4;v[X.pit]+=1.1}s.air=air?1:0;
 const cr0=j!=null?(j<=.1?S(j*10*PI/2):j<.2?1-(j-.1)*10:j>=.9?S((j-.9)*10*PI)*.9:0):0;
 // gait: the legs turn as fast as the ground passes
 const walk=ss(.12,.7,spd),turn=ss(.5,2.2,Math.abs(s.yr))*(1-walk),act=on?Math.max(walk,turn*.6):0;s.ga+=(act-s.ga)*Math.min(1,dt*12);
 if(!roll&&on){const st=K.st*(.62+.38*ss(.3,2.2,spd));s.ph+=dt*(spd*walk*.58/st+turn*1.9*(1-walk));s.st=st}
 const g=s.ga,f=s.ph*2*PI,ch=I.cheer?1:0,wv=I.wave&&!free&&!air&&g<.3?1:0,fl=I.flag?1:0;
 const pull=(i,to,w,z)=>{let p=x[i],u=v[i];const n=dt>.02?4:2,h=dt/n;for(let q=0;q<n;q++){u+=((to-p)*w*w-2*z*w*u)*h;p+=u*h}x[i]=p;v[i]=u};
 const br=S(t*2.1),sway=S(t*.73+s.seed),sl=S(t*1.31+s.seed*2);
 /* body */
 let ty=br*.006-cr0*.07,tp=0,tr=0,tw=0,tsx=0;
 if(K.k==='legs'){ty+=-g*.012+g*S(f*2+.9)*.016-(1-g)*.004;tp=walk*cl(sf*.07,-.16,.2)+ax*.006;tr=g*S(f)*.06*(walk>.1?1:.7)+sway*.018*(1-g)+wv*-.07;tsx=g*S(f)*.016+sway*.01*(1-g);tw=g*C(f)*.1}
 else if(K.k==='paws'){ty+=-g*.02+g*S(f*2+.9)*.026;tp=walk*cl(sf*.09,-.2,.24)+ax*.006;tr=g*S(f)*.085+sway*.022*(1-g)-wv*.11;tsx=g*S(f)*.035+sway*.014*(1-g)-wv*.1;tw=g*C(f)*.13}
 else if(K.k==='uni'){ty=br*.003-cr0*.05;tp=cl(ax*.028+sf*.035,-.34,.34)+(1-walk)*(S(t*1.9+s.seed)*.03+S(t*3.3)*.012);tr=cl(-s.yr*sf*.03,-.25,.25)+(1-walk)*S(t*1.37+s.seed)*.028;tw=(1-walk)*S(t*.9)*.06}
 else if(K.k==='duo'){ty=br*.004-cr0*.05;tp=cl(ax*.022+sf*.02,-.26,.26)+(1-walk)*S(t*1.7+s.seed)*.022;tr=cl(-s.yr*sf*.02,-.15,.15)+sway*.012}
 else{ty=br*.005-cr0*.05+walk*S(t*31)*.003;tp=cl(-ax*.012,-.14,.14)-wv*.13;tr=cl(-s.yr*sf*.015,-.1,.1)+sway*.01;tw=0}
 if(air){const h=(j-.1)/.8;tp+=.2*(1-h*1.7);ty+=.0}
 if(ch){const q=t*9.5;if(roll){tr+=S(q)*.09;ty+=Math.abs(S(q))*.02}else{tr+=S(q*.5)*.07}tp-=.05}
 if(fl)tp-=.06;
 if(I.lost){tp=S(t*.5)*.35;tr=S(t*.37+1)*.5;ty=0}if(I.sunk){tp=.3;tr=S(t*7)*.25}
 pull(X.y,ty,21,.42);pull(X.pit,tp,15,.5);pull(X.rol,tr,15,.55);pull(X.yaw,tw,16,.7);pull(X.sx,tsx,15,.7);
 /* head: stays level while the body works, and looks where the eyes went before */
 if(t>s.ln){s.ln=t+1.1+((S(t*91.7+s.seed)+1)*1.5);const q=S(t*57.3+s.seed*3),w=S(t*33.1+s.seed*5);s.lt=Math.abs(q)<.35?[0,0]:[q*.9,w*.5]}
 const lk=g>.3||ch||air||free?[0,0]:s.lt;s.lk[0]+=(lk[0]-s.lk[0])*Math.min(1,dt*17);s.lk[1]+=(lk[1]-s.lk[1])*Math.min(1,dt*17);
 const own=K.k!=='uni'&&K.k!=='legs'||s.b<2;let hp=-x[X.pit]*.75+br*.012-lk[1]*.14-ch*(.1+S(t*9.5)*.07)+(I.happy?S(t*7)*.05:0),hr=-x[X.rol]*.6+sl*.025+(wv?.12:0),hyw=-x[X.yaw]*.9+lk[0]*.38+cl(s.yr*.09,-.35,.35);
 if(I.lost){hp=S(t*1.1)*.18;hr=S(t*.8)*.2;hyw=S(t*.6)*.3}if(I.sunk){hp=S(t*9)*.2;hr=S(t*11)*.2}
 pull(X.hp,hp,13,.45);pull(X.hr,hr,11,.45);pull(X.hy,hyw,11,.7);
 /* arms that hang free */
 if(K.arms){const mt=K.mitt,sw=S(f)*.62*g;let lx=sw+.05*sl+x[X.pit]*.5,rx=-sw+.05*sway+x[X.pit]*.5,lz=.05+br*.02+g*.06,rz=lz,el=-.12-g*.4,er=el;
  if(roll&&!mt){lx=-sf*.05+S(t*1.7)*.07-ax*.03;rx=-sf*.05+S(t*1.7+1)*.07-ax*.03;lz=rz=.1+walk*.35+Math.abs(x[X.rol])*.6+S(t*2.3)*.03}
  if(mt){lx=S(t*2.3)*.05-ax*.02;rx=S(t*2.3+1.4)*.05-ax*.02;el=S(t*2.1)*.06;er=S(t*2.1+2)*.06;if(I.happy&&!ch){const q=(t*2.4)%2;lx+=q<1?-S(q*PI)*.55:0;rx+=q>=1?-S((q-1)*PI)*.55:0}}
  if(wv){lz=mt?1.5:s.b<2?1.85:2.15;lx=s.b<2?-.45:-.2;el=0;x[X.wv]+=(1-x[X.wv])*Math.min(1,dt*9)}else x[X.wv]+=(0-x[X.wv])*Math.min(1,dt*9);lz+=x[X.wv]*S(t*10.5)*.3;
  if(air){const h=S(cl((j-.1)/.8,0,1)*PI);lz+=h*(mt?.8:1.35);rz+=h*(mt?.8:1.35);lx-=.2*h;rx-=.2*h}
  if(ch){const q=S(t*9.5)*.22;const hi=mt?1.25:s.b<2?1.85:2.2;lz=hi+q;rz=hi-q;lx=rx=s.b<2?-.45:-.15;el=er=0}
  if(fl){rz=mt?1.2:s.b<2?1.85:2.2;rx=-.4;er=0}
  if(I.lost){lz=1.1+S(t*1.3)*.35;rz=1.1+S(t*1.3+1.2)*.35;lx=S(t*.9)*.5;rx=S(t*.9+2)*.5;el=er=-.3}
  if(I.sunk){lz=1.9+S(t*19)*.6;rz=1.9+S(t*17)*.6;lx=S(t*13)*.7;rx=S(t*15)*.7}
  if(I.sit){lx=rx=-.25;lz=rz=.35}
  const w=17,z=.55;pull(X.aLx,lx,w,z);pull(X.aRx,rx,w,z);pull(X.aLz,lz,w,z);pull(X.aRz,rz,w,z);pull(X.eL,el,w,.6);pull(X.eR,er,w,.6)}
 /* loose parts trail behind every push */
 const up=cl(-v[X.y]*.35-(air?(.5-(j-.1)/.8)*.9:0),-.6,.6),kx=cl(-ax*.05-v[X.pit]*.1-v[X.hp]*.06,-.9,.9),kz=cl(al*.05+v[X.rol]*.1+v[X.hr]*.07,-.9,.9);
 if(K.ears){const tw=S(t*.9+s.seed)>.93?S(t*26)*.16:0;pull(X.a1,kx*.5,19,.22);pull(X.b1,kx*.5,18,.22);pull(X.e1z,kz*.5+up*.5-tw+(I.happy||ch?-.12:0)+(free?-.25:0),19,.22);pull(X.e2z,-kz*.5+up*.5+(I.happy||ch?-.12:0)+(free?-.25:0),18,.22)}
 if(K.ant){pull(X.a1,kx*.7+S(t*1.9)*.03,15,.1);pull(X.e1z,kz*.7+S(t*1.3)*.03,15,.1);pull(X.a2,x[X.a1]*.8+kx*.4,11,.12);pull(X.e2z,x[X.e1z]*.8+kz*.4,11,.12)}
 if(K.leaf){pull(X.a1,kx*.6+S(t*1.6)*.05,13,.14);pull(X.e1z,kz*.6+S(t*1.2)*.05,13,.14);pull(X.a2,up*.8+S(t*2.4)*.06+(ch?S(t*19)*.3:0),15,.14);pull(X.b2,up*.8+S(t*2.4+.7)*.06+(ch?S(t*19+2)*.3:0),14,.14)}
 if(K.tail){pull(X.t1,kx*.4-(ch||I.happy?.35:0)-g*.12+S(t*1.3)*.06,11,.25);pull(X.t1y,S(t*(ch||I.happy?13:2.6))*(ch||I.happy?.5:.28)-x[X.yaw]*1.4,16,.35);pull(X.t2,x[X.t1]*.8+S(t*2.6-1)*.12,9,.22)}
 /* build */
 const sy=I.stretch||1;rot(R0,[0,0,0],0,I.rot,0);const rs=M0;rs.fill(0);for(let r=0;r<3;r++)for(let c=0;c<3;c++)rs[r*4+c]=R0[r*4+c]*sz*(c===1?sy:1);rs[3]=I.x;rs[7]=I.y+I.h;rs[11]=I.z;
 const jb=J.body,bodyL=rot(Q1,jb,x[X.pit],x[X.yaw],x[X.rol],x[X.sx],x[X.y]-(I.sit?K.k==='legs'?.1:K.k==='paws'?.13:0:0),K.k==='uni'?0:0);
 if(free){rot(Q3,[0,.5,0],I.lost?S(t*.43)*.5:0,0,I.lost?S(t*.55)*1.1:t*9%(2*PI));mul(bodyL,Q3,bodyL)}
 const set=(n,par,loc)=>mul(m[B[n]],par,loc);const wb=mul(m[0],rs,bodyL);
 mul(m[1],wb,rot(Q2,J.head,x[X.hp],x[X.hy],x[X.hr]));const hd=s.b===2||s.b===5||s.b===6?wb:m[1];
 for(const n of['L','R']){const q=n==='L'?1:-1,i=q>0?0:1,A='arm'+n,Fo='fore'+n,Le='leg'+n,Sh='shin'+n;
  if(K.arms){set(A,wb,rot(Q2,J[A],q>0?x[X.aLx]:x[X.aRx],0,q*(q>0?x[X.aLz]:x[X.aRz])));const wl=q>0?x[X.wv]*S(t*10.5-.5)*.4:0;set(Fo,m[B[A]],rot(Q2,J[Fo],q>0?x[X.eL]:x[X.eR],0,q*wl))}
  if(K.foot){ // where the foot should be, seen from the robot's own floor
   const ph=((s.ph+(i?.5:0))%1+1)%1,F=[K.foot[0]*q,0,K.foot[2]],T=[...F],stp=s.st||K.st;if(g>.004){const c=ph<.6?[.5-ph/.6,0]:[-.5+ss(0,1,(ph-.6)/.4),S((ph-.6)/.4*PI)],L=stp*walk*g*(.6/.58)*1.0;const dx=ss_/(spd||1),dz=sf/(spd||1);T[2]+=c[0]*L*dz;T[0]+=c[0]*L*dx;T[1]+=c[1]*K.up*g}
   if(air){const h=(j-.1)/.8,u=S(h*PI);T[1]+=.07*u;T[2]+=(h-.5)*.16*u*(i?.7:1.2)}
   if(wv&&K.k==='paws'||x[X.lf]>.01){x[X.lf]+=((wv&&q>0||wv&&x[X.lf]>.5?1:0)-x[X.lf])*(q>0?Math.min(1,dt*8):0);if(q>0){const e=ss(0,1,x[X.lf]);if(K.k==='paws'){T[0]+=e*(.17+S(t*10.5)*.06);T[1]+=e*(.5+S(t*10.5+1)*.035);T[2]+=e*.2}}}
   if(wv&&K.k==='legs'&&!K.arms&&q>0){T[1]+=.05+S(t*10.5)*.02;T[2]+=.06}
   if(ch&&!air){const e=Math.max(0,S(t*9.5+(i?PI:0)));T[1]+=e*.05*(K.k==='paws'?1.6:1)}
   if(I.sit){T[2]+=K.k==='paws'?.13:.17;T[0]*=1.2;T[1]+=.03}
   let tg;if(free){tg=[F[0]*1.12,F[1]+.03+S(t*2.3+i*2)*.035+(I.sunk?S(t*17+i*3)*.05:0),F[2]+S(t*1.7+i*1.6)*.07*(I.sunk?2:1)]}else tg=back(bodyL,T);
   const a=K.k==='paws'?A:Le,b=K.k==='paws'?Fo:Sh;limb(m[B[a]],m[B[b]],wb,J[a],J[b],F,tg)}
 }
 /* wheels and belts turn exactly as far as the floor passes */
 if(roll){const dr=air||free?2.5*dt*(I.sunk?6:1):vf*dt,tn=dy*(K.w||0),spin=ch&&K.k!=='uni'?dt*1.3:0;s.sp[0]+=(dr-tn-spin)/(K.r);s.sp[1]+=(dr+tn+spin)/(K.r);
  if(K.k==='uni'){for(const n of['legL','legR'])m[B[n]].set(wb);const c=J.body;set('shinL',wb,rot(Q2,c,s.sp[0]-x[X.pit],0,0));m[B.shinR].set(m[B.shinL])}
  else{const root=mul(m[15],rs,free?mul(Q3,bodyL,ID):rot(Q2,[0,0,0],air?x[X.pit]*.7:0,0,0));
   if(K.k==='duo'){const n=J.ax||[1,0,0];mul(m[6],root,axis(Q2,J.legL,n,s.sp[0]));mul(m[8],root,axis(Q2,J.legR,[n[0],-n[1],0],s.sp[1]))}else{m[6].set(root);m[8].set(root)}}}
 if(K.ears){mul(m[10],hd,rot(Q2,J.exA,x[X.a1],0,x[X.e1z]));mul(m[12],hd,rot(Q2,J.exB,x[X.b1],0,-x[X.e2z]))}
 if(K.ant){mul(m[10],hd,rot(Q2,J.exA,x[X.a1],0,x[X.e1z]));mul(m[11],m[10],rot(Q2,J.exA2,x[X.a2],0,x[X.e2z]))}
 if(K.leaf){mul(m[10],hd,rot(Q2,J.exA,x[X.a1],0,x[X.e1z]));mul(m[11],m[10],rot(Q2,J.exA2,0,0,x[X.a2]));mul(m[13],m[10],rot(Q2,J.exB2,0,0,-x[X.b2]))}
 if(K.tail){mul(m[14],wb,rot(Q2,J.tail,x[X.t1],x[X.t1y],0));mul(m[15],m[14],rot(Q2,J.tail2,x[X.t2],x[X.t1y]*.8,0))}
 /* eyes */
 s.bl-=dt;if(s.bl<0)s.bl=S(t*77.7)>.62?.24:2+(S(t*41.3)+1)*1.7;s.eye=s.bl<.13&&!I.sunk?Math.abs(s.bl-.065)/.065:1;
 return s}
const M0=M();
function limb(up,lo,par,Sh,El,F,T){const a=hy(...sub(El,Sh)),b=hy(...sub(F,El)),r0=sub(F,Sh),d0=hy(...r0),u=sub(Sh,El),w=sub(F,El),ang=d=>Math.acos(cl((a*a+b*b-d*d)/(2*a*b),-1,1));
 let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hy(...n);if(l<a*b*.16){n=[-1,0,0];l=1}n=n.map(q=>q/l);const t=sub(T,Sh),d=cl(hy(...t),Math.abs(a-b)+.01,(a+b)*.9995),th=ang(d)-ang(d0);
 axis(Q3,El,n,th);const F1=sub(ap(Q3,F),Sh);aim(Q2,Sh,F1,t);mul(up,par,Q2);mul(lo,up,Q3)}
