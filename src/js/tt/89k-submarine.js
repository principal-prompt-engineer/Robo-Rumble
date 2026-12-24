/* ===== SUBMARINE EXPLORERS =====  A yellow submarine explores a long winding cave. Three jobs, and the crew swaps seats twice on the way so everybody does every job:
   DEPTH (stick up and down: steer between the cave roof and floor), ENGINE (stick left and right: forward, and slowly backwards) and BUBBLES (button: blow a big friendly bubble ring).
   The bubble ring makes fish swim away shy and blows open the seaweed and sand that block the tunnel. Fish are never hurt: a pufferfish boings the sub backwards, a jellyfish gives it a
   tingle so the controls stop for a moment. The cave walls are soft (the sub slides along them and slows down). Pearls lie along the way. In the treasure cave at the end the whole crew holds
   their buttons together to open the treasure chest. Nothing can be lost: a bump only costs a little time. */
const SB_LEN=10400,SB_STEP=40,SB_N=Math.ceil((SB_LEN+600)/SB_STEP)+2,SB_ROLES=['DEPTH','ENGINE','BUBBLES'],SB_SWAPS=[3400,6900],SB_BLOCK=[2800,5600,7400,9700];
const SB_SQ=[[1900,260,250],[3700,240,245],[6100,260,250],[8300,260,248]],SB_CH=[[5000,440,540],[9000,400,520]];   // squeezes (x, half width, gap) and a wide chamber
function sbGap(x){let g=350+55*Math.sin(x/1100+1);for(const [sx,sw,sg] of SB_SQ){const d=Math.abs(x-sx);if(d<sw)g=lerp(g,sg,ease(1-d/sw));}for(const [cx_,cw,cg] of SB_CH){const d=Math.abs(x-cx_);if(d<cw)g=lerp(g,cg,ease(1-d/cw));}
  if(x<500)g=Math.max(g,420);if(x>SB_LEN-900)g=lerp(g,540,clamp((x-(SB_LEN-900))/300,0,1));return g;}
function sbCentre(x){let c=380+120*Math.sin(x/820+.6)+50*Math.sin(x/330+2.1)+34*Math.sin(x/170);if(x>SB_LEN-900)c=lerp(c,395,clamp((x-(SB_LEN-900))/300,0,1));return c;}
function sbPuffer(x,y,r,puff,shy,t){ctx.save();ctx.translate(x,y);const s=shy?.78:(puff?1.22:1);ctx.scale(s,s);
  ctx.fillStyle='#ffe066';ctx.strokeStyle='#243050';ctx.lineWidth=3;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ctx.save();ctx.rotate(a);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(r-2,-6);ctx.lineTo(r+(puff?15:9),0);ctx.lineTo(r-2,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
  ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.ellipse(0,r*.3,r*.62,r*.5,0,0,7);ctx.fill();
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(r-2,0);ctx.lineTo(r+22,-14+Math.sin(t*9)*4);ctx.lineTo(r+22,14-Math.sin(t*9)*4);ctx.closePath();ctx.fill();ctx.stroke();
  for(const ex of [-10,10]){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,-8,8,0,7);ctx.fill();ctx.stroke();if(shy){ctx.beginPath();ctx.moveTo(ex-4,-9);ctx.lineTo(ex+4,-6);ctx.stroke();}else{ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(ex-2,-7,3.5,0,7);ctx.fill();}}
  ctx.fillStyle='#243050';ctx.beginPath();ctx.ellipse(0,10,puff?6:4,puff?7:3,0,0,7);ctx.fill();
  if(shy){ctx.fillStyle='#bfe9ff';for(const [dx,dy] of [[-r+4,-r+6],[r-8,-r+2]]){ctx.beginPath();ctx.ellipse(dx,dy+Math.sin(t*12)*3,3,5,0,0,7);ctx.fill();}}ctx.restore();}
function sbJelly(x,y,t,shy){ctx.save();ctx.translate(x,y);ctx.globalAlpha=shy?.55:1;const w=34+Math.sin(t*4)*3,h=30-Math.sin(t*4)*3;ctx.lineCap='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(120,220,255,.9)';
  for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*9,6);for(let k=1;k<=5;k++)ctx.lineTo(i*9+Math.sin(t*5+k+i)*6,6+k*11);ctx.stroke();}
  const g=ctx.createLinearGradient(0,-h,0,8);g.addColorStop(0,'rgba(190,255,245,.95)');g.addColorStop(1,'rgba(90,200,255,.75)');ctx.fillStyle=g;ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-w,8);ctx.bezierCurveTo(-w,-h*1.5,w,-h*1.5,w,8);ctx.quadraticCurveTo(0,16,-w,8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#243050';for(const ex of [-10,10]){ctx.beginPath();ctx.arc(ex,-6,3.2,0,7);ctx.fill();}ctx.beginPath();ctx.arc(0,2,5,.2,Math.PI-.2);ctx.stroke();ctx.restore();}
function sbSub(x,y,t,tilt,thrust,tingle){ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  if(HOST.kit('kit_sub',0)){if(thrust>.05){ctx.fillStyle='rgba(255,255,255,'+(.3*thrust)+')';for(let i=0;i<4;i++){const px=-104-((t*120+i*24)%90);ctx.beginPath();ctx.arc(px,Math.sin(t*9+i)*8,5+i*1.5,0,7);ctx.fill();}}
    ks('kit_sub',0,0,0,0,{w:200,mid:true});if(tingle){ctx.strokeStyle='#fff6a0';ctx.lineWidth=3;for(let i=0;i<5;i++){const a=i*1.3+t*16;ctx.beginPath();ctx.moveTo(Math.cos(a)*60,Math.sin(a)*40);ctx.lineTo(Math.cos(a)*80,Math.sin(a)*54);ctx.stroke();}}ctx.restore();return;}
  ctx.scale(1.2,1.2);
  if(thrust>.05){ctx.fillStyle='rgba(255,255,255,'+(.25*thrust)+')';for(let i=0;i<4;i++){const px=-80-((t*120+i*24)%90);ctx.beginPath();ctx.arc(px,Math.sin(t*9+i)*8,5+i*1.5,0,7);ctx.fill();}}
  ctx.strokeStyle='#243050';ctx.lineWidth=3.4;ctx.lineJoin='round';
  ctx.save();ctx.translate(-80,0);ctx.rotate(t*(8+thrust*20));ctx.fillStyle='#8896b8';for(let i=0;i<3;i++){ctx.rotate(Math.PI*2/3);ctx.beginPath();ctx.ellipse(0,-15,5,15,0,0,7);ctx.fill();ctx.stroke();}ctx.restore();
  rrect(-8,-46,22,22,5,'#ffd23f','#243050',3.4);rrect(4,-60,22,10,4,'#ffd23f','#243050',3);   // periscope
  rrect(-78,-30,156,60,30,'#ffd23f','#243050',3.6);ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.ellipse(-8,-18,50,8,0,0,7);ctx.fill();
  ctx.fillStyle='#4dabf7';ctx.fillRect(-60,10,120,6);ctx.strokeRect(-60,10,120,6);
  rrect(-30,-22,70,38,16,'#16224a','#243050',3);   // the cabin window
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-12,-14,16,4,-.2,0,7);ctx.fill();
  if(tingle){ctx.strokeStyle='#fff6a0';ctx.lineWidth=3;for(let i=0;i<5;i++){const a=i*1.3+t*16;ctx.beginPath();ctx.moveTo(Math.cos(a)*50,Math.sin(a)*34);ctx.lineTo(Math.cos(a)*68,Math.sin(a)*46);ctx.stroke();}}
  ctx.restore();}
const SubmarineGame={id:'sub',name:'Submarine Explorers',color:'#0ea5e9',
  blurb:'All aboard the yellow submarine! One robot steers up and down, one drives forward and back, one blows big friendly bubbles that make the fish swim away and blow open seaweed in the tunnel. Explore the cave, collect pearls and open the treasure chest together! The crew swaps seats on the way.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.ph='cave';this.cam=0;this.pearls=0;this.energy=3;this.open=0;this.swapT=0;this.nextSwap=0;this.tingle=0;this.bump=0;this.scrape=0;this.bumps=0;
    this.sub={x:300,y:380,vx:0,vy:0};this.ce=[];this.fl=[];for(let i=0;i<SB_N;i++){const x=i*SB_STEP,g=sbGap(x),top=clamp(sbCentre(x)-g/2,80,650-g);this.ce.push(top);this.fl.push(top+g);}
    this.blocks=SB_BLOCK.map((x,i)=>({x,kind:i%2?'sand':'weed',open:0}));
    this.fish=[];const okX=x=>SB_SQ.every(q=>Math.abs(x-q[0])>q[1]+120)&&SB_BLOCK.every(b=>Math.abs(x-b)>260);
    for(let x=1000;x<SB_LEN-1100;x+=380+Math.random()*180){if(!okX(x))continue;const jelly=Math.random()<.4,cy=this.ceilAt(x),fy=this.floorAt(x);const y0=lerp(cy+85,fy-85,rnd(.2,.8));this.fish.push({t:jelly?'jel':'puf',x,y:y0,y0,ph:rnd(0,6),shy:0,sulk:0,r:jelly?34:32,vy:0});}
    this.shoals=Array.from({length:12},(_,i)=>{const x=700+i*((SB_LEN-1500)/12)+rnd(0,300);const cy=this.ceilAt(x),fy=this.floorAt(x);return {x,y:lerp(cy+50,fy-50,rnd(.2,.8)),scare:0,fish:Array.from({length:6},()=>({dx:rnd(-40,40),dy:rnd(-24,24),ph:rnd(0,6)}))};});
    this.pearlsAt=Array.from({length:10},(_,i)=>{const x=900+i*((SB_LEN-2300)/9)+rnd(-80,80),cy=this.ceilAt(x),fy=this.floorAt(x);return {x,y:i%2?fy-44:cy+44,got:false};});
    this.crystals=Array.from({length:84},(_,i)=>{const x=200+i*125+rnd(-40,40),top=i%2===0;return {x,top,s:rnd(.7,1.4),c:['#7fe8ff','#8bf5b0','#ffe066'][i%3]};});
    this.pulses=[];this.bub=Array.from({length:40},()=>({x:rnd(0,SB_LEN),y:rnd(60,680),s:rnd(.4,1.6)}));},
  ceilAt(x){const f=clamp(x/SB_STEP,0,SB_N-2),i=Math.floor(f);return lerp(this.ce[i],this.ce[i+1],f-i);},
  floorAt(x){const f=clamp(x/SB_STEP,0,SB_N-2),i=Math.floor(f);return lerp(this.fl[i],this.fl[i+1],f-i);},
  progress(){return Math.round(clamp(this.sub.x/SB_LEN,0,1)*100)+'%, '+this.pearls+' pearls'+(this.won?' WON':'');},
  stick(r,ax){const L=players.filter(p=>this.role(p)===r);return L.length?L.reduce((s,p)=>s+p.in[ax],0)/L.length:0;},
  scare(){const S=this.sub;for(const f of this.fish)if(dist(f.x,f.y,S.x,S.y)<360){f.shy=3.2;f.vy=(f.y>=S.y?1:-1)*240;}for(const s of this.shoals)if(dist(s.x,s.y,S.x,S.y)<420)s.scare=2.4;
    for(const b of this.blocks)if(!b.open&&b.x>S.x-20&&b.x-S.x<400){b.open=.001;sfx('bloom');}},
  update(dt){this.t+=dt;pgTick(dt);const S=this.sub;
    if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    this.tingle=Math.max(0,this.tingle-dt);this.bump=Math.max(0,this.bump-dt);this.scrape=Math.max(0,this.scrape-dt);this.swapT=Math.max(0,this.swapT-dt);
    this.energy=Math.min(3,this.energy+dt*.55);
    for(const p of players){p.x=S.x;p.y=S.y;}
    if(this.ph==='cave'){
      const ctrl=this.tingle>0?0:(this.bump>0?.25:1),my=this.stick(0,'my'),mx=this.stick(1,'mx');
      S.vy+=((this.tingle>0?28:my*200*ctrl)-S.vy)*Math.min(1,4*dt);S.vx+=(((mx>=0?mx*270:mx*110)*ctrl)-S.vx)*Math.min(1,2.5*dt);if(this.tingle>0)S.vx*=Math.max(0,1-1.5*dt);
      S.x=Math.max(130,S.x+S.vx*dt);S.y+=S.vy*dt;
      // soft cave walls: the sub slides along them
      let cy=0,fy=999;for(const dx of [-78,0,78]){cy=Math.max(cy,this.ceilAt(S.x+dx));fy=Math.min(fy,this.floorAt(S.x+dx));}
      if(S.y-36<cy){S.y=cy+36;if(S.vy<0)S.vy*=.2;if(S.vx>80&&this.scrape<=0){S.vx*=.55;this.scrape=.25;}}
      if(S.y+36>fy){S.y=fy-36;if(S.vy>0)S.vy*=.2;if(S.vx>80&&this.scrape<=0){S.vx*=.55;this.scrape=.25;}}
      if(this.scrape>.15&&Math.random()<.6)burst(S.x-this.cam+20,S.y+(S.y-36<=cy+1?-30:30),2,{col:'#fff6a0',speed:90,add:true});
      // seaweed and sand that block the tunnel
      for(const b of this.blocks){if(b.open>0)b.open=Math.min(1,b.open+dt*1.3);else if(S.x+94>b.x-46&&S.x<b.x){S.x=b.x-46-94;S.vx=Math.min(S.vx,0);}}
      // bubble power: a big friendly ring
      for(const p of players)if(this.role(p)===2&&p.in.pressed&&this.energy>=1){this.energy-=1;this.pulses.push({x:S.x,y:S.y,t:0});this.scare();sfx('good');break;}
      for(const k of this.pulses)k.t+=dt;this.pulses=this.pulses.filter(k=>k.t<.6);
      // the fish
      for(const f of this.fish){f.sulk=Math.max(0,f.sulk-dt);
        if(f.shy>0){f.shy-=dt;f.y+=f.vy*dt;f.x+=60*dt;const cy2=this.ceilAt(f.x)+f.r+8,fy2=this.floorAt(f.x)-f.r-8;if(f.y<cy2||f.y>fy2){f.y=clamp(f.y,cy2,fy2);f.vy*=-.3;}f.y0=f.y;}
        else{const amp=Math.min(80,(this.floorAt(f.x)-this.ceilAt(f.x))/2-f.r-40);f.y=clamp(f.y0+Math.sin(this.t*(f.t==='jel'?.9:1.2)+f.ph)*Math.max(20,amp),this.ceilAt(f.x)+f.r+8,this.floorAt(f.x)-f.r-8);f.x-=(f.t==='jel'?12:20)*dt;}
        if(f.shy<=0&&f.sulk<=0&&Math.abs(f.x-S.x)<f.r+84&&Math.abs(f.y-S.y)<f.r+36){
          if(f.t==='puf'){S.vx=-240;S.vy=(S.y>f.y?1:-1)*170;this.bump=.7;f.sulk=1.8;this.bumps++;sfx('oops');popText('boing!',S.x-this.cam,S.y-70,'#fff',24);}
          else{this.tingle=1.5;f.sulk=2.4;this.bumps++;sfx('oops');popText('tingle tingle!',S.x-this.cam,S.y-70,'#fff',22);}}}
      for(const s of this.shoals){if(s.scare>0){s.scare-=dt;s.x+=(s.x>S.x?1:-1)*200*dt;}}
      for(const q of this.pearlsAt)if(!q.got&&Math.abs(q.x-S.x)<74&&Math.abs(q.y-S.y)<54){q.got=true;this.pearls++;sfx('pick');burst(q.x-this.cam,q.y,10,{col:'#fff',speed:130,add:true});}
      for(const sw of SB_SWAPS)if(S.x>=sw&&this.nextSwap<SB_SWAPS.indexOf(sw)+1){this.nextSwap=SB_SWAPS.indexOf(sw)+1;this.roles=this.roles.map(r=>(r+1)%3);this.swapT=3;sfx('siren');}
      if(S.x>=SB_LEN-480){this.ph='final';this.pt=0;}}
    else if(this.ph==='final'){this.pt+=dt;const tx=SB_LEN-380,ty=(this.ceilAt(tx)+this.floorAt(tx))/2;S.x+=(tx-S.x)*Math.min(1,2*dt);S.y+=(ty-S.y)*Math.min(1,2*dt);S.vx=S.vy=0;
      const need=[0,1,2].filter(r=>players.some(p=>this.role(p)===r)),holding=need.filter(r=>players.some(p=>this.role(p)===r&&p.in.act));this.hold=holding;this.need=need;
      this.open=clamp(this.open+(holding.length===need.length?.5:-.25)*dt,0,1);
      if(this.open>=1){sfx('win');confetti(SB_LEN-130-this.cam,this.floorAt(SB_LEN-130)-60,50);winNow(this);}}
    this.cam=clamp(S.x-420,0,SB_LEN+160-W);
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p),S=this.sub;if(this.won)return I;
    if(this.ph==='final'){K.hold();return I;}
    const haz=this.fish.filter(f=>f.shy<=0&&f.sulk<=0&&f.x>S.x-30&&f.x<S.x+340),blk=this.blocks.find(b=>!b.open&&b.x>S.x&&b.x-S.x<420);
    if(r===0){const ax=S.x+220;let ty=(this.ceilAt(ax)+this.floorAt(ax))/2;const c=ty;for(const f of haz)if(Math.abs(f.y-ty)<92&&f.x<S.x+300){const room=(this.floorAt(f.x)-this.ceilAt(f.x))/2-f.r-40;ty=f.y>c?f.y-98:f.y+98;ty=clamp(ty,this.ceilAt(f.x)+40,this.floorAt(f.x)-40);}const pr=this.pearlsAt.find(q=>!q.got&&q.x>S.x-20&&q.x<S.x+260);if(pr&&!haz.some(f=>Math.abs(f.y-pr.y)<110&&f.x<pr.x+120&&f.x>pr.x-200))ty=pr.y;I.my=clamp((ty-S.y)/45,-1,1);}
    else if(r===1){let m=1;if(blk&&blk.x-S.x<300)m=0;else if(haz.some(f=>f.x<S.x+260&&Math.abs(f.y-S.y)<95))m=this.energy>=1?.5:.15;const cy=this.ceilAt(S.x+150),fy=this.floorAt(S.x+150);if(S.y-40<cy-10||S.y+40>fy+10)m=Math.min(m,.2);I.mx=m;}
    else{if(this.energy>=1&&((blk&&blk.x-S.x<360)||haz.some(f=>f.x<S.x+300&&Math.abs(f.y-S.y)<105)))K.press(.7);}
    return I;},
  draw(){const t=animClock,S=this.sub,cam=this.cam;
    const bgp=HOST.bg&&HOST.bg('bg_sub_cave');   // the picture is shown twice side by side, the second one mirrored so the join does not show
    if(bgp){const k0=Math.floor(cam*.12/1280);for(let k=k0;k<=k0+1;k++){ctx.save();ctx.translate(k*1280-cam*.12+(k%2?1280:0),0);if(k%2)ctx.scale(-1,1);ctx.drawImage(bgp,0,0,1280,H);ctx.restore();}}
    else{const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0f5a9c');bg.addColorStop(.5,'#0a3a72');bg.addColorStop(1,'#061a38');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(180,235,255,.07)';for(let i=0;i<5;i++){const rx=((i*330-cam*.15)%1500+1500)%1500-200;ctx.beginPath();ctx.moveTo(rx,0);ctx.lineTo(rx+120,0);ctx.lineTo(rx+330,H);ctx.lineTo(rx+150,H);ctx.closePath();ctx.fill();}
    ctx.fillStyle='rgba(8,24,60,.55)';ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W+40;x+=40){ctx.lineTo(x,470+Math.sin((x+cam*.3)/150)*70+Math.sin((x+cam*.3)/61)*24);}ctx.lineTo(W,H);ctx.closePath();ctx.fill();}
    for(const b of this.bub){const bx=((b.x-cam*.5)%W+W)%W,by=((b.y-t*28*b.s)%H+H)%H;ctx.strokeStyle='rgba(200,240,255,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,4*b.s,0,7);ctx.stroke();}
    // the cave walls
    const i0=Math.max(0,Math.floor(cam/SB_STEP)-1),i1=Math.min(SB_N-1,Math.ceil((cam+W)/SB_STEP)+1);
    for(const top of [true,false]){ctx.beginPath();ctx.moveTo(i0*SB_STEP-cam,top?-20:H+20);for(let i=i0;i<=i1;i++)ctx.lineTo(i*SB_STEP-cam,top?this.ce[i]:this.fl[i]);ctx.lineTo(i1*SB_STEP-cam,top?-20:H+20);ctx.closePath();
      const g=ctx.createLinearGradient(0,top?0:300,0,top?300:H);g.addColorStop(0,top?'#2a2447':'#4c4372');g.addColorStop(1,top?'#4c4372':'#2a2447');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#8f84bd';ctx.lineWidth=5;ctx.lineJoin='round';ctx.stroke();}
    for(const c of this.crystals){const sx=c.x-cam;if(sx<-40||sx>W+40)continue;const y=c.top?this.ceilAt(c.x):this.floorAt(c.x),d=c.top?1:-1;if(HOST.kit('kit_sub',11)){glow(sx,y+(c.top?30:-30),36,c.c,.3);ks('kit_sub',11,sx,y,0,{w:54*c.s,rot:c.top?Math.PI:0});continue;}ctx.save();ctx.translate(sx,y);ctx.scale(c.s,c.s*d);glow(0,22,34,c.c,.28+.12*Math.sin(t*2+c.x));ctx.fillStyle=c.c;ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-4,22);ctx.lineTo(0,34);ctx.lineTo(5,20);ctx.lineTo(10,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
    for(let x=Math.floor(cam/90)*90;x<cam+W+90;x+=90){const sx=x-cam,y=this.floorAt(x),k=((x/90)|0);if(k%2)continue;ctx.strokeStyle='#3dd68c';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,y+4);ctx.quadraticCurveTo(sx+Math.sin(t*2+x)*10,y-24,sx+Math.sin(t*2+x+1)*14,y-52-(k%3)*10);ctx.stroke();}
    // shoals, blockages, pearls
    for(const s of this.shoals){const sx=s.x-cam;if(sx<-100||sx>W+100)continue;ctx.fillStyle='#7fe8ff';ctx.strokeStyle='#243050';ctx.lineWidth=1.6;for(const f of s.fish){const fx=sx+f.dx+Math.sin(t*2+f.ph)*8,fy=s.y+f.dy+Math.sin(t*3+f.ph)*5,d=s.scare>0?(s.x>S.x?1:-1):-1;if(ks('kit_sub',5,fx,fy,0,{w:32,mid:true,flip:d<0}))continue;ctx.save();ctx.translate(fx,fy);ctx.scale(d,1);ctx.beginPath();ctx.ellipse(0,0,10,5,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(15,-5);ctx.lineTo(15,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}
    for(const b of this.blocks){const sx=b.x-cam;if(sx<-120||sx>W+120)continue;const cy=this.ceilAt(b.x),fy=this.floorAt(b.x),a=1-b.open;if(a<=0)continue;ctx.save();ctx.globalAlpha=a;ctx.lineCap='round';
      const bk=b.kind==='weed'?9:10;
      if(HOST.kit('kit_sub',bk)){ctx.save();ctx.beginPath();ctx.rect(sx-130,cy-2,260,fy-cy+4);ctx.clip();const n2=Math.ceil((fy-cy)/(bk===9?58:44))+1;for(let k=0;k<n2;k++){const yy=lerp(cy,fy,k/(n2-1)),off=Math.sin(k*2.3)*12+(b.open>0?(k%2?1:-1)*b.open*40:0);ks('kit_sub',bk,sx+off,yy,0,{w:bk===9?122:150,mid:true});}ctx.restore();}
      else if(b.kind==='weed'){ctx.strokeStyle='#243050';for(let k=0;k<16;k++){const yy=lerp(cy,fy,k/15);ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(sx-50,yy+Math.sin(k)*8);ctx.bezierCurveTo(sx-20,yy-26+Math.sin(t*2+k)*6,sx+20,yy+26+Math.cos(t*2+k)*6,sx+50,yy+Math.cos(k*2)*8);ctx.stroke();}
        ctx.strokeStyle=b.open>0?'#7ee081':'#3dd68c';for(let k=0;k<16;k++){const yy=lerp(cy,fy,k/15);ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(sx-50,yy+Math.sin(k)*8);ctx.bezierCurveTo(sx-20,yy-26+Math.sin(t*2+k)*6,sx+20,yy+26+Math.cos(t*2+k)*6,sx+50,yy+Math.cos(k*2)*8);ctx.stroke();}}
      else{for(let k=0;k<12;k++){const yy=lerp(cy,fy,k/11),xx=sx+Math.sin(k*2.3)*14;ctx.fillStyle='#d9b27c';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(xx,yy,48,(fy-cy)/11+8,0,0,7);ctx.fill();ctx.stroke();}}
      ctx.restore();if(!b.open&&b.x-S.x<520&&b.x>S.x){const by=(cy+fy)/2-4+Math.sin(t*6)*6;rrect(sx-62,by-22,124,40,14,'#fff','#4dabf7',4);txt('BUBBLES!',sx,by+7,19,'#243050','center','rgba(255,255,255,0)');}}
    for(const q of this.pearlsAt){if(q.got)continue;const sx=q.x-cam;if(sx<-30||sx>W+30)continue;glow(sx,q.y,26,'#bfe9ff',.4+.2*Math.sin(t*4+q.x));if(ks('kit_sub',6,sx,q.y,0,{w:36,mid:true}))continue;ctx.fillStyle='#f4fbff';ctx.strokeStyle='#243050';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(sx,q.y,13,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(sx-4,q.y-4,4,0,7);ctx.fill();}
    // the treasure chest in the last cave
    const chx=SB_LEN-130-cam,chy=this.floorAt(SB_LEN-130);if(chx>-120&&chx<W+120){const o=ease(this.open);glow(chx,chy-40,110,'#ffe066',.25+.5*o);
      if(ks('kit_sub',o<.4?7:8,chx,chy+10,0,{w:o<.4?124:136})){}else{ctx.save();ctx.translate(chx,chy);rrect(-50,-56,100,56,8,'#8a5a2b','#243050',4);ctx.fillStyle='#ffd23f';ctx.fillRect(-50,-34,100,8);ctx.save();ctx.translate(-50,-56);ctx.rotate(-o*1.1);rrect(0,-34,100,34,14,'#a8703c','#243050',4);ctx.fillStyle='#ffd23f';ctx.fillRect(0,-12,100,8);ctx.restore();
      if(o>0){ctx.fillStyle='#ffd23f';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(-30+i*12,-60-o*10-Math.sin(t*5+i)*4,7,0,7);ctx.fill();}}ctx.restore();}}
    // fish
    for(const f of this.fish){const sx=f.x-cam;if(sx<-90||sx>W+90)continue;if(f.t==='puf'){if(!ks('kit_sub',f.shy>0?3:(f.sulk>0?2:1),sx,f.y,0,{w:f.shy>0?88:(f.sulk>0?128:100),mid:true}))sbPuffer(sx,f.y,f.r,f.sulk>0,f.shy>0,t);}
      else if(!ks('kit_sub',4,sx,f.y+26+Math.sin(t*4)*3,0,{w:88,mid:true,alpha:f.shy>0?.55:1}))sbJelly(sx,f.y,t,f.shy>0);}
    // bubble rings
    for(const k of this.pulses){const r=k.t/.6*340,a=1-k.t/.6;for(let i=0;i<3;i++){ctx.strokeStyle='hsla('+((t*200+i*70)%360)+',90%,72%,'+(a*.85)+')';ctx.lineWidth=8-i*2;ctx.beginPath();ctx.arc(k.x-cam,k.y,Math.max(4,r-i*14),0,7);ctx.stroke();}}
    // the submarine with its crew in the window
    const sx=S.x-cam,tilt=clamp(S.vy/900,-.18,.18),thrust=clamp(S.vx/270,0,1);
    ctx.save();ctx.translate(sx,S.y);ctx.rotate(tilt);glow(110,0,150,'#fff6a0',.14);ctx.restore();
    sbSub(sx,S.y,t,tilt,thrust,this.tingle>0);
    const spr=!!HOST.kit('kit_sub',0);
    ctx.save();ctx.translate(sx,S.y);ctx.rotate(tilt);
    if(spr){ctx.fillStyle='#16224a';ctx.beginPath();ctx.ellipse(3,17,36,23,0,0,7);ctx.fill();ctx.clip();}else{ctx.scale(1.2,1.2);ctx.beginPath();ctx.rect(-28,-20,66,34);ctx.clip();}
    players.forEach((p,k)=>{const r=this.role(p),n=players.length,ox=n>1?-17+(k%3)*17:5;drawBot(p,spr?3+(n>1?-20+(k%3)*20:0)+Math.floor(k/3)*5:ox+(Math.floor(k/3)*5),spr?36:16,spr?36:40,this.tingle>0?'dizzy':(this.ph==='final'?(p.in.act?'cheer':'idle'):(r===2&&this.energy<3?'catch':'idle')),1,{bob:0,hat:r===0?'helmet':null});});ctx.restore();
    ctx.save();ctx.translate(sx,S.y);ctx.rotate(tilt);if(spr){ctx.fillStyle='rgba(180,230,255,.22)';ctx.beginPath();ctx.ellipse(3,17,36,23,0,0,7);ctx.fill();}else{ctx.scale(1.2,1.2);ctx.fillStyle='rgba(180,230,255,.22)';rr(-30,-22,70,38,16);ctx.fill();}ctx.restore();
    fxDraw();
    // crew panel, progress, bubble power
    rrect(W-330,10,316,88,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);
    for(let r=0;r<3;r++){const L=players.filter(p=>this.role(p)===r),y=34+r*26;txt(SB_ROLES[r],W-322,y,15,'#bcd4ff','left');L.slice(0,4).forEach((p,i)=>{ctx.fillStyle=p.color;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(W-228+i*26,y-5,10,0,7);ctx.fill();ctx.stroke();});txt(['stick up / down','stick left / right','press: bubble'][r],W-118,y,12,'#fff','left','rgba(0,0,0,0)');}
    rrect(14,10,330,72,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('CAVE',24,30,13,'#bcd4ff','left');kdBar(24,36,216,16,clamp(S.x/SB_LEN,0,1),'#4dabf7');txt(this.pearls+'/10',300,50,20,'#fff');ctx.fillStyle='#f4fbff';ctx.beginPath();ctx.arc(254,44,8,0,7);ctx.fill();ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.stroke();
    for(let i=0;i<3;i++){const on=this.energy>=i+1,part=clamp(this.energy-i,0,1);ctx.strokeStyle='rgba(255,255,255,'+(on?.95:.4)+')';ctx.lineWidth=3;ctx.fillStyle='rgba(160,230,255,'+(.15+.45*part)+')';ctx.beginPath();ctx.arc(sx-34+i*34,S.y+72,10+part*3,0,7);ctx.fill();ctx.stroke();}
    kdBanner(this.ph==='final'?'EVERYBODY: hold your button together!':(this.swapT>0?'SWAP SEATS! New jobs!':'Explore the cave: steer, drive and blow bubbles!'),this.swapT>0?'#f59e0b':'#0ea5e9',560,W/2,84);
    if(this.ph==='final'){const bx=W/2-150,by=H-150;rrect(bx,by,300,46,16,'rgba(14,22,48,.8)','rgba(255,255,255,.3)',2);(this.need||[0,1,2]).forEach((r,i)=>{const on=(this.hold||[]).includes(r);ctx.fillStyle=on?'#ffe066':'rgba(255,255,255,.25)';ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(bx+40+i*110,by+23,15,0,7);ctx.fill();ctx.stroke();txt(SB_ROLES[r],bx+40+i*110+22,by+28,12,'#fff','left','rgba(0,0,0,0)');});kdBar(bx,by-26,300,14,this.open,'#ffe066');}
    tipBar(this,'Depth: stick up and down · Engine: stick left and right · Bubbles: press for a big bubble (fish swim away, seaweed opens) · Collect the pearls · Open the treasure chest together at the end',26);
    if(this.won)winOverlay(this,'TREASURE FOUND!','You found '+this.pearls+' of 10 pearls and the treasure chest!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#0f5a9c');g.addColorStop(1,'#061a38');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    ctx.fillStyle='#3a3260';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h*.2);for(let i=10;i>=0;i--)ctx.lineTo(x+w*i/10,y+h*(.2+.12*Math.sin(i*1.3)));ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x+w,y+h);ctx.lineTo(x+w,y+h*.84);for(let i=10;i>=0;i--)ctx.lineTo(x+w*i/10,y+h*(.84-.1*Math.sin(i*1.7)));ctx.closePath();ctx.fill();
    ctx.save();ctx.translate(x+w*.38,y+h*.5+Math.sin(t*2)*h*.03);ctx.scale(h/330,h/330);sbSub(0,0,t,0,.6,false);ctx.restore();
    ctx.save();ctx.translate(x+w*.78,y+h*.44);ctx.scale(h/380,h/380);sbPuffer(0,0,32,false,true,t);ctx.restore();ctx.fillStyle='#f4fbff';for(const [px,py] of [[.6,.7],[.88,.72],[.5,.3]]){ctx.beginPath();ctx.arc(x+w*px,y+h*py,h*.035,0,7);ctx.fill();}ctx.restore();}
};
