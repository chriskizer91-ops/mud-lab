/* =====================================================================================
   THE MOUNTAIN: THE BEACON 1.6'S RUNNING GEAR (put into the engine by src/build.py right after the Beacon's own game
   file, ../base/beacon-game.js: a copy of salt-mini-plus models/src/cars/beacon/00_game.js, which adds the body, the
   faces, the builds and the engines and leaves these three tables alone). Three new cars' own numbers, added to the
   engine's tables the way the engine's last three cars were (its 37_newbuilds): nothing of any other car is touched and
   none of the engine's code is changed. The numbers are the ones proposed with the models (that file's head), in the
   engine's own terms:
     SUSP     spring rate against the weight's own (k), the sway bars front and rear (N/m), how far a wheel drops and rises
     HCG      how high the body's centre of gravity is at its factory ride height (m)
     RUNNING  the tyre (tread, and its curve: peak slip, peak angle, grip once sliding, how fast it falls away, wheel
              inertia, grip), the suspension and shocks, the wheel's weight, the share of the weight on the front wheels,
              full steering lock (radians), the differential (preload N m, how hard it locks on and off the power)
   - STOCK: front-wheel drive (the first car in any of these games that is), an open differential, all-season tyres,
     soft springs. It should push wide (understeer) when hurried.
   - SLEEPER: the same, lowered, a helical limited-slip differential, performance tyres, firmer.
   - DRIFT: rear-wheel drive, 52% of its weight in front, a two-way differential locking hard both on and off the
     power, a tyre that lets go gently and keeps most of its grip sideways (its slide numbers are the rally tyre's, its
     tread the road performance tyre's, so it is at home on asphalt and lost on dirt and gravel), much more steering
     lock (.75 against .6), a little downforce from the wing, no traction control
   ===================================================================================== */
Object.assign(SUSP,{beacon:{k:1,arbF:16e3,arbR:9e3,droop:.08,bump:.08},beaconSleeper:{k:1.6,arbF:24e3,arbR:16e3,droop:.065,bump:.065},beaconDrift:{k:2.4,arbF:30e3,arbR:14e3,droop:.05,bump:.05}});
Object.assign(HCG,{beacon:.52});
Object.assign(RUNNING,{
  beacon:{tyre:T_('allseason',.12,.15,.82,.65,.85,1.02),susp:'beacon',shocks:'stock',wm:.85,wf:.62,lock:.6},
  beaconSleeper:{tyre:T_('perf',.11,.14,.8,.6,.85,1.12),susp:'beaconSleeper',shocks:'sport',wm:.88,wf:.63,lock:.6,diff:{pre:40,acc:.35,dec:.15},brake:'big'},
  beaconDrift:{tyre:T_('perf',.12,.16,.88,.85,.95,1.2),susp:'beaconDrift',shocks:'race',wm:.95,wf:.52,aero:[.08,.22],lock:.75,diff:{pre:90,acc:.6,dec:.6},brake:'big'}
});
/* (the two turbo engines' torque, set here so the power comes out as proposed: with the torque the model's file gives
   them (330 and 500 N m, the finished engines' own) the engine's simulation, which adds the boost, the intake, the
   exhaust and the tune on top, made 486 and 1,029 hp. These are the unboosted engines' torques that give about 260
   and 420 hp through it) */
DE_ENGINES.i16t.tq=176;DE_ENGINES.i25t.tq=204;
