/* =====================================================================================
   MUD LAB 22.4, ALTERNATE MAP 3: THE MOUNTAIN (working title; put inside the engine's world generator by
   src/build.py, so the background workers that make the land have it too: it may use only the generator's own helpers,
   sst, vn, fbm, hs, SF, rimAt). Everything technical is Mud Lab 22.4's by way of Rimrock Run's copy of it (the strip,
   the fine ground kept as heights over the coarse ground). The ground is new: a mountain valley, forest below and
   alpine above, and three race tracks on it that join into one.
   His words (Dec 1): "an Alpine pass crossed with a forest pass", "one side of the map is the lower elevation and the
   other side is a higher elevation. The higher elevation side of the map should be like higher up closer to like the
   top of a mountain", "some straightaways some smoother", "three different race tracks on this map. But in a way that
   all three race tracks can become one race track"; asphalt, dirt and gravel roads.
   6,144 m (3.8 miles) east to west, 1,536 m (0.95 mile) north to south; u east, v south of its middle, metres. W in
   these notes is metres over the Lake's water (h, what the soil keeps, is W - 88: the Lake's water is at -88 over the
   world's base level ML_A.h0 = 88 m, so it lies at 0). x is how far east of the WEST edge (u + 3,072): the low end is
   the west, the high end the east (Rimrock Run's is the other way round). West to east:
     THE LAKE (x 250..700; W 0): a forest lake at the valley's foot; the Paddock on its east shore, where you start
     THE LOWER WOODS (x 700..2,000; W 5 to 75): deep forest, the valley's first step. THE DIRT LOOP
     THE UPPER WOODS (x 2,160..3,840; W 75 to 155): pines thinning to the tree line, the second step, a high meadow.
       THE GRAVEL LOOP
     THE HEADWALL (x 3,950..4,400; W 155 to 260): the valley's head wall, a third of it grade. The hairpins
     THE CIRQUE (x 4,400..5,300; W 260 to 280): a bowl above the trees, the Tarn (a small lake) in it
     THE PASS (x 5,900; W 323): the saddle at the valley's head, peaks either side. THE ASPHALT LOOP runs from the
       headwall's foot up the hairpins, round the cirque, over the Pass and down again
     THE STREAM: from the Tarn down the valley's middle to the Lake: a stair of pools, each flat at its own level
   THE ROADS are a ladder: the three loops one after another up the valley, each a closed lap of one surface, and a
   short link on each side of the valley from one loop to the next. A race is one loop, two neighbours with the rungs
   between them left out, or all three (the outside of the whole ladder), either way round: twelve races.
   ===================================================================================== */
/* (x, z: where u = 0, v = 0 is in the world; hx, hz: half the strip each way; cu, cv: its middle; m: the blend into the
   country beyond; h0: the world's base level; old: what Mud Lab's code calls the edge (ML_E is 768 there all round)) */
const ML_A={x:0,z:1200,hx:3072,hz:768,cu:0,cv:0,m:140,h0:88,old:768};
const ML_E=(u,v)=>768+Math.max(Math.abs(u)-3072,Math.abs(v)-768);
const ML_NONE=-99,ML_CL=-88;          /* no water; the Lake's water */
/* a smooth line through waypoints, a point every 4 m (Catmull-Rom) */
function mlLine(P){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/4));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);}}
  o.push(P[P.length-1].slice());let s=0;for(let i=0;i<o.length;i++){if(i)s+=Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]);o[i][2]=s;}return o;}
/* ---------- THE LAND'S SHAPE ---------- */
/* the valley's middle line (v at x): it winds */
function mlAxis(x){return 70*Math.sin(x/820+.6)+35*Math.sin(x/310+2.1);}
/* W of the valley's floor along that line: basins and steps, as a valley a glacier cut has them */
function mlFloor(x){
  return 1.5+10*sst(250,900,x)       /* the Lake's shore and the bottom woods */
    +38*sst(950,1210,x)              /* the first step */
    +26*sst(1250,2300,x)             /* the middle woods */
    +50*sst(2370,2670,x)             /* the second step */
    +30*sst(2700,3900,x)             /* the high meadow, at the tree line */
    +105*sst(4020,4440,x)            /* THE HEADWALL */
    +18*sst(4440,5300,x)             /* the cirque */
    +45*sst(5100,5900,x);}           /* up to the Pass */
/* how far from its middle the valley's floor runs before its sides rise: a trough below, a wide bowl from the headwall up */
function mlFlat(x){return 250+150*sst(3700,4100,x);}
/* how high the valley's sides stand over its floor at the strip's edge */
function mlSideA(x){return 95+55*sst(1500,4200,x)+40*sst(4300,5600,x);}
/* the Lake, the Tarn, the Pass */
const ML_LAKE={u:-2592,v:40,ru:185,rv:245},ML_TARN={u:1790,v:-30,ru:95,rv:70,W:0},ML_PASS={u:2790,v:60};
const ML_BUTTE={u:2790,v:60,R:1,H:0},ML_LOOK={u:2790,v:60};   /* (names Mud Lab's other parts ask for: the Pass stands in) */
/* W, the land's height over the Lake's water, before anything is cut into it */
function mlProf(u,v){const x=u+3072,ax=mlAxis(x),d=Math.abs(v-ax),A=mlSideA(x);
  let W=mlFloor(x)+A*Math.pow(sst(mlFlat(x),860,d),1.1)+.012*Math.max(0,d-40);
  /* the valley's head: the land stands up round the east end, with the Pass a saddle in it */
  const hd=sst(5650,6144,x),sad=Math.exp(-Math.pow((v-ML_PASS.v)/330,2));
  W+=hd*(70*(1-.85*sad)+60*sst(250,700,Math.abs(v-ML_PASS.v)));
  return W;}
/* ---------- the land, with what wears it: gullies and spurs down the valley's sides, knolls, the head's crags; its
   soils, wet and woods ---------- */
function mlLand(u,v,o){
  const x=u+3072,ax=mlAxis(x),d=Math.abs(v-ax),n1=vn(u/9,v/9,831)-.5,n2=vn(u/37,v/37,832)-.5;
  let W=mlProf(u,v);
  const fl=mlFlat(x),side=sst(fl+20,fl+310,d),alp=sst(3700,4250,x),top=sst(4300,4700,x),wall=sst(3900,4050,x)*sst(4480,4380,x),bot=1-sst(640,900,x);
  /* GULLIES AND SPURS down the sides (they lie north and south), deeper higher up the valley */
  const g=Math.abs(fbm(u/190+1.3,v/620-2.2,2,960)-.5),g2=Math.abs(fbm(u/80+4.1,v/260+.7,2,961)-.5);
  const val=Math.pow(sst(.085,0,g),1.2),val2=sst(.06,0,g2),D=(5+7*alp)*side;
  W-=D*(val+.4*val2);W+=(4+7*alp)*side*(fbm(u/260+9,v/700,2,958)-.5);
  /* knolls and hollows on the floors, bigger humps on the sides, crags above the trees */
  W+=1.6*(fbm(u/70,v/70,2,963)-.5)*(1-.6*bot)+5*(fbm(u/210,v/210,3,964)-.5)*side+9*(fbm(u/120,v/120,3,965)-.5)*top*side;
  /* the soils: loam under the woods, peat in the hollows of the floors, clay for bare rock (the headwall's bands, the
     head's crags, gully walls above the trees), sand for scree under them */
  const steep=wall*(1-.5*sst(0,160,d))+top*side;
  let clay=Math.max(.75*sst(.5,.66,fbm(u/60,v/60,3,966))*steep,.55*val*alp*side,.8*sst(5600,6000,x)*sst(.42,.6,fbm(u/90,v/90,2,967))*side);
  let sand=Math.max(.6*sst(.5,.68,fbm(u/45+3,v/45,2,968))*top*side*(1-clay),.3*val*alp);
  let silt=.5*bot*sst(.5,.66,fbm(u/120,v/120,2,969))*(1-side),peat=(1-side)*(1-alp)*.8*sst(.58,.7,fbm(u/85,v/85,2,838));
  if(peat>.2)W-=.06*peat*(vn(u/2.2,v/2.2,839)-.3);
  /* wet: the floors damp, the sides drier, the high ground dry; gully bottoms and north-facing ground wetter */
  let moist=.36+.12*n2+.26*(1-side)-.16*alp+.16*val+.08*sst(0,400,v-ax);
  /* the woods: deep forest below (clearings in it, meadows along the stream), pines thinning to nothing at the tree
     line (W about 185 on the floor, lower on the bare headwall) */
  const tl=sst(205,150,W)*(1-.7*wall*sst(165,215,W)),mead=sst(150,40,d)*sst(.38,.56,fbm(u/170,v/170,2,972));
  let wood=tl*Math.max(.9*sst(.3,.46,fbm(u/230,v/230,3,970)),.5*side)*(1-.85*mead)*(1-.7*clay);
  o.h=W+ML_CL;o.clay=clay;o.silt=silt;o.peat=peat;o.sand=sand;o.moist=moist;o.wl=ML_NONE;o.wood=wood;
  o.x=x;o.ax=ax;o.dv=d;o.side=side;o.alp=alp;o.top=top;o.wall=wall;o.bot=bot;o.val=val;o.W=W;
  o.br=0;o.wa=wall;o.rim=top;o.butte=0;o.cliff=0;o.rimrock=0;return o;}
const MLL0={};
function mlLandH(u,v){return mlLand(u,v,MLL0).h;}
function mlHills(u,v){return mlLandH(u,v);}
/* ---------- THE STREAM: from the Tarn's lip (upstream, s = 0) down the valley's middle to the Lake ---------- */
const ML_CREEK=mlLine((()=>{const P=[];for(let x=4690;x>=760;x-=130)P.push([x-3072,mlAxis(x)+((x/130|0)%2?9:-9)]);P.push([-2592+ML_LAKE.ru-6,mlAxis(668)]);return P;})());
/* its bed and its pools, worked out once from the land along it (Rimrock Run's Cold Creek): the bed every 4 m (never
   rising downstream), each pool from s0 to s1 (m) at its own level wl, dep deep in its middle. A pool ends where the bed
   has fallen 55 cm, or after 56 m: long still pools in the basins, a stair of short ones down the steps */
const MLCK={B:null,P:null,pi:null};
function mlCreekInit(){if(MLCK.B)return;const C=ML_CREEK,n=C.length,B=new Float64Array(n),o={};
  for(let i=0;i<n;i++){mlLand(C[i][0],C[i][1],o);B[i]=o.h-1.2-2.2*o.wall;}
  for(let i=1;i<n;i++)B[i]=Math.min(B[i],B[i-1]-.004);
  const S=new Float64Array(n);for(let i=0;i<n;i++){let a=0,w=0;for(let d=-6;d<=6;d++){const j=i+d;if(j<0||j>=n)continue;const k=7-Math.abs(d);a+=B[j]*k;w+=k;}S[i]=a/w;}
  for(let i=1;i<n;i++)S[i]=Math.min(S[i],S[i-1]-.004);
  for(let i=0;i<n;i++)S[i]=Math.max(S[i],ML_CL-.2);
  const P=[],pi=new Int32Array(n);let i0=0;
  while(i0<n-1){let i1=i0+1;while(i1<n-1&&S[i0]-S[i1]<.55&&(C[i1][2]-C[i0][2])<56)i1++;
    P.push({s0:C[i0][2],s1:C[i1][2],wl:S[i1]+.22,dep:.3+.4*Math.min(1,(C[i1][2]-C[i0][2])/50)});for(let k=i0;k<i1;k++)pi[k]=P.length-1;i0=i1;}
  pi[n-1]=P.length-1;MLCK.B=S;MLCK.P=P;MLCK.pi=pi;}
/* (no river on this map: the names Mud Lab's other parts ask for, empty) */
const ML_RIVER=[[9e5,9e5,1,0,1,0,0],[9e5,9e5+10,1,0,1,0,10]],ML_CHAIN={s0:0,len:1,P:40,d0:.3,d1:.3};
const ML_TRAILS=[],ML_HOLES=[];
/* ---------- THE ROADS. kind: 0 dirt, 1 gravel, 2 asphalt. hw: half the road's width. Each runs from one junction to
   another (a, b: ML_NODES). A road is laid out as waypoints [u, v] with a smooth line through them (mlLine); its
   measured bends come from mlBends: a run of points [u, v] and circles [cu, cv, r, dir] (dir 1 a right-hand bend, -1 a
   left-hand one, as you drive it), joined by the straight that touches each circle: the bend's waypoints every 18
   degrees, the straight's every 40 m ---------- */
function mlBends(Q){
  /* (a corner: [u, v, r] with no dir is where two straights would meet, rounded to radius r: the circle that touches
     both, whichever way the road turns there) */
  Q=Q.map((q,i)=>{if(q.length!==3||!i||i===Q.length-1)return q;const p=Q[i-1],n=Q[i+1],ax=p[0]-q[0],az=p[1]-q[1],bx=n[0]-q[0],bz=n[1]-q[1],la=Math.hypot(ax,az),lb=Math.hypot(bx,bz),
      c=(ax*bx+az*bz)/(la*lb),h=Math.acos(Math.max(-1,Math.min(1,c)))/2;if(h>1.45)return [q[0],q[1]];
    let ex=ax/la+bx/lb,ez=az/la+bz/lb;const le=Math.hypot(ex,ez)||1,k=q[2]/Math.sin(h)/le;return [q[0]+ex*k,q[1]+ez*k,q[2],(-ax)*bz-(-az)*bx>0?1:-1];});
  const E=Q.map(q=>({u:q[0],v:q[1],r:q[2]||0,d:q[3]||0})),o=[],T=[];
  for(let i=0;i<E.length-1;i++){const a=E[i],b=E[i+1],Du=b.u-a.u,Dv=b.v-a.v,L=Math.hypot(Du,Dv),k=b.d*b.r-a.d*a.r;T.push(Math.atan2(Dv,Du)-Math.asin(Math.max(-1,Math.min(1,k/L))));}
  const put=(u,v)=>{const l=o[o.length-1];if(l){const L=Math.hypot(u-l[0],v-l[1]);if(L<1)return;const n=Math.floor(L/40);for(let k=1;k<=n;k++){const t=k/(n+1);if(L>55)o.push([l[0]+(u-l[0])*t,l[1]+(v-l[1])*t]);}}o.push([u,v]);};
  for(let i=0;i<E.length;i++){const e=E[i];if(!e.r){put(e.u,e.v);continue;}
    const t0=i?T[i-1]:T[i],t1=i<T.length?T[i]:T[i-1],a0=t0-e.d*Math.PI/2;let sw=((t1-t0)*e.d)%(2*Math.PI);if(sw<0)sw+=2*Math.PI;if(sw>2*Math.PI-.02)sw=0;
    const n=Math.max(1,Math.ceil(sw/(Math.PI/10)));for(let k=0;k<=n;k++){const a=a0+e.d*sw*k/n;put(e.u+e.r*Math.cos(a),e.v+e.r*Math.sin(a));}}
  return o;}
/* where, going east along the line v = the valley's middle + off, the land stands at W (mlProf: the land before its
   gullies) */
function mlFit(off,W,u0,u1){for(let k=0;k<40;k++){const m=(u0+u1)/2;if(mlProf(m,mlAxis(m+3072)+off)<W)u0=m;else u1=m;}return (u0+u1)/2;}
/* a stack of hairpins up a step in the land, as you drive it climbing east: n hairpins of radius r, their centres by
   turns on the lines offA and offB (metres south of the valley's middle; north is minus), the first one dir d0 (1 a
   right-hand bend, -1 left), each set where the land is dH higher than at the one before (the first: than at (uE,
   offE), where the stack is entered): so the road lies on the land all the way up. Two on the same line are never
   closer than gap */
function mlStack(uE,offE,offA,offB,r,d0,n,dH,gap){const o=[],H=mlProf(uE,mlAxis(uE+3072)+offE);
  for(let m=0;m<n;m++){const off=m%2?offB:offA;let u=mlFit(off,H+(m+.85)*dH,uE-200,uE+900);if(m>1)u=Math.max(u,o[m-2][0]+gap);if(m)u=Math.max(u,o[m-1][0]-30);
    o.push([u,mlAxis(u+3072)+off,r,m%2?-d0:d0]);}
  return o;}
/* what a road is made of is where it is. (The Mountain 4, his ask, Dec 2: "make all of the road gravel and asphalt":
   no dirt road any more.) The lower loop and its rung, west of the lower links' middle, are asphalt (they were dirt:
   their roads keep the names they were given, 'Dirt Loop', for the code; what the screen calls them is each road's
   label); the upper loop and its rung, east of the upper links' middle, asphalt; gravel between; and how wide each kind is (half its width, m: twice Build 1's, his ask, Dec 2: "twice as wide across the whole
   thing just to reinforce the like type of traction that you're on") */
function mlRoadKind(u){return u<-992||u>=848?2:1;}
const ML_RHW=[7.2,8,9.2];
const ML_NODES={N1:[-1072,-240],S1:[-1072,290],N2:[-912,-240],S2:[-912,290],N3:[768,-290],S3:[768,240],N4:[928,-290],S4:[928,240]};
const ML_ROADS=(()=>{const N=ML_NODES,R=[],rev=a=>a.slice().reverse(),A=(x,off)=>[x-3072,mlAxis(x)+off];
  /* (a road's line, eased: where a straight meets a curve the line through the waypoints can kink; ten passes of
     averaging each point with its neighbours round a kink off to about 30 m and move a 17 m hairpin by a couple of
     metres. The ends stay where the junctions are) */
  const ease=P=>{for(let p=0;p<10;p++){const q=P.map(a=>[a[0],a[1]]);for(let i=2;i<P.length-2;i++){P[i][0]=(q[i-1][0]+2*q[i][0]+q[i+1][0])/4;P[i][1]=(q[i-1][1]+2*q[i][1]+q[i+1][1])/4;}}
    let d=0;for(let i=0;i<P.length;i++){if(i)d+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);P[i][2]=d;}return P;};
  const road=(name,kind,hw,a,b,W,loop)=>R.push({name,label:name.replace('Dirt Loop','Lake Loop').replace('Asphalt Loop','Pass Loop'),kind:kind?kind:2,hw:ML_RHW[kind?kind:2],a,b,loop,y:null,pts:ease(mlLine([N[a]].concat(W,[N[b]])))});
  /* a rung: out of the rail the way the rail runs, a quarter turn, straight across the valley, a quarter turn back in
     (side 1: it bows east of its junctions; -1: west) */
  const rung=(a,b,side)=>mlBends([N[a],[N[a][0],N[a][1]+40,40,side],[N[b][0],N[b][1]-40,40,side],N[b]]).slice(1,-1);
  /* THE DIRT LOOP, clockwise from its top junction: west along the north side (the Woods Esses; the Drop: two hairpins
     down the valley's first step), the Lake Sweep round the Lake's north and west shore, the Lakeside Straight past the
     Paddock, and back up the south side (the Staircase: four tight hairpins) */
  const drop=mlBends([A(830,-208),A(900,-190).concat([32])].concat(mlStack(900-3072,-190,-300,-90,24,1,2,14,80),[A(1290,-270).concat([45]),A(1380,-266).concat([90]),A(1470,-285)]));
  const stair=mlBends([A(880,300),A(940,300).concat([22])].concat(mlStack(905-3072,300,110,300,17,1,4,8,76),[A(1300,255).concat([60]),A(1400,275).concat([90]),A(1540,225)]));
  road('Dirt Loop',0,3.6,'N1','S1',[].concat(
    [A(1890,-262),A(1750,-300),A(1610,-245)],rev(drop),
    mlBends([A(770,-222),[ML_LAKE.u,ML_LAKE.v,300,-1],[ML_LAKE.u+60,ML_LAKE.v+300],A(820,300)]),stair,
    [A(1680,290),A(1820,255),A(1920,262)]),1);
  road('Dirt Loop: Top Straight',0,3.6,'N1','S1',rung('N1','S1',1),1);
  /* the links from the dirt loop to the gravel loop */
  road('Lower Link North',1,4,'N1','N2',[[-992,N.N1[1]]],12);road('Lower Link South',1,4,'S1','S2',[[-992,N.S1[1]]],12);
  /* THE GRAVEL LOOP, clockwise: its Bottom Straight, east up the north side (the Switchbacks up the second step, the
     Meadow Esses), its Top Straight, back down the south side (the Long Esses, the Tumble: three wide hairpins) */
  road('Gravel Loop: Bottom Straight',1,4,'N2','S2',rung('N2','S2',-1),2);
  road('Gravel Loop North',1,4,'N2','N3',[].concat(
    mlBends([A(2250,-250),A(2330,-215).concat([40])].concat(mlStack(2330-3072,-215,-310,-95,26,1,2,16,80),[A(2760,-285).concat([50]),A(2900,-300).concat([90]),A(3040,-235)])),
    [A(3180,-285),A(3320,-325),A(3460,-275),A(3600,-240),A(3730,-262)]),2);
  road('Gravel Loop South',1,4,'S2','S3',[].concat(
    mlBends([A(2250,285),A(2330,240).concat([40])].concat(mlStack(2330-3072,240,115,330,34,1,3,13,100),[A(2780,290).concat([50]),A(2920,305).concat([90]),A(3060,250)])),
    [A(3200,195),A(3340,245),A(3480,300),A(3620,262),A(3740,266)]),2);
  road('Gravel Loop: Top Straight',1,4,'N3','S3',rung('N3','S3',1),2);
  /* the links from the gravel loop to the asphalt loop */
  road('Upper Link North',2,4.6,'N3','N4',[[848,N.N3[1]]],23);road('Upper Link South',2,4.6,'S3','S4',[[848,N.S3[1]]],23);
  /* THE ASPHALT LOOP, clockwise: its Bottom Straight at the headwall's foot, the Hairpins (four, up the north side of
     the headwall), the Cirque Sweepers, the Summit Curve over the Pass, the Balcony along the cirque's south side, and
     the Descent (four wider hairpins down the headwall's south side) */
  const hair=mlBends([[N.N4[0]+20,N.N4[1]],[N.N4[0]+75,N.N4[1],34]].concat(mlStack(N.N4[0]+50,-262,-400,-105,21,1,4,21.5,92),[A(4520,-250).concat([45]),A(4620,-262).concat([90]),A(4760,-250)]));
  const desc=mlBends([[N.S4[0]+20,N.S4[1]],[N.S4[0]+75,N.S4[1],34]].concat(mlStack(N.S4[0]+50,266,360,85,28,-1,4,21,96),[A(4540,225).concat([45]),A(4640,240).concat([90]),A(4760,262)]));
  road('Asphalt Loop: Bottom Straight',2,4.6,'N4','S4',rung('N4','S4',-1),3);
  road('Asphalt Loop',2,4.6,'N4','S4',[].concat(hair,
    [A(4900,-205),A(5040,-235),A(5180,-262),A(5310,-250)],
    mlBends([A(5420,-232),[ML_PASS.u-235,ML_PASS.v,235,1],A(5420,232)]),
    [A(5310,255),A(5180,225),A(5040,262),A(4900,230)],rev(desc)),3);
  return R;})();
/* each road's heights: the land along it evened out over 100 m, pinned to its junctions' heights at its ends (level for
   24 m there), never steeper than its kind allows (dirt and gravel 10%, asphalt 9.5%), and half that round a tight bend */
const ML_NODEY={};
function mlNodeY(k){if(ML_NODEY[k]!==undefined)return ML_NODEY[k];const p=ML_NODES[k];let a=0,n=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){a+=mlLandH(p[0]+i*12,p[1]+j*12);n++;}return ML_NODEY[k]=a/n;}
function mlRoadY(R){if(R.y)return R.y;const P=R.pts,n=P.length,raw=new Float64Array(n),y=new Float64Array(n),L=P[n-1][2];
  for(let i=0;i<n;i++)raw[i]=mlLandH(P[i][0],P[i][1]);
  for(let i=0;i<n;i++){let a=0,w=0;for(let d=-25;d<=25;d++){const j=i+d;if(j<0||j>=n)continue;const k=26-Math.abs(d);a+=raw[j]*k;w+=k;}y[i]=a/w;}
  const ya=mlNodeY(R.a),yb=mlNodeY(R.b),ea=ya-y[0],eb=yb-y[n-1];
  for(let i=0;i<n;i++){const s=P[i][2],t=s/L;y[i]+=ea*(1-t)+eb*t;const ka=sst(60,24,s),kb=sst(60,24,L-s);y[i]=y[i]*(1-ka)*(1-kb)+ya*ka*(1-kb)+yb*kb;}
  /* (how tight the road bends at each point: the grade it may have there) */
  const G=new Float64Array(n),G0=R.kind===2?.095:.10;R.rad=new Float64Array(n);
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-3)],b=P[i],c=P[Math.min(n-1,i+3)],x1=b[0]-a[0],z1=b[1]-a[1],x2=c[0]-b[0],z2=c[1]-b[1],
      cr=Math.abs(x1*z2-z1*x2),l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2),l3=Math.hypot(c[0]-a[0],c[1]-a[1]),r=cr<1e-6?9999:l1*l2*l3/(2*cr);
    R.rad[i]=r;G[i]=G0*(.5+.5*sst(18,45,r));}
  for(let p=0;p<60;p++){
    for(let i=1;i<n-1;i++){const g=Math.min(G[i],G[i-1])*(P[i][2]-P[i-1][2]);y[i]=Math.min(Math.max(y[i],y[i-1]-g),y[i-1]+g);}
    for(let i=n-2;i>0;i--){const g=Math.min(G[i],G[i+1])*(P[i+1][2]-P[i][2]);y[i]=Math.min(Math.max(y[i],y[i+1]-g),y[i+1]+g);}}
  /* (the corners the limit leaves, rounded) */
  for(let p=0;p<2;p++){const t=Float64Array.from(y);for(let i=1;i<n-1;i++){let a=0,w=0;for(let d=-5;d<=5;d++){const j=i+d;if(j<0||j>=n)continue;const k=6-Math.abs(d);a+=t[j]*k;w+=k;}
    const s=P[i][2],e=sst(0,40,Math.min(s,L-s));y[i]=t[i]+(a/w-t[i])*e;}}
  return R.y=y;}
/* the Paddock: a packed pad on the Lake's east shore, beside the dirt loop, where you start */
const ML_PITS={u:-2340,v:374,a:70,b:20,lv:null};
/* THE DRIFT LOT (The Mountain 4, his ask: "a large parking lot sized drift area"): a level sheet of asphalt 190 m by
   240 m on the valley's floor east of the Lake, open along its south side onto the Lakeside Straight, across the road
   from the Paddock; a white line round it */
const ML_LOT={u:-2270,v:214,a:95,b:120,lv:null};
/* (The Mountain 7) THE SUMMIT AND THE LEAP, beyond the strip: their shapes are in mlOuter's part below */
const ML_SUM={u:1900,v:-6400,H:3048,r0:30,L:80};
const ML_LEAP={u:2000,v0:-2070,v1:-990,H:1127.8,hw:15,side:1.5,face:8,back:300};
const ML_TOP=2900,ML_TOPD=100;
/* (what the game's other parts ask the world for that this map has none of: no Bog, no Hill Climb, no jumps) */
const ML_BOG=null,ML_CLIMB=null;function mlClimbY(){return 0;}function mlClimbS(){return 0;}
const ML_X={lot:ML_LOT,jumps:[],river:ML_RIVER,chain:ML_CHAIN,creek:ML_CREEK,roads:ML_ROADS,nodes:ML_NODES,butte:ML_BUTTE,look:ML_LOOK,lake:ML_LAKE,tarn:ML_TARN,pass:ML_PASS,sum:ML_SUM,leap:ML_LEAP,onLeap:(u,v)=>mlOnLeap(u,v)};
/* the places for the map: name, where, what (for its mark), and 1 for the main places (2: on the map's MOUNTAINS view
   too) */
const ML_PLACES=[['THE SUMMIT',ML_SUM.u,ML_SUM.v,'hill',2],['THE LEAP',ML_LEAP.u,(ML_LEAP.v0+ML_LEAP.v1)/2,'camp',2],
  ['THE PADDOCK',ML_PITS.u,ML_PITS.v,'camp',1],['THE LAKE',ML_LAKE.u,ML_LAKE.v,'water',2],['LOWER WOODS',-1900,0,'hill',1],
  ['UPPER WOODS',-300,0,'hill',1],['HIGH MEADOW',500,0,'hill',1],['THE HEADWALL',1150,-150,'hill',1],['THE HAIRPINS',1200,-540,'trail',1],
  ['THE TARN',ML_TARN.u,ML_TARN.v,'water',1],['THE CIRQUE',2100,0,'hill',1],['THE PASS',ML_PASS.u,ML_PASS.v,'hill',2],
  ['THE DRIFT LOT',ML_LOT.u,ML_LOT.v,'camp',1],['LAKE LOOP',-2040,452,'trail'],['GRAVEL LOOP',60,460,'trail'],['PASS LOOP',1910,500,'trail']];
/* ---------- quick nearest-line lookups: each line's segments in 32 m buckets ---------- */
const ML_RVPAD=160;
const ML_BK=32,ML_BO=ML_A.hx+ML_A.m,ML_BN=Math.ceil(2*(ML_A.hx+ML_A.m)/ML_BK)+2;
const ML_IDX={river:new Map(),trail:new Map(),creek:new Map(),road:new Map()};
(()=>{const put=(M,ln,P,k)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],pad=k;
    const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-pad+ML_BO)/ML_BK)),i1=Math.min(ML_BN-1,Math.floor((Math.max(a[0],b[0])+pad+ML_BO)/ML_BK)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-pad+ML_BO)/ML_BK)),j1=Math.floor((Math.max(a[1],b[1])+pad+ML_BO)/ML_BK);
    for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const key=j*ML_BN+q;let L=M.get(key);if(!L)M.set(key,L=[]);L.push(ln,i);}}};
  put(ML_IDX.creek,0,ML_CREEK,70);ML_ROADS.forEach((r,n)=>put(ML_IDX.road,n,r.pts,34));})();
function mlNear(M,lines,u,v,o){o.d=1e9;o.n=-1;const L=M.get(Math.floor((v+ML_BO)/ML_BK)*ML_BN+Math.floor((u+ML_BO)/ML_BK));if(!L)return o;
  for(let q=0;q<L.length;q+=2){const n=L[q],i=L[q+1],P=lines(n),a=P[i],b=P[i+1],ex=b[0]-a[0],ez=b[1]-a[1],ll=ex*ex+ez*ez||1;let f=((u-a[0])*ex+(v-a[1])*ez)/ll;f=f<0?0:f>1?1:f;
    const dx=u-a[0]-ex*f,dz=v-a[1]-ez*f,d=dx*dx+dz*dz;if(d<o.d){o.d=d;o.n=n;o.i=i;o.f=f;}}
  o.d=Math.sqrt(o.d);return o;}
/* the nearest road, and the nearest other road (where two meet, the ground lies between their heights) */
function mlNear2(u,v,o){o.d=1e9;o.n=-1;o.d2=1e9;o.n2=-1;const L=ML_IDX.road.get(Math.floor((v+ML_BO)/ML_BK)*ML_BN+Math.floor((u+ML_BO)/ML_BK));if(!L)return o;
  for(let q=0;q<L.length;q+=2){const n=L[q],i=L[q+1],P=ML_ROADS[n].pts,a=P[i],b=P[i+1],ex=b[0]-a[0],ez=b[1]-a[1],ll=ex*ex+ez*ez||1;let f=((u-a[0])*ex+(v-a[1])*ez)/ll;f=f<0?0:f>1?1:f;
    const dx=u-a[0]-ex*f,dz=v-a[1]-ez*f,d=dx*dx+dz*dz;
    if(n===o.n){if(d<o.d){o.d=d;o.i=i;o.f=f;}}
    else if(d<o.d){if(o.n>=0){o.d2=o.d;o.n2=o.n;o.i2=o.i;o.f2=o.f;}o.d=d;o.n=n;o.i=i;o.f=f;}
    else if(n===o.n2){if(d<o.d2){o.d2=d;o.i2=i;o.f2=f;}}
    else if(d<o.d2){o.d2=d;o.n2=n;o.i2=i;o.f2=f;}}
  o.d=Math.sqrt(o.d);o.d2=Math.sqrt(o.d2);return o;}
const ML_RV_F=n=>ML_RIVER,ML_TR_F=n=>ML_TRAILS[n].pts,ML_CK_F=n=>ML_CREEK,ML_RD_F=n=>ML_ROADS[n].pts;
/* ---------- the world's own ground: the land, and what is in it and built on it ---------- */
const MLTQ={d:0,n:-1,i:0,f:0},MLCQ={d:0,n:-1,i:0,f:0},MLRQ={d:0,n:-1,i:0,f:0,d2:0,n2:-1,i2:0,f2:0};
function mlZone(u,v,o){
  mlLand(u,v,o);
  const e=ML_E(u,v),n2=vn(u/37,v/37,832)-.5;
  let h=o.h,clay=o.clay,silt=o.silt,peat=o.peat,sand=o.sand,wl=ML_NONE,moist=o.moist,wood=o.wood,trk=0,ck=0,road=0,rk=0,lake=0,rd=99;
  /* THE STREAM: its little valley, its channel, its pools; gravel bars and wet meadow beside it, willows here and there */
  mlCreekInit();mlNear(ML_IDX.creek,ML_CK_F,u,v,MLCQ);
  if(MLCQ.n>=0&&MLCQ.d<70){const C=ML_CREEK,i=MLCQ.i,f=MLCQ.f,s=C[i][2]+(C[i+1][2]-C[i][2])*f,B=MLCK.B[i]+(MLCK.B[i+1]-MLCK.B[i])*f,d=MLCQ.d,
      P=MLCK.P[MLCK.pi[f<.5?i:i+1]],hw=1.8+3.4*s/C[C.length-1][2],sd=.14+.3*o.wall;
    h=Math.min(h,B+.5+Math.max(0,d-hw)*sd);
    if(d<hw*1.15){const sh=Math.max(0,1-(d/hw)*(d/hw)),al=sst(0,2,s-P.s0)*sst(0,3,P.s1-s),bed=Math.min(B+.15,P.wl-P.dep*sh*al-.04);
      h=Math.min(h,bed);if(d<hw*1.05)wl=P.wl;ck=1;}
    const bank=sst(hw+14,hw+1,d);sand=Math.max(sand,.7*sst(hw+1.5,hw-.5,d));silt=Math.max(silt,.4*bank*(1-sst(hw+1,hw-.5,d))*(1-o.alp));moist=Math.max(moist,.85-.4*sst(hw,hw+30,d));
    wood*=sst(hw+2,hw+9,d);}
  /* THE LAKE: still water 3 m deep in its middle, a sand beach on its east shore (the Paddock's side), reeds' muck west */
  {const K=ML_LAKE,r=Math.hypot((u-K.u)/K.ru,(v-K.v)/K.rv)+.07*n2+.05*(fbm(u/120,v/120,2,871)-.5),m=(1-r)*K.ru;
    if(m>-26){const east=sst(K.u-40,K.u+90,u);
      if(m>0){h=Math.min(h,ML_CL-.05-3*sst(0,70,m));wl=ML_CL;lake=1;sand=Math.max(sand,.85*east*(1-sst(5,16,m)));silt=Math.max(silt,.6*(1-east)*sst(2,14,m));moist=1;wood=0;}
      else{h=Math.min(h,ML_CL+.04+(h-ML_CL)*sst(0,26,-m));moist=Math.max(moist,1-.5*sst(0,22,-m));sand=Math.max(sand,.7*east*sst(-16,-3,m));wood*=sst(-5,-14,m);}}}
  /* THE TARN: a small cold lake in the cirque, at its own level, bare stony shores */
  {const K=ML_TARN;if(!K.W)K.W=mlLandH(K.u,K.v)-1.6;const r=Math.hypot((u-K.u)/K.ru,(v-K.v)/K.rv)+.08*n2,m=(1-r)*K.rv;
    if(m>-18){if(m>0){h=Math.min(h,K.W-.05-2.2*sst(0,36,m));wl=K.W;lake=2;sand=Math.max(sand,.7*(1-sst(3,12,m)));moist=1;wood=0;}
      else{h=Math.min(h,K.W+.05+(h-K.W)*sst(0,18,-m));moist=Math.max(moist,.9-.5*sst(0,16,-m));sand=Math.max(sand,.5*sst(-12,-2,m));}}}
  /* the Paddock: a level pad of packed gravel, dry */
  {const P=ML_PITS,r=Math.max(Math.abs(u-P.u)/P.a,Math.abs(v-P.v)/P.b);if(r<1.5){if(P.lv===null){const R0=ML_ROADS[0],Y0=mlRoadY(R0);let b=1e9;for(let i=0;i<R0.pts.length;i++){const q=Math.hypot(R0.pts[i][0]-P.u,R0.pts[i][1]-P.v);if(q<b){b=q;P.lv=Y0[i];}}}const k=sst(1.5,1,r),on=sst(1.05,.95,r);
      h=h+(P.lv-h)*k;clay=clay*(1-on)+.45*on;silt*=1-on;peat*=1-on;sand*=1-on;moist=moist*(1-k)+.16*k;wood*=1-k;trk=Math.max(trk,on);if(k>.5)wl=ML_NONE;}}
  /* THE ROADS: each laid to its own heights, a slight crown, the ground beside it cut or filled to meet it over 10 m;
     where two meet, the ground lies between the two by how near each is. No trees within 4 m of the edge */
  mlNear2(u,v,MLRQ);
  if(MLRQ.n>=0&&MLRQ.d<34){const R=ML_ROADS[MLRQ.n],Y=mlRoadY(R),d=MLRQ.d;const kind=mlRoadKind(u),hw=ML_RHW[kind];let y=Y[MLRQ.i]+(Y[MLRQ.i+1]-Y[MLRQ.i])*MLRQ.f,k=sst(R.hw+12,R.hw+1.5,d),on=sst(hw+.9,hw-.3,d),dn=d;rd=d;
    if(MLRQ.n2>=0&&MLRQ.d2<34){const R2=ML_ROADS[MLRQ.n2],Y2=mlRoadY(R2),y2=Y2[MLRQ.i2]+(Y2[MLRQ.i2+1]-Y2[MLRQ.i2])*MLRQ.f2,k2=sst(R2.hw+12,R2.hw+1.5,MLRQ.d2),on2=sst(R2.hw+.9,R2.hw-.3,MLRQ.d2);
      const w1=k*k+1e-6,w2=k2*k2;y=(y*w1+y2*w2)/(w1+w2);k=Math.max(k,k2);}
    y+=.05*sst(hw,0,dn)*on;
    h=h+(y-h)*k;if(k>.5&&wl>ML_NONE+1&&wl<h+.05)wl=ML_NONE;
    /* (a road's own ground: dirt is the soil packed, gravel a bed of stone, asphalt sealed) */
    clay=clay*(1-on)+(kind===0?.4:.2)*on;silt*=1-on;peat*=1-on;sand=sand*(1-on)+(kind===1?.3:0)*on;moist=moist*(1-k)+(kind===0?.3:.14)*k;
    trk=Math.max(trk,on);road=on;rk=kind;wood*=sst(hw+3,hw+8,d);}
  /* THE DRIFT LOT: level, at the Lakeside Straight's own height beside it; the ground round it brought to it over 10 m */
  let lot=0;{const P=ML_LOT,m=Math.min(P.a-Math.abs(u-P.u),P.b-Math.abs(v-P.v));
    if(m>-13){if(P.lv===null){const R0=ML_ROADS[0],Y0=mlRoadY(R0);let b=1e9;for(let i=0;i<R0.pts.length;i++){const q=Math.hypot(R0.pts[i][0]-P.u,R0.pts[i][1]-(P.v+P.b));if(q<b){b=q;P.lv=Y0[i];}}}
      const k=sst(-12,1.5,m),on=sst(-.9,.3,m);h=h+(P.lv-h)*k;if(k>.5)wl=ML_NONE;
      clay=clay*(1-on)+.2*on;silt*=1-on;peat*=1-on;sand*=1-on;moist=moist*(1-k)+.14*k;wood*=1-sst(-8,-3,m);trk=Math.max(trk,on);road=Math.max(road,on);if(on>.5)rk=2;lot=on;
      rd=Math.min(rd,Math.max(0,ML_RHW[2]-m));}}
  /* the bank along the long sides and the ends: rising 6 m */
  const bank=sst(724,752,e+n2*10);h+=6*bank;if(bank>.2)wl=ML_NONE;
  moist=Math.max(0,Math.min(1,moist));
  if(wl>ML_NONE+1)wood=0;wood*=1-bank;
  /* grass: meadow wherever it is not wooded, bare or wet; thinner the higher it is (alpine turf, then stone) */
  const grass=(1-wood)*(1-sst(.3,.7,clay+sand+peat+silt))*(wl>ML_NONE+1?0:1)*(.6+.4*sst(.15,.5,moist))*(1-trk)*(1-.55*o.top*sst(.35,.6,fbm(u/50,v/50,2,973)));
  o.h=h;o.clay=clay;o.silt=silt;o.peat=peat;o.sand=sand;o.moist=moist;o.wl=wl;o.grass=Math.max(0,Math.min(1,grass));o.wood=wood;o.trail=99;
  o.strip=0;o.stripD=99;o.trk=trk;o.jmp=0;o.isle=0;o.lake=lake;o.lane=0;o.bogK=0;o.dc=1e9;
  o.rv=0;o.rvD=1e9;o.rvW=0;o.rvS=0;o.slough=0;o.ck=ck;o.road=road;o.rk=rk;o.rd=rd;o.lot=lot;o.oxbow=0;return o;}
const MLZ={};
function mlBaseH(u,v){return mlZone(u,v,MLZ).h;}
function mlMat(u,v,o){mlZone(u,v,o);o.mud=Math.max(o.silt,o.peat);o.rock=0;
  o.code=o.wl>ML_NONE+1&&o.wl>o.h+.12?SF.water:o.road>.5?(o.rk===2?SF.asphalt:o.rk===1?SF.gravel:SF.trail):(o.silt>.5||o.peat>.5)&&o.moist>.5?SF.mud:o.sand>.5?SF.sand:o.grass>.5?SF.grass:SF.dirt;return o;}
function mlLevel(){return ML_A.h0;}
/* the world's own ground every CM metres, rows j0 up to j1 of a layer M across whose corner is at (u0, v0): what the
   soil keeps for all of the world (src/ml-soil.js mlPrepStep), and the same packed for its two pictures on the graphics
   card. Here, inside the generator, so that background workers can make it as they make the land */
const ML_HF=new Float32Array(1),ML_HU=new Uint32Array(ML_HF.buffer);
function mlHalfW(v){ML_HF[0]=v;const x=ML_HU[0],s=(x>>>16)&0x8000;let e=((x>>>23)&0xff)-112;const m=x&0x7fffff;
  if(e<=0){if(e<-10)return s;return s|(((m|0x800000)>>>(13-e))+1>>>1);}if(e>=31)return s|0x7c00;const h=s|(e<<10)|(m>>>13);return (m&0x1000)?h+1:h;}
function mlLayerRows(u0,v0,CM,M,j0,j1){const n=(j1-j0)*M,B=new Float32Array(n),Wl=new Float32Array(n),Mo=new Uint8Array(n),Ms=new Uint8Array(n*4),Gr=new Uint8Array(n),Wd=new Uint8Array(n),Tr=new Uint8Array(n),S0=new Uint16Array(n*4),S1=new Uint8Array(n*4),o={};
  for(let j=j0;j<j1;j++)for(let i=0;i<M;i++){const k=(j-j0)*M+i;mlZone(u0+(i+.5)*CM,v0+(j+.5)*CM,o);
    B[k]=o.h;Wl[k]=o.wl>-90?o.wl:o.h-1;Mo[k]=Math.round(o.moist*255);const w=[o.clay,o.silt,o.peat,o.sand];for(let c=0;c<4;c++)S1[k*4+c]=Ms[c*n+k]=Math.round(Math.max(0,Math.min(1,w[c]))*255);
    Gr[k]=Math.round(o.grass*255);Wd[k]=Math.round(o.wood*255);Tr[k]=o.trail<3.6?Math.round(255*(1-o.trail/3.6)):o.trk>.6?150:0;
    /* (the picture's second texture has no silt on this map: its place carries how near the road's middle is, 255 at it,
       0 at 12.75 m and beyond, for the ground's shader to paint the roads from: src/ml-look.glsl) */
    S1[k*4+1]=Math.round(255*Math.max(0,1-o.rd/12.75));
    S0[k*4]=mlHalfW(B[k]);S0[k*4+1]=mlHalfW(Wl[k]);S0[k*4+2]=mlHalfW(Mo[k]/255);S0[k*4+3]=mlHalfW(Gr[k]>=Wd[k]?Gr[k]/255:-Wd[k]/255);}
  return {j0,j1,B,Wl,Mo,Ms,Gr,Wd,Tr,S0,S1};}
/* the country round it, out to the edge of the world: the valley's sides carried on up to ridges either side, peaks
   round its head in the east, lower wooded hills out west beyond the Lake: everything you look at has a skyline */
function mlOuter(x,z,o){
  const A=ML_A,u=x-A.x,v=z-A.z,uc=Math.max(-A.hx,Math.min(A.hx,u)),vc=Math.max(-A.hz,Math.min(A.hz,v)),sd=Math.max(0,Math.abs(v)-A.hz),ed=Math.max(0,Math.abs(u)-A.hx),xx=uc+3072,up=sst(600,5600,xx);
  /* (The Mountain 6, his ask, Dec 2: "can we make a mountain that's like twice as big?" Every length here is twice
     what it was and every height over the strip's edge twice what it was, so the mountains are twice as high and reach
     twice as far out, and no steeper: what could be climbed in low range with the lockers still can be, for twice as
     long. Beside the strip: a steady climb for 1,800 m (16% in the west, 46% beside the Pass), a rise on top of it
     that is all there by 3,000 m out, and rolling ground on that; beyond the east end: 35% for 1,400 m and a rise on
     top; beyond the west end, past the Lake: low hills) */
  let h=A.h0+ML_CL+mlProf(uc,vc)+6+(.16+.3*up)*Math.min(sd,1800)+(120+340*up)*sst(400,3000,sd)*(.5+fbm(x/1600,z/1600,2,826));
  h+=u>0?(.35*Math.min(ed,1400)+380*sst(300,3200,ed)*(.5+fbm(x/1400+5,z/1400,2,828))):(.02*Math.min(ed,3000)+70*sst(400,3000,ed)*fbm(x/1200,z/1200,2,829));
  h+=3.2*(fbm(x/420,z/420,3,821)-.5)+1.1*(fbm(x/90,z/90,2,822)-.5)+(36+80*up)*(fbm(x/520,z/520,3,827)-.5)*sst(100,500,Math.max(sd,ed));
  /* (The Mountain 7) no mountain over 9,850 ft: the few tops that reached 10,360 are eased down, never steeper, so the
     Summit is the highest; then the Summit and the Leap (below), each where it stands over the mountains */
  if(h>ML_TOP)h=ML_TOP+ML_TOPD*Math.tanh((h-ML_TOP)/ML_TOPD);
  h=mlSmax(h,mlSummit(u,v,x,z),40);const lp=mlLeap(u,v);h=mlSmax(h,lp,40);
  const run=mlOnLeap(u,v)&&lp>h-.5;
  const bare=sst(.6,.72,fbm(x/55,z/55,3,823)),grass=run?0:Math.max(0,1-bare)*(.8+.2*vn(x/7,z/7,824));
  o.h=h;o.grass=grass;o.rock=0;o.mud=0;o.salt=0;o.sand=0;o.code=run?SF.asphalt:grass>.5?SF.grass:SF.dirt;o.leap=run?1:0;return o;}
/* ---------- THE SUMMIT AND THE LEAP (The Mountain 7) ----------
   His words, Dec 2: "a quick button to jump to the peak of that tallest 10,000-foot mountain", "a couple spots that
   maybe are obvious that you could jump off of and get like enough air to make it all the way back down to the
   valley", "don't add anything to it except a couple of places we could jump". Both are beyond the strip, in mlOuter:
   each is a shape of its own, and the ground is the higher of it and the mountains, the seam between them rounded
   over about 40 m (mlSmax), so nothing else of the mountains changes.
   THE SUMMIT: a broad cone north of the Cirque, its top level and 66 m across at exactly 10,000 ft (3,048 m), its
   east, south and north faces 36 to 46% (54% at the most over any 50 m with the rolling ground on them; the
   mountains' own climb beside the Pass is 46%), its west face steeper (below), reaching down to the mountains 2 to
   3 km out. It stands 5.6 km north of the strip: nearer, a cone no steeper than that would have swallowed the
   valley's side down to the strip's edge (the ground rises 47% from there to about 4,600 ft, then gently). The few
   tops beyond that reached 10,360 ft are eased down to under 9,850 (mlOuter, above).
   THE LEAP: a spur off the mountainside, pointing south at the Cirque: a level asphalt runway 30 m wide and 995 m long
   along its crest at 3,700 ft (1,127.8 m), joined at its back to the mountainside where the mountainside is that high;
   its sides fall at 150%, its end is a cliff of 8 in 1 to the mountainside 580 m below, its lip 220 m out from the
   strip. Off its lip at 60, 80 and 100 mph a car flies 13 to 14.5 s, 290, 420 and 550 m out and 710, 785 and 840 m
   down: onto the valley's side under the strip's edge at 60, onto the Cirque's floor at 100 (src/ml-leap.js makes
   that fall landable) */
/* the higher of a and b, the seam rounded over k metres (no higher than either by more than k/4) */
function mlSmax(a,b,k){const d=Math.abs(a-b);return d<k?Math.max(a,b)+(k-d)*(k-d)/(4*k):Math.max(a,b);}
/* the Summit's cone: level to 30 m out, rounded over the next 80, then falling at 32 to 42% by which way you go down
   (a slow wave round it: ridges and gullies), a little rolling ground on its sides. Its west face falls at up to 82%:
   the mountains are low out there (1,800 ft north of the Lake), and a cone of 46% all round would have reached 7 km
   out over them. The east, south and north faces are the ones to drive. From 4.2 km out (it has met the mountains
   all round by 3.1 km) it dives under them, so it never comes up again where they fall away to the valley */
function mlSummit(u,v,x,z){const S=ML_SUM,du=u-S.u,dv=v-S.v,r=Math.hypot(du,dv),d=Math.max(0,r-S.r0);if(r>9000)return -1e4;
  const c=r>1?du/r:1,s=r>1?dv/r:0,sl=Math.max(.36,Math.min(.46,.41+.16*(fbm(c*.8+7.1,s*.8+3.3,2,841)-.5)))+.4*sst(-.3,1,-c),D=(d<S.L?d*d/(2*S.L):d-S.L/2)+.6*Math.max(0,r-4200);
  return S.H-sl*D+sst(0,250,d)*(8*(fbm(x/300,z/300,3,842)-.5)+2*(fbm(x/90,z/90,2,843)-.5));}
/* the Leap's spur: its crest level at H from its back to its lip; its sides falling at 150% either side of the 30 m
   crest, its end at 8 in 1 south of the lip; north of the back it goes down into the mountainside (which stands over it
   there) */
function mlLeap(u,v){const L=ML_LEAP,a=Math.max(0,Math.abs(u-L.u)-L.hw),b=Math.max(0,v-L.v1),c=Math.max(0,L.v0-L.back-v);
  return L.H-Math.max(L.side*a,L.face*b)-3*c;}
/* (on the runway: the crest, from the back to the lip) */
function mlOnLeap(u,v){const L=ML_LEAP;return Math.abs(u-L.u)<L.hw&&v>L.v0&&v<L.v1;}
const MLM={};
function mlCore(x,z,o){
  const A=ML_A,u=x-A.x,v=z-A.z,e=ML_E(u,v)-A.old;
  if(e>A.m)mlOuter(x,z,o);
  else{const cu=Math.max(-A.hx,Math.min(A.hx,u)),cv=Math.max(-A.hz,Math.min(A.hz,v));mlMat(cu,cv,MLM);const h=A.h0+MLM.h;
    o.h=h;o.code=MLM.code===SF.water?SF.mud:MLM.code;o.grass=MLM.grass;o.rock=0;o.mud=MLM.mud;o.salt=0;o.sand=MLM.sand;
    if(e>0){const g={};mlOuter(x,z,g);const f=sst(0,A.m,e),g0=Math.max(MLM.grass,MLM.sand*.8);o.h=h+(g.h-h)*f;o.grass=g0+(g.grass-g0)*f;o.sand=0;if(o.code===SF.sand)o.code=SF.grass;}}
  o.h+=rimAt(x,z);o.ramp=0;o.wet=0;o.wl=o.h;o.B=o.h;o.rk=0;o.k=0;o.tm=0;o.tin=0;return o;}
/* the woods' trees, chunk by chunk (genStatic hands in its own addTree): a tree every 6 m or so where it's wooded,
   broadleaf and pine mixed in the lower woods, pines only from the first step up */
function mlTrees(x0,z0,x1,z1,addTree){
  const A=ML_A,S=6.2,o={};
  for(let z=Math.floor(z0/S)*S;z<z1;z+=S)for(let x=Math.floor(x0/S)*S;x<x1;x+=S){
    const jx=x+hs(Math.round(x),Math.round(z),861)*S,jz=z+hs(Math.round(x),Math.round(z),862)*S;if(jx<x0||jx>=x1||jz<z0||jz>=z1)continue;
    const u=jx-A.x,v=jz-A.z;if(ML_E(u,v)>A.old-20)continue;mlZone(u,v,o);
    if(o.wood<.05||hs(Math.round(jx*3),Math.round(jz*3),863)>o.wood*.95)continue;
    const pine=hs(Math.round(jx),Math.round(jz),864)<.35+.65*sst(20,60,o.W),sc=(.8+.55*hs(Math.round(jx*2),Math.round(jz*2),865))*(1-.35*sst(140,200,o.W));
    addTree(jx,jz,pine?3:hs(Math.round(jx),Math.round(jz),866)<.5?0:1,sc,1);}}
/* the place's name for the screen */
function mlPlace(u,v){const e=ML_E(u,v);
  /* (The Mountain 7) beyond the strip: the Summit's top, the Leap's spur, else the mountains */
  if(e>752){if(Math.hypot(u-ML_SUM.u,v-ML_SUM.v)<250)return 'The Summit';const L=ML_LEAP;if(Math.abs(u-L.u)<L.hw+40&&v>L.v0-60&&v<L.v1+20)return 'The Leap';return 'Outside';}
  if(e>724)return 'The bank';
  const o=mlZone(u,v,{});
  if(Math.max(Math.abs(u-ML_PITS.u)/ML_PITS.a,Math.abs(v-ML_PITS.v)/ML_PITS.b)<1.1)return 'The Paddock';
  if(o.lot>.5)return 'The Drift Lot';
  if(o.road>.5){mlNear2(u,v,MLRQ);if(MLRQ.n>=0)return ML_ROADS[MLRQ.n].label;}
  if(o.lake===1)return 'The Lake';if(o.lake===2)return 'The Tarn';
  if(o.ck)return 'The Stream';
  if(Math.hypot(u-ML_PASS.u,v-ML_PASS.v)<160)return 'The Pass';
  if(o.x<700)return 'The Lakeshore';if(o.x<2080)return 'The Lower Woods';if(o.x<2700)return 'The Upper Woods';if(o.x<3920)return 'The High Meadow';
  if(o.x<4420)return 'The Headwall';return 'The Cirque';}
