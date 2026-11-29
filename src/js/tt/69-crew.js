/* ===== GAME 13: STAR SHIP CREW =====  (own idea, inspired by crews flying a ship together) A proper little spaceship flies through space and must charge its warp drive while space bugs and a big asteroid come at it.
   There are MORE STATIONS THAN CREW and nobody has a fixed job: stand on a station and HOLD the button to use it, then run to where you are needed next.
   ENGINE (hold: charges the warp drive, the only way to win) · TOP CANNON and LOWER CANNON (hold: zap bugs coming from above / below) · SHIELD (hold: bugs from the front bounce off) · PILOT (hold: dodge the asteroid)
   A bug that gets through breaks a station (it smokes and stops working); anybody can fix it by holding the button next to it. Nobody is ever lost. */
const CRW_ST=[{id:'engine',name:'ENGINE',x:380,y:380,col:'#ffb703'},{id:'gunT',name:'TOP CANNON',x:650,y:300,col:'#ff8fab'},{id:'gunB',name:'LOWER CANNON',x:650,y:460,col:'#ff8fab'},{id:'shield',name:'SHIELD',x:830,y:380,col:'#4cc9f0'},{id:'pilot',name:'PILOT',x:990,y:380,col:'#7ee081'}],
 CRW_WARP=40,CRW_AREA=[322,268,1060,492],CRW_NOSE={x:1180,y:380};
const CrewGame={
  id:'crew',name:'Star Ship Crew',blurb:'Fly the ship to warp speed! There are more stations than crew: run between the engine, cannons, shield and pilot seat, and fix whatever breaks.',color:'#4cc9f0',
  init(){
    this.t=0;this.won=false;this.winT=0;this.warp=0;this.layer=this.makeLayer();this.bugs=[];this.zaps=[];this.spawn=3.5;this.astT=11;this.ast=null;this.shield=0;this.shake=0;this.engOn=0;
    this.st=CRW_ST.map(s=>Object.assign({broken:0,fix:0,fixing:0},s));this.cool={gunT:0,gunB:0};this.ang={gunT:-1.2,gunB:1.2};this.asg=new Map();this._pt=-9;
    const rng=mulberry(77);this.stars=Array.from({length:130},()=>({x:rng()*W,y:rng()*H,v:20+rng()*140,s:.5+rng()*1.6}));
    players.forEach((p,k)=>{p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.job=null;p.x=540+k*70;p.y=380+(k%2?36:-36);});
  },
  progress(){return Math.round(this.warp*100)+'% warp'+(this.won?' WON':'');},
  stn(id){return this.st.find(s=>s.id===id);},
  makeLayer(){return layerOf((g,rng)=>{
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#070b24');bg.addColorStop(1,'#1a1250');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.fillStyle='rgba(140,90,255,.16)';g.beginPath();g.arc(1120,120,170,0,7);g.fill();g.fillStyle='rgba(60,170,255,.12)';g.beginPath();g.arc(140,640,210,0,7);g.fill();
    const hull=(inset)=>{const i=inset||0;g.beginPath();g.moveTo(270+i,235+i);g.lineTo(880,205+i);g.quadraticCurveTo(1110-i,215+i,1190-i*1.5,380);g.quadraticCurveTo(1110-i,545-i,880,555-i);g.lineTo(270+i,525-i);g.quadraticCurveTo(228+i,380,270+i,235+i);g.closePath();};
    // wings with a stripe, engine pods
    for(const s of [-1,1]){const y0=s<0?205:555;g.fillStyle='#4a5a8c';g.strokeStyle='#0f1838';g.lineWidth=5;g.beginPath();g.moveTo(520,y0);g.lineTo(790,y0);g.lineTo(730,y0+s*88);g.lineTo(590,y0+s*88);g.closePath();g.fill();g.stroke();g.fillStyle='#ff8fab';g.beginPath();g.moveTo(560,y0+s*10);g.lineTo(760,y0+s*10);g.lineTo(748,y0+s*26);g.lineTo(572,y0+s*26);g.closePath();g.fill();
      g.fillStyle='#38476f';g.beginPath();g.ellipse(655,y0+s*84,52,16,0,0,7);g.fill();g.stroke();
      g.fillStyle='#5a6a9c';g.strokeStyle='#0f1838';g.beginPath();g.moveTo(250,s<0?300:460);g.lineTo(290,s<0?290:470);g.lineTo(290,s<0?340:420);g.lineTo(250,s<0?340:420);g.closePath();g.fill();g.stroke();
      const ey=s<0?320:440;g.fillStyle='#2b3560';g.beginPath();g.moveTo(268,ey-24);g.lineTo(226,ey-34);g.lineTo(226,ey+34);g.lineTo(268,ey+24);g.closePath();g.fill();g.strokeStyle='#0f1838';g.stroke();g.fillStyle='#ff9a3c';g.fillRect(226,ey-8,8,16);}
    // hull
    const gr=g.createLinearGradient(0,205,0,555);gr.addColorStop(0,'#8fa1c9');gr.addColorStop(.5,'#6a7cab');gr.addColorStop(1,'#4d5d8c');g.fillStyle=gr;g.strokeStyle='#0f1838';g.lineWidth=7;hull(0);g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=3;g.beginPath();g.moveTo(300,250);g.lineTo(880,224);g.stroke();
    // rivets
    g.fillStyle='rgba(15,24,56,.55)';for(let x=310;x<1000;x+=46){g.beginPath();g.arc(x,238-(x-310)*.03,2.4,0,7);g.fill();g.beginPath();g.arc(x,522+(x-310)*.03,2.4,0,7);g.fill();}
    // nose cockpit canopy
    g.fillStyle='#bfe8ff';g.strokeStyle='#0f1838';g.lineWidth=5;g.beginPath();g.ellipse(1118,380,66,52,0,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(1100,358,30,12,-.5,0,7);g.fill();
    // interior deck (cut-away)
    const fl=g.createLinearGradient(0,240,0,520);fl.addColorStop(0,'#2d3a68');fl.addColorStop(1,'#222c54');g.fillStyle=fl;g.strokeStyle='#121a3c';g.lineWidth=4;hull(30);g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=1;for(let x=320;x<1080;x+=44){g.beginPath();g.moveTo(x,262);g.lineTo(x,498);g.stroke();}for(let y=262;y<500;y+=44){g.beginPath();g.moveTo(320,y);g.lineTo(1080,y);g.stroke();}
    // bulkheads with doorways
    g.fillStyle='#121a3c';for(const x of [500,905]){g.fillRect(x-5,262,10,70);g.fillRect(x-5,428,10,70);g.fillStyle='#ffb703';g.fillRect(x-5,332,10,6);g.fillRect(x-5,422,10,6);g.fillStyle='#121a3c';}
    g.fillStyle='rgba(255,255,255,.35)';g.font='700 13px system-ui,sans-serif';g.textAlign='center';g.fillText('ENGINE ROOM',410,286);g.fillText('GUN DECK',700,286);g.fillText('COCKPIT',1000,286);
    for(const s of CRW_ST){g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(s.x,s.y,52,0,7);g.fill();g.strokeStyle=s.col;g.lineWidth=5;g.beginPath();g.arc(s.x,s.y,52,0,7);g.stroke();}
  });},
  hit(n){let k=n||1;for(;k>0;k--){const ok=this.st.filter(s=>!s.broken);if(!ok.length)break;const s=ok[Math.floor(Math.random()*ok.length)];s.broken=1;s.fix=0;burst(s.x,s.y,16,{col:'#ffb347',speed:150});}sfx('oops');this.shake=.35;},
  update(dt){
    this.t+=dt;this.shake=Math.max(0,this.shake-dt);
    for(const p of players){movePlayer(p,dt,240,null,CRW_AREA);if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}}
    const at={engine:0,gunT:0,gunB:0,shield:0,pilot:0};
    for(const s of this.st)s.fixing=0;
    for(const p of players){p.job=null;let best=null,bd=84;for(const s of this.st){const d=dist(p.x,p.y,s.x,s.y);if(d<bd){bd=d;best=s;}}
      if(best&&p.in.act&&!this.won){p.job=best.id;if(best.broken)best.fixing+=dt/1.3;else at[best.id]++;}}
    for(const s of this.st){if(!s.broken)continue;if(s.fixing>0)s.fix+=s.fixing;else s.fix=Math.max(0,s.fix-dt*.3);if(s.fix>=1){s.broken=0;s.fix=0;sfx('good');burst(s.x,s.y,14,{col:'#7ee081',speed:150,add:true});popText('fixed!',s.x,s.y-76,'#fff',24);}}
    this.engOn=at.engine;if(!this.won)this.warp=Math.min(1,this.warp+at.engine*dt/CRW_WARP);if(this.warp>=1)winNow(this);
    this.shield=clamp(this.shield+(at.shield?1:-1)*dt*4,0,1);
    // space bugs come from above (T), below (B) and the front (F)
    if(!this.won){this.spawn-=dt;if(this.spawn<=0){this.spawn=rnd(2.4,3.8)-this.warp*.8;const lane=['T','B','F'][Math.floor(Math.random()*3)],sx=lane==='F'?1380:650+rnd(-70,70),sy=lane==='T'?-40:(lane==='B'?760:380+rnd(-50,50)),ex=lane==='F'?CRW_NOSE.x:650,ey=lane==='T'?212:(lane==='B'?548:380);
        this.bugs.push({lane,sx,sy,ex,ey,u:0,dur:rnd(4.4,5.4)-this.warp,ph:rnd(0,6),x:sx,y:sy});}
      if(!this.ast){this.astT-=dt;if(this.astT<=0&&this.t>8){this.ast={u:0,dur:5,dodge:0,state:'in'};this.astT=rnd(16,22);}}}
    for(const b of this.bugs){b.u+=dt/b.dur*(b.back?-.8:1);b.x=lerp(b.sx,b.ex,clamp(b.u,0,1));b.y=lerp(b.sy,b.ey,clamp(b.u,0,1))+Math.sin(this.t*4+b.ph)*(b.back?0:6);
      if(b.back){if(b.u<=0)b.dead=true;continue;}
      if(b.lane==='F'&&b.u>=.92&&this.shield>.6){b.back=true;sfx('place');burst(b.x,b.y,10,{col:'#9be3ff',speed:140});}
      else if(b.u>=1){b.dead=true;burst(b.x,b.y,16,{col:'#ff9ec4',speed:160});this.hit(1);}}
    for(const k of ['gunT','gunB']){const lane=k==='gunT'?'T':'B',tg=this.bugs.filter(b=>b.lane===lane&&!b.dead&&!b.back).sort((a,c)=>c.u-a.u)[0],gs=this.stn(k);
      const want=tg?Math.atan2(tg.y-(k==='gunT'?205:555),tg.x-650):(k==='gunT'?-1.2:1.2);this.ang[k]+=(want-this.ang[k])*Math.min(1,dt*8);
      this.cool[k]-=dt;if(at[k]&&!gs.broken&&this.cool[k]<=0&&tg&&tg.u>.12){this.cool[k]=.7/at[k];tg.dead=true;this.zaps.push({k,x:tg.x,y:tg.y,t:0});sfx('place');burst(tg.x,tg.y,18,{col:'#ffe066',speed:190,add:true});popText('zap!',tg.x,tg.y-30,'#fff',20);}}
    this.bugs=this.bugs.filter(b=>!b.dead);for(const z of this.zaps)z.t+=dt;this.zaps=this.zaps.filter(z=>z.t<.16);
    if(this.ast){const a=this.ast;if(a.state==='in'){a.u+=dt/a.dur;if(at.pilot&&!this.stn('pilot').broken&&a.u<1)a.dodge+=dt;
        if(a.u>=1){if(a.dodge>=1.1){a.state='past';a.t2=0;popText('dodged!',900,300,'#7ee081',34);sfx('good');}else{a.state='crash';a.t2=0;this.hit(2);popText('CRASH!',900,300,'#ff9ec4',34);}}}
      else{a.t2+=dt;if(a.t2>1.6)this.ast=null;}}
    winTick(this,dt);
  },
  plan(){
    if(this.t-this._pt<.3)return;this._pt=this.t;
    const list=['engine'];const live=this.bugs.filter(b=>!b.dead&&!b.back);
    if(this.ast&&this.ast.state==='in'&&this.ast.u<.98)list.push('pilot');
    if(live.some(b=>b.lane==='F'&&b.u>.4))list.push('shield');
    if(live.some(b=>b.lane==='T'))list.push('gunT');if(live.some(b=>b.lane==='B'))list.push('gunB');
    for(const s of this.st)if(s.broken&&!list.includes(s.id))list.push(s.id);
    const covered=new Set(players.filter(p=>!p.bot&&p.job).map(p=>p.job)),free=players.filter(p=>p.bot);this.asg=new Map();
    for(const id of list){if(covered.has(id))continue;const s=this.stn(id);let bi=-1,bd=1e9;free.forEach((p,i)=>{const d=dist(p.x,p.y,s.x,s.y);if(d<bd){bd=d;bi=i;}});if(bi<0)break;this.asg.set(free[bi],id);free.splice(bi,1);}
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I;if(this.won)return I;this.plan();const id=this.asg.get(p);
    if(id){const s=this.stn(id);if(K.goto(s.x,s.y+22,12)||dist(p.x,p.y,s.x,s.y)<=66)K.hold();}
    else K.goto(760+(p.i%2?60:-60),380+(p.i<2?-50:50),30);
    return I;
  },
  drawBug(b,t){ctx.save();ctx.translate(b.x,b.y);const w=Math.sin(t*6+b.ph);ctx.globalAlpha=b.back?.6:1;shadowEll(0,20,14,5,.18);ctx.fillStyle='#ff7ab6';ctx.strokeStyle='#3a1040';ctx.lineWidth=3;for(let i=0;i<8;i++){const a=i/8*6.28+t;ctx.beginPath();ctx.moveTo(Math.cos(a)*14,Math.sin(a)*14);ctx.lineTo(Math.cos(a)*(22+w*3),Math.sin(a)*(22+w*3));ctx.stroke();}
    ctx.beginPath();ctx.arc(0,0,15,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';for(const x of [-5,5]){ctx.beginPath();ctx.arc(x,-3,4,0,7);ctx.fill();}ctx.fillStyle='#3a1040';for(const x of [-5,5]){ctx.beginPath();ctx.arc(x,-3,1.8,0,7);ctx.fill();}ctx.restore();},
  drawAst(t){const a=this.ast;if(!a)return;let x,y,al=1;if(a.state==='in'){x=lerp(1500,1210,a.u);y=380;}else if(a.state==='past'){x=1210-a.t2*40;y=380-a.t2*260;al=1-a.t2/1.6;}else{x=1200;y=380;al=1-a.t2/1.6;}
    ctx.save();ctx.globalAlpha=Math.max(0,al);ctx.translate(x,y);ctx.rotate(t*.6);ctx.fillStyle='#8a8478';ctx.strokeStyle='#2c2a26';ctx.lineWidth=5;ctx.beginPath();for(let i=0;i<11;i++){const ang=i/11*6.283,r=62+(i%3)*11;ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#6d685d';for(const [cx,cy,r] of [[-18,-12,14],[20,16,11],[10,-26,8]]){ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();}ctx.restore();
    if(a.state==='in'&&Math.floor(t*4)%2===0){ctx.save();ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.moveTo(W-34,380-30);ctx.lineTo(W-6,380+22);ctx.lineTo(W-62,380+22);ctx.fill();txt('!',W-34,380+14,26,'#fff');txt('ROCK!',W-40,380+48,16,'#ff9ea8');ctx.restore();}},
  drawStation(s,t){const on=players.some(p=>p.job===s.id);ctx.save();ctx.translate(s.x,s.y);
    if(on&&!s.broken){ctx.globalAlpha=.35+.15*Math.sin(t*10);ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(0,0,52,0,7);ctx.fill();ctx.globalAlpha=1;}
    ctx.fillStyle=s.broken?'#4a1020':'#1b2447';ctx.strokeStyle=s.col;ctx.lineWidth=4;rr(-30,-84,60,50,10);ctx.fill();ctx.stroke();ctx.fillStyle=s.col;
    if(s.id==='engine'){glow(0,-59,30,'#ffb703',s.broken?.1:(.35+.25*Math.sin(t*6)*(this.engOn?1:.3)));ctx.beginPath();ctx.arc(0,-59,14,0,7);ctx.fill();ctx.fillRect(-22,-64,8,10);ctx.fillRect(14,-64,8,10);}
    else if(s.id==='gunT'||s.id==='gunB'){ctx.fillRect(-4,-76,8,28);ctx.beginPath();ctx.arc(0,-76,8,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-14,-52,28,6);}
    else if(s.id==='shield'){ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(0,-50,16,Math.PI,0);ctx.fill();ctx.globalAlpha=1;ctx.fillRect(-18,-50,36,6);}
    else{ctx.lineWidth=4;ctx.strokeStyle=s.col;ctx.beginPath();ctx.arc(0,-59,15,0,7);ctx.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2+t*(on?3:0);ctx.beginPath();ctx.moveTo(0,-59);ctx.lineTo(Math.cos(a)*15,-59+Math.sin(a)*15);ctx.stroke();}}
    if(s.broken){if(Math.floor(t*5)%2===0){ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.moveTo(0,-122);ctx.lineTo(12,-100);ctx.lineTo(-12,-100);ctx.fill();}for(let k=0;k<3;k++){ctx.fillStyle='rgba(120,120,135,'+(.6-k*.15)+')';ctx.beginPath();ctx.arc(Math.sin(t*3+k)*8,-96-((t*30+k*14)%40),9+k*2,0,7);ctx.fill();}if(s.fix>.02)ring(0,-134,16,s.fix,'#7ee081');}
    txt(s.name,0,70,13,'#fff');ctx.restore();},
  draw(){
    const t=animClock,sh=this.shake>0?(Math.random()-.5)*10*this.shake:0;ctx.save();ctx.translate(sh,sh*.6);
    // space scrolls past: faster while the engine runs
    const sp=1+this.engOn*1.2+(this.won?6:0);ctx.drawImage(this.layer,0,0);
    ctx.save();ctx.globalCompositeOperation='source-over';
    for(const s of this.stars){const x=((s.x-t*s.v*sp)%W+W)%W;ctx.fillStyle='rgba(255,255,255,'+(.3+s.s/3)+')';if(s.y<200||s.y>570||x>1230||x<220)ctx.fillRect(x,s.y,s.s*(1+sp*.9),s.s);}ctx.restore();
    // engine flames
    const fl=14+this.engOn*26+Math.sin(t*30)*4;for(const ey of [320,440]){ctx.fillStyle='rgba(255,170,60,.9)';ctx.beginPath();ctx.moveTo(228,ey-18);ctx.lineTo(228-fl-18,ey);ctx.lineTo(228,ey+18);ctx.fill();ctx.fillStyle='rgba(255,240,170,.95)';ctx.beginPath();ctx.moveTo(228,ey-9);ctx.lineTo(228-fl*.6-8,ey);ctx.lineTo(228,ey+9);ctx.fill();}
    // cannons on the wings
    for(const [k,y0,sg] of [['gunT',205,-1],['gunB',555,1]]){const gs=this.stn(k),a=this.ang[k];ctx.save();ctx.translate(655,y0+sg*84);ctx.fillStyle=gs.broken?'#6a2a3a':'#c9d3de';ctx.strokeStyle='#0f1838';ctx.lineWidth=3;ctx.rotate(a-(sg<0?0:0));ctx.fillRect(0,-6,56,12);ctx.strokeRect(0,-6,56,12);ctx.restore();ctx.fillStyle=gs.broken?'#6a2a3a':'#9fb0cc';ctx.beginPath();ctx.arc(655,y0+sg*84,16,0,7);ctx.fill();ctx.stroke();}
    if(this.shield>.02){ctx.save();ctx.globalAlpha=this.shield*.6;const g=ctx.createRadialGradient(860,380,110,860,380,300);g.addColorStop(0,'rgba(76,201,240,0)');g.addColorStop(.8,'rgba(120,225,255,.35)');g.addColorStop(1,'rgba(160,240,255,.9)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(860,380,350,225,0,0,7);ctx.fill();ctx.restore();}
    for(const z of this.zaps){ctx.save();ctx.strokeStyle='#ffe066';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(655+Math.cos(this.ang[z.k])*56,(z.k==='gunT'?289:639)+Math.sin(this.ang[z.k])*56);ctx.lineTo(z.x,z.y);ctx.stroke();ctx.restore();}
    for(const b of this.bugs)this.drawBug(b,t);this.drawAst(t);
    for(const s of this.st)this.drawStation(s,t);
    const dr=[];players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();ctx.restore();players.forEach(p=>drawSay(p,p.x,p.y-124));this.drawHud(t);
  },
  drawPlayer(p,t){const h=62,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0),near=this.st.find(s=>s.id===p.job);drawBot(p,p.x,p.y,h,p.moving?'run':(p.in.act&&p.job?'power':'idle'),p.face,{bob});drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],near?near.name:'');},
  drawHud(t){rrect(14,10,300,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('WARP DRIVE',24,30,13,'#bcd4ff','left');rrect(24,40,280,16,8,'rgba(255,255,255,.18)');rrect(24,40,Math.max(10,280*this.warp),16,8,this.stn('engine').broken?'#ff8a8a':'#ffd23f');
    tipBar(this,'Stand on a station and HOLD the button · Engine = warp (somebody must always be there!) · Cannons zap bugs above and below · Shield = bugs from the front · Pilot = dodge the rock · Smoking station? HOLD next to it to fix it',26);
    if(this.won)winOverlay(this,'WARP JUMP!','Great crew work, everybody!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#0f1640';ctx.fillRect(x,y,w,h);for(let i=0;i<30;i++){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x+((i*53)%w),y+((i*31)%h),2,2);}
    const cx=x+w*.5,cy=y+h*.5,s=w/520;ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(cx-w*.3,cy-8*s*3);ctx.lineTo(cx-w*.42-Math.sin(t*20)*3,cy);ctx.lineTo(cx-w*.3,cy+8*s*3);ctx.fill();
    ctx.fillStyle='#8fa1c9';ctx.strokeStyle='#0f1838';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-w*.3,cy-h*.2);ctx.lineTo(cx+w*.12,cy-h*.24);ctx.quadraticCurveTo(cx+w*.36,cy-h*.2,cx+w*.42,cy);ctx.quadraticCurveTo(cx+w*.36,cy+h*.2,cx+w*.12,cy+h*.24);ctx.lineTo(cx-w*.3,cy+h*.2);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#2d3a68';ctx.beginPath();ctx.ellipse(cx,cy,w*.24,h*.14,0,0,7);ctx.fill();ctx.fillStyle='#bfe8ff';ctx.beginPath();ctx.ellipse(cx+w*.34,cy,w*.07,h*.1,0,0,7);ctx.fill();
    for(const [a,b,c] of [[-.12,0,'#ffb703'],[.02,-.08,'#ff8fab'],[.02,.08,'#ff8fab'],[.14,0,'#4cc9f0']]){ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx+w*a,cy+h*b,h*.045,0,7);ctx.stroke();}
    this.drawBug({x:x+w*.14,y:y+h*.2,ph:0,back:false},t);this.drawBug({x:x+w*.86,y:y+h*.8,ph:2,back:false},t);ctx.restore();}
};
