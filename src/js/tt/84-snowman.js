/* ===== SNOWMAN STUDIO =====  ROLLER robots roll big, middle and small snowballs (HOLD the button and keep moving on the snow); STACKER robots carry each ball to the snowman spot and stack it; DRESSER robots fetch a scarf, a carrot nose and a hat from the chest
   and put them on. Four snowmen join the snowman park. Jobs are random. */
const SM_N=['ROLLER','STACKER','DRESSER'],SM_C=['#74c0fc','#ffa94d','#da77f2'],SM_PATCH=[90,200,540,640],SM_SPOT={x:780,y:560},SM_CHEST={x:1150,y:560},SM_P1={x:620,y:470},SM_ACC=['scarf','carrot nose','hat'];
const SnowmanGame={id:'snowman',name:'Snowman Studio',color:'#a5d8ff',
  blurb:'Build a whole family of snowmen! Roll the snowballs, stack them up, then add a scarf, a carrot nose and a hat. Four snowmen to build.',
  role(p){return this.roles[p.i];},
  init(){this.doneT=0;this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.nDone=0;this.made=0;this.stack=[];this.acc=[false,false,false];this.park=[];this.pop=0;
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.ball=0;p.x=[300,640,1060][r]+(p.i-1)*12;p.y=[420,520,560][r];});},
  progress(){return this.nDone+'/4 snowmen'+(this.won?' WON':'');},
  stacked(){return this.stack.length;},
  canRoll(){const inHand=players.filter(q=>q.item&&q.item.ball!==undefined).length;return this.made-this.stack.length-this.nDone*3<2&&this.made<3+this.nDone*3&&inHand<2;},
  makeLayer(){return layerOf((g,rng)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#cfe9ff');gr.addColorStop(1,'#f4faff');g.fillStyle=gr;g.fillRect(0,0,W,H);for(let i=0;i<700;i++){g.fillStyle='rgba(120,160,210,'+(.05+rng()*.1)+')';g.fillRect(rng()*W,100+rng()*(H-100),rng()*4+1,rng()*2+1);}
    g.fillStyle='#e8f4ff';g.beginPath();g.moveTo(0,160);g.quadraticCurveTo(300,100,640,170);g.quadraticCurveTo(980,110,W,170);g.lineTo(W,H);g.lineTo(0,H);g.fill();
    g.fillStyle='rgba(255,255,255,.85)';rrg(g,SM_PATCH[0],SM_PATCH[1],SM_PATCH[2]-SM_PATCH[0],SM_PATCH[3]-SM_PATCH[1],40);g.fill();g.setLineDash([14,10]);g.strokeStyle='#74c0fc';g.lineWidth=4;g.stroke();g.setLineDash([]);
    for(const [x,y,s] of [[40,700,1],[1235,150,1],[760,690,.8]]){g.fillStyle='#3f8f5a';for(let k=0;k<3;k++){g.beginPath();g.moveTo(x-30+k*4,y-k*28);g.lineTo(x,y-50-k*28);g.lineTo(x+30-k*4,y-k*28);g.fill();}g.fillStyle='#fff';g.fillRect(x-20,y-70,40,5);}});},
  update(dt){if(this.doneT>0&&(this.doneT-=dt)<=0)this.finishMan();this.t+=dt;pgTick(dt);this.pop=Math.max(0,this.pop-dt*2);
    if(!this.won){
      for(const p of players){const r=this.role(p);
        if(r===0&&!p.item){const inP=p.x>SM_PATCH[0]&&p.x<SM_PATCH[2]&&p.y>SM_PATCH[1]&&p.y<SM_PATCH[3];
          if(p.in.act&&p.moving&&inP&&this.canRoll()){p.ball+=dt/3.2;if(Math.random()<dt*14)fx({x:p.x-p.face*20+rnd(-10,10),y:p.y+rnd(-4,8),vy:-30,life:.5,size:4,col:'#fff'});
            if(p.ball>=1){p.ball=0;p.item={ball:this.made%3};this.made++;sfx('pick');burst(p.x,p.y-40,12,{col:'#fff',speed:120});}}
          else if(!p.in.act)p.ball=Math.max(0,p.ball-dt*.15);}
        if(!p.in.pressed)continue;
        if(handOver(p,(a,b)=>this.role(a)===0&&this.role(b)===1&&a.item&&a.item.ball!==undefined,96,'drop'))continue;
        if(r===1&&p.item&&p.item.ball!==undefined){if(kdOn(p,SM_SPOT,130)){this.stack.push(p.item.ball);p.item=null;this.pop=1;sfx('place');burst(SM_SPOT.x,SM_SPOT.y-40-this.stack.length*40,14,{col:'#fff',speed:150});this.check();}else say(p,'arrow',1.1);continue;}
        if(r===2){if(!p.item){if(kdOn(p,SM_CHEST,120)){const k=[0,1,2].find(k=>!this.acc[k]&&!players.some(q=>q.item&&q.item.acc===k)&&this.ready(k));if(k!==undefined){p.item={acc:k};sfx('pick');}else{say(p,'drop',1.2);}}else say(p,'arrow',1);}
          else if(p.item.acc!==undefined){if(kdOn(p,SM_SPOT,130)&&this.ready(p.item.acc)){this.acc[p.item.acc]=true;p.item=null;sfx('good');burst(SM_SPOT.x,SM_SPOT.y-100,12,{col:'#ffd23f',speed:150,add:true});this.check();}else say(p,'arrow',1.1);}}
      }
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,this.role(p)===0&&!p.item?250:235);}
    winTick(this,dt);},
  ready(k){return k===0?this.stack.length>=2:this.stack.length>=3;},   // a scarf needs a middle, the nose and the hat need a head
  check(){if(this.stack.length>=3&&this.acc.every(Boolean)){if(!this.doneT){this.doneT=2.2;sfx('bloom');confetti(SM_SPOT.x,SM_SPOT.y-120,24);}}},
  finishMan(){this.doneT=0;this.park.push(this.nDone);this.nDone++;this.stack=[];this.acc=[false,false,false];if(this.nDone>=4)winNow(this);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    if(r===0){if(!p.item){if(this.canRoll()){const a=this.t*1.7+p.i*2;K.goto(315+Math.cos(a)*120,420+Math.sin(a)*120,6);I.act=true;}else K.goto(300,420,30);}
      else{const m=nearestRole(this,p,1);K.goto(SM_P1.x-30,SM_P1.y,10);if(near(p,m)<=90&&!m.item)K.press(.4);}}
    else if(r===1){if(p.item){if(K.goto(SM_SPOT.x-70,SM_SPOT.y+20,16)||kdOn(p,SM_SPOT,115))K.press(.4);}else K.goto(SM_P1.x+30,SM_P1.y+6,10);}
    else{if(!p.item){const k=[0,1,2].find(k=>!this.acc[k]&&!players.some(q=>q.item&&q.item.acc===k)&&this.ready(k));if(k!==undefined){if(K.goto(SM_CHEST.x-40,SM_CHEST.y+60,16)||kdOn(p,SM_CHEST,100))K.press(.4);}else K.goto(SM_SPOT.x+100,SM_SPOT.y+30,24);}
      else{if(K.goto(SM_SPOT.x+60,SM_SPOT.y+30,16)||kdOn(p,SM_SPOT,110))K.press(.4);}}
    return I;},
  ballAt(x,y,s,tilt){if(ks('kit_snowman',s>=38?0:(s>=29?1:2),x,y,0,{w:s*2.15,mid:true}))return;ctx.save();ctx.strokeStyle='#8fb4dc';ctx.lineWidth=3;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(160,200,240,.35)';ctx.beginPath();ctx.arc(x+s*.25,y+s*.3,s*.6,0,7);ctx.fill();ctx.restore();},
  man(x,y,stack,acc,s,pop){const R=[44,34,26];let yy=y;ctx.save();const sc=1+(pop||0)*.05*Math.sin((pop||0)*12);ctx.translate(x,y);ctx.scale(sc,sc);ctx.translate(-x,-y);
    stack.forEach((b,i)=>{const r=R[b]*s;yy-=r;this.ballAt(x,yy,r);yy-=r*.85;});
    const tops=stack.length;if(tops>=2&&acc[0]){const r=R[stack[1]]*s,my=y-R[stack[0]]*s*1.85-r;if(!ks('kit_snowman',3,x,my-r*.62,0,{w:r*2.2,mid:true})){ctx.fillStyle='#ff6b6b';ctx.strokeStyle='#243050';ctx.lineWidth=2.4;rr(x-r*.9,my-r*.78,r*1.8,r*.34,6);ctx.fill();ctx.stroke();}
      else if(tops>=3){const h=r*2.45,T=my-r*.62-h/2,hr=R[stack[2]]*s,hy=y-(R[stack[0]]+R[stack[1]])*1.85*s-hr;ctx.save();ctx.beginPath();ctx.moveTo(x-hr-6,hy-hr-6);ctx.lineTo(x+hr+6,hy-hr-6);ctx.lineTo(x+hr+6,T+h*.14);ctx.quadraticCurveTo(x,T+h*.42,x-hr-6,T+h*.14);ctx.clip();this.ballAt(x,hy,hr);ctx.restore();}}
    if(tops>=3){const hr=R[stack[2]]*s,hy=y-(R[stack[0]]*1.85+R[stack[1]]*1.85)*s-hr;ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(x-hr*.35,hy-hr*.15,3,0,7);ctx.arc(x+hr*.35,hy-hr*.15,3,0,7);ctx.fill();for(let i=-1;i<=1;i++){ctx.beginPath();ctx.arc(x+i*hr*.2,hy+hr*.45+Math.abs(i)*-3,2,0,7);ctx.fill();}
      if(acc[1]){ctx.fillStyle='#ff922b';ctx.strokeStyle='#8a4200';ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(x,hy-hr*.04);ctx.quadraticCurveTo(x+hr*.5,hy,x+hr*.95,hy+hr*.24);ctx.quadraticCurveTo(x+hr*.4,hy+hr*.32,x,hy+hr*.28);ctx.quadraticCurveTo(x-hr*.16,hy+hr*.12,x,hy-hr*.04);ctx.fill();ctx.stroke();}
      if(acc[2]&&!ks('kit_snowman',5,x,hy-hr*1.0,0,{w:hr*1.9,mid:true})){ctx.fillStyle='#243050';ctx.strokeStyle='#243050';ctx.lineWidth=2;rr(x-hr*.8,hy-hr*.95,hr*1.6,hr*.2,4);ctx.fill();rr(x-hr*.5,hy-hr*1.6,hr,hr*.7,4);ctx.fill();ctx.fillStyle='#da77f2';ctx.fillRect(x-hr*.5,hy-hr*1.05,hr,hr*.16);}}
    ctx.restore();},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    rrect(SM_PATCH[0]+120,SM_PATCH[1]-34,200,30,15,SM_C[0],'rgba(18,24,52,.85)',3);txt('SNOW: roll here!',SM_PATCH[0]+220,SM_PATCH[1]-12,15,'#fff');
    // park of finished snowmen
    txt('SNOWMAN PARK',1000,130,18,'#4a7bb0');ks('kit_snowman',10,790,255,0,{w:78});ks('kit_snowman',10,1240,262,0,{w:86});this.park.forEach((n,i)=>{if(!ks('kit_snowman',6+(n%4),850+i*100,266,104))this.man(850+i*100,230,[0,1,2],[true,true,true],.55,0);});
    shadowEll(SM_SPOT.x,SM_SPOT.y+16,70,14,.18);kdPad(SM_SPOT.x,SM_SPOT.y,70,'#74c0fc','BUILD HERE',false);this.man(SM_SPOT.x,SM_SPOT.y,this.stack,this.acc,1,this.pop);
    kdPad(SM_P1.x,SM_P1.y,40,SM_C[0],'',false);txt('pass here',SM_P1.x,SM_P1.y+66,15,'#4a7bb0');
    shadowEll(SM_CHEST.x,SM_CHEST.y+30,60,12,.2);if(!ks('kit_snowman',11,SM_CHEST.x,SM_CHEST.y+40,0,{w:136})){rrect(SM_CHEST.x-52,SM_CHEST.y-30,104,64,12,'#c58b52','#4a2a0a',3);rrect(SM_CHEST.x-52,SM_CHEST.y-30,104,22,12,'#e0a45f','#4a2a0a',3);ctx.fillStyle='#ff6b6b';ctx.fillRect(SM_CHEST.x-36,SM_CHEST.y-2,20,14);ctx.fillStyle='#ff922b';ctx.beginPath();ctx.moveTo(SM_CHEST.x-4,SM_CHEST.y-2);ctx.lineTo(SM_CHEST.x+14,SM_CHEST.y+6);ctx.lineTo(SM_CHEST.x-4,SM_CHEST.y+12);ctx.fill();ctx.fillStyle='#243050';ctx.fillRect(SM_CHEST.x+22,SM_CHEST.y,24,12);}txt('dress-up chest',SM_CHEST.x,SM_CHEST.y+62,15,'#4a7bb0');
    const dr=players.map(p=>({y:p.y,p}));dr.sort((a,b)=>a.y-b.y).forEach(({p})=>{const r=this.role(p),h=70;
      if(r===0&&!p.item&&p.ball>0){const s=10+p.ball*30;this.ballAt(p.x+p.face*(30+s*.6),p.y-s*.5+6,s);}
      drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===2?'sunhat':null});
      if(p.item){if(p.item.ball!==undefined)this.ballAt(p.x,p.y-h-18+Math.sin(t*6)*2,[18,14,11][p.item.ball]);else{rrect(p.x-20,p.y-h-40,40,34,9,'#fff','#243050',2.5);if(!ks('kit_snowman',3+p.item.acc,p.x,p.y-h-24,0,{w:32,mid:true})){ctx.fillStyle=['#ff6b6b','#ff922b','#243050'][p.item.acc];ctx.fillRect(p.x-12,p.y-h-30,24,12);}txt(SM_ACC[p.item.acc],p.x,p.y-h-48,12,'#243050');}}
      drawTag(p,p.x,p.y-h-(p.item?56:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],SM_N[r]);});
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-132));
    pgHud('SNOWMEN',4,this.nDone,()=>'#74c0fc');tipBar(this,'Roller: HOLD the button and keep walking on the snow · Stacker: carry balls to BUILD HERE · Dresser: take clothes from the chest to the snowman',24);
    if(this.won)winOverlay(this,'SNOWMAN FAMILY!','Four happy snowmen!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#cfe9ff','#f4faff');ctx.fillStyle='#e8f4ff';ctx.fillRect(x,y+h*.7,w,h*.3);
    for(let i=0;i<2;i++){const cx=x+w*(.35+i*.3),by=y+h*.88,s=h/270*1.6*(i?.8:1);this.man(cx,by,[0,1,2],[true,true,true],s*1.1,0);}ctx.restore();}
};
