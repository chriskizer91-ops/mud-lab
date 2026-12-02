"""The Mountain's fleet, drift mode and Plus, checked in a headless browser (software graphics: its pictures are right,
its speeds mean nothing; the drives below are physics only, 120 steps a second, so their numbers are the game's own).

  python fleet-test.py starts BUILD OUTDIR [ids]   every vehicle picked on the title (the next-vehicle button, clicked),
                                                   then START: page errors, which vehicle it is, whether it is being
                                                   drawn from its baked play model; a picture each
  python fleet-test.py drive  BUILD OUT.json       drift mode on and off, the same entry (45 mph, the steering held,
                                                   the handbrake for 1 s or 0.4 s, then full throttle for 5 s; and
                                                   once more with the steering eased to a quarter after the tug) on
                                                   level asphalt (the engine's own flat test ground) and on the
                                                   Paddock's pad; and Plus on and off in the engine's own speed test
  python fleet-test.py ev     BUILD OUTDIR         the electric sedan: its HUD, its sound, a tow on the strap
  python fleet-test.py ui     BUILD OUTDIR m|l     pictures: the title, the Paddock's row, the map's MENU and its
                                                   vehicles' pages, getting into another vehicle where it stands; and
                                                   the handbrake from a key, a gamepad and the phone's E-BRAKE button
Needs Python with Playwright and /usr/bin/google-chrome (as ../../tools/test/ does)."""
import asyncio, json, sys, os, time
from playwright.async_api import async_playwright
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
# (counted dice, as ../../tools/test/ml-turn.py: two runs of the same drive are the same drive)
SEED = "(()=>{let s=1;window.__seed=v=>{s=v>>>0;};Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};})();"
# (a gamepad that is not there: the page's own reading of navigator.getGamepads finds this one; its buttons are set from here)
PAD = "window.__pad={connected:true,id:'test pad',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))};window.__padOn=false;navigator.getGamepads=()=>window.__padOn?[window.__pad]:[];"
HELP = r"""window.FT={
 /* THE ENGINE'S OWN FLAT TEST GROUND: level asphalt without end (what its own speed tests are run on, speedTest) */
 flat(){return new __game.GroundWorld((x,z,o)=>{o.y=0;o.n[0]=0;o.n[1]=1;o.n[2]=0;o.surf='asphalt';},null,1e9);},
 info(t){const S=__mlsv;return {kind:S.mlSuvKind(t),plus:S.mlPlusHas(t),build:t.build.id,hp:Math.round(t.spec.peak.hp),finalDrive:+t.spec.fd.toFixed(3),electric:!!t.spec.ev,kg:Math.round(t.m),
     motorNm:t.pt.Tm?Math.round(t.pt.Tm):undefined,motorKw:t.pt.Pm?Math.round(t.pt.Pm/1000):undefined,factoryTC:!!t.c.factoryTC,drive:t.pt.drvAll.length===4?'4WD':t.pt.drvAll[0]<2?'FWD':'RWD'};},
 /* a vehicle of the fleet made new on the flat ground, on the game's driving level, stopped and settled */
 onFlat(kind,plus){const G=__game,S=__mlsv,P=S.PLUS,t=G.makeCar(S.mlSuvIdx(kind),this.flat(),null,plus?P.k:0,plus?P.g:1);t.setAssists(__dyb.APP.level);G.devFit(t);t.place([0,0,0],0);t.pt.st='run';
   t.pt.we=t.pt.e.idle*Math.PI*2/60;for(let k=0;k<480;k++)t.step(1/240,{thr:0,brk:0});t.v.fill(0);t.w.fill(0);return t;},
 /* a vehicle made new on the Paddock's pad, where the last one stood; no parked ones in the way */
 onPad(kind,u,v,yaw){const S=__mlsv,D=__dyb,A=D.WG.mlA;__mlr.testClear();D.setTestInput({steer:0,thr:0,brk:0,hb:1,nos:false});S.MLSV.plus[kind]=false;S.mlSuvSet(kind);S.mlSuvRemake(S.mlSuvIdx(kind));
   __game.FX.length=0;__ml.mlRake();__ml.MLS.clock=0;__seed(11);D.placeCar(A.x+u,A.z+v,yaw);for(let i=0;i<180;i++)D.step(1/120);return D.GAME.car;},
 /* rolling at v m/s straight ahead, in the gear for it: the engine's own way of handing a moving car to the physics */
 launch(t,v){const M=t.M,pt=t.pt,e=pt.e,TA=Math.PI*2;t.v[0]=M[0]*v;t.v[1]=M[3]*v;t.v[2]=M[6]*v;t.w.fill(0);t.rev=false;pt.rev=false;for(const w of t.wheels)w.w=v/w.R;
   if(!e.ev){const R=pt.o.R||t.wheels[2].R;let g=1;for(;g<e.nG;g++){const rpm=v/R*e.gears[g-1]*e.fd*60/TA;if(rpm<pt.upRpm[g-1]*.95)break;}
     pt.gear=g;pt.shiftT=0;pt.engage=1;pt.locked=v>3;pt.we=Math.max(e.idle*TA/60,Math.min(e.limiterRpm*TA/60,v/R*e.gears[g-1]*e.fd));}},
 yaw(t){return Math.atan2(-t.M[6],t.M[0]);},
 /* the angle between the way it points and the way it goes, degrees, all the way round (the engine's own beta folds at 90) */
 slip(t){const M=t.M,v=t.v,f=M[0]*v[0]+M[3]*v[1]+M[6]*v[2],s=M[2]*v[0]+M[5]*v[1]+M[8]*v[2];return Math.hypot(f,s)<1?0:Math.atan2(s,f)*57.2958;},
 /* THE DRIFT ENTRY: 45 mph straight, then the steering held at st (to the left) and the handbrake on with no throttle
    for hbSecs, then full throttle for five seconds with the steering still held (or eased to stAfter, still into the
    turn: what a driver holding a slide does). Sampled every quarter second.
    where: 'flat' (the engine's flat asphalt) or 'pad' (the Paddock's pad, from its south-west corner heading east) */
 drift(kind,on,where,hbSecs,st,stAfter){if(stAfter===undefined||stAfter===null)stAfter=st;const D=__dyb,S=__mlsv,P=D.WG.mlPits,A=D.WG.mlA,flat=where==='flat';S.mlDriftSet(on);
   const mk=()=>flat?this.onFlat(kind,false):this.onPad(kind,P.u-62,P.v+13,0),tick=(t,inp)=>{if(flat){t.step(1/240,inp);t.step(1/240,inp);}else{D.setTestInput(inp);D.step(1/120);}};
   /* (which way positive steering turns: a probe at 18 mph) */
   let t=mk();this.launch(t,8);{const y0=this.yaw(t);for(let i=0;i<60;i++)tick(t,{steer:1,thr:.2,brk:0,hb:0,nos:false});let d=this.yaw(t)-y0;if(d>3)d-=6.2832;if(d<-3)d+=6.2832;var sg=d>0?1:-1;}
   t=mk();const info=this.info(t),sIn=st*sg,x0=t.p[0],z0=t.p[2];this.launch(t,20.12);
   const rows=[];let T=0,maxSlip=0,onT=0,firstOn=null,lastOn=null,offPad=null,minMph=99,tot=0,py=this.yaw(t);
   const seq=[[.35,0,0,.4,'roll'],[0,sIn,1,hbSecs,'handbrake'],[1,stAfter*sg,0,5,'throttle']];
   for(const [thr,steer,hb,secs,ph] of seq){const inp={steer,thr,brk:0,hb,nos:false},n=Math.round(secs*120);
     for(let i=0;i<n;i++){tick(t,inp);T+=1/120;const sl=this.slip(t),y=this.yaw(t);let dy=y-py;if(dy>3.1416)dy-=6.2832;if(dy<-3.1416)dy+=6.2832;tot+=dy;py=y;
       if(ph!=='roll'){maxSlip=Math.max(maxSlip,Math.abs(sl));minMph=Math.min(minMph,t.speed*2.237);if(t.drift.on){onT+=1/120;if(firstOn===null)firstOn=+(T-.4).toFixed(2);lastOn=+(T-.4).toFixed(2);}}
       const du=flat?t.p[0]-x0:t.p[0]-A.x-P.u,dv=flat?t.p[2]-z0:t.p[2]-A.z-P.v;if(!flat&&offPad===null&&(Math.abs(du)>P.a||Math.abs(dv)>P.b))offPad=+(T-.4).toFixed(2);
       if((i+1)%30===0||i===n-1)rows.push({t:+(T-.4).toFixed(2),phase:ph,mph:+(t.speed*2.237).toFixed(1),slipDeg:+sl.toFixed(1),turnedDeg:+(tot*57.2958).toFixed(0),helper:t.drift.on?1:0,
         /* (the share of your throttle the helper lets through, worked out as the engine's _stability does) */
         helperThrottle:t.drift.on?+Math.max(.1,Math.min(1,.55+2.5*((.3+.3*Math.max(0,-steer*t.drift.dir))*t.drift.dir-t.beta)*t.drift.dir)).toFixed(2):1,
         rearSpinMph:+Math.max(...t.wheels.filter(w=>!w.front).map(w=>(w.w*w.R-w.vl)*2.237)).toFixed(1),surf:t.wheels[2].surf+(t.wheels[2].mlOn?'*':''),tc:t.pt.tcOn?1:0,gear:t.pt.gear,upright:+t.M[4].toFixed(2),at:[+du.toFixed(0),+dv.toFixed(0)]});}}
   /* how it ended: the last two seconds of the throttle */
   const t1=hbSecs+5,last=rows.filter(r=>r.t>=t1-2),sl=last.map(r=>Math.abs(r.slipDeg)),mn=Math.min(...sl),mx=Math.max(...sl),end=rows[rows.length-1];
   const verdict=t.M[4]<.5?'ROLLED OVER':maxSlip>120||mx>90?'SPUN':mn>=10&&mx<=60?'HELD A SLIDE':mx<8?'STRAIGHTENED':mn<8?'STRAIGHTENING':'SLIDING, NOT STEADY';
   return {kind,driftMode:on?'on':'off',where,entry:hbSecs+' s'+(stAfter!==st?', eased':''),steer:st,steerAfter:stAfter,info,verdict,maxSlipDeg:+maxSlip.toFixed(0),last2s:{slipMin:+mn.toFixed(0),slipMax:+mx.toFixed(0)},endMph:end.mph,slowestMph:+minMph.toFixed(1),turnedDeg:end.turnedDeg,
     helperOnSecs:+onT.toFixed(2),helperFirst:firstOn,helperLast:lastOn,leftThePadAt:offPad,rows};},
 /* PLUS: the engine's own speed test (a standing start on its flat asphalt, floored, on the game's driving level): 0 to
    60 and 0 to 100 mph, the quarter mile and its speed, the top speed. The vehicle as this map sets it up */
 plus(kind,plus){const G=__game,S=__mlsv,P=S.PLUS,i=S.mlSuvIdx(kind),r=G.speedTest(i,plus?P.k:0,150,plus?P.g:1,__dyb.APP.level),t=this.onFlat(kind,plus);
   return {kind,plus:!!plus,info:this.info(t),t60:r.z60,t100:r.z100,quarterS:r.q&&r.q[0],quarterMph:r.q&&r.q[1],topMph:r.top,topGear:r.gear+' of '+r.nG,rpmAtTop:r.rpm,hp:r.hp,lbft:r.tq,kg:r.kg,stayedUpright:r.minUp>.9,nan:r.nan};}
};"""
async def boot(br, size, phone, src, init=()):
    ctx = await br.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=1, has_touch=phone, is_mobile=False)
    pg = await ctx.new_page(); logs = []
    for s in init: await pg.add_init_script(s)
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text[:400])); pg.on('pageerror', lambda e: logs.append('PAGEERR: ' + str(e)[:600]))
    await pg.goto('file://' + os.path.abspath(src))
    for i in range(240):
        await asyncio.sleep(1)
        if await pg.evaluate("()=>{try{return __dyb.GAME.state==='menu'&&!!document.querySelector('#mlGo')}catch(e){return false}}") and i > 4: break
    return ctx, pg, logs
async def start(pg):
    await pg.evaluate("()=>document.querySelector('#mlGo').click()"); r = None
    for i in range(240):
        await asyncio.sleep(1); r = await pg.evaluate("()=>({st:__dyb.GAME.state,ml:__ml.MLS.ready})")
        if r['st'] == 'drive' and r['ml'] and i > 8: break
    return r
async def hold(pg):
    await pg.evaluate("()=>{__game.GAME.hold=true;}")
    for i in range(80):
        await asyncio.sleep(.5)
        if await pg.evaluate("()=>__game.WORLD.inflight===0&&__game.WORLD.inbox.length===0&&__game.WORLD.pend.size===0") and i > 3: break
    await asyncio.sleep(1)
bad = lambda logs: [l for l in logs if 'PAGEERR' in l or l.startswith('error')]
STATE = "()=>{const t=__dyb.GAME.car,S=__mlsv,k=S.mlSuvKind(t),m=__mlt.state();return {kind:k,build:t.build.id,plus:S.mlPlusHas(t),hp:Math.round(t.spec.peak.hp),electric:!!t.spec.ev,engine:t.pt.st,gear:t.pt.gear,play:m[k],kept:m.n,cap:m.cap,parked:__mlr.MLR.fleet.length,parkedKinds:__mlr.MLR.fleet.map(o=>S.mlSuvKind(o)).join(' '),tris:__dyb.APP.tris,label:document.title}}"

async def starts(src, out, only):
    os.makedirs(out, exist_ok=True); res = []
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        ids = await one_ids(br, src)
        for n, k in enumerate(ids):
            if only and k not in only: continue
            t0 = time.time(); ctx, pg, logs = await boot(br, (915, 412), True, src)
            # the title's own next-vehicle button, n times from the Rock & Mud
            for _ in range(n): await pg.click('#mlCar [data-d="1"]')
            shown = await pg.evaluate("()=>document.querySelector('#mlCarN b').textContent+' | '+document.querySelector('#mlCarN span').textContent")
            r = await start(pg); await asyncio.sleep(10)
            s = await pg.evaluate(STATE); await pg.screenshot(path=os.path.join(out, 'start_%d_%s.png' % (n + 1, k)))
            s.update(title=shown, picked=k, ok=s['kind'] == k and s['play']['made'] and s['play']['tex'] == 3 and s['play']['ago'] is not None and s['play']['ago'] <= 2, errors=bad(logs), secs=round(time.time() - t0))
            res.append(s); print(json.dumps(s), flush=True); await ctx.close()
        await br.close()
    json.dump(res, open(os.path.join(out, 'starts.json'), 'w'), indent=1)
    print('ALL NINE OK' if len(res) == len(ids) and all(r['ok'] and not r['errors'] for r in res) else 'SEE ABOVE: %d of %d ok' % (sum(1 for r in res if r['ok'] and not r['errors']), len(res)))
async def one_ids(br, src):
    # the fleet's ids, read from the source beside this script (the page is not needed for it)
    import re
    return re.findall(r"\{id:'(\w+)',build:", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'ml-truck.js'), encoding='utf-8').read())

async def drive(src, out):
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        ctx, pg, logs = await boot(br, (360, 170), True, src, [SEED]); await start(pg); await pg.evaluate(HELP)
        ids = await one_ids(br, src); res = {'src': src, 'drift': [], 'plus': []}
        res['level'] = await pg.evaluate("()=>({drivingLevel:__dyb.APP.level,assists:Object.assign({},__mlsv.ASSISTS[__dyb.APP.level]),plusK:__mlsv.PLUS.k,plusG:__mlsv.PLUS.g})"); print(json.dumps(res['level']), flush=True)
        # (set down on the pad with the page's own loop running, so the ground near it is made; then the loop held)
        await pg.evaluate("()=>{const D=__dyb,P=D.WG.mlPits,A=D.WG.mlA;__mlr.testClear();D.setTestInput({steer:0,thr:0,brk:0,hb:1,nos:false});D.placeCar(A.x+P.u-62,A.z+P.v+13,0);}")
        await asyncio.sleep(25); await hold(pg)
        for where in ('flat', 'pad'):
            for hb, after in ((1, .7), (.4, .7), (.4, .25)):
                for k in ids:
                    for on in (True, False):
                        try: r = await pg.evaluate("([k,on,w,hb,af])=>FT.drift(k,on,w,hb,.7,af)", [k, on, where, hb, after])
                        except Exception as e: r = {'kind': k, 'driftMode': on, 'where': where, 'FAILED': str(e)[:400]}
                        res['drift'].append(r); q = dict(r); q.pop('rows', None); q.pop('info', None); print(json.dumps(q), flush=True)
        for k in ids:
            for plus in (False, True):
                try: r = await pg.evaluate("([k,pl])=>FT.plus(k,pl)", [k, plus])
                except Exception as e: r = {'kind': k, 'plus': plus, 'FAILED': str(e)[:400]}
                res['plus'].append(r); print(json.dumps(r), flush=True)
        # (Plus on top of a tune and a tyre size: the stock SUV with the 6.2 swap on 33s, the Rock & Mud's Trail V8)
        for k, tune, big, nm in (('stock', 'v62', True, '6.2 V8 SWAP on 33s'), ('crawler', 'trail', False, 'TRAIL V8')):
            for plus in (False, True):
                try:
                    r = await pg.evaluate("([k,tu,big,pl])=>{const M=__mlsv.MLSV,t0=M.tune[k],b0=M.big[k];M.tune[k]=tu;M.big[k]=big;try{return FT.plus(k,pl);}finally{M.tune[k]=t0;M.big[k]=b0;}}", [k, tune, big, plus]); r['tune'] = nm
                except Exception as e: r = {'kind': k, 'tune': nm, 'plus': plus, 'FAILED': str(e)[:400]}
                res['plus'].append(r); print(json.dumps(r), flush=True)
        res['errors'] = bad(logs); print('page errors:', res['errors'][:4] or 'none'); json.dump(res, open(out, 'w'), indent=1); await br.close()

async def ui(src, out, size):
    os.makedirs(out, exist_ok=True); phone = size == 'm'; tag = 'phone' if phone else 'laptop'; res = {}
    # (a picture the software graphics cannot finish in three minutes is noted and the run goes on)
    async def shot(pg, n):
        try: await pg.screenshot(path=os.path.join(out, '%s_%s.png' % (tag, n)), timeout=180000)
        except Exception as e: res.setdefault('pictures_not_taken', []).append(n); print('NO PICTURE', n, str(e)[:80], flush=True)
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        ctx, pg, logs = await boot(br, (915, 412) if phone else (1280, 720), phone, src, [PAD]); await asyncio.sleep(2)
        box = "()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)];};const g=q('#mlGo');return {screen:[innerWidth,innerHeight],start:g,startAllOnScreen:!!g&&g[0]>=0&&g[1]>=0&&g[2]<=innerWidth&&g[3]<=innerHeight,scrolls:document.documentElement.scrollHeight>innerHeight+1,car:document.querySelector('#mlCarN b').textContent,spec:document.querySelector('#mlCarN span').textContent,specBox:q('#mlCarN span'),carBox:q('#mlCar')};}"
        await shot(pg, 'title_1'); res['title_1'] = await pg.evaluate(box)
        # every vehicle on the title in turn: its name, its line, START still on the screen
        res['title_all'] = []
        for n in range(9):
            if n: await pg.click('#mlCar [data-d="1"]')
            b = await pg.evaluate(box); res['title_all'].append({'car': b['car'], 'spec': b['spec'], 'start': b['startAllOnScreen'], 'scrolls': b['scrolls'], 'specBox': b['specBox']})
            if n in (1, 6, 8): await shot(pg, 'title_%d' % (n + 1))
        # Plus on the title: the line changes
        await pg.click('#mlPick [data-o=plus]'); await shot(pg, 'title_9_plus'); res['title_plus'] = await pg.evaluate(box)
        await pg.click('#mlPick [data-o=plus]')
        for _ in range(5): await pg.click('#mlCar [data-d="-1"]')     # back to the stock hatch (4 of 9)
        res['title_back'] = await pg.evaluate(box)
        for _ in range(3): await pg.click('#mlCar [data-d="-1"]')     # the Rock & Mud again
        res['start'] = await start(pg); await asyncio.sleep(14)
        await shot(pg, 'paddock_start'); res['at_start'] = await pg.evaluate(STATE)
        # the row from above and from the side (the camera put there)
        HELPV = "window.FV={world(ex,ey,ez,ax,ay,az,fov){const D=__dyb,A=D.WG.mlA,P=D.WG.mlPits,h=D.RANCH.W.heightAt(A.x+P.u,A.z+P.v);D.CAM.over={eye:[A.x+P.u+ex,h+ey,A.z+P.v+ez],at:[A.x+P.u+ax,h+ay,A.z+P.v+az],fov:fov||.8};},free(){__dyb.CAM.over=null;}}"
        await pg.evaluate(HELPV)
        await pg.evaluate("()=>FV.world(-46,7,-6,-10,0,12,.75)"); await asyncio.sleep(8); await shot(pg, 'paddock_row')
        await pg.evaluate("()=>FV.world(-12,34,-34,-12,0,6,.9)"); await asyncio.sleep(8); await shot(pg, 'paddock_above')
        res['row'] = await pg.evaluate("()=>{const D=__dyb,A=D.WG.mlA,P=D.WG.mlPits,t=D.GAME.car,S=__mlsv,m=__mlt.state();return {you:[+(t.p[0]-A.x-P.u).toFixed(1),+(t.p[2]-A.z-P.v).toFixed(1)],parked:__mlr.MLR.fleet.map(o=>({k:S.mlSuvKind(o),du:+(o.p[0]-A.x-P.u).toFixed(1),dv:+(o.p[2]-A.z-P.v).toFixed(1),up:+o.M[4].toFixed(3),onPad:Math.abs(o.p[0]-A.x-P.u)<P.a&&Math.abs(o.p[2]-A.z-P.v)<P.b,fromYou:+Math.hypot(o.p[0]-t.p[0],o.p[2]-t.p[2]).toFixed(1),play:m[S.mlSuvKind(o)].made&&m[S.mlSuvKind(o)].ago<=2})),kept:m.n,cap:m.cap};}")
        await pg.evaluate("()=>FV.free()"); await asyncio.sleep(3)
        # the handbrake: a key, the gamepad's bottom face button, the phone's E-BRAKE button. Read: the brake torque on a rear wheel
        TB = "()=>{const t=__dyb.GAME.car;return Math.round(t.wheels[2].Tb);}"
        hb = {'none': await pg.evaluate(TB), 'handbrakeTorque': await pg.evaluate("()=>Math.round(__dyb.GAME.car.c.hbTorque)")}
        await pg.keyboard.down('Space'); await asyncio.sleep(2.5); hb['key_space'] = await pg.evaluate(TB); await pg.keyboard.up('Space'); await asyncio.sleep(2.5); hb['key_released'] = await pg.evaluate(TB)
        await pg.evaluate("()=>{window.__padOn=true;const b=__pad.buttons[0];b.pressed=true;b.value=1;}"); await asyncio.sleep(2.5); hb['gamepad_A'] = await pg.evaluate(TB)
        await pg.evaluate("()=>{const b=__pad.buttons[0];b.pressed=false;b.value=0;}"); await asyncio.sleep(2.5); hb['gamepad_released'] = await pg.evaluate(TB); await pg.evaluate("()=>{window.__padOn=false;__dyb.INPUT.usingPad=false;}")
        hb['ebrake_button'] = await pg.evaluate("()=>{const e=document.getElementById('tHb'),t=document.getElementById('touch'),b=e.getBoundingClientRect();return {there:!!e,hidden:e.hidden||t.hidden||getComputedStyle(e).display==='none',box:[Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)],text:e.textContent};}")
        if phone:
            await pg.dispatch_event('#tHb', 'pointerdown', {'pointerId': 7, 'pointerType': 'touch', 'isPrimary': True}); await asyncio.sleep(2.5); hb['touch_ebrake'] = await pg.evaluate(TB)
            await shot(pg, 'ebrake_held'); await pg.dispatch_event('#tHb', 'pointerup', {'pointerId': 7, 'pointerType': 'touch', 'isPrimary': True}); await asyncio.sleep(2.5); hb['touch_released'] = await pg.evaluate(TB)
        res['handbrake'] = hb
        # the map's MENU: the list, the vehicles, one vehicle, getting in it where it stands
        await pg.evaluate("()=>{__dyb.APP.bigMap=true;}"); await asyncio.sleep(4); await pg.evaluate("()=>document.getElementById('mlMenu').click()"); await asyncio.sleep(4); await shot(pg, 'menu_main')
        rows = "()=>{const p=document.getElementById('mlMenuP'),b=p.getBoundingClientRect();return {rows:[...p.children].map(e=>e.textContent),panel:[Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)],scrolls:p.scrollHeight>p.clientHeight+1,screen:[innerWidth,innerHeight]};}"
        res['menu_main'] = await pg.evaluate(rows)
        await pg.evaluate("()=>__mlm.mlmPick('veh')"); await asyncio.sleep(4); await shot(pg, 'menu_vehicles'); res['menu_vehicles'] = await pg.evaluate(rows)
        await pg.evaluate("()=>__mlm.mlmPick('car:coupeGT')"); await asyncio.sleep(4); await shot(pg, 'menu_one_vehicle'); res['menu_one'] = await pg.evaluate(rows)
        before = await pg.evaluate("()=>{const o=__mlr.mlrOf('coupeGT');return [o.p[0],o.p[2]];}")
        await pg.evaluate("()=>document.querySelector('#mlMenuP [data-k=\"seat:coupeGT\"]').click()"); await asyncio.sleep(12); await shot(pg, 'in_the_coupe_gt')
        s = await pg.evaluate(STATE); s['movedM'] = await pg.evaluate("(b)=>{const t=__dyb.GAME.car;return +Math.hypot(t.p[0]-b[0],t.p[2]-b[1]).toFixed(2);}", before); res['got_in'] = s
        # Plus and drift mode from the list, in the vehicle you are in
        await pg.evaluate("()=>{__dyb.APP.bigMap=true;}"); await asyncio.sleep(3); await pg.evaluate("()=>document.getElementById('mlMenu').click()"); await asyncio.sleep(3)
        await pg.evaluate("()=>document.querySelector('#mlMenuP [data-k=plus]').click()"); await asyncio.sleep(6); await shot(pg, 'menu_plus_on'); res['menu_plus'] = await pg.evaluate(rows); res['plus_on'] = await pg.evaluate(STATE)
        await pg.evaluate("()=>document.querySelector('#mlMenuP [data-k=drift]').click()"); await asyncio.sleep(3); res['menu_drift_off'] = await pg.evaluate(rows)
        res['drift_off'] = await pg.evaluate("()=>({flag:__mlsv.MLSV.drift,engine:__dyb.GAME.car.aid.drift,saved:localStorage.getItem('mountaindrift:drift'),plusSaved:localStorage.getItem('mountaindrift:plus:coupeGT')})")
        await pg.evaluate("()=>document.querySelector('#mlMenuP [data-k=drift]').click()"); await asyncio.sleep(2); await pg.evaluate("()=>{__dyb.APP.bigMap=false;}"); await asyncio.sleep(5); await shot(pg, 'coupe_gt_plus_hud')
        res['errors'] = bad(logs); print(json.dumps(res, indent=1)); json.dump(res, open(os.path.join(out, tag + '_ui.json'), 'w'), indent=1); await br.close()

async def ev(src, out):
    """the electric sedan: what the HUD shows, its own sound, the things here that assume an engine, a tow on the strap"""
    os.makedirs(out, exist_ok=True); res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        ctx, pg, logs = await boot(br, (915, 412), True, src)
        for _ in range(6): await pg.click('#mlCar [data-d="1"]')
        res['title'] = await pg.evaluate("()=>document.querySelector('#mlCarN b').textContent+' | '+document.querySelector('#mlCarN span').textContent")
        res['start'] = await start(pg); await asyncio.sleep(12); await pg.screenshot(path=os.path.join(out, 'ev_stopped.png'))
        Q = "()=>{const G=__dyb.GAME,t=G.car,pt=t.pt,v=G.voice,e=pt.e;return {kind:__mlsv.mlSuvKind(t),drive:pt.constructor.name,state:pt.st,gear:pt.gear,rpm:Math.round(pt.rpm||0),mph:+(t.speed*2.237).toFixed(1),idleInSpec:e.idle,gearsInSpec:e.nG,ownVoiceMade:!!v.ev,engineSynthAsleep:!!v.evZ,lowButtonHidden:document.getElementById('tLow').hidden,lockButtonHidden:document.getElementById('tLock').hidden,lowKey:__mlsv.mlLow(t),finite:[...t.p,...t.v].every(Number.isFinite),intake:__ml.ML_INTAKE.ev,sound:window.__mla?__mla.listen():null};}"
        res['stopped'] = await pg.evaluate(Q)
        await pg.evaluate("()=>{__dyb.APP.bigMap=true;}"); await asyncio.sleep(3); await pg.evaluate("()=>document.getElementById('mlMenu').click()"); await asyncio.sleep(3)
        res['menu'] = await pg.evaluate("()=>[...document.getElementById('mlMenuP').children].map(e=>e.textContent)"); await pg.screenshot(path=os.path.join(out, 'ev_menu.png')); await pg.evaluate("()=>{__dyb.APP.bigMap=false;}"); await asyncio.sleep(2)
        # driven by the page's own loop with the gas key held
        await pg.keyboard.down('KeyW'); await asyncio.sleep(14); res['driving'] = await pg.evaluate(Q); await pg.screenshot(path=os.path.join(out, 'ev_driving.png')); await pg.keyboard.up('KeyW')
        await pg.keyboard.down('KeyS'); await asyncio.sleep(10); await pg.keyboard.up('KeyS'); await asyncio.sleep(2); res['after_braking'] = await pg.evaluate(Q)
        # the sound taken away and given back (another app on the phone): is the engine's synth still asleep after?
        await pg.evaluate("()=>__mla.away()"); await asyncio.sleep(3); await pg.evaluate("()=>__mla.back()"); await asyncio.sleep(6)
        res['after_sound_back'] = await pg.evaluate("()=>{const v=__dyb.GAME.voice;return {ownVoiceMade:!!v.ev,synthThere:!!v.port,flagSaysAsleep:!!v.evZ,sound:__mla.listen()};}")
        # towed on the strap behind the stock SUV: physics only, 8 s; the numbers have to stay numbers
        await pg.evaluate(HELP); await hold(pg)
        res['tow'] = await pg.evaluate("""()=>{const D=__dyb,R=__mlr,S=__mlsv,P=D.WG.mlPits,A=D.WG.mlA;R.testClear();S.mlSuvSet('stock');D.placeCar(A.x+P.u-40,A.z+P.v,0);
          const o=R.mlrMake('ev',{x:A.x+P.u-49,z:A.z+P.v,yaw:0});R.MLR.fleet=[o];R.MLR.other=o;R.MLR.made=true;R.MLR.strap={a:-1,b:1,d:0,T:0,peak:0};o.mlMove=1;const x0=o.p[0];
          D.setTestInput({steer:0,thr:.6,brk:0,hb:0,nos:false});for(let i=0;i<960;i++)D.step(1/120);const t=D.GAME.car;
          return {towedM:+(o.p[0]-x0).toFixed(1),towedMph:+(o.speed*2.237).toFixed(1),yoursMph:+(t.speed*2.237).toFixed(1),evGear:o.pt.gear,evState:o.pt.st,finite:[...o.p,...o.v,...o.w,...t.p,...t.v,...o.wheels.map(w=>w.w)].every(Number.isFinite),strapPeakN:Math.round(R.MLR.strap?R.MLR.strap.peak:-1),strapStillOn:!!R.MLR.strap};}""")
        res['errors'] = bad(logs); print(json.dumps(res, indent=1)); json.dump(res, open(os.path.join(out, 'ev.json'), 'w'), indent=1); await br.close()

if __name__ == '__main__':
    what, src = sys.argv[1], sys.argv[2]
    if what == 'ev': asyncio.run(ev(src, sys.argv[3])); sys.exit()
    if what == 'starts': asyncio.run(starts(src, sys.argv[3], sys.argv[4].split(',') if len(sys.argv) > 4 else None))
    elif what == 'drive': asyncio.run(drive(src, sys.argv[3]))
    elif what == 'ui': asyncio.run(ui(src, sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else 'm'))
