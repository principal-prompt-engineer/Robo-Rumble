/* ===== GAME 9: TREASURE PUSH =====  Roll the heavy treasure chest along the winding beach to the ship. The chest only moves when enough push is behind it (STRONG counts double); three big rocks block the path
   and only the CLEARER can roll them away (hold the button next to a rock). Roles are random each game. */
const TP_N=['STRONG','PUSHER','CLEARER'],TP_C=['#ff8fab','#4cc9f0','#ffd23f'],TP_POW=[2,1,1],TP_SPD=[190,250,235],CR=40,SHIP={x:1175,y:495};
const TP_SAND=[[60,450,660,680],[440,200,670,680],[440,200,1040,430],[820,200,1050,590],[820,380,1240,610]],TP_WP=[[180,565],[555,565],[555,315],[935,315],[935,495],[1170,495]];   // wide path (230 px): there is always room to stand BEHIND the chest
const inSand=(x,y,r)=>TP_SAND.some(a=>x>=a[0]+r&&x<=a[2]-r&&y>=a[1]+r&&y<=a[3]-r);
const TreasureGame={
  id:'treasure',name:'Treasure Push',blurb:'Push the heavy chest to the ship! Anybody can push (more robots push faster), and only the Clearer can roll the big rocks away.',color:'#ff8fab',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.chest={x:180,y:565,vx:0,vy:0,rot:0};this.wp=1;
    this.rocks=[{x:340,y:565,gone:false,prog:0,r:62},{x:555,y:440,gone:false,prog:0,r:62},{x:1090,y:495,gone:false,prog:0,r:62}];
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.x=100+r*30;p.y=480+p.i*22;});
  },
  progress(){const c=this.chest;return Math.round(dist(c.x,c.y,SHIP.x,SHIP.y))+'px to the ship, '+this.rocks.filter(r=>r.gone).length+'/3 rocks'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{
    const wg=g.createLinearGradient(0,0,0,H);wg.addColorStop(0,'#46b9f2');wg.addColorStop(1,'#2a8fd6');g.fillStyle=wg;g.fillRect(0,0,W,H);
    for(let i=0;i<60;i++){g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;const x=rng()*W,y=rng()*H;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y-5,x+28,y);g.stroke();}
    g.lineJoin='round';for(const [pad,c] of [[26,'rgba(255,255,255,.55)'],[14,'#f3dfa6']])TP_SAND.forEach(a=>{g.fillStyle=c;rrg(g,a[0]-pad,a[1]-pad,a[2]-a[0]+pad*2,a[3]-a[1]+pad*2,36);g.fill();});
    g.fillStyle='#f6e7b8';TP_SAND.forEach(a=>{rrg(g,a[0],a[1],a[2]-a[0],a[3]-a[1],26);g.fill();});
    for(let i=0;i<500;i++){const x=rng()*W,y=rng()*H;if(!TP_SAND.some(a=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3]))continue;g.fillStyle=rng()<.5?'rgba(190,150,80,.2)':'rgba(255,255,255,.35)';g.fillRect(x,y,rng()*3+1,rng()*2+1);}
    for(const [x,y,s] of [[40,430,1],[250,705,.9],[700,705,1],[740,170,1],[1130,170,1.1],[1235,310,1],[760,520,.8],[380,300,.8]]){g.fillStyle='rgba(10,50,30,.18)';g.beginPath();g.ellipse(x+14,y+8,30*s,9*s,0,0,7);g.fill();g.strokeStyle='#8a6a3a';g.lineWidth=8*s;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+10*s,y-34*s,x+4*s,y-66*s);g.stroke();g.fillStyle='#3fa95c';for(let k=0;k<6;k++){const a=k*1.05;g.beginPath();g.ellipse(x+4*s+Math.cos(a)*22*s,y-66*s+Math.sin(a)*10*s,24*s,7*s,a,0,7);g.fill();}}
    for(let i=0;i<14;i++){g.fillStyle=['#ffb3c7','#fff','#ffd9a8'][i%3];g.beginPath();g.ellipse(100+rng()*1100,250+rng()*420,5,3,rng()*3,0,7);g.fill();}
  });},
  onAct(p){sfx('oops');say(p,'arrow',1);},
  update(dt){
    this.t+=dt;const C=this.chest;
    for(const p of players){const r=this.role(p);p.px=p.x;p.py=p.y;movePlayer(p,dt,TP_SPD[r],null,[20,20,W-20,H-20]);
      if(!inSand(p.x,p.y,14)){if(inSand(p.px,p.y,14))p.x=p.px,p.vx=0;else if(inSand(p.x,p.py,14))p.y=p.py,p.vy=0;else{p.x=p.px;p.y=p.py;}}
      for(const rk of this.rocks)if(!rk.gone){const d=dist(p.x,p.y,rk.x,rk.y),m=rk.r+14;if(d<m){p.x=rk.x+(p.x-rk.x)/d*m;p.y=rk.y+(p.y-rk.y)/d*m;}}
      if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);
      if(r===2){const rk=this.rocks.find(k=>!k.gone&&dist(p.x,p.y,k.x,k.y)<=k.r+58);if(rk&&p.in.act){rk.prog+=dt/1.3;p.work=rk.prog;if(Math.random()<dt*14)fx({x:rk.x+rnd(-40,40),y:rk.y+rnd(-20,30),vy:-50,life:.5,size:3,col:'#d8c8a0'});if(rk.prog>=1){rk.gone=true;sfx('splash');burst(rk.x,rk.y,24,{col:'#cfeaff',speed:220});popText('rock away!',rk.x,rk.y-70,'#fff',24);}}else{p.work=0;}}
    }
    // push: players touching the chest and moving into it add their power
    let pw=0,pn=0,dx=0,dy=0;
    for(const p of players){const d=dist(p.x,p.y,C.x,C.y),m=CR+14;if(d<m){const nx=(p.x-C.x)/d,ny=(p.y-C.y)/d;p.x=C.x+nx*m;p.y=C.y+ny*m;}
      if(d<m+22){const l=Math.hypot(p.in.mx,p.in.my);if(l>.3){const ux=p.in.mx/l,uy=p.in.my/l,al=ux*(-(p.x-C.x)/d)+uy*(-(p.y-C.y)/d);if(al>-.1){const w=TP_POW[this.role(p)]*Math.max(.6,al);pw+=w;pn++;dx+=ux*w;dy+=uy*w;}}}}
    this.advanceWp();const l0=Math.hypot(dx,dy)||1,T=TP_WP[this.wp],pl=Math.hypot(T[0]-C.x,T[1]-C.y)||1;let ux=dx/l0*.3+(T[0]-C.x)/pl*.7,uy=dy/l0*.3+(T[1]-C.y)/pl*.7;const ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
    const tv=pw>=.5?Math.min(175,62+pw*38):0;   // ANY robot walking into the chest gets it rolling (more robots, and the Strong one, are faster); the chest steers itself along the beach, so pushing roughly the right way is enough
    this.pw=pw;this.pn=pn;this.need=0;C.vx=lerp(C.vx,ux*tv,1-Math.exp(-6*dt));C.vy=lerp(C.vy,uy*tv,1-Math.exp(-6*dt));
    const blockedBy=(x,y)=>!inSand(x,y,CR+34)||this.rocks.some(k=>!k.gone&&dist(x,y,k.x,k.y)<k.r+CR);
    let nx=C.x+C.vx*dt,ny=C.y+C.vy*dt;if(!blockedBy(nx,C.y))C.x=nx;else C.vx=0;if(!blockedBy(C.x,ny))C.y=ny;else C.vy=0;
    C.rot+=(Math.hypot(C.vx,C.vy)>5?.6:0)*dt*Math.sign(C.vx||1);if(tv>0&&Math.hypot(C.vx,C.vy)>20&&Math.random()<dt*10)fx({x:C.x-C.vx*.2,y:C.y+36,vy:-20,life:.5,size:3,col:'#e8d3a0'});if(!this.won&&dist(C.x,C.y,SHIP.x,SHIP.y)<80){winNow(this);}
    winTick(this,dt);
  },
  advanceWp(){const C=this.chest;while(this.wp<TP_WP.length-1&&dist(C.x,C.y,TP_WP[this.wp][0],TP_WP[this.wp][1])<50)this.wp++;},
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.role(p),C=this.chest;if(this.won)return I;
    this.advanceWp();
    const T=TP_WP[this.wp],l=Math.hypot(T[0]-C.x,T[1]-C.y)||1,ux=(T[0]-C.x)/l,uy=(T[1]-C.y)/l;
    const rk=this.rocks.find(k=>!k.gone);
    if(r===2&&rk){const cands=[];for(let a=0;a<8;a++){const an=a*Math.PI/4,x=rk.x+Math.cos(an)*97,y=rk.y+Math.sin(an)*97;if(inSand(x,y,14)&&dist(x,y,C.x,C.y)>58)cands.push([x,y]);}
      cands.sort((u,v)=>dist(p.x,p.y,u[0],u[1])-dist(p.x,p.y,v[0],v[1]));const g=cands[0]||[rk.x-97,rk.y];
      p.wpi=p.wpi||1;while(p.wpi<TP_WP.length-1&&dist(p.x,p.y,TP_WP[p.wpi][0],TP_WP[p.wpi][1])<44)p.wpi++;
      if(dist(p.x,p.y,rk.x,rk.y)>250&&dist(p.x,p.y,rk.x,rk.y)>dist(TP_WP[p.wpi][0],TP_WP[p.wpi][1],rk.x,rk.y)*.4)K.goto(TP_WP[p.wpi][0],TP_WP[p.wpi][1],12);
      else if(K.goto(g[0],g[1],10)||dist(p.x,p.y,rk.x,rk.y)<=rk.r+52)K.hold();return I;}
    const off=(r===0?0:(r===1?28:-28))+rankOf(this,p)*42*(r===2?-1:1),px=-uy*off,py=ux*off,sx=C.x-ux*(CR+16)+px,sy=C.y-uy*(CR+16)+py;
    if(dist(p.x,p.y,sx,sy)>14&&dist(p.x,p.y,C.x,C.y)>CR+34)K.goto(sx,sy,10);else if(dist(p.x,p.y,sx,sy)>14){K.goto(sx,sy,10);}else{I.mx=ux;I.my=uy;}
    return I;
  },
  /* a trail of bouncing arrows from the chest towards where it has to go next */
  drawGuide(t){if(this.won)return;const C=this.chest,T=TP_WP[this.wp],l=Math.hypot(T[0]-C.x,T[1]-C.y)||1,ux=(T[0]-C.x)/l,uy=(T[1]-C.y)/l;ctx.save();ctx.globalAlpha=.55;ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.lineWidth=2;
    for(let i=0;i<3;i++){const d=70+i*38+((t*40)%38),x=C.x+ux*d,y=C.y+uy*d;if(d>l-20)continue;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(uy,ux));ctx.beginPath();ctx.moveTo(-9,-11);ctx.lineTo(9,0);ctx.lineTo(-9,11);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();},
  /* push gauge above the chest: two full marks = rolling. One robot alone shows "bring a friend" */
  drawGauge(t){if(this.won)return;const C=this.chest,pw=this.pw||0,k=clamp(pw/2.5,0,1),on=pw>=.5;ctx.save();ctx.translate(C.x,C.y-86);rrect(-40,-9,80,18,9,'rgba(14,22,48,.75)','rgba(255,255,255,.4)',2);rrect(-37,-6,Math.max(6,74*k),12,6,on?'#7ee081':'#ffd23f');
    if(!on&&this.t>5)txt('walk INTO the chest to push it',0,-24,14,'#fff');ctx.restore();},
  drawRock(k,t){ctx.save();ctx.translate(k.x,k.y);shadowEll(8,36,70,20,.3);ctx.fillStyle='#8f949e';ctx.strokeStyle='#2c3347';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-58,18);ctx.quadraticCurveTo(-64,-24,-26,-50);ctx.quadraticCurveTo(10,-66,44,-40);ctx.quadraticCurveTo(70,-10,56,26);ctx.quadraticCurveTo(0,44,-58,18);ctx.fill();ctx.stroke();ctx.fillStyle='#b3b8c2';ctx.beginPath();ctx.moveTo(-34,-22);ctx.quadraticCurveTo(-12,-48,16,-40);ctx.quadraticCurveTo(-6,-28,-22,-8);ctx.fill();ctx.strokeStyle='rgba(30,40,60,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(10,-20);ctx.lineTo(24,4);ctx.lineTo(14,22);ctx.stroke();
    if(k.prog>0.02)ring(0,-80,16,k.prog,'#ffd23f');ctx.restore();},
  drawChest(C,t){ctx.save();ctx.translate(C.x,C.y);shadowEll(6,32,50,14,.32);const w=Math.hypot(C.vx,C.vy)>10?Math.sin(t*10)*1.5:0;ctx.rotate(w*.02);
    ctx.fillStyle='#a8683a';ctx.strokeStyle='#3a2212';ctx.lineWidth=3.5;rr(-44,-16,88,50,8);ctx.fill();ctx.stroke();ctx.fillStyle='#c98550';ctx.beginPath();ctx.moveTo(-44,-16);ctx.quadraticCurveTo(0,-62,44,-16);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd23f';ctx.strokeStyle='#8a5a00';ctx.lineWidth=2.5;for(const x of [-30,30]){ctx.fillRect(x-5,-42,10,76);ctx.strokeRect(x-5,-42,10,76);}ctx.beginPath();ctx.arc(0,-12,9,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#3a2212';ctx.fillRect(-2,-14,4,8);
    for(let i=0;i<3;i++)star(-18+i*18,-34+Math.sin(t*4+i)*2,5,t*2,'#fff6a8');ctx.restore();},
  drawShip(t){const x=SHIP.x+30,y=SHIP.y-6,bob=Math.sin(t*2)*4;ctx.save();ctx.translate(x,y+bob);shadowEll(0,60,90,16,.25);ctx.fillStyle='#8a5a2b';ctx.strokeStyle='#3a2212';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-82,10);ctx.quadraticCurveTo(-60,62,0,64);ctx.quadraticCurveTo(66,62,90,6);ctx.lineTo(-82,10);ctx.fill();ctx.stroke();ctx.fillStyle='#b27a40';ctx.fillRect(-70,2,148,14);ctx.strokeRect(-70,2,148,14);
    ctx.fillStyle='#5a3a1a';ctx.fillRect(-4,-92,8,98);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(8,-88);ctx.quadraticCurveTo(54+Math.sin(t*3)*5,-52,8,-14);ctx.fill();ctx.stroke();star(32,-52,9,0,'#ffd23f','#a46a00');ctx.fillStyle='#4cc9f0';ctx.beginPath();ctx.moveTo(-8,-88);ctx.lineTo(-30,-80);ctx.lineTo(-8,-72);ctx.fill();ctx.stroke();ctx.restore();},
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    for(let i=0;i<6;i++){ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(40+i*230+Math.sin(t+i)*10,60+(i%2)*14,40,8,0,0,7);ctx.fill();}
    this.drawShip(t);
    const dr=[];this.rocks.forEach(k=>{if(!k.gone)dr.push({y:k.y+30,f:()=>this.drawRock(k,t)});});dr.push({y:this.chest.y+30,f:()=>this.drawChest(this.chest,t)});players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));
    this.drawGuide(t);
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());this.drawGauge(t);fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-124));this.drawHud(t);
  },
  drawPlayer(p,t){const r=this.role(p),h=r===0?80:70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);drawBot(p,p.x,p.y,h,p.moving?'run':(p.work>0?'power':'idle'),p.face,{bob,hat:r===2?'hardhat':(r===1?'sunhat':null)});
    if(r===0){ctx.save();ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.fillStyle='#ff8fab';for(const s of [-1,1]){ctx.fillRect(p.x+s*h*.36-5,p.y-h*.5,10,14);ctx.strokeRect(p.x+s*h*.36-5,p.y-h*.5,10,14);}ctx.restore();}
    if(p.work>.02)ring(p.x,p.y-h-30,16,p.work,'#ffd23f');drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],TP_N[r]);},
  drawHud(t){const C=this.chest,k=1-clamp(dist(C.x,C.y,SHIP.x,SHIP.y)/1000,0,1);rrect(14,10,300,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('CHEST TO THE SHIP',24,30,13,'#bcd4ff','left');rrect(24,40,280,16,8,'rgba(255,255,255,.18)');rrect(24,40,Math.max(10,280*k),16,8,'#ffd23f');
    tipBar(this,'Walk INTO the chest together (two robots pushing the same way get it rolling, the Strong one counts double) · Clearer: stand by a rock and HOLD the button',22);
    if(this.won)winOverlay(this,'TREASURE ABOARD!','Yo ho ho, great teamwork!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#3fb0ee';ctx.fillRect(x,y,w,h);ctx.fillStyle='#f3dfa6';rr(x+w*.05,y+h*.45,w*.8,h*.4,20);ctx.fill();ctx.save();ctx.translate(x+w*.42,y+h*.58);ctx.scale(.9,.9);this.drawChest({vx:0,vy:0,x:0,y:0},t);ctx.restore();ctx.save();ctx.translate(x+w*.8-SHIP.x-30,y+h*.5-SHIP.y);ctx.scale(.55,.55);ctx.restore();ctx.fillStyle='#8f949e';ctx.beginPath();ctx.ellipse(x+w*.7,y+h*.62,24,16,0,0,7);ctx.fill();ctx.restore();}
};
