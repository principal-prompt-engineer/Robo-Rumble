/* ===== FISHING TRIP =====  Everybody fishes from the dock. PRESS to cast, wait for the float to dip (a "!" shows), PRESS to hook the fish, then HOLD the button to reel it in. Every third fish is a BIG ONE:
   then EVERYBODY has to hold the button at the same time to reel it in together. A missed bite is no problem, the line just goes back out. Eight fish fill the bucket. */
const FS_GOAL=8,FS_BUCKET={x:1140,y:610};
const FishingGame={id:'fishing',name:'Fishing Trip',color:'#38bdf8',
  blurb:'Go fishing together! Press to cast, press when the float dips, hold to reel in. Every third fish is a BIG one and everybody must pull together.',
  init(){this.t=0;this.won=false;this.winT=0;this.caught=0;this.big=null;this.layer=layerOf((g,rng)=>{kdSky(0,0,W,H,'#bfeaff','#9bd8ff');g.fillStyle='#6fc7f2';g.fillRect(0,230,W,H);const wg=g.createLinearGradient(0,230,0,H);wg.addColorStop(0,'#52b8ee');wg.addColorStop(1,'#1f7fc4');g.fillStyle=wg;g.fillRect(0,230,W,H);
      for(let i=0;i<70;i++){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;const x=rng()*W,y=250+rng()*330;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y-5,x+28,y);g.stroke();}
      g.fillStyle='#7dc46b';g.beginPath();g.moveTo(0,230);g.quadraticCurveTo(300,170,640,235);g.quadraticCurveTo(980,180,W,235);g.lineTo(W,200);g.lineTo(0,200);g.fill();
      g.fillStyle='#a8723c';g.fillRect(0,600,W,120);g.strokeStyle='#6b4423';g.lineWidth=4;for(let x=0;x<W;x+=70){g.beginPath();g.moveTo(x,600);g.lineTo(x,720);g.stroke();}g.fillStyle='#8a5a2b';g.fillRect(0,596,W,10);treeAt(g,70,215,1);treeAt(g,1210,212,1.1);});
    this.fish=Array.from({length:7},(_,i)=>({x:rnd(100,1100),y:rnd(300,540),v:rnd(30,60)*(i%2?1:-1),c:['#ff9f43','#ffd23f','#7ee081','#ff6b9d'][i%4]}));
    this.rod=players.map(()=>({s:'idle',t:0,fx:0,fy:430,bt:0,k:0,hint:0,big:false}));
    players.forEach((p,k)=>{p.x=140+(k+.5)*(W-420)/players.length;p.y=630;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;});},
  progress(){return this.caught+'/'+FS_GOAL+' fish'+(this.won?' WON':'');},
  nextBig(){return this.caught%3===2;},   // the 3rd, 6th, ... fish is a big one
  update(dt){this.t+=dt;pgTick(dt);for(const f of this.fish){f.x+=f.v*dt;if(f.x<60||f.x>W-60)f.v*=-1;}
    if(!this.won){
      if(this.big){const B=this.big,hold=players.filter(p=>p.in.act).length;B.prog=Math.min(1,B.prog+dt/3.4*(hold/players.length));if(hold===players.length&&Math.random()<dt*20)fx({x:B.x+rnd(-30,30),y:B.y+rnd(-20,10),vy:-80,life:.5,size:4,col:'#fff'});
        if(B.prog>=1){this.big=null;this.catchIt(B.x,B.y,true);players.forEach((p,k)=>{this.rod[k].s='idle';});}}
      players.forEach((p,k)=>{const r=this.rod[k];r.t+=dt;r.hint=Math.max(0,r.hint-dt);
        if(r.s==='idle'){r.fx=p.x;r.fy=420+((k*53)%70);if(p.in.pressed){r.s='wait';r.t=0;r.bt=rnd(2.4,5);sfx('splash');burst(r.fx,r.fy,8,{col:'#cfeaff',speed:90});}}
        else if(r.s==='wait'&&r.t>=r.bt){r.s='bite';r.t=0;r.big=this.nextBig()&&!this.big&&!this.rod.some(q=>q.s==='bite'&&q.big)&&!this.rod.some(q=>q.s==='hooked'&&q.big);sfx('pick');}
        else if(r.s==='wait'&&p.in.pressed){r.hint=1.6;}   // too early: nothing is lost, the float just stays out
        else if(r.s==='bite'){if(p.in.pressed){if(r.big){r.s='bigwait';this.big={x:r.fx,y:r.fy,prog:0,k};sfx('siren');players.forEach((q,j)=>{if(j!==k)this.rod[j].s='teamreel';});}else{r.s='hooked';r.k=0;sfx('good');}}else if(r.t>2.4){r.s='idle';r.hint=2;}}   // missed it: the fish swims off, cast again
        else if(r.s==='hooked'){if(p.in.act){r.k+=dt/1.8;if(Math.random()<dt*14)fx({x:r.fx+rnd(-14,14),y:r.fy,vy:-60,life:.4,size:3,col:'#fff'});if(r.k>=1){r.s='idle';this.catchIt(r.fx,r.fy,false);}}else r.k=Math.max(0,r.k-dt*.3);}
        else if(r.s==='bigwait'||r.s==='teamreel'){if(!this.big)r.s='idle';}
      });}
    for(const p of players){if(this.won)pgQuiet(p);movePlayer(p,dt,230,null,[40,610,W-40,700]);}
    winTick(this,dt);},
  catchIt(x,y,big){this.caught++;sfx('bloom');burst(x,y,big?30:14,{col:big?'#ffd23f':'#cfeaff',speed:big?240:170,add:true});confetti(x,y-20,big?18:8);popText(big?'BIG FISH!':'caught!',x,y-60,'#fff',big?36:26);if(this.caught>=FS_GOAL)winNow(this);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const k=p.i,r=this.rod[players.indexOf(p)];if(!r)return I;p.rt=p.rt||0;
    if(r.s==='idle'){K.goto(clamp(p.x,60,W-60),630,30);p.rt+=dt;if(p.rt>.8+(k%3)*.4){p.rt=0;K.press(.5);}}
    else if(r.s==='bite'){if(r.t>.3+(k%4)*.12)K.press(.5);}
    else if(r.s==='hooked'||r.s==='bigwait'||r.s==='teamreel')K.hold();
    return I;},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    for(const f of this.fish){ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.v>0?1:-1,1);ctx.globalAlpha=.55;ctx.fillStyle=f.c;ctx.beginPath();ctx.ellipse(0,0,22,10,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-34,-10);ctx.lineTo(-34,10);ctx.fill();ctx.restore();}
    if(this.big){const B=this.big;ctx.save();ctx.globalAlpha=.9;ctx.translate(B.x,B.y+40-B.prog*20);ctx.fillStyle='#ff7a3d';ctx.strokeStyle='#243050';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,70,32,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-60,0);ctx.lineTo(-100,-26);ctx.lineTo(-100,26);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(32,-8,8,0,7);ctx.fill();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(34,-8,4,0,7);ctx.fill();ctx.restore();kdBar(B.x-90,B.y-90,180,20,B.prog,'#ffd23f');}
    players.forEach((p,k)=>{const r=this.rod[k],bob=Math.sin(t*3+k)*4,col=['#ff9f43','#ffd23f','#7ee081','#ff6b9d'][k%4];
      if(r.s!==r.was){if(r.was==='hooked'&&r.s==='idle'&&this.caught>(r.n||0))r.fly={t,x:r.lx,y:r.ly};r.was=r.s;r.at=t;r.n=this.caught;}
      const age=t-r.at,fish=(x,y,a,sc)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(sc,sc);ctx.fillStyle=col;ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,0,24,12,0,0,7);ctx.fill();ctx.stroke();const w=Math.sin(t*18)*7;ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-38,-11+w);ctx.lineTo(-38,11+w);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(13,-3,3,0,7);ctx.fill();ctx.restore();};
      let fx_=r.fx||p.x,fy=(r.fy||430)+(r.s==='bite'?14+Math.sin(t*30)*6:bob);
      const cast=r.s==='wait'&&age<.6?age/.6:1,q=r.s==='hooked'?clamp(r.k,0,1)*.7:0;fx_=lerp(fx_,p.x+30,q);fy=lerp(fy,p.y-10,q);
      const swing=cast<1?-1.2+cast*2:(r.s==='hooked'?-.5+Math.sin(t*14)*.12:.5),hx=p.x+18,hy=p.y-36,tx=hx+Math.sin(swing)*58,ty=hy-Math.cos(swing)*58;
      ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
      if(r.s!=='idle'){if(cast<1){fx_=lerp(tx,fx_,cast);fy=lerp(ty,fy,cast)-Math.sin(cast*Math.PI)*110;}
        if(r.s==='wait'&&cast===1){const u=Math.min(1,(age-.6)/1.6);ctx.globalAlpha=.3+.5*u;fish(fx_-(1-u)*70,fy+22+(1-u)*80,-.6*(1-u),.9);ctx.globalAlpha=1;}
        ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+fx_)/2,r.s==='hooked'?(ty+fy)/2:Math.max(ty,fy)+20,fx_,fy);ctx.stroke();
        if(r.s==='bite')fish(fx_-6,fy+20,-.5,1);
        if(r.s==='hooked'){r.lx=fx_;r.ly=fy;fish(fx_+Math.sin(t*11)*10,fy+8,-1.2+Math.sin(t*16)*.4,1.15);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(fx_,fy+16,30+(t*50)%20,9,0,0,7);ctx.stroke();kdBar(fx_-40,fy-52,80,16,r.k,'#7ee081');}
        else{ctx.fillStyle='#ff4d4d';ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.arc(fx_,fy,9,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(fx_-9,fy-3,18,6);}
        if(r.s==='bite')txt('!',fx_,fy-26,44,'#ffd23f');}
      if(r.fly){const u=(t-r.fly.t)/.7;if(u>=1||u<0)r.fly=null;else fish(lerp(r.fly.x,FS_BUCKET.x,u),lerp(r.fly.y,FS_BUCKET.y-30,u)-Math.sin(u*Math.PI)*150,u*7,1.1);}
      if(r.hint>0)popTxt('wait for the float to dip...',p.x,p.y-130);});
    pgPlayers(this,p=>{const r=this.rod[players.indexOf(p)];return r&&(r.s==='hooked'||r.s==='teamreel'||r.s==='bigwait')&&p.in.act?'catch':(p.moving?'run':'idle');},p=>{const r=this.rod[players.indexOf(p)];return r?({idle:'press to cast',wait:'waiting...',bite:'PRESS NOW!',hooked:'HOLD to reel',bigwait:'HOLD!',teamreel:'HOLD!'}[r.s]||''):'';},68);
    // bucket
    rrect(FS_BUCKET.x-60,FS_BUCKET.y-30,120,70,12,'#9aa7bd','#243050',3);for(let i=0;i<Math.min(8,this.caught);i++){ctx.fillStyle=['#ff9f43','#ffd23f','#7ee081','#ff6b9d'][i%4];ctx.beginPath();ctx.ellipse(FS_BUCKET.x-40+(i%4)*26,FS_BUCKET.y-18+Math.floor(i/4)*20,13,6,0,0,7);ctx.fill();}txt('BUCKET',FS_BUCKET.x,FS_BUCKET.y+62,15,'#fff');
    if(this.big)kdBanner('BIG FISH! EVERYBODY HOLD THE BUTTON!','#ff7a3d',620);
    pgHud('FISH',FS_GOAL,this.caught,i=>['#ff9f43','#ffd23f','#7ee081','#ff6b9d'][i%4]);tipBar(this,'Press to cast · press when the float dips and shows ! · HOLD to reel in · BIG fish: everybody holds together',24);
    if(this.won)winOverlay(this,'WHAT A CATCH!','The bucket is full!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#bfeaff','#52b8ee');ctx.fillStyle='#1f7fc4';ctx.fillRect(x,y+h*.4,w,h*.6);ctx.fillStyle='#a8723c';ctx.fillRect(x,y+h*.82,w,h*.18);
    ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+w*.3,y+h*.7);ctx.quadraticCurveTo(x+w*.4,y+h*.35,x+w*.55,y+h*.55);ctx.stroke();ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.arc(x+w*.55,y+h*.55,h*.04,0,7);ctx.fill();
    ctx.fillStyle='#ff7a3d';ctx.beginPath();ctx.ellipse(x+w*.7,y+h*.62,h*.14,h*.07,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(x+w*.7-h*.12,y+h*.62);ctx.lineTo(x+w*.7-h*.22,y+h*.54);ctx.lineTo(x+w*.7-h*.22,y+h*.7);ctx.fill();ctx.restore();}
};
function popTxt(s,x,y){txt(s,x,y,16,'#fff','center');}
