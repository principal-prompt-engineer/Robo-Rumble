/* ===== GAME 5: BAKERY TOWN =====  FARMER (farm only) picks an egg, flour and berries; BAKER (bakery only) mixes all three and bakes (hold the button); WAITER (town only) serves the cake to the villagers who ask.
   Everything passes farmer > baker > waiter. Roles are random each game. */
const BK_N=['FARMER','BAKER','WAITER'],BK_C=['#7ee081','#ffb347','#8e7dff'],BK_ZONE=[[30,110,570,690],[440,330,860,690],[780,110,1250,690]],BK_SPD=[240,215,250];
const BK_PADS=[{x:505,y:575},{x:820,y:575}],PATCH=[{x:150,y:250,k:0,n:'eggs'},{x:300,y:430,k:1,n:'flour'},{x:150,y:610,k:2,n:'berries'}],BOWL={x:600,y:480},OVEN={x:720,y:470},HOUSE=[{x:960,y:230},{x:1130,y:230},{x:960,y:430},{x:1130,y:430}],ING_COL=['#fff7e0','#f1e1b5','#d0356a'];
const BakeryGame={
  id:'bakery',name:'Bakery Town',blurb:'Farm the ingredients, bake a cake, serve the villagers. A three-step team!',color:'#ffb347',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.bowl=[false,false,false];this.bake=0;this.served=0;this.goal=6;this.layer=this.makeLayer();
    this.cust=HOUSE.map((h,i)=>({x:h.x,y:h.y+72,want:false,happy:0,wait:i*2.5+2,col:['#ffb3c7','#a9d6ff','#c9f2a0','#ffe28a'][i]}));
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.x=[300,650,1010][r]+(p.i-1)*10;p.y=r===0?300:(r===1?560:560);});
  },
  progress(){return this.served+'/'+this.goal+' served'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{
    grassLayer(g,rng,'#8ad66b','#6cc05a');
    g.fillStyle='#d6cdb8';rrg(g,780,100,480,600,24);g.fill();for(let x=790;x<1250;x+=40)for(let y=110;y<690;y+=34){g.strokeStyle='rgba(110,100,80,.22)';g.strokeRect(x,y,40,34);}
    g.fillStyle='#b98b55';rrg(g,440,330,430,360,22);g.fill();g.fillStyle='#e8d3a8';rrg(g,452,342,406,336,18);g.fill();for(let x=452;x<858;x+=34)for(let y=342;y<678;y+=34){g.fillStyle=((x+y)/34)%2?'rgba(255,255,255,.35)':'rgba(180,140,90,.2)';g.fillRect(x,y,34,34);}
    // farm fields
    for(const [x,y,c] of [[60,150,'#7bbd4e'],[60,330,'#e8c95a'],[60,510,'#4aa56a']]){g.fillStyle=c;rrg(g,x,y,200,140,14);g.fill();g.strokeStyle='rgba(60,40,20,.35)';g.lineWidth=3;for(let i=1;i<6;i++){g.beginPath();g.moveTo(x+8,y+i*23);g.lineTo(x+192,y+i*23);g.stroke();}}
    for(const [x,y,s] of [[40,700,1],[600,300,1],[1235,700,1],[770,700,.9]])treeAt(g,x,y,s);
    BK_ZONE.forEach((z,i)=>zoneRect(g,z,BK_C[i]));BK_PADS.forEach((p,i)=>padAt(g,p.x,p.y,BK_C[i],BK_C[i+1]));
    // bakery building (awning) at the back of the bakery zone
    g.fillStyle='#fff3d6';g.strokeStyle='#4a3020';g.lineWidth=3;rrg(g,540,290,300,64,10);g.fill();g.stroke();for(let i=0;i<10;i++){g.fillStyle=i%2?'#ffb3c7':'#fff';g.fillRect(540+i*30,282,30,26);}g.strokeRect(540,282,300,26);
  });},
  onAct(p){
    const r=this.role(p),chain=(a,b)=>this.role(b)===this.role(a)+1&&(this.role(a)!==1||(a.item&&a.item.cake));   // bakers only hand on a finished cake
    if(handOver(p,chain,96,'drop'))return;
    if(r===0&&!p.item){const pt=PATCH.find(q=>dist(p.x,p.y,q.x,q.y)<=100);if(pt){p.item={k:pt.k};sfx('pick');burst(p.x,p.y-30,10,{col:ING_COL[pt.k],speed:100});return;}}
    if(r===1&&p.item&&p.item.k!==undefined&&dist(p.x,p.y,BOWL.x,BOWL.y)<=110){if(!this.bowl[p.item.k]){this.bowl[p.item.k]=true;sfx('plant');burst(BOWL.x,BOWL.y-20,12,{col:'#fff3c4',speed:100});}else{popText('already in the bowl!',p.x,p.y-96,'#fff',18);sfx('oops');}p.item=null;return;}   // a duplicate just goes back
    if(r===2&&p.item&&p.item.cake){const c=this.cust.filter(c=>c.want).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(c&&dist(p.x,p.y,c.x,c.y)<=100){c.want=false;c.happy=2.4;c.wait=rnd(2.5,4.5);p.item=null;this.served++;sfx('good');burst(c.x,c.y-30,18,{col:'#ff9ec4',speed:170,add:true});popText('yum!',c.x,c.y-60,'#fff',26);if(this.served>=this.goal)winNow(this);return;}}
    sfx('oops');say(p,'hand',1);
  },
  update(dt){
    this.t+=dt;
    for(const p of players){const r=this.role(p),z=BK_ZONE[r];movePlayer(p,dt,BK_SPD[r],null,[z[0]+16,z[1]+16,z[2]-16,z[3]-12]);if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);}
    const baker=players.find(p=>this.role(p)===1&&!p.item&&p.in.act&&dist(p.x,p.y,OVEN.x,OVEN.y)<=112)||players.find(p=>this.role(p)===1);
    if(this.bowl.every(Boolean)&&!baker.item&&baker.in.act&&dist(baker.x,baker.y,OVEN.x,OVEN.y)<=112){this.bake+=dt/1.7;if(Math.random()<dt*16)fx({x:OVEN.x+rnd(-20,20),y:OVEN.y-40,vy:rnd(-60,-30),life:.8,size:rnd(8,14),col:'rgba(255,255,255,.7)',k:'smoke',grow:10});
      if(this.bake>=1){this.bake=0;this.bowl=[false,false,false];baker.item={cake:1};sfx('good');burst(OVEN.x,OVEN.y-30,16,{col:'#ffe066',speed:150,add:true});say(baker,'heart',1.4);}}else this.bake=Math.max(0,this.bake-dt*.3);
    const active=this.cust.filter(c=>c.want).length;
    for(const c of this.cust){c.happy=Math.max(0,c.happy-dt);if(!c.want&&c.happy<=0&&this.served+active<this.goal){c.wait-=dt;if(c.wait<=0&&this.cust.filter(q=>q.want).length<2){c.want=true;sfx('rain');}}}
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    const baker=nearestRole(this,p,1),waiter=nearestRole(this,p,2);
    if(r===0){if(!p.item){const need=[0,1,2].filter(k=>!this.bowl[k]&&!players.some(q=>q.item&&q.item.k===k));if(!need.length){K.goto(BK_PADS[0].x-40,BK_PADS[0].y,14);return I;}const pt=PATCH[need[0]];if(K.goto(pt.x+30,pt.y+60,14)||dist(p.x,p.y,pt.x,pt.y)<=92)K.press(.4);}
      else{K.goto(BK_PADS[0].x-26,BK_PADS[0].y,10);if(dist(p.x,p.y,baker.x,baker.y)<=90&&!baker.item)K.press(.4);}}
    else if(r===1){if(p.item&&p.item.cake){K.goto(BK_PADS[1].x-26,BK_PADS[1].y,10);if(dist(p.x,p.y,waiter.x,waiter.y)<=90&&!waiter.item)K.press(.4);}
      else if(p.item){if(K.goto(BOWL.x+20,BOWL.y+66,12)||dist(p.x,p.y,BOWL.x,BOWL.y)<=104)K.press(.4);}
      else if(this.bowl.every(Boolean)){if(K.goto(OVEN.x,OVEN.y+66,12)||dist(p.x,p.y,OVEN.x,OVEN.y)<=104)K.hold();}else K.goto(BK_PADS[0].x+26,BK_PADS[0].y+4,10);}
    else{if(p.item){const c=this.cust.filter(c=>c.want).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(c){if(K.goto(c.x,c.y+40,20)||dist(p.x,p.y,c.x,c.y)<=90)K.press(.4);}else K.goto(BK_PADS[1].x+60,BK_PADS[1].y-60,20);}else K.goto(BK_PADS[1].x+28,BK_PADS[1].y+4,10);}
    return I;
  },
  ing(k,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#243050';ctx.lineWidth=2.4;if(k===0){ctx.fillStyle='#fff7e0';ctx.beginPath();ctx.ellipse(0,0,9,12,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(-3,-4,2.5,4,0,0,7);ctx.fill();}else if(k===1){ctx.fillStyle='#e8d3a0';rr(-11,-12,22,26,6);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-8,-4,16,9);}else if(k===2){ctx.fillStyle='#d0356a';for(const [dx,dy] of [[-6,3],[6,3],[0,-5]]){ctx.beginPath();ctx.arc(dx,dy,7,0,7);ctx.fill();ctx.stroke();}ctx.fillStyle='#4fbf6a';ctx.beginPath();ctx.ellipse(0,-13,6,3,0,0,7);ctx.fill();}else{ctx.fillStyle='#f6d7a0';rr(-14,-2,28,14,5);ctx.fill();ctx.stroke();ctx.fillStyle='#ffc2d9';rr(-14,-9,28,9,5);ctx.fill();ctx.stroke();ctx.fillStyle='#e0245e';ctx.beginPath();ctx.arc(0,-13,4,0,7);ctx.fill();}ctx.restore();},
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    BK_ZONE.forEach((z,i)=>roleTag(z,BK_C[i],BK_N[i]));txt('pass here',BK_PADS[0].x,BK_PADS[0].y+72,15,'#fff');txt('pass here',BK_PADS[1].x,BK_PADS[1].y+72,15,'#fff');
    const dr=[];
    PATCH.forEach(q=>dr.push({y:q.y+20,f:()=>{shadowEll(q.x+4,q.y+22,34,10,.25);ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(q.x,q.y,34,0,7);ctx.fill();this.ing(q.k,q.x,q.y+Math.sin(t*3+q.k)*2,2);txt(q.n,q.x,q.y+52,15,'#fff');}}));
    dr.push({y:BOWL.y+24,f:()=>{shadowEll(BOWL.x+4,BOWL.y+26,40,12,.28);ctx.fillStyle='#e9eef7';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(BOWL.x,BOWL.y,38,22,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#f5e6bc';ctx.beginPath();ctx.ellipse(BOWL.x,BOWL.y-3,30,14,0,0,7);ctx.fill();this.bowl.forEach((b,i)=>{if(b)this.ing(i,BOWL.x-20+i*20,BOWL.y-12,.9);else{ctx.globalAlpha=.4;this.ing(i,BOWL.x-20+i*20,BOWL.y-30,.7);ctx.globalAlpha=1;}});}});
    dr.push({y:OVEN.y+30,f:()=>{shadowEll(OVEN.x+4,OVEN.y+32,52,12,.28);ctx.fillStyle='#b9623c';ctx.strokeStyle='#4a2216';ctx.lineWidth=3.5;rr(OVEN.x-46,OVEN.y-34,92,72,16);ctx.fill();ctx.stroke();ctx.fillStyle='#2a1810';ctx.beginPath();ctx.arc(OVEN.x,OVEN.y+6,24,Math.PI,0);ctx.fillRect(OVEN.x-24,OVEN.y+6,48,14);ctx.fill();const hot=this.bake>0||this.bowl.every(Boolean);if(hot)glow(OVEN.x,OVEN.y+8,50,'#ff9a3c',.7);ctx.fillStyle='#ff9a3c';ctx.beginPath();ctx.moveTo(OVEN.x-12,OVEN.y+20);ctx.quadraticCurveTo(OVEN.x,OVEN.y-8+Math.sin(t*9)*3,OVEN.x+12,OVEN.y+20);ctx.fill();if(this.bake>0)ring(OVEN.x,OVEN.y-62,16,this.bake,'#ffb347');}});
    HOUSE.forEach((h,i)=>dr.push({y:h.y+40,f:()=>{shadowEll(h.x+8,h.y+46,60,14,.25);const c=this.cust[i];ctx.fillStyle=['#ffd9c2','#cfe3f5','#d5ecc2','#f6c9d4'][i];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(h.x-52,h.y-26,104,70,8);ctx.fill();ctx.stroke();ctx.fillStyle=['#d9714f','#5a7fb8','#4f9a6b','#9b6fb3'][i];ctx.beginPath();ctx.moveTo(h.x-64,h.y-24);ctx.lineTo(h.x,h.y-72);ctx.lineTo(h.x+64,h.y-24);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff3c9';ctx.fillRect(h.x-12,h.y+8,24,36);ctx.strokeRect(h.x-12,h.y+8,24,36);}}));
    this.cust.forEach((c,i)=>dr.push({y:c.y+6,f:()=>{const x=c.x,y=c.y+Math.sin(t*4+i)*(c.want?3:0);shadowEll(x,y+18,14,5,.25);ctx.fillStyle=c.col;ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-6,y-3,4,0,7);ctx.arc(x+6,y-3,4,0,7);ctx.fill();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(x-6,y-3,2,0,7);ctx.arc(x+6,y-3,2,0,7);ctx.fill();ctx.strokeStyle='#243050';ctx.beginPath();ctx.arc(x,y+4,c.happy>0?6:4,.1,Math.PI-.1);ctx.stroke();
      if(c.want){rrect(x-24,y-58,48,36,12,'#fff','#243050',2.5);this.ing(3,x,y-38,.9);}if(c.happy>0)Icons.heart(x,y-42-(2.4-c.happy)*10,10);}}));
    players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-126));this.drawHud(t);
  },
  drawPlayer(p,t){const r=this.role(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{bob,hat:r===1?'hardhat':(r===2?'sunhat':null)});
    if(p.item){rrect(p.x-17,p.y-h-34+Math.sin(t*6)*2,34,32,9,'#fff','#243050',2.5);this.ing(p.item.cake?3:p.item.k,p.x,p.y-h-18+Math.sin(t*6)*2,1);}
    drawTag(p,p.x,p.y-h-(p.item?48:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],BK_N[r]);},
  drawHud(t){hudPanel('CAKES SERVED',this.goal,this.served,(x,y,i,on)=>{this.ing(3,x,y+2,on?.95:.7);if(!on){ctx.fillStyle='rgba(14,22,48,.55)';ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill();}});
    tipBar(this,'Farmer: pick eggs, flour, berries · Baker: put them in the bowl, then hold the button at the oven · Waiter: serve the cake!',20);
    if(this.won)winOverlay(this,'EVERYONE IS FED!','Delicious teamwork!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#ffe9c9';ctx.fillRect(x,y,w,h);for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#ffb3c7':'#fff';ctx.fillRect(x+i*w/8,y,w/8,h*.22);}this.ing(3,x+w*.5,y+h*.58+Math.sin(t*3)*3,3.6);this.ing(0,x+w*.18,y+h*.7,2);this.ing(2,x+w*.82,y+h*.7,2);ctx.restore();}
};
