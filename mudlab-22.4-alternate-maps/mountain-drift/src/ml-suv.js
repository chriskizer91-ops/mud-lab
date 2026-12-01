/* =====================================================================================
   MUD LAB: THE STOCK SUV (Mud Lab 6). His own SUV as the engine has it (the Stock build: the 4.6 V8, six-speed
   automatic, 3.73 gears, 2,180 kg, 245/65R17 all-season tyres, all-wheel drive through a slipping centre coupling
   with brake traction control, open diffs, no lockers, factory ride height), next to the Rock & Mud, so the two can be
   driven into the same mud. Nothing about either is changed; the soil reads their tyres (src/ml-soil.js: an
   all-season's small tread voids bite less into soft soil and pack with sticky clay sooner than a mud-terrain's lugs).
   - the title: pick ROCK & MUD or STOCK SUV under the title (remembered); BAY shows the one picked;
   - on the map (Mud Lab 9: both SUVs are in the world now, src/ml-recover.js): GET IN: STOCK / GET IN: ROCK & MUD
     (right, under the grip) puts you in the other one, where it stands, when you're stopped; the Heron's TRUCK puts you in the one you drove last;
   - his SUV's four-wheel drive, as its transfer case has it (the game's Stock has the two-speed one): the button (L on a
     keyboard) goes AWD (the centre coupling slips, the brakes send the torque) -> 4 HI (the centre locked: front and
     rear turn together) -> 4 LO (locked, and the 2.64 low range) -> AWD.
   ===================================================================================== */
/* THE MOUNTAIN: NINE VEHICLES, DRIFT MODE, PLUS. The vehicles are the rows of the fleet table (src/ml-truck.js
   ML_FLEET): the two SUVs and the Group B as on Rimrock Run, and six more of the engine's own builds, each as the
   engine has it and each drawn from its own baked model: the stock hatch, the Coupe and the Coupe GT, the electric
   sedan, the Wedge and the Night Runner. Everything here that used to name the vehicles one by one is made from that
   table. Only the two SUVs have a tyre size up and tunes; every vehicle has PLUS (below) */
const ML_KINDS=ML_FLEET.map(v=>v.id);
const MLSV={pick:(()=>{try{const k=localStorage.getItem('mountaindrift:suv');return ML_KINDS.includes(k)?k:'crawler';}catch(e){return 'crawler';}})(),bi:{},btn:null,
  /* (Mud Lab 11) a tyre size up for each, his idea: the stock SUV on 33 in all-terrains with the 2 in leveling kit they
     need; the Rock & Mud on 40 in mud-terrains. Built by the engine's own garage (rigBuild), so the bigger tyre's
     radius, width, weight, tread and the taller gearing it gives are the engine's; the soil reads them as it reads
     any tyre. Picked on the title (TYRES, beside PLUS), each SUV's own, remembered */
  big:{},bib:{},
  /* (Mud Lab 17) a tune for each (ML_TUNE below; '' is as it came), each SUV's own, remembered; rb: the builds made */
  tune:{},rb:{},
  /* (The Mountain) PLUS, each vehicle's own, remembered; DRIFT MODE, one switch for all of them, remembered (on
     unless it was switched off) */
  plus:{},drift:(()=>{try{return localStorage.getItem('mountaindrift:drift')!=='0';}catch(e){return true;}})()};
const ML_BIG={},ML_TYRE={},ML_SUV_NAME={},ML_SUV_SHORT={},ML_SUV_LABEL={};
for(const v of ML_FLEET){const k=v.id;MLSV.bi[k]=-1;MLSV.big[k]=false;MLSV.tune[k]='';MLSV.plus[k]=false;ML_TYRE[k]=v.tyre;ML_SUV_NAME[k]=v.name;ML_SUV_SHORT[k]=v.short;ML_SUV_LABEL[k]=v.label;
  if(v.big){ML_BIG[k]=v.big.rig;MLSV.bib[k]=-1;}
  try{MLSV.plus[k]=localStorage.getItem('mountaindrift:plus:'+k)==='1';if(v.big){MLSV.big[k]=localStorage.getItem('mountaindrift:big:'+k)==='1';MLSV.tune[k]=localStorage.getItem('mountaindrift:tune:'+k)||'';}}catch(e){}}
const mlSuvKind=v=>{const r=mlRowOf(v);return r?r.id:'crawler';};
const mlIsStock=v=>!!(v&&!v.rt&&v.build&&(v.build.kit||v.build.id)==='stock');
/* (Mud Lab 17) tuned presets of the engine and the gearing, his ask: "tuned presets for the performance part of the
   vehicle for both the stock and the rock and mud SUV in the drop-down menu". Each is a handful of the engine's own
   garage parts laid over the SUV as it came, built by the garage (rigBuild) like the bigger tyres, so the power, the
   weight, the gears and the sound are the engine's own. The first of each list is the SUV as it has always been
   (the same build as before, to the last digit). Tyres, suspension, diffs and the body are not touched: the stock
   SUV keeps its open diffs and all-seasons, the Rock & Mud its lockers and mud-terrains.
   His SUV: more power in three steps. The Rock & Mud comes with 2,175 hp (a blown 10.4 litre and a race
   four-speed): its two tunes are for control, an automatic, shorter gears and a crawl box (4 to 1 in low) */
const ML_TUNE={
  stock:[{id:'',name:'FACTORY',note:'4.6 V8, 3.73 GEARS'},
    {id:'bolt',name:'BOLT-ONS',note:'COLD AIR, CAT-BACK EXHAUST, STREET TUNE',rig:{intake:1,exhaust:'catback',tune:1}},
    {id:'sc',name:'SUPERCHARGED',note:'A BLOWER ON THE 4.6, 4.10 GEARS',rig:{power:'roots',intake:1,exhaust:'catback',tune:1,axle:4.1}},
    {id:'v62',name:'6.2 V8 SWAP',note:'HEADERS, STREET CAM, 4.10 GEARS',rig:{engine:'v62',intake:2,exhaust:'headers',cam:1,tune:1,axle:4.1}}],
  crawler:[{id:'',name:'AS BUILT',note:'BLOWN 10.4 BIG-BLOCK, RACE FOUR-SPEED, 4.10 GEARS'},
    {id:'trail',name:'TRAIL V8',note:'6.2 V8, AUTOMATIC, 4.88 GEARS, CRAWL BOX',rig:{engine:'v62',power:'none',intake:1,exhaust:'headers',cam:1,tune:1,nos:0,trans:'auto6',axle:4.88,transfer:'crawl'}},
    {id:'f46',name:'FACTORY 4.6',note:'THE STOCK SUV\'S ENGINE, AUTOMATIC, 5.38 GEARS, CRAWL BOX',rig:{engine:'v46',power:'none',intake:0,exhaust:'stock',cam:0,tune:0,nos:0,trans:'auto6',axle:5.38,transfer:'crawl'}}]};
/* (every other vehicle: one tune, as it came) */
for(const v of ML_FLEET)if(!ML_TUNE[v.id])ML_TUNE[v.id]=[{id:'',name:'AS IT CAME',note:v.note}];
const mlTuneOf=k=>ML_TUNE[k].find(q=>q.id===MLSV.tune[k])||ML_TUNE[k][0];
/* (the engine's car type a vehicle is: 'suv', 'hatch', 'coupe', 'ev', 'wedge') */
const mlCarOf=k=>{const v=ML_ROW[k],b=v&&BUILDS.find(q=>q.id===v.build);return b?b.car:'suv';};
/* (what a tune comes to, from the engine's own spec: horsepower and pound-feet at the crank) */
function mlTuneHp(k,q){if(q.hp===undefined){try{const e=specOf(q.rig?rigBuild(mlCarOf(k),Object.assign(presetRig(ML_ROW[k].build),q.rig)):BUILDS.findIndex(b=>b.id===ML_ROW[k].build));q.hp=Math.round(e.peak.hp);q.lbft=Math.round(e.peak.tq*.7376);}catch(e){q.hp=0;q.lbft=0;}}return q;}
/* (the builds: the Rock & Mud as the game made it at boot; his SUV as its garage preset) */
function mlSuvIdx(k){const v=ML_ROW[k];if(!v)return -1;
  /* (a vehicle with no tyre size up and one tune: the engine's own build, as it is) */
  if(!v.big&&ML_TUNE[k].length<2){if(MLSV.bi[k]<0)MLSV.bi[k]=BUILDS.findIndex(b=>b.id===v.build);return MLSV.bi[k];}
  {const q=mlTuneOf(k);if(q.rig){const key=k+'|'+(MLSV.big[k]?1:0)+'|'+q.id;if(MLSV.rb[key]===undefined){try{MLSV.rb[key]=rigBuild(mlCarOf(k),Object.assign(presetRig(v.build),MLSV.big[k]?ML_BIG[k]:{},q.rig));}catch(e){console.warn('tune',key,e);MLSV.rb[key]=-1;}}
    if(MLSV.rb[key]>=0)return MLSV.rb[key];MLSV.tune[k]='';}}
  if(MLSV.big[k]){if(MLSV.bib[k]<0){try{MLSV.bib[k]=rigBuild(mlCarOf(k),Object.assign(presetRig(v.build),ML_BIG[k]));}catch(e){console.warn('big tyres',e);MLSV.big[k]=false;}}if(MLSV.bib[k]>=0)return MLSV.bib[k];}
  if(k==='crawler'){if(MLSV.bi.crawler<0){const c=GAME.car;MLSV.bi.crawler=c&&!c.rt&&(c.build.kit||c.build.id)==='crawler'?c.bi:BUILDS.findIndex(b=>b.id==='crawler');}return MLSV.bi.crawler;}
  if(MLSV.bi[k]<0){try{MLSV.bi[k]=rigBuild(mlCarOf(k),presetRig(v.build));}catch(e){MLSV.bi[k]=BUILDS.findIndex(b=>b.id===v.build);}}return MLSV.bi[k];}
/* ---------- (The Mountain) PLUS: the engine's own Plus tune, on any vehicle ----------
   The engine has a Plus tune for any car (its PLUS, plusSpec): the same engine with 15% more torque at every rev, so
   15% more power, and a final drive 15% taller; everything else as built. Mud Lab never showed it. Here every vehicle
   has a PLUS switch, on the title and in the map's MENU: free (no money on this map), each vehicle's own, remembered.
   - It is laid over whatever the vehicle is: the two SUVs' tunes and tyre sizes are garage parts (a different build),
     Plus is 15% on top of that build's engine and gearing. So a supercharged stock SUV on 33s with Plus is all three.
   - The engine keeps Plus by car type (one switch for both SUVs, one for both hatches...). Here it is kept by vehicle:
     the engine's switch for the type is set from the vehicle's own just before one of that type is made (spawnCar,
     below; the parked ones are made with their own, src/ml-recover.js mlrMake).
   - THE ELECTRIC SEDAN: the engine's Plus spec scales an engine's torque curve, and the electric drive does not read
     one (it reads its motors' torque and power), so in the engine an electric car with Plus got the taller gearing
     and no more power. Here its motors' torque and power are set 15% up as well, on the vehicle as it is made
     (a setting on that one vehicle's drive: the electric drive's code is the engine's, untouched) */
for(const key of Object.keys(PLUS.on))delete PLUS.on[key];
const mlPlusHas=t=>!!(t&&t.spec&&t.spec.plusK>1);
/* (the engine's switch for the vehicle's car type; and for the type the engine's bay thinks it is showing, APP.car,
   which Mud Lab never changes from the SUV: the bay's own Plus button and its dyno read that one) */
function mlPlusArm(k){for(const car of [mlCarOf(k),APP.car]){if(MLSV.plus[k])PLUS.on[car]=true;else delete PLUS.on[car];}}
{const mk=makeCar;makeCar=function(i,world,sim,plus,gear){const v=mk(i,world,sim,plus,gear);if(plus>1&&v.spec&&v.spec.ev&&v.pt&&v.pt.Tm&&!v.pt.mlPlus){v.pt.Tm*=plus;v.pt.Pm*=plus;v.pt.mlPlus=plus;}return v;};}
const ML_SPAWN=spawnCar;
spawnCar=function(i,x,z,yaw){const b=BUILDS[i],v=b&&ML_BUILD_ROW[b.kit||b.id];if(v)mlPlusArm(v.id);
  /* (the engine lets go of the meshes of the builds not driven lately: the parked ones are not to be among them) */
  for(const o of MLR.fleet.concat(GAME.car&&!GAME.car.rt?[GAME.car]:[])){const id=o.build.id,q=RECENT.indexOf(id);if(q>=0)RECENT.splice(q,1);RECENT.unshift(id);}
  return ML_SPAWN(i,x,z,yaw);};
/* the vehicle you are in, made again where it stands (a tyre size, a tune, Plus): its dirt kept, its engine running */
function mlSuvRemake(i){const t=GAME.car;if(!t||t.rt||i<0)return false;
  if(GAME.state!=='drive'){spawnCar(i);return true;}
  const d=GAME.dirt;spawnCar(i,t.p[0],t.p[2],mlvYaw(t));GAME.dirt=d;
  {const n=GAME.car.pt;if(n.st==='off'){n.st='run';n.we=n.e.idle*TAU/60;}}MLR.stuck=false;MLR.stuckT=0;MLV.quiet=APP.t+4;return true;}
function mlPlusSet(k,on){if(!ML_ROW[k])return false;MLSV.plus[k]=!!on;try{localStorage.setItem('mountaindrift:plus:'+k,on?'1':'0');}catch(e){}
  const t=GAME.car;if(t&&!t.rt&&mlSuvKind(t)===k&&mlPlusHas(t)!==!!on)mlSuvRemake(t.bi);return true;}
/* (the engine's own Plus button, in the bay: this vehicle's switch) */
setPlus=function(car,on){const t=GAME.car;if(t&&!t.rt){const k=mlSuvKind(t);mlPlusSet(k,!MLSV.plus[k]);}};
/* (a vehicle's one-line spec: its power and weight from the engine, as it is now set up, then the table's note) */
function mlSpec(k){const v=ML_ROW[k];let hp=0,lb=0;try{const i=mlSuvIdx(k),e=specOf(i);hp=Math.round(e.peak.hp*(MLSV.plus[k]?PLUS.k:1));lb=Math.round((ENGINE_OF[BUILDS[i].id]||ENGINE_OF[v.build]).mass*2.2046/10)*10;}catch(e){}
  return (hp?hp.toLocaleString('en-US')+' HP'+(MLSV.plus[k]?' (PLUS)':'')+' · ':'')+(lb?lb.toLocaleString('en-US')+' LB · ':'')+v.note;}
/* (the name on the HUD: the engine marks a Plus car with a +) */
const mlCarLabel=()=>{const t=GAME.car;if(t&&t.rt)return 'Heron';const k=t?mlSuvKind(t):MLSV.pick;return ML_SUV_LABEL[k]+(mlPlusHas(t)?'+':'');};
/* ---------- (The Mountain) DRIFT MODE ----------
   The engine has a drift helper in its stability code (Vehicle._stability), and every driving level it ships has it
   switched off (ASSISTS: drift:0). On this map it is on unless he switches it off (MENU > DRIFT MODE, remembered).
   The switch is the level's own setting, set here at run time; the engine's code is as it came. What it does, from
   that code:
   - IT STARTS when you are going more than 20 mph (9 m/s) and EITHER pull the handbrake with the steering turned
     (more than 15% of lock) OR are already sliding more than 13 degrees with more than 60% throttle and more than 30%
     steering (a power slide counts too).
   - WHILE IT HOLDS, it aims the slide at an angle: 17 degrees with the steering straight, up to 34 degrees with full
     steering into the turn. It turns the car toward that angle with a push of its own about the car's middle (a yaw
     torque, capped), and it works the throttle for you: your pedal is scaled between 10% and 100%, more when the
     slide is shallower than the aim and less when it is deeper. The car's own traction control (the Coupe, the Coupe
     GT, the electric sedan and the Night Runner have one) is off while it holds, and the gearbox holds its gear.
   - IT LETS GO when the slide has been under 6 degrees, or the steering held more than 35% the other way (against
     the turn), for a third of a second; or under 13 mph (6 m/s); or after half a second in the air.
   Off, none of that happens: the handbrake only locks the rear wheels, and whether the car spins or straightens is
   the tyres' and yours */
function mlDriftSet(on){MLSV.drift=!!on;try{localStorage.setItem('mountaindrift:drift',on?'1':'0');}catch(e){}
  for(const k of ['real','middle','kids','sim'])if(ASSISTS[k])ASSISTS[k].drift=on?1:0;return MLSV.drift;}
mlDriftSet(MLSV.drift);
/* into the other SUV, where this one stands (or, before the drive, the one the bay shows) */
function mlSuvSet(k){
  mlSuvIdx('crawler');MLSV.pick=k;try{localStorage.setItem('mountaindrift:suv',k);}catch(e){}
  const t=GAME.car;if(!t||t.rt||mlSuvKind(t)===k)return true;const i=mlSuvIdx(k);if(i<0)return false;
  if(GAME.state==='drive'){const yaw=Math.atan2(-t.M[6],t.M[0]);spawnCar(i,t.p[0],t.p[2],yaw);say('THE '+ML_SUV_NAME[k],1.6);}
  else spawnCar(i);
  return true;}
/* ---------- 4WD: his SUV's centre locked in high range (the LOW button and the L key, on this one) ---------- */
const mlMode=t=>!t.low?'AWD':t.pt.lo>1?'4 LO':'4 HI';
function mlLow(t){
  if(mlIsStock(t)){const m=mlMode(t);
    if(m==='AWD'){t.low=true;t.pt.lo=1;t.c.diff.cLock=true;return '4 HI: FRONT AND REAR LOCKED TOGETHER';}
    if(m==='4 HI'&&setLow(t,true))return '4 LO: LOW RANGE';
    setLow(t,false);t.low=false;t.pt.lo=1;t.c.diff.cLock=false;return 'AWD';}
  return setLow(t,!t.low)?(t.low?'Low range':'High range'):'No low range on this car';}
/* the button's name, each frame it matters */
function mlSuvTick(){const t=GAME.car;if(!t||GAME.state!=='drive')return;
  const b=document.getElementById('tLow');if(b){const nm=mlIsStock(t)?mlMode(t):'LOW';if(b.textContent!==nm)b.textContent=nm;}
  if(MLSV.btn&&!APP.bigMap&&!MLSV.btn.hidden)MLSV.btn.hidden=true;}
/* ---------- on the map: the swap (under the grip, right) ---------- */
function mlSuvBtn(){
  const t=GAME.car;let b=MLSV.btn;
  if(!b){b=MLSV.btn=document.createElement('button');b.type='button';b.id='mlSuv';
    b.style.cssText='position:fixed;right:calc(env(safe-area-inset-right) + 12px);top:calc(50% - 38px);z-index:61;font:600 13px system-ui,sans-serif;letter-spacing:.05em;padding:9px 16px;border-radius:999px;border:1px solid rgba(242,230,210,.35);background:rgba(20,14,9,.72);color:#f2e6d2;cursor:pointer';
    b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.addEventListener('click',e=>{e.stopPropagation();const c=GAME.car;if(!c||c.rt)return;
      if(Math.hypot(c.v[0],c.v[1],c.v[2])>3){say('STOP FIRST',1.4);return;}
      if(MLR.other&&!MLR.off)mlrSeat();else mlSuvSet(mlSuvKind(c)==='stock'?'crawler':'stock');mlSuvBtn();});
    document.body.appendChild(b);}
  const show=APP.bigMap&&GAME.state==='drive'&&t&&!t.rt;b.hidden=!show;
  if(show){const nm=MLR.other&&!MLR.off?'GET IN: '+ML_SUV_SHORT[mlSuvKind(MLR.other)]:'SUV: '+ML_SUV_SHORT[mlSuvKind(t)];if(b.textContent!==nm)b.textContent=nm;}}
/* ---------- the title: which one to drive ----------
   (The Mountain) Nine vehicles are not nine buttons (his rule: an uncluttered phone screen). One vehicle is shown at a
   time, its name and one line of what it is, with a button each side for the one before and the one after (the list
   goes round); under it PLUS for that vehicle, TYRES for the two SUVs (the size up), and the way to play. Stepping
   through them makes nothing: the vehicle picked is made at START (or BAY) */
function mlSuvTitle(root){
  /* (the Rock & Mud as the game made it at boot: noted before any other is made) */
  if(MLSV.bi.crawler<0){const c=GAME.car;if(c&&!c.rt&&(c.build.kit||c.build.id)==='crawler')MLSV.bi.crawler=c.bi;}
  const car=document.createElement('div');car.id='mlCar';
  car.innerHTML='<button type="button" data-d="-1" aria-label="The vehicle before">◂</button><div id="mlCarN"><b></b><span></span></div><button type="button" data-d="1" aria-label="The next vehicle">▸</button>';
  const row=document.createElement('div');row.id='mlPick';
  row.innerHTML='<button type="button" data-o="plus">Plus</button><button type="button" data-o="size"></button>';
  const nm=car.querySelector('b'),sp=car.querySelector('span'),bp=row.querySelector('[data-o=plus]'),bs=row.querySelector('[data-o=size]');
  const paint=()=>{const k=MLSV.pick,n=ML_KINDS.indexOf(k);nm.textContent=ML_SUV_LABEL[k]+'  ·  '+(n+1)+' of '+ML_KINDS.length;sp.textContent=mlSpec(k);
    bp.classList.toggle('on',!!MLSV.plus[k]);bp.textContent='Plus: '+(MLSV.plus[k]?'on':'off');
    bs.hidden=!ML_BIG[k];if(ML_BIG[k]){bs.textContent='Tyres: '+ML_TYRE[k][MLSV.big[k]?1:0];bs.classList.toggle('on',!!MLSV.big[k]);}};
  const pick=k=>{MLSV.pick=k;try{localStorage.setItem('mountaindrift:suv',k);}catch(_){}paint();};
  car.addEventListener('click',e=>{const d=e.target&&e.target.dataset&&+e.target.dataset.d;if(!d)return;const n=ML_KINDS.length;pick(ML_KINDS[(ML_KINDS.indexOf(MLSV.pick)+d+n)%n]);});
  row.addEventListener('click',e=>{const o=e.target&&e.target.dataset&&e.target.dataset.o,k=MLSV.pick;if(!o)return;
    if(o==='plus'){MLSV.plus[k]=!MLSV.plus[k];try{localStorage.setItem('mountaindrift:plus:'+k,MLSV.plus[k]?'1':'0');}catch(_){}}
    if(o==='size'&&ML_BIG[k]){MLSV.big[k]=!MLSV.big[k];try{localStorage.setItem('mountaindrift:big:'+k,MLSV.big[k]?'1':'0');}catch(_){}}
    paint();});
  paint();const go=root.querySelector('#mlBtns');go.parentNode.insertBefore(car,go);go.parentNode.insertBefore(row,go);
  const st=document.createElement('style');st.textContent=`#mlTitle .mlT{max-width:800px}
#mlCar{display:flex;align-items:center;justify-content:center;gap:6px;margin:2px 0 4px}
#mlCar button{width:52px;height:46px;padding:0;margin:0;font-size:24px!important;letter-spacing:0!important;background:rgba(20,14,9,.45);color:#f2e6d2;border:1px solid rgba(242,230,210,.3)!important}
#mlCarN{width:min(470px,calc(100vw - 170px));font-family:system-ui,sans-serif;text-shadow:0 1px 8px rgba(0,0,0,.6)}
#mlCarN b{display:block;font-size:19px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;white-space:nowrap}
#mlCarN span{display:block;font-size:12px;letter-spacing:.06em;opacity:.9;margin-top:3px;min-height:15px}
#mlPick{margin:0 0 8px}#mlPick button{background:rgba(20,14,9,.45);color:#f2e6d2;padding:9px 13px;font-size:13px!important;letter-spacing:.1em!important;border:1px solid rgba(242,230,210,.3)!important;margin:4px}
#mlPick button.on{background:#f2e6d2;color:#1d140a;border-color:#f2e6d2!important}#mlPick button[hidden]{display:none}`;document.head.appendChild(st);
  MLSV.paint=paint;}
/* (at Start, the one picked: the game makes the Rock & Mud at boot) */
function mlSuvStart(){if(mlSuvKind(GAME.car)!==MLSV.pick)mlSuvSet(MLSV.pick);
  /* (the size and the tune picked, and Plus: the game makes the standard one) */
  {const i=mlSuvIdx(MLSV.pick),t=GAME.car;if(t&&!t.rt&&i>=0&&(t.bi!==i||mlPlusHas(t)!==!!MLSV.plus[MLSV.pick]))spawnCar(i);}}
/* (for the tests: what a rig comes to) */
function mlRigTry(k,rig){const v=ML_ROW[k];if(!v.big&&ML_TUNE[k].length<2){const i=mlSuvIdx(k),e=specOf(i),c=buildChassis(i,null);return {i,hp:e.peak&&Math.round(e.peak.hp),tq:e.peak&&Math.round(e.peak.tq),mass:Math.round(c.mass),gears:e.gears,fd:e.fd};}
  const i=rigBuild(mlCarOf(k),Object.assign(presetRig(v.build),rig||{})),e=specOf(i),b=BUILDS[i],c=buildChassis(i,null);
  return {i,hp:e.peak&&Math.round(e.peak.hp),tq:e.peak&&Math.round(e.peak.tq),rpm:e.peak&&e.peak.rpm,red:e.redline,fd:e.fd,gears:e.gears,mass:Math.round(c.mass),lowK:c.diff&&c.diff.lowK,can:c.diff&&c.diff.can,nos:e.nosKw,rig:b.rig};}
window.__mlsv={ML_KINDS,MLSV,ML_TUNE,mlTuneOf,mlTuneHp,mlSuvSet,mlSuvIdx,mlSuvKind,mlIsStock,mlLow,mlMode,mlRigTry,mlPlusSet,mlPlusHas,mlDriftSet,mlSpec,mlSuvRemake,ASSISTS,PLUS};
