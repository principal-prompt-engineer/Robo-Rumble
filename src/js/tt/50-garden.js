/* ===== GAME 3: MAGIC GARDEN =====
   Three players control three different parts of the garden: the GARDENER plants seeds, the CLOUD waters them, the SUN makes them bloom.
   A bed needs all three, in that order. If rain and sunshine land on a seeded bed together, a RAINBOW makes it bloom at once.
   Jobs rotate every time you play. Nothing can go wrong: plants just wait for their helpers. */
const GD_N=['GARDENER','CLOUD','SUN'],GD_C=['#7ee081','#8fb8ff','#ffd23f'],FLOWER=['#ff8fab','#ffd23f','#c3a6ff','#ff9f68','#7fd4ff','#ff6fb5'];
const SHED={x:112,y:600},BEDS=[[330,290],[640,290],[950,290],[330,480],[640,480],[950,480]];
const GardenGame={
  id:'garden',name:'Magic Garden',blurb:'One plants, one makes rain, one brings sunshine. Together, make every flower bloom!',color:'#ff8fab',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.flies=[];this.bows=[];
    this.beds=BEDS.map((b,i)=>({x:b[0],y:b[1],state:0,wet:0,sun:0,col:FLOWER[i%FLOWER.length],ph:i*1.3,bloomT:0}));
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.rain=false;
      if(r===0){p.x=SHED.x+80;p.y=SHED.y-10;}else{p.x=[0,420,860][r];p.y=r===1?150:170;}});
  },
  progress(){return this.beds.filter(b=>b.state===3).length+'/'+this.beds.length+' in bloom';},
  makeLayer(){
    const L=document.createElement('canvas');L.width=W;L.height=H;const g=L.getContext('2d'),rng=mulberry(21);
    for(let i=0;i<16;i++){g.fillStyle=i%2?'#7dcf68':'#88d672';g.fillRect(i*80,0,80,H);}
    for(let i=0;i<1400;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.07)':'rgba(10,70,30,.1)';g.fillRect(rng()*W,rng()*H,rng()*3+1,rng()*5+1);}
    g.strokeStyle='#e2cc98';g.lineWidth=46;g.lineCap='round';g.beginPath();g.moveTo(SHED.x+30,SHED.y-20);g.bezierCurveTo(300,640,420,420,640,385);g.bezierCurveTo(860,350,1000,400,1180,380);g.stroke();
    g.strokeStyle='#eedcae';g.lineWidth=30;g.stroke();
    // pond
    const pg=g.createRadialGradient(1150,610,10,1150,610,120);pg.addColorStop(0,'#9be3ff');pg.addColorStop(1,'#3aa7e8');g.fillStyle='#cfd8e6';g.beginPath();g.ellipse(1150,610,128,66,0,0,7);g.fill();g.fillStyle=pg;g.beginPath();g.ellipse(1150,610,116,56,0,0,7);g.fill();
    for(const [x,y] of [[1110,600],[1170,625],[1200,590],[1130,640]]){g.fillStyle='#4fbf6a';g.beginPath();g.arc(x,y,12,.3,6);g.lineTo(x,y);g.fill();}
    // hedge border
    g.fillStyle='#2f8f4e';for(let x=-10;x<W+20;x+=34){for(const y of [42,H-6]){g.beginPath();g.arc(x,y,26,0,7);g.fill();}}
    g.fillStyle='#3fa95c';for(let x=6;x<W+20;x+=34){for(const y of [36,H-12]){g.beginPath();g.arc(x,y,22,0,7);g.fill();}}
    for(let i=0;i<70;i++){const x=rng()*W,y=70+rng()*(H-110);if(BEDS.some(b=>Math.abs(b[0]-x)<110&&Math.abs(b[1]-y)<90))continue;g.fillStyle=['#fff','#ffe066','#ff9ec4','#c3a6ff'][i%4];g.beginPath();g.arc(x,y,2.6,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(x,y,1,0,7);g.fill();}
    for(const [x,y,s] of [[60,150,1.2],[1230,160,1.2],[1240,420,1.1],[50,380,1]]){g.fillStyle='rgba(10,40,20,.2)';g.beginPath();g.ellipse(x+8*s,y+6*s,24*s,10*s,0,0,7);g.fill();g.fillStyle='#7a5230';g.fillRect(x-3*s,y-6*s,6*s,14*s);for(const [c,dx,dy,r] of [['#2f8f4e',0,-22,20],['#3fa95c',-9,-32,16],['#4fbf6a',9,-30,15],['#68d27d',0,-42,13]]){g.fillStyle=c;g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();}}
    // beds
    for(const b of BEDS){g.fillStyle='rgba(10,40,20,.25)';rrg(g,b[0]-80,b[1]-50,170,116,18);g.fill();g.fillStyle='#b0793e';rrg(g,b[0]-78,b[1]-56,156,112,16);g.fill();g.fillStyle='#8c5a2c';rrg(g,b[0]-70,b[1]-48,140,96,12);g.fill();const sg=g.createLinearGradient(0,b[1]-44,0,b[1]+44);sg.addColorStop(0,'#7b5230');sg.addColorStop(1,'#5e3d22');g.fillStyle=sg;rrg(g,b[0]-64,b[1]-42,128,84,10);g.fill();for(let i=0;i<14;i++){g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.arc(b[0]-56+((i*37)%112),b[1]-34+((i*53)%68),2.4,0,7);g.fill();}}
    return L;
  },
  onAct(p){
    const r=this.role(p);
    if(r!==0||this.won)return;
    if(!p.item){if(dist(p.x,p.y,SHED.x,SHED.y)<=96){p.item={k:Math.floor(rnd(0,6))};sfx('pick');burst(p.x,p.y-30,10,{col:'#ffe066',speed:100});}else say(p,'seed',1);return;}
    const bed=this.beds.find(b=>b.state===0&&dist(p.x,p.y,b.x,b.y+30)<=92);
    if(bed){bed.state=1;bed.col=FLOWER[p.item.k];p.item=null;sfx('plant');burst(bed.x,bed.y,12,{col:'#8a5a2b',speed:100});say(p,'drop',1.2);return;}
    sfx('oops');say(p,'arrow',1);
  },
  target(p){return {x:p.x,y:p.y+92};},
  update(dt){
    this.t+=dt;
    for(const p of players){const r=this.role(p);
      if(r===0){movePlayer(p,dt,235,null,[40,90,W-40,H-26]);}
      else{movePlayer(p,dt,r===1?215:200,null,[50,70,W-50,H-120]);}
      if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
      if(p.in.pressed&&r===0&&!this.won)this.onAct(p);
      p.active=(r>0)&&p.in.act&&!this.won;
    }
    const clouds=players.filter(p=>this.role(p)===1),suns=players.filter(p=>this.role(p)===2);
    for(const cl of clouds){if(cl.active&&Math.random()<dt*60)fx({x:cl.x+rnd(-40,40),y:cl.y+30,vx:rnd(-8,8),vy:rnd(260,340),life:.34,size:2.6,col:'#7fc8ff'});if(cl.active&&Math.random()<dt*2)sfx('rain');}
    for(const sn of suns){const st=this.target(sn);if(sn.active&&Math.random()<dt*22)fx({x:st.x+rnd(-50,50),y:st.y+rnd(-30,40),vy:rnd(-70,-30),life:.8,size:rnd(2,4),col:'#fff2a0',add:true});}
    for(const b of this.beds){
      const raining=clouds.some(c=>c.active&&dist(c.x,c.y+92,b.x,b.y)<=96),shining=suns.some(c=>c.active&&dist(c.x,c.y+92,b.x,b.y)<=96);
      if(b.state===1){
        if(raining&&shining){b.wet+=dt/.5;b.sun+=dt/.5;}
        else if(raining)b.wet=Math.min(1,b.wet+dt/1.4);
        else if(shining&&b.sun<.35)b.sun=Math.min(.35,b.sun+dt*.5);
        if(b.wet>=1&&b.sun>=1&&raining&&shining)this.bloom(b,true);else if(b.wet>=1)b.state=2;
        if(b.state===1&&shining&&!raining&&Math.random()<dt*.5)popText('needs rain first',b.x,b.y-70,'#fff',17);
      }else if(b.state===2){if(shining)b.sun=Math.min(1,b.sun+dt/1.4);if(b.sun>=1)this.bloom(b,false);}
      if(b.state===3)b.bloomT+=dt;
      if(raining&&b.state>=1&&b.state<3&&Math.random()<dt*10)fx({k:'ring',x:b.x+rnd(-40,40),y:b.y+rnd(-20,30),life:.5,size:3,grow:20,col:'#cfeaff'});
    }
    this.flies=this.flies.filter(f=>(f.life-=dt)>0);this.flies.forEach(f=>{f.a+=dt*2;f.x+=Math.cos(f.a*1.3)*50*dt+f.vx*dt;f.y+=Math.sin(f.a)*34*dt-14*dt;});
    this.bows=this.bows.filter(b=>(b.t+=dt)<2.2);
    if(!this.won&&this.beds.every(b=>b.state===3)){this.won=true;this.winT=0;sfx('win');confetti(W/2,80,70);}
    if(this.won){this.winT+=dt;if(Math.random()<dt*10)confetti(rnd(100,W-100),-10,2);if(Math.random()<dt*4)this.flies.push({x:rnd(100,W-100),y:rnd(200,600),a:rnd(0,6),vx:rnd(-20,20),life:6,col:FLOWER[Math.floor(rnd(0,6))]});
      if(this.winT>1.8&&players.some(p=>p.in.pressed&&!p.bot))this.done=true;if(this.winT>16)this.done=true;}
  },
  bloom(b,rainbow){b.state=3;b.wet=b.sun=1;b.bloomT=0;sfx('bloom');burst(b.x,b.y-30,24,{col:b.col,speed:200,add:true});for(let i=0;i<3;i++)this.flies.push({x:b.x,y:b.y-30,a:rnd(0,6),vx:rnd(-30,30),life:7,col:FLOWER[Math.floor(rnd(0,6))]});
    popText(rainbow?'RAINBOW!':'Bloom!',b.x,b.y-80,rainbow?'#fff':'#ffe9a8',rainbow?34:28);if(rainbow)this.bows.push({x:b.x,y:b.y,t:0});},
  bot(p,dt){
    const I={mx:0,my:0,act:false,pressed:false},r=this.role(p);p.bt=(p.bt||0)-dt;
    const goto=(x,y,stop)=>{const d=dist(p.x,p.y,x,y);if(d<(stop||10))return true;I.mx=(x-p.x)/d;I.my=(y-p.y)/d;return false;};
    if(this.won)return I;
    if(r===0){
      if(!p.item){if(goto(SHED.x+60,SHED.y-6,12)||dist(p.x,p.y,SHED.x,SHED.y)<=80){if(p.bt<=0){I.pressed=true;p.bt=.5;}}}
      else{const bed=this.beds.filter(b=>b.state===0).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(bed){if(goto(bed.x,bed.y+60,12)||dist(p.x,p.y,bed.x,bed.y+30)<=70){if(p.bt<=0){I.pressed=true;p.bt=.5;}}}}
    }else if(r===1){
      const bl=this.beds.filter(b=>b.state===1).sort((a,b)=>dist(p.x,p.y+92,a.x,a.y)-dist(p.x,p.y+92,b.x,b.y)),bed=bl[rankOf(this,p)%Math.max(1,bl.length)];
      if(bed){if(goto(bed.x,bed.y-92,8)||dist(p.x,p.y+92,bed.x,bed.y)<30)I.act=true;}
    }else{
      const bl=this.beds.filter(b=>b.state===2).sort((a,b)=>dist(p.x,p.y+92,a.x,a.y)-dist(p.x,p.y+92,b.x,b.y)),bed=bl[rankOf(this,p)%Math.max(1,bl.length)];
      if(bed){if(goto(bed.x,bed.y-92,8)||dist(p.x,p.y+92,bed.x,bed.y)<30)I.act=true;}
    }
    return I;
  },
  drawPlant(b,t){
    const x=b.x,y=b.y+10,sw=Math.sin(t*2+b.ph)*3;
    if(b.state===1){ctx.fillStyle='#6d4727';ctx.beginPath();ctx.ellipse(x,y+6,22,10,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.ellipse(x-6,y+3,9,3.5,0,0,7);ctx.fill();Icons.seed(x,y-8+Math.sin(t*3+b.ph)*2,8);}
    else if(b.state===2){ctx.fillStyle='#4a2f19';ctx.beginPath();ctx.ellipse(x,y+8,34,14,0,0,7);ctx.fill();ctx.strokeStyle='#4fbf6a';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y+6);ctx.quadraticCurveTo(x+sw,y-12,x+sw*1.3,y-24);ctx.stroke();ctx.fillStyle='#6fd47f';for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(x+s*12+sw,y-12,11,5,s*.6,0,7);ctx.fill();}ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(x+sw*1.3,y-30,7,0,7);ctx.fill();}
    else if(b.state===3){const k=easeOut(Math.min(1,b.bloomT/.8)),hh=70*k;ctx.strokeStyle='#3fa95c';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y+8);ctx.quadraticCurveTo(x+sw,y-hh*.5,x+sw*1.6,y-hh);ctx.stroke();ctx.fillStyle='#5fcf78';for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(x+s*16+sw*.6,y-hh*.35,15*k,6*k,s*.7,0,7);ctx.fill();}
      const fx_=x+sw*1.6,fy=y-hh;glow(fx_,fy,46*k,b.col,.4);for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.6;ctx.fillStyle=i%2?shade(b.col,1.1):b.col;ctx.strokeStyle='rgba(60,30,60,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(fx_+Math.cos(a)*15*k,fy+Math.sin(a)*15*k,11*k,7*k,a,0,7);ctx.fill();ctx.stroke();}ctx.fillStyle='#ffd23f';ctx.strokeStyle='#a46a00';ctx.lineWidth=2;ctx.beginPath();ctx.arc(fx_,fy,8*k,0,7);ctx.fill();ctx.stroke();}
  },
  drawFlyer(p,r,t){
    const x=p.x,y=p.y+Math.sin(t*2.2+p.i)*5,tg={x,y:p.y+92};
    // reticle on the ground shows where it lands
    ctx.save();ctx.globalAlpha=p.active?.75:.4;ctx.strokeStyle=GD_C[r];ctx.lineWidth=p.active?6:3.5;ctx.setLineDash([10,8]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.ellipse(tg.x,tg.y,r===1?64:58,r===1?32:30,0,0,7);ctx.stroke();ctx.restore();
    if(r===1){ctx.fillStyle='rgba(20,40,80,.16)';ctx.beginPath();ctx.ellipse(x+14,tg.y+14,70,22,0,0,7);ctx.fill();
      const dk=p.active?'#b9c8de':'#fff';ctx.fillStyle=dk;ctx.strokeStyle='#4a5f86';ctx.lineWidth=3;ctx.beginPath();for(const [dx,dy,rr_] of [[-46,8,26],[-18,-12,34],[18,-14,34],[46,6,28],[0,12,30]]){ctx.moveTo(x+dx+rr_,y+dy);ctx.arc(x+dx,y+dy,rr_,0,7);}ctx.fill();
      ctx.fillStyle=dk;for(const [dx,dy,rr_] of [[-46,8,26],[-18,-12,34],[18,-14,34],[46,6,28],[0,12,30]]){ctx.beginPath();ctx.arc(x+dx,y+dy,rr_-1.5,0,7);ctx.fill();}
      drawBot(p,x,y-14,52,p.active?'power':'idle',1,{});}
    else{glow(x,y,150,'#ffe066',.55);ctx.save();ctx.translate(x,y);ctx.rotate(t*.25);ctx.fillStyle='#ffd23f';ctx.strokeStyle='#d98c00';ctx.lineWidth=3;for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(-9,-62);ctx.lineTo(0,-(p.active?92:80));ctx.lineTo(9,-62);ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();
      const sg=ctx.createRadialGradient(x-10,y-12,4,x,y,58);sg.addColorStop(0,'#fff7b0');sg.addColorStop(1,'#ffc928');ctx.fillStyle=sg;ctx.strokeStyle='#d98c00';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,56,0,7);ctx.fill();ctx.stroke();
      drawBot(p,x,y+34,66,p.active?'cheer':'idle',1,{hat:'sunhat'});}
    drawTag(p,x,y-(r===1?72:108),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],GD_N[r]);
    if(p.active&&r===1)for(let i=0;i<3;i++){ctx.strokeStyle='rgba(127,200,255,.7)';ctx.lineWidth=2.4;const dx=-30+i*30,off=(t*400+i*60)%110;ctx.beginPath();ctx.moveTo(x+dx,y+40+off);ctx.lineTo(x+dx-2,y+52+off);ctx.stroke();}
  },
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    const dr=[];
    dr.push({y:SHED.y+30,f:()=>this.drawShed(t)});
    this.beds.forEach(b=>dr.push({y:b.y+30,f:()=>this.drawPlant(b,t)}));
    players.forEach(p=>{const r=this.role(p);if(r===0)dr.push({y:p.y,f:()=>this.drawGardener(p,t)});});
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    rrect(SHED.x-44,SHED.y-118,88,26,13,'#fff','#4a3020',3);txt('seeds',SHED.x,SHED.y-99,17,'#4a3020','center','rgba(255,255,255,.0)');
    for(const b of this.bows){const k=Math.sin(b.t/2.2*Math.PI);ctx.save();ctx.globalAlpha=k*.85;ctx.lineWidth=8;['#ff5c5c','#ff9f43','#ffe066','#7ee081','#5ec4ff','#9b8cff'].forEach((c,i)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.arc(b.x,b.y+10,60-i*7,Math.PI,0);ctx.stroke();});ctx.restore();}
    for(const f of this.flies){ctx.save();ctx.translate(f.x,f.y);const wing=Math.abs(Math.sin(animClock*14+f.a))*10+3;ctx.fillStyle=f.col;ctx.strokeStyle='rgba(50,30,60,.6)';ctx.lineWidth=1.4;for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*wing*.6,-2,wing,7,s*.5,0,7);ctx.fill();ctx.stroke();}ctx.fillStyle='#3a2a4a';ctx.fillRect(-1.5,-6,3,12);ctx.restore();}
    players.forEach(p=>{const r=this.role(p);if(r>0)this.drawFlyer(p,r,t);});
    fxDraw();players.forEach(p=>{const r=this.role(p);drawSay(p,p.x,p.y-(r===0?118:(r===1?112:140)));});
    this.drawHud(t);
  },
  drawShed(t){const x=SHED.x,y=SHED.y;shadowEll(x+14,y+34,70,14,.25);ctx.fillStyle='#b98250';ctx.strokeStyle='#4a3020';ctx.lineWidth=3;ctx.fillRect(x-58,y-34,116,64);ctx.strokeRect(x-58,y-34,116,64);ctx.strokeStyle='rgba(60,35,20,.4)';ctx.lineWidth=2;for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(x-58+i*19.3,y-34);ctx.lineTo(x-58+i*19.3,y+30);ctx.stroke();}
    ctx.fillStyle='#d9534f';ctx.strokeStyle='#4a2020';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-70,y-32);ctx.lineTo(x,y-74);ctx.lineTo(x+70,y-32);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff3c9';ctx.fillRect(x-18,y-6,36,36);ctx.strokeRect(x-18,y-6,36,36);
    FLOWER.slice(0,3).forEach((c,i)=>{rrect(x-46+i*30,y-24,22,26,4,'#fff','#4a3020',2);ctx.fillStyle=c;ctx.beginPath();ctx.arc(x-35+i*30,y-9,6,0,7);ctx.fill();});},
  drawGardener(p,t){const h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{hat:'hardhat',bob});
    if(p.item){const y=p.y-h-14+Math.sin(t*6)*2;ctx.fillStyle='#fff';ctx.strokeStyle='#4a3020';ctx.lineWidth=2.5;rr(p.x-14,y-18,28,36,5);ctx.fill();ctx.stroke();ctx.fillStyle=FLOWER[p.item.k];ctx.beginPath();ctx.arc(p.x,y-3,8,0,7);ctx.fill();ctx.fillStyle='#4fbf6a';ctx.fillRect(p.x-1.5,y+5,3,10);}
    drawTag(p,p.x,p.y-h-(p.item?48:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'GARDENER');},
  drawHud(t){
    rrect(14,10,300,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('FLOWERS IN BLOOM',24,30,13,'#bcd4ff','left');
    this.beds.forEach((b,i)=>{const x=36+i*44,on=b.state===3;ctx.fillStyle=on?b.col:'rgba(255,255,255,.18)';ctx.strokeStyle=on?'#fff':'rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,50,13,0,7);ctx.fill();ctx.stroke();if(on){ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(x,50,5,0,7);ctx.fill();}});
    if(this.t<18&&!this.won){ctx.save();ctx.globalAlpha=Math.min(1,(18-this.t)/2);rrect(W/2-350,H-62,700,46,18,'rgba(14,22,48,.78)');txt('Gardener plants · Cloud waters (hold button) · Sun shines (hold button) · together = rainbow!',W/2,H-33,16,'#fff');ctx.restore();}
    if(this.won){const k=easeOut(Math.min(1,this.winT/.8));ctx.save();ctx.globalAlpha=k*.35;ctx.fillStyle='#0b1530';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.translate(W/2,250);ctx.scale(.6+.4*k,.6+.4*k);txt('GARDEN IN BLOOM!',0,0,84,'#ffd23f');txt('Beautiful teamwork!',0,52,34,'#fff');if(this.winT>1.8)txt('press your button to go back',0,98,22,'#bcd4ff');ctx.restore();}
  }
};
function rrg(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);}
