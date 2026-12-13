/* ===== RESCUE ROCKET LOADING =====  SORTERS take boxes off the conveyor belt and drop each into the bin of its own colour; STACKERS carry boxes from the bins to the rocket, but only the colours the rocket still needs (look at the windows);
   FUELERS hold the button at the fuel pump. When the rocket is full and fuelled it blasts off. Boxes that reach the end of the belt just go round again. Jobs are random. */
const RK_N=['SORTER','STACKER','FUELER'],RK_C=['#4dabf7','#51cf66','#cc5de8'],RK_COL=['#4dabf7','#51cf66','#cc5de8'];
const RK_BELT={x0:70,x1:600,y:190},RK_BINS=[{x:150,y:450},{x:330,y:450},{x:510,y:450}],RK_ROCK={x:980,y:400},RK_PUMP={x:1150,y:610};
const RocketGame={id:'rocket',name:'Rescue Rocket',color:'#4dabf7',
  blurb:'Load the rescue rocket! Sort the boxes by colour, carry them to the rocket windows that need them, and pump the fuel. When all is ready, 3, 2, 1, blast off!',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.boxes=[];this.bins=[0,0,0];this.need=[0,0,1,1,2,2].sort(()=>Math.random()-.5);this.fl=[0,0,0,0,0,0];this.fuel=0;this.spawn=1;this.count=-1;this.lift=0;this.bid=0;
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=[300,330,1060][r]+(p.i-1)*12;p.y=[300,560,600][r];p.riding=false;});},
  loaded(){return this.fl.filter(Boolean).length;},
  progress(){return this.loaded()+'/6 boxes, fuel '+Math.round(this.fuel*100)+'%'+(this.won?' WON':'');},
  want(c){return this.need.filter((n,k)=>n===c&&!this.fl[k]).length-players.filter(q=>q.item&&q.item.c===c&&q.item.sorted).length;},   // colour c still needed by the rocket and not already on its way
  inSystem(c){return this.boxes.filter(b=>b.c===c).length+this.bins[c]+players.filter(q=>q.item&&q.item.c===c).length;},
  makeLayer(){return layerOf((g,rng)=>{g.fillStyle='#2b3a63';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=80)for(let y=100;y<H;y+=80){g.fillStyle=((x+y)/80)%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.1)';g.fillRect(x,y,80,80);}
    g.fillStyle='#202c52';g.fillRect(780,0,W-780,H);for(let i=0;i<50;i++){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(800+rng()*470,rng()*700,2,2);}
    g.fillStyle='#4b5a85';g.fillRect(RK_BELT.x0-30,RK_BELT.y-26,RK_BELT.x1-RK_BELT.x0+60,52);g.fillStyle='#34426a';for(let x=RK_BELT.x0-20;x<RK_BELT.x1+30;x+=26)g.fillRect(x,RK_BELT.y-22,12,44);});},
  update(dt){this.t+=dt;pgTick(dt);
    if(!this.won&&this.count<0){
      this.spawn-=dt;if(this.spawn<=0&&this.boxes.length<5){const opts=[0,1,2].filter(c=>this.need.filter((n,k)=>n===c&&!this.fl[k]).length>this.inSystem(c));if(opts.length){this.spawn=2.4;this.boxes.push({id:++this.bid,x:RK_BELT.x0,c:opts[Math.floor(Math.random()*opts.length)]});}else this.spawn=.6;}
      for(const b of this.boxes){b.x+=55*dt;if(b.x>RK_BELT.x1)b.x=RK_BELT.x0;}
      for(const p of players){const r=this.role(p);
        if(r===2&&p.in.act&&kdOn(p,RK_PUMP,125)){const n=players.filter(q=>this.role(q)===2&&q.in.act&&kdOn(q,RK_PUMP,125)).length;this.fuel=Math.min(1,this.fuel+dt/7*(1+.5*(n-1))/n);if(Math.random()<dt*12)fx({x:RK_PUMP.x+rnd(-14,14),y:RK_PUMP.y-50,vy:-90,life:.5,size:4,col:'#7ee081'});}
        if(!p.in.pressed)continue;
        if(r===0){if(!p.item){const b=this.boxes.filter(b=>dist(p.x,p.y,b.x,RK_BELT.y)<=100).sort((a,c)=>dist(p.x,p.y,a.x,RK_BELT.y)-dist(p.x,p.y,c.x,RK_BELT.y))[0];
            if(b){this.boxes.splice(this.boxes.indexOf(b),1);p.item={c:b.c,sorted:false};sfx('pick');}else say(p,'arrow',1);}
          else{const bn=RK_BINS.map((q,k)=>({q,k})).filter(o=>kdOn(p,o.q,100)).sort((a,b)=>near(p,a.q)-near(p,b.q))[0];
            if(bn&&bn.k===p.item.c){this.bins[bn.k]++;p.item=null;sfx('place');burst(bn.q.x,bn.q.y-20,10,{col:RK_COL[bn.k],speed:120});}else if(bn){sfx('oops');popText('other colour!',p.x,p.y-100,'#fff',18);}else say(p,'arrow',1);}}
        else if(r===1){if(!p.item){const bn=RK_BINS.map((q,k)=>({q,k})).filter(o=>kdOn(p,o.q,100)).sort((a,b)=>near(p,a.q)-near(p,b.q))[0];
            if(bn&&this.bins[bn.k]>0&&this.want(bn.k)>0){this.bins[bn.k]--;p.item={c:bn.k,sorted:true};sfx('pick');}else if(bn&&this.bins[bn.k]>0){sfx('oops');popText('rocket does not need this',p.x,p.y-100,'#fff',16);}else say(p,'arrow',1);}
          else if(kdOn(p,RK_ROCK,150)){const k=this.need.findIndex((n,i)=>n===p.item.c&&!this.fl[i]);if(k>=0){this.fl[k]=1;p.item=null;sfx('place');burst(RK_ROCK.x,RK_ROCK.y-60+k*10,14,{col:RK_COL[this.need[k]],speed:150,add:true});}else{sfx('oops');}}
          else say(p,'arrow',1);}
      }
      if(this.loaded()>=6&&this.fuel>=1&&this.count<0){this.count=3.4;sfx('siren');}
    }
    if(this.count>=0&&!this.won){this.count-=dt;if(this.count<=0){this.count=-1;this.lift=.001;winNow(this);}}
    if(this.lift>0)this.lift+=dt;
    // everybody blasts off: during the countdown every robot climbs aboard (walks to its own spot at the foot of the rocket), then rides up with it
    players.forEach((p,k)=>{if(this.count>=0||this.lift>0){const n=players.length,tx=RK_ROCK.x+(k-(n-1)/2)*Math.min(46,200/n),ty=RK_ROCK.y+78;p.item=null;p.in={mx:0,my:0,act:false,pressed:false};
      if(this.lift>0){p.x=tx;p.y=ty-Math.pow(this.lift,2)*220;p.vx=p.vy=0;p.riding=true;}else{const d=dist(p.x,p.y,tx,ty);if(d>6){const sp=Math.min(d,300*dt);p.x+=(tx-p.x)/d*sp;p.y+=(ty-p.y)/d*sp;p.moving=true;}else p.moving=false;}}});
    for(const p of players){if(this.won||this.count>=0)pgQuiet(p);if(this.count<0&&this.lift<=0)pgMove(p,dt,p.item?215:235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won||this.count>=0)return I;
    if(r===0){if(!p.item){const b=this.boxes.sort((a,c)=>dist(p.x,p.y,a.x,RK_BELT.y)-dist(p.x,p.y,c.x,RK_BELT.y))[0];if(b){if(K.goto(b.x,RK_BELT.y+80,18)||dist(p.x,p.y,b.x,RK_BELT.y)<=85)K.press(.35);}else K.goto(300,300,30);}
      else{const q=RK_BINS[p.item.c];if(K.goto(q.x,q.y+70,14)||kdOn(p,q,90))K.press(.4);}}
    else if(r===1){if(!p.item){const k=[0,1,2].find(c=>this.bins[c]>0&&this.want(c)>0);if(k!==undefined){const q=RK_BINS[k];if(K.goto(q.x,q.y+70,14)||kdOn(p,q,90))K.press(.4);}else K.goto(420,590,30);}
      else{if(K.goto(RK_ROCK.x-110,RK_ROCK.y+60,16)||kdOn(p,RK_ROCK,140))K.press(.4);}}
    else{if(K.goto(RK_PUMP.x-30,RK_PUMP.y+50,14)||kdOn(p,RK_PUMP,110)){if(this.fuel<1)K.hold();}}
    return I;},
  box(c,x,y,s){if(ks('kit_rocket',3+c,x,y,0,{w:46*s,mid:true}))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);rrect(-18,-18,36,36,6,RK_COL[c],'#243050',3);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(-14,-14,28,7);ctx.fillStyle='#fff';ctx.fillRect(-4,-18,8,36);ctx.restore();},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    rrect(RK_BELT.x0-10,RK_BELT.y-96,160,34,17,RK_C[0],'rgba(18,24,52,.85)',3);txt('BELT',RK_BELT.x0+70,RK_BELT.y-72,16,'#fff');
    for(const b of this.boxes)this.box(b.c,b.x,RK_BELT.y,1);
    RK_BINS.forEach((q,k)=>{shadowEll(q.x,q.y+34,60,13,.3);if(!ks('kit_rocket',8+k,q.x,q.y+42,0,{w:118})){rrect(q.x-52,q.y-34,104,70,12,'#dfe6f5','#243050',3);ctx.fillStyle=RK_COL[k];ctx.fillRect(q.x-44,q.y-26,88,12);}txt(this.bins[k]+'',q.x,q.y+22,28,'#243050');for(let i=0;i<Math.min(3,this.bins[k]);i++)this.box(k,q.x-30+i*30,q.y-44,.6);});
    ks('kit_rocket',11,RK_ROCK.x,RK_ROCK.y+132,0,{w:240});   // launch pad
    // rocket
    const lift=this.lift>0?Math.pow(this.lift,2)*220:0,rx=RK_ROCK.x+(this.count>=0?Math.sin(t*60)*2:0),ry=RK_ROCK.y-lift;
    if(this.lift>0||this.count>=0)glow(rx,ry+130,110,'#ffb347',.7);
    ctx.save();ctx.translate(rx,ry);ctx.strokeStyle='#243050';ctx.lineWidth=4;ctx.fillStyle='#f4f7ff';ctx.beginPath();ctx.moveTo(0,-170);ctx.quadraticCurveTo(80,-90,66,110);ctx.lineTo(-66,110);ctx.quadraticCurveTo(-80,-90,0,-170);ctx.fill();ctx.stroke();
    ctx.fillStyle='#4dabf7';ctx.beginPath();ctx.moveTo(0,-170);ctx.quadraticCurveTo(40,-140,52,-100);ctx.lineTo(-52,-100);ctx.quadraticCurveTo(-40,-140,0,-170);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd23f';for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(d*66,40);ctx.lineTo(d*110,120);ctx.lineTo(d*66,110);ctx.closePath();ctx.fill();ctx.stroke();}
    for(let k=0;k<6;k++){const wx=(k%2?24:-24),wy=-70+Math.floor(k/2)*52;ctx.fillStyle=this.fl[k]?RK_COL[this.need[k]]:'rgba(20,34,70,.8)';ctx.strokeStyle=RK_COL[this.need[k]];ctx.lineWidth=this.fl[k]?3:5;ctx.beginPath();ctx.arc(wx,wy,19,0,7);ctx.fill();ctx.stroke();if(this.fl[k]){ctx.fillStyle='#fff';ctx.fillRect(wx-8,wy-3,16,6);}}
    ctx.restore();
    // fuel pump
    shadowEll(RK_PUMP.x,RK_PUMP.y+36,50,12,.3);if(ks('kit_rocket',6,RK_PUMP.x,RK_PUMP.y+46,0,{w:88}))kdBar(RK_PUMP.x-44,RK_PUMP.y-80,88,14,this.fuel,'#7ee081');else{rrect(RK_PUMP.x-34,RK_PUMP.y-56,68,96,14,'#dfe6f5','#243050',3);rrect(RK_PUMP.x-22,RK_PUMP.y-44,44,60,8,'#101830');const fh=56*this.fuel;if(fh>0)rrect(RK_PUMP.x-20,RK_PUMP.y+14-fh,40,fh,6,'#7ee081');}txt('FUEL',RK_PUMP.x,RK_PUMP.y+64,16,'#fff');
    const dr=players.map(p=>({y:p.y,p}));dr.sort((a,b)=>a.y-b.y).forEach(({p})=>{const r=this.role(p),h=70;drawBot(p,p.x,p.y,h,p.riding?'cheer':p.item?'catch':(p.moving?'run':'idle'),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===1?'hardhat':null});
      if(p.item){this.box(p.item.c,p.x,p.y-h-18+Math.sin(t*6)*2,.9);}drawTag(p,p.x,p.y-h-(p.item?48:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],RK_N[r]);});
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-126));
    if(this.count>=0)txt(String(Math.max(1,Math.ceil(this.count))),W/2,340,150,'#ffd23f');
    pgHud('ROCKET',6,this.loaded(),i=>RK_COL[this.need[i]]);tipBar(this,'Sorter: grab a box from the belt, put it in the bin of its colour · Stacker: bring boxes to the rocket windows · Fueler: HOLD at the pump',24);
    if(this.won)winOverlay(this,'BLAST OFF!','The rescue rocket is on its way!',200);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#2b3a63';ctx.fillRect(x,y,w,h);for(let i=0;i<30;i++){ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(x+(i*67)%w,y+(i*41)%h,2,2);}
    const rx=x+w*.7,ry=y+h*.55+Math.sin(t*2)*3;ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillStyle='#f4f7ff';ctx.beginPath();ctx.moveTo(rx,ry-h*.4);ctx.quadraticCurveTo(rx+h*.2,ry-h*.2,rx+h*.16,ry+h*.28);ctx.lineTo(rx-h*.16,ry+h*.28);ctx.quadraticCurveTo(rx-h*.2,ry-h*.2,rx,ry-h*.4);ctx.fill();ctx.stroke();ctx.fillStyle='#4dabf7';ctx.beginPath();ctx.arc(rx,ry-h*.1,h*.07,0,7);ctx.fill();ctx.stroke();glow(rx,ry+h*.35,50,'#ffb347',.8);
    for(let i=0;i<3;i++){const bx=x+w*(.1+i*.14),by=y+h*.7;rrect(bx,by,h*.18,h*.18,4,RK_COL[i],'#243050',2.5);}ctx.restore();}
};
