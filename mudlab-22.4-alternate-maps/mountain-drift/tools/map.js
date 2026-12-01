/* A picture of the map from above, straight from the world's own ground: node tools/map.js OUT.rgb [metres a pixel=3] [contours=0|1]
   Its own colours (roughly what the game will paint): woods, meadow, bare rock and scree above the trees, snow high up,
   water, the roads by their kind. Writes OUT.rgb (width x height x 3) and OUT.rgb.json (its size, the heights' range). */
const W=require('./world.js').load(),fs=require('fs'),out=process.argv[2],m=+(process.argv[3]||3),CT=+(process.argv[4]||0);
const A=W.ML_A,PAD=+(process.argv[5]||0),u0=-A.hx-PAD,v0=-A.hz-PAD,nx=Math.round((2*A.hx+2*PAD)/m),nz=Math.round((2*A.hz+2*PAD)/m),B=Buffer.alloc(nx*nz*3),H=new Float32Array(nx*nz),C=new Float32Array(nx*nz*3),o={},q={};
const cl=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
let lo=1e9,hi=-1e9;
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const u=u0+(i+.5)*m,v=v0+(j+.5)*m,k=j*nx+i;let r,g,b,h;
  if(Math.abs(u)>A.hx||Math.abs(v)>A.hz){W.mlCore(u+A.x,v+A.z,q);h=q.h-A.h0;r=120;g=128;b=96;const Wm=h+88;const t=sst(190,260,Wm);r=cl(r,150,t);g=cl(g,148,t);b=cl(b,140,t);const s=sst(330,420,Wm);r=cl(r,245,s);g=cl(g,246,s);b=cl(b,250,s);}
  else{W.mlZone(u,v,o);h=o.h;const Wm=h+88,mo=o.moist;
    r=cl(150,96,mo);g=cl(112,74,mo);b=cl(78,52,mo);const mix=(w,R,G,Bb)=>{w=Math.max(0,Math.min(1,w));r+=(R-r)*w;g+=(G-g)*w;b+=(Bb-b)*w;};
    mix(o.clay,132,130,126);mix(o.sand,176,170,158);mix(o.peat,62,54,38);mix(o.silt,128,112,90);
    mix(o.grass*.9,cl(150,104,mo),cl(168,142,mo),cl(86,64,mo));mix(o.wood*.92,cl(30,44,sst(60,190,Wm)),cl(66,78,sst(60,190,Wm)),cl(36,50,sst(60,190,Wm)));
    /* snow: patches from 280 m over the Lake, most of the ground from 360 */
    mix(sst(285,380,Wm+26*(o.sn=0,Math.sin(u/41)*Math.cos(v/37)))*(1-o.road)*.9,246,247,252);
    if(o.wl>-90&&o.wl>o.h){const d=o.wl-o.h;mix(Math.min(1,.55+d*.5),cl(96,34,sst(0,2,d)),cl(150,84,sst(0,2,d)),cl(170,120,sst(0,2,d)));}
    if(o.road>0){const K=[[124,88,56],[178,172,160],[52,54,60]][o.rk];mix(o.road,K[0],K[1],K[2]);}
    if(h<lo)lo=h;if(h>hi)hi=h;}
  H[k]=h;C[k*3]=r;C[k*3+1]=g;C[k*3+2]=b;}
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,hx=H[j*nx+Math.min(nx-1,i+1)]-H[j*nx+Math.max(0,i-1)],hz=H[Math.min(nz-1,j+1)*nx+i]-H[Math.max(0,j-1)*nx+i];
  let sh=Math.max(.5,Math.min(1.45,1-(hx*.7+hz*.9)*.42/m));
  if(CT){const c=Math.floor(H[k]/10),c1=Math.floor(H[j*nx+Math.min(nx-1,i+1)]/10),c2=Math.floor(H[Math.min(nz-1,j+1)*nx+i]/10);if(c!==c1||c!==c2)sh*=(c%5===0||c1%5===0&&c1>c)?.55:.8;}
  for(let c=0;c<3;c++)B[k*3+c]=Math.max(0,Math.min(255,C[k*3+c]*sh));}
fs.writeFileSync(out,B);fs.writeFileSync(out+'.json',JSON.stringify({nx,nz,m,u0,v0,lo:lo+88,hi:hi+88}));console.log(nx,nz,'lowest',(lo+88).toFixed(1),'highest',(hi+88).toFixed(1));
