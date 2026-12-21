/* ===== AMBULANCE RESCUE =====  Three patients, three jobs that ROTATE after every patient so everybody gets a turn at everything: DRIVER (drives the ambulance to the patient, then to the hospital), MEDIC (gets out and gives first aid: pick the treatment that matches the patient's problem
   from the kit, then press next to the patient) and DOCTOR (at the hospital: pick the matching treatment from the cabinet and give it). The colour ring in the patient's bubble is the colour of the right treatment. */
const AM_N=['DRIVER','MEDIC','DOCTOR'],AM_HOSP={x:1090,y:300},AM_DOOR={x:930,y:470};   // the bay is left of the door so the bed in front of the hospital stays on the screen
const AM_AID=[{k:'bandage',c:'#ffb68a',n:'bandage'},{k:'ice',c:'#7cc8ff',n:'ice pack'},{k:'sling',c:'#7ee081',n:'sling'}],AM_CURE=[{k:'injection',c:'#ff8fab',n:'injection'},{k:'medicine',c:'#ffd23f',n:'medicine'},{k:'cast',c:'#e8eef7',n:'cast'}];
function amIcon(k,x,y,s){const m={bandage:2,ice:3,sling:4,injection:5,medicine:6,cast:7}[k];if(m!==undefined&&ks('kit_ambulance',m,x,y,0,{w:48*s,mid:true}))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#243050';ctx.lineWidth=2.6;
  if(k==='bandage'){ctx.fillStyle='#ffd9b0';rr(-18,-9,36,18,6);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-7,-9,14,18);ctx.strokeRect(-7,-9,14,18);}
  else if(k==='ice'){ctx.fillStyle='#bfe6ff';rr(-14,-14,28,28,6);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(-8,-6);ctx.lineTo(-2,-10);ctx.stroke();}
  else if(k==='sling'){ctx.fillStyle='#7ee081';ctx.beginPath();ctx.moveTo(-18,-10);ctx.lineTo(18,-10);ctx.lineTo(0,16);ctx.closePath();ctx.fill();ctx.stroke();}
  else if(k==='injection'){ctx.fillStyle='#fff';rr(-16,-6,26,12,4);ctx.fill();ctx.stroke();ctx.fillStyle='#ff8fab';ctx.fillRect(-12,-3,14,6);ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(22,0);ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-20,-9,5,18);ctx.strokeRect(-20,-9,5,18);}
  else if(k==='medicine'){ctx.fillStyle='#ffd23f';rr(-9,-4,18,18,5);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';rr(-6,-14,12,10,3);ctx.fill();ctx.stroke();}
  else if(k==='cast'){ctx.fillStyle='#fff';rr(-16,-8,32,16,8);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(-8,8);ctx.moveTo(2,-8);ctx.lineTo(2,8);ctx.stroke();}
  ctx.restore();}
function amIssue(i,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#243050';ctx.lineWidth=2.6;ctx.fillStyle='#ffd9b0';
  if(i===0){rr(-8,-18,16,34,8);ctx.fill();ctx.stroke();ctx.strokeStyle='#e02929';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-6,-2);ctx.lineTo(6,4);ctx.stroke();ctx.fillStyle='#e02929';ctx.beginPath();ctx.arc(4,10,3,0,7);ctx.fill();}
  else if(i===1){ctx.beginPath();ctx.arc(0,0,16,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ff6b6b';ctx.beginPath();ctx.arc(0,-14,8,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(10,-10,6,26);ctx.strokeRect(10,-10,6,26);ctx.fillStyle='#e02929';ctx.beginPath();ctx.arc(13,18,6,0,7);ctx.fill();ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(-18,-8);ctx.lineTo(0,-8);ctx.lineTo(18,10);ctx.lineTo(10,16);ctx.lineTo(-4,4);ctx.lineTo(-18,4);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#e02929';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(4,-4);ctx.lineTo(10,2);ctx.stroke();}
  ctx.restore();}
const AmbulanceGame={id:'ambulance',name:'Ambulance Rescue',color:'#ef4444',
  blurb:'Three patients need help! One robot drives the ambulance, one gives first aid at the scene, one is the doctor at the hospital. The jobs rotate, so everybody does every job. Match the treatment to the problem!',
  jobOf(p){return (p.i+this.c)%3;},   // rotates after every patient (not random like the other games)
  init(){this.t=0;this.won=false;this.winT=0;this.c=0;this.order=[0,1,2].sort(()=>Math.random()-.5);this.layer=layerOf((g,rng)=>{g.fillStyle='#a6dd8f';g.fillRect(0,0,W,H);g.fillStyle='#8d97ab';g.fillRect(0,420,W,70);g.fillRect(560,100,60,H);g.fillStyle='rgba(255,255,255,.7)';for(let x=10;x<W;x+=50)g.fillRect(x,452,26,5);for(let y=110;y<H;y+=50)g.fillRect(587,y,6,26);
      for(const [x,y] of [[90,170],[330,150],[800,160],[120,600],[420,610],[800,600]])treeAt(g,x,y,1);g.fillStyle='#e8eef7';g.strokeStyle='#243050';g.lineWidth=4;g.fillRect(960,120,260,220);g.strokeRect(960,120,260,220);g.fillStyle='#ff5c5c';g.fillRect(1070,130,40,60);g.fillRect(1060,145,60,30);g.fillStyle='#9bd8ff';for(let i=0;i<3;i++)for(let j=0;j<2;j++)g.fillRect(985+i*80,210+j*55,50,38);g.fillStyle='#ff5c5c';g.fillRect(960,100,260,26);});
    this.amb={x:AM_DOOR.x,y:AM_DOOR.y};this.newCase();},
  newCase(){this.cs=this.order[this.c%3];this.ph='drive1';this.pt=0;this.S=this.pickSpot();this.pat={fix1:false,cured:false,inAmb:false,heart:0};this.tries=0;
    players.forEach(p=>{p.item=null;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=this.amb.x+(p.i%3)*8;p.y=this.amb.y+(p.i>>1)*8;});},
  pickSpot(){let q;do{q={x:rnd(150,820),y:rnd(270,400)};}while(dist(q.x,q.y,AM_DOOR.x,AM_DOOR.y)<420);return q;},
  progress(){return (this.c)+'/3 patients helped'+(this.won?' WON':'');},
  kit(){const base=this.ph==='scene'?{x:this.S.x,y:this.S.y+130}:{x:AM_HOSP.x-20,y:AM_HOSP.y+300};return [0,1,2].map(i=>({x:base.x-110+i*110,y:base.y,i}));},
  patientPos(){return this.ph==='scene'||this.ph==='drive1'||this.ph==='load'?{x:this.S.x+170,y:this.S.y-30}:{x:AM_HOSP.x+60,y:AM_HOSP.y+165};},
  patientShown(){return !this.pat.inAmb&&this.ph!=='drive2';},
  update(dt){this.t+=dt;this.pt+=dt;pgTick(dt);this.pat.heart=Math.max(0,this.pat.heart-dt);
    if(!this.won){const cs=AM_CASES_[this.cs],drv=players.filter(p=>this.jobOf(p)===0),med=players.filter(p=>this.jobOf(p)===1),doc=players.filter(p=>this.jobOf(p)===2);
      if(this.ph==='drive1'||this.ph==='drive2'){const tgt=this.ph==='drive1'?this.S:AM_DOOR,A=this.amb;
        const lead=drv[0];for(const p of players){if(this.jobOf(p)!==0){p.x=A.x+(p.i%3)*6;p.y=A.y+6;p.vx=p.vy=0;p.in={mx:0,my:0,act:false,pressed:false};}}
        for(const p of drv)pgMove(p,dt,235);if(lead){if(Math.abs(lead.x-A.x)>.3)this.amFl=lead.x<A.x;A.x=lead.x;A.y=lead.y;}for(const p of drv){p.x=A.x;p.y=A.y;}
        if(dist(A.x,A.y,tgt.x,tgt.y)<75){this.ph=this.ph==='drive1'?'scene':'hosp';this.pt=0;sfx('good');if(this.ph==='hosp')this.pat.inAmb=false;   // the patient is wheeled out at the hospital (was never reset: no patient in the last stage)
         
          const dir=A.x>640?-1:1;let n=0;players.slice().sort((a,b)=>this.jobOf(a)-this.jobOf(b)).forEach(p=>{p.x=A.x+dir*(100+(n++)*82);p.y=A.y+46;});}}   // everybody steps out in a row on the roomy side of the ambulance
      else{const act=this.ph==='scene'?med:doc,tiles=this.kit(),P=this.patientPos(),A=this.amb;
        for(const p of players){if(act.includes(p)){pgMove(p,dt,235);}else{pgQuiet(p);}}
        for(const p of act){if(!p.in.pressed)continue;
          if(!p.item){const t=tiles.map(q=>({q,d:dist(p.x,p.y,q.x,q.y)})).filter(o=>o.d<85).sort((a,b)=>a.d-b.d)[0];
            if(t){const need=this.ph==='scene'?cs.aid:cs.cure;if(t.q.i===need){p.item={i:need};sfx('pick');}else{this.tries++;sfx('oops');popText('not this one: look at the colour ring',p.x,p.y-110,'#fff',16);}}else say(p,'arrow',1);}
          else if(dist(p.x,p.y,P.x,P.y)<95){if(this.ph==='scene'){this.pat.fix1=true;this.pat.heart=1.4;p.item=null;sfx('good');burst(P.x,P.y-40,14,{col:'#7ee081',speed:140,add:true});this.ph='load';this.pt=0;}
              else{this.pat.cured=true;this.pat.heart=1.8;p.item=null;sfx('bloom');confetti(P.x,P.y-40,22);this.ph='done';this.pt=0;}}
          else say(p,'arrow',1);}
        for(const p of players)if(!act.includes(p)){p.x=clamp(p.x,60,W-60);}}
      if(this.ph==='load'&&this.pt>1.3){this.pat.inAmb=true;this.ph='drive2';this.pt=0;players.forEach(p=>{p.item=null;p.x=this.amb.x;p.y=this.amb.y;});}
      if(this.ph==='done'&&this.pt>2.1){this.c++;if(this.c>=3){winNow(this);}else{this.amb={x:AM_DOOR.x,y:AM_DOOR.y};this.newCase();}}
    }else for(const p of players)pgQuiet(p);
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.jobOf(p);if(this.won)return I;const cs=AM_CASES_[this.cs];
    if(this.ph==='drive1'||this.ph==='drive2'){if(r===0){const tg=this.ph==='drive1'?this.S:AM_DOOR;K.goto(tg.x,tg.y,6);}return I;}
    if((this.ph==='scene'&&r===1)||(this.ph==='hosp'&&r===2)){const tiles=this.kit(),P=this.patientPos(),need=this.ph==='scene'?cs.aid:cs.cure;
      if(!p.item){const t=tiles[need];if(K.goto(t.x,t.y+22,12)||dist(p.x,p.y,t.x,t.y)<75)K.press(.5);}else if(K.goto(P.x-50,P.y+10,12)||dist(p.x,p.y,P.x,P.y)<80)K.press(.5);}
    return I;},
  amb_(x,y,t,flash){if(ks('kit_ambulance',0,x,y+38,0,{w:158,flip:this.amFl})){if(flash){const on=Math.floor(t*6)%2;glow(x,y-34,34,on?'#ff4d4d':'#4d7dff',.55);}return;}ctx.save();ctx.translate(x,y);shadowEll(0,34,64,12,.3);ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.fillStyle='#fff';rr(-62,-34,124,64,14);ctx.fill();ctx.stroke();ctx.fillStyle='#ff5c5c';ctx.fillRect(-62,-6,124,10);ctx.fillStyle='#9bd8ff';rr(22,-28,34,24,6);ctx.fill();ctx.stroke();ctx.fillStyle='#ff5c5c';ctx.fillRect(-34,-26,8,26);ctx.fillRect(-43,-17,26,8);ctx.fillStyle='#243050';for(const x_ of [-36,34]){ctx.beginPath();ctx.arc(x_,32,12,0,7);ctx.fill();}
    const on=Math.floor(t*6)%2;ctx.fillStyle=flash?(on?'#ff4d4d':'#4d7dff'):'#8896b8';ctx.beginPath();ctx.arc(0,-40,9,0,7);ctx.fill();ctx.stroke();ctx.restore();},
  draw(){const t=animClock,cs=AM_CASES_[this.cs];ctx.drawImage(this.layer,0,0);ks('kit_ambulance',1,AM_HOSP.x,350,0,{w:262});const A=this.amb,driving=this.ph==='drive1'||this.ph==='drive2';
    txt('HOSPITAL',AM_HOSP.x,92,22,'#fff');
    if(this.ph==='drive1'){glow(this.S.x,this.S.y,60,'#ff6b6b',.5+.2*Math.sin(t*5));ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.arc(this.S.x,this.S.y,22,0,7);ctx.fill();txt('!',this.S.x,this.S.y+12,34,'#fff');}
    if(this.ph==='drive2'){glow(AM_DOOR.x,AM_DOOR.y,70,'#9bffb0',.45+.2*Math.sin(t*5));}
    this.amb_(A.x,A.y,t,driving||this.ph==='load');
    const P=this.patientPos();if(this.ph==='load'){const k=easeOut(clamp(this.pt/1.2,0,1));P.x=lerp(P.x,A.x,k);P.y=lerp(P.y,A.y+20,k);}
    if(this.patientShown()&&this.ph!=='drive1')ks('kit_ambulance',10,P.x,P.y+50,0,{w:130});
    if(this.patientShown()){const happy=this.pat.fix1&&this.ph!=='scene'||this.pat.cured;
      ctx.save();shadowEll(P.x,P.y+30,36,10,.25);ctx.fillStyle='#ffe0b8';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(P.x,P.y-14,20,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';rr(P.x-24,P.y+4,48,34,12);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(P.x-7,P.y-18,2.6,0,7);ctx.arc(P.x+7,P.y-18,2.6,0,7);ctx.fill();ctx.beginPath();ctx.arc(P.x,P.y-6,6,happy?0.1*Math.PI:1.1*Math.PI,happy?0.9*Math.PI:1.9*Math.PI);ctx.stroke();ctx.restore();ks('kit_ambulance',happy?9:8,P.x,P.y-14,0,{w:64,mid:true});
      if(!this.pat.cured&&this.ph!=='load'){const need=this.ph==='hosp'||this.ph==='done'?AM_CURE[cs.cure]:AM_AID[cs.aid];rrect(P.x-40,P.y-92,80,60,16,'#fff',need.c,6);amIssue(this.cs,P.x,P.y-62,1.1);}
      if(this.pat.heart>0)Icons.heart(P.x,P.y-110-(1.8-this.pat.heart)*14,14);}
    if(this.pat.inAmb||driving){}
    if(this.ph==='scene'||this.ph==='hosp'){const tiles=this.kit(),items=this.ph==='scene'?AM_AID:AM_CURE,need=this.ph==='scene'?cs.aid:cs.cure;
      rrect(tiles[0].x-70,tiles[0].y-56,3*110+30,110,16,'rgba(255,255,255,.75)','#243050',3);txt(this.ph==='scene'?'FIRST AID KIT':'HOSPITAL CABINET',tiles[1].x,tiles[0].y-62,15,'#243050');ks('kit_ambulance',11,tiles[0].x-96,tiles[0].y+44,0,{w:58});
      tiles.forEach((q,i)=>{const hint=this.tries>=2&&i===need&&Math.floor(t*4)%2;rrect(q.x-44,q.y-40,88,84,12,hint?'#fff6a0':'#fff',items[i].c,5);amIcon(items[i].k,q.x,q.y-8,1.4);txt(items[i].n,q.x,q.y+34,14,'#243050');});}
    const dr=[];players.forEach(p=>{if(driving&&this.jobOf(p)!==0)return;if(driving)return;dr.push({y:p.y,f:()=>{const r=this.jobOf(p),h=64;drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===1?'hardhat':(r===2?'sunhat':null)});
      if(p.item){rrect(p.x-22,p.y-h-42,44,38,10,'#fff',(this.ph==='scene'?AM_AID:AM_CURE)[p.item.i].c,4);amIcon((this.ph==='scene'?AM_AID:AM_CURE)[p.item.i].k,p.x,p.y-h-23,1);}
      drawTag(p,p.x,p.y-h-(p.item?52:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],AM_N[r]);}});});
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    if(driving)players.filter(p=>this.jobOf(p)===0).forEach(p=>drawTag(p,A.x,A.y-76,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'DRIVER'));
    fxDraw();players.forEach(p=>{if(!driving)drawSay(p,p.x,p.y-120);});
    kdBanner(this.ph==='drive1'?'Drive to the patient!':this.ph==='drive2'?'Drive to the hospital!':this.ph==='scene'?'MEDIC: first aid!':this.ph==='hosp'?'DOCTOR: treat the patient!':this.ph==='load'?'Into the ambulance...':'All better!','#ef4444',500,W/2,84);
    pgHud('PATIENTS',3,this.c,()=>'#ef4444');tipBar(this,'Driver: drive with the stick · Medic and Doctor: take the treatment that matches the ring colour of the patient\'s bubble, then press next to the patient',24);
    if(this.won)winOverlay(this,'ALL PATIENTS HELPED!','What a rescue team!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#a6dd8f';ctx.fillRect(x,y,w,h);ctx.fillStyle='#8d97ab';ctx.fillRect(x,y+h*.55,w,h*.22);ctx.save();ctx.translate(x+w*.4,y+h*.6);ctx.scale(h/200,h/200);this.amb_(0,0,t,true);ctx.restore();
    ctx.fillStyle='#e8eef7';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillRect(x+w*.72,y+h*.1,w*.22,h*.38);ctx.strokeRect(x+w*.72,y+h*.1,w*.22,h*.38);ctx.fillStyle='#ff5c5c';ctx.fillRect(x+w*.8,y+h*.18,w*.06,h*.14);ctx.fillRect(x+w*.77,y+h*.22,w*.12,h*.06);ctx.restore();}
};
const AM_CASES_=[{aid:0,cure:0},{aid:1,cure:1},{aid:2,cure:2}];
