/* ===== RAINBOW BRIDGE =====  POURER holds the button at the fountain until the colour is ready; TIMER stops the swinging marker inside the green zone (a miss only makes the green zone bigger);
   BUILDER takes the finished arch from the rack and presses it into the bridge. Six arches make the rainbow. Jobs are random. */
const RB_COL=['#ff5c5c','#ff9f43','#ffd23f','#51cf66','#4dabf7','#b388ff'],RB_N=['POURER','TIMER','BUILDER'],RB_C=['#4dabf7','#ffb347','#7ee081'];
const RB_FOUNT={x:200,y:400},RB_CON={x:1080,y:390},RB_PILE={x:640,y:190},RB_BASE={x:640,y:560};
const RainbowGame={id:'rainbow',name:'Rainbow Bridge',color:'#ff8fab',
  blurb:'Build a rainbow bridge together! One robot pours the colour, one stops the swinging marker in the green, and one carries each rainbow arch to the bridge. A miss only makes the green bigger.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.tank=0;this.paint=0;this.pile=[];this.baked=0;this.placed=[];this.miss=0;this.flash=0;
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=[RB_FOUNT.x+70,RB_CON.x-70,640][r]+(p.i-1)*14;p.y=[480,480,470][r];});},
  progress(){return this.placed.length+'/6 arches'+(this.won?' WON':'');},
  zone(){return .3+Math.min(.4,this.miss*.07);},
  marker(){return .5+.5*Math.sin(this.t*1.35);},
  makeLayer(){return layerOf((g,rng)=>{grassLayer(g,rng,'#9be3ff','#c8f0a0',0);g.fillStyle='#b7ecff';g.fillRect(0,0,W,300);const gr=g.createLinearGradient(0,0,0,330);gr.addColorStop(0,'#8fd8ff');gr.addColorStop(1,'#d9f4ff');g.fillStyle=gr;g.fillRect(0,0,W,330);
    g.fillStyle='#fff';for(const [x,y,s] of [[180,150,1],[420,200,.8],[900,160,1.1],[1130,230,.8]]){for(const [dx,dy,r] of [[0,0,26],[32,-10,32],[68,0,26]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();}}
    g.fillStyle='#6ccf6a';g.beginPath();g.moveTo(0,350);g.quadraticCurveTo(300,290,640,350);g.quadraticCurveTo(980,300,W,350);g.lineTo(W,H);g.lineTo(0,H);g.fill();
    g.fillStyle='#4fb8e8';g.fillRect(0,640,W,80);for(let x=0;x<W;x+=60){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.moveTo(x,665);g.quadraticCurveTo(x+15,655,x+30,665);g.quadraticCurveTo(x+45,675,x+60,665);g.stroke();}
    for(const [x,y] of [[70,450],[1210,430],[60,600],[1220,590],[330,520],[960,520]])treeAt(g,x,y,1);});},
  update(dt){this.t+=dt;pgTick(dt);this.flash=Math.max(0,this.flash-dt);
    if(!this.won){
      const pour=players.filter(p=>this.role(p)===0&&p.in.act&&kdOn(p,RB_FOUNT,125));
      if(this.paint===0&&pour.length){this.tank+=dt/2.6*Math.min(2,1+.5*(pour.length-1));if(Math.random()<dt*20)fx({x:RB_FOUNT.x+rnd(-20,20),y:RB_FOUNT.y-50,vy:-120,g:300,life:.7,size:4,col:RB_COL[this.baked%6]});
        if(this.tank>=1){this.tank=0;this.paint=1;sfx('plant');burst(RB_FOUNT.x,RB_FOUNT.y-60,16,{col:RB_COL[this.baked%6],speed:170,add:true});}}
      for(const p of players){if(!p.in.pressed)continue;const r=this.role(p);
        if(r===1){if(!kdOn(p,RB_CON,135)){say(p,'arrow',1);continue;}
          if(this.paint<=0){say(p,'drop',1.2);continue;}
          if(Math.abs(this.marker()-.5)<=this.zone()/2){this.paint=0;this.pile.push(this.baked++);this.miss=0;this.flash=.6;sfx('good');burst(RB_CON.x,RB_CON.y-30,18,{col:'#7ee081',speed:180,add:true});popText('PERFECT!',RB_CON.x,RB_CON.y-90,'#7ee081',28);}
          else{this.miss++;sfx('oops');popText('so close! the green is bigger',RB_CON.x,RB_CON.y-90,'#fff',18);}}
        else if(r===2){if(!p.item){if(this.pile.length&&kdOn(p,RB_PILE,125)){p.item={c:this.pile.shift()};sfx('pick');}else say(p,this.pile.length?'arrow':'drop',1.1);}
          else if(kdOn(p,RB_BASE,150)){this.placed.push(p.item.c);sfx('place');burst(RB_BASE.x,RB_BASE.y-80,22,{col:RB_COL[p.item.c],speed:220,add:true});p.item=null;if(this.placed.length>=6){winNow(this);}}
          else say(p,'arrow',1.1);}}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,p.item?215:230);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    if(r===0){const near=kdOn(p,RB_FOUNT,100);if(!near)K.goto(RB_FOUNT.x+40,RB_FOUNT.y+70,14);else if(this.paint===0)K.hold();}
    else if(r===1){K.goto(RB_CON.x-40,RB_CON.y+70,14);if(this.paint>0&&Math.abs(this.marker()-.5)<this.zone()*.3&&kdOn(p,RB_CON,120))K.press(.5);}
    else{if(p.item){if(K.goto(RB_BASE.x+(p.i%3-1)*40,RB_BASE.y+30,16)||kdOn(p,RB_BASE,120))K.press(.4);}
      else if(this.pile.length){if(K.goto(RB_PILE.x,RB_PILE.y+80,16)||kdOn(p,RB_PILE,110))K.press(.4);}else K.goto(RB_PILE.x+(p.i%3-1)*60,RB_PILE.y+90,18);}
    return I;},
  arc(c,done,ghost){const R=330-c*34;ctx.save();ctx.lineCap='butt';ctx.lineWidth=30;
    if(done){ctx.strokeStyle=RB_COL[c];ctx.beginPath();ctx.arc(640,640,R,Math.PI,Math.PI*2);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=7;ctx.beginPath();ctx.arc(640,640,R+8,Math.PI*1.02,Math.PI*1.9);ctx.stroke();}
    else if(ghost){ctx.setLineDash([16,14]);ctx.strokeStyle=RB_COL[c]+'88';ctx.lineWidth=5;ctx.beginPath();ctx.arc(640,640,R,Math.PI,Math.PI*2);ctx.stroke();}ctx.restore();},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    for(let c=0;c<6;c++)this.arc(c,this.placed.includes(c),!this.placed.includes(c));
    // fountain with a gauge that shows the colour being poured
    shadowEll(RB_FOUNT.x,RB_FOUNT.y+40,70,16,.25);rrect(RB_FOUNT.x-52,RB_FOUNT.y-20,104,60,16,'#e9eef7','#243050',3);rrect(RB_FOUNT.x-40,RB_FOUNT.y-60,80,52,12,'rgba(255,255,255,.55)','#243050',3);
    const col=RB_COL[this.baked%6];ctx.fillStyle=col;ctx.fillRect(RB_FOUNT.x-36,RB_FOUNT.y-8-44*(this.paint?1:this.tank),72,44*(this.paint?1:this.tank));
    txt(RB_N[0],RB_FOUNT.x,RB_FOUNT.y+84,16,'#fff');if(this.paint)txt('READY!',RB_FOUNT.x,RB_FOUNT.y-76,20,'#7ee081');
    // timing console: the marker swings, the green zone is where to press
    rrect(RB_CON.x-130,RB_CON.y-52,260,84,16,'#2b3350','#111827',3);rrect(RB_CON.x-110,RB_CON.y-32,220,30,10,'#101830');const z=this.zone();rrect(RB_CON.x-110+220*(.5-z/2),RB_CON.y-32,220*z,30,10,'#40d96b');
    const mx=RB_CON.x-110+220*this.marker();ctx.fillStyle=this.paint?'#fff':'rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(mx,RB_CON.y-38);ctx.lineTo(mx-12,RB_CON.y-58);ctx.lineTo(mx+12,RB_CON.y-58);ctx.fill();ctx.fillRect(mx-3,RB_CON.y-38,6,42);
    txt(this.paint?'PRESS IN THE GREEN!':'waiting for colour',RB_CON.x,RB_CON.y+14,16,this.paint?'#fff':'#9db0d0');txt(RB_N[1],RB_CON.x,RB_CON.y+100,16,'#fff');
    // rack with the finished arches
    rrect(RB_PILE.x-130,RB_PILE.y-40,260,76,16,'#b98b55','#4a2a0a',3);this.pile.forEach((c,i)=>{ctx.strokeStyle=RB_COL[c];ctx.lineWidth=9;ctx.beginPath();ctx.arc(RB_PILE.x-100+i*40,RB_PILE.y+12,15,Math.PI,Math.PI*2);ctx.stroke();});txt('ARCHES',RB_PILE.x,RB_PILE.y+62,16,'#fff');
    kdPad(RB_BASE.x,RB_BASE.y,58,'#fff','BUILD HERE',false);
    const dr=players.map(p=>({y:p.y,p}));dr.sort((a,b)=>a.y-b.y).forEach(({p})=>{const r=this.role(p),h=70;drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===2?'hardhat':null});
      if(p.item){ctx.strokeStyle=RB_COL[p.item.c];ctx.lineWidth=11;ctx.beginPath();ctx.arc(p.x,p.y-h-6,20,Math.PI,Math.PI*2);ctx.stroke();}
      drawTag(p,p.x,p.y-h-(p.item?48:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],RB_N[r]);});
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-126));
    pgHud('RAINBOW',6,this.placed.length,i=>RB_COL[i]);tipBar(this,'Pourer: HOLD at the fountain · Timer: press when the marker is in the green · Builder: carry each arch to BUILD HERE',24);
    if(this.won)winOverlay(this,'RAINBOW BRIDGE!','What a colourful team!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#8fd8ff','#d9f4ff');ctx.fillStyle='#6ccf6a';ctx.fillRect(x,y+h*.78,w,h*.22);ctx.fillStyle='#4fb8e8';ctx.fillRect(x,y+h*.88,w,h*.12);
    for(let c=0;c<6;c++){ctx.strokeStyle=RB_COL[c];ctx.lineWidth=h*.07;ctx.beginPath();ctx.arc(x+w/2,y+h*.9,h*(.62-c*.07),Math.PI,Math.PI*2);ctx.stroke();}
    ctx.fillStyle='#fff';for(const [dx,dy] of [[.15,.2],[.8,.28]]){for(const [a,b,r] of [[0,0,.07],[.07,-.03,.09],[.15,0,.07]]){ctx.beginPath();ctx.arc(x+w*dx+w*a,y+h*dy+h*b,h*r,0,7);ctx.fill();}}ctx.restore();}
};
