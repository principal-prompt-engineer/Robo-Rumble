/* ===== ANIMAL TAXI =====  One big taxi, three pedals. Stand on the LEFT pedal and HOLD to turn left, on the RIGHT pedal and HOLD to turn right, on the GAS pedal and HOLD to go (let go and the taxi slows down).
   Drive to each animal, then to its home. Five animals get a lift. Bumping into the edge is harmless. Helper robots work the pedals nobody stands on. */
const TX_PADS=[{x:300,y:608,c:'#4dabf7',n:'LEFT'},{x:640,y:608,c:'#51cf66',n:'GAS'},{x:980,y:608,c:'#ffd43b',n:'RIGHT'}],TX_MAP=[40,100,W-40,525],TX_NAMES=['cat','dog','rabbit','bear','duck'];
const TaxiGame={id:'taxi',name:'Animal Taxi',color:'#ffd43b',
  blurb:'Drive the animal taxi together! One robot turns left, one turns right and one pushes the gas. Pick up each animal and take it home. Five animals need a lift.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.bus={x:300,y:330,a:0,v:0};this.k=0;this.ride=false;this.nDone=0;this.order=[0,1,2,3,4].sort(()=>Math.random()-.5);this.newLeg();this.hold=[false,false,false];
    players.forEach((p,k)=>{p.x=TX_PADS[k%3].x+(k>2?(k-2)*50:0);p.y=TX_PADS[k%3].y-(k>2?20:0);p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.kl=undefined;});},
  progress(){return this.nDone+'/5 animals'+(this.won?' WON':'');},
  spot(avoid){let q,n=0;do{q={x:rnd(TX_MAP[0]+90,TX_MAP[2]-90),y:rnd(TX_MAP[1]+80,TX_MAP[3]-70)};n++;}while(avoid&&n<40&&dist(q.x,q.y,avoid.x,avoid.y)<380);return q;},
  newLeg(){this.pick=this.spot(this.bus);this.home=this.spot(this.pick);this.ride=false;},
  target(){return this.ride?this.home:this.pick;},
  makeLayer(){return layerOf((g,rng)=>{grassLayer(g,rng,'#a8e08a','#8fd078');for(const y of [200,420]){g.fillStyle='#d9d2c3';g.fillRect(0,y-36,W,72);}for(const x of [260,640,1020]){g.fillStyle='#d9d2c3';g.fillRect(x-36,100,72,445);}
    g.fillStyle='#5bb8ea';g.beginPath();g.ellipse(835,490,75,30,0,0,7);g.fill();g.fillStyle='#e8f7ff';g.beginPath();g.ellipse(815,483,28,6,0,0,7);g.fill();
    [[60,268],[165,268],[345,268],[450,262],[555,268],[725,262],[935,268],[1095,268],[1200,262],[70,480],[170,485],[350,480],[540,485],[1110,480],[1210,488],[345,118],[555,122],[725,118],[935,122]].forEach(([x,y],i)=>{const wall=['#ffd9a8','#ffc2d1','#c6e5ff','#fff2a8','#d9c8ff'][i%5],roof=['#e8593f','#4a78c2','#8a5a3c','#3c9d6b'][i%4];
      g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-32,y+40,72,10);g.fillStyle=wall;g.fillRect(x-34,y,68,44);g.fillStyle=roof;g.beginPath();g.moveTo(x-42,y+3);g.lineTo(x,y-30);g.lineTo(x+42,y+3);g.fill();g.fillStyle='#7a4a2a';g.fillRect(x-8,y+20,16,24);g.fillStyle='#8fd8ff';g.fillRect(x-28,y+11,14,13);g.fillRect(x+14,y+11,14,13);});
    for(let i=0;i<70;i++){g.fillStyle=['#fff','#ff8fb0','#ffd23f'][i%3];g.beginPath();g.arc((i*197)%W,105+(i*83)%430,3,0,7);g.fill();}
    g.fillStyle='#8a94a8';for(const y of [200,420])g.fillRect(0,y-24,W,48);for(const x of [260,640,1020])g.fillRect(x-24,100,48,445);g.fillStyle='rgba(255,255,255,.7)';for(const y of [200,420])for(let x=10;x<W;x+=50)g.fillRect(x,y-3,26,6);for(const x of [260,640,1020])for(let y=106;y<545;y+=50)g.fillRect(x-3,y,6,26);
    for(const [x,y,s] of [[110,130,1],[450,120,1],[820,120,1],[1180,130,1],[830,320,1],[440,510,1]])treeAt(g,x,y+30,s);
    g.fillStyle='#2b3350';g.fillRect(0,540,W,H-540);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(0,536,W,6);});},
  update(dt){this.t+=dt;pgTick(dt);const b=this.bus;
    this.hold=TX_PADS.map(q=>players.some(p=>p.in.act&&kdOn(p,q,100)));
    if(!this.won){const [L,G,R]=this.hold;b.v=G?Math.min(170,b.v+130*dt):Math.max(0,b.v-220*dt);const turn=(R?1:0)-(L?1:0);b.a+=turn*1.9*dt*clamp(b.v/60,.3,1);
      b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt;if(b.x<TX_MAP[0]+30||b.x>TX_MAP[2]-30||b.y<TX_MAP[1]+24||b.y>TX_MAP[3]-24){b.x=clamp(b.x,TX_MAP[0]+30,TX_MAP[2]-30);b.y=clamp(b.y,TX_MAP[1]+24,TX_MAP[3]-24);b.v*=.5;}
      if(b.v>30&&Math.random()<dt*12)fx({x:b.x-Math.cos(b.a)*44,y:b.y-Math.sin(b.a)*44,vy:-20,life:.5,size:8,col:'rgba(255,255,255,.5)',k:'smoke',grow:12});
      const T=this.target();if(dist(b.x,b.y,T.x,T.y)<(this.ride?85:80)){if(!this.ride){this.ride=true;sfx('pick');burst(T.x,T.y-20,14,{col:'#fff',speed:140,add:true});}
        else{this.happy={x:T.x,y:T.y,t:0,type:this.order[this.k%5]};this.nDone++;this.k++;sfx('good');confetti(T.x,T.y-30,14);if(this.nDone>=5)winNow(this);else this.newLeg();}}}
    for(const p of players){if(this.won)pgQuiet(p);movePlayer(p,dt,235,null,[56,560,W-56,H-30]);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const k=kdLane(p,TX_PADS,100),pad=TX_PADS[k];K.goto(pad.x+(p.i>2?(p.i%2?36:-36):0),pad.y+8,12);
    if(kdOn(p,pad,100)){const b=this.bus,T=this.target();let d=Math.atan2(T.y-b.y,T.x-b.x)-b.a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const far=dist(b.x,b.y,T.x,T.y);
      if(k===0&&d<-.1)K.hold();if(k===2&&d>.1)K.hold();if(k===1&&Math.abs(d)<1.1&&(far>110||Math.abs(d)<.35))K.hold();}
    return I;},
  taxi(b){if(ks('kit_taxi',0,b.x,b.y,0,{w:116,mid:true,rot:b.a})){if(this.ride)kdAnimal(this.order[this.k%5],b.x,b.y-8,.7);return;}ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);ctx.fillStyle='rgba(10,18,40,.25)';ctx.beginPath();ctx.ellipse(4,8,52,28,0,0,7);ctx.fill();
    ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.fillStyle='#ffd43b';rr(-48,-26,96,52,16);ctx.fill();ctx.stroke();ctx.fillStyle='#fff3a0';rr(-34,-20,40,40,10);ctx.fill();ctx.fillStyle='#9bd8ff';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;rr(12,-19,24,38,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#243050';for(const [x,y] of [[-30,-28],[30,-28],[-30,28],[30,28]]){ctx.fillRect(x-9,y-4,18,8);}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(46,-14,5,0,7);ctx.arc(46,14,5,0,7);ctx.fill();
    ctx.fillStyle='#243050';ctx.fillRect(-12,-5,4,10);ctx.restore();if(this.ride)kdAnimal(this.order[this.k%5],b.x,b.y-8,.7);},
  draw(){const t=animClock,b=this.bus;ctx.drawImage(this.layer,0,0);
    const an=this.order[this.k%5],P=this.pick,Hm=this.home;
    if(!this.ride){glow(P.x,P.y,60,'#ffe066',.5+.2*Math.sin(t*5));shadowEll(P.x,P.y+18,22,7,.25);kdAnimal(an,P.x,P.y-4+Math.sin(t*5)*4,1.3);txt('!',P.x+30,P.y-30,34,'#ff4d4d');}
    else{shadowEll(Hm.x+6,Hm.y+34,60,12,.25);if(!ks('kit_taxi',1+(this.k%5),Hm.x,Hm.y+40,126)){ctx.fillStyle='#ffd9c2';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(Hm.x-46,Hm.y-22,92,58,8);ctx.fill();ctx.stroke();ctx.fillStyle='#d9714f';ctx.beginPath();ctx.moveTo(Hm.x-58,Hm.y-20);ctx.lineTo(Hm.x,Hm.y-66);ctx.lineTo(Hm.x+58,Hm.y-20);ctx.closePath();ctx.fill();ctx.stroke();}kdAnimal(an,Hm.x,Hm.y+8,.8);ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(Hm.x+44,Hm.y-60);ctx.lineTo(Hm.x+44,Hm.y-112);ctx.stroke();ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(Hm.x+44,Hm.y-112);ctx.lineTo(Hm.x+78,Hm.y-98);ctx.lineTo(Hm.x+44,Hm.y-84);ctx.fill();glow(Hm.x,Hm.y,70,'#9bffb0',.45+.2*Math.sin(t*5));}
    if(this.happy){this.happy.t+=1/60;const hp=this.happy;if(hp.t<2){kdAnimal(hp.type,hp.x,hp.y-Math.abs(Math.sin(hp.t*7))*16,1.5,true);}}
    this.taxi(b);fxDraw();
    // the cabin: three pedals
    TX_PADS.forEach((q,k)=>{kdPad(q.x,q.y,58,q.c,'',this.hold[k]);const s=k===0?-1:(k===2?1:0);ctx.save();ctx.translate(q.x,q.y-2);ctx.fillStyle=this.hold[k]?'#fff':q.c;if(s){ctx.beginPath();ctx.moveTo(s*26,0);ctx.lineTo(s*2,-24);ctx.lineTo(s*2,-10);ctx.lineTo(-s*24,-10);ctx.lineTo(-s*24,10);ctx.lineTo(s*2,10);ctx.lineTo(s*2,24);ctx.closePath();ctx.fill();}else{ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(24,4);ctx.lineTo(8,4);ctx.lineTo(8,24);ctx.lineTo(-8,24);ctx.lineTo(-8,4);ctx.lineTo(-24,4);ctx.closePath();ctx.fill();}ctx.restore();
      txt(q.n,q.x,q.y-70,17,'#fff');});
    const L=players.slice().sort((a,b)=>a.y-b.y);for(const p of L){drawBot(p,p.x,p.y,66,p.in.act&&TX_PADS.some(q=>kdOn(p,q,100))?'cheer':(p.moving?'run':'idle'),p.face,{bob:p.moving?Math.sin(t*10+p.i)*2:0});drawTag(p,p.x,p.y-90,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'');}
    for(const p of players)drawSay(p,p.x,p.y-112);
    pgHud('ANIMALS HOME',5,this.nDone,i=>KD_PAL[i]);tipBar(this,'Stand on a pedal and HOLD the button: LEFT turns left, RIGHT turns right, GAS goes. Pick up the animal, then take it home!',26);
    if(this.won)winOverlay(this,'EVERYBODY IS HOME!','Super taxi team!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#a8e08a';ctx.fillRect(x,y,w,h);ctx.fillStyle='#8a94a8';ctx.fillRect(x,y+h*.55,w,h*.22);ctx.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<8;i++)ctx.fillRect(x+i*w/8+6,y+h*.65,w/16,4);
    ctx.save();ctx.translate(x+w*.45,y+h*.66);ctx.rotate(-.12);ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillStyle='#ffd43b';rr(-h*.2,-h*.1,h*.4,h*.2,8);ctx.fill();ctx.stroke();ctx.fillStyle='#9bd8ff';rr(h*.04,-h*.08,h*.1,h*.16,4);ctx.fill();ctx.stroke();ctx.restore();
    kdAnimal(0,x+w*.78,y+h*.3,h/270*2.2);kdAnimal(2,x+w*.2,y+h*.3,h/270*2.2);ctx.restore();}
};
