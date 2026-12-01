/* The roads' numbers: node tools/probe.js   (from the map's folder)
   each road: its length, how much it climbs, its steepest 40 m, its tightest bend, the deepest cut and the highest
   fill under it (the road against the land it was laid on), and whether it ever comes within 40 m of another stretch
   of road that is not its neighbour along the line. Then the twelve races' lengths. */
const W=require('./world.js').load(),N0=()=>W.ML_NODES,R=W.ML_ROADS,ft=m=>Math.round(m*3.281),mi=m=>(m/1609.34).toFixed(2);
const o={};let all=0;
for(const r of R){const P=r.pts,Y=W.mlRoadY(r),n=P.length,L=P[n-1][2];all+=L;let g40=0,rmin=1e9,rs=0,cut=0,fill=0,up=0;
  for(let i=0;i<n;i++){if(r.rad[i]<rmin){rmin=r.rad[i];rs=P[i][2];}const d=Y[i]-W.mlLandH(P[i][0],P[i][1]);if(d<cut)cut=d;if(d>fill)fill=d;if(i&&Y[i]>Y[i-1])up+=Y[i]-Y[i-1];
    const j=Math.min(n-1,i+10);if(j>i)g40=Math.max(g40,Math.abs(Y[j]-Y[i])/(P[j][2]-P[i][2]));}
  console.log(r.name.padEnd(28),['dirt','gravel','asphalt'][r.kind].padEnd(8),(L|0)+' m',mi(L)+' mi','| from',ft(Y[0]+88),'to',ft(Y[n-1]+88),'ft, lowest',ft(Math.min(...Y)+88),'highest',ft(Math.max(...Y)+88),
    '| steepest 40 m',(g40*100).toFixed(1)+'%','| tightest bend',rmin.toFixed(0)+' m at',rs|0,'| cut',cut.toFixed(1),'fill',fill.toFixed(1));}
/* near misses: two stretches of road closer than 40 m that are more than 150 m apart along the road (or on two roads, away from a junction) */
const N=W.ML_NODES,nearNode=(p,d)=>Object.values(N).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<d);let miss=0;
for(let a=0;a<R.length;a++)for(let b=a;b<R.length;b++){const A=R[a].pts,B=R[b].pts;let worst=1e9,at=null;
  for(let i=0;i<A.length;i+=3)for(let j=(a===b?i:0);j<B.length;j+=3){if(a===b&&Math.abs(A[i][2]-B[j][2])<150)continue;const d=Math.hypot(A[i][0]-B[j][0],A[i][1]-B[j][1]);
    if(d<worst&&!(nearNode(A[i],130)&&nearNode(B[j],130))){worst=d;at=[A[i][0]|0,A[i][1]|0];}}
  if(worst<44){miss++;console.log('  CLOSE:',R[a].name,'/',R[b].name,worst.toFixed(0)+' m at',at);}}
console.log('near misses:',miss,'| all road:',(all/1000).toFixed(1)+' km',mi(all)+' mi');
const len=k=>R.filter(r=>r.name.startsWith(k)).reduce((s,r)=>s+r.pts[r.pts.length-1][2],0),one=n=>R.find(r=>r.name===n).pts.slice(-1)[0][2];
const d=len('Dirt Loop'),g=len('Gravel Loop'),a=len('Asphalt Loop'),l1=one('Lower Link North')+one('Lower Link South'),l2=one('Upper Link North')+one('Upper Link South');
const dT=one('Dirt Loop: Top Straight'),gB=one('Gravel Loop: Bottom Straight'),gT=one('Gravel Loop: Top Straight'),aB=one('Asphalt Loop: Bottom Straight');
const races=[['Dirt Loop',d],['Gravel Loop',g],['Asphalt Loop',a],['Dirt + Gravel',d-dT+g-gB+l1],['Gravel + Asphalt',g-gT+a-aB+l2],['All three',d-dT+g-gB-gT+a-aB+l1+l2]];
for(const [n,L] of races)console.log(n.padEnd(18),(L/1000).toFixed(2)+' km',mi(L)+' mi');
const top=Math.max(...R.map(r=>Math.max(...W.mlRoadY(r))))+88,lab=(n,L)=>n+'  '+mi(L)+' mi';
const labels=[[-1560,25,lab('DIRT LOOP',d),1],[-70,10,lab('GRAVEL LOOP',g),1],[1780,125,lab('ASPHALT LOOP',a),1],
  [-2592,40,'THE LAKE',0],[-2560,470,'PADDOCK: START',0],[-2010,-395,'THE DROP',0],[-1880,470,'THE STAIRCASE',0],[-560,-470,'THE SWITCHBACKS',0],[-470,400,'THE TUMBLE',0],
  [1130,-475,'THE HAIRPINS',0],[1120,470,'THE DESCENT',0],[1790,-125,'THE TARN',0],[2590,-40,'THE PASS  '+ft(top)+' ft',0],
  [-1990,-700,'FOREST',0],[-70,-700,'UPPER FOREST, UP TO THE TREE LINE',0],[1960,-700,'ALPINE: ABOVE THE TREES',0],[1010,10,'HEADWALL',0]];
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify({title:'THE MOUNTAIN  (working title)   three loops, one surface each, that join into one',labels,races,roads:R.map(r=>({name:r.name,kind:r.kind,hw:r.hw,loop:r.loop,pts:r.pts.map((p,i)=>[+p[0].toFixed(1),+p[1].toFixed(1),+p[2].toFixed(1),+(W.mlRoadY(r)[i]+88).toFixed(2)])})),
  nodes:N,places:W.ML_PLACES,lake:W.ML_LAKE,tarn:W.ML_TARN,pass:W.ML_PASS,pits:W.ML_PITS}));
