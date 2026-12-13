/* ===== GAME 4: CAT WASH =====  6 cats, 3 jobs: CATCHER catches a cat, WASHER scrubs it (hold the button), DRYER fluffs it dry (hold the button), then it trots to its cosy bed.
   Only the catcher can pick up a wild cat; cats pass catcher > washer > dryer and the hand-over works whoever presses. Roles are random each game.
   MORE THAN THREE ROBOTS: a job done by two robots gets a SECOND station (two tubs, two dryers, stacked top and bottom) and the cats wear a coloured bandana, one colour per robot of the first doubled job.
   A robot of a doubled job only works on the cats with ITS colour, so nobody can be left standing about while a friend does everything. A job with a single robot serves both colours. */
const CT_N=['CATCHER','WASHER','DRYER'],CT_C=['#7ee081','#4cc9f0','#ffb347'],CT_ZONE=[[30,100,905,690],[780,380,1012,690],[940,380,1245,690]],CT_SPD=[250,225,225],CT_BAY_Y=[345,545],CT_PAD_Y=[410,612],CT_BAND=[[285,487],[487,690]];   // two-station layout: bay and pass-pad heights, and the top / bottom band of a doubled job
const TUB={x:880,y:500},DRY={x:1095,y:500},BASK={x:1150,y:190},CT_PADS=[{x:842,y:572},{x:976,y:572}],CAT_COL=['#f2a65a','#9aa5b4','#3d3d4a','#f6f0e6','#b8875e','#e8cba4'];
const CatGame={
  id:'cats',name:'Cat Wash',blurb:'Catch a cat, give it a bubble bath, dry it fluffy. Pass the cat along!',color:'#4cc9f0',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.done_=0;this.setup();this.layer=this.makeLayer();
    const rng=mulberry(Math.floor(Math.random()*1e9));
    this.cats=CAT_COL.map((c,i)=>({i,col:c,x:120+rng()*600,y:170+rng()*480,tx:0,ty:0,wt:0,stage:0,foam:0,fly:null,face:1,ph:rng()*6,holder:null,pat:i%3,lane:this.lanes>1?i%2:-1,tag:this.lanes>1?this.laneCol[i%2]:null}));
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.x=[300,860,1090][r]+(p.i-1)*10;p.y=r===0?400:(p.cl>=0?[CT_BAY_Y[0]+58,CT_BAY_Y[1]+58][p.cl]:600);});
  },
  /* the layout for this crew: a job with two robots gets two bays; cats get a colour (lane) so each robot of a doubled job has its own cats */
  setup(){
    const cnt=[0,1,2].map(r=>roleMates(this,r).length);this.split=cnt.map(c=>c>1);this.lanes=cnt.some(c=>c>1)?2:1;
    [0,1,2].forEach(r=>roleMates(this,r).forEach((q,k)=>{q.cl=this.split[r]?k%2:-1;}));
    const first=this.split.indexOf(true),LC=['#ff6b6b','#4dabf7'];
    this.laneCol=[0,1].map(l=>first>=0&&roleMates(this,first)[l]?roleMates(this,first)[l].color:LC[l]);
    this.tubs=this.split[1]?[0,1].map(l=>({x:TUB.x,y:CT_BAY_Y[l]})):[TUB];
    this.dryers=this.split[2]?[0,1].map(l=>({x:DRY.x,y:CT_BAY_Y[l]})):[DRY];
    this.pad0=this.split[1]?[0,1].map(l=>({x:CT_PADS[0].x,y:CT_PAD_Y[l]})):[CT_PADS[0]];
    this.pad1=(this.split[1]||this.split[2])?[0,1].map(l=>({x:CT_PADS[1].x,y:CT_PAD_Y[l]})):[CT_PADS[1]];
    this.tall=this.split[1]||this.split[2];   // doubled washers or dryers: the patio grows upwards to make room for two stations
    this.zones=[];[0,1,2].forEach(r=>{const z=this.zoneBase(r);if(this.split[r]&&r>0)[0,1].forEach(l=>this.zones.push({r,l,z:[z[0],CT_BAND[l][0],z[2],CT_BAND[l][1]],label:CT_N[r]+'S'}));else this.zones.push({r,l:-1,z,label:CT_N[r]+(this.split[r]?'S':'')});});
  },
  zoneBase(r){const z=CT_ZONE[r];return this.tall&&r>0?[z[0],CT_BAND[0][0],z[2],CT_BAND[1][1]]:z;},
  zoneOf(p){const r=this.role(p),z=this.zoneBase(r);return p.cl>=0&&r>0?[z[0],CT_BAND[p.cl][0],z[2],CT_BAND[p.cl][1]]:z;},
  tubFor(p){return this.tubs[Math.max(0,Math.min(this.tubs.length-1,p.cl))];},
  dryFor(p){return this.dryers[Math.max(0,Math.min(this.dryers.length-1,p.cl))];},
  padFor(list,lane){return list[list.length>1?Math.max(0,lane):0];},
  laneOk(cat,q){return q.cl<0||cat.lane<0||q.cl===cat.lane;},   // may robot q work on this cat?
  progress(){return this.done_+'/6 cats clean'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{
    grassLayer(g,rng,'#8ad66b','#68c05a');for(let i=0;i<14;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,60,20,.05)';g.fillRect(i*92,0,92,H);}
    // stone patio under the stations
    const py=this.tall?265:370;g.fillStyle='#d9d2c0';rrg(g,770,py,490,700-py,26);g.fill();g.strokeStyle='#b9b09a';g.lineWidth=3;g.stroke();for(let x=790;x<1250;x+=46)for(let y=py+20;y<690;y+=40){g.strokeStyle='rgba(120,110,90,.25)';g.strokeRect(x,y,46,40);}
    for(const [x,y,s] of [[50,150,1.2],[60,640,1.1],[780,130,1],[1235,420,.9],[690,690,.9]])treeAt(g,x,y,s);
    for(let i=0;i<70;i++){const x=rng()*740+40,y=120+rng()*560;g.fillStyle=['#fff','#ffe066','#ff9ec4','#c3a6ff'][i%4];g.beginPath();g.arc(x,y,2.4,0,7);g.fill();}
    for(const [x,y,c] of [[210,300,'#ff8fab'],[480,560,'#7fd4ff'],[330,190,'#ffd23f']]){g.fillStyle=c;g.strokeStyle='rgba(40,30,60,.5)';g.lineWidth=2;g.beginPath();g.arc(x,y,14,0,7);g.fill();g.stroke();g.beginPath();g.arc(x,y,9,.4,3);g.stroke();g.beginPath();g.arc(x,y,5,2,5);g.stroke();}
    this.zones.forEach(o=>zoneRect(g,o.z,CT_C[o.r]));this.pad0.forEach(p=>padAt(g,p.x,p.y,CT_C[0],CT_C[1]));this.pad1.forEach(p=>padAt(g,p.x,p.y,CT_C[1],CT_C[2]));
    // cosy cat house
    g.fillStyle='rgba(10,40,20,.25)';g.beginPath();g.ellipse(BASK.x+8,BASK.y+50,100,24,0,0,7);g.fill();g.fillStyle='#c98b55';g.strokeStyle='#4a3020';g.lineWidth=3;rrg(g,BASK.x-86,BASK.y-34,172,86,24);g.fill();g.stroke();g.fillStyle='#ff9ec4';rrg(g,BASK.x-70,BASK.y-24,140,56,18);g.fill();g.fillStyle='#ffc2d9';for(let i=0;i<6;i++){g.beginPath();g.arc(BASK.x-52+i*21,BASK.y-18,8,0,7);g.fill();}
  });},
  onAct(p){
    const r=this.role(p),ok=(a,b)=>this.role(b)===this.role(a)+1&&(this.role(a)!==1||(a.item&&a.item.cat.stage>=3))&&!!a.item&&this.laneOk(a.item.cat,b);
    if(handOver(p,ok,96,'heart'))return;
    if(r===0&&!p.item){const c=this.cats.filter(c=>c.stage===0&&this.laneOk(c,p)).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(c&&dist(p.x,p.y,c.x,c.y)<=72){c.stage=1;c.holder=p;p.item={cat:c};sfx('pick');burst(c.x,c.y-20,10,{col:'#ffe066',speed:100});say(p,'heart',1.2);return;}}
    if(r===1&&p.item&&p.item.cat.stage===1){say(p,'drop',1);return;}
    sfx('oops');say(p,'hand',1);
  },
  update(dt){
    this.t+=dt;
    for(const p of players){const r=this.role(p),z=this.zoneOf(p);movePlayer(p,dt,CT_SPD[r],null,[z[0]+16,z[1]+16,z[2]-16,z[3]-12]);
      if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);
      const c=p.item&&p.item.cat,TB=this.tubFor(p),DR=this.dryFor(p);
      if(r===1&&c&&c.stage===1){if(p.in.act&&dist(p.x,p.y,TB.x,TB.y)<=104){p.work+=dt/2.2;c.foam=p.work;if(Math.random()<dt*20)fx({x:TB.x+rnd(-36,36),y:TB.y-rnd(0,40),vy:rnd(-50,-20),life:.9,size:rnd(4,9),col:'rgba(255,255,255,.9)',k:'dot'});if(Math.random()<dt*3)sfx('rain');
          if(p.work>=1){p.work=0;c.stage=3;c.foam=1;sfx('good');say(p,'heart',1.5);burst(TB.x,TB.y-30,16,{col:'#bfe9ff',speed:160});}}else p.work=Math.max(0,p.work-dt*.2);}
      if(r===2&&c&&c.stage===3){if(p.in.act&&dist(p.x,p.y,DR.x,DR.y)<=104){p.work+=dt/2;if(Math.random()<dt*14)fx({x:DR.x+rnd(-20,20),y:DR.y-rnd(0,30),vx:rnd(-60,-20),vy:rnd(-30,10),life:.7,size:rnd(2,4),col:'rgba(255,220,170,.9)',add:true});
          if(p.work>=1){p.work=0;c.stage=4;c.holder=null;p.item=null;c.fly={t:0,x0:p.x,y0:p.y-60};sfx('good');}}else p.work=Math.max(0,p.work-dt*.2);}
      if(c){c.x=p.x;c.y=p.y-70;c.face=p.face;}
    }
    for(const c of this.cats){c.ph+=dt;
      if(c.stage===0){c.wt-=dt;if(c.wt<=0){c.wt=rnd(1.5,3.5);if(Math.random()<.35){c.tx=c.x;c.ty=c.y;}else{c.tx=clamp(c.x+rnd(-140,140),70,740);c.ty=clamp(c.y+rnd(-120,120),140,670);}}const d=dist(c.x,c.y,c.tx,c.ty);if(d>4){c.x+=(c.tx-c.x)/d*46*dt;c.y+=(c.ty-c.y)/d*46*dt;c.face=c.tx>c.x?1:-1;}}
      if(c.fly){c.fly.t+=dt/1.1;const k=Math.min(1,c.fly.t);c.x=lerp(c.fly.x0,BASK.x-40+(c.i%3)*40,ease(k));c.y=lerp(c.fly.y0,BASK.y-6+(c.i>2?14:0),ease(k))-Math.sin(k*Math.PI)*90;if(k>=1){c.fly=null;c.stage=5;this.done_++;burst(c.x,c.y-10,16,{col:'#ff9ec4',speed:150,add:true});popText('purr!',c.x,c.y-40,'#fff',22);sfx('bloom');if(this.done_>=6)winNow(this);}}}
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    if(r===0){if(!p.item){const c=this.cats.filter(c=>c.stage===0&&this.laneOk(c,p)).sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0];if(c){if(K.goto(c.x,c.y+20,30)||dist(p.x,p.y,c.x,c.y)<=64)K.press(.4);}else K.goto(400,400,30);}
      else{const cat=p.item.cat,pad=this.padFor(this.pad0,cat.lane),w=roleMates(this,1).filter(q=>q!==p&&this.laneOk(cat,q)).sort((a,b)=>near(p,a)-near(p,b))[0]||p;K.goto(pad.x-26,pad.y,10);if(dist(p.x,p.y,w.x,w.y)<=90&&!w.item)K.press(.4);}}
    else if(r===1){const c=p.item&&p.item.cat;if(!c){const pad=this.padFor(this.pad0,p.cl);K.goto(pad.x+24,pad.y+6,10);}
      else if(c.stage===1){const TB=this.tubFor(p);if(K.goto(TB.x-6,TB.y+58,12)||dist(p.x,p.y,TB.x,TB.y)<=96)K.hold();}
      else{const pad=this.padFor(this.pad1,p.cl>=0?p.cl:c.lane),d=roleMates(this,2).filter(q=>q!==p&&this.laneOk(c,q)).sort((a,b)=>near(p,a)-near(p,b))[0]||p;K.goto(pad.x-24,pad.y,10);if(dist(p.x,p.y,d.x,d.y)<=90&&!d.item)K.press(.4);}}
    else{if(p.item){const DR=this.dryFor(p);if(K.goto(DR.x,DR.y+58,12)||dist(p.x,p.y,DR.x,DR.y)<=96)K.hold();}
      else{const w=roleMates(this,1).filter(q=>q.item&&q.item.cat.stage>=3&&this.laneOk(q.item.cat,p)).sort((a,b)=>near(p,a)-near(p,b))[0],lane=p.cl>=0?p.cl:(w?(w.cl>=0?w.cl:w.item.cat.lane):0),pad=this.padFor(this.pad1,lane);K.goto(pad.x+26,pad.y+6,10);}}
    return I;
  },
  drawCat(c,x,y,s,t){
    const wet=c.stage>=1&&c.stage<4,fluff=c.stage>=4,body=wet?mix(c.col,'#5a6a86',.45):c.col,f=c.face||1,sw=Math.sin(t*5+c.ph)*.3,held=c.stage>=1&&c.stage<4;
    ctx.save();ctx.translate(x,y);ctx.scale(f*s,s);if(held)ctx.rotate(Math.sin(t*9)*.05);
    ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.fillStyle=body;
    ctx.beginPath();ctx.moveTo(-18,-4);ctx.quadraticCurveTo(-34,-22+sw*20,-26,-34+sw*14);ctx.lineWidth=7;ctx.strokeStyle=body;ctx.stroke();ctx.lineWidth=2.4;ctx.strokeStyle='#243050';
    ctx.beginPath();ctx.ellipse(0,0,22,15,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff7ea';ctx.beginPath();ctx.ellipse(2,6,12,7,0,0,7);ctx.fill();
    if(c.pat===1){ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(-10,-14,5,10);ctx.fillRect(0,-15,5,10);}
    ctx.fillStyle=body;for(const lx of [-12,10]){ctx.beginPath();ctx.ellipse(lx,13,6,5,0,0,7);ctx.fill();ctx.stroke();}
    ctx.beginPath();ctx.arc(16,-12,13,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(6,-21);ctx.lineTo(8,-32);ctx.lineTo(15,-23);ctx.moveTo(18,-23);ctx.lineTo(25,-32);ctx.lineTo(26,-19);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(12,-13,3.6,4.2,0,0,7);ctx.ellipse(21,-13,3.6,4.2,0,0,7);ctx.fill();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(13,-13,2,0,7);ctx.arc(22,-13,2,0,7);ctx.fill();
    ctx.fillStyle='#ff8fab';ctx.beginPath();ctx.arc(17,-8,1.8,0,7);ctx.fill();ctx.strokeStyle='#243050';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(10,-7);ctx.lineTo(1,-8);ctx.moveTo(10,-5);ctx.lineTo(2,-3);ctx.moveTo(24,-7);ctx.lineTo(32,-8);ctx.moveTo(24,-5);ctx.lineTo(31,-3);ctx.stroke();
    if(c.tag){ctx.fillStyle=c.tag;ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(5,-3);ctx.lineTo(23,-3);ctx.lineTo(14,11);ctx.closePath();ctx.fill();ctx.stroke();if(c.stage===0||c.stage===5){ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,17,31,9,0,0,7);ctx.stroke();}}   // the colour of the robot who looks after this cat
    if(c.stage===1||c.stage===2){ctx.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<Math.round(2+c.foam*9);i++){ctx.beginPath();ctx.arc(-14+((i*13)%34),-8-((i*7)%9),4+((i*5)%4),0,7);ctx.fill();}}
    if(c.stage===3){ctx.fillStyle='#8fd3ff';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-14+i*14,18+((t*40+i*9)%10),2,0,7);ctx.fill();}}
    if(fluff){ctx.fillStyle=c.col;for(let i=0;i<14;i++){const a=i/14*6.28;ctx.beginPath();ctx.arc(Math.cos(a)*25,Math.sin(a)*17,5,0,7);ctx.fill();}star(-18,-26,6,t*2,'#fff6a8');}
    ctx.restore();
  },
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    this.zones.forEach(o=>{if(o.l<=0)roleTag(o.z,CT_C[o.r],o.label);});this.pad0.concat(this.pad1).forEach(q=>txt('pass here',q.x,q.y+72,15,'#fff'));
    const dr=[];
    this.tubs.forEach((b,k)=>dr.push({y:b.y+30,f:()=>{this.drawTub(t,b);this.bayPlate(b,1,this.tubs.length>1?k:-1);}}));this.dryers.forEach((b,k)=>dr.push({y:b.y+30,f:()=>{this.drawDryer(t,b);this.bayPlate(b,2,this.dryers.length>1?k:-1);}}));
    this.cats.forEach(c=>{if(c.stage===0||c.stage===5||c.fly)dr.push({y:c.y+8,f:()=>this.drawCat(c,c.x,c.y,c.fly?1:(c.stage===5?.8:1),t)});});
    players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-132));this.drawHud(t);
  },
  drawTub(t,b){const x=(b||TUB).x,y=(b||TUB).y;shadowEll(x+6,y+34,64,16,.28);ctx.fillStyle='#b6804d';ctx.strokeStyle='#4a3020';ctx.lineWidth=3.5;rr(x-58,y-26,116,64,16);ctx.fill();ctx.stroke();const wg=ctx.createLinearGradient(0,y-24,0,y+8);wg.addColorStop(0,'#9fe3ff');wg.addColorStop(1,'#4fb8f0');ctx.fillStyle=wg;ctx.beginPath();ctx.ellipse(x,y-8,50,22,0,0,7);ctx.fill();ctx.stroke();
    for(let i=0;i<9;i++){ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.arc(x-38+i*9.5,y-12+Math.sin(t*2+i)*3,6+(i%3)*2,0,7);ctx.fill();}
    ctx.strokeStyle='rgba(60,35,20,.4)';ctx.lineWidth=2;for(let i=1;i<5;i++){ctx.beginPath();ctx.moveTo(x-58+i*23,y+10);ctx.lineTo(x-58+i*23,y+36);ctx.stroke();}},
  drawDryer(t,b){const x=(b||DRY).x,y=(b||DRY).y;shadowEll(x+6,y+34,70,14,.28);ctx.fillStyle='#d8dde8';ctx.strokeStyle='#243050';ctx.lineWidth=3.5;rr(x-52,y-12,104,50,12);ctx.fill();ctx.stroke();ctx.fillStyle='#ff9ec4';rr(x-44,y-6,88,16,8);ctx.fill();ctx.fillStyle='#ffe9a8';for(let i=0;i<4;i++)ctx.fillRect(x-36+i*20,y-6,10,16);
    ctx.fillStyle='#8a97ad';ctx.beginPath();ctx.arc(x,y-34,26,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#e9eef7';ctx.beginPath();ctx.arc(x,y-34,18,0,7);ctx.fill();ctx.save();ctx.translate(x,y-34);ctx.rotate(t*12);ctx.fillStyle='#5d6a85';for(let k=0;k<3;k++){ctx.rotate(2.1);ctx.beginPath();ctx.ellipse(0,-9,5,9,0,0,7);ctx.fill();}ctx.restore();
    ctx.strokeStyle='rgba(255,170,110,.6)';ctx.lineWidth=3;for(let i=0;i<3;i++){const o=(t*60+i*14)%40;ctx.beginPath();ctx.moveTo(x-30-o,y-40+i*10);ctx.lineTo(x-44-o,y-40+i*10);ctx.stroke();}},
  bayPlate(b,r,k){if(k<0)return;const q=roleMates(this,r)[k];if(!q)return;const col=this.lanes>1?this.laneCol[k]:q.color,nm=CNAMES[q.i]||'';rrect(b.x-50,b.y+12,100,24,12,col,'rgba(18,24,52,.9)',3);txt(nm,b.x,b.y+30,15,'#fff');},   // whose station it is, in the colour of their cats
  drawPlayer(p,t){const r=this.role(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0),c=p.item&&p.item.cat;if(p.cl>=0&&this.lanes>1){ctx.save();ctx.strokeStyle=this.laneCol[p.cl];ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(p.x,p.y+4,38,11,0,0,7);ctx.stroke();ctx.restore();}drawBot(p,p.x,p.y,h,(c&&(p.in.act&&r>0))?'power':(c?'catch':(p.moving?'run':'idle')),p.face,{bob,hat:r===1?'hardhat':(r===2?'sunhat':null)});
    if(c)this.drawCat(c,p.x,p.y-h-22+Math.sin(t*7)*2,.9,t);if(p.work>0.02)ring(p.x,p.y-h-(c?58:30),16,p.work,r===1?'#4cc9f0':'#ffb347');
    drawTag(p,p.x,p.y-h-(c?72:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],CT_N[r]);},
  drawHud(t){hudPanel('CATS CLEAN',6,this.done_,(x,y,i,on)=>{ctx.fillStyle=on?CAT_COL[i]:'rgba(255,255,255,.18)';ctx.beginPath();ctx.arc(x,y,12,0,7);ctx.fill();ctx.strokeStyle=on?'#fff':'rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.stroke();if(on){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x-10,y-6);ctx.lineTo(x-9,y-15);ctx.lineTo(x-2,y-10);ctx.moveTo(x+10,y-6);ctx.lineTo(x+9,y-15);ctx.lineTo(x+2,y-10);ctx.fill();}});
    tipBar(this,this.lanes>1?'Catcher: catch a cat · Washer: hold the button at the tub · Dryer: hold the button at the dryer · only work on cats with YOUR colour!':'Catcher: catch a cat · Washer: hold the button at the tub · Dryer: hold the button at the dryer · pass the cat on!',20);
    if(this.won)winOverlay(this,'ALL CATS CLEAN!','Purr-fect teamwork!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#bfe9ff');g.addColorStop(1,'#9be3a0');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='#b6804d';ctx.fillRect(x+w*.5-40,y+h*.55,80,h*.3);ctx.fillStyle='#8fd8ff';ctx.beginPath();ctx.ellipse(x+w*.5,y+h*.55,40,12,0,0,7);ctx.fill();for(let i=0;i<5;i++){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+w*.5-28+i*14,y+h*.52+Math.sin(t*2+i)*2,7,0,7);ctx.fill();}this.drawCat({col:'#f2a65a',stage:0,face:1,ph:0,pat:1},x+w*.3,y+h*.4,1.4,t);this.drawCat({col:'#9aa5b4',stage:4,face:-1,ph:1,pat:0},x+w*.74,y+h*.38,1.3,t);ctx.restore();}
};
