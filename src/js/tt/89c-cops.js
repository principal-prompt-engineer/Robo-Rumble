/* ===== COPS AND ROBBER =====  You are ALL police robots and a funny cookie thief is running around the town. The thief is quicker than any one of you, so you have to work together:
   CHASER (fast) herds the thief, SIREN (press: a loud siren makes the thief dizzy for 2 seconds), ROADBLOCK (press: drop traffic cones that the thief has to run around).
   When the thief is dizzy and TWO cops are next to it, it is arrested (handcuffed with a friendly click). Three thieves: Sneaky Sam, Speedy Pete and Dizzy Dan. Nobody gets hurt, the thief gets a cookie in jail. Jobs are random. */
const CP_N=['CHASER','SIREN','ROADBLOCK'],CP_C=['#4dabf7','#ff6b6b','#ffd43b'],CP_SPD=[250,215,215],CP_GOAL=3,CP_THIEF=[{n:'Sneaky Sam',spd:215,c:'#8a6fdf'},{n:'Speedy Pete',spd:232,c:'#ff922b'},{n:'Dizzy Dan',spd:246,c:'#51cf66'}];
const CP_B=[{x:200,y:210,w:170,h:110},{x:520,y:190,w:150,h:130},{x:880,y:210,w:190,h:110},{x:200,y:470,w:150,h:120},{x:540,y:480,w:200,h:110},{x:900,y:470,w:170,h:120}];
const CopsGame={id:'cops',name:'Cops and Robber',color:'#3b82f6',
  blurb:'You are all police robots! A cookie thief runs through the town and is quicker than any of you. Use the siren to make it dizzy, drop cones to block the way, and have two cops catch it together.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.arrests=0;this.cones=[];this.layer=layerOf((g,rng)=>{g.fillStyle='#8d97ab';g.fillRect(0,0,W,H);g.fillStyle='#9ea8bb';for(let x=0;x<W;x+=80)for(let y=100;y<H;y+=80)g.fillRect(x+2,y+2,76,76);
      for(const b of CP_B){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(b.x+10,b.y+12,b.w,b.h);const c=['#d97b66','#e8b85a','#6aa6d9','#b97ac0','#7fc08f'][Math.floor(rng()*5)];g.fillStyle=c;g.strokeStyle='#243050';g.lineWidth=4;g.fillRect(b.x,b.y,b.w,b.h);g.strokeRect(b.x,b.y,b.w,b.h);g.fillStyle='#ffe9a0';for(let i=0;i<4;i++)g.fillRect(b.x+14+i*40,b.y+16,22,28);g.fillStyle='#243050';g.fillRect(b.x+b.w/2-14,b.y+b.h-34,28,34);}});
    this.th={x:1000,y:400,vx:0,vy:0,dizzy:0,idx:0,face:1,cuff:0,ang:0,wt:0};this.sirenFx=[];
    players.forEach((p,k)=>{p.x=120+k*50;p.y=640;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.cool=0;});},
  progress(){return this.arrests+'/'+CP_GOAL+' thieves caught'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);const T=this.th,spec=CP_THIEF[Math.min(T.idx,2)];this.sirenFx.forEach(f=>f.t+=dt);this.sirenFx=this.sirenFx.filter(f=>f.t<.7);this.cones=this.cones.filter(c=>(c.t+=dt)<7);
    if(!this.won){
      for(const p of players){p.cool=Math.max(0,p.cool-dt);if(!p.in.pressed)continue;const r=this.role(p);
        if(r===1&&p.cool<=0){p.cool=2.4;sfx('siren');this.sirenFx.push({x:p.x,y:p.y,t:0});if(dist(p.x,p.y,T.x,T.y)<300){T.dizzy=2.2;burst(T.x,T.y-50,12,{col:'#ffd23f',speed:120,add:true});popText('dizzy!',T.x,T.y-90,'#fff',24);}}
        else if(r===2&&p.cool<=0){p.cool=1.2;sfx('place');this.cones.push({x:p.x+p.face*52,y:p.y,t:0});if(this.cones.length>4)this.cones.shift();}
        else if(r===0)say(p,'arrow',.6);}
      T.dizzy=Math.max(0,T.dizzy-dt);T.cuff=Math.max(0,T.cuff-dt);
      if(T.cuff<=0){
        // the thief runs away from the cops, around the buildings and cones; when dizzy it just wobbles
        let ax=0,ay=0;for(const p of players){const d=dist(p.x,p.y,T.x,T.y);if(d<280&&d>1){const k=(1-d/280)*(this.role(p)===0?1.35:1);ax+=(T.x-p.x)/d*k;ay+=(T.y-p.y)/d*k;}}
        const m=140;if(T.x<m)ax+=(1-T.x/m);if(T.x>W-m)ax-=(1-(W-T.x)/m);if(T.y<m+80)ay+=(1-(T.y-0)/(m+80));if(T.y>H-m)ay-=(1-(H-T.y)/m);
        for(const b of CP_B){const nx=clamp(T.x,b.x,b.x+b.w),ny=clamp(T.y,b.y,b.y+b.h),d=Math.hypot(T.x-nx,T.y-ny);if(d<70&&d>.5){ax+=(T.x-nx)/d*(1-d/70)*2;ay+=(T.y-ny)/d*(1-d/70)*2;}}
        for(const c of this.cones){const d=dist(c.x,c.y,T.x,T.y);if(d<90&&d>1){ax+=(T.x-c.x)/d*(1-d/90)*2.2;ay+=(T.y-c.y)/d*(1-d/90)*2.2;}}
        T.wt-=dt;if(T.wt<=0){T.wt=rnd(.6,1.4);T.ang=rnd(0,6.28);}ax+=Math.cos(T.ang)*.25;ay+=Math.sin(T.ang)*.25;
        const l=Math.hypot(ax,ay)||1,sp=T.dizzy>0?spec.spd*.12:spec.spd*Math.min(1,.45+l*.7);T.vx=lerp(T.vx,ax/l*sp,1-Math.exp(-6*dt));T.vy=lerp(T.vy,ay/l*sp,1-Math.exp(-6*dt));
        T.x=clamp(T.x+T.vx*dt,40,W-40);T.y=clamp(T.y+T.vy*dt,110,H-40);for(const b of CP_B){const nx=clamp(T.x,b.x-14,b.x+b.w+14),ny=clamp(T.y,b.y-14,b.y+b.h+14);if(T.x>b.x-14&&T.x<b.x+b.w+14&&T.y>b.y-14&&T.y<b.y+b.h+14){const dl=T.x-(b.x-14),dr=b.x+b.w+14-T.x,du=T.y-(b.y-14),dd=b.y+b.h+14-T.y,mn=Math.min(dl,dr,du,dd);if(mn===dl)T.x=b.x-14;else if(mn===dr)T.x=b.x+b.w+14;else if(mn===du)T.y=b.y-14;else T.y=b.y+b.h+14;}}
        if(Math.abs(T.vx)>6)T.face=T.vx>0?1:-1;
        if(T.dizzy>0&&players.filter(p=>dist(p.x,p.y,T.x,T.y)<78).length>=2){T.cuff=2.4;T.dizzy=0;this.arrests++;sfx('good');confetti(T.x,T.y-30,24);popText('ARRESTED!',T.x,T.y-100,'#fff',36);if(this.arrests>=CP_GOAL){winNow(this);}else{T.idx++;}}}
      else if(T.cuff<=0.01&&false){}
    }
    if(T.cuff>0&&!this.won){T.x+=0;}
    if(T.cuff<=0&&T.idx>0&&T.cuffDone!==T.idx){T.cuffDone=T.idx;T.x=1000;T.y=rnd(300,520);}
    for(const p of players){if(this.won)pgQuiet(p);movePlayer(p,dt,CP_SPD[this.role(p)],CP_B,[30,100,W-30,H-30]);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p),T=this.th;if(this.won||T.cuff>0)return I;
    const d=dist(p.x,p.y,T.x,T.y);
    if(r===1){if(d>150)K.goto(T.x-80*Math.sign(T.vx||1),T.y+20,20);else if(d<110)K.goto(T.x,T.y,10);if(d<270&&p.cool<=0&&T.dizzy<=0)K.press(.5);else if(T.dizzy>0)K.goto(T.x,T.y,8);return I;}
    if(r===2){const lead=K.goto(T.x+T.vx*.7,T.y+T.vy*.7,16);if(d<250&&p.cool<=0&&this.cones.length<3)K.press(.8);return I;}
    // chaser: run at the thief; when it is dizzy everybody closes in
    K.goto(T.x+(T.dizzy>0?0:T.vx*.35),T.y+(T.dizzy>0?0:T.vy*.35),6);return I;},
  draw(){const t=animClock,T=this.th,spec=CP_THIEF[Math.min(T.idx,2)];ctx.drawImage(this.layer,0,0);
    for(const f of this.sirenFx){ks('kit_cops',6,f.x,f.y-52,0,{w:46});ctx.save();ctx.globalAlpha=1-f.t/.7;ctx.strokeStyle='#ff6b6b';ctx.lineWidth=6;ctx.beginPath();ctx.arc(f.x,f.y-30,40+f.t/.7*260,0,7);ctx.stroke();ctx.restore();}
    for(const c of this.cones){if(ks('kit_cops',5,c.x,c.y+16,54))continue;ctx.fillStyle='#ff8a3d';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(c.x-14,c.y+12);ctx.lineTo(c.x,c.y-30);ctx.lineTo(c.x+14,c.y+12);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(c.x-8,c.y-8,16,6);}
    // the thief: a round robber with a mask, a striped shirt and a bag of cookies
    const dr=[];players.forEach(p=>dr.push({y:p.y,f:()=>{const r=this.role(p);drawBot(p,p.x,p.y,70,p.moving?'run':'idle',p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:'helmet'});drawTag(p,p.x,p.y-94,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],CP_N[r]);}}));
    dr.push({y:T.y,f:()=>{const fr=T.cuff>0?4:(T.dizzy>0?3:Math.min(T.idx,2));if(ks('kit_cops',fr,T.x,T.y+36,116,{flip:T.face<0})){txt(spec.n,T.x,T.y-98,15,'#fff');return;}ctx.save();ctx.translate(T.x,T.y);const run=Math.hypot(T.vx,T.vy)>20?Math.sin(t*16)*3:0;shadowEll(0,34,26,8,.3);ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillStyle=spec.c;rr(-20,-24+run,40,46,14);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';for(let i=0;i<3;i++)ctx.fillRect(-20,-14+i*12+run,40,5);
      ctx.fillStyle='#ffd9b0';ctx.beginPath();ctx.arc(0,-40+run,18,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.fillRect(-18,-47+run,36,12);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-7,-42+run,3.4,0,7);ctx.arc(7,-42+run,3.4,0,7);ctx.fill();
      ctx.fillStyle='#c98550';ctx.beginPath();ctx.arc(T.face*24,-4+run,15,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#e9b97a';for(const [a,b] of [[-3,-4],[3,2],[0,-8]]){ctx.beginPath();ctx.arc(T.face*24+a,-4+b+run,3,0,7);ctx.fill();}
      if(T.dizzy>0){for(let i=0;i<3;i++){const a=t*6+i*2.1;star(Math.cos(a)*26,-72+Math.sin(a)*8,6,a,'#ffd23f');}}
      if(T.cuff>0){ctx.strokeStyle='#8a94a8';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(-12,18,9,6,0,0,7);ctx.ellipse(12,18,9,6,0,0,7);ctx.stroke();}
      ctx.restore();txt(spec.n,T.x,T.y-100,15,'#fff');}});
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-124));
    pgHud('THIEVES CAUGHT',CP_GOAL,this.arrests,i=>CP_THIEF[i].c);tipBar(this,'Chaser: run at the thief · Siren: press to make it dizzy · Roadblock: press to drop cones · when it is dizzy, TWO cops go next to it!',24);
    if(this.won)winOverlay(this,'ALL THIEVES CAUGHT!','The town is safe again!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#8d97ab';ctx.fillRect(x,y,w,h);for(const [a,b,c] of [[.1,.15,'#d97b66'],[.65,.12,'#6aa6d9'],[.1,.6,'#e8b85a'],[.68,.6,'#b97ac0']]){ctx.fillStyle=c;ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(x+w*a,y+h*b,w*.22,h*.28);ctx.strokeRect(x+w*a,y+h*b,w*.22,h*.28);}
    ctx.fillStyle='#8a6fdf';ctx.beginPath();ctx.arc(x+w*.5,y+h*.5,h*.1,0,7);ctx.fill();ctx.fillStyle='#243050';ctx.fillRect(x+w*.5-h*.1,y+h*.43,h*.2,h*.06);for(const [a,c] of [[.32,'#4dabf7'],[.68,'#ffd43b']]){ctx.fillStyle=c;ctx.strokeStyle='#243050';ctx.beginPath();ctx.arc(x+w*a,y+h*.55,h*.09,0,7);ctx.fill();ctx.stroke();}ctx.restore();}
};
