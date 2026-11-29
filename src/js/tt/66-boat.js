/* ===== GAME 10: LIGHTHOUSE BOAT =====  A foggy night. LEFT OAR and RIGHT OAR each hold their button to row on their own side (both = straight, one = the boat turns). The LANTERN player swings the beam with the stick
   (hold the button for a big bright flash) so everyone can see the hidden rocks. Reach the lighthouse. Bumps are harmless. Roles are random each game. */
const BT_N=['LEFT OAR','RIGHT OAR','LANTERN'],BT_C=['#ff8fab','#4cc9f0','#ffd23f'],LH={x:1150,y:360},SEAT=[[[-6,-24],[-34,-24]],[[-6,24],[-34,24]],[[34,0],[12,0]]];
const wrapA=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
const BoatGame={
  id:'boat',name:'Lighthouse Boat',blurb:'Two row, one holds the lantern. Light up the rocks in the fog and steer to the lighthouse!',color:'#ffd23f',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.bump=0;this.best=1e9;this.stuckT=0;this.sign=1;this.boat={x:120,y:380,a:0,v:0,w:0};this.la=0;this.bright=0;
    const rng=mulberry(Math.floor(Math.random()*1e9));this.rocks=[];let tries=0;
    while(this.rocks.length<17&&tries++<600){const r=rng()*18+26,x=250+rng()*790,y=70+rng()*590;if(dist(x,y,this.boat.x,this.boat.y)<190||dist(x,y,LH.x,LH.y)<190)continue;if(this.rocks.some(q=>dist(x,y,q.x,q.y)<q.r+r+88))continue;this.rocks.push({x,y,r,ph:rng()*6});}
    this.fog=document.createElement('canvas');this.fog.width=W;this.fog.height=H;this.layer=this.makeLayer();
    players.forEach(p=>{p.item=null;p.say=null;p.face=1;p.vx=p.vy=0;p.x=0;p.y=0;});this.seat();
  },
  progress(){return Math.round(dist(this.boat.x,this.boat.y,LH.x,LH.y))+'px to the lighthouse'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1d4f8f');bg.addColorStop(1,'#12335f');g.fillStyle=bg;g.fillRect(0,0,W,H);for(let i=0;i<160;i++){g.strokeStyle='rgba(180,220,255,.16)';g.lineWidth=2;const x=rng()*W,y=rng()*H;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+16,y-6,x+32,y);g.stroke();}});},
  seat(){const b=this.boat,c=Math.cos(b.a),s=Math.sin(b.a);players.forEach(p=>{const r=this.role(p),q=SEAT[r][Math.min(1,rankOf(this,p))];p.x=b.x+q[0]*c-q[1]*s;p.y=b.y+q[0]*s+q[1]*c;});},
  onAct(){},
  update(dt){
    this.t+=dt;const b=this.boat;
    const Ls=players.filter(p=>this.role(p)===0),Rs=players.filter(p=>this.role(p)===1),Ts=players.filter(p=>this.role(p)===2),fr=a=>a.filter(p=>p.in.act).length/Math.max(1,a.length);
    if(!this.won){let acc=0,tq=0;const lf=fr(Ls),rf=fr(Rs);acc+=62*lf+62*rf;tq+=1.5*lf-1.5*rf;
      b.v+=acc*dt;b.v*=Math.exp(-.55*dt);b.w+=tq*dt;b.w*=Math.exp(-2.2*dt);b.a+=b.w*dt;b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt;
      if(b.x<30){b.x=30;b.v*=.5;}if(b.x>W-30){b.x=W-30;b.v*=.5;}if(b.y<50){b.y=50;b.v*=.5;}if(b.y>H-30){b.y=H-30;b.v*=.5;}
      this.bump=Math.max(0,this.bump-dt);
      for(const k of this.rocks){const d=dist(b.x,b.y,k.x,k.y),m=k.r+30;if(d<m){b.x=k.x+(b.x-k.x)/d*m;b.y=k.y+(b.y-k.y)/d*m;if(this.bump<=0){this.bump=.6;sfx('place');popText('bonk!',b.x,b.y-50,'#fff',24);burst(b.x,b.y,12,{col:'#cfeaff',speed:140});}b.v*=-.3;b.w+=(Math.random()-.5)*.8;}}
      const dl=dist(b.x,b.y,LH.x,LH.y);if(dl<this.best-30){this.best=dl;this.stuckT=0;}else{this.stuckT+=dt;if(this.stuckT>10){this.stuckT=0;this.sign=-this.sign;this.best=dl+1;}}
      if(dl<120)winNow(this);}
    const sx=Ts.reduce((a,p)=>a+p.in.mx,0),sy=Ts.reduce((a,p)=>a+p.in.my,0),l=Math.hypot(sx,sy);if(l>.3){this.la+=wrapA(Math.atan2(sy,sx)-this.la)*Math.min(1,dt*7);}
    this.bright=clamp(this.bright+(Ts.some(p=>p.in.act)?1:-1)*dt*5,0,1);
    if(Math.abs(b.v)>40&&Math.random()<dt*20)fx({x:b.x-Math.cos(b.a)*30,y:b.y-Math.sin(b.a)*30,vx:rnd(-20,20),vy:rnd(-20,20),life:.8,size:rnd(3,6),col:'rgba(255,255,255,.7)',k:'dot'});
    this.seat();for(const p of players){if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}}
    winTick(this,dt);
  },
  bot(p,dt){
    const I={mx:0,my:0,act:false,pressed:false},r=this.role(p),b=this.boat;if(this.won)return I;
    let ax=LH.x-b.x,ay=LH.y-b.y;const d=Math.hypot(ax,ay)||1;ax/=d;ay/=d;
    for(const k of this.rocks){const dd=dist(b.x,b.y,k.x,k.y);if(dd<k.r+170){const w=(1-(dd-k.r-30)/140);const ux=(b.x-k.x)/dd,uy=(b.y-k.y)/dd;const side=Math.sign(ux*(-ay)+uy*ax)||1;ax+=ux*w*1.4+(-uy*side)*w*0.2*0;ay+=uy*w*1.4;}}
    if(b.y<150)ay+=(150-b.y)/150*1.6;if(b.y>H-120)ay-=(b.y-(H-120))/120*1.6;if(b.x<100)ax+=(100-b.x)/100*1.2;if(b.x>W-100)ax-=(b.x-(W-100))/100*1.2;   // stay off the edges
    const da=Math.atan2(ay,ax)+(this.stuckT>4?this.sign*1.15:0),e=wrapA(da-b.a);   // stuck for a while: try a detour
    if(r===0)I.act=e>-.14;else if(r===1)I.act=e<.14;else{I.mx=Math.cos(da);I.my=Math.sin(da);I.act=this.rocks.some(k=>dist(b.x,b.y,k.x,k.y)<k.r+230);}
    return I;
  },
  drawRock(k,t){ctx.save();ctx.translate(k.x,k.y);shadowEll(5,k.r*.7,k.r*1.05,k.r*.34,.35);ctx.fillStyle='#6f7685';ctx.strokeStyle='#1f2840';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*6.28,rr_=k.r*(.85+.18*Math.sin(i*2.7+k.ph));ctx.lineTo(Math.cos(a)*rr_,Math.sin(a)*rr_*.9);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#8d95a6';ctx.beginPath();ctx.ellipse(-k.r*.2,-k.r*.25,k.r*.5,k.r*.3,0,0,7);ctx.fill();ctx.fillStyle='#4f9f6a';ctx.beginPath();ctx.ellipse(k.r*.3,k.r*.2,k.r*.3,k.r*.16,0,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,k.r*.1,k.r*1.15+Math.sin(t*2+k.ph)*3,k.r*.62,0,0,7);ctx.stroke();ctx.restore();},
  drawBoat(t){
    const b=this.boat,L=players.filter(p=>this.role(p)===0),R=players.filter(p=>this.role(p)===1);
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);
    // oars
    for(const [pl,s] of [[L,-1],[R,1]]){const rowing=pl.some(q=>q.in.act),sw=rowing?Math.sin(t*9)*.45:0;ctx.save();ctx.translate(-4,s*24);ctx.rotate(s*(1.1+sw));ctx.strokeStyle='#4a3020';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,s*52);ctx.stroke();ctx.fillStyle='#c98b55';ctx.beginPath();ctx.ellipse(0,s*56,9,5,0,0,7);ctx.fill();ctx.stroke();ctx.restore();if(rowing){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-4-14,s*70,10,0,6);ctx.stroke();}}
    ctx.fillStyle='rgba(8,20,50,.35)';ctx.beginPath();ctx.ellipse(6,8,58,28,0,0,7);ctx.fill();
    ctx.fillStyle='#a8683a';ctx.strokeStyle='#3a2212';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-54,-20);ctx.quadraticCurveTo(10,-40,62,0);ctx.quadraticCurveTo(10,40,-54,20);ctx.quadraticCurveTo(-64,0,-54,-20);ctx.fill();ctx.stroke();
    ctx.fillStyle='#d9a066';ctx.beginPath();ctx.moveTo(-46,-14);ctx.quadraticCurveTo(8,-30,52,0);ctx.quadraticCurveTo(8,30,-46,14);ctx.quadraticCurveTo(-54,0,-46,-14);ctx.fill();ctx.strokeStyle='rgba(60,35,20,.45)';ctx.lineWidth=2;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(-40,i*4.5);ctx.lineTo(44,i*3.2);ctx.stroke();}
    ctx.fillStyle='#fff';ctx.fillRect(-18,-27,8,8);ctx.restore();
  },
  draw(){
    const t=animClock,b=this.boat;ctx.drawImage(this.layer,0,0);
    for(let i=0;i<10;i++){ctx.strokeStyle='rgba(200,230,255,.2)';ctx.lineWidth=2;const x=((i*173+t*22)%(W+60))-30,y=60+((i*89)%(H-90));ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+14,y-6,x+28,y);ctx.stroke();}
    this.rocks.forEach(k=>this.drawRock(k,t));
    const T=players.find(p=>this.role(p)===2);
    // the fog, with holes where the lantern shines
    const f=this.fog.getContext('2d');f.globalCompositeOperation='source-over';f.clearRect(0,0,W,H);f.fillStyle='rgba(6,12,34,.9)';f.fillRect(0,0,W,H);f.globalCompositeOperation='destination-out';
    const hole=(x,y,r)=>{const g=f.createRadialGradient(x,y,r*.15,x,y,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.7,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.beginPath();f.arc(x,y,r,0,7);f.fill();};
    hole(b.x,b.y,130);hole(LH.x,LH.y,150);
    {const g=f.createRadialGradient(b.x,b.y,20,b.x,b.y,380);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.8,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.beginPath();f.moveTo(b.x,b.y);f.arc(b.x,b.y,380,this.la-.5,this.la+.5);f.closePath();f.fill();}
    if(this.bright>0){f.globalAlpha=this.bright;hole(b.x,b.y,300);f.globalAlpha=1;}
    f.globalCompositeOperation='source-over';ctx.drawImage(this.fog,0,0);
    glow(b.x+Math.cos(this.la)*40,b.y+Math.sin(this.la)*40,90+this.bright*80,'#ffe9a0',.35+this.bright*.2);
    this.drawLight(t);this.drawBoat(t);
    players.forEach(p=>{const r=this.role(p),h=50;drawBot(p,p.x,p.y+22,h,r===2?(p.in.act?'cheer':'idle'):(p.in.act?'power':'idle'),r===1?-1:1,{hat:r===2?'sunhat':'hardhat'});});
    players.forEach(p=>{const r=this.role(p);drawTag(p,p.x+(r===2?22:0),p.y-(r===0?64:(r===1?-70:62)),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],BT_N[r]);});
    // lantern
    const lx=b.x+Math.cos(b.a)*38,ly=b.y+Math.sin(b.a)*38;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#8a5a00';ctx.lineWidth=2.5;rr(lx-7,ly-12,14,18,4);ctx.fill();ctx.stroke();
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-90));this.drawHud(t);
  },
  drawLight(t){const x=LH.x,y=LH.y;glow(x,y-46,120,'#fff1a8',.5);shadowEll(x+6,y+50,64,16,.35);ctx.fillStyle='#c9bfa0';ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(x,y+34,70,34,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x-26,y+36);ctx.lineTo(x-16,y-52);ctx.lineTo(x+16,y-52);ctx.lineTo(x+26,y+36);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ff5c8a';for(const yy of [-34,-6,22]){ctx.beginPath();ctx.moveTo(x-23+(yy+34)*-.02,y+yy);ctx.lineTo(x-20+(yy+34)*-.02,y+yy-14);ctx.lineTo(x+20,y+yy-14);ctx.lineTo(x+23,y+yy);ctx.fill();}
    ctx.fillStyle='#243050';ctx.fillRect(x-20,y-64,40,14);ctx.fillStyle='#ffe066';ctx.fillRect(x-14,y-82,28,20);ctx.strokeRect(x-14,y-82,28,20);ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(x-20,y-82);ctx.lineTo(x,y-102);ctx.lineTo(x+20,y-82);ctx.fill();ctx.stroke();
    ctx.save();ctx.translate(x,y-72);ctx.rotate(t*1.4);const g=ctx.createLinearGradient(0,0,260,0);g.addColorStop(0,'rgba(255,240,160,.7)');g.addColorStop(1,'rgba(255,240,160,0)');ctx.fillStyle=g;ctx.globalCompositeOperation='lighter';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(260,-34);ctx.lineTo(260,34);ctx.fill();ctx.restore();},
  drawHud(t){const b=this.boat,k=1-clamp(dist(b.x,b.y,LH.x,LH.y)/1050,0,1);rrect(14,10,300,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('TO THE LIGHTHOUSE',24,30,13,'#bcd4ff','left');rrect(24,40,280,16,8,'rgba(255,255,255,.18)');rrect(24,40,Math.max(10,280*k),16,8,'#ffd23f');
    tipBar(this,'Oars: hold your button to row (one oar turns the boat, both go straight) · Lantern: swing the beam with the stick, hold the button for a big flash',22);
    if(this.won)winOverlay(this,'SAFE IN PORT!','The lighthouse welcomes you!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#1d3f78');g.addColorStop(1,'#0e2a54');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);const gl=ctx.createRadialGradient(x+w*.25,y+h*.6,4,x+w*.25,y+h*.6,w*.4);gl.addColorStop(0,'rgba(255,240,170,.7)');gl.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=gl;ctx.fillRect(x,y,w*.7,h);
    ctx.fillStyle='#a8683a';ctx.strokeStyle='#3a2212';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x+w*.25,y+h*.62+Math.sin(t*2)*2,w*.15,h*.12,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+w*.78,y+h*.78);ctx.lineTo(x+w*.82,y+h*.25);ctx.lineTo(x+w*.9,y+h*.25);ctx.lineTo(x+w*.94,y+h*.78);ctx.fill();ctx.fillStyle='#ff5c8a';ctx.fillRect(x+w*.81,y+h*.45,w*.1,h*.1);ctx.fillStyle='#ffe066';ctx.fillRect(x+w*.82,y+h*.15,w*.08,h*.1);glow(x+w*.86,y+h*.2,50,'#fff1a8',.8);ctx.restore();}
};
