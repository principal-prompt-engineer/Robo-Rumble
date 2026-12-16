/* ===== TRAVEL HUB =====  Get every passenger to where they want to go, using three vehicles that each run between two stations: a PLANE (airport to bus stop), a BUS (bus stop to ferry terminal) and a FERRY (ferry terminal to the island).
   The flags above the passengers show where they are going; most trips need two or three vehicles, so the drivers must hand passengers on to each other. DRIVER jobs are random: stand at your panel, HOLD to drive, PRESS to turn round at a station. Ten passengers to deliver. */
const HB_X=[150,470,820,1130],HB_N=['AIRPORT','BUS STOP','FERRY','ISLAND'],HB_C=['#4dabf7','#ffd43b','#51cf66','#ff8fab'],HB_V=['PLANE','BUS','FERRY'],HB_VC=['#74c0fc','#ffb347','#69db7c'],HB_GOAL=10,HB_PANEL=[{x:260,y:640},{x:640,y:640},{x:1020,y:640}],HB_Y=[250,390,530];
const HubGame={id:'hub',name:'Travel Hub',color:'#22d3ee',
  blurb:'Plane, bus and ferry! Passengers wait at the airport, the bus stop, the ferry and the island. Each driver runs one vehicle, and the passengers change vehicles to reach their flag.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=layerOf((g,rng)=>{kdSky(0,0,W,H,'#bfe9ff','#e8f7ff');g.fillStyle='#8fd878';g.fillRect(0,330,W,150);g.fillStyle='#4fb8e8';g.fillRect(780,480,W-780,150);g.fillStyle='#8a94a8';g.fillRect(HB_X[1],372,HB_X[2]-HB_X[1],36);g.fillStyle='rgba(255,255,255,.8)';for(let x=HB_X[1]+10;x<HB_X[2];x+=44)g.fillRect(x,388,22,5);
      g.fillStyle='#2b3350';g.fillRect(0,590,W,130);g.fillStyle='#bfe9ff';for(let x=HB_X[2]+20;x<W-60;x+=60){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;g.beginPath();g.moveTo(x,540);g.quadraticCurveTo(x+15,530,x+30,540);g.stroke();}});
    this.v=[0,1,2].map(i=>({u:0,dir:1,load:[],stop:0}));this.wait=[[],[],[],[]];this.spawned=0;this.sp=1;this.deliv=0;this.pid=0;this.home=[0,0,0,0];
    players.forEach((p,k)=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=HB_PANEL[r].x+(k%2?30:-30);p.y=HB_PANEL[r].y-10;});},
  progress(){return this.deliv+'/'+HB_GOAL+' delivered'+(this.won?' WON':'');},
  pos(i,u){const x=HB_X[i]+(HB_X[i+1]-HB_X[i])*u;return {x,y:HB_Y[i]+(i===0?-Math.sin(u*Math.PI)*60:0)};},
  update(dt){this.t+=dt;pgTick(dt);
    if(!this.won){
      this.sp-=dt;if(this.sp<=0&&this.spawned<HB_GOAL+2&&this.wait.reduce((a,w)=>a+w.length,0)<5){this.sp=3.2;const o=Math.floor(Math.random()*4);let d;do{d=Math.floor(Math.random()*4);}while(d===o);this.wait[o].push({id:++this.pid,d});this.spawned++;sfx('rain');}
      for(let i=0;i<3;i++){const V=this.v[i],drivers=players.filter(p=>this.role(p)===i),near=p=>kdOn(p,HB_PANEL[i],110);
        const hold=drivers.some(p=>p.in.act&&near(p)),press=drivers.some(p=>p.in.pressed&&near(p)),atEnd=V.u<=0||V.u>=1;V.bt=Math.max(0,(V.bt||0)-dt);
        if(press&&atEnd){V.dir=V.u>=1?-1:1;sfx('pick');}
        if(hold&&!(V.u>=1&&V.dir>0)&&!(V.u<=0&&V.dir<0))V.u=clamp(V.u+V.dir*dt*.3,0,1);
        if(V.u<=0||V.u>=1){const h=V.u>=1?i+1:i;if(!V.arrived){V.arrived=true;this.alight(i,h);}
          if(V.bt<=0&&V.load.length<4){const q=this.wait[h].find(q=>(q.d>h?h:h-1)===i);if(q){this.wait[h].splice(this.wait[h].indexOf(q),1);V.load.push(q);V.bt=.35;sfx('pick');}}}   // passengers climb aboard one by one while the vehicle waits at a station
        else V.arrived=false;}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  alight(i,h){const V=this.v[i];let n=0;for(const q of V.load.splice(0)){if(q.d===h){this.home[h]++;this.deliv++;n++;burst(HB_X[h],360,12,{col:HB_C[h],speed:130,add:true});popText('delivered!',HB_X[h],300,'#fff',22);}else this.wait[h].push(q);}   // everybody gets off; those who are home are delivered, the others wait here for their next vehicle
    if(n){sfx('good');}if(this.deliv>=HB_GOAL&&!this.won){confetti(640,300,40);winNow(this);}},
  waitingFor(i,h){return this.wait[h].filter(q=>(q.d>h?h:h-1)===i).length;},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;const V=this.v[r];K.goto(HB_PANEL[r].x+(p.i%2?30:-30),HB_PANEL[r].y-10,10);if(!kdOn(p,HB_PANEL[r],100))return I;
    if(V.u>0&&V.u<1){K.hold();return I;}
    const here=V.u>=1?r+1:r,other=V.u>=1?r:r+1,toward=V.u>=1?-1:1;
    if(this.waitingFor(r,here)>0&&V.load.length<4)return I;   // somebody is still climbing aboard
    if(V.load.length>0||this.waitingFor(r,other)>0){if(V.dir!==toward){if(V.bt<=0)K.press(.5);return I;}K.hold();}
    return I;},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    for(let i=0;i<3;i++){ctx.strokeStyle=HB_VC[i];ctx.lineWidth=5;ctx.setLineDash([12,10]);ctx.beginPath();for(let u=0;u<=1.001;u+=.04){const q=this.pos(i,u);if(u===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);}ctx.stroke();ctx.setLineDash([]);}
    HB_X.forEach((x,h)=>{shadowEll(x,430,52,12,.25);rrect(x-48,372,96,52,12,HB_C[h],'#243050',3.5);txt(HB_N[h],x,404,15,'#fff');
      for(let k=0;k<Math.min(8,this.home[h]);k++){const px=x-42+k*12,py=452+(k%2)*9-Math.abs(Math.sin(t*5+k))*4;ctx.fillStyle=HB_C[h];ctx.strokeStyle='#243050';ctx.lineWidth=2;rr(px-5,py,10,15,4);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe0b8';ctx.beginPath();ctx.arc(px,py-5,7,0,7);ctx.fill();ctx.stroke();}
      this.wait[h].forEach((q,k)=>{const px=x-40+(k%4)*27,py=346-Math.floor(k/4)*34;ctx.fillStyle='#ffe0b8';ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(px,py,10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=HB_C[q.d];ctx.beginPath();ctx.moveTo(px,py-12);ctx.lineTo(px+16,py-18);ctx.lineTo(px,py-24);ctx.fill();ctx.stroke();});});
    for(let i=0;i<3;i++){const V=this.v[i],q=this.pos(i,V.u),vc=HB_VC[i];ctx.save();ctx.translate(q.x,q.y);const flip=V.dir<0?-1:1;ctx.scale(flip,1);ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.fillStyle=vc;
      if(i===0){ctx.beginPath();ctx.ellipse(0,0,50,16,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(-30,-34);ctx.lineTo(8,-4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-40,-4);ctx.lineTo(-52,-24);ctx.lineTo(-26,-4);ctx.fill();ctx.stroke();}
      else if(i===1){rr(-44,-24,88,40,10);ctx.fill();ctx.stroke();ctx.fillStyle='#9bd8ff';for(let k=0;k<3;k++)ctx.fillRect(-34+k*24,-18,18,14);ctx.fillStyle='#243050';for(const x of [-26,26]){ctx.beginPath();ctx.arc(x,18,9,0,7);ctx.fill();}}
      else{ctx.beginPath();ctx.moveTo(-54,-6);ctx.lineTo(54,-6);ctx.lineTo(40,20);ctx.lineTo(-40,20);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';rr(-24,-30,48,24,6);ctx.fill();ctx.stroke();}
      ctx.restore();V.load.forEach((p_,k)=>{const px=q.x-30+k*20,py=q.y-34;ctx.fillStyle='#ffe0b8';ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,8,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=HB_C[p_.d];ctx.beginPath();ctx.moveTo(px,py-9);ctx.lineTo(px+13,py-14);ctx.lineTo(px,py-19);ctx.fill();});
      const pa=HB_PANEL[i];rrect(pa.x-110,pa.y-62,220,92,16,'rgba(14,22,48,.78)',vc,4);txt(HB_V[i],pa.x,pa.y-34,17,vc);kdBar(pa.x-80,pa.y-22,160,12,V.u,vc);txt('HOLD: drive   PRESS: turn round',pa.x,pa.y+20,13,'#fff');
      if(players.some(p=>this.role(p)===i&&kdOn(p,pa,110)&&p.in.act))glow(pa.x,pa.y-10,90,vc,.4);}
    pgPlayers(this,p=>p.moving?'run':(p.in.act?'cheer':'idle'),p=>HB_V[this.role(p)],66);fxDraw();
    pgHud('DELIVERED',HB_GOAL,this.deliv,()=>'#22d3ee');tipBar(this,'Stand at your vehicle\'s panel · HOLD to drive · PRESS at a station to turn round · passengers change vehicles to reach their flag colour',24);
    if(this.won)winOverlay(this,'EVERYBODY ARRIVED!','What a team of drivers!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#bfe9ff','#e8f7ff');ctx.fillStyle='#8fd878';ctx.fillRect(x,y+h*.45,w,h*.3);ctx.fillStyle='#4fb8e8';ctx.fillRect(x+w*.6,y+h*.6,w*.4,h*.4);
    for(let i=0;i<4;i++){rrect(x+w*(.1+i*.22),y+h*.6,w*.16,h*.14,6,HB_C[i],'#243050',2);}ctx.fillStyle='#74c0fc';ctx.beginPath();ctx.ellipse(x+w*.3,y+h*.25,h*.14,h*.05,0,0,7);ctx.fill();ctx.fillStyle='#ffb347';rrect(x+w*.45,y+h*.5,h*.3,h*.1,4,'#ffb347','#243050',2);ctx.fillStyle='#69db7c';ctx.fillRect(x+w*.78,y+h*.82,h*.3,h*.07);ctx.restore();}
};
