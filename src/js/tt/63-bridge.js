/* ===== GAME 7: BRIDGE BUILDERS =====  SAWYER fetches a log and saws it into a plank (hold the button), hands it to ENGINEER at the bridge end. A plank only goes down while CRANE holds it steady (CRANE holds the button on the lever)
   AND ENGINEER hammers (holds the button) at the same time. 10 planks cross the river. Roles are random each game. */
const BR_N=['SAWYER','ENGINEER','CRANE'],BR_C=['#ffb703','#2ec4b6','#8e7dff'],RIV={x:300,y:190,w:680,h:380},BY=380,PLANK=68,BR_GOAL=10,LOGS={x:130,y:300},SAW={x:170,y:520},LEVER={x:215,y:400};
const BridgeGame={
  id:'bridge',name:'Bridge Builders',blurb:'Saw planks, hold them steady with the crane, and hammer them down. Cross the river together!',color:'#2ec4b6',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.planks=0;this.nail=0;this.layer=this.makeLayer();this.hold=0;
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.x=[170,240,240][r]+(p.i)*6;p.y=[430,330,480][r];});
  },
  progress(){return this.planks+'/'+BR_GOAL+' planks'+(this.won?' WON':'');},
  end(){return RIV.x+this.planks*PLANK;},
  makeLayer(){return layerOf((g,rng)=>{
    grassLayer(g,rng,'#86d368','#64bb58');
    const wg=g.createLinearGradient(RIV.x,0,RIV.x+RIV.w,0);wg.addColorStop(0,'#3aa7e8');wg.addColorStop(.5,'#58c0f5');wg.addColorStop(1,'#3aa7e8');g.fillStyle='#e0d2a0';g.fillRect(RIV.x-14,0,RIV.w+28,H);g.fillStyle=wg;g.fillRect(RIV.x,0,RIV.w,H);
    for(const [x,y,s] of [[60,150,1.2],[250,120,1],[60,640,1.1],[290,680,.9],[1230,150,1.2],[1200,660,1.1],[1050,110,.9]])treeAt(g,x,y,s);
    // far bank: flag + village
    g.fillStyle='#d6cdb8';rrg(g,1000,300,230,200,18);g.fill();g.fillStyle='#fff';g.fillRect(1100,230,5,80);g.fillStyle='#ff5c8a';g.beginPath();g.moveTo(1105,230);g.lineTo(1150,245);g.lineTo(1105,260);g.fill();
    for(const [x,y,c] of [[1070,540,'#ffd9c2'],[1170,560,'#cfe3f5'],[1130,150,'#d5ecc2']]){g.fillStyle='rgba(10,40,20,.25)';g.fillRect(x-30,y+30,70,10);g.fillStyle=c;g.strokeStyle='#243050';g.lineWidth=3;g.fillRect(x-30,y-10,60,40);g.strokeRect(x-30,y-10,60,40);g.fillStyle='#d9714f';g.beginPath();g.moveTo(x-38,y-8);g.lineTo(x,y-38);g.lineTo(x+38,y-8);g.closePath();g.fill();g.stroke();}
    // sawmill stuff
    g.fillStyle='#d6c9a4';rrg(g,40,250,230,330,22);g.fill();
    for(const [x,y] of [[LOGS.x,LOGS.y]]){g.fillStyle='rgba(10,40,20,.25)';g.beginPath();g.ellipse(x+8,y+40,70,14,0,0,7);g.fill();for(let i=0;i<7;i++){const lx=x-46+(i%4)*30+(i>3?15:0),ly=y+(i>3?-14:8);g.fillStyle='#b98342';g.strokeStyle='#4a3020';g.lineWidth=3;g.beginPath();g.ellipse(lx,ly,26,13,0,0,7);g.fill();g.stroke();g.fillStyle='#e8c88a';g.beginPath();g.ellipse(lx+8,ly,9,11,0,0,7);g.fill();}}
    g.fillStyle='#8a6a42';g.fillRect(SAW.x-60,SAW.y-18,120,38);g.strokeStyle='#4a3020';g.lineWidth=3;g.strokeRect(SAW.x-60,SAW.y-18,120,38);
    g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(LEVER.x,LEVER.y,44,0,7);g.fill();g.strokeStyle=BR_C[2];g.lineWidth=7;g.stroke();
  });},
  blocked(){const e=this.end();const r=[{x:RIV.x,y:RIV.y-300,w:RIV.w,h:300+(BY-34-RIV.y)},{x:RIV.x,y:BY+34,w:RIV.w,h:RIV.y+RIV.h-(BY+34)+300}];if(e<RIV.x+RIV.w)r.push({x:e,y:BY-34,w:RIV.x+RIV.w-e,h:68});return r;},
  onAct(p){
    const r=this.role(p);
    if(handOver(p,(a,b)=>this.role(a)===0&&this.role(b)===1&&a.item&&a.item.plank,96,'block'))return;   // only a finished PLANK changes hands (a log can never end up with the Engineer)
    if(r===0&&!p.item&&dist(p.x,p.y,LOGS.x,LOGS.y)<=104){p.item={log:1};sfx('pick');burst(p.x,p.y-30,10,{col:'#e8c88a',speed:100});return;}
    if(r===0&&p.item&&p.item.log&&dist(p.x,p.y,SAW.x,SAW.y)>104){p.item=null;sfx('pass');say(p,'drop',1);burst(p.x,p.y-30,8,{col:'#e8c88a',speed:80});return;}   // changed your mind? press away from the saw to put the log back
    sfx('oops');say(p,'hand',1);
  },
  update(dt){
    this.t+=dt;const bl=this.blocked();
    for(const p of players){if(this.role(p)!==0&&p.item&&p.item.log)p.item=null;}   // safety net: only the Sawyer ever carries a log
    for(const p of players){movePlayer(p,dt,[215,225,230][this.role(p)],bl,[30,60,W-30,H-20]);if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);}
    for(const sw of players.filter(p=>this.role(p)===0)){
      if(sw.item&&sw.item.log&&sw.in.act&&dist(sw.x,sw.y,SAW.x,SAW.y)<=104){sw.work+=dt/1.3;if(Math.random()<dt*24)fx({x:SAW.x+rnd(-30,30),y:SAW.y-6,vy:rnd(-70,-20),vx:rnd(-30,30),g:200,life:.5,size:2.5,col:'#f0d8a0'});if(sw.work>=1){sw.work=0;sw.item={plank:1};sfx('good');say(sw,'block',1.3);}}else sw.work=Math.max(0,sw.work-dt*.3);}
    const craneOn=players.some(p=>this.role(p)===2&&p.in.act&&dist(p.x,p.y,LEVER.x,LEVER.y)<=70);this.hold=craneOn?Math.min(1,this.hold+dt*2.5):Math.max(0,this.hold-dt*2.5);
    const endx=this.end(),en=players.find(p=>this.role(p)===1&&p.item&&p.item.plank&&p.in.act&&this.hold>.9&&dist(p.x,p.y,endx-10,BY)<=100);
    if(en){this.nail+=dt/1.1;if(Math.random()<dt*14)burst(endx+PLANK/2,BY,2,{col:'#ffe066',speed:100,add:true});if(this.nail>=1){this.nail=0;en.item=null;this.planks++;sfx('place');burst(endx+PLANK/2,BY,18,{col:'#e8c88a',speed:150});popText(this.planks+'/'+BR_GOAL,endx+PLANK/2,BY-50,'#fff',28);if(this.planks>=BR_GOAL)winNow(this);}}else this.nail=Math.max(0,this.nail-dt*.5);
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    const en=nearestRole(this,p,1),sw=nearestRole(this,p,0),endx=this.end();
    if(r===0){if(!p.item){if(K.goto(LOGS.x+50,LOGS.y+60,14)||dist(p.x,p.y,LOGS.x,LOGS.y)<=100)K.press(.5);}
      else if(p.item.log){if(K.goto(SAW.x+20,SAW.y+54,12)||dist(p.x,p.y,SAW.x,SAW.y)<=100)K.hold();}
      else{K.goto(Math.max(RIV.x+10,endx-50),BY+8,40);if(dist(p.x,p.y,en.x,en.y)<=88&&!en.item)K.press(.4);}}
    else if(r===1){K.goto(Math.max(RIV.x+16,endx-30),BY,10);if(p.item&&p.item.plank&&this.hold>.9&&dist(p.x,p.y,endx-10,BY)<=92)K.hold();}
    else{const need=players.some(q=>this.role(q)===1&&q.item&&q.item.plank&&dist(q.x,q.y,endx-10,BY)<=120);if(dist(p.x,p.y,LEVER.x,LEVER.y)>26)K.goto(LEVER.x,LEVER.y,14);else if(need)K.hold();}
    return I;
  },
  plank(x,y,w,h){ctx.fillStyle='#c89a5e';ctx.strokeStyle='#4a3020';ctx.lineWidth=2.5;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);ctx.strokeStyle='rgba(90,55,25,.4)';ctx.lineWidth=1.5;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(x+3,y+h*i/4);ctx.lineTo(x+w-3,y+h*i/4);ctx.stroke();}ctx.fillStyle='#6b6b78';for(const [dx,dy] of [[5,5],[w-8,5],[5,h-8],[w-8,h-8]]){ctx.beginPath();ctx.arc(x+dx,y+dy,2,0,7);ctx.fill();}},
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    for(let i=0;i<14;i++){ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=2;const x=RIV.x+30+((i*97)%620),y=((i*151+t*30)%H);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+12,y-4,x+24,y);ctx.stroke();}
    BR_N.forEach((n,i)=>{});
    const e=this.end();for(let i=0;i<this.planks;i++)this.plank(RIV.x+i*PLANK,BY-30,PLANK-2,60);
    ctx.fillStyle='rgba(20,60,90,.25)';ctx.fillRect(RIV.x,BY+30,this.planks*PLANK,10);
    // crane: tower on the bank, jib over the bridge end, hook lowers when the lever is held
    const cx=250,cyT=210;ctx.fillStyle='#8e7dff';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(cx-12,cyT,24,200);ctx.strokeRect(cx-12,cyT,24,200);
    const jl=Math.max(120,e-cx+60);ctx.fillStyle='#b3a6ff';ctx.fillRect(cx-30,cyT-12,jl,16);ctx.strokeRect(cx-30,cyT-12,jl,16);
    const hx=Math.max(cx+60,e+10),hy=lerp(cyT+30,BY-46,this.hold);ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx,cyT+4);ctx.lineTo(hx,hy);ctx.stroke();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(hx,hy+4,8,0,7);ctx.fill();ctx.stroke();
    const en=players.find(p=>this.role(p)===1&&p.item&&p.item.plank);if(en&&this.hold>.5){ctx.save();ctx.globalAlpha=.9;this.plank(hx-PLANK/2+PLANK/2-6,hy+10,PLANK-2,60*.35);ctx.restore();}
    txt('hold',LEVER.x,LEVER.y+62,15,'#fff');txt('log pile',LOGS.x,LOGS.y+72,15,'#fff');txt('saw',SAW.x,SAW.y+64,15,'#fff');
    if(this.planks<BR_GOAL){ctx.save();ctx.globalAlpha=.3+.15*Math.sin(t*4);ctx.setLineDash([8,6]);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(e,BY-30,PLANK-2,60);ctx.restore();}
    const dr=[];players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-124));this.drawHud(t);
  },
  drawPlayer(p,t){const r=this.role(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);drawBot(p,p.x,p.y,h,(p.item&&p.item.plank)?'catch':(p.in.act&&(p.work>0||(r===1&&this.nail>0))?'power':(p.moving?'run':'idle')),p.face,{bob,hat:'hardhat'});
    if(p.item){if(p.item.log){ctx.fillStyle='#b98342';ctx.strokeStyle='#4a3020';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(p.x,p.y-h-14,22,10,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#e8c88a';ctx.beginPath();ctx.ellipse(p.x+10,p.y-h-14,7,9,0,0,7);ctx.fill();}else this.plank(p.x-24,p.y-h-26,48,22);}
    if(p.work>.02)ring(p.x,p.y-h-(p.item?54:30),16,p.work,'#ffb703');if(r===1&&this.nail>.02)ring(p.x,p.y-h-(p.item?54:30),16,this.nail,'#2ec4b6');
    drawTag(p,p.x,p.y-h-(p.item?44:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],BR_N[r]);},
  drawHud(t){hudPanel('BRIDGE PLANKS',BR_GOAL,this.planks,(x,y,i,on)=>{ctx.fillStyle=on?'#c89a5e':'rgba(255,255,255,.15)';ctx.strokeStyle=on?'#4a3020':'rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.fillRect(x-12,y-9,24,18);ctx.strokeRect(x-12,y-9,24,18);});
    tipBar(this,'Sawyer: take a log, hold the button at the saw, give the plank to the Engineer · Crane: hold the lever · Engineer: hammer (hold) at the bridge end',20);
    if(this.won)winOverlay(this,'BRIDGE BUILT!','Everyone can cross now!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#86d368';ctx.fillRect(x,y,w,h);ctx.fillStyle='#4fb3f0';ctx.fillRect(x+w*.28,y,w*.44,h);for(let i=0;i<5;i++){this.plank(x+w*.16+i*w*.14,y+h*.4,w*.13,h*.22);}ctx.fillStyle='#8e7dff';ctx.fillRect(x+w*.12,y+h*.1,10,h*.35);ctx.fillRect(x+w*.12,y+h*.1,w*.4,8);ctx.restore();}
};
