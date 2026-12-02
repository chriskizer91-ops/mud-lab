/* =====================================================================================
   (The Mountain 7) THE SUMMIT AND THE LEAP: what the game does about them (their land is in src/ml-world.js mlOuter;
   their names on the map, THE MOUNTAINS view, in src/ml-soil.js; THE SUMMIT and THE LEAP in THINGS TO DO and the
   landing's line in src/ml-menu.js; the swaps in src/build.py's SUMMIT AND LEAP block).
   His words, Dec 2: "a quick button to jump to the peak of that tallest 10,000-foot mountain", "a couple spots that
   maybe are obvious that you could jump off of and get like enough air to make it all the way back down to the
   valley".
   - Where each sets you down (mlLeapPose): on the Summit's level top facing south, over the valley; at the back of the
     Leap's runway facing its lip, 930 m of level asphalt ahead.
   - 1 and 2 on a keyboard: straight to the Summit, straight to the Leap (in Real: the arrow leads you there). On the
     KEYS list, and changed there like any other.
   - Two columns of light at the Leap's lip, one each side of the runway, the engine's own (the races' kind).
   - A LONG FALL, MADE LANDABLE (mlLeapCushion). A car off the Leap falls 600 to 850 m for 12 to 14 s. Two things went
     wrong in the first tries: the car tipped forward going over the lip (the front wheels leave first) and kept
     turning for 13 s, so it came down on its roof or its nose (the Rock & Mud and the Coupe off the lip at 60 and
     80 mph, both upside down); and it met the ground at about 105 m/s (235 mph) straight down, which the engine's
     springs can't take (the Rock & Mud was thrown back up 28 to 43 m). So, only in a long flight (all four wheels off
     the ground for 2 s or more, a fall of 65 ft, which no jump in the strip comes near), from outside the physics,
     before each of its steps: while it is more than 3 m up, its tumbling is eased away and it is brought level over
     a second or two, square to the ground below it (its turning about its own up, where it points, is left alone); and
     in the last few metres its fall onto the ground is eased to 6 m/s (13 mph), as off a 6 ft drop, every bit of its speed along
     the ground kept. Nothing in
     the physics is changed
   ===================================================================================== */
const MLLP={air:0,car:null,vy:0,at:-9,soft:6};
function mlLeapPose(name){const X=WG.mlX,S=X.sum,L=X.leap;
  if(name==='THE SUMMIT')return {u:S.u,v:S.v,yaw:-Math.PI/2,exact:true};
  if(name==='THE LEAP')return {u:L.u,v:L.v0+150,yaw:-Math.PI/2,exact:true};return null;}
/* (before each of the physics' steps: src/build.py) */
function mlLeapCushion(t,dt){if(!t||t.rt||!WG.mlA)return;
  if(MLLP.car!==t){MLLP.car=t;MLLP.air=0;}
  if(t.wheels.some(w=>w.contact)){MLLP.air=0;return;}MLLP.air+=dt;if(MLLP.air<2)return;
  const W=RANCH.W,x=t.p[0],z=t.p[2],clr=t.p[1]-(t.c.hcg||.6)-W.heightAt(x,z),M=t.M,w=t.w,v=t.v,
    gx=(W.heightAt(x+3,z)-W.heightAt(x-3,z))/6,gz=(W.heightAt(x,z+3)-W.heightAt(x,z-3))/6;
  /* (square to the ground under it (a cliff it passes over counted as no steeper than 35 degrees): the turn that takes
     its up to the ground's up there, at 0.9 of the angle a second,
     reached at 1.5 a second; the turning about the upright kept. w is the turning in the world's frame, as the engine
     keeps it) */
  if(clr>3){const gs=Math.min(1,.7/(Math.hypot(gx,gz)||1)),gl=Math.hypot(gx*gs,1,gz*gs),nx=-gx*gs/gl,ny=1/gl,nz=-gz*gs/gl;
    const ux=M[1],uy=M[4],uz=M[7],ang=Math.acos(Math.max(-1,Math.min(1,ux*nx+uy*ny+uz*nz)));let ax=uy*nz-uz*ny,ay=uz*nx-ux*nz,az=ux*ny-uy*nx,l=Math.hypot(ax,ay,az);
    if(l<1e-3){ax=M[6];ay=0;az=-M[0];l=Math.hypot(ax,az)||1;}
    /* (the turning about its own up is left as it is; the rest goes to the target) */
    const k=Math.min(1,1.5*dt),wu=w[0]*ux+w[1]*uy+w[2]*uz,tg=[ax/l*ang*.9+ux*wu,ay/l*ang*.9+uy*wu,az/l*ang*.9+uz*wu];for(let q=0;q<3;q++)w[q]+=(tg[q]-w[q])*k;}
  /* (how fast it and the ground under it are closing: its fall, less how fast the ground falls away beneath it as it
     goes (a slope it flies down); eased to 6 m/s of that. Coming down onto the valley's side at 25 m/s along it, 12 m/s
     still rolled the Rock & Mud over; 6 lands it on its wheels) */
  const gd=gx*v[0]+gz*v[2],cl=gd-v[1];
  if(cl>MLLP.soft&&clr<4+cl*dt*3){MLLP.vy=cl;MLLP.at=GAME.time;v[1]=gd-MLLP.soft;}}
/* the places of THINGS TO DO and the map, set down exactly where mlLeapPose says, facing the way it says */
const MLLP_VJ=mlvJump;mlvJump=function(p){const q=p&&mlLeapPose(p.name);if(q)p=Object.assign({},p,q);return MLLP_VJ(p);};
const MLLP_GT=mlvGuideTo;mlvGuideTo=function(p){const q=p&&mlLeapPose(p.name),A=WG.mlA;return q?{x:A.x+q.u,z:A.z+q.v}:MLLP_GT(p);};
/* the two columns at the lip (src/build.py: the engine's chalMarks asks for them when no race is on) */
function mlLeapMarks(out){const A=WG.mlA,L=WG.mlX.leap;for(const sd of [-1,1])out.push({kind:'start',x:A.x+L.u+sd*(L.hw-1),z:A.z+L.v1-2,y:L.H,r:2.2,h:60,col:[1,.42,.1],em:1.8});}
/* the keys: 1 the Summit, 2 the Leap (no letter is free: the engine and this level use all 26) */
KEYS.summit=['Digit1'];KEYS.leap=['Digit2'];MLKB.def.summit=['Digit1'];MLKB.def.leap=['Digit2'];
try{const o=JSON.parse(localStorage.getItem('mountaindrift:keys')||'{}');for(const k of ['summit','leap'])if(Array.isArray(o[k]))KEYS[k]=o[k].slice(0,4);}catch(_){}
MLKB.rows.splice(MLKB.rows.findIndex(r=>r[0]==='rake'),0,['summit','TO THE SUMMIT'],['leap','TO THE LEAP']);mlkLegend();
function mlLeapGo(name){const E=mlmDo().find(e=>e.name===name);if(E){mlmGo(E);}}
addEventListener('keydown',e=>{if(GAME.state!=='drive'||e.repeat||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;
  if(mlkIs('summit',e))mlLeapGo('THE SUMMIT');else if(mlkIs('leap',e))mlLeapGo('THE LEAP');});
window.__mllp={MLLP,mlLeapPose,mlLeapCushion,mlLeapMarks,mlLeapGo};
