/* ===== GAME 12: SHEEP ROUND-UP =====  Eight woolly sheep roam the meadow and run away from robots. Get them all into the pen. FOUR jobs, one each with four players:
   RUNNER (fast, scares sheep from far away) · BARKER (press: a big BARK pushes every sheep nearby away) · WHISTLER (HOLD: sheep come towards you) · GATE KEEPER (HOLD on the switch: the pen gate is open).
   Nothing is lost, the sheep just wander again. Roles are random each game (doubled up with more than four players). */
const SHP_N=['RUNNER','BARKER','WHISTLER','GATE KEEPER'],SHP_C=['#ff8fab','#ffb703','#4cc9f0','#8e7dff'],SHP_ROUNDS=[{n:6,obs:[]},{n:8,obs:[{x:520,y:440,r:78,k:'pond'}]},{n:10,obs:[{x:500,y:450,r:74,k:'pond'},{x:330,y:270,r:42,k:'rock'},{x:760,y:580,r:42,k:'rock'}]}],SHP_PEN={x:1040,y:210,w:210,h:300},SHP_GATE=[330,390],SHP_SW={x:985,y:565},SHP_SPD=[275,215,215,215],SHP_SCARE=[150,105,105,105];
const SheepGame={
  id:'sheep',name:'Sheep Round-up',blurb:'Four robots, four jobs: run, bark, whistle and open the gate. Sheep follow each other like a real flock! Herd every sheep into the pen in three fields: a meadow, a pond and then rocks too.',color:'#8e7dff',
  roleCount:4,role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles(players.length,4);if(!this.roles.includes(3))this.roles[this.roles.indexOf(Math.max(...this.roles))]=3;   // there is always a gate keeper
    this.t=0;this.won=false;this.winT=0;this.gate=0;this.bark=[];this.layer=this.makeLayer();this.round=0;this.rt=0;this.startRound(0);
    players.forEach((p,k)=>{p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.x=120+k*44;p.y=640;p.cool=0;});
  },
  /* a new field: more sheep and more things in the way (a pond, rocks) every round; the sheep flock together, so nudging a few moves the whole group */
  startRound(r){const R=SHP_ROUNDS[r];this.goal=R.n;this.obs=R.obs;const rng=mulberry(Math.floor(Math.random()*1e9));this.sheep=[];
    for(let i=0;i<R.n;i++){let x,y,k=0;do{x=140+rng()*640;y=170+rng()*480;k++;}while(k<60&&(this.sheep.some(s=>dist(x,y,s.x,s.y)<60)||R.obs.some(o=>dist(x,y,o.x,o.y)<o.r+50)));this.sheep.push({x,y,vx:0,vy:0,ph:rng()*6,pen:false,face:1,wx:0,wy:0,wt:0});}},
  roundDone(){if(this.rt>0||this.won)return;if(this.round>=SHP_ROUNDS.length-1){winNow(this);return;}this.rt=2.6;sfx('good');confetti(SHP_PEN.x+100,SHP_PEN.y+100,20);},
  penned(){return this.sheep.filter(s=>s.pen).length;},
  progress(){return 'field '+(this.round+1)+'/3: '+this.penned()+'/'+this.goal+' sheep in the pen'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{grassLayer(g,rng,'#8fd86f','#6cc15a');
    for(let i=0;i<50;i++){g.fillStyle=['#fff','#ffe066','#ff9ec4'][i%3];g.beginPath();g.arc(rng()*W,rng()*H,2.4,0,7);g.fill();}
    for(const [x,y,s] of [[60,150,1.2],[220,110,1],[620,90,1],[900,110,1.1],[40,420,1],[1210,640,1.2],[700,690,.9]])treeAt(g,x,y,s);
    g.fillStyle='#e8d6a8';rrg(g,SHP_PEN.x-8,SHP_PEN.y-8,SHP_PEN.w+16,SHP_PEN.h+16,16);g.fill();g.fillStyle='#b7e08a';rrg(g,SHP_PEN.x+8,SHP_PEN.y+8,SHP_PEN.w-16,SHP_PEN.h-16,10);g.fill();
    g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(SHP_SW.x,SHP_SW.y,46,0,7);g.fill();g.strokeStyle=SHP_C[3];g.lineWidth=7;g.stroke();});},
  walls(){const T=12,r=[{x:SHP_PEN.x-T/2,y:SHP_PEN.y-T/2,w:SHP_PEN.w+T,h:T},{x:SHP_PEN.x-T/2,y:SHP_PEN.y+SHP_PEN.h-T/2,w:SHP_PEN.w+T,h:T},{x:SHP_PEN.x+SHP_PEN.w-T/2,y:SHP_PEN.y,w:T,h:SHP_PEN.h},{x:SHP_PEN.x-T/2,y:SHP_PEN.y,w:T,h:SHP_GATE[0]-SHP_PEN.y},{x:SHP_PEN.x-T/2,y:SHP_GATE[1],w:T,h:SHP_PEN.y+SHP_PEN.h-SHP_GATE[1]}];if(this.gate<.8)r.push({x:SHP_PEN.x-T/2,y:SHP_GATE[0],w:T,h:SHP_GATE[1]-SHP_GATE[0]});return r;},
  onAct(p){const r=this.role(p);if(r===1&&p.cool<=0){p.cool=1.1;sfx('oops');this.bark.push({x:p.x,y:p.y,t:0});for(const s of this.sheep){if(s.pen)continue;const d=dist(p.x,p.y,s.x,s.y);if(d<260&&d>1){const k=(1-d/260)*330+60;s.vx+=(s.x-p.x)/d*k;s.vy+=(s.y-p.y)/d*k;}}}},
  update(dt){
    this.t+=dt;const W2=this.walls();if(this.rt>0){this.rt-=dt;if(this.rt<=0){this.round++;this.startRound(this.round);}}
    for(const p of players){const r=this.role(p);p.cool=Math.max(0,p.cool-dt);movePlayer(p,dt,SHP_SPD[r],W2,[24,80,W-24,H-24]);if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);}
    const gk=players.some(p=>this.role(p)===3&&p.in.act&&dist(p.x,p.y,SHP_SW.x,SHP_SW.y)<=70);this.gate=gk?Math.min(1,this.gate+dt*3):Math.max(0,this.gate-dt*1.5);
    const whist=players.filter(p=>this.role(p)===2&&p.in.act);
    for(const b of this.bark)b.t+=dt;this.bark=this.bark.filter(b=>b.t<.5);
    const free=this.sheep.filter(s=>!s.pen);let cx=0,cy=0;for(const s of free){cx+=s.x;cy+=s.y;}if(free.length){cx/=free.length;cy/=free.length;}
    for(const s of this.sheep){
      if(s.pen){s.wt-=dt;if(s.wt<=0){s.wt=rnd(1,2.5);const a=rnd(0,6.28);s.wx=Math.cos(a)*30;s.wy=Math.sin(a)*30;}s.vx=lerp(s.vx,s.wx,.05);s.vy=lerp(s.vy,s.wy,.05);
        s.x=clamp(s.x+s.vx*dt,SHP_PEN.x+24,SHP_PEN.x+SHP_PEN.w-24);s.y=clamp(s.y+s.vy*dt,SHP_PEN.y+24,SHP_PEN.y+SHP_PEN.h-24);continue;}
      let ax=0,ay=0;
      for(const p of players){const R=SHP_SCARE[this.role(p)],d=dist(p.x,p.y,s.x,s.y);if(d<R&&d>1){const k=(1-d/R)*520;ax+=(s.x-p.x)/d*k;ay+=(s.y-p.y)/d*k;}}
      for(const p of whist){const d=dist(p.x,p.y,s.x,s.y);if(d<700&&d>120){ax+=(p.x-s.x)/d*150;ay+=(p.y-s.y)/d*150;}}
      {let nx=0,ny=0,nvx=0,nvy=0,nn=0;for(const q of free){if(q===s)continue;const d=dist(q.x,q.y,s.x,s.y);if(d<34&&d>1){ax+=(s.x-q.x)/d*120;ay+=(s.y-q.y)/d*120;}
        if(d<150){nx+=q.x;ny+=q.y;nvx+=q.vx;nvy+=q.vy;nn++;if(d<95&&Math.hypot(q.vx,q.vy)>120){ax+=q.vx*.35;ay+=q.vy*.35;}}}   // flocking: stay with the neighbours, walk the same way, and when a neighbour bolts the others follow
        if(nn){ax+=(nx/nn-s.x)*.5;ay+=(ny/nn-s.y)*.5;ax+=(nvx/nn-s.vx)*1.0;ay+=(nvy/nn-s.vy)*1.0;}}
      for(const o of this.obs){const d=dist(s.x,s.y,o.x,o.y);if(d<o.r+70&&d>1){const k=(1-(d-o.r)/70)*420;ax+=(s.x-o.x)/d*Math.max(0,k);ay+=(s.y-o.y)/d*Math.max(0,k);}}
      {const m=110,k=420;if(s.x<m)ax+=(1-s.x/m)*k;if(s.x>W-m)ax-=(1-(W-s.x)/m)*k;if(s.y<m+90)ay+=(1-(s.y-0)/(m+90))*k;if(s.y>H-m)ay-=(1-(H-s.y)/m)*k;}   // soft edges: sheep never get pinned in a corner where nobody can get behind them
      if(this.gate>.8){const gm={x:SHP_PEN.x-40,y:(SHP_GATE[0]+SHP_GATE[1])/2},dg=dist(s.x,s.y,gm.x,gm.y);if(dg<280){const tx=s.x<SHP_PEN.x&&Math.abs(s.y-gm.y)>34?gm:{x:SHP_PEN.x+90,y:gm.y},d2=dist(s.x,s.y,tx.x,tx.y)||1;ax+=(tx.x-s.x)/d2*110;ay+=(tx.y-s.y)/d2*110;}}   // with the gate open the pen is a little inviting (a kindness for small players)
      if(s.x>SHP_PEN.x-34&&Math.abs(s.y-(SHP_GATE[0]+SHP_GATE[1])/2)>46)ax-=300;   // a sheep never settles beside or under the pen fence
      const dc=dist(cx,cy,s.x,s.y);if(dc>110){ax+=(cx-s.x)/dc*14;ay+=(cy-s.y)/dc*14;}
      s.wt-=dt;if(s.wt<=0){s.wt=rnd(1.2,3);const a=rnd(0,6.28);s.wx=Math.cos(a)*14;s.wy=Math.sin(a)*14;}ax+=s.wx;ay+=s.wy;
      s.vx+=ax*dt;s.vy+=ay*dt;const sp=Math.hypot(s.vx,s.vy),mx=190;if(sp>mx){s.vx*=mx/sp;s.vy*=mx/sp;}const k=Math.exp(-2.4*dt);s.vx*=k;s.vy*=k;
      s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.abs(s.vx)>8)s.face=s.vx>0?1:-1;
      s.x=clamp(s.x,34,W-34);s.y=clamp(s.y,100,H-34);for(const o of this.obs){const d=dist(s.x,s.y,o.x,o.y),m=o.r+16;if(d<m){const q=d>1?d:1;s.x=o.x+(s.x-o.x)/q*m;s.y=o.y+(s.y-o.y)/q*m;}}
      for(const b of W2){const nx=clamp(s.x,b.x,b.x+b.w),ny=clamp(s.y,b.y,b.y+b.h),d=Math.hypot(s.x-nx,s.y-ny);if(d<17){if(d>.01){s.x=nx+(s.x-nx)/d*17;s.y=ny+(s.y-ny)/d*17;}else s.x=b.x-17;const vn=(s.x-nx)*s.vx+(s.y-ny)*s.vy;if(vn<0){s.vx*=-.3;s.vy*=.5;}}}
      if(s.x>SHP_PEN.x+22&&s.x<SHP_PEN.x+SHP_PEN.w&&s.y>SHP_PEN.y&&s.y<SHP_PEN.y+SHP_PEN.h){s.pen=true;sfx('good');burst(s.x,s.y-10,10,{col:'#fff',speed:110});popText(this.penned()+'/'+this.goal,s.x,s.y-44,'#fff',24);if(this.penned()>=this.goal)this.roundDone();}
    }
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    const free=this.sheep.filter(s=>!s.pen),GX=SHP_PEN.x-10,GY=(SHP_GATE[0]+SHP_GATE[1])/2;
    if(r===3){const need=free.some(s=>dist(s.x,s.y,GX,GY)<420);if(K.goto(SHP_SW.x,SHP_SW.y+16,14)||dist(p.x,p.y,SHP_SW.x,SHP_SW.y)<=60){if(need||free.length&&free.length<this.goal)K.hold();}return I;}
    if(!free.length)return I;
    if(r===2){const sx=GX-170,sy=GY;const far=free.some(s=>dist(s.x,s.y,sx,sy)>200);K.goto(sx,sy,24);if(far)K.hold();return I;}
    // runner and barker: go BEHIND the sheep that is farthest from the gate and push it towards the gate (rank spreads helpers over different sheep)
    const order=free.slice().sort((a,b)=>dist(b.x,b.y,GX,GY)-dist(a.x,a.y,GX,GY)),s=order[(rankOf(this,p)+(r===1?1:0))%order.length]||order[0];
    let ux,uy;if(s.x>SHP_PEN.x-45&&Math.abs(s.y-GY)>40){ux=-1;uy=0;}   // beside or under the pen walls: push it LEFT, away from the fence, first
    else if(s.x>SHP_PEN.x-130&&Math.abs(s.y-GY)>26){ux=0;uy=Math.sign(GY-s.y);}   // pressed against the fence beside the gate: slide it along the fence to the gate first
    else{const tx=SHP_PEN.x+70,l0=Math.hypot(tx-s.x,GY-s.y)||1;ux=(tx-s.x)/l0;uy=(GY-s.y)/l0;}   // then push it through the gate
    const off=r===0?112:80,bx=clamp(s.x-ux*off,40,W-40),by=clamp(s.y-uy*off,110,H-50);
    if(dist(p.x,p.y,s.x,s.y)>(r===0?150:120)||dist(p.x,p.y,bx,by)>34){K.goto(bx,by,12);}else{I.mx=ux;I.my=uy;if(r===1&&dist(p.x,p.y,s.x,s.y)<160)K.press(1.2);}
    return I;
  },
  drawSheep(s,t,hop){ctx.save();ctx.translate(s.x,s.y);const m=Math.hypot(s.vx,s.vy),b=Math.abs(Math.sin(t*9+s.ph))*(m>20?4:0);shadowEll(2,12,17,6,.28);ctx.translate(0,-b);
    ctx.fillStyle='#4a3a3a';for(const x of [-8,8]){ctx.fillRect(x-2,6,4,9);}
    ctx.fillStyle='#fff';ctx.strokeStyle='#8a93a8';ctx.lineWidth=2.5;for(const [dx,dy,r] of [[-9,0,11],[9,0,11],[0,-6,12],[-4,5,10],[6,5,10]]){ctx.beginPath();ctx.arc(dx,dy,r,0,7);ctx.fill();ctx.stroke();}
    ctx.fillStyle='#fff';for(const [dx,dy,r] of [[-9,0,9.5],[9,0,9.5],[0,-6,10.5]]){ctx.beginPath();ctx.arc(dx,dy,r,0,7);ctx.fill();}
    ctx.fillStyle='#3b3340';ctx.beginPath();ctx.ellipse(s.face*14,-2,7,8,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.face*16,-4,1.8,0,7);ctx.fill();ctx.restore();},
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    // fence + gate
    ctx.save();ctx.strokeStyle='#8a5a2b';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(SHP_PEN.x,SHP_GATE[0]);ctx.lineTo(SHP_PEN.x,SHP_PEN.y);ctx.lineTo(SHP_PEN.x+SHP_PEN.w,SHP_PEN.y);ctx.lineTo(SHP_PEN.x+SHP_PEN.w,SHP_PEN.y+SHP_PEN.h);ctx.lineTo(SHP_PEN.x,SHP_PEN.y+SHP_PEN.h);ctx.lineTo(SHP_PEN.x,SHP_GATE[1]);ctx.stroke();
    const ga=this.gate*1.5,GL=SHP_GATE[1]-SHP_GATE[0];ctx.strokeStyle=this.gate>.5?'#7ee081':'#c98550';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(SHP_PEN.x,SHP_GATE[0]);ctx.lineTo(SHP_PEN.x-Math.sin(ga)*GL,SHP_GATE[0]+Math.cos(ga)*GL);ctx.stroke();ctx.restore();
    txt('PEN',SHP_PEN.x+SHP_PEN.w/2,SHP_PEN.y-18,18,'#fff');txt('gate switch: hold',SHP_SW.x,SHP_SW.y+66,15,'#fff');
    for(const b of this.bark){ctx.save();ctx.globalAlpha=1-b.t/.5;ctx.strokeStyle='#ffb703';ctx.lineWidth=6;ctx.beginPath();ctx.arc(b.x,b.y-30,40+b.t/.5*220,0,7);ctx.stroke();ctx.restore();}
    for(const p of players)if(this.role(p)===2&&p.in.act){const k=(t*2)%1;ctx.save();ctx.globalAlpha=1-k;ctx.strokeStyle='#4cc9f0';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y-40,30+k*130,0,7);ctx.stroke();ctx.restore();}
    for(const o of this.obs){ctx.save();if(o.k==='pond'){ctx.fillStyle='#e8d6a8';ctx.beginPath();ctx.ellipse(o.x,o.y,o.r+12,o.r*.8+10,0,0,7);ctx.fill();ctx.fillStyle='#58b8f0';ctx.strokeStyle='#2a8fd6';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,o.r*.78,0,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;for(let i=0;i<3;i++){const k=((t*.5+i/3)%1);ctx.globalAlpha=1-k;ctx.beginPath();ctx.ellipse(o.x,o.y,o.r*.3+k*o.r*.5,o.r*.23+k*o.r*.4,0,0,7);ctx.stroke();}}
      else{shadowEll(o.x+6,o.y+o.r*.7,o.r*1.1,o.r*.35,.3);ctx.fillStyle='#8f949e';ctx.strokeStyle='#2c3347';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(o.x-o.r,o.y+o.r*.5);ctx.quadraticCurveTo(o.x-o.r*1.1,o.y-o.r*.6,o.x-o.r*.3,o.y-o.r*.9);ctx.quadraticCurveTo(o.x+o.r*.8,o.y-o.r*1.1,o.x+o.r,o.y-o.r*.2);ctx.quadraticCurveTo(o.x+o.r*.9,o.y+o.r*.7,o.x-o.r,o.y+o.r*.5);ctx.fill();ctx.stroke();}ctx.restore();}
    const dr=[];this.sheep.forEach(s=>dr.push({y:s.y,f:()=>this.drawSheep(s,t)}));players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-124));this.drawHud(t);
  },
  drawPlayer(p,t){const r=this.role(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);drawBot(p,p.x,p.y,h,p.moving?'run':((r===1&&p.cool>.8)||(r===2&&p.in.act)?'cheer':'idle'),p.face,{bob,hat:r===0?'helmet':(r===3?'hardhat':'sunhat')});
    drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],SHP_N[r]);},
  drawHud(t){if(this.rt>0)txt('FIELD '+(this.round+1)+' DONE! next field...',W/2,300,54,'#fff','center');hudPanel('FIELD '+(this.round+1)+' OF 3: SHEEP IN THE PEN',this.goal,this.penned(),(x,y,i,on)=>{ctx.fillStyle=on?'#fff':'rgba(255,255,255,.15)';ctx.strokeStyle=on?'#8a93a8':'rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.stroke();});
    tipBar(this,'Runner: chase sheep towards the pen · Barker: press to BARK them away · Whistler: HOLD so sheep come to you · Gate keeper: HOLD on the switch to open the gate',22);
    if(this.won)winOverlay(this,'ALL SHEEP SAFE!','What a flock of heroes!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#86d368';ctx.fillRect(x,y,w,h);ctx.fillStyle='#e8d6a8';ctx.fillRect(x+w*.7,y+h*.2,w*.26,h*.6);ctx.fillStyle='#b7e08a';ctx.fillRect(x+w*.72,y+h*.24,w*.22,h*.52);
    for(const [a,b] of [[.2,.35],[.4,.6],[.5,.3],[.3,.7],[.62,.5]]){this.drawSheep({x:x+w*a,y:y+h*b,vx:0,vy:0,ph:a*9,face:1},t);}ctx.restore();}
};
