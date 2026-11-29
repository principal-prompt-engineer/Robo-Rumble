/* ===== GAME 1: FIRE BRIGADE =====
   Cooperation: ONLY the firefighter of a fire can pour water on it, and the firefighter can NOT fill buckets. Helpers fill buckets (hydrants, fountains)
   and hand them over, hand to hand. The firefighter role passes to somebody else with every fire. No timer, nothing is lost: the city just waits. */
const distRect=(p,b)=>Math.hypot(Math.max(b.x-p.x,0,p.x-(b.x+b.w)),Math.max(b.y-p.y,0,p.y-(b.y+b.h)));
function movePlayer(p,dt,speed,rects,bounds){
  const k=1-Math.exp(-13*dt),sp=p.item?speed*.9:speed,n=Math.hypot(p.in.mx,p.in.my)||1,tx=p.in.mx/Math.max(1,n)*sp,ty=p.in.my/Math.max(1,n)*sp;
  p.vx=lerp(p.vx||0,tx,k);p.vy=lerp(p.vy||0,ty,k);p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(rects){const R=13;for(const b of rects){const nx=clamp(p.x,b.x,b.x+b.w),ny=clamp(p.y,b.y,b.y+b.h),d=Math.hypot(p.x-nx,p.y-ny);if(d<R){if(d>.01){p.x=nx+(p.x-nx)/d*R;p.y=ny+(p.y-ny)/d*R;}else{p.y=b.y+b.h+R;}}}}
  p.x=clamp(p.x,bounds[0],bounds[2]);p.y=clamp(p.y,bounds[1],bounds[3]);
  p.moving=Math.hypot(p.vx,p.vy)>40;if(Math.abs(p.in.mx)>.2)p.face=p.in.mx>0?1:-1;
}
const FR_N=['PUMPER','CARRIER','FIREFIGHTER'],FR_SPD=[205,285,235];
const FireGame={
  id:'fire',name:'Fire Brigade',blurb:'Pump the water, carry the bucket, pour it on the fire. Three jobs, one team!',color:'#ff8a3d',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.city=genCity(Math.floor(Math.random()*1e9));this.fires=[];this.saved=0;this.goal=8;this.t=0;this.nextFire=2.5;this.banner=null;this.won=false;this.winT=0;this.alarm=0;this.recent=[];
    const C=this.city;players.forEach((p,i)=>{p.x=C.colX[2]+(i-1)*52;p.y=C.rowY[1];p.vx=p.vy=0;p.item=null;p.pourT=0;p.face=1;p.path=null;p.say=null;p.pump=0;p.pumpA=0;});
  },
  progress(){return this.saved+'/'+this.goal+' saved, '+this.fires.length+' burning';},
  /* a free, walkable spot close to a burning building (prefers the sides and front, away from the roof) */
  standPoint(b,p){const C=this.city;let best=null,bd=1e9;
    for(const [lo,hi] of [[20,46],[14,58]]){for(let gy=1;gy<GH-1;gy++)for(let gx=1;gx<GW-1;gx++){if(C.blocked[gy*GW+gx])continue;const x=gx*CELL+8,y=gy*CELL+8,d=distRect({x,y},b);if(d<lo||d>hi)continue;const sc=dist(x,y,p.x,p.y)+(y<b.y?70:0);if(sc<bd){bd=sc;best={x,y};}}if(best)break;}
    return best||{x:b.x+b.w/2,y:b.y+b.h+34};},
  spawnFire(){
    const C=this.city,cand=C.buildings.filter(b=>b.kind!=='station'&&b.fire===0&&!this.recent.includes(b.id));if(!cand.length)return;
    const b=cand[Math.floor(Math.random()*cand.length)];this.recent.push(b.id);if(this.recent.length>6)this.recent.shift();
    const level=this.saved===0?1:(this.saved<3?2:(Math.random()<.5?2:3));b.fire=level;this.fires.push({b,level,age:0});this.alarm=5;
    this.banner={t:4.5,text:'Fire at building '+b.id+'!',sub:'pump  ›  carry  ›  pour',col:'#ffb347'};sfx('siren');burst(b.x+b.w/2,b.y-b.ht+b.h/2,16,{col:'#ffb347',speed:170,add:true});
  },
  hit(f,p){
    f.level--;f.b.fire=f.level;const b=f.b,cx=b.x+b.w/2,cy=b.y-b.ht+b.h/2;
    burst(cx,cy,18,{col:'#9be3ff',speed:190});for(let i=0;i<5;i++)fx({k:'smoke',x:cx+rnd(-20,20),y:cy,vy:rnd(-60,-30),life:1.4,size:rnd(14,24),col:'rgba(235,240,250,.7)',grow:14});popText('-1',cx,cy-20,'#9be3ff');
    if(f.level<=0){this.fires.splice(this.fires.indexOf(f),1);this.saved++;b.cheer=1;this.alarm=0;sfx('good');confetti(cx,cy,26);popText('Saved!',cx,cy-40,'#fff',34);
      this.banner={t:2.4,text:this.saved>=this.goal?'The city is safe!':'Hooray! Fire out!',sub:this.saved+' of '+this.goal,col:'#7ee081'};this.nextFire=rnd(4,6.5);if(this.saved>=this.goal)winNow(this);}
  },
  /* the three jobs. PUMPER: press the button again and again at a hydrant or fountain until the bucket is full. CARRIER: takes the bucket and runs.
     FIREFIGHTER: the only one who can pour. Buckets only travel pumper > carrier > firefighter, and the hand-over works whoever presses. */
  onAct(p){
    const r=this.role(p),chain=(a,b)=>this.role(b)===this.role(a)+1;
    if(handOver(p,chain,92,'drop'))return;
    if(r===0){
      if(p.item){say(p,'arrow');sfx('oops');return;}
      const s=this.city.sources.find(s=>dist(p.x,p.y,s.x,s.y)<=s.r+52);
      if(s){p.pump+=.26;p.pumpA=.25;sfx('rain');burst(p.x,p.y-24,3,{col:'#9be3ff',speed:80});if(p.pump>=.99){p.pump=0;p.item={full:true};sfx('pick');burst(p.x,p.y-30,12,{col:'#9be3ff',speed:110});say(p,'drop',1.3);}return;}
      say(p,'drop',1);return;
    }
    if(r===2&&p.item){const f=this.fires.filter(f=>distRect(p,f.b)<=64).sort((a,b)=>distRect(p,a.b)-distRect(p,b.b))[0];if(f&&p.pourT<=0){p.pourT=.7;p.pourDone=false;p.pourFire=f;sfx('splash');return;}}
    say(p,r===2?'flame':'hand');sfx('oops');
  },
  update(dt){
    const C=this.city;this.t+=dt;
    C.cars.forEach(c=>{c.pos+=c.dir*c.sp*dt;const m=c.horiz?W:H;if(c.pos>m+30)c.pos=-30;if(c.pos<-30)c.pos=m+30;});
    C.buildings.forEach(b=>{b.cheer=Math.max(0,b.cheer-dt*1.2);if(b.fire>0)b.damage=Math.min(1,b.damage+dt*.012*b.fire);else b.damage=Math.max(0,b.damage-dt*.04);});
    if(this.banner){this.banner.t-=dt;if(this.banner.t<=0)this.banner=null;}
    if(!this.won){
      this.alarm=Math.max(0,this.alarm-dt*.2);const maxF=Math.min(this.saved<3?1:2,this.goal-this.saved);/* last star: only ONE building can burn; never more fires than are still needed */
      if(this.fires.length<maxF&&this.saved+this.fires.length<this.goal){this.nextFire-=dt;if(this.nextFire<=0){this.spawnFire();this.nextFire=rnd(5,8);}}
      for(const f of this.fires){f.age+=dt;if(f.age>40&&f.level<3){f.age=0;f.level++;f.b.fire=f.level;}
        const b=f.b,cx=b.x+b.w/2,cy=b.y-b.ht+b.h/2;if(Math.random()<dt*f.level*5)fx({k:'smoke',x:cx+rnd(-b.w*.3,b.w*.3),y:cy+rnd(-6,6),vx:rnd(-8,14),vy:rnd(-46,-26),life:rnd(1.6,2.4),size:rnd(10,16)+f.level*3,col:'rgba(90,90,104,.6)',grow:12});
        if(Math.random()<dt*f.level*7)fx({x:cx+rnd(-b.w*.3,b.w*.3),y:cy,vx:rnd(-30,30),vy:rnd(-110,-60),g:-20,life:rnd(.6,1.1),size:rnd(1.5,3),col:'#ffd27a',add:true});}
    }else winTick(this,dt);
    for(const p of players){
      movePlayer(p,dt,FR_SPD[this.role(p)],C.buildings,[22,44,W-22,H-18]);
      C.sources.filter(s=>s.type==='fountain').forEach(s=>{const d=dist(p.x,p.y,s.x,s.y),m=s.r+12;if(d<m){p.x=s.x+(p.x-s.x)/d*m;p.y=s.y+(p.y-s.y)/d*m;}});
      if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
      p.pumpA=Math.max(0,p.pumpA-dt);if(p.pump>0&&!p.item)p.pump=Math.max(0,p.pump-dt*.05);
      if(p.in.pressed&&!this.won)this.onAct(p);
      if(p.pourT>0){p.pourT-=dt;const f=p.pourFire;if(f){const b=f.b,tx=b.x+b.w/2,ty=b.y-b.ht+b.h/2;for(let i=0;i<3;i++)fx({x:p.x+p.face*10,y:p.y-60,vx:(tx-p.x)*1.2+rnd(-30,30),vy:(ty-p.y+60)*.5-rnd(130,200),g:420,life:.55,size:rnd(2.5,4.5),col:'#7fd4ff'});
        if(!p.pourDone&&p.pourT<.3){p.pourDone=true;if(this.fires.includes(f))this.hit(f,p);}}
        if(p.pourT<=0){p.item=null;p.pourFire=null;}}
    }
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,C=this.city,r=this.role(p),fire=this.fires.length?this.fires[rankOf(this,p)%this.fires.length]:null;
    const go=(x,y,stop)=>{const d=dist(p.x,p.y,x,y);if(d<(stop||14))return true;p.pathT=(p.pathT||0)-dt;
      if(!p.path||p.pathT<=0||dist(p.pathX||0,p.pathY||0,x,y)>40){p.path=navPath(C,p.x,p.y,x,y);p.pathT=.7;p.pathX=x;p.pathY=y;}
      while(p.path.length>1&&dist(p.x,p.y,p.path[0].x,p.path[0].y)<12)p.path.shift();
      const tg=p.path[0]||{x,y},dd=dist(p.x,p.y,tg.x,tg.y)||1;I.mx=(tg.x-p.x)/dd;I.my=(tg.y-p.y)/dd;return false;};
    const pumper=nearestRole(this,p,0),carrier=nearestRole(this,p,1),ff=nearestRole(this,p,2);
    if(r===2){if(!fire){go(C.colX[2]+(p.i-1)*60,C.rowY[1],30);return I;}const b=fire.b;if(p.standFor!==fire){p.standFor=fire;p.stand=this.standPoint(b,p);}
      if(p.item){if(distRect(p,b)>56)go(p.stand.x,p.stand.y,8);else K.press();}else go(p.stand.x,p.stand.y,8);}
    else if(r===1){if(!p.item){if(go(pumper.x+20,pumper.y+36,40)&&pumper.item)K.press(.4);}else{if(dist(p.x,p.y,ff.x,ff.y)>60||ff.item)go(ff.x,ff.y,52);else K.press(.4);}}
    else{if(p.item){if(dist(p.x,p.y,carrier.x,carrier.y)<=80&&!carrier.item)K.press(.4);return I;}
      const ref=fire?fire.b:{x:W/2,y:H/2,w:0,h:0},s=C.sources.slice().sort((a,b)=>(dist(a.x,a.y,ref.x,ref.y)+dist(a.x,a.y,p.x,p.y)*.5)-(dist(b.x,b.y,ref.x,ref.y)+dist(b.x,b.y,p.x,p.y)*.5))[0];
      if(!fire&&p.pump<.01){go(C.colX[2]+(p.i-1)*60,C.rowY[1],30);return I;}
      if(dist(p.x,p.y,s.x,s.y)>s.r+44)go(s.x,s.y+(s.type==='fountain'?s.r+22:22),10);else K.press(.32);}
    return I;
  },
  draw(){
    const C=this.city,t=animClock;ctx.drawImage(C.layer,0,0);C.cars.forEach(c=>drawCar(c,t));
    const dr=[];
    C.buildings.forEach(b=>dr.push({y:b.y+b.h,f:()=>drawBuilding(b,t)}));C.trees.forEach(tr=>dr.push({y:tr.y+8,f:()=>drawTree(tr,t)}));
    C.sources.forEach(s=>dr.push({y:s.y+(s.type==='fountain'?20:6),f:()=>{drawSource(s,t,players.some(p=>this.role(p)===0&&!p.item&&dist(p.x,p.y,s.x,s.y)<s.r+56));const pp=players.find(p=>this.role(p)===0&&p.pumpA>0&&dist(p.x,p.y,s.x,s.y)<s.r+60);if(pp){ctx.save();ctx.translate(s.x+(s.type==='fountain'?-30:14),s.y-6);ctx.rotate(-.5+pp.pumpA*3);ctx.fillStyle='#7d8aa5';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.fillRect(0,-3,34,6);ctx.strokeRect(0,-3,34,6);ctx.restore();}}}));
    if(C.truck)dr.push({y:C.truck.y+14,f:()=>drawTruck(C.truck,t,this.fires.length>0)});
    players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    for(const f of this.fires)this.drawFire(f,t);
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-122));this.drawHud(t);
  },
  drawPlayer(p,t){
    const r=this.role(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);
    drawBot(p,p.x,p.y,h,p.pourT>0?'power':(p.pumpA>0?'power':(p.item?'catch':(p.moving?'run':'idle'))),p.face,{hat:r===2?'helmet':(r===0?'hardhat':null),bob});
    if(p.item)drawBucket(p.x+p.face*2,p.y-h-12+Math.sin(t*6+p.i)*2,1.15,true,t);
    if(r===0&&p.pump>0&&!p.item)ring(p.x,p.y-h-26,16,p.pump,'#38b6ff');
    drawTag(p,p.x,p.y-h-(p.item?44:(p.pump>0?44:24)),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],FR_N[r]);
  },
  drawFire(f,t){
    const b=f.b,cx=b.x+b.w/2,cy=b.y-b.ht+b.h*.55,L=f.level,pulse=.5+.5*Math.sin(t*5);
    glow(cx,cy,Math.max(b.w,b.h)*(.8+L*.18),'#ff7a1a',.45+.15*pulse);
    const n=2+L*2,span=b.w*.62;
    for(let i=0;i<n;i++){const u=n===1?0:i/(n-1)-.5,x=cx+u*span,ph=t*7+i*1.9+b.seed,hh=(12+L*11)*(1-Math.abs(u)*.7)*(1+.2*Math.sin(ph)),ww=(7+L*3.2),sw=Math.sin(ph*.8)*3.5;
      for(const [col,k] of [['#ff6a1a',1],['#ffb02e',.72],['#fff0a0',.4]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-ww*k,cy);ctx.bezierCurveTo(x-ww*k*1.1+sw*.3,cy-hh*k*.45,x-ww*k*.3+sw,cy-hh*k*.7,x+sw,cy-hh*k);ctx.bezierCurveTo(x+ww*k*.3+sw,cy-hh*k*.7,x+ww*k*1.1+sw*.3,cy-hh*k*.45,x+ww*k,cy);ctx.closePath();ctx.fill();}}
    ctx.save();ctx.strokeStyle='#ffb347';ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.lineDashOffset=-t*30;rr(b.x-10,b.y-b.ht-10,b.w+20,b.h+b.ht+20,14);ctx.stroke();ctx.restore();
    const ty=b.y-b.ht-34;for(let i=0;i<L;i++)Icons.drop(cx+(i-(L-1)/2)*24,ty+Math.sin(t*4+i)*2.5,10);
  },
  drawHud(t){
    rrect(14,10,330,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('FIRES PUT OUT',24,30,13,'#bcd4ff','left');
    for(let i=0;i<this.goal;i++){const x=34+i*38,on=i<this.saved;star(x,50,14,Math.sin(t*2+i)*.08,on?'#ffd23f':'rgba(255,255,255,.18)',on?'#a46a00':'rgba(255,255,255,.3)');}
    if(this.banner){const b=this.banner,k=Math.min(1,b.t*3,(4.5-Math.min(4.5,b.t))*5+.3);ctx.save();ctx.globalAlpha=clamp(k,0,1);rrect(W/2-250,16,500,66,22,'rgba(14,22,48,.86)',b.col,4);txt(b.text,W/2,48,28,'#fff');txt(b.sub,W/2,72,17,b.col);ctx.restore();}
    tipBar(this,'Pumper: press the button again and again at a hydrant or fountain · Carrier: take the bucket to the firefighter · Firefighter: pour!',20);
    if(this.won)winOverlay(this,'CITY SAVED!','You did it together!',H/2-40);
  },
  thumb(x,y,w,h,t){cardArt('fire',x,y,w,h,t);}
};
