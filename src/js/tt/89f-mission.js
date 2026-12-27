/* ===== MOON MISSION =====  A whole space trip in eight steps: launch, fly to the Moon, land the lander, explore and collect moon rocks, blast off and dock, re-entry, parachute, and the rescue boat at the splashdown.
   Every step has ONE robot in charge, and the steps are shared out so that everybody gets the same amount of time in control (the robot with the fewest turns goes next). The others are the crew:
   from time to time a CREW CHECK bounces over a crew robot, who must press the button to say "all OK". A step is finished when its task is done and the crew has answered. Nothing is ever lost: a hard landing just bounces. */
const MM_P=[{id:'launch',t:'LAUNCH!',h:'HOLD the button to fire the engines'},{id:'cruise',t:'FLY TO THE MOON',h:'steer the rocket to stay inside the glowing path'},{id:'land',t:'LAND THE LANDER',h:'stick: steer · HOLD the button: engine · land softly on the pad'},{id:'walk',t:'MOON WALK',h:'HOLD to fly your jetpack. Grab 4 rocks, then land by the flag'},
  {id:'lift',t:'BLAST OFF THE MOON',h:'HOLD the button to rise, steer to line up with the ship, then dock'},{id:'reentry',t:'RE-ENTRY',h:'press when the marker is in the green zone'},{id:'chute',t:'PARACHUTE!',h:'press when the capsule is in the green band'},{id:'boat',t:'RESCUE BOAT',h:'drive the boat to the capsule'}];
const MM_ROCKS=[[420,636],[760,450],[320,450],[900,636]],MM_FLAG={x:1040,y:650},MM_LANDER={x:1185,y:590};
const MissionGame={id:'mission',name:'Moon Mission',color:'#6366f1',
  blurb:'A whole trip to the Moon and back! Launch, fly, land, walk on the Moon, take off again, re-enter, parachute down and drive the rescue boat. The jobs are shared out so everybody gets the same time in charge.',
  init(){this.t=0;this.won=false;this.winT=0;this.stars=Array.from({length:90},()=>({x:rnd(0,W),y:rnd(0,H),s:rnd(.5,2)}));this.turns=players.map(()=>0);this.owners=[];let prev=-1;
    for(let i=0;i<MM_P.length;i++){const ord=players.map((_,k)=>k).sort((a,b)=>this.turns[a]-this.turns[b]||((a-i+players.length)%players.length)-((b-i+players.length)%players.length));let o=ord.find(k=>k!==prev)??ord[0];if(players.length===1)o=0;this.owners.push(o);this.turns[o]++;prev=o;}
    this.i=-1;this.pg={};this.next();},
  progress(){return 'step '+Math.min(8,this.i+1)+'/8 '+(this.i>=0&&this.i<8?MM_P[this.i].t:'')+(this.won?' WON':'');},
  owner(){return players[this.owners[this.i]];},
  next(){this.i++;if(this.i>=MM_P.length){this.won=true;winNow(this);return;}const id=MM_P[this.i].id;this.said=new Set();this.cc=null;this.ccT=1.5;this.goalDone=false;this.fin=0;this.msg='';
    this.pg={launch:{pow:0,lift:0},cruise:{prog:0,x:640,off:0},land:{x:640,y:140,vx:0,vy:0,b:0,ok:false},walk:{got:0,flag:false,rocks:MM_ROCKS.map(()=>true)},lift:{x:640,y:620,vy:0,b:0},reentry:{miss:0},chute:{alt:1,open:false},boat:{}}[id];
    if(id==='boat')this.pg.cap={x:rnd(760,1100),y:rnd(250,520)};
    players.forEach((p,k)=>{p.item=null;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=140+k*90;p.y=650;});
    const o=this.owner();if(id==='walk'){o.x=640;o.y=650;o.vy=0;}if(id==='boat'){o.x=300;o.y=420;}},
  crew(){return players.filter((_,k)=>k!==this.owners[this.i]);},
  update(dt){this.t+=dt;pgTick(dt);for(const s of this.stars){s.y+=dt*s.s*30*(MM_P[clamp(this.i,0,7)].id==='cruise'?6:1);if(s.y>H)s.y=0;}
    if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    const o=this.owner(),id=MM_P[this.i].id,g=this.pg,others=this.crew(),ok=others.length===0||others.every(p=>this.said.has(p.i));
    // crew checks: a bouncing arrow over a crew robot who has not answered yet
    if(others.length){this.ccT-=dt;if(!this.cc&&this.ccT<=0){const left=others.filter(p=>!this.said.has(p.i));if(left.length){this.cc={who:left[Math.floor(Math.random()*left.length)].i,t:0};sfx('pick');}}
      if(this.cc){this.cc.t+=dt;const q=players[this.cc.who];if(q&&q.in.pressed){this.said.add(q.i);this.cc=null;this.ccT=1.2;sfx('good');popText('All OK!',q.x,q.y-100,'#7ee081',22);}}}
    const owned=o.in,act=!!owned.act,pr=!!owned.pressed;
    if(!this.goalDone){
      if(id==='launch'){if(act)g.pow=Math.min(1,g.pow+dt/3);else g.pow=Math.max(0,g.pow-dt*.2);if(g.pow>=1)this.goalDone=true;}
      else if(id==='cruise'){g.x=clamp(g.x+owned.mx*260*dt,300,980);g.off+=dt;const c=640+Math.sin(g.off*.7)*240,inn=Math.abs(g.x-c)<120;g.prog=Math.min(1,g.prog+dt/(inn?8:26));if(g.prog>=1)this.goalDone=true;}
      else if(id==='land'){g.vy+=60*dt;if(act)g.vy-=150*dt;g.vx=lerp(g.vx,owned.mx*120,1-Math.exp(-4*dt));g.x=clamp(g.x+g.vx*dt,120,1160);g.y+=g.vy*dt;if(g.y<80){g.y=80;g.vy=Math.max(0,g.vy);}
        if(g.y>=600){const soft=Math.abs(g.vy)<95+g.b*20,onpad=Math.abs(g.x-640)<(90+g.b*25);if(soft&&onpad){this.goalDone=true;g.y=600;g.vy=0;sfx('good');}else{g.b++;g.y=520;g.vy=-110;sfx('oops');this.msg=onpad?'Bounce! A little slower next time':'Bounce! Aim for the pad';this.mt=1.6;}}}
      else if(id==='walk'){const mx=owned.mx;o.x=clamp(o.x+mx*235*dt,40,1240);o.moving=Math.abs(mx)>.2;if(o.moving)o.face=mx<0?-1:1;
        o.jet=!!owned.act;o.vy=clamp((o.vy||0)+(o.jet?-900:420)*dt,-260,260);o.y+=o.vy*dt;if(o.y>=650){o.y=650;o.vy=0;}if(o.y<300){o.y=300;o.vy=0;}
        g.rocks.forEach((on,r)=>{if(on&&dist(o.x,o.y-30,MM_ROCKS[r][0],MM_ROCKS[r][1])<60){g.rocks[r]=false;g.got++;sfx('pick');burst(MM_ROCKS[r][0],MM_ROCKS[r][1],12,{col:'#cfe0ff',speed:110,add:true});}});
        if(!g.flag&&g.got>=4&&o.y>=650&&Math.abs(o.x-MM_FLAG.x)<70){g.flag=true;this.goalDone=true;sfx('bloom');confetti(MM_FLAG.x,MM_FLAG.y-40,20);}}
      else if(id==='lift'){g.vy=lerp(g.vy,act?-95:45,1-Math.exp(-2.5*dt));g.x=clamp(g.x+owned.mx*190*dt,160,1120);g.y=clamp(g.y+g.vy*dt,150,620);
        if(g.y<=200){if(Math.abs(g.x-640)<55){this.goalDone=true;sfx('good');}else{g.y=330;g.vy=60;g.b++;this.msg='Line up with the ship, then rise';this.mt=1.6;sfx('oops');}}}
      else if(id==='reentry'){const zone=.3+Math.min(.4,g.miss*.08),m=.5+.5*Math.sin(this.t*1.5);if(pr){if(Math.abs(m-.5)<zone/2){this.goalDone=true;sfx('good');}else{g.miss++;sfx('oops');this.msg='So close! The green zone got bigger';this.mt=1.6;}}}
      else if(id==='chute'){g.alt=Math.max(.32,g.alt-dt/9);if(pr){if(g.alt<=.62){g.open=true;this.goalDone=true;sfx('good');}else{this.msg='Wait for the green band!';this.mt=1.4;}}}
      else if(id==='boat'){pgMove(o,dt,225);o.x=clamp(o.x,60,W-60);o.y=clamp(o.y,200,640);if(dist(o.x,o.y,g.cap.x,g.cap.y)<80){this.goalDone=true;sfx('bloom');confetti(g.cap.x,g.cap.y,26);}}
    }
    this.mt=Math.max(0,(this.mt||0)-dt);
    if(this.goalDone&&ok){this.fin+=dt;if(this.fin>1.4)this.next();}
    for(const p of players){if(p!==o||!['walk','boat'].includes(id)){if(p!==o||!['walk','boat'].includes(id)){const k=players.indexOf(p);p.x=140+k*90;p.y=650;p.vx=p.vy=0;}}}
    if(['walk','boat'].includes(id)){}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||this.i<0)return I;const o=this.owner(),id=MM_P[this.i].id,g=this.pg;
    if(p!==o){if(this.cc&&this.cc.who===p.i&&this.cc.t>.6+(p.i%3)*.25)K.press(.3);return I;}
    if(this.goalDone)return I;
    if(id==='launch'){I.act=true;}
    else if(id==='cruise'){const c=640+Math.sin(g.off*.7)*240;I.mx=clamp((c-g.x)/60,-1,1);}
    else if(id==='land'){const tx=640;I.mx=clamp((tx-g.x)/90-g.vx/200,-1,1);I.act=g.vy>(g.y>380?55:90)||g.y>520&&g.vy>35;}
    else if(id==='walk'){const r=g.rocks.findIndex(on=>on),q=r>=0?MM_ROCKS[r]:[MM_FLAG.x,650],dx=q[0]-p.x;K.I.mx=Math.abs(dx)>10?Math.sign(dx):0;K.I.act=q[1]<600&&Math.abs(dx)<140&&p.y-30>q[1];}
    else if(id==='lift'){I.mx=clamp((640-g.x)/50,-1,1);I.act=Math.abs(g.x-640)<45||g.y>560;}
    else if(id==='reentry'){const m=.5+.5*Math.sin(this.t*1.5),zone=.3+Math.min(.4,g.miss*.08);if(Math.abs(m-.5)<zone*.3)K.press(.6);}
    else if(id==='chute'){if(g.alt<=.58)K.press(.6);}
    else if(id==='boat'){K.goto(g.cap.x,g.cap.y,8);}
    return I;},
  bg(id){const g=ctx;if(id==='launch'){kdSky(0,0,W,H,'#6fc3ff','#d9f2ff');g.fillStyle='#7bd36a';g.fillRect(0,600,W,120);g.fillStyle='#8a94a8';g.fillRect(500,590,280,24);}
    else if(id==='reentry'||id==='chute'){kdSky(0,0,W,H,'#2a6fd6','#bfe2ff');}
    else if(id==='boat'){kdSky(0,0,W,300,'#9fd4ff','#d9f2ff');g.fillStyle='#2f8fd6';g.fillRect(0,300,W,H);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=3;for(let x=0;x<W;x+=70)for(let y=330;y<H;y+=80){g.beginPath();g.moveTo(x+(y%160?0:35),y);g.quadraticCurveTo(x+15,y-6,x+30,y);g.stroke();}}
    else{g.fillStyle='#0a1030';g.fillRect(0,0,W,H);for(const s of this.stars){g.fillStyle='rgba(255,255,255,'+(.4+.4*Math.sin(this.t+s.x))+')';g.fillRect(s.x,s.y,s.s,s.s);}
      if(['land','walk','lift'].includes(id)){g.fillStyle='#b8bcc8';g.beginPath();g.moveTo(0,620);g.quadraticCurveTo(300,560,640,615);g.quadraticCurveTo(980,570,W,620);g.lineTo(W,H);g.lineTo(0,H);g.fill();g.fillStyle='rgba(120,125,140,.5)';for(const [x,y,r] of [[160,660,40],[520,680,56],[900,665,44],[1170,690,36]]){g.beginPath();g.ellipse(x,y,r,r*.35,0,0,7);g.fill();}if(!ks('kit_mission',8,1130,120,0,{w:96,mid:true})){g.fillStyle='#5aa8ff';g.beginPath();g.arc(1130,120,46,0,7);g.fill();g.fillStyle='#3f8f5a';g.beginPath();g.arc(1120,110,18,0,7);g.arc(1146,136,12,0,7);g.fill();}}
      if(id==='cruise'){const k=this.pg.prog||0;g.fillStyle='#b8bcc8';g.beginPath();g.arc(640,-60+k*80,60+k*80,0,7);g.fill();}}},
  rocket(x,y,s,fl){if(fl>0)glow(x,y+104*s,60+fl*30*s,'#ffb347',.7);if(ks('kit_mission',0,x,y+70*s,200*s))return;const c=ctx;c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#243050';c.lineWidth=4;if(fl>0){glow(0,100,60+fl*30,'#ffb347',.7);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-20,60);c.lineTo(0,60+60*fl);c.lineTo(20,60);c.fill();}
    c.fillStyle='#f4f7ff';c.beginPath();c.moveTo(0,-90);c.quadraticCurveTo(44,-40,36,60);c.lineTo(-36,60);c.quadraticCurveTo(-44,-40,0,-90);c.fill();c.stroke();c.fillStyle='#ff5c5c';c.beginPath();c.moveTo(0,-90);c.quadraticCurveTo(24,-70,30,-48);c.lineTo(-30,-48);c.quadraticCurveTo(-24,-70,0,-90);c.fill();c.stroke();c.fillStyle='#4dabf7';c.beginPath();c.arc(0,-10,13,0,7);c.fill();c.stroke();c.fillStyle='#ffd23f';for(const d of [-1,1]){c.beginPath();c.moveTo(d*36,20);c.lineTo(d*60,66);c.lineTo(d*36,60);c.closePath();c.fill();c.stroke();}c.restore();},
  draw(){const t=animClock,id=MM_P[Math.min(this.i,7)].id,g=this.pg,o=this.won?players[0]:this.owner();ctx.save();this.bg(id);
    if(id==='launch'){const up=this.goalDone?Math.pow(this.fin,2)*400:0;this.rocket(640+(g.pow>0?Math.sin(t*50)*g.pow*3:0),460-up,1.7,g.pow+(this.goalDone?.5:0));if(this.goalDone&&this.fin>0)txt('LIFT-OFF!',W/2,300,60,'#243050','center');kdBar(W/2-150,150,300,22,g.pow,'#ffb347');}
    else if(id==='cruise'){const c=640+Math.sin(g.off*.7)*240;ctx.fillStyle='rgba(120,255,160,.2)';ctx.fillRect(c-120,100,240,600);ctx.strokeStyle='rgba(120,255,160,.7)';ctx.lineWidth=4;ctx.setLineDash([14,12]);ctx.beginPath();ctx.moveTo(c-120,100);ctx.lineTo(c-120,700);ctx.moveTo(c+120,100);ctx.lineTo(c+120,700);ctx.stroke();ctx.setLineDash([]);this.rocket(g.x,560,1.2,.6);kdBar(W/2-150,150,300,22,g.prog,'#7ee081');}
    else if(id==='land'){ctx.fillStyle='#ffd23f';ctx.fillRect(640-(90+g.b*25),612,(90+g.b*25)*2,8);if(ks('kit_mission',1,g.x,g.y+44,0,{w:96})){if(this.pg.vy<0||o.in.act){ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(g.x-12,g.y+40);ctx.lineTo(g.x,g.y+74+Math.random()*18);ctx.lineTo(g.x+12,g.y+40);ctx.fill();}}else{ctx.save();ctx.translate(g.x,g.y);ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.fillStyle='#e8eef7';ctx.beginPath();ctx.moveTo(-34,-10);ctx.lineTo(34,-10);ctx.lineTo(24,30);ctx.lineTo(-24,30);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ffd23f';ctx.fillRect(-30,-30,60,22);ctx.strokeRect(-30,-30,60,22);ctx.fillStyle='#4dabf7';ctx.beginPath();ctx.arc(0,-19,8,0,7);ctx.fill();ctx.strokeStyle='#243050';for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(d*24,30);ctx.lineTo(d*44,56);ctx.stroke();}if(this.pg.vy<0||o.in.act){ctx.fillStyle='#ffb347';ctx.beginPath();ctx.moveTo(-14,30);ctx.lineTo(0,70+Math.random()*20);ctx.lineTo(14,30);ctx.fill();}ctx.restore();}
      txt('speed '+Math.round(Math.abs(g.vy))+(Math.abs(g.vy)<95+g.b*20?'  OK':'  slow down'),W/2,160,22,Math.abs(g.vy)<95+g.b*20?'#7ee081':'#ffd0a0','center');}
    else if(id==='walk'){if(!ks('kit_mission',1,MM_LANDER.x,MM_LANDER.y+52,0,{w:118}))this.rocket(MM_LANDER.x,MM_LANDER.y+10,.7,0);MM_ROCKS.forEach(([x,y])=>{if(y<600){ctx.fillStyle='#8c92a6';for(let v=y+16;v<650;v+=34){rr(x-26,v,52,36,12);ctx.fill();}}});g.rocks.forEach((on,k)=>{if(on){glow(MM_ROCKS[k][0],MM_ROCKS[k][1],34,'#cfe0ff',.6+.2*Math.sin(t*5+k));if(!ks('kit_mission',2,MM_ROCKS[k][0],MM_ROCKS[k][1],0,{w:46,mid:true})){ctx.fillStyle='#dfe8ff';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(MM_ROCKS[k][0],MM_ROCKS[k][1],18,13,0,0,7);ctx.fill();ctx.stroke();}}});
      ctx.strokeStyle='#e8eef7';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(MM_FLAG.x,MM_FLAG.y+10);ctx.lineTo(MM_FLAG.x,MM_FLAG.y-70);ctx.stroke();if(g.flag&&ks('kit_mission',3,MM_FLAG.x+30,MM_FLAG.y+14,104)){}else if(g.flag){ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(MM_FLAG.x,MM_FLAG.y-70);ctx.lineTo(MM_FLAG.x+54,MM_FLAG.y-54);ctx.lineTo(MM_FLAG.x,MM_FLAG.y-38);ctx.fill();}else if(g.got>=4){glow(MM_FLAG.x,MM_FLAG.y,50,'#ffd23f',.5);txt('plant the flag here!',MM_FLAG.x,MM_FLAG.y+44,16,'#fff');}txt('rocks '+g.got+'/4',W/2,160,24,'#fff','center');}
    else if(id==='lift'){ctx.fillStyle='#e8eef7';ctx.strokeStyle='#243050';ctx.lineWidth=3.5;if(ks('kit_mission',7,640,160,0,{w:200}))txt('SHIP',640,196,18,'#fff','center');else{rrect(560,90,160,60,16,'#e8eef7','#243050',3.5);ctx.fillStyle='#4dabf7';ctx.fillRect(630,150,20,24);txt('SHIP',640,128,20,'#243050','center');}{const burn=o.in.act,alt=620-g.y;
      // Earth in the sky, the descent stage left behind, dust blown off the ground
      ctx.fillStyle='#3b8fe0';ctx.beginPath();ctx.arc(1100,190,52,0,7);ctx.fill();ctx.fillStyle='#5fbf6a';ctx.beginPath();ctx.ellipse(1085,175,22,15,.6,0,7);ctx.ellipse(1122,213,16,10,-.4,0,7);ctx.fill();
      ctx.strokeStyle='#243050';ctx.lineWidth=5;for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(640+d*30,622);ctx.lineTo(640+d*66,658);ctx.lineTo(640+d*84,658);ctx.stroke();}ctx.fillStyle='#d9a93a';ctx.lineWidth=3.5;rr(592,612,96,32,7);ctx.fill();ctx.stroke();
      if(burn&&alt<190){ctx.fillStyle='rgba(220,222,232,'+(.7*(1-alt/190))+')';for(let k=0;k<9;k++){const u=(t*1.6+k/9)%1,d=k%2?1:-1;ctx.beginPath();ctx.arc(640+d*u*190,636-u*26-(k%3)*8,10+u*26,0,7);ctx.fill();}}
      // the ascent ship
      ctx.save();ctx.translate(g.x,g.y);ctx.scale(1.35,1.35);ctx.strokeStyle='#243050';ctx.lineWidth=3;
      if(burn){for(const [c,w,l] of [['#ff7a3d',16,62],['#ffd23f',10,44],['#fff',5,24]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-w,28);ctx.quadraticCurveTo(0,28+l*1.5+Math.sin(t*40)*9,w,28);ctx.fill();}}
      ctx.fillStyle='#8a94a8';ctx.beginPath();ctx.moveTo(-12,20);ctx.lineTo(12,20);ctx.lineTo(18,32);ctx.lineTo(-18,32);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#e8eef7';rr(-32,-22,64,44,16);ctx.fill();ctx.stroke();ctx.fillStyle='#ff5c5c';ctx.fillRect(-30,8,60,7);ctx.fillStyle='#8a94a8';for(const d of [-1,1]){rr(d*38-8,-6,16,18,4);ctx.fill();ctx.stroke();}
      ctx.fillStyle='#7cd0ff';ctx.beginPath();ctx.arc(0,-6,13,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(0,-2,7,0,7);ctx.fill();
      ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(0,-38);ctx.stroke();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(0,-40,4,0,7);ctx.fill();ctx.restore();}ctx.strokeStyle=Math.abs(g.x-640)<55?'rgba(120,255,160,.8)':'rgba(255,255,255,.3)';ctx.lineWidth=4;ctx.setLineDash([10,10]);ctx.beginPath();ctx.moveTo(640,180);ctx.lineTo(640,600);ctx.stroke();ctx.setLineDash([]);}
    else if(id==='reentry'){const zone=.3+Math.min(.4,g.miss*.08),m=.5+.5*Math.sin(this.t*1.5);glow(640,330,180,'#ff7a2f',.65);this.rocket(640,330,1.3,0);rrect(W/2-220,520,440,60,16,'#101830','#fff',3);rrect(W/2-210+420*(.5-zone/2),530,420*zone,40,10,'#40d96b');ctx.fillStyle='#fff';ctx.fillRect(W/2-210+420*m-4,524,8,52);txt('PRESS IN THE GREEN',W/2,610,22,'#fff','center');}
    else if(id==='chute'){const ay=640-g.alt*480,open=g.open||this.goalDone;if(ks('kit_mission',open?5:4,640,ay+(open?64:42),open?210:92)){}else{ctx.save();ctx.translate(640,ay);if(g.open||this.goalDone){ctx.fillStyle='#ff9f43';ctx.strokeStyle='#243050';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-90,90,Math.PI,0);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-90,-90);ctx.lineTo(-16,-10);ctx.moveTo(90,-90);ctx.lineTo(16,-10);ctx.stroke();}ctx.strokeStyle='#243050';ctx.lineWidth=4;ctx.fillStyle='#f4f7ff';ctx.beginPath();ctx.moveTo(-26,40);ctx.lineTo(26,40);ctx.lineTo(18,-10);ctx.lineTo(-18,-10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
      rrect(1060,140,60,500,12,'rgba(14,22,48,.7)','#fff',3);rrect(1062,640-.62*480-0,56,(.62-.3)*480,8,'#40d96b');ctx.fillStyle='#ffd23f';ctx.fillRect(1052,ay-4,76,8);txt('PARACHUTE',1090,126,14,'#fff','center');}
    else if(id==='boat'){const C=g.cap;if(ks('kit_mission',4,C.x,C.y+34+Math.sin(t*2)*4,76)){}else{ctx.save();ctx.translate(C.x,C.y+Math.sin(t*2)*4);ctx.fillStyle='#ff9f43';ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-26,10);ctx.lineTo(26,10);ctx.lineTo(18,-34);ctx.lineTo(-18,-34);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ffd0a0';ctx.beginPath();ctx.arc(0,-46,12,0,7);ctx.fill();ctx.stroke();ctx.restore();}glow(C.x,C.y,60,'#fff',.35+.2*Math.sin(t*5));txt('!',C.x+40,C.y-30,34,'#ff4d4d');
      }
    // the crew sits at the bottom; the robot in charge is shown big, in charge of the controls
    const L=players.map((p,k)=>({p,k}));
    if(!this.won){for(const {p,k} of L){if(k===this.owners[this.i]&&['walk','boat'].includes(id))continue;const own=k===this.owners[this.i];drawBot(p,p.x,p.y,own?74:60,own?'power':'idle',1,{bob:own?Math.sin(t*8)*2:0});drawTag(p,p.x,p.y-(own?96:80),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],own?'IN CHARGE':'CREW');
        if(this.cc&&this.cc.who===p.i){const yy=p.y-126+Math.abs(Math.sin(t*7))*-14;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,yy+18);ctx.lineTo(p.x-15,yy-6);ctx.lineTo(p.x+15,yy-6);ctx.closePath();ctx.fill();ctx.stroke();txt('press!',p.x,yy-14,16,'#fff','center');}
        else if(!own&&this.said.has(p.i))txt('OK',p.x,p.y-112,16,'#7ee081','center');}
      if(['walk','boat'].includes(id)){if(id==='walk'){ctx.fillStyle='#c9d2e3';rr(o.x-o.face*24-9,o.y-52,18,32,7);ctx.fill();if(o.jet)glow(o.x-o.face*24,o.y-10,22+Math.sin(this.t*40)*6,'#ffb347',.9);}drawBot(o,o.x,o.y,70,o.moving?'run':'idle',o.face,{});if(id==='boat'){ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.face<0?-1:1,1);ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-58,-22);ctx.lineTo(72,-22);ctx.lineTo(44,14);ctx.lineTo(-46,14);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#4dabf7';ctx.fillRect(-52,-12,108,9);ctx.restore();}drawTag(o,o.x,o.y-96,CNAMES[o.i],'IN CHARGE');}}
    fxDraw();ctx.restore();
    if(!this.won){const ow=this.owner();kdBanner(MM_P[this.i].t+' - '+CNAMES[ow.i]+' is in charge','#6366f1',720,W/2,84);txt(this.mt>0?this.msg:MM_P[this.i].h,W/2,206,20,this.mt>0?'#ffe9a0':'#fff','center');if(this.goalDone&&this.crew().some(p=>!this.said.has(p.i)))txt('Crew: answer the check!',W/2,236,20,'#ffd23f','center');}
    pgHud('MISSION',8,Math.max(0,this.i),()=>'#6366f1');tipBar(this,'Whoever is in charge uses the controls for their step · crew robots: press when the arrow bounces over you · the steps are shared out evenly',24);
    if(this.won)winOverlay(this,'WELCOME HOME!','The whole crew made it back from the Moon!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#0a1030';ctx.fillRect(x,y,w,h);for(let i=0;i<30;i++){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x+(i*71)%w,y+(i*37)%(h*.7),2,2);}ctx.fillStyle='#b8bcc8';ctx.beginPath();ctx.ellipse(x+w*.6,y+h*1.05,w*.5,h*.3,0,0,7);ctx.fill();ctx.fillStyle='#5aa8ff';ctx.beginPath();ctx.arc(x+w*.85,y+h*.2,h*.12,0,7);ctx.fill();ctx.save();ctx.translate(x+w*.35,y+h*.5);ctx.scale(h/260,h/260);this.rocket(0,0,1,.6);ctx.restore();ctx.restore();}
};
