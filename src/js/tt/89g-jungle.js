/* ===== JUNGLE JUMP =====  A little platformer that everybody plays at the same time on one screen. Run with the stick, JUMP with the button. In the air, HOLD the button near the swinging vine to grab it and let go to fly off.
   Watch out for thorn bushes and the river; hop on the red mushroom to bounce up high. If you fall or touch thorns you pop back at the last checkpoint flag after a moment, nobody is out. Everybody has to reach the golden flag at the top. */
let JG_PL=[{x:0,y:600,w:290},{x:400,y:600,w:240},{x:960,y:480,w:150},{x:1110,y:310,w:170}],JG_SPIKE=[{x:468,y:580,w:56,h:20}],JG_MUSH={x:1030,y:446,w:64,h:34},JG_VINE={ax:800,ay:150,L:330},JG_CP=[{x:110,y:600},{x:425,y:600},{x:985,y:480},{x:1160,y:310}],JG_FLAG={x:1190,y:310};
const JG_G=2000,JG_FIRST={pl:JG_PL,sp:JG_SPIKE,m:JG_MUSH,v:JG_VINE,cp:JG_CP,f:JG_FLAG};
/* later stages: five ledges each (their heights), thorns on the middle one in every other stage */
const JG_STAGES=[JG_FIRST,...[[600,540,600,540,480],[600,520,440,520,440],[480,560,480,400,320],[600,600,600,600,600],[560,480,400,330,330],[340,420,500,580,500],[600,510,420,330,310]].map((h,n)=>{const pl=h.map((y,i)=>({x:i*270,y,w:i<4?190:200}));
  return {pl,sp:[],m:{x:-999,y:0,w:64,h:34},v:{ax:-2000,ay:0,L:330},cp:[{x:110,y:h[0]},{x:310,y:h[1]},{x:850,y:h[3]},{x:1190,y:h[4]}],f:{x:1200,y:h[4]}};})];
function jgLoad(n){const s=JG_STAGES[n];JG_PL=s.pl;JG_SPIKE=s.sp;JG_MUSH=s.m;JG_VINE=s.v;JG_CP=s.cp;JG_FLAG=s.f;}
const JungleGame={id:'jungle',name:'Jungle Jump',color:'#16a34a',
  blurb:'Everybody plays at the same time! Run, jump, swing on the vine, bounce on the mushroom and avoid the thorns. If you fall you pop back at the checkpoint. Everybody must reach the golden flag.',
  init(){this.stage=0;jgLoad(0);this.t=0;this.won=false;this.winT=0;this.cp=0;this.nDone=0;this.layer=layerOf((g,rng)=>{kdSky(0,0,W,H,'#9fe0ff','#d8f6c0');g.fillStyle='#2f9e5b';for(let i=0;i<9;i++){g.beginPath();g.ellipse(i*170+40,0,120,90+30*Math.sin(i),0,0,7);g.fill();}
      g.fillStyle='#8fd07a';g.beginPath();g.moveTo(0,420);g.quadraticCurveTo(300,340,640,430);g.quadraticCurveTo(980,360,W,430);g.lineTo(W,H);g.lineTo(0,H);g.fill();g.fillStyle='#2f9e5b';for(const [x,y,s] of [[110,470,1.2],[760,420,1],[1230,460,1.1]]){g.fillStyle='#7a5230';g.fillRect(x-10,y-80*s,20,100*s);g.fillStyle='#2f9e5b';g.beginPath();g.arc(x,y-90*s,60*s,0,7);g.fill();}
      g.fillStyle='#3ba0e0';g.fillRect(290,660,W-290,60);for(let x=300;x<W;x+=50){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.moveTo(x,670);g.quadraticCurveTo(x+12,662,x+25,670);g.quadraticCurveTo(x+38,678,x+50,670);g.stroke();}});
    players.forEach((p,k)=>{this.spawn(p,k);p.done=false;p.item=null;p.say=null;});},
  progress(){return 'stage '+(this.stage+1)+' '+players.filter(p=>p.done).length+'/'+players.length+' at the flag'+(this.won?' WON':'');},
  spawn(p,k){let c=JG_CP[Math.min(2,this.cp)];if((p.falls||0)>=3){c=JG_CP[Math.min(3,this.cp+1)];p.falls=0;popText('a helping hand!',clamp(c.x,100,1180),c.y-140,'#fff',24);}   // fell three times in a row: the jungle gives you a lift ahead, so nobody gets stuck
    p.x=c.x+(k%6)*30-60+(this.cp>0?60:0);p.y=c.y-300+ (k%2)*10;p.vx=p.vy=0;p.dead=0;p.inv=1;p.grab=false;p.onG=false;p.face=1;p.stun=0;},
  hand(t){const V=JG_VINE,th=.95*Math.sin(t*1.5);return {x:V.ax+V.L*Math.sin(th),y:V.ay+V.L*Math.cos(th),th,vx:V.L*Math.cos(th)*.95*1.5*Math.cos(t*1.5)};},
  die(p){if(p.dead>0||p.inv>0||p.done)return;p.falls=(p.falls||0)+1;p.dead=.9;p.grab=false;sfx('oops');burst(p.x,clamp(p.y-30,40,680),12,{col:'#fff',speed:130});},
  update(dt){this.t+=dt;pgTick(dt);const H_=this.hand(this.t);
    if(!this.won){
      for(const p of players){const in_=p.in;p.inv=Math.max(0,p.inv-dt);
        if(p.dead>0){p.dead-=dt;if(p.dead<=0)this.spawn(p,players.indexOf(p));continue;}
        const prevY=p.y;
        if(p.grab){p.x=H_.x;p.y=H_.y+72;p.vx=H_.vx;p.vy=-80;if(!in_.act){p.grab=false;p.vx=H_.vx*1.05;p.vy=-170;p.inv=Math.max(p.inv,.1);}}
        else{
          const want=in_.mx*230;p.vx=lerp(p.vx,want,1-Math.exp(-(p.onG?14:6)*dt));if(Math.abs(in_.mx)>.2)p.face=in_.mx>0?1:-1;
          p.coy=p.onG?.12:Math.max(0,(p.coy||0)-dt);p.buf=in_.pressed?.14:Math.max(0,(p.buf||0)-dt);
          if(p.buf>0&&p.coy>0){p.vy=-700;p.onG=false;p.coy=0;p.buf=0;sfx('pick');}
          p.vy+=JG_G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.x=clamp(p.x,22,W-22);p.onG=false;
          for(const q of JG_PL){if(p.vy>=0&&prevY<=q.y+2&&p.y>=q.y&&p.x>q.x-10&&p.x<q.x+q.w+10){p.y=q.y;p.vy=0;p.onG=true;}}
          if(in_.act&&p.vy!==-9999&&!p.onG&&dist(p.x,p.y-62,H_.x,H_.y)<58){p.grab=true;sfx('place');}
          if(p.y>=JG_MUSH.y-6&&p.y<=JG_MUSH.y+JG_MUSH.h+10&&p.x>JG_MUSH.x-8&&p.x<JG_MUSH.x+JG_MUSH.w+8&&p.vy>=0){p.vy=-1010;p.onG=false;sfx('bloom');burst(JG_MUSH.x+32,JG_MUSH.y,10,{col:'#fff',speed:120,add:true});}
          if(p.y>735)this.die(p);
          for(const s of JG_SPIKE)if(p.x>s.x-8&&p.x<s.x+s.w+8&&p.y>s.y&&p.y<s.y+s.h+60)this.die(p);}
        // checkpoints and the goal
        JG_CP.forEach((c,i)=>{if(i>this.cp&&i<3&&Math.abs(p.x-c.x)<40&&Math.abs(p.y-c.y)<80){this.cp=i;players.forEach(q=>q.falls=0);sfx('good');popText('checkpoint!',c.x,c.y-110,'#fff',22);}});
        if(!p.done&&((Math.abs(p.x-JG_FLAG.x)<60&&Math.abs(p.y-JG_FLAG.y)<80)||(p.onG&&p.y<=JG_FLAG.y+2&&p.x>=1110))){p.done=true;this.nDone++;sfx('bloom');confetti(p.x,p.y-60,14);if(players.every(q=>q.done)){if(this.stage<JG_STAGES.length-1){jgLoad(++this.stage);this.cp=0;players.forEach((q,k)=>{q.done=false;q.falls=0;this.spawn(q,k);});popText('STAGE '+(this.stage+1)+'!',640,200,'#fff',44);break;}winNow(this);}}
        p.moving=Math.abs(p.vx)>30&&p.onG;}
    }else for(const p of players)pgQuiet(p);
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||p.dead>0)return I;const H_=this.hand(this.t);I.mx=0;
    if(p.done){I.mx=clamp((JG_FLAG.x+((p.i%5)-2)*22-p.x)/30,-1,1);return I;}
    if(this.stage){I.mx=1;const e=JG_PL.find(q=>p.x>=q.x-10&&p.x<=q.x+q.w+10);if(p.onG&&((e&&e.x+e.w-p.x<26&&e!==JG_PL[4])||JG_SPIKE.some(s=>p.x>s.x-72&&p.x<s.x-30)))I.pressed=true;return I;}
    if(p.grab){I.act=!(H_.x>=1000||(H_.vx<0&&H_.x<690));return I;}
    // on the way to the vine: wait at the end of the second island until the vine swings towards us, then jump and grab
    if(p.x<=655&&p.y>=590&&p.x>=400&&this.cp>=1){const near=dist(p.x,p.y-62,H_.x,H_.y);I.mx=p.x<630?1:(p.x>648?-1:0);if(p.x>=600&&H_.vx>40&&H_.x<740&&H_.x>600&&p.onG){I.pressed=true;I.mx=.6;}
      if(!p.onG){I.act=true;I.mx=.4;}return I;}
    if(!p.onG&&p.x>640&&p.x<1000&&p.y<700&&!p.grab){I.act=true;I.mx=.5;return I;}
    I.mx=1;
    // look ahead: jump at pit edges, thorns and onto the mushroom
    const edge=JG_PL.find(q=>p.x>=q.x&&p.x<=q.x+q.w);
    if(p.onG){if(edge&&q_end(edge)-p.x<26&&edge!==JG_PL[1]&&edge!==JG_PL[2]&&edge!==JG_PL[3])I.pressed=true;
      for(const s of JG_SPIKE)if(p.x>s.x-72&&p.x<s.x-30)I.pressed=true;
      if(edge===JG_PL[2]&&p.x>JG_MUSH.x-70&&p.x<JG_MUSH.x-20)I.pressed=true;
      if(edge===JG_PL[2]&&p.x>JG_MUSH.x+JG_MUSH.w-6)I.mx=-.6;}
    else if(p.y<420&&p.x>JG_MUSH.x&&p.x<JG_PL[3].x-10){I.mx=1;}
    return I;},
  draw(){const t=animClock,H_=this.hand(this.t);ctx.drawImage(this.layer,0,0);
    for(let x=300;x<W;x+=70)ks('kit_jungle',11,x+35,724,0,{w:74});for(const q of JG_PL){const bh=q.y<500?60:(720-q.y);if(bh>70){ctx.fillStyle='#8a5b2c';ctx.fillRect(q.x+8,q.y+50,q.w-16,bh-50);}if(ks('kit_jungle',q.w>200?0:1,q.x+q.w/2,q.y+68,0,{w:q.w+16}))continue;ctx.fillStyle='#8a5a2b';ctx.strokeStyle='#243050';ctx.lineWidth=3.5;rr(q.x,q.y,q.w,q.y<500?60:(720-q.y));ctx.fill();ctx.stroke();ctx.fillStyle='#5cc15a';rr(q.x-4,q.y-10,q.w+8,22,10);ctx.fill();ctx.stroke();}
    for(const s of JG_SPIKE){if(ks('kit_jungle',2,s.x+s.w/2,s.y+26,0,{w:s.w+24}))continue;ctx.fillStyle='#2f9e5b';ctx.strokeStyle='#243050';ctx.lineWidth=3;for(let i=0;i<4;i++){const x=s.x+i*14;ctx.beginPath();ctx.moveTo(x,s.y+20);ctx.lineTo(x+7,s.y-6);ctx.lineTo(x+14,s.y+20);ctx.closePath();ctx.fill();ctx.stroke();}ctx.fillStyle='#ff5c8a';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(s.x+8+i*18,s.y+10,3,0,7);ctx.fill();}}
    const M=JG_MUSH;if(!ks('kit_jungle',3,M.x+32,M.y+40,0,{w:80})){ctx.fillStyle='#fff3d6';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(M.x+20,M.y+14,24,24,6);ctx.fill();ctx.stroke();ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.ellipse(M.x+32,M.y+14,36,22,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';for(const [a,b] of [[-14,6],[4,2],[18,8]]){ctx.beginPath();ctx.arc(M.x+32+a,M.y+b,4,0,7);ctx.fill();}}
    // the vine
    ks('kit_jungle',10,56,92,0,{w:190,rot:.5,mid:true});ks('kit_jungle',10,W-56,92,0,{w:190,rot:-.5,mid:true,flip:true});
    const V=JG_VINE,vr=HOST.kit('kit_jungle',4);if(vr){ctx.save();ctx.translate(V.ax,V.ay);ctx.rotate(-H_.th);const L=Math.hypot(H_.x-V.ax,H_.y-V.ay),w=Math.max(22,vr.c[2]*L/vr.c[3]*1.0);ctx.drawImage(vr.im,vr.c[0],vr.c[1],vr.c[2],vr.c[3],-w/2,0,w,L);ctx.restore();}else{ctx.strokeStyle='#4a7a2a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(V.ax,V.ay);ctx.lineTo(H_.x,H_.y);ctx.stroke();ctx.strokeStyle='#7fcf4a';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#3fa14a';for(let i=1;i<6;i++){const k=i/6;ctx.beginPath();ctx.ellipse(V.ax+(H_.x-V.ax)*k+8,V.ay+(H_.y-V.ay)*k,10,5,.6,0,7);ctx.fill();}}ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(H_.x,H_.y,10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#7a5230';ctx.fillRect(V.ax-30,V.ay-18,60,16);
    // checkpoints and the goal
    JG_CP.slice(0,3).forEach((c,i)=>{if(ks('kit_jungle',this.cp>=i?6:5,c.x+16,c.y+4,102))return;ctx.strokeStyle='#5a3a1a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.x,c.y-80);ctx.stroke();ctx.fillStyle=this.cp>=i?'#ffd23f':'#cfd6e6';ctx.beginPath();ctx.moveTo(c.x,c.y-80);ctx.lineTo(c.x+34,c.y-68);ctx.lineTo(c.x,c.y-56);ctx.fill();});
    glow(JG_FLAG.x+24,JG_FLAG.y-92,56,'#ffd23f',.5+.2*Math.sin(t*5));if(!ks('kit_jungle',7,JG_FLAG.x+24,JG_FLAG.y+6,150)){ctx.strokeStyle='#5a3a1a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(JG_FLAG.x,JG_FLAG.y);ctx.lineTo(JG_FLAG.x,JG_FLAG.y-110);ctx.stroke();glow(JG_FLAG.x+24,JG_FLAG.y-92,50,'#ffd23f',.5+.2*Math.sin(t*5));ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(JG_FLAG.x,JG_FLAG.y-110);ctx.lineTo(JG_FLAG.x+52,JG_FLAG.y-92);ctx.lineTo(JG_FLAG.x,JG_FLAG.y-74);ctx.closePath();ctx.fill();ctx.stroke();}
    const L=players.slice().sort((a,b)=>a.y-b.y);for(const p of L){if(p.dead>0){if(Math.floor(p.dead*10)%2)continue;ctx.globalAlpha=.4;}else if(p.inv>0&&Math.floor(t*14)%2)ctx.globalAlpha=.55;drawBot(p,p.x,p.y,64,p.grab?'catch':(!p.onG?'cheer':(p.moving?'run':'idle')),p.face,{bob:p.moving?Math.sin(t*14+p.i)*2:0});ctx.globalAlpha=1;if(p.dead<=0)drawTag(p,p.x,p.y-86,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],p.done?'AT THE FLAG!':'');}
    fxDraw();players.forEach(p=>{if(p.dead<=0)drawSay(p,p.x,p.y-112);});
    pgHud('STAGE '+(this.stage+1)+'/'+JG_STAGES.length+' · AT THE FLAG',players.length,players.filter(p=>p.done).length,i=>players[i].color);tipBar(this,'Stick: run · button: JUMP · in the air near the vine, HOLD the button to swing, let go to fly · reach the golden flag, everybody!',24);
    if(this.won)winOverlay(this,'THE WHOLE TEAM MADE IT!','Great jungle jumping!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#9fe0ff','#d8f6c0');ctx.fillStyle='#2f9e5b';for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(x+i*w/5,y,w*.1,h*.2,0,0,7);ctx.fill();}ctx.fillStyle='#8a5a2b';ctx.fillRect(x,y+h*.7,w*.3,h*.3);ctx.fillRect(x+w*.7,y+h*.4,w*.3,h*.6);ctx.fillStyle='#5cc15a';ctx.fillRect(x,y+h*.67,w*.3,h*.06);ctx.fillRect(x+w*.7,y+h*.37,w*.3,h*.06);ctx.strokeStyle='#4a7a2a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+w*.5,y+h*.1);ctx.lineTo(x+w*.42,y+h*.55);ctx.stroke();ctx.fillStyle='#3ba0e0';ctx.fillRect(x+w*.3,y+h*.9,w*.4,h*.1);ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.arc(x+w*.1,y+h*.66,h*.05,Math.PI,0);ctx.fill();ctx.fillStyle='#4dabf7';ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+w*.42,y+h*.6,h*.06,0,7);ctx.fill();ctx.stroke();ctx.restore();}
};
function q_end(q){return q.x+q.w;}
