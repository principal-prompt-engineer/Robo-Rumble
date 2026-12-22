/* ===== TIGHTROPE WALKER =====  Under the big top one robot walks the high rope, holding a long balancing pole, while two helpers on the ground steady it with guy ropes.
   WALKER: HOLD the button to walk (let go to stand steady); the stick leans the pole to help. LEFT HELPER / RIGHT HELPER: stand on your pad and HOLD the button whenever the
   walker leans towards YOUR side (your pad lights up and says HOLD): the guy rope pulls the walker upright again. A gust of wind is announced first: the walker should stop and
   the helper on that side get ready. Three acts (there, back, there again), the jobs rotate after every act so everybody walks the rope once.
   Nothing can be lost: a fall lands in the safety net, the walker bounces up and is back on the last flag, and every fall makes the rope calmer, so the act always gets done. */
const TW_N=['WALKER','LEFT HELPER','RIGHT HELPER'],TW_C=['#ff922b','#4dabf7','#51cf66'];
const TW_X0=210,TW_X1=1070,TW_Y=300,TW_NET=520,TW_PAD=[null,{x:190,y:596},{x:1090,y:596}],TW_GUSTS=[[.5],[.3,.7],[.2,.5,.8]],TW_ACTS=3;
const TightropeGame={id:'tightrope',name:'Tightrope Walker',color:'#e5484d',
  blurb:'Welcome to the circus! One robot walks the high rope, the two helpers on the ground steady it with guy ropes. When the walker leans to one side, that side\'s helper holds the button to pull it upright. The jobs rotate, so everybody gets to walk the rope!',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.act=0;this.falls=0;this.ph1=rnd(0,6);this.ph2=rnd(0,6);this.cheer=0;
    this.crowd=Array.from({length:46},(_,i)=>({x:14+i*28,y:384+(i%3)*11,c:['#ff8fab','#ffd23f','#7ee081','#8ecae6','#c3a6ff','#ffb347'][(i*7)%6],ph:rnd(0,6)}));
    this.layer=layerOf((g,rng)=>{g.fillStyle='#2b1d52';g.fillRect(0,0,W,H);
      for(let i=0;i<16;i++){g.fillStyle=i%2?'#f6e7c8':'#e5484d';g.fillRect(i*80,0,80,440);}
      const sh=g.createLinearGradient(0,0,0,440);sh.addColorStop(0,'rgba(24,12,56,.72)');sh.addColorStop(1,'rgba(24,12,56,.06)');g.fillStyle=sh;g.fillRect(0,0,W,440);
      for(let i=0;i<16;i++){g.fillStyle=i%2?'#e5484d':'#f6e7c8';g.beginPath();g.arc(i*80+40,0,40,0,Math.PI);g.fill();}
      for(let i=0;i<16;i++){g.fillStyle=i%2?'#ffd23f':'#7ee081';g.beginPath();g.moveTo(i*80+8,92);g.lineTo(i*80+72,92);g.lineTo(i*80+40,128);g.closePath();g.fill();g.strokeStyle='#243050';g.lineWidth=2;g.stroke();}   // bunting
      const fl=g.createLinearGradient(0,430,0,H);fl.addColorStop(0,'#e9cf95');fl.addColorStop(1,'#cfae6c');g.fillStyle=fl;g.fillRect(0,430,W,H-430);
      g.fillStyle='#e5484d';g.fillRect(0,426,W,16);g.fillStyle='#fff';for(let x=0;x<W;x+=64)g.fillRect(x,426,32,16);g.strokeStyle='#243050';g.lineWidth=3;g.strokeRect(-2,426,W+4,16);
      g.strokeStyle='rgba(120,80,20,.25)';g.lineWidth=5;g.beginPath();g.ellipse(W/2,560,560,120,0,0,7);g.stroke();
      for(let i=0;i<180;i++){g.fillStyle='rgba(120,80,20,.1)';g.fillRect(rng()*W,440+rng()*(H-440),3,2);}});
    this.newAct();},
  newAct(){this.dir=this.act%2?-1:1;this.pg=0;this.cp=0;this.a=0;this.w=0;this.calm=1.2;this.gust=null;this.gl=TW_GUSTS[this.act].slice();this.ph='walk';this.pt=0;this.fallT=0;
    if(this.act>0)this.roles=this.roles.map(r=>(r+1)%3);   // the jobs rotate after every act
    players.forEach(p=>{p.item=null;p.say=null;p.vx=p.vy=0;p.stun=0;p.face=1;});
    this.place();},
  walkers(){return players.filter(p=>this.role(p)===0);},
  place(){const W_=this.walkers(),n=W_.length,x=this.ropeX();W_.forEach((p,k)=>{p.x=x+(k-(n-1)/2)*54;p.y=TW_Y;p.face=this.dir;p.moving=false;});
    let l=0,r=0;players.forEach(p=>{const ro=this.role(p);if(ro===0)return;const pad=TW_PAD[ro],k=ro===1?l++:r++;p.x=pad.x+(k===0?0:(k%2?1:-1)*Math.ceil(k/2)*46);p.y=pad.y+6;p.vx=p.vy=0;});},
  ropeX(){return lerp(TW_X0,TW_X1,this.dir>0?this.pg:1-this.pg);},
  progress(){return 'act '+Math.min(TW_ACTS,this.act+1)+'/'+TW_ACTS+', '+Math.round(this.pg*100)+'%, '+this.falls+' falls'+(this.won?' WON':'');},
  onPad(p,ro){return kdOn(p,TW_PAD[ro],105);},
  update(dt){this.t+=dt;this.pt+=dt;pgTick(dt);if(this.calm>0)this.calm-=dt;
    const wk=this.walkers();
    if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    for(const p of players){if(this.role(p)===0)continue;pgMove(p,dt,235);}   // helpers walk about on the ground; the walker stays on the rope
    if(this.ph==='walk'){
      const hold=wk.filter(p=>p.in.act).length/Math.max(1,wk.length),stick=wk.reduce((s,p)=>s+p.in.mx,0)/Math.max(1,wk.length);
      // wind: announced first (walker stops, helper gets ready), then it blows for a moment
      let gp=0;const G=this.gust;
      if(!G){if(this.gl.length&&this.pg>=this.gl[0]){this.gl.shift();this.gust={ph:'warn',t:0,dir:Math.random()<.5?-1:1};sfx('siren');}}
      else{G.t+=dt;if(G.ph==='warn'&&G.t>=1.5){G.ph='blow';G.t=0;}else if(G.ph==='blow'){gp=G.dir*2.1*(.5+.9*hold);if(G.t>=1.3)this.gust=null;}}
      const gain=Math.max(0,1-.3*this.falls),assist=Math.max(.25,1-.2*this.falls);   // every fall makes the rope calmer
      const noise=Math.sin(this.t*1.7+this.ph1)*.55+Math.sin(this.t*2.9+this.ph2)*.35,push=noise*1.15*assist*(this.calm>0?.15:1)*(.45+.55*hold)+gp*Math.max(.45,assist);
      const hl=players.filter(p=>this.role(p)===1&&p.in.act&&this.onPad(p,1)).length,hr=players.filter(p=>this.role(p)===2&&p.in.act&&this.onPad(p,2)).length;
      this.w+=(this.a*gain+push+stick*1.5)*dt;
      if(this.a<-.04&&hl)this.w+=(3.2+.9*(hl-1))*dt;
      if(this.a>.04&&hr)this.w-=(3.2+.9*(hr-1))*dt;
      this.w*=Math.max(0,1-2.2*dt);this.a=clamp(this.a+this.w*dt,-1.05,1.05);
      const sp=.058*hold*(1-.5*clamp((Math.abs(this.a)-.4)/.6,0,1));this.pg=Math.min(1,this.pg+sp*dt);
      this.cp=Math.max(this.cp,Math.min(3,Math.floor(this.pg*4)));
      for(const p of wk){p.moving=hold>0&&p.in.act;p.face=this.dir;}
      if(Math.abs(this.a)>=1){this.ph='fall';this.fallT=0;this.falls++;this.gust=null;sfx('oops');popText('whoops!',this.ropeX(),TW_Y-120,'#fff',26);}
      else if(this.pg>=1){this.ph='cheer';this.pt=0;this.a=this.w=0;this.gust=null;sfx('win');confetti(this.ropeX(),TW_Y-60,40);}
      this.place2();}
    else if(this.ph==='fall'){this.fallT+=dt;
      if(this.fallT>=1.6){this.pg=this.cp/4;this.a=this.w=0;this.calm=1.8;this.ph='walk';this.place();burst(this.ropeX(),TW_Y-40,16,{col:'#ffe066',speed:160,add:true});sfx('good');}}
    else if(this.ph==='cheer'){
      if(this.pt>=2.6){this.act++;if(this.act>=TW_ACTS)winNow(this);else this.newAct();}}
    winTick(this,dt);},
  place2(){const W_=this.walkers(),n=W_.length,x=this.ropeX();W_.forEach((p,k)=>{p.x=x+(k-(n-1)/2)*54;p.y=TW_Y;});},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    if(r===0){if(this.ph!=='walk')return I;const a=this.a;if(a<-.28)I.mx=1;else if(a>.28)I.mx=-1;if(!this.gust&&Math.abs(a)<.55)K.hold();return I;}
    const pad=TW_PAD[r];if(!K.goto(pad.x+((p.i%3)-1)*34,pad.y+6,14))return I;
    const G=this.gust,side=r===1?-1:1;if(this.ph==='walk'&&(this.a*side>.12||(G&&G.dir===side&&this.a*side>.02)))K.hold();return I;},
  child(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);   // a stand-in for a small child: walkers hold the button, helpers just stand on their pad and hold
    if(r===0){I.act=this.ph==='walk';return I;}
    const pad=TW_PAD[r];if(K.goto(pad.x+((p.i%3)-1)*34,pad.y+6,14))I.act=true;return I;},
  draw(){const t=animClock,wk=this.walkers(),a=this.a,ang=a*.45,fall=this.ph==='fall',cheer=this.ph==='cheer'||this.won;
    ctx.drawImage(this.layer,0,0);
    // the crowd
    const ck=HOST.kit('kit_tightrope',5);
    this.crowd.forEach((c,i)=>{if(ck){if(i%2)return;const b2=Math.abs(Math.sin(t*(cheer?7:2)+c.ph))*(cheer?9:2);ks('kit_tightrope',5+((i>>1)%3),c.x,c.y+26-b2,60);return;}const bob=Math.sin(t*(cheer?9:2.5)+c.ph)*(cheer?5:1.5);ctx.fillStyle=c.c;ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y+bob-12,11,0,7);ctx.fill();ctx.stroke();rr(c.x-12,c.y+bob-1,24,26,8);ctx.fill();ctx.stroke();
      if(cheer){ctx.strokeStyle=c.c;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(c.x-12,c.y+bob+6);ctx.lineTo(c.x-20,c.y+bob-14);ctx.moveTo(c.x+12,c.y+bob+6);ctx.lineTo(c.x+20,c.y+bob-14);ctx.stroke();}});
    // towers
    const tk=HOST.kit('kit_tightrope',0);
    for(const [x,d] of [[TW_X0,-1],[TW_X1,1]]){if(tk){ks('kit_tightrope',0,x+d*24,TW_Y+179,330,{flip:d>0});continue;}ctx.fillStyle='#6b4a2b';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(x+d*18-5,TW_Y+10,10,TW_NET-TW_Y+30);ctx.strokeRect(x+d*18-5,TW_Y+10,10,TW_NET-TW_Y+30);
      rrect(x+(d<0?-76:-4),TW_Y+2,80,14,5,'#d8a469','#243050',3);ctx.fillStyle='#ffd23f';ctx.fillRect(x+d*40-2,TW_Y-92,4,92);ctx.fillStyle='#e5484d';ctx.beginPath();ctx.moveTo(x+d*40+2,TW_Y-92);ctx.lineTo(x+d*40+2+d*34+Math.sin(t*5)*3,TW_Y-80);ctx.lineTo(x+d*40+2,TW_Y-68);ctx.fill();}
    // the safety net
    const nr=HOST.kit('kit_tightrope',1);
    if(nr){const c=nr.c,nw2=(TW_X1-TW_X0)+150,nh=135;ctx.drawImage(nr.im,c[0],c[1],c[2],c[3]*.64,W/2-nw2/2,TW_NET-nh*.5,nw2,nh);}   // only the ring and the mesh, not the legs
    else{ctx.save();ctx.translate(W/2,TW_NET);const nw=(TW_X1-TW_X0)/2+40;ctx.fillStyle='rgba(120,200,255,.35)';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,nw,34,0,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.5;for(let i=-9;i<=9;i++){ctx.beginPath();ctx.moveTo(i*nw/9,-34*Math.sqrt(Math.max(0,1-(i/9)*(i/9))));ctx.lineTo(i*nw/9,34*Math.sqrt(Math.max(0,1-(i/9)*(i/9))));ctx.stroke();}for(let j=-3;j<=3;j++){const yy=j*10,xx=nw*Math.sqrt(Math.max(0,1-(yy/34)*(yy/34)));ctx.beginPath();ctx.moveTo(-xx,yy);ctx.lineTo(xx,yy);ctx.stroke();}ctx.restore();}
    txt('SAFETY NET',W/2,TW_NET+58,14,'#fff');
    // the rope, with a lantern for every checkpoint
    ctx.strokeStyle='#243050';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(TW_X0-20,TW_Y+1);ctx.lineTo(TW_X1+20,TW_Y+1);ctx.stroke();ctx.strokeStyle='#e8d6ae';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(TW_X0-20,TW_Y+1);ctx.lineTo(TW_X1+20,TW_Y+1);ctx.stroke();
    for(let k=1;k<=3;k++){const px=lerp(TW_X0,TW_X1,this.dir>0?k/4:1-k/4),got=this.cp>=k;if(ks('kit_tightrope',got?3:4,px,TW_Y+30,56,{mid:true}))continue;ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,TW_Y+4);ctx.lineTo(px,TW_Y+22);ctx.stroke();star(px,TW_Y+34,13,0,got?'#ffd23f':'#8896b8','#243050');}
    // the helpers' ropes to the ends of the balancing pole
    const w0=wk[0],wx=w0?w0.x:this.ropeX(),hy=TW_Y-52+(fall?this.fallY()-TW_Y:0),L=96,end=[{x:wx-Math.cos(ang)*L,y:hy-Math.sin(ang)*L},{x:wx+Math.cos(ang)*L,y:hy+Math.sin(ang)*L}];
    for(const ro of [1,2]){const pad=TW_PAD[ro],e=end[ro-1],hold=players.some(p=>this.role(p)===ro&&p.in.act&&this.onPad(p,ro)),lean=(ro===1?-a:a);
      ctx.strokeStyle='#243050';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(pad.x,pad.y-46);ctx.quadraticCurveTo((pad.x+e.x)/2,(pad.y-46+e.y)/2+(hold?4:26),e.x,e.y);ctx.stroke();ctx.strokeStyle=hold?TW_C[ro]:'#e8d6ae';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(pad.x,pad.y-46);ctx.quadraticCurveTo((pad.x+e.x)/2,(pad.y-46+e.y)/2+(hold?4:26),e.x,e.y);ctx.stroke();
      kdPad(pad.x,pad.y,52,TW_C[ro],ro===1?'LEFT':'RIGHT',lean>.18);
      if(lean>.18&&this.ph==='walk'){const by=pad.y-112+Math.sin(t*9)*7;rrect(pad.x-46,by-20,92,38,14,'#fff',TW_C[ro],5);txt('HOLD!',pad.x,by+8,22,'#243050','center','rgba(255,255,255,0)');}}
    // wind
    const G=this.gust;if(G){const warn=G.ph==='warn';ctx.save();ctx.globalAlpha=warn?.9:.55;
      if(!warn){ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.lineCap='round';for(let i=0;i<9;i++){const yy=170+i*46,xx=((t*(900)*G.dir+i*210)%1400+1400)%1400-60;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+G.dir*90,yy+Math.sin(i)*6);ctx.stroke();}}
      ctx.restore();if(warn){const bx=W/2,by=166+Math.sin(t*10)*4;rrect(bx-190,by-30,380,52,18,'#fff','#4dabf7',5);txt('WIND COMING! Walker: stop!',bx,by+8,24,'#243050','center','rgba(255,255,255,0)');ctx.fillStyle='#4dabf7';ctx.beginPath();const ax=G.dir>0?bx+210:bx-210;ctx.moveTo(ax+G.dir*34,by-4);ctx.lineTo(ax,by-26);ctx.lineTo(ax,by+18);ctx.closePath();ctx.fill();}}
    // robots: the walkers on the rope (tilted a little), the helpers on the ground
    const dr=[];players.forEach(p=>{const ro=this.role(p);
      if(ro===0)dr.push({y:p.y+(fall?this.fallY()-TW_Y:0),f:()=>{const h=70,py=fall?this.fallY():TW_Y;
        // balancing pole in the hands
        ctx.save();ctx.translate(p.x,py-h*.55);ctx.rotate(ang);if(!ks('kit_tightrope',2,0,0,0,{w:2*L+22,mid:true})){ctx.strokeStyle='#243050';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(L,0);ctx.stroke();ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(L,0);ctx.stroke();for(const d of [-1,1]){ctx.fillStyle=TW_C[d<0?1:2];ctx.beginPath();ctx.arc(d*L,0,8,0,7);ctx.fill();ctx.stroke();}}ctx.restore();
        ctx.save();ctx.translate(p.x,py);ctx.rotate(fall?Math.sin(this.fallT*14)*.5:a*.16);drawBot(p,0,0,h,fall?'fumble':(cheer?'cheer':(p.in.act&&this.ph==='walk'?'run':'catch')),p.face,{bob:Math.sin(t*10+p.i)*(p.in.act&&this.ph==='walk'?2:0),hat:'sunhat'});ctx.restore();
        drawTag(p,p.x,py-h-26,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'WALKER');}});
      else dr.push({y:p.y,f:()=>{const h=64,pad=TW_PAD[ro],holding=p.in.act&&this.onPad(p,ro);drawBot(p,p.x,p.y,h,holding?'mash':(cheer?'cheer':(p.moving?'run':'idle')),ro===1?1:-1,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:'hardhat'});
        drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],TW_N[ro]);}});});
    dr.sort((a2,b2)=>a2.y-b2.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>{if(this.role(p)!==0)drawSay(p,p.x,p.y-120);});
    kdBanner(cheer&&!this.won?'WELL DONE! Next act...':fall?'Whoops! Up you go again!':'Act '+Math.min(3,this.act+1)+' of 3: '+(this.dir>0?'walk to the right!':'walk back to the left!'),'#e5484d',600,W/2,84);
    pgHud('ACTS',TW_ACTS,this.act,()=>'#ffd23f');
    tipBar(this,'Walker: HOLD to walk, let go to stand still (stick = lean) · Helpers: stand on your pad and HOLD when the walker leans your way',26);
    if(this.won)winOverlay(this,'WHAT A SHOW!','The tightrope walkers get a big cheer!',230);},
  fallY(){const f=this.fallT,drop=.55;if(f<drop)return lerp(TW_Y,TW_NET-26,f*f/(drop*drop));const b=f-drop;return TW_NET-26-Math.abs(Math.sin(b*7))*Math.max(0,150*(1-b/.95));},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#2b1d52';ctx.fillRect(x,y,w,h);const n=10;for(let i=0;i<n;i++){ctx.fillStyle=i%2?'#f6e7c8':'#e5484d';ctx.fillRect(x+i*w/n,y,w/n+1,h*.62);}
    const sh=ctx.createLinearGradient(0,y,0,y+h*.62);sh.addColorStop(0,'rgba(24,12,56,.7)');sh.addColorStop(1,'rgba(24,12,56,.05)');ctx.fillStyle=sh;ctx.fillRect(x,y,w,h*.62);
    ctx.fillStyle='#e9cf95';ctx.fillRect(x,y+h*.62,w,h*.38);ctx.fillStyle='#e5484d';ctx.fillRect(x,y+h*.6,w,h*.04);
    const ry=y+h*.4;ctx.strokeStyle='#243050';ctx.lineWidth=h*.035;ctx.beginPath();ctx.moveTo(x+w*.08,ry);ctx.lineTo(x+w*.92,ry);ctx.stroke();ctx.strokeStyle='#e8d6ae';ctx.lineWidth=h*.02;ctx.beginPath();ctx.moveTo(x+w*.08,ry);ctx.lineTo(x+w*.92,ry);ctx.stroke();
    const wx=x+w*.5+Math.sin(t*1.6)*w*.08,tilt=Math.sin(t*2.4)*.22;ctx.save();ctx.translate(wx,ry);ctx.rotate(tilt*.3);ctx.fillStyle='#4dabf7';ctx.strokeStyle='#243050';ctx.lineWidth=h*.012;ctx.beginPath();ctx.arc(0,-h*.2,h*.065,0,7);ctx.fill();ctx.stroke();rr(-h*.05,-h*.15,h*.1,h*.15,h*.03);ctx.fill();ctx.stroke();
    ctx.restore();ctx.save();ctx.translate(wx,ry-h*.09);ctx.rotate(tilt);ctx.strokeStyle='#243050';ctx.lineWidth=h*.03;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-w*.2,0);ctx.lineTo(w*.2,0);ctx.stroke();ctx.strokeStyle='#ffd23f';ctx.lineWidth=h*.018;ctx.beginPath();ctx.moveTo(-w*.2,0);ctx.lineTo(w*.2,0);ctx.stroke();ctx.restore();
    ctx.fillStyle='rgba(120,200,255,.5)';ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x+w*.5,y+h*.84,w*.34,h*.07,0,0,7);ctx.fill();ctx.stroke();
    for(let i=0;i<14;i++){ctx.fillStyle=['#ff8fab','#ffd23f','#7ee081','#8ecae6'][i%4];ctx.beginPath();ctx.arc(x+w*(.05+i*.07),y+h*.7+(i%2)*h*.03,h*.03,0,7);ctx.fill();}
    ctx.restore();}
};
