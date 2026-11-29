/* ===== GAME 2: TOWER BUILDERS =====
   Three fenced zones, three jobs. Only the DIGGER can dig, only the CARRIER can cross the middle (and is quicker), only the BUILDER can place.
   Blocks go hand to hand at the two overlap pads. The last piece (the flag) needs ALL THREE together. Jobs rotate every time you play. */
const TOWER_GOAL=8,TG={x:1010,y:628},FW=176,FH=56;
const ROLE_N=['DIGGER','CARRIER','BUILDER'],ROLE_C=['#ffb703','#2ec4b6','#8e7dff'],ROLE_ZONE=[[40,300,545,690],[430,300,880,690],[760,300,1245,690]],ROLE_SPD=[225,300,235];
const KIND_COL=[['#aab4c6','#7a869c'],['#e3ab6b','#b57c40'],['#b4e8ff','#6fc2f2']],PADS=[{x:487,y:560},{x:822,y:560}];
const TowerGame={
  id:'tower',name:'Tower Builders',blurb:'Dig, carry and build! Blocks travel hand to hand, and the flag needs all three of you.',color:'#ffb703',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.floors=[];this.drop=null;this.t=0;this.finale=false;this.fin=0;this.won=false;this.winT=0;this.shake=0;this.hint=0;
    this.piles=[{x:118,y:395,k:0},{x:222,y:492,k:1},{x:118,y:590,k:2}];this.layer=this.makeLayer();
    players.forEach(p=>{const r=this.role(p);p.x=[260,650,1010][r]+(p.i-1)*20;p.y=560+p.i*12;p.vx=p.vy=0;p.item=null;p.face=1;p.say=null;});
  },
  progress(){return this.floors.length+'/'+TOWER_GOAL+(this.finale?' (flag!)':'')+(this.won?' WON':'');},
  makeLayer(){
    const L=document.createElement('canvas');L.width=W;L.height=H;const g=L.getContext('2d'),rng=mulberry(7);
    const sk=g.createLinearGradient(0,0,0,300);sk.addColorStop(0,'#7ccaff');sk.addColorStop(1,'#e2f6ff');g.fillStyle=sk;g.fillRect(0,0,W,320);
    const sg=g.createRadialGradient(1100,70,10,1100,70,200);sg.addColorStop(0,'rgba(255,240,170,.95)');sg.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=sg;g.fillRect(900,0,380,260);
    for(const [c,y,a,f] of [['#a9dca0',250,22,.006],['#8fcf86',275,26,.009]]){g.fillStyle=c;g.beginPath();g.moveTo(0,H);g.lineTo(0,y);for(let x=0;x<=W;x+=20)g.lineTo(x,y+Math.sin(x*f+y)*a);g.lineTo(W,H);g.fill();}
    const gr=g.createLinearGradient(0,280,0,H);gr.addColorStop(0,'#86d368');gr.addColorStop(1,'#62b856');g.fillStyle=gr;g.fillRect(0,285,W,H-285);
    for(let i=0;i<1100;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.07)':'rgba(10,70,30,.09)';g.fillRect(rng()*W,285+rng()*(H-285),rng()*4+1,rng()*2+1);}
    // dirt path
    g.strokeStyle='#d8bf8a';g.lineWidth=96;g.lineCap='round';g.beginPath();g.moveTo(30,560);g.bezierCurveTo(300,520,420,610,640,565);g.bezierCurveTo(860,520,960,610,1250,560);g.stroke();
    g.strokeStyle='#e7d3a2';g.lineWidth=70;g.beginPath();g.moveTo(30,560);g.bezierCurveTo(300,520,420,610,640,565);g.bezierCurveTo(860,520,960,610,1250,560);g.stroke();
    // quarry
    const qg=g.createRadialGradient(150,500,20,150,500,170);qg.addColorStop(0,'#7a5a3c');qg.addColorStop(1,'#a07c56');g.fillStyle=qg;g.beginPath();g.ellipse(150,500,128,205,0,0,7);g.fill();g.strokeStyle='#5d4329';g.lineWidth=4;g.stroke();
    for(let i=0;i<22;i++){const a=rng()*7,d=rng()*120;g.fillStyle=['#9aa0aa','#b4bac4','#808896'][i%3];g.beginPath();g.ellipse(150+Math.cos(a)*d*.8,500+Math.sin(a)*d*1.5,rng()*9+4,rng()*6+3,rng(),0,7);g.fill();}
    // zones: tinted floor + fence rope on the outer edges
    ROLE_ZONE.forEach((z,i)=>{g.fillStyle=ROLE_C[i]+'26';g.fillRect(z[0],z[1],z[2]-z[0],z[3]-z[1]);g.setLineDash([14,10]);g.strokeStyle=ROLE_C[i];g.lineWidth=4;g.strokeRect(z[0]+2,z[1]+2,z[2]-z[0]-4,z[3]-z[1]-4);g.setLineDash([]);
      for(let x=z[0]+10;x<z[2];x+=60)for(const y of [z[1]+2,z[3]-2]){g.fillStyle='#fff';g.fillRect(x-3,y-14,6,18);g.fillStyle=ROLE_C[i];g.fillRect(x-3,y-14,6,5);}});
    // pads: where blocks change hands
    PADS.forEach((p,i)=>{g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(p.x,p.y,50,0,7);g.fill();g.strokeStyle=ROLE_C[i];g.lineWidth=7;g.beginPath();g.arc(p.x,p.y,50,Math.PI/2,Math.PI*1.5);g.stroke();g.strokeStyle=ROLE_C[i+1];g.beginPath();g.arc(p.x,p.y,50,-Math.PI/2,Math.PI/2);g.stroke();});
    // build site pad
    g.fillStyle='#c9ccd6';g.fillRect(TG.x-FW/2-30,TG.y-6,FW+60,34);g.fillStyle='#e6e9f1';g.fillRect(TG.x-FW/2-30,TG.y-6,FW+60,8);g.strokeStyle='#7c8398';g.lineWidth=3;g.strokeRect(TG.x-FW/2-30,TG.y-6,FW+60,34);
    for(const [x,y,s] of [[60,310,1.1],[400,300,.9],[700,295,1],[1230,320,1.1],[30,690,1],[760,700,.9],[1250,690,1.1],[380,695,.9]])this.tree(g,x,y,s);
    for(let i=0;i<60;i++){const x=rng()*W,y=300+rng()*400;g.fillStyle=['#fff','#ffe066','#ff9ec4','#c3a6ff'][i%4];g.beginPath();g.arc(x,y,2.4,0,7);g.fill();}
    return L;
  },
  tree(g,x,y,s){g.fillStyle='rgba(10,40,20,.2)';g.beginPath();g.ellipse(x+8*s,y+6*s,22*s,9*s,0,0,7);g.fill();g.fillStyle='#7a5230';g.fillRect(x-3*s,y-6*s,6*s,14*s);for(const [c,dx,dy,r] of [['#2f8f4e',0,-22,19],['#3fa95c',-8,-32,15],['#4fbf6a',8,-30,14],['#68d27d',0,-40,12]]){g.fillStyle=c;g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();}},
  onAct(p){
    const r=this.role(p);
    if(this.finale||this.won)return;
    if(p.item){
      if(r===2&&dist(p.x,p.y,TG.x,TG.y)<=120&&!this.drop&&this.floors.length<TOWER_GOAL){this.drop={kind:p.item.k,t:0,off:rnd(-5,5)};p.item=null;p.pose=1;sfx('pick');return;}
      if(handOver(p,(a,b)=>this.role(b)===this.role(a)+1,92,'block'))return;
      say(p,'hand');sfx('oops');return;
    }
    if(!p.item&&handOver(p,(a,b)=>this.role(b)===this.role(a)+1,92,'block'))return;
    if(r===0){const pl=this.piles.find(q=>dist(p.x,p.y,q.x,q.y)<=78);if(pl){p.item={k:pl.k};sfx('pick');burst(p.x,p.y-30,10,{col:KIND_COL[pl.k][0],speed:110});return;}}
    say(p,'hand',1);
  },
  update(dt){
    this.t+=dt;this.shake=Math.max(0,this.shake-dt*3);
    for(const p of players){
      const r=this.role(p),z=this.finale||this.won?[30,270,W-30,H-20]:ROLE_Z(r);
      movePlayer(p,dt,ROLE_SPD[r],null,[z[0]+16,z[1]+16,z[2]-16,z[3]-12]);
      if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
      if(p.in.pressed&&!this.won)this.onAct(p);
    }
    if(this.drop){this.drop.t+=dt;if(this.drop.t>=.85){const d=this.drop;this.floors.push({k:d.kind,off:d.off});this.drop=null;this.shake=1;sfx('place');
        const y=TG.y-this.floors.length*FH;burst(TG.x,y+FH,16,{col:'#e9dfc7',speed:150});popText(this.floors.length+'/'+TOWER_GOAL,TG.x,y-20,'#fff',30);
        if(this.floors.length>=TOWER_GOAL){this.finale=true;this.fin=0;sfx('good');say(players[0],'heart',2);}}}
    if(this.finale&&!this.won){const near=players.filter(p=>p.in.act&&dist(p.x,p.y,TG.x,TG.y+30)<=190).length;this.fin=near>=players.length?Math.min(1,this.fin+dt/1.1):Math.max(0,this.fin-dt*.8);
      if(this.fin>=1){this.won=true;this.winT=0;sfx('win');confetti(TG.x,TG.y-420,60);}}
    if(this.won){this.winT+=dt;if(Math.random()<dt*16)confetti(rnd(100,W-100),-10,2);if(Math.random()<dt*2.5){const x=rnd(300,1100),y=rnd(80,300);burst(x,y,26,{col:['#ffd23f','#ff8fab','#7fd4ff','#b388ff'][Math.floor(rnd(0,4))],speed:230,add:true,life:1.1});sfx('bloom');}
      if(this.winT>1.8&&players.some(p=>p.in.pressed&&!p.bot))this.done=true;if(this.winT>16)this.done=true;}
  },
  bot(p,dt){
    const I={mx:0,my:0,act:false,pressed:false},r=this.role(p);p.bt=(p.bt||0)-dt;
    const goto=(x,y,stop)=>{const d=dist(p.x,p.y,x,y);if(d<(stop||12))return true;I.mx=(x-p.x)/d;I.my=(y-p.y)/d;return false;},press=()=>{if(p.bt<=0){I.pressed=true;p.bt=.6;}};
    if(this.won)return I;
    if(this.finale){const n=players.length,sp=[TG.x+(p.i-(n-1)/2)*(300/Math.max(2,n-1)),TG.y+28+(p.i%2)*20];goto(sp[0],sp[1],10);if(dist(p.x,p.y,sp[0],sp[1])<40)I.act=true;return I;}
    if(r===0){if(!p.item){const pl=this.piles[(this.floors.length+(this.drop?1:0)+p.i)%3];if(!goto(pl.x+50,pl.y+20,10)&&dist(p.x,p.y,pl.x,pl.y)>70){}else if(dist(p.x,p.y,pl.x,pl.y)<=74)press();}
      else{const c=nearestRole(this,p,1);if(!goto(PADS[0].x-30,PADS[0].y,14)||dist(p.x,p.y,c.x,c.y)>80)goto(PADS[0].x-30,PADS[0].y,14);if(dist(p.x,p.y,c.x,c.y)<=84&&!c.item)press();}}
    else if(r===1){if(!p.item){goto(PADS[0].x+22,PADS[0].y+4,12);}else{const b=nearestRole(this,p,2);goto(PADS[1].x-26,PADS[1].y,12);if(dist(p.x,p.y,b.x,b.y)<=84&&!b.item)press();}}
    else{if(p.item){if(dist(p.x,p.y,TG.x,TG.y)>100)goto(TG.x-80,TG.y+70,12);else press();}else goto(PADS[1].x+30,PADS[1].y,12);}
    return I;
  },
  draw(){
    const t=animClock;ctx.save();if(this.shake>0)ctx.translate(rnd(-1,1)*this.shake*5,rnd(-1,1)*this.shake*4);
    ctx.drawImage(this.layer,0,0);
    for(const c of [0,1,2,3]){const x=((t*(8+c*3)+c*340)%(W+300))-150,y=40+c*52;ctx.fillStyle='rgba(255,255,255,.88)';for(const [dx,dy,r] of [[0,0,26],[28,-9,32],[58,0,26]]){ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,7);ctx.fill();}}
    ROLE_ZONE.forEach((z,i)=>{const cx=(z[0]+z[2])/2;rrect(cx-62,z[1]-30,124,28,14,ROLE_C[i],'rgba(18,24,52,.85)',3);txt(ROLE_N[i],cx,z[1]-10,17,'#fff');});
    txt('pass here',PADS[0].x,PADS[0].y+74,16,'#fff');txt('pass here',PADS[1].x,PADS[1].y+74,16,'#fff');
    const dr=[];
    this.piles.forEach(q=>dr.push({y:q.y+30,f:()=>this.drawPile(q,t)}));
    dr.push({y:TG.y,f:()=>this.drawTower(t)});
    players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-118));ctx.restore();this.drawHud(t);
  },
  drawPile(q,t){const [c1,c2]=KIND_COL[q.k];shadowEll(q.x+6,q.y+30,52,16,.3);const pos=[[-30,10],[0,12],[30,8],[-14,-12],[16,-14],[0,-34]];pos.forEach(([dx,dy],i)=>{const x=q.x+dx,y=q.y+dy+10;ctx.fillStyle=c1;ctx.strokeStyle='#2a3350';ctx.lineWidth=2.5;rr(x-17,y-12,34,24,5);ctx.fill();ctx.stroke();ctx.fillStyle=c2;ctx.fillRect(x-14,y+3,28,6);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x-14,y-9,28,4);});
    Icons.block(q.x,q.y-70+Math.sin(t*4+q.k)*4,12);},
  blockDraw(x,y,w,h,k,seed,top){
    const [c1,c2]=KIND_COL[k];const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);
    ctx.fillStyle=g;ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(x,y,w,h,6);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x+4,y+3,w-8,5);
    if(k===0){ctx.strokeStyle='rgba(30,40,70,.35)';ctx.lineWidth=2;for(let r=1;r<3;r++){ctx.beginPath();ctx.moveTo(x+3,y+h*r/3);ctx.lineTo(x+w-3,y+h*r/3);ctx.stroke();}for(let c=1;c<5;c++){ctx.beginPath();ctx.moveTo(x+w*c/5+(c%2?8:-8),y+3);ctx.lineTo(x+w*c/5+(c%2?8:-8),y+h/3);ctx.stroke();}}
    else if(k===1){ctx.strokeStyle='rgba(90,50,20,.4)';ctx.lineWidth=2;for(let c=1;c<7;c++){ctx.beginPath();ctx.moveTo(x+w*c/7,y+3);ctx.lineTo(x+w*c/7,y+h-3);ctx.stroke();}}
    else{ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+w*.15,y+h-5);ctx.lineTo(x+w*.4,y+6);ctx.moveTo(x+w*.5,y+h-5);ctx.lineTo(x+w*.75,y+6);ctx.stroke();}
    const n=3;for(let i=0;i<n;i++){const wx=x+w*(i+.5)/n-12,wy=y+h*.3;ctx.fillStyle=k===2?'#e8f9ff':(((seed+i)%3===0)?'#ffe9a0':'#7ea8d4');ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.fillRect(wx,wy,24,h*.42);ctx.strokeRect(wx,wy,24,h*.42);ctx.beginPath();ctx.moveTo(wx+12,wy);ctx.lineTo(wx+12,wy+h*.42);ctx.stroke();}
  },
  drawTower(t){
    const n=this.floors.length,sway=Math.sin(t*1.3)*Math.min(5,n*.6)*(this.won?2:1);
    // crane (mast + jib + hook)
    const mx=TG.x+FW/2+120;ctx.fillStyle='#ffb703';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(mx-9,TG.y-540,18,546);ctx.strokeRect(mx-9,TG.y-540,18,546);for(let y=TG.y-530;y<TG.y;y+=26){ctx.strokeStyle='rgba(36,48,80,.55)';ctx.beginPath();ctx.moveTo(mx-9,y);ctx.lineTo(mx+9,y+26);ctx.stroke();}
    ctx.fillStyle='#ffc933';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(mx-250,TG.y-552,300,14);ctx.strokeRect(mx-250,TG.y-552,300,14);ctx.fillStyle='#8e7dff';ctx.fillRect(mx+10,TG.y-580,50,34);ctx.strokeRect(mx+10,TG.y-580,50,34);
    const hx=TG.x+sway*.2,JIB=TG.y-552+14;let hy=JIB+60;
    if(this.drop){const k=ease(clamp(this.drop.t/.8,0,1)),top=TG.y-(n+1)*FH,from=Math.min(JIB+70,top-90);hy=lerp(from,top-20,k);}else hy=JIB+70+Math.sin(t*2)*4;
    ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx,JIB);ctx.lineTo(hx,hy);ctx.stroke();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(hx,hy+4,7,0,7);ctx.fill();ctx.stroke();
    ctx.save();ctx.translate(sway*0,0);
    for(let i=0;i<n;i++){const f=this.floors[i],y=TG.y-(i+1)*FH+4,s=sway*(i+1)/Math.max(8,n+2);this.blockDraw(TG.x-FW/2+f.off+s,y,FW,FH-4,f.k,i*5+f.k);}
    if(this.drop){const k=ease(clamp(this.drop.t/.8,0,1)),top=TG.y-(n+1)*FH+4,y=lerp(Math.min(JIB+78,top-96),top,k);this.blockDraw(TG.x-FW/2+this.drop.off*k,y,FW,FH-4,this.drop.kind,n*5);}
    else if(n<TOWER_GOAL){ctx.save();ctx.globalAlpha=.25+.15*Math.sin(t*4);ctx.setLineDash([10,8]);ctx.strokeStyle='#fff';ctx.lineWidth=4;rr(TG.x-FW/2,TG.y-(n+1)*FH+4,FW,FH-4,6);ctx.stroke();ctx.restore();}
    // goal marker
    if(n<TOWER_GOAL){const gy=TG.y-TOWER_GOAL*FH;ctx.save();ctx.setLineDash([8,8]);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(TG.x-FW/2-40,gy);ctx.lineTo(TG.x+FW/2+40,gy);ctx.stroke();ctx.restore();star(TG.x+FW/2+58,gy,13,t,'#ffd23f','#a46a00');}
    // finale: the flag
    if(this.finale||this.won){const top=TG.y-TOWER_GOAL*FH+4,k=this.won?easeOut(Math.min(1,this.winT/1.2)):this.fin;ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(TG.x-2,top-110*k-6,5,110*k+6);ctx.strokeRect(TG.x-2,top-110*k-6,5,110*k+6);
      ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(TG.x+3,top-110*k-6);ctx.quadraticCurveTo(TG.x+28,top-110*k-6+Math.sin(t*6)*5,TG.x+52,top-110*k+4);ctx.quadraticCurveTo(TG.x+28,top-110*k+16+Math.sin(t*6+1)*4,TG.x+3,top-110*k+24);ctx.fill();ctx.stroke();}
    ctx.restore();
    if(this.finale&&!this.won){const cx=TG.x,cy=TG.y+66;ctx.save();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=12;ctx.beginPath();ctx.arc(cx,cy,60,0,7);ctx.stroke();ctx.strokeStyle='#ffd23f';ctx.beginPath();ctx.arc(cx,cy,60,-Math.PI/2,-Math.PI/2+this.fin*Math.PI*2);ctx.stroke();ctx.restore();Icons.heart(cx,cy,16+Math.sin(t*6)*2);}
  },
  drawPlayer(p,t){const r=this.role(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);
    drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{hat:'hardhat',bob});
    if(p.item){this.blockDraw(p.x-19,p.y-h-30+Math.sin(t*6+p.i)*2,38,26,p.item.k,3);}
    drawTag(p,p.x,p.y-h-(p.item?44:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],this.finale?'':ROLE_N[r]);},
  drawHud(t){
    rrect(14,10,300,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('TOWER FLOORS',24,30,13,'#bcd4ff','left');
    for(let i=0;i<TOWER_GOAL;i++){const x=32+i*34,on=i<this.floors.length;rrect(x-11,38,22,18,4,on?KIND_COL[(this.floors[i]||{k:0}).k][0]:'rgba(255,255,255,.15)',on?'#243050':'rgba(255,255,255,.3)',2);}
    if(this.finale&&!this.won){rrect(W/2-330,14,660,60,22,'rgba(14,22,48,.88)','#ffd23f',4);txt('Everyone to the tower!',W/2,44,28,'#fff');txt('stand close and hold your button together for the flag',W/2,66,16,'#ffd23f');}
    else if(this.t<18&&!this.won){ctx.save();ctx.globalAlpha=Math.min(1,(18-this.t)/2);rrect(W/2-330,H-62,660,46,18,'rgba(14,22,48,.78)');txt('Digger digs · Carrier carries · Builder builds · pass blocks hand to hand',W/2,H-33,17,'#fff');ctx.restore();}
    if(this.won){const k=easeOut(Math.min(1,this.winT/.8));ctx.save();ctx.globalAlpha=k*.4;ctx.fillStyle='#0b1530';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.translate(W/2,250);ctx.scale(.6+.4*k,.6+.4*k);txt('TOWER DONE!',0,0,92,'#ffd23f');txt('What a team!',0,52,34,'#fff');if(this.winT>1.8)txt('press your button to go back',0,98,22,'#bcd4ff');ctx.restore();}
  }
};
function ROLE_Z(r){return ROLE_ZONE[r];}
