/* ===== MOON GARDEN =====  The night garden is full of sleepy flowers. A flower only opens when it has had LIGHT (the lantern robot holds the button next to it), WATER (the watering robot holds the button)
   and BEES (the bee robot taps the button three times). Seven flowers bloom and the garden glows. Jobs are random. */
const MG_N=['LANTERN','WATERING','BEES'],MG_C=['#ffd23f','#4dabf7','#ff922b'],MG_PET=['#ff8fab','#c3a6ff','#ffe066','#9bd47f','#8ecae6','#ffb3c7','#ffb347'];
const MG_POS=[[250,410],[520,380],[800,400],[1060,420],[330,560],[640,550],[940,560]];
const MoonGame={id:'moon',name:'Moon Garden',color:'#7c83fd',
  blurb:'The night garden is asleep! A flower wakes up when it gets light from the lantern, water from the can and a visit from the bees. Help every flower bloom.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.bloomed=0;this.flies=Array.from({length:26},()=>({x:rnd(60,W-60),y:rnd(140,H-60),a:rnd(0,7),s:rnd(.3,1)}));
    this.f=MG_POS.map((q,i)=>({x:q[0],y:q[1],l:0,w:0,b:0,done:false,open:0,col:MG_PET[i],ci:i}));
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.tap=0;p.x=300+r*340+(p.i-1)*12;p.y=620;});},
  progress(){return this.bloomed+'/7 flowers'+(this.won?' WON':'');},
  near(p,f,r){return dist(p.x,p.y,f.x,f.y+40)<=(r||100);},
  update(dt){this.t+=dt;pgTick(dt);
    for(const f of this.f)f.open+=((f.done?1:(f.l+f.w+f.b)/3*.6)-f.open)*Math.min(1,dt*4);
    if(!this.won){
      for(const p of players){const r=this.role(p);
        if(r<2&&p.in.act){const f=this.f.filter(f=>!f.done&&f[r?'w':'l']<1&&this.near(p,f)).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];
          if(f){f[r?'w':'l']=Math.min(1,f[r?'w':'l']+dt/1.9);if(Math.random()<dt*14)fx({x:f.x+rnd(-26,26),y:f.y-40,vy:r?60:-40,g:r?200:-20,life:.6,size:3,col:r?'#8fd0ff':'#ffe566',add:!r});}}
        if(r===2&&p.in.pressed){const f=this.f.filter(f=>!f.done&&f.b<1&&this.near(p,f,110)).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];
          if(f){f.b=Math.min(1,f.b+.34);sfx('pick');burst(f.x,f.y-40,6,{col:'#ffb347',speed:90});}else say(p,'arrow',1);}
        else if(r<2&&p.in.pressed&&!this.f.some(f=>!f.done&&this.near(p,f)))say(p,'arrow',1);
      }
      for(const f of this.f)if(!f.done&&f.l>=.97&&f.w>=.97&&f.b>=.97){f.done=true;f.b=1;this.bloomed++;sfx('bloom');burst(f.x,f.y-50,26,{col:f.col,speed:230,add:true});confetti(f.x,f.y-60,8);if(this.bloomed>=7)winNow(this);}
    }
    for(const q of this.flies){q.a+=dt*q.s;q.x+=Math.cos(q.a)*14*dt;q.y+=Math.sin(q.a*1.3)*10*dt;}
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;const key=r===0?'l':(r===1?'w':'b');
    const f=this.f.filter(f=>!f.done&&f[key]<.97).sort((a,b)=>(dist(p.x,p.y,a.x,a.y)-(a.l+a.w+a.b)*80)-(dist(p.x,p.y,b.x,b.y)-(b.l+b.w+b.b)*80))[0];
    if(!f){K.goto(640,600,40);return I;}
    if(K.goto(f.x+(p.i%2?26:-26),f.y+64,14)||this.near(p,f,95)){if(r<2)K.hold();else K.press(.38);}return I;},
  flower(f,t){const o=f.open,x=f.x,y=f.y;ctx.save();ctx.fillStyle='#1a4a40';ctx.beginPath();ctx.ellipse(x,y+44,34,10,0,0,7);ctx.fill();const si=f.done||o>.78?2+(f.ci%4):(o>.3?1:0);if(f.done)glow(x,y-30,90,f.col,.55+.2*Math.sin(t*3));const useS=ks('kit_moon',si,x,y+50,si===0?100:(si===1?116:136));if(!useS){ctx.strokeStyle='#2c6a46';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,y+44);ctx.quadraticCurveTo(x+Math.sin(t+x)*4,y+14,x,y-6);ctx.stroke();   // the stem starts in the ground
    ctx.fillStyle='#3f8f5a';ctx.beginPath();ctx.ellipse(x-14,y+30,14,6,-.5,0,7);ctx.ellipse(x+14,y+22,14,6,.5,0,7);ctx.fill();for(let i=-2;i<=2;i++){ctx.strokeStyle='#3f8f5a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+i*9,y+46);ctx.lineTo(x+i*11,y+34);ctx.stroke();}
    const n=7,pr=10+o*20;if(f.done)glow(x,y-20,90,f.col,.55+.2*Math.sin(t*3));
    for(let i=0;i<n;i++){const a=i*Math.PI*2/n-Math.PI/2,sp=.25+o*.75;ctx.fillStyle=f.done?f.col:mix('#6f78b8',f.col,o);ctx.strokeStyle='#243050';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*pr*sp,y-20+Math.sin(a)*pr*sp,8+o*8,10+o*10,a+Math.PI/2,0,7);ctx.fill();ctx.stroke();}
    ctx.fillStyle=f.done?'#ffe066':'#8a90c8';ctx.beginPath();ctx.arc(x,y-20,9,0,7);ctx.fill();ctx.stroke();
    }if(!f.done){[['l','#ffd23f'],['w','#4dabf7'],['b','#ff922b']].forEach(([k,c],i)=>{const bx=x-33+i*24,by=y-(useS?124:86);rrect(bx-9,by,18,34,8,'rgba(14,22,48,.75)','rgba(255,255,255,.5)',2);ctx.fillStyle=c;const hh=30*f[k];if(hh>0)rrect(bx-7,by+32-hh,14,Math.max(4,hh),6,c);});}
    ctx.restore();},
  draw(){const t=animClock;ctx.save();kdSky(0,0,W,H,'#14204f','#2a3f7a');for(let i=0;i<70;i++){ctx.fillStyle='rgba(255,255,255,'+(.3+.5*Math.abs(Math.sin(t*.8+i)))+')';ctx.fillRect((i*197)%W,(i*83)%320,2.5,2.5);}
    glow(1100,130,120,'#fff6c8',.5);if(!ks('kit_moon',10,1100,130,0,{w:92,mid:true})){ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.arc(1100,130,44,0,7);ctx.fill();ctx.fillStyle='rgba(200,190,150,.45)';ctx.beginPath();ctx.arc(1088,120,10,0,7);ctx.arc(1116,144,7,0,7);ctx.fill();}
    ctx.fillStyle='#1d5a50';ctx.beginPath();ctx.moveTo(0,300);ctx.quadraticCurveTo(320,250,660,310);ctx.quadraticCurveTo(980,260,W,310);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();ctx.fillStyle='#246b5c';ctx.fillRect(0,350,W,H);
    for(const p of players)if(this.role(p)===0)glow(p.x,p.y-40,150,'#ffe58a',.35);
    this.flies.forEach((q,i)=>{glow(q.x,q.y,16,'#e8ff8a',.5+.4*Math.sin(t*4+q.a));if(i%3===0)ks('kit_moon',9,q.x,q.y+9,20);});
    ks('kit_moon',11,70,520,0,{w:120});ks('kit_moon',11,1210,540,0,{w:130,flip:true});ks('kit_moon',11,700,455,0,{w:90});
    const dr=this.f.map(f=>({y:f.y+30,f:()=>this.flower(f,t)}));
    players.forEach(p=>dr.push({y:p.y,f:()=>{const r=this.role(p),h=70;drawBot(p,p.x,p.y,h,p.moving?'run':'idle',p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0)});
      if(r===0){glow(p.x+p.face*30,p.y-34,46,'#fff2a0',.6);if(!ks('kit_moon',6,p.x+p.face*30,p.y-16,42)){ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(p.x+p.face*30,p.y-34,11,0,7);ctx.fill();ctx.stroke();}}
      else if(r===1){if(!ks('kit_moon',7,p.x+p.face*30,p.y-20,36,{flip:p.face<0})){ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillStyle='#4dabf7';rr(p.x+p.face*18,p.y-44,22,18,5);ctx.fill();ctx.stroke();}if(p.in.act)Icons.drop(p.x+p.face*52,p.y-30,7);}
      else{if(!ks('kit_moon',8,p.x+p.face*26,p.y-h+12+Math.sin(t*14)*3,28,{flip:p.face<0})){ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(p.x+p.face*26,p.y-h-4+Math.sin(t*14)*3,9,6,0,0,7);ctx.fill();ctx.stroke();}}
      drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],MG_N[r]);}}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-126));ctx.restore();
    pgHud('BLOOMING',7,this.bloomed,i=>MG_PET[i]);tipBar(this,'Lantern: HOLD next to a flower · Watering: HOLD next to a flower · Bees: tap the button 3 times next to a flower',24);
    if(this.won)winOverlay(this,'THE GARDEN GLOWS!','Every flower is awake!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#14204f','#2a3f7a');for(let i=0;i<30;i++){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x+(i*53)%w,y+(i*29)%(h*.5),2,2);}
    glow(x+w*.82,y+h*.2,60,'#fff6c8',.6);ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.arc(x+w*.82,y+h*.2,h*.1,0,7);ctx.fill();ctx.fillStyle='#246b5c';ctx.fillRect(x,y+h*.62,w,h*.38);
    for(let i=0;i<4;i++){const fx_=x+w*(.18+i*.22),fy=y+h*.8;ctx.strokeStyle='#2c6a46';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx_,fy+16);ctx.lineTo(fx_,fy-14);ctx.stroke();glow(fx_,fy-20,34,MG_PET[i],.5);for(let k=0;k<6;k++){const a=k*Math.PI/3+t*.4;ctx.fillStyle=MG_PET[i];ctx.beginPath();ctx.arc(fx_+Math.cos(a)*10,fy-20+Math.sin(a)*10,7,0,7);ctx.fill();}ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(fx_,fy-20,6,0,7);ctx.fill();}ctx.restore();}
};
