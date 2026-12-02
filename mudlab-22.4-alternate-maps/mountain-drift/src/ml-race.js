/* =====================================================================================
   THE MOUNTAIN: RACES. His words: "three different race tracks on this map. But in a way that all three race tracks
   can become one race track ... three main races, a race that is all three of them put together and then races that
   are combinations of the like top two or the bottom two ... and then also I guess the race going the other direction".
   Six courses made of the roads as they are (src/ml-world.js), each either way round: twelve races, against the
   clock. They are named by where they are, not what they are made of (the surfaces may change; the roads won't).
   MENU > RACES lists them (src/ml-menu.js). Pick one: in Free play you are set on its start line, facing the right
   way; in Real the arrow leads you to the start and you are lined up when you get there. Held on the brakes: READY,
   3, 2, 1, GO. One lap. A checkpoint every 250 m or so, each to be driven through in order, within the road's width
   and a margin, so a short cut across the valley doesn't count; the arrow leads along the course to the next one, and
   a column of light stands at the next two and at the start and finish. Miss one and the arrow points back at it; the
   race goes on. RESET puts you back at the last one you passed, facing along the course, the clock still running.
   Each vehicle's best on each race is kept (mountaindrift:races). The course is drawn on both maps while you race.
   Nothing of the physics, the roads, the world or the ground is touched.
   ===================================================================================== */
/* the six courses: the roads in the order driven ("r": against the way it was laid), and where each starts: the
   Lakeside Straight by the Paddock for any course that takes in the lower loop's long way round, else its own
   bottom straight's middle */
const MLRC_COURSES=[
  {id:'lower',name:'LOWER LOOP',start:'pad',roads:['Dirt Loop','Dirt Loop: Top Straight r']},
  {id:'middle',name:'MIDDLE LOOP',start:'Gravel Loop: Bottom Straight',roads:['Gravel Loop North','Gravel Loop: Top Straight','Gravel Loop South r','Gravel Loop: Bottom Straight r']},
  {id:'upper',name:'UPPER LOOP',start:'Asphalt Loop: Bottom Straight',roads:['Asphalt Loop','Asphalt Loop: Bottom Straight r']},
  {id:'lowmid',name:'LOWER + MIDDLE',start:'pad',roads:['Lower Link North','Gravel Loop North','Gravel Loop: Top Straight','Gravel Loop South r','Lower Link South r','Dirt Loop r']},
  {id:'midup',name:'MIDDLE + UPPER',start:'Gravel Loop: Bottom Straight',roads:['Gravel Loop North','Upper Link North','Asphalt Loop','Upper Link South r','Gravel Loop South r','Gravel Loop: Bottom Straight r']},
  {id:'all',name:'ALL THREE',start:'pad',roads:['Lower Link North','Gravel Loop North','Upper Link North','Asphalt Loop','Upper Link South r','Gravel Loop South r','Lower Link South r','Dirt Loop r']}];
/* (how far apart the checkpoints are, about; how far past the road's edge a checkpoint still counts, m) */
const MLRC_GAP=250,MLRC_M=8;
const MLRC=window.MLRC={on:false,hold:false,phase:'',c:null,cw:true,T:null,car:null,next:0,miss:-1,ci:0,t0:0,go:0,line:0,pu:0,pv:0,pt:0,show:null,box:null,big:null,sig:'',bsig:'',
  best:(()=>{try{return JSON.parse(localStorage.getItem('mountaindrift:races')||'{}')||{};}catch(e){return {};}})()};
const mlrcClock=(s,d)=>{const k=Math.pow(10,d);s=Math.round(Math.max(0,s)*k)/k;const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(d);};
const mlrcKey=(c,cw,k)=>c.id+':'+(cw?'cw':'acw')+':'+k;
const mlrcName=(c,cw)=>c.name+', '+(cw?'CLOCKWISE':'ANTICLOCKWISE');
/* (a course's line: its roads' points joined, every 4 m, turned to start at its start line; and which way round the
   roads take it as seen on the map, north up) */
function mlrcCourse(c){if(c.P)return c;const R=WG.mlX.roads,P=[],H=[];
  for(const s of c.roads){const rv=s.slice(-2)===' r',r=R.find(q=>q.name===(rv?s.slice(0,-2):s)),Q=rv?r.pts.slice().reverse():r.pts;
    for(let i=P.length?1:0;i<Q.length;i++){P.push([Q[i][0],Q[i][1]]);H.push(r.hw);}}
  P.pop();H.pop();
  const K=WG.mlPits,S=c.start==='pad'?null:R.find(q=>q.name===c.start).pts,m=S?S[S.length>>1]:[K.u,K.v];
  let i0=0,bd=1e18;P.forEach((p,i)=>{const d=(p[0]-m[0])**2+(p[1]-m[1])**2;if(d<bd){bd=d;i0=i;}});
  c.P=P.slice(i0).concat(P.slice(0,i0));c.H=H.slice(i0).concat(H.slice(0,i0));
  let a=0;for(let i=0;i<c.P.length;i++){const p=c.P[i],q=c.P[(i+1)%c.P.length];a+=p[0]*q[1]-q[0]*p[1];}c.cw=a>0;c.T=[null,null];return c;}
/* (one way round: the line, the distance along it, its length, and its checkpoints, the last of them the finish,
   which is the start line. Each checkpoint is moved up to 40 m to where the road is straightest, so it isn't on a
   hairpin's apex) */
function mlrcTrack(c,cw){mlrcCourse(c);const w=cw?1:0;if(c.T[w])return c.T[w];
  const rv=cw!==c.cw,P=rv?[c.P[0]].concat(c.P.slice(1).reverse()):c.P,HW=rv?[c.H[0]].concat(c.H.slice(1).reverse()):c.H,N=P.length,S=new Float64Array(N+1);
  for(let i=1;i<=N;i++)S[i]=S[i-1]+Math.hypot(P[i%N][0]-P[i-1][0],P[i%N][1]-P[i-1][1]);const L=S[N];
  const turn=j=>{const a=P[(j-3+N)%N],b=P[j%N],e=P[(j+3)%N];const x=Math.atan2(e[1]-b[1],e[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);return Math.abs((x+3*Math.PI)%(2*Math.PI)-Math.PI);};
  const cp=i=>{i=(i%N+N)%N;const a=P[(i-1+N)%N],b=P[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return {i:i||N,u:P[i][0],v:P[i][1],dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,hw:HW[i],y:null};};
  const n=Math.max(4,Math.round(L/MLRC_GAP)),cps=[];let i=0;
  for(let k=1;k<n;k++){const s=k*L/n;while(i<N-1&&S[i+1]<=s)i++;let bj=i,bt=1e9;for(let j=i-10;j<=i+10;j++){const q=turn((j+N)%N)+.002*Math.abs(j-i);if(q<bt){bt=q;bj=j;}}cps.push(cp(bj));}
  cps.push(cp(0));return c.T[w]={c,cw,P,HW,S,L,N,cps};}
const mlrcMiles=c=>mlrcTrack(c,true).L/1609.34;
/* (where you stand at the start: your middle 3 m behind the line, facing along the course) */
function mlrcGrid(T){const c=T.cps[T.cps.length-1];return {u:c.u-c.dx*3,v:c.v-c.dz*3,yaw:Math.atan2(-c.dz,c.dx)};}
/* ---------- picking one, lining up, leaving ---------- */
function mlrcPick(id,cw){const c=MLRC_COURSES.find(q=>q.id===id),t=GAME.car;if(!c)return;const T=mlrcTrack(c,cw),A=WG.mlA,g=mlrcGrid(T);
  if(MLRC.on)mlrcEnd('');MLRC.show=null;
  if(MLR.mode==='real'){if(t&&t.rt){say('LAND THE HERON AND GET IN A VEHICLE FIRST',2.6);return;}
    MLM.run=null;MLM.rescue=null;MLM.guide={name:'THE START',x:A.x+g.u,z:A.z+g.v,brief:'',race:{id,cw}};say('THE START OF '+mlrcName(c,cw)+': FOLLOW THE ARROW',3);return;}
  mlrcLineUp({id,cw});}
function mlrcLineUp(q){const c=MLRC_COURSES.find(e=>e.id===q.id),T=mlrcTrack(c,q.cw),g=mlrcGrid(T),R=MLRC;
  if(MLR.strap||MLR.winch||MLR.pull)mlrUnhook();
  mlvJump({name:'RACE START',u:g.u,v:g.v,yaw:g.yaw,exact:true,kind:'do',race:1});
  const t=GAME.car;if(!t||t.rt)return;
  MLM.guide=null;MLM.run=null;MLM.rescue=null;MLR.stuck=false;MLR.stuckT=0;
  Object.assign(R,{on:true,hold:true,phase:'line',c,cw:q.cw,T,car:t,next:0,miss:-1,ci:0,line:GAME.time,go:0,t0:0,pu:g.u,pv:g.v,pt:GAME.time,show:null});MARKS_V++;
  say(mlrcName(c,q.cw),2.6,PAL.gold);}
function mlrcEnd(msg){const R=MLRC;R.on=false;R.hold=false;R.phase='';MARKS_V++;if(msg)say(msg,3);}
/* ---------- each frame (from src/ml-menu.js mlmTick, after the physics) ---------- */
function mlrcTick(t){mlrcUI();const R=MLRC;
  if(R.on&&(!t||t!==R.car||t.rt))mlrcEnd('RACE OVER: YOU ARE NOT IN THE VEHICLE YOU STARTED IN');
  if(!R.on){mlrcHud(t);return;}
  const A=WG.mlA,u=t.p[0]-A.x,v=t.p[2]-A.z,now=GAME.time,T=R.T,n=T.cps.length;
  /* (on the line: the ground under you there first (six seconds at most), then a second, READY, then 3, 2, 1) */
  if(R.phase==='line'){const ch=typeof chunkAt==='function'?chunkAt(t.p[0],t.p[2]):null;if(ch&&ch.H||now-R.line>6){R.phase='count';R.go=now+4;}}
  if(R.phase==='count'&&now>=R.go){R.phase='run';R.hold=false;R.t0=R.go;MARKS_V++;}
  /* (held on the brakes with the throttle down is not bogged: src/ml-recover.js would say it was after two seconds) */
  if(R.hold){MLR.stuckT=0;MLR.digSaid=false;}
  if(R.phase==='run'){const pu=R.pu,pv=R.pv;
    /* (through checkpoint k between last frame and this one: the fraction of the way, or -1) */
    const X=k=>{const c=T.cps[k],a0=(pu-c.u)*c.dx+(pv-c.v)*c.dz,a1=(u-c.u)*c.dx+(v-c.v)*c.dz;if(!(a0<0&&a1>=0)||a0<-40||a1>40)return -1;
      const f=a0/(a0-a1),x=pu+(u-pu)*f-c.u,z=pv+(v-pv)*f-c.v;return Math.abs(z*c.dx-x*c.dz)<=c.hw+MLRC_M?f:-1;};
    const f=X(R.next);
    if(f>=0){const tc=R.pt+(now-R.pt)*f;R.next++;R.miss=-1;MARKS_V++;if(R.next>=n){mlrcFinish(t,tc-R.t0);mlrcHud(t);return;}}
    /* (through a later one: one was missed. The finish only once you are on your way: you start just behind it) */
    else for(let k=R.next+1;k<(R.next?n:n-1);k++)if(X(k)>=0){R.miss=R.next;break;}
    /* (how far along you are, for the arrow: the nearest point of the course between the last checkpoint and the next) */
    const lo=R.next?T.cps[R.next-1].i:0,hi=T.cps[R.next].i;let bi=Math.max(lo,Math.min(hi,R.ci)),bd=1e18;
    for(let i=Math.max(lo,R.ci-8);i<=Math.min(hi,R.ci+40);i++){const p=T.P[i%T.N],d=(p[0]-u)**2+(p[1]-v)**2;if(d<bd){bd=d;bi=i;}}R.ci=bi;R.off=bd>3600;}
  R.pu=u;R.pv=v;R.pt=now;mlrcHud(t);}
function mlrcFinish(t,s){const R=MLRC,k=mlSuvKind(t),key=mlrcKey(R.c,R.cw,k),was=R.best[key]||0,nb=!was||s<was,who=ML_SUV_SHORT[k]||'';
  if(nb){R.best[key]=s;try{localStorage.setItem('mountaindrift:races',JSON.stringify(R.best));}catch(e){}}
  R.last={key,s,was,nb};const nm=mlrcName(R.c,R.cw);mlrcEnd('');
  R.show={a:mlrcClock(s,2),b:'FINISHED: '+nm,c:!was?'THE FIRST TIME FOR THE '+who:nb?'A NEW BEST FOR THE '+who+' (WAS '+mlrcClock(was,2)+')':'THE '+who+'\'S BEST IS '+mlrcClock(was,2),until:APP.t+14};
  say('FINISHED IN '+mlrcClock(s,2)+(!was?': YOUR FIRST TIME':nb?': A NEW BEST':''),6,PAL.gold);}
/* (the arrow, src/ml-menu.js: along the course 60 m ahead of you, no further than the next checkpoint; straight at
   the checkpoint when you have missed it or are well off the course) */
function mlrcArrow(){const R=MLRC,t=GAME.car;if(!R.on||!t||R.phase!=='run'&&R.phase!=='count')return null;const T=R.T,A=WG.mlA,c=T.cps[R.next],fin=R.next===T.cps.length-1;
  const p=R.miss>=0||R.off||R.phase!=='run'?[c.u,c.v]:T.P[Math.min(c.i,R.ci+15)%T.N],d=Math.hypot(A.x+c.u-t.p[0],A.z+c.v-t.p[2]);
  return {x:A.x+p[0],z:A.z+p[1],leg:true,txt:(R.miss>=0?'BACK TO ':'')+(fin?'THE FINISH':'CHECKPOINT '+(R.next+1)+' OF '+T.cps.length)+'  '+Math.round(d*3.281).toLocaleString('en-US')+' FT'};}
/* ---------- RESET in a race: back to the last checkpoint passed (or the start line), facing along the course, the
   clock running. In Real, bogged or drowned, RESET is as it always was there (the winch, the strap, a tow home) ---------- */
function mlrcBack(){const R=MLRC,T=R.T,A=WG.mlA,c=R.next?T.cps[R.next-1]:null,g=c?{u:c.u+c.dx*2,v:c.v+c.dz*2,yaw:Math.atan2(-c.dz,c.dx)}:mlrcGrid(T);
  if(MLR.strap||MLR.winch||MLR.pull)mlrUnhook();placeCar(A.x+g.u,A.z+g.v,g.yaw);MLR.stuck=false;MLR.stuckT=0;
  R.pu=g.u;R.pv=g.v;R.pt=GAME.time;R.ci=c?c.i:0;R.miss=-1;
  if(R.phase==='run')say(c?'BACK TO CHECKPOINT '+R.next+': THE CLOCK IS STILL RUNNING':'BACK TO THE START: THE CLOCK IS STILL RUNNING',2.4);else{R.phase='line';R.hold=true;R.line=GAME.time;}}
const MLRC_RESET=resetCar;
resetCar=function(){const R=MLRC,t=GAME.car;
  if(R.on&&t===R.car&&!(MLR.mode==='real'&&(MLR.stuck&&t.M[4]>.5||t.mlDrowned))){mlrcBack();return;}
  MLRC_RESET();};
/* (set down anywhere else, by the map or THINGS TO DO: the race is over) */
const MLRC_VJ=mlvJump;mlvJump=function(p){if(MLRC.on&&!p.race)mlrcEnd('RACE ABANDONED');return MLRC_VJ(p);};
/* ---------- what you see ---------- */
/* the columns of light (the engine's challenges' own, src/build.py): the start and finish a tall gold one, the next
   checkpoint a bright one across the road, the one after it dim */
const MLRC_GOLD=[1,.85,.25],MLRC_CY=[.3,.95,1],MLRC_DIM=[.15,.5,.6];
function mlrcMarks(out){const R=MLRC,T=R.T,A=WG.mlA,n=T.cps.length,Y=c=>c.y===null?(c.y=RANCH.W.heightAt(A.x+c.u,A.z+c.v)):c.y,f=T.cps[n-1];
  out.push({kind:'start',x:A.x+f.u,z:A.z+f.v,y:Y(f),r:f.hw+1,h:70,col:MLRC_GOLD,em:R.next===n-1?2:1.4});
  if(R.phase==='run')for(let k=0;k<2;k++){const i=R.next+k;if(i>=n-1)break;const c=T.cps[i];out.push({kind:'gate',x:A.x+c.u,z:A.z+c.v,y:Y(c),r:Math.min(12,c.hw+1),col:k?MLRC_DIM:MLRC_CY,em:k?.6:1.6});}}
/* the course on the big map (through src/ml-heron.js mlvMap) and on the corner map (src/build.py): a line, the next
   checkpoint a dot, the start and finish a gold one */
function mlrcBigMap(toM){const R=MLRC;if(!R.on)return;const T=R.T,P=T.P,N=T.N,size=Math.min(H-14,W-14)|0,x0=(W-size)/2,y0=(H-size)/2,inn=(a,b)=>a>x0+1&&a<x0+size-1&&b>y0+1&&b<y0+size-1;
  const col=PAL.cyan,sh=pack(0,0,0,170);let [a,b]=toM(P[0][0],P[0][1]);
  for(let i=3;i<=N+2;i+=3){const p=P[Math.min(i,N)%N],[c,d]=toM(p[0],p[1]);if(inn(a,b)&&inn(c,d)){hLine(a+.7,b+.7,c+.7,d+.7,sh);hLine(a,b,c,d,col);hLine(a+.35,b,c+.35,d,col);hLine(a,b+.35,c,d+.35,col);}a=c;b=d;}
  const f=T.cps[T.cps.length-1],nx=T.cps[Math.min(R.next,T.cps.length-1)];
  {const [p,q]=toM(f.u,f.v);if(inn(p,q))hDisc(p,q,1.8,PAL.gold);}{const [p,q]=toM(nx.u,nx.v);if(inn(p,q))hDisc(p,q,1.5,PAL.white);}}
const MLRC_VMAP=mlvMap;mlvMap=function(toM){MLRC_VMAP(toM);mlrcBigMap(toM);};
function mlrcMini(x0,y0,size){const R=MLRC,t=GAME.car;if(!R.on||!t)return;const T=R.T,P=T.P,N=T.N,A=WG.mlA,k=size/MINI_SPAN,cu=t.p[0]-A.x,cv=t.p[2]-A.z,h=MINI_SPAN/2-3;
  const m=(u,v)=>{const du=u-cu,dv=v-cv;return Math.abs(du)<h&&Math.abs(dv)<h?[x0+size/2+du*k,y0+size/2+dv*k]:null;};
  let q=m(P[0][0],P[0][1]);for(let i=2;i<=N;i+=2){const p=P[i%N],r=m(p[0],p[1]);if(q&&r)hLine(q[0],q[1],r[0],r[1],PAL.cyan);q=r;}
  const f=T.cps[T.cps.length-1],nx=T.cps[Math.min(R.next,T.cps.length-1)];{const p=m(f.u,f.v);if(p)hDisc(p[0],p[1],1.4,PAL.gold);}{const p=m(nx.u,nx.v);if(p)hDisc(p[0],p[1],1.2,PAL.white);}}
/* the clock, at the left under RESET, clear of the game's own lines across the middle; the countdown big in the
   middle; the finish for a while after */
function mlrcUI(){const R=MLRC;if(R.box)return;const st=document.createElement('style');
  st.textContent=`#mlRace{position:fixed;z-index:40;top:calc(env(safe-area-inset-top) + 128px);left:calc(env(safe-area-inset-left) + 12px);max-width:min(220px,calc(50vw - 225px));font:700 12px system-ui,sans-serif;letter-spacing:.05em;color:#f2e6d2;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.7);pointer-events:none;line-height:1.35}
@media (hover:hover) and (pointer:fine){#mlRace{top:calc(22vh + 40px);left:20px;max-width:min(260px,calc(50vw - 300px))}}
#mlRace b{display:block;font:800 26px system-ui,sans-serif;letter-spacing:.02em;color:#f3c66a;font-variant-numeric:tabular-nums}
#mlRace i{display:block;font-style:normal;color:#ff8a66}
#mlRaceBig{position:fixed;z-index:40;left:0;right:0;top:calc(50% - 34px);text-align:center;font:900 76px system-ui,sans-serif;letter-spacing:.04em;color:#f3c66a;text-shadow:0 2px 10px #000,0 0 18px rgba(0,0,0,.6);pointer-events:none}
#mlRaceBig.s{font-size:44px}`;document.head.appendChild(st);
  R.box=document.createElement('div');R.box.id='mlRace';R.box.hidden=true;R.big=document.createElement('div');R.big.id='mlRaceBig';R.big.hidden=true;
  document.body.appendChild(R.box);document.body.appendChild(R.big);}
function mlrcHud(t){const R=MLRC,now=GAME.time,see=GAME.state==='drive'&&!APP.bigMap;let h='',g='',gs=false;
  if(R.show&&APP.t>R.show.until)R.show=null;
  if(R.on){const T=R.T,n=T.cps.length;
    if(R.phase==='run'){h='<b>'+mlrcClock(now-R.t0,1)+'</b>'+mlrcName(R.c,R.cw)+'<br>'+(R.next===n-1?'THE FINISH IS NEXT':'CHECKPOINTS '+R.next+' OF '+n)+
        (R.miss>=0?'<i>MISSED CHECKPOINT '+(R.miss+1)+': THE ARROW POINTS BACK TO IT</i>':'');if(now-R.t0<1){g='GO';}}
    else{h='<b>0:00.0</b>'+mlrcName(R.c,R.cw)+'<br>ON THE LINE: '+(T.L/1609.34).toFixed(1)+' MILES, '+n+' CHECKPOINTS';
      if(R.phase==='count'){const k=Math.ceil(R.go-now);if(k>3){g='READY';gs=true;}else g=String(Math.max(1,k));}}}
  else if(R.show)h='<b>'+R.show.a+'</b>'+R.show.b+'<br>'+R.show.c;
  const sig=see?h:'';if(sig!==R.sig){R.sig=sig;R.box.innerHTML=sig.replace(/&(?!amp;)/g,'&amp;');R.box.hidden=!sig;}
  const bs=see?g+(gs?'s':''):'';if(bs!==R.bsig){R.bsig=bs;R.big.textContent=see?g:'';R.big.classList.toggle('s',gs);R.big.hidden=!bs;}}
window.__mlrc={MLRC,MLRC_COURSES,mlrcCourse,mlrcTrack,mlrcPick,mlrcLineUp,mlrcEnd,mlrcBack,mlrcArrow,mlrcMiles,mlrcKey,mlrcName,mlrcClock};
