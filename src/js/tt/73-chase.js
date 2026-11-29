/* ===== PLAYGROUND 6: TAG =====  the robot that is IT chases; tag a friend and THEY are it. Everybody wins when every robot has been IT once. */
const TagGame={id:'tag',name:'Tag',color:'#ff6b6b',group:'play',
  blurb:'You\u2019re IT! Chase a friend and tag them, then they are IT. Everybody wins when every robot has had a turn at being IT.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField();
    players.forEach((p,k)=>{const a=k*2*Math.PI/players.length;p.x=640+Math.cos(a)*300;p.y=410+Math.sin(a)*190;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.tgt=null;p.tt=0;});
    this.it=Math.floor(Math.random()*players.length);this.been=players.map((_,k)=>k===this.it);this.last=-1;this.immT=0;this.froz=1.6;this.since=0;},
  progress(){return this.been.filter(Boolean).length+'/'+players.length+' have been IT'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);this.immT-=dt;this.froz-=dt;this.since+=dt;
    players.forEach((p,k)=>{const it=k===this.it;if((it&&this.froz>0)||this.won)pgQuiet(p);pgMove(p,dt,it?285:225);});
    if(!this.won&&this.froz<=0){const I=players[this.it];
      for(let k=0;k<players.length;k++){if(k===this.it||(k===this.last&&this.immT>0))continue;const q=players[k];
        if(dist(I.x,I.y,q.x,q.y)<46){this.last=this.it;this.it=k;this.been[k]=true;this.immT=1.8;this.froz=1.1;this.since=0;sfx('good');popText('TAG!',q.x,q.y-110,'#fff',34);burst(q.x,q.y-40,16,{col:'#ff6b6b',speed:200,add:true});
          if(this.been.every(Boolean))winNow(this);break;}}}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const I0=players[this.it];
    if(p===I0){if(this.froz>0)return I;let best=null,bd=1e9;
      players.forEach((q,k)=>{if(q===p||(k===this.last&&this.immT>0))return;const d=dist(p.x,p.y,q.x,q.y)+(this.been[k]?220:0);if(d<bd){bd=d;best=q;}});
      if(best)K.goto(best.x,best.y,2);return I;}
    p.tt-=dt;const d=dist(p.x,p.y,I0.x,I0.y),canFlee=this.been[p.i]||this.since<4;
    if(canFlee&&d<210){let fx=p.x-I0.x,fy=p.y-I0.y;const m=Math.hypot(fx,fy)||1;fx/=m;fy/=m;
      if(p.x<190)fx+=1.4;if(p.x>W-190)fx-=1.4;if(p.y<230)fy+=1.4;if(p.y>H-150)fy-=1.4;const n=Math.hypot(fx,fy)||1;I.mx=fx/n*.72;I.my=fy/n*.72;}
    else if(canFlee){if(!p.tgt||p.tt<=0||dist(p.x,p.y,p.tgt[0],p.tgt[1])<30){p.tgt=[rnd(160,W-160),rnd(200,H-140)];p.tt=rnd(1.5,3);}K.goto(p.tgt[0],p.tgt[1],20);I.mx*=.5;I.my*=.5;}
    return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    const I=players[this.it];ctx.save();ctx.strokeStyle='#ff4d4d';ctx.lineWidth=6;ctx.globalAlpha=.6+.3*Math.sin(animClock*8);ctx.beginPath();ctx.ellipse(I.x,I.y+2,46,16,0,0,7);ctx.stroke();ctx.restore();
    pgPlayers(this,p=>p===I?'power':(p.moving?'run':'idle'),p=>p===I?'IT!':(this.been[p.i]?'been IT':''));
    if(this.froz>0&&!this.won)txt('counting… 1, 2, 3!',I.x,I.y-150,24,'#fff');
    ctx.restore();pgHud('HAD A TURN AS IT',players.length,this.been.filter(Boolean).length,i=>players[i].color);
    tipBar(this,'The IT robot (red ring) chases and tags a friend: then THEY are IT. Everybody wins when every robot has been IT once!',22);
    if(this.won)winOverlay(this,'EVERYBODY WAS IT!','What a game of tag!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#a5df8c');g.addColorStop(1,'#80c870');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);const s=h/270*1.5;
    for(let i=0;i<3;i++){const a=t*1.3+i*2.1,bx=x+w/2+Math.cos(a)*w*.28,by=y+h*.62+Math.sin(a)*h*.18;if(i===0){ctx.strokeStyle='#ff4d4d';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(bx,by+4,34*s,12*s,0,0,7);ctx.stroke();}
      ctx.fillStyle=PG_C[i+1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(bx-16*s,by-34*s,32*s,40*s,10);ctx.fill();ctx.stroke();}
    ctx.fillStyle='#fff';ctx.font='900 '+Math.round(h*.2)+'px sans-serif';ctx.textAlign='center';ctx.fillText('IT!',x+w/2,y+h*.22);ctx.restore();}
};
/* ===== PLAYGROUND 7: STUCK IN THE MUD =====  the slow Mud Monster makes robots STUCK; a free friend rescues them by holding the button next to them. Collect all six stars together. */
const MUD_STARS=6;
const MudGame={id:'mud',name:'Stuck in the Mud',color:'#8d6e63',group:'play',
  blurb:'Collect all the stars, but the Mud Monster sticks robots in the mud! Hold the button next to a stuck friend to pull them out.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField('#a5df8c','#80c870',[[70,170],[1210,170],[64,650],[1216,650],[330,640],[950,640]]);pgReset(600);
    this.m=pgNpc(7,'#6d4c41',640,250);this.mPause=1.5;this.got=0;this.allT=0;this.stars=[];
    for(let i=0;i<MUD_STARS;i++){let x,y;do{x=rnd(150,W-150);y=rnd(200,H-150);}while(dist(x,y,640,250)<200);this.stars.push({x,y,got:false,ph:rnd(0,6)});}
    players.forEach(p=>{p.stuck=false;p.rescue=0;p.tgt=null;});},
  progress(){return this.got+'/'+MUD_STARS+' stars'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);const free=players.filter(p=>!p.stuck);
    for(const p of players){if(p.stuck||this.won)pgQuiet(p);pgMove(p,dt,235);}
    if(!this.won){
      this.mPause-=dt;const m=this.m;
      if(this.mPause<=0&&free.length&&this.allT<=0){let b=null,bd=1e9;for(const p of free){const d=dist(m.x,m.y,p.x,p.y);if(d<bd){bd=d;b=p;}}
        if(b){m.x+=(b.x-m.x)/bd*118*dt;m.y+=(b.y-m.y)/bd*118*dt;m.face=b.x>m.x?1:-1;m.moving=true;if(bd<44){b.stuck=true;b.rescue=0;this.mPause=1.5;sfx('oops');say(b,'drop',1.6);burst(b.x,b.y,16,{col:'#6d4c41',speed:150});}}}else m.moving=false;
      for(const p of players)if(p.stuck){let k=0;for(const q of free)if(q.in.act&&dist(q.x,q.y,p.x,p.y)<72)k++;p.rescue=k?p.rescue+dt*(.6+.4*k):Math.max(0,p.rescue-dt*.8);
        if(p.rescue>=.9){p.stuck=false;p.rescue=0;p.vx=p.vy=0;sfx('good');popText('free!',p.x,p.y-100,'#fff',26);}}
      if(!free.length){this.allT+=dt;if(this.allT>3){for(const p of players){p.stuck=false;p.rescue=0;}this.allT=0;this.mPause=2.5;}}
      for(const s of this.stars)if(!s.got)for(const p of free)if(dist(p.x,p.y,s.x,s.y)<40){s.got=true;this.got++;sfx('good');burst(s.x,s.y,14,{col:'#ffd23f',speed:170,add:true});break;}
      if(this.got>=MUD_STARS)winNow(this);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||p.stuck)return I;const m=this.m,dm=dist(p.x,p.y,m.x,m.y);
    const st=players.filter(q=>q.stuck).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];
    if(dm<150){let fx=p.x-m.x,fy=p.y-m.y;const n=Math.hypot(fx,fy)||1;fx/=n;fy/=n;if(p.x<170)fx+=1.2;if(p.x>W-170)fx-=1.2;if(p.y<210)fy+=1.2;if(p.y>H-130)fy-=1.2;const q=Math.hypot(fx,fy)||1;I.mx=fx/q;I.my=fy/q;return I;}
    if(st&&dist(st.x,st.y,m.x,m.y)>60){if(K.goto(st.x,st.y,40)||dist(p.x,p.y,st.x,st.y)<56)K.hold();return I;}
    let b=null,bd=1e9;for(const s of this.stars){if(s.got)continue;const d=dist(p.x,p.y,s.x,s.y)+Math.max(0,230-dist(s.x,s.y,m.x,m.y))*2;if(d<bd){bd=d;b=s;}}
    if(b)K.goto(b.x,b.y,6);return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    for(const s of this.stars)if(!s.got)star(s.x,s.y+Math.sin(animClock*3+s.ph)*4,16,animClock,'#ffd23f','#243050');
    for(const p of players)if(p.stuck){ctx.fillStyle='#5b3d2b';ctx.beginPath();ctx.ellipse(p.x,p.y+4,46,18,0,0,7);ctx.fill();ctx.fillStyle='#7a5438';ctx.beginPath();ctx.ellipse(p.x,p.y+1,36,12,0,0,7);ctx.fill();}
    const m=this.m;drawBot(m,m.x,m.y,100,'power',m.face,{});ctx.fillStyle='#6d4c41';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(m.x-24+i*24,m.y-98+(i%2)*-6,13,0,7);ctx.fill();}
    ctx.fillStyle='#fff';for(const d of [-1,1]){ctx.beginPath();ctx.arc(m.x+d*14,m.y-72,6,0,7);ctx.fill();}drawTag(m,m.x,m.y-124,'MUD MONSTER','');
    pgPlayers(this,p=>p.stuck?'think':(p.moving?'run':'idle'));
    for(const p of players)if(p.stuck){ring(p.x,p.y-60,26,Math.min(1,p.rescue/.9),'#40d96b');txt('STUCK',p.x,p.y-104,16,'#fff');}
    ctx.restore();pgHud('STARS',MUD_STARS,this.got,()=>'#ffd23f');tipBar(this,'Collect all the stars! The Mud Monster sticks you in the mud: a free friend must stand next to you and HOLD the button to pull you out.',22);
    if(this.won)winOverlay(this,'ALL THE STARS!','Great rescues!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#a5df8c');g.addColorStop(1,'#80c870');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    ctx.fillStyle='#5b3d2b';ctx.beginPath();ctx.ellipse(x+w*.3,y+h*.74,w*.13,h*.07,0,0,7);ctx.fill();const s=h/270*1.5;
    ctx.fillStyle=PG_C[1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(x+w*.3-16*s,y+h*.74-40*s,32*s,40*s,10);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6d4c41';rr(x+w*.66-28*s,y+h*.58-50*s,56*s,60*s,16);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+w*.66-10*s,y+h*.58-26*s,6*s,0,7);ctx.arc(x+w*.66+10*s,y+h*.58-26*s,6*s,0,7);ctx.fill();
    star(x+w*.5,y+h*.28+Math.sin(t*3)*4,h*.07,t,'#ffd23f','#243050');star(x+w*.82,y+h*.3,h*.05,t,'#ffd23f','#243050');ctx.restore();}
};
/* ===== PLAYGROUND 8: DUCK, DUCK, GOOSE =====  the tapper walks round the circle tapping heads (duck, duck…) until a robot is the GOOSE! The goose chases the tapper, who runs to the star and back to the empty seat. Everybody wins when every robot has been the tapper. */
const GS_R=215,GS_C=[640,445];
const GooseGame={id:'goose',name:'Duck, Duck, Goose',color:'#ffd43b',group:'play',
  blurb:'Walk round the circle tapping heads: duck… duck… GOOSE! The goose chases you round to the star and back to the empty seat. Everybody gets a turn.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField('#bfe8a0','#9bd47e',[[70,160],[1210,150],[64,650],[1216,650]]);
    const n=players.length;this.tap=Math.floor(Math.random()*n);this.been=players.map((_,k)=>k===this.tap);this.seat=players.map((_,k)=>k===this.tap?-1:k);this.ph='tap';this.G=-1;this.ducks=0;this.want=1+Math.floor(Math.random()*3);this.cool=0;this.touched=false;this.ct=0;this.pt=0;
    players.forEach((p,k)=>{p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;if(this.seat[k]>=0){const s=this.seatPos(this.seat[k]);p.x=s.x;p.y=s.y;}else{const s=this.seatPos(k);p.x=s.x;p.y=s.y+(s.y>GS_C[1]?-70:70);}});},
  seatPos(k){const a=-Math.PI/2+k*2*Math.PI/players.length;return {x:GS_C[0]+Math.cos(a)*GS_R*1.18,y:GS_C[1]+Math.sin(a)*GS_R*.72};},
  starPos(){const s=this.seatPos(this.gSeat),a=Math.atan2(s.y-GS_C[1],(s.x-GS_C[0])/1.18);return {x:GS_C[0]-Math.cos(a)*GS_R*1.18,y:GS_C[1]-Math.sin(a)*GS_R*.72};},
  progress(){return this.been.filter(Boolean).length+'/'+players.length+' had a turn'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);this.cool-=dt;
    players.forEach((p,k)=>{const sitting=this.seat[k]>=0&&!(this.ph==='chase'&&k===this.G);
      if(sitting||this.won||this.ph==='pot'&&k===this.tap){pgQuiet(p);if(sitting){const s=this.seatPos(this.seat[k]);p.x=s.x;p.y=s.y;p.vx=p.vy=0;p.face=p.x<GS_C[0]?1:-1;}}
      pgMove(p,dt,k===this.G?212:235);});
    if(!this.won){const T=players[this.tap];
      if(this.ph==='tap'&&T.in.pressed&&this.cool<=0){let b=-1,bd=1e9;players.forEach((q,k)=>{if(this.seat[k]<0)return;const d=dist(T.x,T.y,q.x,q.y);if(d<bd){bd=d;b=k;}});
        if(b>=0&&bd<=95){this.cool=.35;this.ducks++;const q=players[b];
          if(this.ducks>=this.want){let g=-1,gd=1e9;players.forEach((r,k)=>{if(this.seat[k]<0||this.been[k])return;const d=dist(T.x,T.y,r.x,r.y);if(d<gd){gd=d;g=k;}});if(g<0)g=b;
            this.G=g;this.gSeat=this.seat[g];this.seat[g]=-1;this.ph='chase';this.touched=false;this.ct=0;sfx('good');popText('GOOSE!',players[g].x,players[g].y-120,'#ffd23f',44);}
          else{sfx('pass');popText('duck!',q.x,q.y-110,'#fff',30);}}
        else if(bd>95){say(T,'arrow',1.1);}}
      else if(this.ph==='chase'){this.ct+=dt;const G=players[this.G],sp=this.starPos(),seat=this.seatPos(this.gSeat);
        if(!this.touched&&dist(T.x,T.y,sp.x,sp.y)<52){this.touched=true;sfx('pass');popText('now back!',T.x,T.y-110,'#fff',26);}
        if(dist(G.x,G.y,T.x,T.y)<42&&this.ct>.8){this.ph='pot';this.pt=0;T.x=GS_C[0];T.y=GS_C[1];T.vx=T.vy=0;sfx('oops');}
        else if((this.touched&&dist(T.x,T.y,seat.x,seat.y)<56)||this.ct>16)this.endChase();}
      else if(this.ph==='pot'){this.pt+=dt;if(this.pt>1.6)this.endChase();}}
    winTick(this,dt);},
  endChase(){const T=this.tap,G=this.G;this.seat[T]=this.gSeat;this.tap=G;this.been[G]=true;this.G=-1;this.ducks=0;this.want=1+Math.floor(Math.random()*3);this.ph='tap';this.cool=.6;sfx('good');
    if(this.been.every(Boolean)){this.won=true;this.winT=0;sfx('win');confetti(W/2,100,60);}},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;
    if(this.ph==='tap'&&p.i===this.tap){let b=null,bd=1e9;players.forEach((q,k)=>{if(this.seat[k]<0)return;const a=Math.atan2(q.y-GS_C[1],q.x-GS_C[0]);const d=dist(p.x,p.y,q.x,q.y);if(d<bd){bd=d;b=q;}});
      if(!b)return I;if(!p.tapTo||p.tapTo.dead){p.tapTo=null;}
      const a=Math.atan2(b.y-GS_C[1],b.x-GS_C[0]),ox=GS_C[0]+Math.cos(a)*(GS_R*1.18+62),oy=GS_C[1]+Math.sin(a)*(GS_R*.72+62);
      if(K.goto(ox,oy,16)||bd<80){if(p.dwell===undefined)p.dwell=0;p.dwell+=dt;if(p.dwell>.35){K.press(.5);p.dwell=0;p.skip=b.i;}}return I;}
    if(this.ph==='chase'){const T=players[this.tap],G=players[this.G];
      if(p===G){K.goto(T.x,T.y,2);return I;}
      if(p===T){const sp=this.starPos(),seat=this.seatPos(this.gSeat);if(this.touched)K.goto(seat.x,seat.y,10);else K.goto(sp.x,sp.y,10);return I;}}
    return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    for(let k=0;k<players.length;k++){const s=this.seatPos(k);ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(s.x,s.y+10,40,16,0,0,7);ctx.fill();ctx.strokeStyle='rgba(36,48,80,.5)';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([]);}
    if(this.ph==='chase'){const sp=this.starPos(),seat=this.seatPos(this.gSeat);star(sp.x,sp.y+Math.sin(animClock*4)*4,22,animClock,this.touched?'#40d96b':'#ffd23f','#243050');
      ctx.save();ctx.strokeStyle='#ffd23f';ctx.lineWidth=5;ctx.globalAlpha=.6+.3*Math.sin(animClock*8);ctx.beginPath();ctx.ellipse(seat.x,seat.y+10,46,19,0,0,7);ctx.stroke();ctx.restore();}
    if(this.ph==='pot'){ctx.fillStyle='rgba(120,80,40,.5)';ctx.beginPath();ctx.ellipse(GS_C[0],GS_C[1]+6,50,19,0,0,7);ctx.fill();txt('in the pot!',GS_C[0],GS_C[1]-100,22,'#fff');}
    pgPlayers(this,p=>this.seat[p.i]>=0&&!(this.ph==='chase'&&p.i===this.G)?'idle':(p.i===this.tap?'run':(p.moving?'run':'power')),p=>p.i===this.tap?'TAPPER':(p.i===this.G?'GOOSE!':''));
    ctx.restore();const msg=this.ph==='tap'?'Tapper: tap a seated friend with the button… duck… duck…':(this.ph==='chase'?'GOOSE! Tapper: run to the star, then to the empty seat!':'Caught! Into the pot…');
    pgPanel(W/2-340,84,680,48,'rgba(14,22,48,.8)');txt(msg,W/2,116,22,'#fff');
    pgHud('HAD A TURN TAPPING',players.length,this.been.filter(Boolean).length,i=>players[i].color);tipBar(this,'Tapper: walk round the circle and press the button next to a sitting friend (duck, duck…). One of them is the GOOSE and chases you!',22);
    if(this.won)winOverlay(this,'WHAT A CIRCLE!','Everybody had a turn!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#a8dc8a';ctx.fillRect(x,y,w,h);const s=h/270*1.3;
    for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5,bx=x+w/2+Math.cos(a)*w*.3,by=y+h*.52+Math.sin(a)*h*.3;ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.ellipse(bx,by+6,26*s,10*s,0,0,7);ctx.fill();
      if(i!==2){ctx.fillStyle=PG_C[i%6];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(bx-14*s,by-30*s,28*s,36*s,9);ctx.fill();ctx.stroke();}}
    ctx.fillStyle='#ffd43b';ctx.strokeStyle='#243050';ctx.lineWidth=3;const dx=x+w/2+Math.cos(t*1.5)*w*.38,dy=y+h*.56+Math.sin(t*1.5)*h*.3;ctx.beginPath();ctx.ellipse(dx,dy,22*s,17*s,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ff922b';ctx.fillRect(dx+16*s,dy-4*s,14*s,7*s);ctx.restore();}
};
