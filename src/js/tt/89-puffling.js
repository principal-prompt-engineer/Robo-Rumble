/* ===== PUFFLING PATROL =====  (inspired by the real "puffling patrol" in Iceland: in late summer baby puffins get confused by the town lights and land in the streets; the children of the town find them and take them to the sea.)
   Night in the little town. TORCH robots HOLD the button to shine a light and show where the pufflings are, CATCHER robots press next to a lit puffling to pick it up gently, CARRIER robots take it to the cliff and press to toss it into the air:
   it spreads its wings and flies out over the sea. Eight pufflings. Jobs are random. */
const PF_N=['TORCH','CATCHER','CARRIER'],PF_C=['#ffd23f','#4dabf7','#ff8fab'],PF_CLIFF={x:1120,y:380},PF_P1={x:560,y:430},PF_GOAL=8,PF_LAMPS=[[200,230],[470,560],[760,260],[900,600],[330,420]];
const PufflingGame={id:'puffling',name:'Puffling Patrol',color:'#3b82f6',
  blurb:'Help the lost baby puffins! In the dark town, one robot shines the torch, one robot catches the pufflings, and one carries them to the cliff to fly free over the sea.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.freed=0;this.layer=this.makeLayer();this.fly=[];
    this.pf=Array.from({length:PF_GOAL},(_,i)=>{const l=PF_LAMPS[i%PF_LAMPS.length];return {x:l[0]+rnd(-90,90),y:l[1]+rnd(-50,70),a:rnd(0,7),on:true,peep:rnd(0,2),vx:0,vy:0};});
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=[260,420,560][r]+(p.i-1)*14;p.y=[560,520,420][r];});},
  progress(){return this.freed+'/'+PF_GOAL+' pufflings free'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{kdSky(0,0,W,H,'#111a3d','#1f2f66');for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.3+rng()*.5)+')';g.fillRect(rng()*W,rng()*220,2,2);}
    g.fillStyle='#2c3558';g.fillRect(0,200,980,H);g.fillStyle='#3a4670';for(let x=0;x<980;x+=70)for(let y=230;y<H;y+=70){g.fillRect(x+2,y+2,66,66);}
    for(const [x,y,w,h,c] of [[60,110,110,150,'#c4705a'],[250,90,130,170,'#e0b25a'],[470,110,120,150,'#6a9bd1'],[690,95,140,165,'#b86aa0'],[860,115,110,145,'#7fbf8a']]){g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='#243050';g.beginPath();g.moveTo(x-8,y);g.lineTo(x+w/2,y-44);g.lineTo(x+w+8,y);g.fill();g.fillStyle='#ffe9a0';for(let i=0;i<3;i++)g.fillRect(x+16+i*34,y+30,22,26);}
    g.fillStyle='#1d4f8c';g.fillRect(1020,0,W-1020,H);for(let i=0;i<40;i++){g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;const x=1040+rng()*220,y=rng()*H;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+12,y-4,x+24,y);g.stroke();}
    g.fillStyle='#6b7a54';g.beginPath();g.moveTo(980,200);g.lineTo(1060,200);g.lineTo(1100,300);g.lineTo(1090,H);g.lineTo(980,H);g.fill();g.fillStyle='#8a9a6c';g.fillRect(980,200,60,H);});},
  lit(x,y){if(PF_LAMPS.some(l=>dist(x,y,l[0],l[1])<95))return true;return players.some(p=>this.role(p)===0&&p.in.act&&dist(p.x,p.y-30,x,y)<185);},   // the torch lights a big round patch around the robot
  update(dt){this.t+=dt;pgTick(dt);
    for(const f of this.pf)if(f.on){f.peep=(f.peep||0)+dt;f.a+=rnd(-1,1)*dt*4;f.vx=Math.cos(f.a)*22;f.vy=Math.sin(f.a)*16;f.x=clamp(f.x+f.vx*dt,100,950);f.y=clamp(f.y+f.vy*dt,230,660);}
    for(const q of this.fly){q.t+=dt;}this.fly=this.fly.filter(q=>q.t<2.2);
    if(!this.won){for(const p of players){if(!p.in.pressed)continue;const r=this.role(p);
        if(handOver(p,(a,b)=>this.role(b)===this.role(a)+1&&this.role(a)===1&&a.item,96,'drop'))continue;
        if(r===1&&!p.item){const f=this.pf.filter(f=>f.on&&dist(p.x,p.y,f.x,f.y)<85).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];
          if(f&&this.lit(f.x,f.y)){f.on=false;p.item={pf:1};sfx('pick');burst(f.x,f.y-10,8,{col:'#fff',speed:90});}else if(f)popText('shine the torch on it first!',p.x,p.y-110,'#fff',16);else say(p,'arrow',1);}
        else if(r===2&&p.item){if(dist(p.x,p.y,PF_CLIFF.x,PF_CLIFF.y)<=170){p.item=null;this.freed++;this.fly.push({x:p.x+30,y:p.y-60,t:0});sfx('good');confetti(p.x+40,p.y-70,10);popText('fly, little puffin!',p.x,p.y-120,'#fff',22);if(this.freed>=PF_GOAL)winNow(this);}else say(p,'arrow',1.1);}
      }}
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,p.item?215:240);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    const wild=this.pf.filter(f=>f.on);
    if(r===0){const c=roleMates(this,1)[0]||p;const f=wild.sort((a,b)=>dist(c.x,c.y,a.x,a.y)-dist(c.x,c.y,b.x,b.y))[0];if(f){const need=!PF_LAMPS.some(l=>dist(f.x,f.y,l[0],l[1])<95);if(dist(p.x,p.y,f.x,f.y)>110)K.goto(f.x,f.y+30,18);if(dist(p.x,p.y,f.x,f.y)<165&&need)K.hold();}else K.goto(500,450,40);return I;}
    if(r===1){if(!p.item){const f=wild.sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(f){if(K.goto(f.x,f.y+20,14)||dist(p.x,p.y,f.x,f.y)<60)K.press(.4);}else K.goto(PF_P1.x-30,PF_P1.y,20);}
      else{const m=nearestRole(this,p,2);K.goto(PF_P1.x-30,PF_P1.y,10);if(near(p,m)<=90&&!m.item)K.press(.4);}return I;}
    if(!p.item)K.goto(PF_P1.x+30,PF_P1.y+6,10);else if(K.goto(PF_CLIFF.x-100,PF_CLIFF.y,16)||dist(p.x,p.y,PF_CLIFF.x,PF_CLIFF.y)<=150)K.press(.4);
    return I;},
  puff(x,y,s,t,wing){ctx.save();ctx.translate(x,y);ctx.scale(s*1.35,s*1.35);ctx.strokeStyle='#1b2238';ctx.lineWidth=2;
    const el=(c,a,b,rx,ry,r,line)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,rx,ry,r||0,0,7);ctx.fill();if(line)ctx.stroke();};
    const flap=wing?Math.sin(t*22)*.8:Math.sin(t*4+x)*.12;
    for(const d of [-1,1])el('#ff8a2a',d*6,19,6,3,0,true);
    el('#232b45',0,4,14,16,0,true);el('#fff',0,8,9.5,11.5);
    for(const d of [-1,1]){ctx.save();ctx.translate(d*11,-1);ctx.rotate(d*(wing?-1.2-flap:.25+flap));el('#232b45',0,9,5,wing?15:11,0,true);ctx.restore();}
    el('#232b45',0,-12,12.5,12,0,true);for(const d of [-1,1]){el('#f4f7fc',d*6,-10,6.5,7.5,d*.3);el('#1b2238',d*4.5,-13,2.6,3);el('#fff',d*4.5-.8,-14.2,1,1);el('rgba(255,120,140,.55)',d*8,-6,2.6,1.8);}
    ctx.fillStyle='#ff7a2f';ctx.beginPath();ctx.moveTo(-6,-9);ctx.quadraticCurveTo(0,-12,6,-9);ctx.quadraticCurveTo(4,0,0,3);ctx.quadraticCurveTo(-4,0,-6,-9);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#ffd23f';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-4.8,-6);ctx.quadraticCurveTo(0,-8,4.8,-6);ctx.stroke();ctx.restore();},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    for(const l of PF_LAMPS){glow(l[0],l[1]-40,110,'#ffe58a',.45);ctx.fillStyle='#243050';ctx.fillRect(l[0]-3,l[1]-40,6,50);ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(l[0],l[1]-44,9,0,7);ctx.fill();}
    for(const p of players)if(this.role(p)===0&&p.in.act){ctx.save();const g=ctx.createRadialGradient(p.x,p.y-30,10,p.x,p.y-30,185);g.addColorStop(0,'rgba(255,240,170,.55)');g.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y-30,185,0,7);ctx.fill();ctx.restore();}
    for(const f of this.pf)if(f.on){if(this.lit(f.x,f.y))this.puff(f.x,f.y,1,t,false);else{const k=(f.peep%2)/2;ctx.strokeStyle='rgba(255,255,255,'+(.5-k*.5)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,10+k*40,0,7);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(f.x-4,f.y-2,2.5,0,7);ctx.arc(f.x+4,f.y-2,2.5,0,7);ctx.fill();}}
    for(const q of this.fly){const k=q.t/2.2;this.puff(q.x+k*320,q.y-Math.sin(k*3)*110-k*40,1-k*.3,t,true);}
    kdPad(PF_P1.x,PF_P1.y,44,PF_C[1],'',false);txt('pass here',PF_P1.x,PF_P1.y+66,15,'#fff');txt('CLIFF: toss them to the sea!',PF_CLIFF.x-30,PF_CLIFF.y-100,16,'#fff');
    pgPlayers(this,p=>p.item?'catch':(p.moving?'run':(this.role(p)===0&&p.in.act?'cheer':'idle')),p=>PF_N[this.role(p)],70);
    for(const p of players)if(p.item)this.puff(p.x,p.y-104,.8,t,false);
    pgHud('PUFFLINGS FREE',PF_GOAL,this.freed,()=>'#3b82f6');tipBar(this,'Torch: HOLD to shine a light · Catcher: press next to a lit puffling · Carrier: take it to the cliff and press',24);
    if(this.won)winOverlay(this,'FLY FREE!','All the pufflings reached the sea!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#111a3d','#1f2f66');ctx.fillStyle='#1d4f8c';ctx.fillRect(x+w*.7,y,w*.3,h);ctx.fillStyle='#3a4670';ctx.fillRect(x,y+h*.6,w*.72,h*.4);glow(x+w*.2,y+h*.45,60,'#ffe58a',.6);this.puff(x+w*.2,y+h*.62,h/70,t,false);this.puff(x+w*.8,y+h*.35,h/90,t,true);ctx.restore();}
};
