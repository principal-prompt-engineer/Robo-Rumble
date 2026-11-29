/* ===== PLAYGROUND 3: MUSICAL STATUES =====  dance while the music plays, FREEZE when it stops. Three perfect rounds (everybody danced AND froze) win. Nobody is out. */
function pgFloor(c1,c2){return layerOf((g,rng)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a2250');gr.addColorStop(1,'#3b2f78');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let y=100,r=0;y<H-60;y+=80,r++)for(let x=60,c=0;x<W-60;x+=80,c++){g.fillStyle=((r+c)&1)?(c1||'rgba(255,255,255,.07)'):(c2||'rgba(255,255,255,.14)');g.fillRect(x,y,80,80);}});}
function pgDots(t,n){for(let i=0;i<n;i++){const x=120+i*(W-240)/Math.max(1,n-1),c=PG_C[i%6];ctx.save();ctx.globalAlpha=.12+.1*Math.sin(t*3+i);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-90,H);ctx.lineTo(x+90,H);ctx.fill();ctx.restore();}}
function pgMusic(g,dt,step){g.nt=(g.nt||0)-dt;if(g.nt<=0){g.nt=step||.24;g.nn=((g.nn||0)+[1,2,-1,3,-2,1,2,-3][Math.floor(Math.random()*8)]+16)%8;pgNote(g.nn,.2,.05);}}
const StatuesGame={id:'statues',name:'Musical Statues',color:'#cc5de8',group:'play',
  blurb:'Dance while the music plays and FREEZE like a statue when it stops! Three perfect rounds and everybody wins.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgFloor();pgReset(430);this.ph='music';this.pt=0;this.dur=rnd(4.5,7);this.perfect=0;this.msg='';
    players.forEach(p=>{p.dance=0;p.moved=false;p.tgt=null;p.tt=0;});},
  progress(){return this.perfect+'/3 perfect'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;
    if(!this.won){
      if(this.ph==='music'){pgMusic(this,dt);for(const p of players)if(pgFast(p))p.dance+=dt;if(this.pt>=this.dur){this.ph='stop';this.pt=0;sfx('oops');for(const p of players)p.moved=false;}}
      else if(this.ph==='stop'){if(this.pt>.7)for(const p of players)if(!p.moved&&pgFast(p)){p.moved=true;say(p,'hand',1.2);}
        if(this.pt>=2.6){const shy=players.filter(p=>p.dance<1.2).length,mv=players.filter(p=>p.moved).length;
          if(!mv&&!shy){this.perfect++;this.msg='PERFECT STATUES!';sfx('good');confetti(W/2,300,26);}else this.msg=mv?'Somebody wiggled! Try again':'Everybody dance first!';
          this.ph='result';this.pt=0;if(this.perfect>=3)winNow(this);}}
      else if(this.ph==='result'&&this.pt>=1.8){this.ph='music';this.pt=0;this.dur=rnd(4.5,7);for(const p of players){p.dance=0;p.moved=false;}}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||this.ph!=='music')return I;p.tt-=dt;
    if(!p.tgt||p.tt<=0||dist(p.x,p.y,p.tgt[0],p.tgt[1])<30){p.tgt=[rnd(140,W-140),rnd(190,H-130)];p.tt=rnd(1.2,2.4);}K.goto(p.tgt[0],p.tgt[1],20);return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);pgDots(animClock,6);
    pgPlayers(this,p=>this.ph==='stop'||this.ph==='result'?(p.moved?'think':'stamp'):(p.moving?'cheer':'wave'));
    for(const p of players)if(p.moved&&this.ph!=='music')txt('!',p.x,p.y-132,34,'#ff4d4d');
    ctx.restore();
    const col=this.ph==='music'?'#40d96b':(this.ph==='stop'?'#ff4d4d':'#ffd23f');pgPanel(W/2-220,84,440,56,col+'cc');
    txt(this.ph==='music'?'\u266A  DANCE!  \u266A':(this.ph==='stop'?'STATUE!':this.msg),W/2,124,36,'#fff');
    if(this.ph==='stop')ring(W/2,200,26,Math.min(1,this.pt/2.6),'#fff');
    pgHud('PERFECT STATUES',3,this.perfect,()=>'#cc5de8');tipBar(this,'Dance while the music plays! When it stops, FREEZE like a statue. If everybody danced and froze, that is a perfect round.',22);
    if(this.won)winOverlay(this,'PERFECT STATUES!','What a dance team!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#2a2250');g.addColorStop(1,'#3b2f78');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){ctx.fillStyle=((i+j)&1)?'rgba(255,255,255,.08)':'rgba(255,255,255,.16)';ctx.fillRect(x+i*w/8,y+h*.5+j*h/8,w/8,h/8);}
    for(let i=0;i<3;i++){const bx=x+w*(.25+i*.25),by=y+h*(.45+(i%2)*.12),s=h/270*1.4;ctx.fillStyle=PG_C[i+1];ctx.strokeStyle='#fff';ctx.lineWidth=3;rr(bx-18*s,by-36*s,36*s,46*s,12);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(bx-10*s,by-26*s,20*s,10*s);}
    ctx.fillStyle='#ffd23f';ctx.font='900 '+Math.round(h*.22)+'px sans-serif';ctx.textAlign='center';ctx.fillText('\u266A',x+w*.18,y+h*.3);ctx.fillText('\u266B',x+w*.82,y+h*.25);ctx.restore();}
};
/* ===== PLAYGROUND 4: MUSICAL CHAIRS =====  walk round the chairs; when the music stops everybody must sit (button next to a chair). Nobody is out: every round one chair goes away and friends share, until the whole team fits on the last chair(s). */
const ChairsGame={id:'chairs',name:'Musical Chairs',color:'#ff922b',group:'play',
  blurb:'Walk round the chairs. When the music stops, SIT! Every round a chair disappears, so friends have to share. Nobody is out.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField('#f2d9a8','#e3bf80',[[70,160],[1210,150],[64,650],[1216,650]]);pgReset(620);
    this.min=Math.ceil(players.length/3);this.nch=players.length;this.ph='music';this.pt=0;this.dur=rnd(5,7.5);this.msg='';this.rounds=0;players.forEach(p=>{p.seat=null;p.dly=0;});},
  cap(){return Math.ceil(players.length/this.nch);},
  chair(k){const a=-Math.PI/2+k*2*Math.PI/this.nch;return {x:640+Math.cos(a)*(this.nch>1?190:0),y:385+Math.sin(a)*(this.nch>1?135:0)};},
  slot(k,j){const c=this.chair(k),n=this.cap();return {x:c.x+(j-(n-1)/2)*52,y:c.y+14};},
  load(k){return players.filter(p=>p.seat&&p.seat.c===k).length;},
  progress(){return this.nch+' chairs'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;
    if(!this.won){
      if(this.ph==='music'){pgMusic(this,dt,.26);if(this.pt>=this.dur){this.ph='sit';this.pt=0;sfx('oops');for(const p of players){p.seat=null;p.dly=rnd(.25,.7);}}}
      else if(this.ph==='sit'){
        for(const p of players)if(!p.seat&&p.in.pressed){let best=-1,bd=1e9;for(let k=0;k<this.nch;k++){const c=this.chair(k),d=dist(p.x,p.y,c.x,c.y);if(d<bd){bd=d;best=k;}}
          if(best>=0&&bd<=90){const L=this.load(best);if(L<this.cap()){p.seat={c:best,j:L};const s=this.slot(best,L);p.x=s.x;p.y=s.y;p.vx=p.vy=0;sfx('good');}else{say(p,'hand',1.2);sfx('oops');}}else say(p,'arrow',1.2);}
        if(players.every(p=>p.seat)){this.rounds++;if(this.nch<=this.min){this.msg='EVERYBODY FITS!';winNow(this);}else{this.nch--;this.msg='Everybody sat! One chair goes away…';sfx('good');confetti(W/2,330,24);}this.ph='result';this.pt=0;}
        else if(this.pt>=6.5){this.msg='Not everybody sat down. Again!';this.ph='result';this.pt=0;}}
      else if(this.ph==='result'&&this.pt>=1.7){this.ph='music';this.pt=0;this.dur=rnd(5,7.5);for(const p of players)p.seat=null;}
    }
    for(const p of players){if(this.won||p.seat)pgQuiet(p);if(p.seat){const s=this.slot(p.seat.c,p.seat.j);p.x=s.x;p.y=s.y;}else pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;
    if(this.ph==='music'){const a=this.t*.7+p.i*2*Math.PI/players.length;K.goto(640+Math.cos(a)*300,385+Math.sin(a)*205,10);return I;}
    if(this.ph!=='sit'||p.seat)return I;p.dly-=dt;if(p.dly>0)return I;
    let best=-1,bd=1e9;for(let k=0;k<this.nch;k++){if(this.load(k)>=this.cap())continue;const c=this.chair(k),d=dist(p.x,p.y,c.x,c.y);if(d<bd){bd=d;best=k;}}
    if(best>=0){const c=this.chair(best);if(K.goto(c.x,c.y+14,40)||bd<60)K.press(.15);}return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    for(let k=0;k<this.nch;k++){const c=this.chair(k);shadowEll(c.x,c.y+36,50+this.cap()*14,13,.25);const w=34+this.cap()*30;rrect(c.x-w/2,c.y-34,w,16,6,'#b5651d','#4a2a0a',3);rrect(c.x-w/2,c.y-14,w,34,10,'#e8923a','#4a2a0a',3);
      for(let j=0;j<this.cap();j++)ctx.fillStyle=j<this.load(k)?'#40d96b':'rgba(255,255,255,.55)',ctx.beginPath(),ctx.arc(c.x+(j-(this.cap()-1)/2)*20,c.y+44,6,0,7),ctx.fill();}
    pgPlayers(this,p=>p.seat?'idle':(p.moving?'run':'wave'));ctx.restore();
    const col=this.ph==='music'?'#40d96b':(this.ph==='sit'?'#ff4d4d':'#ffd23f');pgPanel(W/2-250,84,500,56,col+'cc');
    txt(this.ph==='music'?'\u266A  WALK ROUND THE CHAIRS  \u266A':(this.ph==='sit'?'SIT DOWN!':this.msg),W/2,124,this.ph==='result'?26:32,'#fff');
    pgHud('CHAIRS LEFT',Math.max(this.nch,1),this.nch,()=>'#ff922b');tipBar(this,'Walk round the chairs while the music plays. When it stops, stand next to a chair and press the button to sit. Chairs can be shared!',22);
    if(this.won)winOverlay(this,'EVERYBODY FITS!','Sharing is caring!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#ecd09a';ctx.fillRect(x,y,w,h);for(let i=0;i<4;i++){const a=i*Math.PI/2+t*.5,cx=x+w/2+Math.cos(a)*w*.28,cy=y+h*.5+Math.sin(a)*h*.28;rrect(cx-22,cy-26,44,12,5,'#b5651d','#4a2a0a',3);rrect(cx-22,cy-12,44,28,8,'#e8923a','#4a2a0a',3);}
    ctx.fillStyle='#ffd23f';ctx.font='900 '+Math.round(h*.3)+'px sans-serif';ctx.textAlign='center';ctx.fillText('\u266A',x+w/2,y+h*.62);ctx.restore();}
};
/* ===== PLAYGROUND 5: PASS THE PARCEL =====  pass the parcel round the circle while the music plays; when it stops the holder tears off a layer. Five layers and the prize is out! */
const ParcelGame={id:'parcel',name:'Pass the Parcel',color:'#e64980',group:'play',
  blurb:'Pass the parcel round the circle while the music plays. When it stops, the one holding it tears off a layer! Five layers to go.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgFloor('rgba(255,170,200,.08)','rgba(255,170,200,.17)');this.ph='music';this.pt=0;this.dur=rnd(4.5,7);this.layers=0;this.holder=0;this.msg='';this.pop=0;
    players.forEach((p,k)=>{const s=this.spot(k);p.x=s.x;p.y=s.y;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;});},
  spot(k){const a=-Math.PI/2+k*2*Math.PI/players.length;return {x:640+Math.cos(a)*100,y:420+Math.sin(a)*90};},
  progress(){return this.layers+'/5 layers'+(this.won?' WON':'');},
  next(){return (this.holder+1)%players.length;},
  pass(){this.holder=this.next();sfx('good');const p=players[this.holder];burst(p.x,p.y-60,10,{col:'#ffd23f',speed:140,add:true});},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;this.pop=Math.max(0,this.pop-dt*2);
    if(!this.won){
      const H=players[this.holder],N=players[this.next()];
      if(this.ph==='music'){pgMusic(this,dt,.25);
        if((H.in.pressed&&dist(H.x,H.y,N.x,N.y)<=150)||(N.in.pressed&&dist(H.x,H.y,N.x,N.y)<=150))this.pass();
        else if(H.in.pressed)say(H,'arrow',1.1);
        if(this.pt>=this.dur){this.ph='stop';this.pt=0;sfx('oops');}}
      else if(this.ph==='stop'){if(H.in.pressed){this.layers++;this.pop=1;sfx('good');burst(H.x,H.y-70,26,{col:PG_C[this.layers%6],speed:230,add:true});confetti(H.x,H.y-70,14);this.msg=this.layers>=5?'THE PRIZE!':'Layer '+this.layers+' off!';this.ph='result';this.pt=0;if(this.layers>=5)winNow(this);}}
      else if(this.ph==='result'&&this.pt>=1.4){this.ph='music';this.pt=0;this.dur=rnd(4.5,7);}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const H=players[this.holder],N=players[this.next()];
    if(p===H){if(this.ph==='music'){if(dist(p.x,p.y,N.x,N.y)<=110)K.press(.4);else K.goto(N.x,N.y,90);}else if(this.ph==='stop'&&this.pt>.8)K.press(.4);}
    else{const s=this.spot(p.i);K.goto(s.x,s.y,20);}return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    const cx=640,cy=420;ctx.save();ctx.globalAlpha=.9;ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(cx,cy,175,0,7);ctx.fill();ctx.restore();
    const H=players[this.holder],left=5-this.layers;
    for(let i=0;i<left;i++){const s=70+i*26;rrect(cx-s/2,cy-s/2+(this.pop?Math.sin(this.pop*9)*3:0),s,s,12,PG_C[(this.layers+i)%6]+(i%2?'':'cc'),'#243050',3);}
    if(left)ctx.fillStyle='#fff',ctx.fillRect(cx-3,cy-35,6,70),ctx.fillRect(cx-35,cy-3,70,6);
    pgPlayers(this,p=>p===H?(this.ph==='stop'?'cheer':'catch'):(p.moving?'run':'idle'));
    const bob=Math.sin(animClock*6)*4;rrect(H.x-20,H.y-170+bob,40,36,8,PG_C[(this.layers+1)%6],'#243050',3);ctx.fillStyle='#fff';ctx.fillRect(H.x-3,H.y-170+bob,6,36);ctx.fillRect(H.x-20,H.y-155+bob,40,6);
    star(H.x,H.y-186+bob,10,0,'#ffd23f','#243050');ctx.restore();
    const col=this.ph==='music'?'#40d96b':(this.ph==='stop'?'#ff4d4d':'#ffd23f');pgPanel(W/2-250,84,500,56,col+'cc');
    txt(this.ph==='music'?'\u266A  PASS THE PARCEL  \u266A':(this.ph==='stop'?'MUSIC STOPPED: TEAR A LAYER!':this.msg),W/2,124,this.ph==='stop'?26:32,'#fff');
    pgHud('LAYERS OFF',5,this.layers,()=>'#e64980');tipBar(this,'Hold the parcel? Walk to the friend on your left and press the button to pass it. When the music stops, the one holding it presses to tear off a layer!',22);
    if(this.won)winOverlay(this,'THE PRIZE!','Everybody shares the treats!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#3a2260');g.addColorStop(1,'#5a2f7a');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    for(let i=0;i<3;i++){const s=h*(.5-i*.12);rrect(x+w/2-s/2,y+h*.5-s/2,s,s,10,PG_C[(i*2)%6],'#243050',3);}ctx.fillStyle='#fff';ctx.fillRect(x+w/2-3,y+h*.25,6,h*.5);ctx.fillRect(x+w*.5-h*.25,y+h*.5-3,h*.5,6);
    for(let i=0;i<3;i++){const a=i*2.1+t,bx=x+w/2+Math.cos(a)*w*.34,by=y+h*.55+Math.sin(a)*h*.3,s=h/270*1.2;ctx.fillStyle=PG_C[i+1];ctx.strokeStyle='#fff';ctx.lineWidth=3;rr(bx-16*s,by-30*s,32*s,40*s,10);ctx.fill();ctx.stroke();}ctx.restore();}
};
