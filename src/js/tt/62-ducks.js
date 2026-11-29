/* ===== GAME 6: DUCKLING RESCUE =====  Five ducklings are hiding. BIRD flies and shines a light that shows them (press near one to call it). BEAR is the only one who can wade through the pond and carry a duckling.
   The nest gate only stays open while RABBIT holds the button on the gate pad, so Bear and Rabbit must work at the same moment. Roles are random each game. */
const DK_N=['BIRD','BEAR','RABBIT'],DK_C=['#8fb8ff','#c98b55','#ff9ec4'],POND={x:610,y:400,rx:190,ry:255},NEST=[905,185,1245,645],GATE={x:905,y:410},GBTN={x:850,y:560};
const DK_SPOT=[{x:110,y:230},{x:250,y:520},{x:130,y:620},{x:540,y:330},{x:690,y:500}];
const inPond=(x,y,m)=>((x-POND.x)/(POND.rx+(m||0)))**2+((y-POND.y)/(POND.ry+(m||0)))**2<1;
const DuckGame={
  id:'ducks',name:'Duckling Rescue',blurb:'Bird finds the hidden ducklings, Bear carries them across the pond, Rabbit holds the nest gate open.',color:'#ffd23f',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.nested=0;this.gate=0;this.layer=this.makeLayer();
    this.ducks=DK_SPOT.map((s,i)=>({x:s.x,y:s.y,sx:s.x,sy:s.y,st:0,ph:i*1.7,holder:null,nx:0,ny:0}));
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.x=r===0?300:(r===1?200:830);p.y=r===0?300:(r===1?400:600);p.px=p.x;p.py=p.y;});
  },
  progress(){return this.nested+'/5 ducklings safe'+(this.won?' WON':'');},
  walls(){const o=this.gate>.5;const w=[[NEST[0]-6,NEST[1]-6,12,NEST[3]-NEST[1]+12-0],[NEST[0],NEST[1]-6,NEST[2]-NEST[0]+6,12],[NEST[0],NEST[3]-6,NEST[2]-NEST[0]+6,12],[NEST[2]-6,NEST[1],12,NEST[3]-NEST[1]]];
    const r=w.map(a=>({x:a[0],y:a[1],w:a[2],h:a[3]}));r.splice(0,1,{x:NEST[0]-6,y:NEST[1]-6,w:12,h:(GATE.y-45)-(NEST[1]-6)},{x:NEST[0]-6,y:GATE.y+45,w:12,h:NEST[3]+6-(GATE.y+45)});if(!o)r.push({x:NEST[0]-6,y:GATE.y-45,w:12,h:90});return r;},
  makeLayer(){return layerOf((g,rng)=>{
    grassLayer(g,rng,'#86d368','#64bb58');
    g.fillStyle='#e6d8a6';g.beginPath();g.ellipse(POND.x,POND.y,POND.rx+26,POND.ry+26,0,0,7);g.fill();
    const wg=g.createRadialGradient(POND.x-40,POND.y-60,20,POND.x,POND.y,POND.rx+20);wg.addColorStop(0,'#aeeaff');wg.addColorStop(1,'#3fa9e6');g.fillStyle=wg;g.beginPath();g.ellipse(POND.x,POND.y,POND.rx,POND.ry,0,0,7);g.fill();
    for(let i=0;i<9;i++){const a=rng()*6.28,d=rng()*.8;g.fillStyle='#4fbf6a';g.beginPath();g.arc(POND.x+Math.cos(a)*POND.rx*d,POND.y+Math.sin(a)*POND.ry*d,13,.3,6);g.lineTo(POND.x+Math.cos(a)*POND.rx*d,POND.y+Math.sin(a)*POND.ry*d);g.fill();}
    for(const [x,y,s] of [[50,150,1.2],[330,160,1],[60,330,1.1],[300,640,1.1],[420,690,.9],[1250,100,1],[800,690,.9],[60,690,1]])treeAt(g,x,y,s);
    // nest meadow + fence
    g.fillStyle='#9ee27a';g.fillRect(NEST[0],NEST[1],NEST[2]-NEST[0],NEST[3]-NEST[1]);for(let i=0;i<50;i++){g.fillStyle=['#fff','#ffe066','#ff9ec4'][i%3];g.beginPath();g.arc(NEST[0]+14+rng()*(NEST[2]-NEST[0]-28),NEST[1]+14+rng()*(NEST[3]-NEST[1]-28),2.4,0,7);g.fill();}
    g.fillStyle='#d9a96a';for(let i=0;i<6;i++){g.beginPath();g.ellipse(1075,415,92-i*5,70-i*4,0,0,7);g.fill();}g.fillStyle='#b98342';g.beginPath();g.ellipse(1075,415,62,46,0,0,7);g.fill();
    g.strokeStyle='#8a5a2b';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(NEST[0],GATE.y-45);g.lineTo(NEST[0],NEST[1]);g.lineTo(NEST[2],NEST[1]);g.lineTo(NEST[2],NEST[3]);g.lineTo(NEST[0],NEST[3]);g.lineTo(NEST[0],GATE.y+45);g.stroke();
    g.fillStyle='#b98342';for(let y=NEST[1];y<=NEST[3];y+=30){g.fillRect(NEST[0]-5,y,10,14);g.fillRect(NEST[2]-5,y,10,14);}for(let x=NEST[0];x<=NEST[2];x+=30){g.fillRect(x,NEST[1]-5,14,10);g.fillRect(x,NEST[3]-5,14,10);}
    // gate button pad
    g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(GBTN.x,GBTN.y,46,0,7);g.fill();g.strokeStyle=DK_C[2];g.lineWidth=7;g.stroke();
  });},
  onAct(p){
    const r=this.role(p);
    if(r===0){const d=this.ducks.filter(d=>d.st===0).sort((a,b)=>near(p,a)-near(p,b))[0];if(d&&near(p,d)<=120){d.st=1;sfx('bloom');burst(d.x,d.y-10,16,{col:'#ffe066',speed:150,add:true});popText('peep!',d.x,d.y-40,'#fff',24);return;}say(p,'seed',1);return;}
    if(r===1&&!p.item){const d=this.ducks.filter(d=>d.st===1).sort((a,b)=>near(p,a)-near(p,b))[0];if(d&&near(p,d)<=84){d.st=2;d.holder=p;p.item={duck:d};sfx('pick');say(p,'heart',1.2);return;}}
    sfx('oops');say(p,'hand',1);
  },
  update(dt){
    this.t+=dt;const wl=this.walls();
    for(const p of players){const r=this.role(p);p.px=p.x;p.py=p.y;
      movePlayer(p,dt,r===0?265:(r===1?190:300),r===0?null:wl,r===0?[30,60,W-30,H-20]:[30,70,W-30,H-24]);
      if(r===2){if(inPond(p.x,p.y,16)){const dx=p.x-POND.x,dy=p.y-POND.y,k=Math.sqrt((dx/(POND.rx+16))**2+(dy/(POND.ry+16))**2)||1;p.x=POND.x+dx/k*1.01;p.y=POND.y+dy/k*1.01;}}
      if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);
      if(r===1&&p.item&&p.x>NEST[0]+26&&p.y>NEST[1]&&p.y<NEST[3]){const d=p.item.duck;p.item=null;d.holder=null;d.st=3;d.nx=1000+rnd(0,150);d.ny=330+rnd(0,170);d.x=p.x;d.y=p.y;this.nested++;sfx('good');burst(p.x,p.y-30,18,{col:'#ffe066',speed:160,add:true});popText('home!',p.x,p.y-70,'#fff',26);if(this.nested>=5)winNow(this);}
    }
    const holding=players.some(p=>this.role(p)===2&&p.in.act&&dist(p.x,p.y,GBTN.x,GBTN.y)<=70),leaving=players.some(q=>q.x>NEST[0]+4&&dist(q.x,q.y,GATE.x,GATE.y)<=110),open=holding||leaving;this.gate=clamp(this.gate+(open?1:-1)*dt*3.2,0,1);
    if(holding&&Math.random()<dt*10)fx({x:GBTN.x+rnd(-30,30),y:GBTN.y+rnd(-20,20),vy:-40,life:.6,size:3,col:'#fff7a8',add:true});
    for(const d of this.ducks){d.ph+=dt;if(d.st===2){d.x=d.holder.x;d.y=d.holder.y-74;}else if(d.st===3){d.x+=(d.nx-d.x)*dt*1.6;d.y+=(d.ny-d.y)*dt*1.6;}}
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    const bear=nearestRole(this,p,1);
    if(r===0){const d=this.ducks.filter(d=>d.st===0).sort((a,b)=>near(p,a)-near(p,b))[0];if(d){if(K.goto(d.sx,d.sy+20,60)||near(p,d)<=100)K.press(.6);}else K.goto(320,330,40);}
    else if(r===1){if(!p.item){const d=this.ducks.filter(d=>d.st===1).sort((a,b)=>near(p,a)-near(p,b))[0];if(d){if(K.goto(d.x,d.y+30,40)||near(p,d)<=76)K.press(.5);}else K.goto(380,420,40);}
      else{const g=this.gate>.6;if(p.x<NEST[0]-20){const pre=K.goto(GATE.x-34,GATE.y,16);if(pre&&!g){}else if(g)K.goto(GATE.x+80,GATE.y,16);else K.goto(GATE.x-34,GATE.y,16);}else K.goto(1050,410,30);}}
    else{const need=players.some(q=>this.role(q)===1&&q.item&&q.x<NEST[0]+30),gx=GBTN.x+(rankOf(this,p)%2?30:-6);if(dist(p.x,p.y,gx,GBTN.y)>16)K.goto(gx,GBTN.y,10);else if(need)K.hold();}
    return I;
  },
  drawDuck(d,x,y,s,t,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(s,s);const b=Math.sin(t*8+d.ph)*1.5;shadowEll(0,12,12,4,.25);ctx.strokeStyle='#243050';ctx.lineWidth=2.2;ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.ellipse(0,2+b,13,10,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(7,-9+b,9,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ff9a3c';ctx.beginPath();ctx.moveTo(14,-9+b);ctx.lineTo(21,-7+b);ctx.lineTo(14,-5+b);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(8,-11+b,1.8,0,7);ctx.fill();ctx.fillStyle='#ffb703';ctx.beginPath();ctx.ellipse(-4,3+b,6,4,.4,0,7);ctx.fill();ctx.restore();},
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    for(let i=0;i<4;i++){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(POND.x-80+i*60,POND.y-130+i*70,16+((t*14+i*6)%22),7+((t*8+i*3)%11),0,0,7);ctx.stroke();}
    DK_N.forEach((n,i)=>{});txt('gate: hold',GBTN.x,GBTN.y+66,15,'#fff');
    const birds=players.filter(p=>this.role(p)===0);
    // hidden ducklings: bushes, lit only near the bird
    const dr=[];
    this.ducks.forEach(d=>{if(d.st<=1&&true){dr.push({y:d.sy+10,f:()=>{const lit=d.st===1?1:Math.max(...birds.map(b=>clamp(1-(near(b,d)-70)/130,0,1)));if(d.st===0)this.drawBush(d.sx,d.sy,t,lit);if(lit>0||d.st===1)this.drawDuck(d,d.sx,d.sy-4,1.5,t,d.st===1?1:lit*.9);if(d.st===1){const b=Math.sin(t*5+d.ph)*2;rrect(d.sx-26,d.sy-64+b,52,26,12,'#fff','#243050',2.5);txt('peep!',d.sx,d.sy-45+b,14,'#243050','center','rgba(0,0,0,0)');}}});}else if(d.st===3)dr.push({y:d.y,f:()=>this.drawDuck(d,d.x,d.y,1.4,t,1)});});
    this.ducks.forEach(d=>{if(d.st===2)dr.push({y:d.y+80,f:()=>this.drawDuck(d,d.x,d.y,1.5,t,1)});});
    players.forEach(p=>dr.push({y:p.y+(this.role(p)===0?400:0),f:()=>this.drawPlayer(p,t)}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    // gate
    ctx.save();ctx.translate(GATE.x,GATE.y);const ga=this.gate;ctx.fillStyle='#b98342';ctx.strokeStyle='#4a3020';ctx.lineWidth=3;ctx.fillRect(-7,-45-ga*0,14,90*(1-ga*.85));ctx.strokeRect(-7,-45,14,90*(1-ga*.85));ctx.restore();
    // bird's light
    birds.forEach(b=>glow(b.x,b.y+20,150,'#fff7b0',.28));
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-(this.role(p)===0?172:128)));this.drawHud(t);
  },
  drawBush(x,y,t,lit){ctx.save();ctx.translate(x+Math.sin(t*6+x)*(lit>0?1:0),y);shadowEll(2,16,34,10,.25);for(const [c,dx,dy,r] of [['#2f8f4e',-14,2,17],['#3fa95c',12,0,18],['#4fbf6a',0,-9,19],['#68d27d',-4,-14,12]]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(dx,dy,r,0,7);ctx.fill();}ctx.restore();},
  drawPlayer(p,t){const r=this.role(p),bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);let h=r===1?82:70,y=p.y;
    if(r===0){const fy=Math.sin(t*3+p.i)*6;shadowEll(p.x,p.y+4,22,7,.25);y=p.y-44+fy;ctx.save();ctx.fillStyle='#fff';ctx.strokeStyle='#4a5f86';ctx.lineWidth=2.5;const fl=Math.sin(t*14)*.5;for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(p.x+s*30,y-h*.5,22,9+fl*6,s*(.6+fl*.4),0,7);ctx.fill();ctx.stroke();}ctx.restore();}
    drawBot(p,p.x,y,h,r===0?'wave':(p.item?'catch':(p.moving?'run':'idle')),p.face,{bob});
    const hy=y-h*.97+(bob||0);ctx.save();ctx.strokeStyle='#243050';ctx.lineWidth=2.5;
    if(r===1){ctx.fillStyle='#b97c45';for(const s of [-1,1]){ctx.beginPath();ctx.arc(p.x+s*h*.2,hy+h*.05,h*.1,0,7);ctx.fill();ctx.stroke();}}
    if(r===2){ctx.fillStyle='#fff';for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(p.x+s*h*.13,hy-h*.12,h*.06,h*.2,s*.2,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ff9ec4';ctx.beginPath();ctx.ellipse(p.x+s*h*.13,hy-h*.1,h*.025,h*.13,s*.2,0,7);ctx.fill();ctx.fillStyle='#fff';}}
    if(r===0){ctx.fillStyle='#8fb8ff';ctx.beginPath();ctx.moveTo(p.x-h*.1,hy+h*.04);ctx.lineTo(p.x,hy-h*.14);ctx.lineTo(p.x+h*.1,hy+h*.04);ctx.fill();ctx.stroke();}
    ctx.restore();drawTag(p,p.x,y-h-(p.item?44:22),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],DK_N[r]);},
  drawHud(t){hudPanel('DUCKLINGS SAFE',5,this.nested,(x,y,i,on)=>{this.drawDuck({ph:0},x,y,.9,t,on?1:.25);});
    tipBar(this,'Bird: press near a bush to call a duckling · Bear: carry it · Rabbit: stand on the gate pad and HOLD the button while Bear walks in',20);
    if(this.won)winOverlay(this,'ALL SAFE AT HOME!','What a lovely rescue!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#bfe9ff');g.addColorStop(1,'#9be3a0');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='#4fb3f0';ctx.beginPath();ctx.ellipse(x+w*.5,y+h*.62,w*.38,h*.3,0,0,7);ctx.fill();this.drawDuck({ph:0},x+w*.4,y+h*.55,3,t,1);this.drawDuck({ph:2},x+w*.62,y+h*.62,2.2,t,1);this.drawBush(x+w*.14,y+h*.5,t,0);ctx.restore();}
};
