/* ===== GAME 13: STAR SHIP CREW =====  (own idea, inspired by crews flying a ship together) A little spaceship flies a whole level, shown as a progress bar with the ship moving along it.
   PROGRESS needs BOTH the ENGINE and the PILOT, both working and both staffed. At the glowing observation points the ship stops until the SCIENCE station has finished its scan.
   Two different kinds of danger: space BUGS (CANNONS shoot them; any bug that reaches the ship LATCHES ON and keeps breaking stations until it is shot) and PLASMA BOLTS (nobody can shoot those: raise the matching SHIELD in time).
   A hit breaks a station (it smokes and stops working): a broken engine or pilot stops the ship until somebody fixes it, by holding the button next to it. There are 9 stations and fewer crew, nobody has a fixed job. Nobody is ever lost. */
const CRW_ST=[
 {id:'engine',name:'ENGINE',kind:'engine',x:390,y:380,col:'#ffb703'},
 {id:'pilot',name:'PILOT',kind:'pilot',x:990,y:380,col:'#7ee081'},
 {id:'science',name:'SCIENCE',kind:'science',x:630,y:380,col:'#c3a6ff'},
 {id:'gunT',name:'TOP CANNON',kind:'gun',lane:'T',x:535,y:300,col:'#ff8fab'},
 {id:'gunB',name:'LOW CANNON',kind:'gun',lane:'B',x:535,y:460,col:'#ff8fab'},
 {id:'gunF',name:'FRONT CANNON',kind:'gun',lane:'F',x:850,y:320,col:'#ff8fab'},
 {id:'shT',name:'TOP SHIELD',kind:'sh',lane:'T',x:735,y:300,col:'#4cc9f0'},
 {id:'shB',name:'LOW SHIELD',kind:'sh',lane:'B',x:735,y:460,col:'#4cc9f0'},
 {id:'shF',name:'FRONT SHIELD',kind:'sh',lane:'F',x:850,y:440,col:'#4cc9f0'}],
 CRW_AREA=[322,268,1060,492],CRW_K=.6,CRW_CX=700,CRW_CY=380,CRW_TIME=55,CRW_SCAN=5.5,CRW_OBS=[.27,.57,.84],
 CRW_END={T:[650,214],B:[650,546],F:[1180,380]},CRW_BASE={T:[655,121],B:[655,639],F:[1198,380]},CRW_GUN={T:'gunT',B:'gunB',F:'gunF'},CRW_SH={T:'shT',B:'shB',F:'shF'};
const CrewGame={
  id:'crew',name:'Star Ship Crew',blurb:'Fly the ship along the whole level! Progress needs the ENGINE and the PILOT. Stop for science at the glowing points, shoot bugs with the cannons, block plasma bolts with the shields and fix whatever breaks.',color:'#4cc9f0',
  init(){
    this.t=0;this.won=false;this.winT=0;this.prog=0;this.scan=0;this.spd=0;this.shake=0;this.moving=false;this.layer=this.makeLayer();this.shipLayer=this.makeShip();
    this.st=CRW_ST.map(s=>Object.assign({broken:0,fix:0,fixing:0,cool:0,sh:0,ang:s.lane==='B'?1.2:(s.lane==='T'?-1.2:0)},s));
    this.obs=CRW_OBS.map(a=>({at:a,done:false}));this.obsAct=null;this.bugs=[];this.bolts=[];this.zaps=[];this.bt=6;this.pt=8;this.asg=new Map();this._pt=-9;
    const rng=mulberry(77);this.stars=Array.from({length:130},()=>({x:rng()*W,y:rng()*H,v:20+rng()*140,s:.5+rng()*1.6}));
    players.forEach((p,k)=>{p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.job=null;p.x=600+k*60;p.y=380+(k%2?34:-34);});
  },
  progress(){return Math.round(this.prog*100)+'% of the way'+(this.won?' WON':'');},
  stn(id){return this.st.find(s=>s.id===id);},
  makeLayer(){return layerOf((g,rng)=>{
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#070b24');bg.addColorStop(1,'#1a1250');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.fillStyle='rgba(140,90,255,.16)';g.beginPath();g.arc(1120,120,170,0,7);g.fill();g.fillStyle='rgba(60,170,255,.12)';g.beginPath();g.arc(140,640,210,0,7);g.fill();
  });},
  makeShip(){return layerOf((g,rng)=>{g.save();g.translate(CRW_CX,CRW_CY);g.scale(CRW_K,CRW_K);g.translate(-CRW_CX,-CRW_CY);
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
    g.fillStyle='rgba(255,255,255,.35)';g.font='700 13px system-ui,sans-serif';g.textAlign='center';g.fillText('ENGINE ROOM',410,286);g.fillText('GUN AND SHIELD DECK',700,286);g.fillText('COCKPIT',1000,286);
    for(const s of CRW_ST){g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(s.x,s.y,42,0,7);g.fill();g.strokeStyle=s.col;g.lineWidth=5;g.beginPath();g.arc(s.x,s.y,42,0,7);g.stroke();}
    g.restore();
  });},
  hit(n){let k=n||1;for(;k>0;k--){const ok=this.st.filter(s=>!s.broken);if(!ok.length)break;const s=ok[Math.floor(Math.random()*ok.length)];s.broken=1;s.fix=0;s.sh=0;burst(s.x,s.y,16,{col:'#ffb347',speed:150});popText('broken!',s.x,s.y-90,'#ff9ea8',24);}sfx('oops');this.shake=.35;},
  update(dt){
    this.t+=dt;this.shake=Math.max(0,this.shake-dt);
    for(const p of players){movePlayer(p,dt,290,null,CRW_AREA);if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}}
    const at={};for(const s of this.st){at[s.id]=0;s.fixing=0;}
    for(const p of players){p.job=null;let best=null,bd=84;for(const s of this.st){const d=dist(p.x,p.y,s.x,s.y);if(d<bd){bd=d;best=s;}}
      if(best&&p.in.act&&!this.won){p.job=best.id;if(best.broken)best.fixing+=dt/1.3;else at[best.id]++;}}
    for(const s of this.st){if(!s.broken)continue;if(s.fixing>0)s.fix+=s.fixing;else s.fix=Math.max(0,s.fix-dt*.3);if(s.fix>=1){s.broken=0;s.fix=0;sfx('good');burst(s.x,s.y,14,{col:'#7ee081',speed:150,add:true});popText('fixed!',s.x,s.y-90,'#fff',24);}}
    const E=this.stn('engine'),P=this.stn('pilot'),SC=this.stn('science');
    this.engOk=!E.broken&&at.engine>0;this.pilOk=!P.broken&&at.pilot>0;
    // an observation point: the ship waits here until the SCIENCE station has finished its scan
    const nxt=this.obs.find(o=>!o.done);if(nxt&&this.prog>nxt.at)this.prog=nxt.at;this.obsAct=nxt&&this.prog>=nxt.at-1e-6?nxt:null;
    if(this.obsAct){if(!SC.broken&&at.science>0){this.scan+=dt*at.science/CRW_SCAN;if(this.scan>=1){this.obsAct.done=true;this.obsAct=null;this.scan=0;sfx('good');popText('Discovery!',1400,300,'#c3a6ff',40);burst(1400,380,'#c3a6ff',24,260);}}else this.scan=Math.max(0,this.scan-dt*.12);}
    this.moving=this.engOk&&this.pilOk&&!this.obsAct&&!this.won;
    if(this.moving){this.prog=Math.min(1,this.prog+dt/CRW_TIME);const n2=this.obs.find(o=>!o.done);if(n2&&this.prog>n2.at)this.prog=n2.at;}
    this.spd+=((this.moving?1:0)-this.spd)*Math.min(1,dt*3);
    if(this.prog>=1)winNow(this);
    // shields stay up for a moment after somebody lets go; cannons fire while somebody holds
    for(const s of this.st){if(s.kind==='sh'){if(!s.broken&&at[s.id]>0)s.sh=1.8;else s.sh=Math.max(0,s.sh-dt);}
      if(s.kind==='gun'){s.cool-=dt;const tg=this.bugs.filter(b=>b.lane===s.lane&&!b.dead&&b.u>.1).sort((a,c)=>c.u-a.u)[0],bs=CRW_BASE[s.lane];
        const want=tg?Math.atan2(tg.y-bs[1],tg.x-bs[0]):(s.lane==='B'?1.2:(s.lane==='T'?-1.2:0));s.ang+=(want-s.ang)*Math.min(1,dt*8);
        if(!s.broken&&at[s.id]>0&&s.cool<=0&&tg){s.cool=.7/at[s.id];tg.dead=true;this.zaps.push({id:s.id,x:tg.x,y:tg.y,t:0});sfx('place');burst(tg.x,tg.y,18,{col:'#ffe066',speed:190,add:true});popText('zap!',tg.x,tg.y-30,'#fff',20);}}}
    // enemies: BUGS (shoot them, or they latch on) and PLASMA BOLTS (only a shield stops them)
    if(!this.won&&this.prog<.98){this.bt-=dt;if(this.bt<=0){this.bt=rnd(4.2,6.2)-this.prog*1.5;const lane=['T','B','F'][Math.floor(Math.random()*3)],sx=lane==='F'?2000:650+rnd(-80,80),sy=lane==='T'?-330:(lane==='B'?1130:380+rnd(-40,40));this.bugs.push({lane,sx,sy,u:0,dur:rnd(6,8),ph:rnd(0,6),x:sx,y:sy,latched:false,tt:0});}
      this.pt-=dt;if(this.pt<=0){this.pt=rnd(4.6,7)-this.prog*2;const lane=['T','B','F'][Math.floor(Math.random()*3)],sx=lane==='F'?2000:650+rnd(-80,80),sy=lane==='T'?-330:(lane==='B'?1130:380+rnd(-40,40));this.bolts.push({lane,sx,sy,u:0,dur:2.1,x:sx,y:sy});}}
    for(const b of this.bugs){const e=CRW_END[b.lane];if(!b.latched){b.u=Math.min(1,b.u+dt/b.dur);b.x=lerp(b.sx,e[0],b.u);b.y=lerp(b.sy,e[1],b.u)+Math.sin(this.t*4+b.ph)*6;if(b.u>=1){b.latched=true;b.tt=0;sfx('oops');}}
      else{b.x=e[0]+Math.sin(this.t*9+b.ph)*5;b.y=e[1]+(b.lane==='T'?-12:(b.lane==='B'?12:0));b.tt+=dt;if(b.tt>=5){b.tt=0;this.hit(1);}}}
    for(const b of this.bolts){const e=CRW_END[b.lane];b.u=Math.min(1,b.u+dt/b.dur);b.x=lerp(b.sx,e[0],b.u);b.y=lerp(b.sy,e[1],b.u);
      if(b.u>=1){b.dead=true;const sh=this.stn(CRW_SH[b.lane]);if(sh.sh>0){sfx('place');burst(b.x,b.y,16,{col:'#9be3ff',speed:200,add:true});popText('blocked!',b.x,b.y-40,'#9be3ff',24);}else{burst(b.x,b.y,18,{col:'#ff9a3c',speed:220});this.hit(1);}}}
    this.bugs=this.bugs.filter(b=>!b.dead);this.bolts=this.bolts.filter(b=>!b.dead);for(const z of this.zaps)z.t+=dt;this.zaps=this.zaps.filter(z=>z.t<.16);
    winTick(this,dt);
  },
  plan(){
    if(this.t-this._pt<.3)return;this._pt=this.t;
    const list=[];if(this.obsAct)list.push('science');else list.push('engine','pilot');
    for(const b of this.bolts)if(!b.dead&&b.u>.62&&!list.includes(CRW_SH[b.lane]))list.push(CRW_SH[b.lane]);   // helpers notice a bolt late, like people do
    for(const l of ['T','B','F'])if(this.bugs.some(b=>b.lane===l&&!b.dead&&(b.u>.9||b.latched))&&!list.includes(CRW_GUN[l]))list.push(CRW_GUN[l]);
    for(const s of this.st)if(s.broken&&!list.includes(s.id))list.push(s.id);
    const covered=new Set(players.filter(p=>!p.bot&&p.job).map(p=>p.job)),free=players.filter(p=>p.bot);this.asg=new Map();
    for(const id of list){if(covered.has(id))continue;const s=this.stn(id);let bi=-1,bd=1e9;free.forEach((p,i)=>{const d=dist(p.x,p.y,s.x,s.y);if(d<bd){bd=d;bi=i;}});if(bi<0)break;this.asg.set(free[bi],id);free.splice(bi,1);}
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I;if(this.won)return I;this.plan();const id=this.asg.get(p);
    if(id){const s=this.stn(id);if(K.goto(s.x,s.y+22,12)||dist(p.x,p.y,s.x,s.y)<=66)K.hold();}
    else K.goto(700+(p.i%2?70:-70),380+(p.i<2?-60:60),30);
    return I;
  },
  drawBug(b,t){ctx.save();ctx.translate(b.x,b.y);const w=Math.sin(t*6+b.ph);shadowEll(0,20,14,5,.18);ctx.fillStyle='#ff7ab6';ctx.strokeStyle='#3a1040';ctx.lineWidth=3;for(let i=0;i<8;i++){const a=i/8*6.28+t;ctx.beginPath();ctx.moveTo(Math.cos(a)*14,Math.sin(a)*14);ctx.lineTo(Math.cos(a)*(22+w*3),Math.sin(a)*(22+w*3));ctx.stroke();}
    ctx.beginPath();ctx.arc(0,0,15,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=b.latched?'#ff5c5c':'#fff';for(const x of [-5,5]){ctx.beginPath();ctx.arc(x,-3,4,0,7);ctx.fill();}ctx.fillStyle='#3a1040';for(const x of [-5,5]){ctx.beginPath();ctx.arc(x,-3,1.8,0,7);ctx.fill();}
    if(b.latched){ring(0,-34,12,clamp(b.tt/5,0,1),'#ff5c5c');}ctx.restore();},
  drawBolt(b,t){ctx.save();ctx.translate(b.x,b.y);const dx=CRW_END[b.lane][0]-b.sx,dy=CRW_END[b.lane][1]-b.sy,l=Math.hypot(dx,dy)||1;ctx.strokeStyle='rgba(255,170,60,.55)';ctx.lineWidth=14;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-dx/l*90,-dy/l*90);ctx.lineTo(0,0);ctx.stroke();glow(0,0,36,'#ff9a3c',.5);ctx.fillStyle='#fff3c0';ctx.strokeStyle='#ff7a1a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,12+Math.sin(t*20)*2,0,7);ctx.fill();ctx.stroke();ctx.restore();},
  drawStation(s,t){const on=players.some(p=>p.job===s.id);ctx.save();ctx.translate(s.x,s.y);
    if(on&&!s.broken){ctx.globalAlpha=.35+.15*Math.sin(t*10);ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(0,0,42,0,7);ctx.fill();ctx.globalAlpha=1;}
    ctx.fillStyle=s.broken?'#4a1020':'#1b2447';ctx.strokeStyle=s.col;ctx.lineWidth=4;rr(-28,-80,56,46,10);ctx.fill();ctx.stroke();ctx.fillStyle=s.col;ctx.strokeStyle=s.col;
    if(s.kind==='engine'){glow(0,-57,28,'#ffb703',s.broken?.1:(.3+.25*Math.sin(t*6)*(this.moving?1:.3)));ctx.beginPath();ctx.arc(0,-57,13,0,7);ctx.fill();ctx.fillRect(-21,-62,8,10);ctx.fillRect(13,-62,8,10);}
    else if(s.kind==='pilot'){ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-57,14,0,7);ctx.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2+(on?t*3:0);ctx.beginPath();ctx.moveTo(0,-57);ctx.lineTo(Math.cos(a)*14,-57+Math.sin(a)*14);ctx.stroke();}}
    else if(s.kind==='science'){ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-60,11,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(8,-52);ctx.lineTo(18,-42);ctx.stroke();ctx.fillRect(-14,-48,28,5);if(this.obsAct&&!s.broken){ctx.globalAlpha=.6+.4*Math.sin(t*8);ctx.beginPath();ctx.arc(0,-60,5,0,7);ctx.fill();ctx.globalAlpha=1;}}
    else if(s.kind==='gun'){ctx.fillRect(-4,-72,8,26);ctx.beginPath();ctx.arc(0,-72,8,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-14,-50,28,6);}
    else{ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(0,-48,15,Math.PI,0);ctx.fill();ctx.globalAlpha=1;ctx.fillRect(-18,-48,36,6);if(s.sh>0){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-48,20,Math.PI,0);ctx.stroke();}}
    if(s.broken){if(Math.floor(t*5)%2===0){ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.moveTo(0,-118);ctx.lineTo(12,-96);ctx.lineTo(-12,-96);ctx.fill();}for(let k=0;k<3;k++){ctx.fillStyle='rgba(120,120,135,'+(.6-k*.15)+')';ctx.beginPath();ctx.arc(Math.sin(t*3+k)*8,-92-((t*30+k*14)%40),9+k*2,0,7);ctx.fill();}if(s.fix>.02)ring(0,-130,16,s.fix,'#7ee081');}
    ctx.restore();},
  drawAnomaly(t){if(!this.obsAct)return;const x=1500,y=380,k=1+Math.sin(t*3)*.06;ctx.save();ctx.translate(x,y);ctx.scale(k,k);glow(0,0,150,'#c3a6ff',.5);ctx.fillStyle='#6a4bd0';ctx.strokeStyle='#e6dcff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,60,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(230,220,255,.7)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,100,24,-.4,0,7);ctx.stroke();ctx.fillStyle='#e6dcff';for(const [a,b,r] of [[-20,-18,9],[16,12,13],[-6,26,6]]){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill();}
    ring(0,0,88,clamp(this.scan,0,1),'#7ee081');ctx.restore();},
  draw(){
    const t=animClock,sh=this.shake>0?(Math.random()-.5)*10*this.shake:0,K=CRW_K,CX=CRW_CX,CY=CRW_CY,M=(x,y)=>[CX+(x-CX)*K+sh,CY+(y-CY)*K+sh*.6];
    const sp=.25+this.spd*1.8+(this.won?6:0);ctx.drawImage(this.layer,0,0);
    for(const s of this.stars){const x=((s.x-t*s.v*sp)%W+W)%W;ctx.fillStyle='rgba(255,255,255,'+(.3+s.s/3)+')';ctx.fillRect(x,s.y,s.s*(1+sp*.9),s.s);}   // space only scrolls past while the ship is really moving
    ctx.save();ctx.translate(sh,sh*.6);ctx.drawImage(this.shipLayer,0,0);ctx.translate(CX,CY);ctx.scale(K,K);ctx.translate(-CX,-CY);
    this.drawAnomaly(t);
    const fl=10+this.spd*34+Math.sin(t*30)*4;for(const ey of [320,440]){ctx.fillStyle='rgba(255,170,60,.9)';ctx.beginPath();ctx.moveTo(228,ey-18);ctx.lineTo(228-fl-18,ey);ctx.lineTo(228,ey+18);ctx.fill();ctx.fillStyle='rgba(255,240,170,.95)';ctx.beginPath();ctx.moveTo(228,ey-9);ctx.lineTo(228-fl*.6-8,ey);ctx.lineTo(228,ey+9);ctx.fill();}
    for(const s of this.st){if(s.kind!=='gun')continue;const bs=CRW_BASE[s.lane];ctx.save();ctx.translate(bs[0],bs[1]);ctx.fillStyle=s.broken?'#6a2a3a':'#c9d3de';ctx.strokeStyle='#0f1838';ctx.lineWidth=3;ctx.rotate(s.ang);ctx.fillRect(0,-6,56,12);ctx.strokeRect(0,-6,56,12);ctx.restore();ctx.fillStyle=s.broken?'#6a2a3a':'#9fb0cc';ctx.beginPath();ctx.arc(bs[0],bs[1],16,0,7);ctx.fill();ctx.stroke();}
    for(const s of this.st){if(s.kind!=='sh'||s.sh<=0)continue;const a=clamp(s.sh/.6,0,1);ctx.save();ctx.globalAlpha=a*.8;ctx.strokeStyle='#9be3ff';ctx.lineWidth=16;ctx.lineCap='round';ctx.shadowColor='#4cc9f0';ctx.shadowBlur=22;ctx.beginPath();const [a0,a1]=s.lane==='T'?[-2.45,-.7]:(s.lane==='B'?[.7,2.45]:[-.62,.62]);ctx.ellipse(740,380,580,300,0,a0,a1);ctx.stroke();ctx.restore();}
    for(const z of this.zaps){const st=this.stn(z.id),bs=CRW_BASE[st.lane];ctx.save();ctx.strokeStyle='#ffe066';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bs[0]+Math.cos(st.ang)*56,bs[1]+Math.sin(st.ang)*56);ctx.lineTo(z.x,z.y);ctx.stroke();ctx.restore();}
    for(const b of this.bugs)this.drawBug(b,t);for(const b of this.bolts)this.drawBolt(b,t);
    for(const s of this.st)this.drawStation(s,t);
    fxDraw();ctx.restore();
    for(const s of this.st){const [sx,sy]=M(s.x,s.y);txt(s.name,sx,sy+K*62,12,s.broken?'#ff9ea8':'#fff');}   // labels at a readable size
    for(const p of players.slice().sort((a,b)=>a.y-b.y)){const [sx,sy]=M(p.x,p.y);this.drawPlayer(p,t,sx,sy);}
    players.forEach(p=>{const [sx,sy]=M(p.x,p.y);drawSay(p,sx,sy-88);});
    this.drawWarnings(t);this.drawHud(t);
  },
  drawWarnings(t){if(Math.floor(t*4)%2)return;for(const b of this.bolts){if(b.u<.15)continue;const [x,y,tx]=b.lane==='T'?[W/2,112,'top']:(b.lane==='B'?[W/2,H-96,'low']:[W-40,380,'front']);ctx.save();ctx.fillStyle='#ff9a3c';ctx.beginPath();ctx.arc(x,y,18,0,7);ctx.fill();txt('!',x,y+8,24,'#3a1a00');txt('BOLT '+tx.toUpperCase(),x,y+(b.lane==='B'?-26:34),13,'#ffd9a8');ctx.restore();}},
  drawPlayer(p,t,sx,sy){const h=46,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0),near=this.st.find(s=>s.id===p.job);drawBot(p,sx,sy,h,p.moving?'run':(p.in.act&&p.job?'power':'idle'),p.face,{bob});drawTag(p,sx,sy-h-20,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],near?near.name:'');},
  drawHud(t){
    const x0=300,w=680,y=34;rrect(x0-26,y-22,w+52,56,18,'rgba(14,22,48,.82)','rgba(255,255,255,.28)',2);txt('THE JOURNEY',x0-14,y-6,12,'#bcd4ff','left');
    rrect(x0,y+4,w,14,7,'rgba(255,255,255,.18)');rrect(x0,y+4,Math.max(8,w*this.prog),14,7,this.moving?'#ffd23f':'#d9a93a');
    for(const o of this.obs){const ox=x0+w*o.at,act=this.obsAct===o;ctx.fillStyle=o.done?'#7ee081':(act?(Math.floor(t*4)%2?'#fff':'#c3a6ff'):'#8e7dff');ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(ox,y+11,10,0,7);ctx.fill();ctx.stroke();txt(o.done?'\u2713':'?',ox,y+16,13,'#243050');}
    ctx.fillStyle='#ff9a3c';ctx.beginPath();ctx.arc(x0+w+6,y+11,12,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();   // the goal planet
    const px=x0+w*this.prog;ctx.save();ctx.translate(px,y+11);ctx.fillStyle='#bfd0ee';ctx.strokeStyle='#0f1838';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-16,-8);ctx.lineTo(8,-9);ctx.quadraticCurveTo(20,-6,24,0);ctx.quadraticCurveTo(20,6,8,9);ctx.lineTo(-16,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#4cc9f0';ctx.beginPath();ctx.ellipse(12,0,5,4,0,0,7);ctx.fill();if(this.moving){ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(-16,-4);ctx.lineTo(-26-Math.sin(t*30)*3,0);ctx.lineTo(-16,4);ctx.fill();}ctx.restore();
    const E=this.stn('engine'),P=this.stn('pilot'),chip=(label,st,cx)=>{const c=st.broken?'#ff6b6b':((st===E?this.engOk:this.pilOk)?'#7ee081':'#ffd23f'),m=st.broken?'BROKEN':((st===E?this.engOk:this.pilOk)?'ok':'needs crew');rrect(cx,y+40,150,22,11,'rgba(14,22,48,.82)',c,2);txt(label+': '+m,cx+75,y+56,13,c);};
    chip('ENGINE',E,x0+w/2-160);chip('PILOT',P,x0+w/2+10);
    if(this.obsAct)txt('SCIENCE NEEDED: scan the glowing thing at the SCIENCE station!',W/2,y+90,18,Math.floor(t*3)%2?'#fff':'#c3a6ff');
    tipBar(this,'Progress needs ENGINE + PILOT · Stop for SCIENCE at the ? points · CANNONS shoot bugs (they latch on!) · SHIELDS block plasma bolts · Smoking station? HOLD next to it to fix it',26);
    if(this.won)winOverlay(this,'JOURNEY COMPLETE!','Great crew work, everybody!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#0f1640';ctx.fillRect(x,y,w,h);for(let i=0;i<30;i++){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x+((i*53)%w),y+((i*31)%h),2,2);}
    const cx=x+w*.5,cy=y+h*.55;ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(cx-w*.26,cy-10);ctx.lineTo(cx-w*.36-Math.sin(t*20)*3,cy);ctx.lineTo(cx-w*.26,cy+10);ctx.fill();
    ctx.fillStyle='#8fa1c9';ctx.strokeStyle='#0f1838';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-w*.26,cy-h*.16);ctx.lineTo(cx+w*.1,cy-h*.2);ctx.quadraticCurveTo(cx+w*.3,cy-h*.16,cx+w*.36,cy);ctx.quadraticCurveTo(cx+w*.3,cy+h*.16,cx+w*.1,cy+h*.2);ctx.lineTo(cx-w*.26,cy+h*.16);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#2d3a68';ctx.beginPath();ctx.ellipse(cx,cy,w*.2,h*.11,0,0,7);ctx.fill();ctx.fillStyle='#bfe8ff';ctx.beginPath();ctx.ellipse(cx+w*.29,cy,w*.06,h*.08,0,0,7);ctx.fill();
    rrect(x+w*.12,y+h*.12,w*.76,9,4,'rgba(255,255,255,.25)');rrect(x+w*.12,y+h*.12,w*.4,9,4,'#ffd23f');ctx.fillStyle='#8e7dff';for(const f of [.3,.5,.7]){ctx.beginPath();ctx.arc(x+w*(.12+.76*f),y+h*.12+4.5,5,0,7);ctx.fill();}
    ctx.restore();}
};
