/* =====================================================================================
   MUD LAB: THE TRUCK. The Rock & Mud you drive is Ground Truth's own play model, 49,654 triangles (his pick after
   the look test, Nov 7 2026: the game's own Rock & Mud cut down, the Studio 2 baked onto it, in Station Sand;
   base/truck-rock-mud-50k.js, window.LR_TRUCK). It's drawn by the engine's own car drawing (the wheels rolling and
   steering, the suspension, the shadows), with its three baked pictures (colour, normals, roughness and metal) in
   material 120. Phones load the pictures at 1024, laptops at 2048. The truck's numbers, its physics and its engine
   sound are the engine's own Rock & Mud (game build id crawler): nothing of them is changed here.
   ===================================================================================== */
const MLT_U8=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
/* (The Mountain) THE FLEET: ONE ROW A VEHICLE. Everything that differs from one vehicle to the next is in this table,
   so another vehicle is one more row here and its baked model's file in src/build.py's fleet block:
     id      the vehicle's own name in the code and in the saves (bests, tyre air, Plus: each kept per id)
     build   the engine's build it is (BUILDS: its numbers, physics and sound are the engine's own, nothing changed)
     name    as the messages say it (THE ...); short: on a button; label: on the title and the HUD
     bake    the global its baked play model is in (base/*.js, each packed the same way: {pieces:{body,wheel},
             tex:{a,n,o},tris}); no such global in the page: the engine's plain model is drawn instead
     tyre    what its tyres are called (a second name: the size up, see big)
     note    the rest of its one-line spec (its power and weight are read from the engine)
     intake  where its engine breathes, for deep water (src/ml-soil.js ML_INTAKE is made from this column): metres
             ahead of the vehicle's middle, above the ground it stands on, to its side, and the height of the centre
             of gravity it was measured with (null: the vehicle's own). The two SUVs' and the Group B's are as they
             were. The rest were measured on the baked models: under the front edge of the hood for the front-engined
             ones, the side scoops behind the doors for the two mid-engined wedges. THE ELECTRIC SEDAN has no intake
             and nothing to choke: its row is where the water comes over the hood to the foot of the windscreen
             (.95 m); past that it shuts down, as the others drown
     big     (the two SUVs) a tyre size up: the garage's parts, the baked wheel's scale (radius, width), and the tyre
             radius over which the bigger wheel is the one drawn
     electric  no engine, no gears (the engine's own electric drive and sound) */
const ML_FLEET=[
  {id:'crawler',build:'crawler',name:'ROCK & MUD',short:'ROCK & MUD',label:'Rock & Mud',bake:'LR_TRUCK',tyre:['37s','40s'],note:'4WD, LOCKERS, MUD TYRES',intake:[.25,2.05,1,.982],
    big:{rig:{tires:'mt40'},wheel:[.508/.47,.508/.47],over:.49}},
  {id:'stock',build:'stock',name:'STOCK SUV',short:'STOCK',label:'Stock SUV',bake:'ML_SUVB',tyre:['29s','33s'],note:'AWD, ALL-SEASON TYRES',intake:[1.9,1.05,.5,.74],
    big:{rig:{tires:'at33',ride:'lift2'},wheel:[.42/.378,.318/.245],over:.4}},
  {id:'hatchB',build:'hatchB',name:'GROUP B HATCH',short:'GROUP B',label:'Group B',bake:'ML_HATCHB',tyre:['gravel 24s'],note:'4WD, GRAVEL TYRES',intake:[1.5,.78,.3,null]},
  {id:'hatch',build:'hatch',name:'STOCK HATCH',short:'HATCH',label:'Stock Hatch',bake:'ML_HATCH',tyre:['195/60R15'],note:'4WD, ROAD TYRES',intake:[1.5,.72,.3,null]},
  {id:'coupe',build:'coupe',name:'COUPE',short:'COUPE',label:'Coupe',bake:'ML_COUPE',tyre:['275/35R20'],note:'REAR-WHEEL DRIVE, V8',intake:[2,.55,.3,null]},
  {id:'coupeGT',build:'coupeGT',name:'COUPE GT',short:'COUPE GT',label:'Coupe GT',bake:'ML_COUPEGT',tyre:['slicks'],note:'REAR-WHEEL DRIVE, SLICKS',intake:[2,.5,.3,null]},
  {id:'ev',build:'ev',name:'ELECTRIC SEDAN',short:'ELECTRIC',label:'Electric Sedan',bake:'ML_EV',tyre:['265/35R21'],note:'TWO MOTORS, AWD, ONE GEAR',intake:[1,.95,0,null],electric:true},
  {id:'wedge',build:'wedge',name:'WEDGE',short:'WEDGE',label:'Wedge',bake:'ML_WEDGE',tyre:['245/50R16'],note:'MID-ENGINE V12, REAR-WHEEL DRIVE',intake:[-.6,.55,1,null]},
  {id:'wedgeNR',build:'wedgeNR',name:'NIGHT RUNNER',short:'NIGHT RUNNER',label:'Night Runner',bake:'ML_WEDGENR',tyre:['285/35R18'],note:'TWIN-TURBO V12, REAR-WHEEL DRIVE',intake:[-.6,.5,1.1,null]},
  /* (The Mountain 3) the Beacon 1.6, new: the stock one, the Sleeper, the Drift (../base/beacon-game.js, src/ml-beacon.js) */
  {id:'beacon',build:'beacon',name:'BEACON 1.6',short:'BEACON',label:'Beacon 1.6',bake:'ML_BEACON',tyre:['185/70R14'],note:'FRONT-WHEEL DRIVE, 1.6 FOUR',intake:[1.2,.62,.3,null]},
  {id:'beaconSleeper',build:'beaconSleeper',name:'BEACON SLEEPER',short:'SLEEPER',label:'Beacon Sleeper',bake:'ML_BEACONS',tyre:['195/60R14'],note:'FRONT-WHEEL DRIVE, 1.6 TURBO',intake:[1.2,.58,.3,null]},
  {id:'beaconDrift',build:'beaconDrift',name:'BEACON DRIFT',short:'DRIFT',label:'Beacon Drift',bake:'ML_BEACOND',tyre:['225/45R15'],note:'REAR-WHEEL DRIVE, 2.5 TURBO SIX',intake:[1.2,.55,.3,null]}];
const ML_ROW={},ML_BUILD_ROW={};for(const v of ML_FLEET){ML_ROW[v.id]=v;ML_BUILD_ROW[v.build]=v;}
/* (a vehicle's row: by the engine's build it is, or the build its garage rig was laid over) */
const mlRowOf=t=>t&&t.build&&!t.rt?ML_BUILD_ROW[t.build.kit||t.build.id]||null:null;
/* THE PLAY MODELS. Each vehicle is drawn from its own baked model: the game's own body cut down, the detailed Studio
   model baked onto it as three pictures (colour, normals, roughness and metal) in material 120. The glass and the
   lamps keep the game's own materials (7 tail, 8 head, 10 amber, 23 reversing: white under them, so they light); the
   underside (16 in the bakes' numbering) is plain dark colour. A vehicle's meshes and pictures are made the first
   time it is drawn from near (mltT), not before.
   NOT ALL NINE ARE KEPT AT ONCE. One vehicle's three pictures are 25 MB on the graphics card at a phone's size
   (1024 x 1536) and 100 MB at a laptop's (2048 x 3072): nine would be 225 MB and 900 MB. MLT.cap is how many are kept
   (4 on a phone, 6 on a laptop): yours always, then the nearest of the parked ones; one further off gives way to one
   nearer (mltWant). A parked vehicle without its pictures is drawn as the engine's own coarse copy of it, as every
   parked vehicle past 30 m always was (src/ml-recover.js) */
const MLT={sets:{},n:0,loc:null,locP:null,cur:null,seen:{},frees:0,
  phone:(()=>{try{return matchMedia('(hover: none)').matches||Math.min(screen.width,screen.height)<600;}catch(_){return false;}})()};
MLT.cap=MLT.phone?4:6;
const mltSet=v=>MLT.sets[v.id]||(MLT.sets[v.id]={id:v.id,mesh:null,tex:null,texN:0,T:new WeakMap(),px:0,d:1e9,at:-9,gen:0});
/* the play model is yours whenever the page carries one for the vehicle you're in */
function ML_PLAY(t){if(!t||!t.build)return false;const v=ML_BUILD_ROW[t.build.kit||t.build.id];return !!(v&&window[v.bake]);}
function mltTex(b64,cb){const an=gl.getExtension('EXT_texture_filter_anisotropic'),im=new Image();
  im.onload=()=>{let src=im;
    if(MLT.phone){const c=document.createElement('canvas');c.width=im.width>>1;c.height=im.height>>1;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);src=c;}
    const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);cb(tx,src.width,src.height);};
  im.src='data:image/webp;base64,'+b64;}
/* (one vehicle's play model made: the Rock & Mud's, the stock SUV's and the Group B's were three copies of this) */
function mltBuild(v,S){
  const D=window[v.bake];if(!D)return false;const ms={};
  for(const [nm,e] of Object.entries(D.pieces)){
    const pos=new Float32Array(MLT_U8(e.pos).buffer),nrm=new Float32Array(MLT_U8(e.nrm).buffer),uv=new Float32Array(MLT_U8(e.uv).buffer),m8=MLT_U8(e.mat),n=pos.length/3;
    const col=new Float32Array(n*4),mat=new Float32Array(n);
    for(let k=0;k<n;k++){const m=m8[k];mat[k]=m===16?0:m;const c=m===120||m===7||m===8||m===10||m===23?1:m===16?.03:.025;col[k*4]=col[k*4+1]=col[k*4+2]=c;col[k*4+3]=0;}
    const ib=MLT_U8(e.idx),idx=e.i32?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer);
    ms[nm]=makeMesh({pos,nrm,col,mat,idx,uv});ms[nm].tris=e.n/3;
    /* (Mud Lab 11) the same wheel a size up for the bigger tyres (the Rock & Mud's 40s: 0.508 m radius for 0.47; the
       stock SUV's 33s: 0.42 for 0.378, and 0.318 m wide for 0.245: its axle is z) */
    if(nm==='wheel'&&v.big){const kr=v.big.wheel[0],kw=v.big.wheel[1],p2=new Float32Array(pos.length);for(let q=0;q<pos.length;q+=3){p2[q]=pos[q]*kr;p2[q+1]=pos[q+1]*kr;p2[q+2]=pos[q+2]*kw;}
      ms.wheelBig=makeMesh({pos:p2,nrm,col,mat,idx,uv});ms.wheelBig.tris=e.n/3;}}
  S.mesh=ms;S.tex={};S.texN=0;S.px=0;S.T=new WeakMap();MLT.n++;const gen=++S.gen;
  /* (a picture that arrives after its vehicle's model was let go is let go too) */
  for(const k of ['a','n','o'])mltTex(D.tex[k],(tx,w,h)=>{if(S.gen!==gen||!S.mesh){gl.deleteTexture(tx);return;}S.tex[k]=tx;S.texN++;S.px=w;});
  return true;}
function mltFree(S){if(!S.mesh)return;for(const m of Object.values(S.mesh))freeMesh(m);if(S.tex)for(const tx of Object.values(S.tex))gl.deleteTexture(tx);
  S.mesh=null;S.tex=null;S.texN=0;S.T=new WeakMap();S.gen++;MLT.n--;MLT.frees++;if(MLT.cur===S)MLT.cur=null;}
/* a vehicle d metres from the eye wants its play model (yours: 0). True once it can be drawn from it. With MLT.cap of
   them kept already, the one furthest off gives way (one nobody has asked for in the last second counts as furthest
   of all), but only if it is 8 m or more further off than this one: two at much the same distance don't take turns */
function mltWant(t,d){const v=mlRowOf(t);if(!v||!window[v.bake])return false;const S=mltSet(v),now=APP.t;S.d=d;S.at=now;
  if(S.mesh)return S.texN>=3;
  if(MLT.n>=MLT.cap){let far=null,fd=-1;for(const q of Object.values(MLT.sets)){if(!q.mesh||q===S)continue;const qd=now-q.at>1?1e9:q.d;if(qd>fd){fd=qd;far=q;}}
    if(!far||fd<d+8)return false;mltFree(far);}
  mltBuild(v,S);return false;}
/* the engine's truck for a vehicle: its numbers as they are, the play model's meshes in place of its own */
function mltT(T,t){MLT.cur=null;const v=mlRowOf(t);if(!v||!window[v.bake])return T;if(!mltWant(t,t===GAME.car?0:mltSet(v).d))return T;const S=MLT.sets[v.id];MLT.cur=S;MLT.seen[v.id]=GFX.frame;
  let C=S.T.get(T);if(!C){const R=t.build.look&&t.build.look.tyre?t.build.look.tyre.R:0,W=v.big&&R>v.big.over&&S.mesh.wheelBig?S.mesh.wheelBig:S.mesh.wheel;
    C=Object.create(T);Object.assign(C,{body:S.mesh.body,hood:null,hide:null,engineOut:false,bay:null,rider:null,wheel:W,wheelR:W,tris:window[v.bake].tris});S.T.set(T,C);}
  return C;}
/* (its three pictures on units 13 to 15: whichever vehicle is being drawn) */
function mltBind(){const S=MLT.cur;if(!S||S.texN<3)return;
  if(MLT.locP!==CUR.p){MLT.locP=CUR.p;MLT.loc=['uRTa','uRTn','uRTo'].map(n=>gl.getUniformLocation(CUR.p,n));}
  const U=[[MLT.loc[0],S.tex.a,13],[MLT.loc[1],S.tex.n,14],[MLT.loc[2],S.tex.o,15]];
  for(const [loc,tx,unit] of U){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);if(loc)gl.uniform1i(loc,unit);}gl.activeTexture(gl.TEXTURE0);}
/* while you drive the play truck, the Studio 2 isn't made or kept for the road (it's the bay's) */
const MLT_S2F=s2For;
/* (while driving, no Studio 2 car at all (Mud Lab 6): the Rock & Mud is its 50k play model, his stock SUV the game's
   own model (Studio 2's is about 800,000 triangles), and the truck left parked while you fly is one of those too) */
s2For=function(i){mltSand();if(GAME.state==='drive')return null;return MLT_S2F(i);};
/* the bay's Studio 2 truck in Station Sand, weathered (the colour of the play truck's baked paint) */
const MLT_SAND={paint:'#bca081',clad:'#3a3630',dirt:.35};
function mltSand(){for(const b of BUILDS)if(b&&!b.machine&&(b.kit||b.id)==='crawler'&&!b.__mlSand){Object.assign(b,MLT_SAND);b.__mlSand=1;}}
window.__mlt={MLT,ML_FLEET,ML_PLAY,mltWant,mltFree,
  /* (for the tests: which vehicles have their play model on the graphics card, and how many frames ago each was last
     drawn from it: 0 or 1 is "this frame") */
  state(){const o={n:MLT.n,cap:MLT.cap,frees:MLT.frees};for(const v of ML_FLEET){const S=MLT.sets[v.id];o[v.id]={page:!!window[v.bake],made:!!(S&&S.mesh),tex:S?S.texN:0,px:S?S.px:0,ago:MLT.seen[v.id]===undefined?null:GFX.frame-MLT.seen[v.id]};}return o;}};
