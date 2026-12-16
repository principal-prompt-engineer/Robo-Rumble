/* ===== BUTTERFLY CATCH =====  Every robot has a net in its OWN colour and butterflies of its own colour to catch (3 each): press to swing the net. Butterflies of other colours are shy, they belong to a friend!
   When everybody has caught theirs, a big RAINBOW butterfly floats out: all the robots go near it and swing their nets TOGETHER to catch it. Nobody loses: butterflies just flutter away and come back. */
const BF_PER=3;
const ButterflyGame={id:'butterfly',name:'Butterfly Catch',color:'#ff8fd1',
  blurb:'Catch butterflies with your net! Each robot catches the butterflies of its own colour. When everybody is done, swing your nets together to catch the big rainbow butterfly.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField('#bdf0a0','#8fd978',[[70,170],[1210,180],[640,150]]);this.got=players.map(()=>0);this.flies=[];this.rain=null;this.swing=players.map(()=>0);this.tryT=-9;
    players.forEach((p,k)=>{for(let i=0;i<BF_PER;i++)this.flies.push({o:k,x:rnd(160,1120),y:rnd(190,600),a:rnd(0,7),ph:rnd(0,7),on:true,vx:0,vy:0});p.x=200+k*140;p.y=640;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;});},
  progress(){return this.got.reduce((a,b)=>a+b,0)+'/'+(players.length*BF_PER)+' butterflies'+(this.rain?' (rainbow!)':'')+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);
    const flit=(f,sp)=>{f.a+=rnd(-1.8,1.8)*dt*3;f.vx=Math.cos(f.a)*sp;f.vy=Math.sin(f.a)*sp*.7;for(const p of players){const d=dist(p.x,p.y,f.x,f.y);if(d<110&&d>1){f.vx+=(f.x-p.x)/d*70;f.vy+=(f.y-p.y)/d*70;}}f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.x<80||f.x>W-80){f.a=Math.PI-f.a;f.x=clamp(f.x,80,W-80);}if(f.y<170||f.y>640){f.a=-f.a;f.y=clamp(f.y,170,640);}};
    for(const f of this.flies)if(f.on)flit(f,60);
    if(!this.won){
      this.swing=this.swing.map(v=>Math.max(0,v-dt*3));
      players.forEach((p,k)=>{if(!p.in.pressed)return;this.swing[k]=1;sfx('pick');
        const mine=this.flies.filter(f=>f.on&&f.o===k&&dist(p.x,p.y-30,f.x,f.y)<85).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];
        if(mine){mine.on=false;this.got[k]++;sfx('good');burst(mine.x,mine.y,14,{col:p.color,speed:150,add:true});popText('+1',mine.x,mine.y-30,p.color,26);}
        else if(this.flies.some(f=>f.on&&f.o!==k&&dist(p.x,p.y-30,f.x,f.y)<85))popText('that one belongs to a friend!',p.x,p.y-120,'#fff',16);
        else if(this.rain)p.swung=this.t;});
      if(!this.rain&&this.got.every(g=>g>=BF_PER)){this.rain={x:640,y:330,a:0};sfx('siren');popText('RAINBOW BUTTERFLY!',640,200,'#fff',40);}
      if(this.rain){flit(this.rain,38);const R=this.rain,close=players.every(p=>dist(p.x,p.y-30,R.x,R.y)<150),sw=players.every(p=>p.swung&&this.t-p.swung<.7);if(close&&sw){this.won=true;winNow(this);confetti(R.x,R.y,40);burst(R.x,R.y,40,{col:'#fff',speed:260,add:true});}}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,245);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,k=players.indexOf(p);if(this.won)return I;
    if(this.rain){const R=this.rain,ring=Math.min(70,30+players.length*8),a=k*Math.PI*2/players.length,tx=R.x+Math.cos(a)*ring,ty=R.y+Math.sin(a)*ring*.6+30;K.goto(tx,ty,14);const ready=players.every(q=>dist(q.x,q.y-30,R.x,R.y)<125);if(ready&&dist(p.x,p.y-30,R.x,R.y)<125)K.press(.5);return I;}
    const mine=this.flies.filter(f=>f.on&&f.o===k).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(!mine){K.goto(640,560,40);return I;}
    if(dist(p.x,p.y-30,mine.x,mine.y)<60)K.press(.35);else K.goto(mine.x,mine.y+36,10);return I;},
  bfly(x,y,col,s,t,ph){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const fl=Math.abs(Math.sin(t*14+ph));ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.fillStyle=col;for(const d of [-1,1]){ctx.beginPath();ctx.ellipse(d*10*(.3+.7*fl),-6,11*(.3+.7*fl),15,d*.4,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(d*8*(.3+.7*fl),9,8*(.3+.7*fl),11,-d*.4,0,7);ctx.fill();ctx.stroke();}ctx.fillStyle='#243050';ctx.beginPath();ctx.ellipse(0,0,3,13,0,0,7);ctx.fill();ctx.restore();},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    for(let i=0;i<24;i++){ctx.fillStyle=['#fff','#ffd23f','#ff9ec4'][i%3];ctx.beginPath();ctx.arc((i*173)%W,230+(i*97)%420,5,0,7);ctx.fill();}
    for(const f of this.flies)if(f.on)this.bfly(f.x,f.y,players[f.o].color,1,t,f.ph);
    if(this.rain){const R=this.rain;glow(R.x,R.y,110,'#fff',.5);ctx.save();ctx.translate(R.x,R.y);const cols=['#ff5c5c','#ff9f43','#ffd23f','#51cf66','#4dabf7','#b388ff'];cols.forEach((c,i)=>{this.bfly(0,0,c,2.4-i*.28,t,0);});ctx.restore();}
    pgPlayers(this,p=>this.swing[players.indexOf(p)]>.4?'whack':(p.moving?'run':'idle'),p=>'',70);
    players.forEach((p,k)=>{const sw=this.swing[k];ctx.save();ctx.translate(p.x+p.face*19,p.y-27);ctx.rotate(p.face*(-.9+sw*1.3));ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-56);ctx.stroke();ctx.strokeStyle=p.color;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,-72,17,17,0,0,7);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill();ctx.restore();ctx.fillStyle=p.color;ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(p.x+p.face*19,p.y-27,7,0,7);ctx.fill();ctx.stroke();});
    pgHud('BUTTERFLIES',players.length*BF_PER,this.got.reduce((a,b)=>a+b,0),i=>players[Math.floor(i/BF_PER)].color);tipBar(this,this.rain?'The RAINBOW butterfly! Everybody go near it and swing your nets together':'Walk to a butterfly of YOUR colour and press to swing your net',24);
    if(this.won)winOverlay(this,'RAINBOW CATCH!','Every butterfly is safe in the jar!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#bdf0a0','#8fd978');for(let i=0;i<4;i++)this.bfly(x+w*(.2+i*.2),y+h*(.4+.12*Math.sin(i*2)),['#ff6b6b','#4dabf7','#ffd43b','#51cf66'][i],h/90,t,i);
    ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+w*.82,y+h*.9);ctx.lineTo(x+w*.7,y+h*.5);ctx.stroke();ctx.strokeStyle='#fff';ctx.beginPath();ctx.ellipse(x+w*.68,y+h*.42,h*.12,h*.12,0,0,7);ctx.stroke();ctx.restore();}
};
