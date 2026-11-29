/* ===== PLAYGROUND 12: CAPTURE THE FLAG =====  sneak past the two guard dogs, grab the flags (press the button next to one) and bring all three home. A guard that touches you only makes you dizzy and the flag goes back. */
const CF_Y=[215,400,585],CF_X=1160,CF_BASE=[56,108,260,H-80];
const FlagGame={id:'flag',name:'Capture the Flag',color:'#4dabf7',group:'play',
  blurb:'Sneak past the guard dogs, grab the flags and carry them home to your base. If a guard touches you, the flag goes back. Bring all three!',
  init(){this.t=0;this.won=false;this.winT=0;
    this.layer=layerOf((g,rng)=>{grassLayer(g,rng,'#a5df8c','#80c870');zoneRect(g,CF_BASE,'#4dabf7');zoneRect(g,[1040,108,W-56,H-80],'#ff6b6b');for(const [x,y] of [[400,160],[400,640],[70,650],[1216,150]])treeAt(g,x,y,1);});
    this.flags=CF_Y.map((y,i)=>({x:CF_X,y,ox:CF_X,oy:y,home:false,by:-1,hx:150,hy:y}));this.home=0;
    this.gd=[pgNpc(6,'#8d6e63',720,400),pgNpc(7,'#6d4c41',960,400)];this.gph=[0,Math.PI];this.gt=0;
    players.forEach((p,k)=>{p.x=120+(k%2)*60;p.y=300+Math.floor(k/2)*70+(k%2)*40;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.carry=-1;});this.moveGuards(0);},
  moveGuards(dt){this.gt+=dt;this.gd.forEach((g,i)=>{const y=400+Math.sin(this.gt*.72+this.gph[i])*235;g.face=Math.cos(this.gt*.72+this.gph[i])>0?1:-1;g.moving=true;g.y=y;});},
  progress(){return this.home+'/3 flags'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);if(!this.won)this.moveGuards(dt);
    for(const p of players){if(p.stun>0||this.won)pgQuiet(p);pgMove(p,dt,p.carry>=0?195:235);}
    if(!this.won){
      for(const p of players){
        if(p.carry<0&&p.stun<=0&&p.in.pressed)for(const f of this.flags)if(!f.home&&f.by<0&&dist(p.x,p.y,f.x,f.y)<66){f.by=p.i;p.carry=this.flags.indexOf(f);sfx('good');break;}
        if(p.carry>=0){const f=this.flags[p.carry];f.x=p.x;f.y=p.y-70;if(p.x<CF_BASE[2]-20){f.home=true;f.by=-1;f.x=f.hx;f.y=f.hy;p.carry=-1;this.home++;sfx('win');confetti(f.x,f.y,18);if(this.home>=3)winNow(this);}}
        if(p.stun<=0)for(const g of this.gd)if(dist(p.x,p.y,g.x,g.y)<48){p.stun=1.4;p.vx=p.vy=0;p.x-=60;sfx('oops');say(p,'hand',1.4);if(p.carry>=0){const f=this.flags[p.carry];f.by=-1;f.x=f.ox;f.y=f.oy;p.carry=-1;}break;}}
    }
    winTick(this,dt);},
  danger(x,y,r){return this.gd.some(g=>dist(x,y,g.x,g.y)<r);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||p.stun>0)return I;
    let tx,ty;
    if(p.carry>=0){tx=130;ty=this.flags[p.carry].oy;}
    else{const av=this.flags.filter(f=>!f.home&&f.by<0),bots=players.filter(q=>q.bot&&q.carry<0),idx=Math.max(0,bots.indexOf(p));if(!av.length){tx=150;ty=400+(p.i%3-1)*50;}else{const f=av[idx%av.length];tx=f.x;ty=f.y;if(dist(p.x,p.y,f.x,f.y)<56)K.press(.3);}}
    const g=this.gd.sort?this.gd.slice().sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0]:null;
    if(g&&dist(p.x,p.y,g.x,g.y)<110){const d=dist(p.x,p.y,g.x,g.y)||1;I.mx=(p.x-g.x)/d;I.my=(p.y-g.y)/d;return I;}
    const d=dist(p.x,p.y,tx,ty);if(d<10)return I;const dx=(tx-p.x)/d,dy=(ty-p.y)/d;
    if(this.danger(p.x+dx*85,p.y+dy*85,100)&&p.x>CF_BASE[2]&&p.x<1040)return I;                 // a guard is where I am heading: wait for it to pass
    I.mx=dx;I.my=dy;return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);txt('YOUR BASE',158,134,20,'rgba(255,255,255,.9)');txt('FLAG FIELD',1150,134,20,'rgba(255,255,255,.9)');
    for(const f of this.flags){const x=f.x,y=f.y;ctx.fillStyle='#fff';ctx.fillRect(x-3,y-60,6,64);ctx.fillStyle=f.home?'#40d96b':'#ff4d4d';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+3,y-60);ctx.lineTo(x+46,y-46+Math.sin(animClock*5+y)*3);ctx.lineTo(x+3,y-30);ctx.closePath();ctx.fill();ctx.stroke();}
    const L=[];for(const g of this.gd)L.push({y:g.y,f:()=>{drawBot(g,g.x,g.y,96,'power',g.face,{});pgEars(g.x,g.y-93,96,'#6d4c41');drawTag(g,g.x,g.y-122,'GUARD','');}});
    ctx.restore();ctx.save();for(const l of L)l.f();ctx.restore();
    ctx.save();pgPlayers(this,p=>p.carry>=0?'catch':(p.moving?'run':'idle'));ctx.restore();
    pgHud('FLAGS HOME',3,this.home,()=>'#40d96b');tipBar(this,'Walk up to a flag and press the button to pick it up, then carry it home to the blue base. Watch the guard dogs: wait until they walk past!',22);
    if(this.won)winOverlay(this,'ALL THE FLAGS!','What sneaky teamwork!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#a5df8c');g.addColorStop(1,'#80c870');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='rgba(77,171,247,.25)';ctx.fillRect(x,y,w*.2,h);ctx.fillStyle='rgba(255,107,107,.25)';ctx.fillRect(x+w*.8,y,w*.2,h);
    for(const fy of [.25,.55,.85]){const fx=x+w*.88,yy=y+h*fy;ctx.fillStyle='#fff';ctx.fillRect(fx-2,yy-h*.2,4,h*.2);ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.moveTo(fx+2,yy-h*.2);ctx.lineTo(fx+h*.14,yy-h*.15);ctx.lineTo(fx+2,yy-h*.1);ctx.fill();}
    const s=h/270*1.5;for(let i=0;i<2;i++){const gx=x+w*(.45+i*.15),gy=y+h*(.5+Math.sin(t*1.4+i*3)*.28);ctx.fillStyle='#6d4c41';rr(gx-18*s,gy-40*s,36*s,44*s,12);ctx.fill();}
    ctx.fillStyle=PG_C[1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(x+w*.12-16*s,y+h*.6-40*s,32*s,44*s,10);ctx.fill();ctx.stroke();ctx.restore();}
};
/* ===== PLAYGROUND 13: DODGE BALL =====  two Ball Bots throw balls at you: DODGE them, or HOLD the button to CATCH one, then press to throw it back! Three hits on each Ball Bot wins. Getting hit only makes you dizzy for a moment. */
const DB_B=[56,300,W-56,H-80],DB_HP=3;
const DodgeGame={id:'dodge',name:'Dodge Ball',color:'#ff6b6b',group:'play',
  blurb:'Two Ball Bots throw balls at you! Dodge them, or HOLD the button to catch one and press to throw it back. Three hits on each Ball Bot and you win!',
  init(){this.t=0;this.won=false;this.winT=0;
    this.layer=layerOf((g,rng)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#d9b27c');gr.addColorStop(1,'#c99b5f');g.fillStyle=gr;g.fillRect(0,0,W,H);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=6;g.strokeRect(50,290,W-100,H-360);g.beginPath();g.moveTo(W/2,290);g.lineTo(W/2,H-70);g.stroke();g.beginPath();g.arc(W/2,(290+H-70)/2,70,0,7);g.stroke();for(let i=0;i<500;i++){g.fillStyle='rgba(90,60,20,.06)';g.fillRect(rng()*W,rng()*H,3,3);}});
    this.th=[{x:320,y:190,hp:DB_HP,hit:0,cd:1.2,o:0,p:pgNpc(6,'#ff6b6b')},{x:960,y:190,hp:DB_HP,hit:0,cd:2.2,o:2,p:pgNpc(7,'#ff922b')}];this.balls=[];this.bid=0;
    players.forEach((p,k)=>{const h=pgHome(k,players.length,560);p.x=h.x;p.y=h.y;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.ball=null;p.cd=0;});},
  progress(){return this.th.map(t=>t.hp).join('/')+' hp'+(this.won?' WON':'');},
  alive(){return this.th.filter(t=>t.hp>0);},
  update(dt){this.t+=dt;pgTick(dt);
    for(const t of this.th){t.hit=Math.max(0,t.hit-dt);t.x=(t.o?960:320)+Math.sin(this.t*.8+t.o)*140;t.p.x=t.x;t.p.y=t.y;
      if(t.hp>0&&!this.won){t.cd-=dt;if(t.cd<=0){t.cd=rnd(2,2.8);const q=players[Math.floor(Math.random()*players.length)],d=dist(t.x,t.y,q.x,q.y)||1;this.balls.push({id:this.bid++,x:t.x,y:t.y+30,vx:(q.x-t.x)/d*300,vy:(q.y-t.y)/d*300,st:'fly',life:5});sfx('pass');}}}
    for(const p of players){p.cd-=dt;const brace=p.in.act&&!p.ball;if(this.won||p.stun>0)pgQuiet(p);movePlayer(p,dt,brace?150:235,null,DB_B);}
    for(const b of this.balls){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.st==='roll'){b.vx*=.94;b.vy*=.94;}
      if(b.st==='held')continue;
      if(b.st==='fly')for(const p of players){const d=dist(b.x,b.y,p.x,p.y-30);
        if(p.stun<=0&&p.in.act&&!p.ball&&d<66&&p.cd<=0){p.ball=b;b.st='held';sfx('good');popText('caught!',p.x,p.y-110,'#fff',24);break;}
        if(p.stun<=0&&d<30){p.stun=1.3;b.st='roll';b.vx*=.2;b.vy*=.2;b.life=Math.min(b.life,.8);sfx('oops');say(p,'hand',1.3);if(p.ball){p.ball.st='roll';p.ball=null;}break;}}
      if(b.st==='thrown')for(const t of this.th)if(t.hp>0&&dist(b.x,b.y,t.x,t.y-40)<48){t.hp--;t.hit=.7;b.life=0;sfx('good');popText('BONK!',t.x,t.y-130,'#fff',34);burst(t.x,t.y-40,18,{col:'#ffd23f',speed:200,add:true});if(!this.alive().length)winNow(this);break;}
      if(b.x<-40||b.x>W+40||b.y<-40||b.y>H+40)b.life=0;}
    this.balls=this.balls.filter(b=>b.life>0||b.st==='held');
    if(!this.won)for(const p of players){if(p.stun>0&&p.ball){p.ball.st='roll';p.ball=null;}
      if(p.ball&&p.in.pressed){const t=this.alive().sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(t){const b=p.ball,d=dist(p.x,p.y-60,t.x,t.y-40)||1;b.st='thrown';b.x=p.x;b.y=p.y-60;b.vx=(t.x-b.x)/d*520;b.vy=(t.y-40-b.y)/d*520;b.life=3;p.ball=null;p.cd=.5;sfx('pass');}}}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||p.stun>0)return I;
    if(p.ball){K.press(.25);return I;}
    let thr=null,tm=9;for(const b of this.balls){if(b.st!=='fly')continue;const rx=b.x-p.x,ry=b.y-(p.y-30),v2=b.vx*b.vx+b.vy*b.vy||1,tt=-(rx*b.vx+ry*b.vy)/v2;if(tt<0||tt>1.3)continue;const cx=rx+b.vx*tt,cy=ry+b.vy*tt;if(Math.hypot(cx,cy)<85&&tt<tm){tm=tt;thr=b;}}
    if(thr){if(thr.catchIt===undefined)thr.catchIt=Math.random()<.75;const d=dist(thr.x,thr.y,p.x,p.y-30);
      if(thr.catchIt){if(d<150)I.act=true;if(d>=150){const nx=thr.vx,ny=thr.vy,m=Math.hypot(nx,ny)||1;I.mx=(thr.x+thr.vx*tm-p.x)/90*.0;}return I;}
      const m=Math.hypot(thr.vx,thr.vy)||1,px=-thr.vy/m,py=thr.vx/m,s=((p.x-thr.x)*px+(p.y-thr.y)*py)>=0?1:-1;I.mx=px*s;I.my=py*s;return I;}
    const h=pgHome(p.i,players.length,560);K.goto(h.x,h.y,25);return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    for(const t of this.th){const out=t.hp<=0;ctx.save();if(t.hit>0)ctx.translate(Math.sin(animClock*60)*5,0);drawBot(t.p,t.x,t.y,110,out?'think':'power',1,{squash:t.hit>0?1.12:1});ctx.restore();
      if(out)txt('dizzy!',t.x,t.y-120,22,'#fff');else{for(let i=0;i<DB_HP;i++)star(t.x+(i-1)*30,t.y-132,12,0,i<t.hp?'#ff4d4d':'rgba(255,255,255,.3)','#243050');drawTag(t.p,t.x,t.y-160,'BALL BOT','');}}
    const L=[];for(const b of this.balls)if(b.st!=='held')L.push(b);
    for(const b of L){shadowEll(b.x,b.y+34,15,6,.25);ctx.fillStyle=b.st==='thrown'?'#40d96b':'#ff4d4d';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,16,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(b.x-5,b.y-5,5,0,7);ctx.fill();}
    pgPlayers(this,p=>p.ball?'catch':(p.in.act?'catch':(p.moving?'run':'idle')));
    for(const p of players)if(p.ball){ctx.fillStyle='#40d96b';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x+p.face*18,p.y-60,16,0,7);ctx.fill();ctx.stroke();txt('press to THROW',p.x,p.y-150,16,'#fff');}
    ctx.restore();pgHud('BALL BOT HITS',DB_HP*2,DB_HP*2-this.th.reduce((s,t)=>s+t.hp,0),()=>'#ff6b6b');tipBar(this,'Dodge the red balls! Or HOLD the button as a ball arrives to catch it, then PRESS to throw it back at a Ball Bot. Three hits on each!',22);
    if(this.won)winOverlay(this,'BONK BONK!','The Ball Bots give up!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#d2a56d';ctx.fillRect(x,y,w,h);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=4;ctx.strokeRect(x+w*.05,y+h*.4,w*.9,h*.55);const s=h/270*1.3;
    for(let i=0;i<2;i++){const bx=x+w*(.28+i*.44),by=y+h*.3;ctx.fillStyle=i?'#ff922b':'#ff6b6b';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(bx-20*s,by-40*s,40*s,48*s,12);ctx.fill();ctx.stroke();}
    for(let i=0;i<3;i++){const f=((t*.8+i*.33)%1);ctx.fillStyle='#ff4d4d';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+w*(.28+i*.22)+Math.sin(i)*20,y+h*(.34+f*.5),14*s,0,7);ctx.fill();ctx.stroke();}
    ctx.fillStyle=PG_C[1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(x+w*.5-16*s,y+h*.88-40*s,32*s,44*s,10);ctx.fill();ctx.stroke();ctx.restore();}
};
/* ===== PLAYGROUND 14: SARDINES =====  one robot hides in a bush, everybody else counts and then searches (press the button next to a bush). When the sardine is found it is the next robot's turn to hide. Everybody hides once. */
const SD_BUSH=[[210,235],[480,215],[800,215],[1070,240],[150,470],[1130,470],[340,620],[960,620]];
const SardinesGame={id:'sardines',name:'Sardines',color:'#40d96b',group:'play',
  blurb:'One robot hides in a bush while the others count. Then everybody searches the bushes (press the button next to one)! Everybody gets a turn at hiding.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=layerOf((g,rng)=>{grassLayer(g,rng,'#9fdc86','#76bf68');for(const [x,y] of [[70,160],[1215,150],[64,660],[1216,664],[640,150],[640,650]])treeAt(g,x,y,1);});
    this.order=shuffle(players.map((_,i)=>i));this.r=0;this.searched=new Set();this.startRound();},
  startRound(){this.h=this.order[this.r];this.ph='count';this.pt=0;this.H=-1;this.searched=new Set();this.msg='';
    players.forEach((p,k)=>{const q=pgHome(k,players.length,400);p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.hid=false;p.tg=-1;});this.rustle=0;},
  hide(b){this.H=b;const p=players[this.h];p.hid=true;p.x=SD_BUSH[b][0];p.y=SD_BUSH[b][1]+16;this.pt=this.ph==='count'?Math.max(this.pt,7.5):this.pt;sfx('good');},
  nearBush(p,r){let b=-1,bd=1e9;SD_BUSH.forEach(([x,y],i)=>{const d=dist(p.x,p.y,x,y);if(d<bd){bd=d;b=i;}});return bd<=r?b:-1;},
  progress(){return this.r+'/'+players.length+' hid'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;this.rustle-=dt;const hp=players[this.h];
    for(const p of players){if(this.won||(p.i!==this.h&&this.ph==='count')||p.hid||this.ph==='found')pgQuiet(p);if(!p.hid)pgMove(p,dt,235);}
    if(!this.won){
      if(this.ph==='count'){if(this.H<0&&hp.in.pressed){const b=this.nearBush(hp,95);if(b>=0)this.hide(b);else say(hp,'arrow',1.2);}
        if(this.pt>=9){if(this.H<0){let b=this.nearBush(hp,1e9);this.hide(b);}this.ph='seek';this.pt=0;sfx('oops');}}
      else if(this.ph==='seek'){if(this.pt%3.2<dt)this.rustle=.5;
        for(const p of players){if(p.i===this.h||!p.in.pressed)continue;const b=this.nearBush(p,95);if(b<0){say(p,'arrow',1.1);continue;}
          if(b===this.H){this.ph='found';this.pt=0;hp.hid=false;sfx('win');confetti(hp.x,hp.y-50,24);popText('FOUND!',hp.x,hp.y-120,'#fff',44);this.msg=CNAMES[this.h]+' was hiding here!';break;}
          else if(!this.searched.has(b)){this.searched.add(b);sfx('oops');popText('empty',SD_BUSH[b][0],SD_BUSH[b][1]-60,'#fff',22);}}}
      else if(this.ph==='found'&&this.pt>=2){this.r++;if(this.r>=players.length)winNow(this);else this.startRound();}
    }
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||this.ph==='found')return I;
    if(p.i===this.h){if(this.ph==='count'&&this.H<0){if(p.pick===undefined||p.pickR!==this.r){p.pick=Math.floor(Math.random()*SD_BUSH.length);p.pickR=this.r;}const b=SD_BUSH[p.pick];if(K.goto(b[0],b[1]+10,30)||this.nearBush(p,80)===p.pick)K.press(.2);}return I;}
    if(this.ph!=='seek')return I;
    const taken=new Set(players.filter(q=>q.bot&&q.i<p.i&&q.tg>=0).map(q=>q.tg));let best=-1,bd=1e9;
    SD_BUSH.forEach(([x,y],i)=>{if(this.searched.has(i)||taken.has(i))return;const d=dist(p.x,p.y,x,y);if(d<bd){bd=d;best=i;}});
    if(best<0)best=SD_BUSH.findIndex((_,i)=>!this.searched.has(i));p.tg=best;
    if(best>=0){const b=SD_BUSH[best];if(K.goto(b[0],b[1]+30,36)||dist(p.x,p.y,b[0],b[1])<70)K.press(.35);}return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    SD_BUSH.forEach(([x,y],i)=>{const sh=this.ph==='seek'&&i===this.H&&this.rustle>0?Math.sin(animClock*50)*3:0;shadowEll(x,y+34,64,14,.25);
      for(const [dx,dy,r,c] of [[-30,6,34,'#2f8f4e'],[30,6,34,'#2f8f4e'],[0,-8,40,'#3fa95c'],[-14,-16,26,'#4fbf6a'],[16,-18,24,'#68d27d']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+dx+sh,y+dy,r,0,7);ctx.fill();}
      if(this.searched.has(i))txt('\u2715',x,y+8,34,'rgba(255,255,255,.8)');});
    const hp=players[this.h];pgPlayers(this,p=>p.i===this.h&&this.ph==='found'?'cheer':(p.moving?'run':'idle'),p=>p.i===this.h?'HIDER':'');
    if(this.ph==='count'){ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='#0b1530';ctx.fillRect(0,0,W,H);ctx.restore();ctx.save();const L=players.filter(p=>p.i===this.h&&!p.hid);for(const p of L){drawBot(p,p.x,p.y,70,'run',p.face,{});}ctx.restore();
      pgPanel(W/2-300,150,600,92,'rgba(14,22,48,.88)');txt(CNAMES[this.h]+' is hiding! Everyone else: eyes closed…',W/2,188,26,'#fff');txt(Math.max(0,Math.ceil(9-this.pt))+'',W/2,228,34,'#ffd23f');}
    ctx.restore();
    const msg=this.ph==='count'?(this.H<0?'HIDER: walk to a bush and press the button!':'Hidden! Get ready to seek…'):(this.ph==='seek'?'SEEKERS: walk next to a bush and press the button to search it!':this.msg);
    pgPanel(W/2-380,84,760,48,'rgba(14,22,48,.8)');txt(msg,W/2,116,22,'#fff');
    pgHud('HIDERS',players.length,this.r,i=>players[this.order[i]].color);tipBar(this,'One robot hides in a bush. Seekers: stand next to a bush and press the button to look inside. Watch for a wiggling bush!',22);
    if(this.won)winOverlay(this,'EVERYBODY HID!','Great hiding and finding!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#9fdc86');g.addColorStop(1,'#76bf68');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    for(const [bx,by,k] of [[.25,.62,1],[.55,.5,1.15],[.82,.66,.9]]){const cx=x+w*bx,cy=y+h*by,r=h*.13*k;for(const [dx,dy,rr_,c] of [[-1,.2,1,'#2f8f4e'],[1,.2,1,'#2f8f4e'],[0,-.2,1.15,'#3fa95c'],[-.4,-.45,.8,'#4fbf6a'],[.45,-.5,.75,'#68d27d']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(cx+dx*r*.9,cy+dy*r,r*rr_,0,7);ctx.fill();}}
    ctx.fillStyle='#fff';const ex=x+w*.55+Math.sin(t*4)*3;for(const d of [-1,1]){ctx.beginPath();ctx.arc(ex+d*h*.05,y+h*.52,h*.025,0,7);ctx.fill();}ctx.fillStyle='#243050';for(const d of [-1,1]){ctx.beginPath();ctx.arc(ex+d*h*.05,y+h*.52,h*.012,0,7);ctx.fill();}
    ctx.fillStyle='#ffd23f';ctx.font='900 '+Math.round(h*.22)+'px sans-serif';ctx.textAlign='center';ctx.fillText('?',x+w*.2,y+h*.32);ctx.fillText('?',x+w*.85,y+h*.36);ctx.restore();}
};
