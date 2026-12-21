/* ===== SKYDIVE FORMATIONS =====  Everybody jumps out of the plane together and flies through the sky, seen from above. A formation appears made of coloured rings: fly into the ring with YOUR colour and hold the button to grab hands with your friends.
   When everybody is in place and holding, the formation is made! Five formations (line, circle, V, diamond, star), then everybody opens their parachutes together. You need every skydiver: with fewer than the formation needs it cannot be made, so the game uses exactly the robots that play, and no extra computer skydivers are added. */
const SD_C=[640,380],SD_GOAL=5,SD_NAMES=['LINE','CIRCLE','V FORMATION','DIAMOND','STAR'];
function sdSlots(f,n,t){const out=[];const R=Math.min(240,70+n*34);for(let i=0;i<n;i++){let x,y;const a=i*Math.PI*2/n-Math.PI/2;
  if(f===0){x=(i-(n-1)/2)*Math.min(150,720/Math.max(1,n-1));y=0;}
  else if(f===1){x=Math.cos(a)*R;y=Math.sin(a)*R*.8;}
  else if(f===2){const s=i-(n-1)/2;x=s*80;y=Math.abs(s)*70-60;}
  else if(f===3){const rr=[0,1,2,3].map(k=>k);x=Math.cos(a)*R*(i%2?.55:1)*1.0;y=Math.sin(a)*R*(i%2?.55:1);if(n===3){x=[0,-150,150][i];y=[-130,100,100][i];}}
  else{const rr_=i%2?R*.5:R;x=Math.cos(a)*rr_;y=Math.sin(a)*rr_*.85;}
  const sw=f>=3?t*.4:0;const cx=Math.cos(sw),sx=Math.sin(sw);out.push({x:SD_C[0]+x*cx-y*sx*(f>=3?.3:0),y:SD_C[1]+y*cx+x*sx*(f>=3?.3:0)});}return out;}
const SkydiveGame={id:'skydive',name:'Skydive Formations',color:'#38bdf8',
  blurb:'Jump from the plane together! Fly into the ring with your colour and hold the button to grab hands. Make a line, a circle, a V, a diamond and a star, then open your parachutes together.',
  init(){this.t=0;this.won=false;this.winT=0;this.f=0;this.ph='fall';this.pt=0;this.hold=0;this.made=0;this.cl=Array.from({length:14},(_,i)=>({x:rnd(0,W),y:rnd(0,H),s:rnd(.6,1.6),k:i%3}));this.chute=0;this.land=0;
    this.birds=Array.from({length:3},(_,i)=>({x:rnd(100,W-100),y:rnd(0,H),v:rnd(130,200),ph:i*1.7}));this.bal={x:rnd(100,W-100),y:rnd(180,540)};   // birds and a hot-air balloon drift by (only drawn when the art is there)
    players.forEach((p,k)=>{p.x=300+k*(680/Math.max(1,players.length-1||1));p.y=130;p.vx=0;p.vy=60;p.face=1;p.item=null;p.say=null;p.stun=0;});},
  progress(){return this.made+'/'+SD_GOAL+' formations'+(this.won?' WON':'');},
  slots(){return sdSlots(this.f,players.length,this.t);},
  update(dt){this.t+=dt;this.pt+=dt;pgTick(dt);for(const c of this.cl){c.y-=dt*(180+c.s*60);if(c.y<-80){c.y=H+80;c.x=rnd(0,W);}}
    for(const b of this.birds){b.y-=b.v*dt;if(b.y<-70){b.y=H+70;b.x=rnd(80,W-80);}}this.bal.x+=dt*24;if(this.bal.x>W+150){this.bal.x=-150;this.bal.y=rnd(180,540);}
    if(!this.won){
      const S=this.slots();
      for(const p of players){const i=players.indexOf(p),ax=p.in.mx*420,ay=p.in.my*420;if(this.ph==='chute'||this.ph==='land'){p.vx*=.9;p.vy=lerp(p.vy,0,.05);}else{p.vx=lerp(p.vx,p.in.mx*270,1-Math.exp(-3*dt));p.vy=lerp(p.vy,p.in.my*270,1-Math.exp(-3*dt));}
        p.x=clamp(p.x+p.vx*dt,40,W-40);p.y=clamp(p.y+p.vy*dt,110,H-60);p.moving=Math.hypot(p.vx,p.vy)>30;p.face=p.vx>10?1:p.vx<-10?-1:p.face;}
      if(this.ph==='fall'){if(this.pt>2.2){this.ph='form';this.pt=0;}}
      else if(this.ph==='form'){const inPlace=players.every((p,i)=>dist(p.x,p.y,S[i].x,S[i].y)<48),holding=players.every(p=>p.in.act);
        if(inPlace&&holding)this.hold=Math.min(1,this.hold+dt/1.4);else this.hold=Math.max(0,this.hold-dt*.7);
        this.ready=inPlace;
        if(this.hold>=1){this.made++;this.f++;this.hold=0;sfx('bloom');confetti(SD_C[0],SD_C[1],30);burst(SD_C[0],SD_C[1],30,{col:'#fff',speed:250,add:true});if(this.f>=SD_GOAL){this.ph='chute';this.pt=0;this.press=players.map(()=>-9);}else{this.ph='next';this.pt=0;}}}
      else if(this.ph==='next'){if(this.pt>1.4){this.ph='form';this.pt=0;}}
      else if(this.ph==='chute'){players.forEach((p,k)=>{if(p.in.pressed)this.press[k]=this.t;});if(players.every((p,k)=>this.t-this.press[k]<1.2)){this.ph='land';this.pt=0;sfx('good');}}
      else if(this.ph==='land'){this.chute=Math.min(1,this.pt/1.2);if(this.pt>3){winNow(this);}}
    }
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,i=players.indexOf(p);if(this.won)return I;
    if(this.ph==='fall'){return I;}
    if(this.ph==='form'||this.ph==='next'){const S=this.slots()[i];K.goto(S.x,S.y,8);I.act=this.ph==='form'&&dist(p.x,p.y,S.x,S.y)<44;return I;}
    if(this.ph==='chute'){p.pc=(p.pc||0)-dt;if(p.pc<=0&&(this.t-this.press[i]>1.0)){p.pc=.9;K.press(.2);}}
    return I;},
  draw(){const t=animClock;ctx.save();kdSky(0,0,W,H,'#4aa8ff','#bfe6ff');
    // looking straight down: fields, a river and a road, slowly getting closer
    const z=1+Math.min(.5,this.f*.07)+(this.ph==='land'?this.chute*.7:0);ctx.save();ctx.translate(640,360);ctx.scale(z,z);ctx.translate(-640,-360);
    const bgOK=kbg('bg_skydive_ground',-2,-2,W+4,H+4);if(bgOK&&this.ph==='land'&&this.chute>0){ctx.save();ctx.globalAlpha=clamp(this.chute*1.5,0,1);kbg('bg_skydive_landing',-2,-2,W+4,H+4);ctx.restore();}   // the landing field fades in while the parachutes open
    if(!bgOK){for(let i=0;i<8;i++)for(let j=0;j<5;j++){ctx.fillStyle=['#6fae4f','#8cc45c','#c9c46a','#5f9a48','#b59a5c'][(i*3+j*7)%5];ctx.fillRect(i*170-30,j*160-30,164,154);}
    const line=(c,w,y,a)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(-40,y);ctx.bezierCurveTo(350,y-a,850,y+a,1320,y-40);ctx.stroke();};line('#4a9fd8',38,520,190);line('#d8d2c4',14,210,-120);
    for(let i=0;i<14;i++){const x=(i*397)%1240+20,y=(i*241)%660+30;ctx.fillStyle='#2f6b35';ctx.beginPath();ctx.arc(x,y,11,0,7);ctx.arc(x+15,y+7,9,0,7);ctx.fill();if(i%3===0){ctx.fillStyle='#d9534f';ctx.fillRect(x+40,y,20,16);}}}ctx.restore();
    if(this.bal)ks('kit_sky',6,this.bal.x,this.bal.y+Math.sin(this.t*.8)*6,150,{mid:true});
    for(const b of this.birds)ks('kit_sky',4+(Math.floor(this.t*4+b.ph)%2),b.x+Math.sin(this.t*.9+b.ph)*24,b.y,64,{mid:true});
    for(const c of this.cl){if(ks('kit_sky',1+c.k,c.x,c.y,0,{w:[300,230,180][c.k]*c.s*.55,mid:true,alpha:.85*(this.ph==='land'?1-this.chute:1)}))continue;ctx.fillStyle='rgba(255,255,255,.8)';for(const [dx,dy,r] of [[0,0,34],[38,-8,42],[80,0,32]]){ctx.beginPath();ctx.arc(c.x+dx*c.s,c.y+dy*c.s,r*c.s,0,7);ctx.fill();}}
    if(this.ph==='fall'){const k=this.pt/2.2;ctx.save();ctx.translate(640+(k)*-700,110-k*40);if(!ks('kit_sky',0,0,0,0,{w:300,mid:true})){ctx.fillStyle='#e8eef7';ctx.strokeStyle='#243050';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,130,30,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#4dabf7';ctx.beginPath();ctx.moveTo(-40,-4);ctx.lineTo(-10,-70);ctx.lineTo(40,-4);ctx.fill();ctx.stroke();}ctx.restore();txt('JUMP!',W/2,300,70,'#fff','center');}
    if(this.ph==='form'||this.ph==='next'){const S=this.slots();players.forEach((p,i)=>{const q=S[i],ok=dist(p.x,p.y,q.x,q.y)<48;ctx.save();ctx.globalAlpha=this.ph==='next'?.3:1;ctx.strokeStyle=p.color;ctx.lineWidth=ok?10:7;ctx.setLineDash(ok?[]:[12,9]);ctx.beginPath();ctx.arc(q.x,q.y,48,0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=(ok?.35:.12);ctx.fillStyle=p.color;ctx.fill();ctx.restore();
        if(!ok&&this.ph==='form'){ctx.save();ctx.strokeStyle=p.color;ctx.globalAlpha=.5;ctx.lineWidth=3;ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.restore();}});
      if(this.ph==='form'){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=5;ctx.beginPath();S.forEach((q,i)=>{const a=S[(i+1)%S.length];if(S.length>1&&(this.f!==0||i<S.length-1)){ctx.moveTo(q.x,q.y);ctx.lineTo(a.x,a.y);}});ctx.stroke();
        if(this.hold>0)kdBar(W/2-130,150,260,20,this.hold,'#7ee081');}}
    const SL=this.slots();players.forEach((p,k)=>{const open_=this.ph==='land'||this.ph==='chute',a=Math.hypot(SD_C[0]-p.x,SD_C[1]-p.y)>20?Math.atan2(SD_C[1]-p.y,SD_C[0]-p.x)+Math.PI/2:0,w=Math.sin(this.t*9+k)*3;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);ctx.lineCap='round';
      const landing=this.ph==='land'&&this.chute>.02,reach=this.ph==='form'&&p.in.act&&dist(p.x,p.y,SL[k].x,SL[k].y)<48,pose=reach?2:(this.ph==='chute'&&this.t-this.press[k]<.6?3:(Math.floor(this.t*3+k)%2));   // spread, flutter, reaching for hands, cheering
      let art=false;
      if(!landing||this.chute<.6)art=ks('kit_skydive',pose,0,0,116,{mid:true,tint:p.color});
      if(landing)art=ks('kit_skydive',4+(k%2),0,0,0,{w:(k%2?210:176)*this.chute,mid:true,tint:p.color})||art;   // round or wing parachute in the player's colour
      if(!art){
      const limb=(x1,y1,x2,y2,x3,y3)=>{for(const [c,lw] of [['#243050',15],[p.color,10]]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.stroke();}};
      for(const d of [-1,1]){limb(d*10,-10,d*32,-8+w,d*31,-32+w);limb(d*7,14,d*21,30,d*27,46-w);}
      ctx.fillStyle=p.color;ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(-14,-18,28,36,11);ctx.fill();ctx.stroke();ctx.fillStyle='#46506e';rr(-9,-7,18,21,6);ctx.fill();
      ctx.fillStyle='#dfe6f2';ctx.beginPath();ctx.arc(0,-28,12,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=p.color;ctx.fillRect(-3,-39,6,20);}
      if(open_&&!art){const c=this.ph==='land'?this.chute:0;if(c>0){ctx.scale(c,c);ctx.fillStyle=p.color;rr(-62,-30,124,52,24);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.beginPath();for(let x=-36;x<=36;x+=24){ctx.moveTo(x,-28);ctx.lineTo(x,20);}ctx.stroke();}}
      ctx.restore();drawTag(p,p.x,p.y-62,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'');});
    if(this.ph==='next'&&this.pt<1.2){const k=ease(clamp(this.pt/.35,0,1));ks('kit_sky',7,SD_C[0],SD_C[1]-20,0,{w:220*k*(1+.06*Math.sin(this.pt*10)),mid:true,alpha:clamp(2-this.pt*1.6,0,1)});}   // a golden star for every formation
    fxDraw();ctx.restore();
    if(this.ph==='form'||this.ph==='next')kdBanner(this.ph==='next'?'Next: '+SD_NAMES[this.f]:SD_NAMES[this.f]+(this.ready?' - HOLD THE BUTTON!':' - fly to your colour ring'),'#38bdf8',560,W/2,84);
    if(this.ph==='chute')kdBanner('PARACHUTES! Everybody PRESS the button together','#ffb347',640,W/2,84);
    pgHud('FORMATIONS',SD_GOAL,this.made,()=>'#38bdf8');tipBar(this,'Fly with the stick into the ring of YOUR colour, then everybody HOLD the button to grab hands · every skydiver is needed!',24);
    if(this.won)winOverlay(this,'PERFECT SKYDIVE!','Five formations, one team!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#4aa8ff','#bfe6ff');ctx.fillStyle='rgba(255,255,255,.85)';for(const [a,b] of [[.1,.2],[.78,.7],[.2,.78]]){ctx.beginPath();ctx.arc(x+w*a,y+h*b,h*.1,0,7);ctx.arc(x+w*a+h*.12,y+h*b-h*.03,h*.13,0,7);ctx.fill();}
    const cols=['#ff6b6b','#ffd43b','#4dabf7','#51cf66','#cc5de8'];for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2,px=x+w*.5+Math.cos(a)*h*.3,py=y+h*.5+Math.sin(a)*h*.26;ctx.strokeStyle=cols[i];ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py,h*.09,0,7);ctx.stroke();ctx.fillStyle=cols[i];ctx.beginPath();ctx.arc(px,py,h*.05,0,7);ctx.fill();}ctx.restore();}
};
