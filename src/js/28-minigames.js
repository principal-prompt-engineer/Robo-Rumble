/* ---------- the six minigames (the actual game). Each one is a plain object; 30-modes.js wraps them as shell modes ----------
   id,name,blurb          menus and the how-to-play card
   lens[3] {n,v}          Short / Normal / Long (v = seconds, or strides / stamps)
   cap(v)                 time limit in seconds for length v (default: v)
   plan(R,v)              seeded schedule shared by EVERY robot, so a round is fair and replayable
   init(c)                per-robot state, stored on c.g
   step(c,inp,dt,P)       one 1/60 s step. inp = {ok,l,r,u,d} fresh presses; P = difficulty row (win, slow, pen, aid)
   ai(c,dt,P)             CPU robot: returns an input object of the same shape
   draw(c,b)              draws the robot's stage inside box b = {x,y,w,h}
   banner/status/rank/resultText/bestOf/progress/maxProgress/barEnd   optional overrides (see GAME_DEF) */
const DIRS=['u','l','r','d'];                                   // hole / pad index -> button
const DIR_COL={u:'#4cc9f0',l:'#ffd23f',r:'#3ddc84',d:'#b862e8'};  // the four coloured buttons
const DIR_GLYPH={u:'\u25B2',l:'\u25C0',r:'\u25B6',d:'\u25BC'};
const PAD_OFF={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
const pen=(P,n)=>Math.floor(n*P.pen+1e-6);                       // penalty points after the level's softening
function setPose(c,p,d){c.pose=p;c.poseT=d||.3;c.poseAge=0;}
function pop(c,t,col){c.fx.push({t,col:col||'#fff',a:0});}
function tri(x){x=x%2;if(x<0)x+=2;return x<1?x:2-x;}              // triangle wave 0..1..0 with period 2
function glow(x,y,r,col,a){ctx.save();ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();}
function drawPad(d,x,y,r,lit,dim){
  if(artOK('ui_pads')){ctx.save();if(lit)glow(x,y,r*1.5,DIR_COL[d],.35);ctx.globalAlpha=dim?.45:1;artAt('ui_pads',(lit?4:0)+DIRS.indexOf(d),x,y,r*2.5);ctx.restore();return;}   // art pads
  ctx.save();
  if(lit)glow(x,y,r*1.5,DIR_COL[d],.35);
  ctx.globalAlpha=dim?.45:1;
  ctx.fillStyle=lit?DIR_COL[d]:'#25304f';ctx.strokeStyle=DIR_COL[d];ctx.lineWidth=Math.max(2,r*.12);
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
  txt(DIR_GLYPH[d],x,y+r*.36,r*1.0,lit?'#10151c':DIR_COL[d],'center',false);
  ctx.restore();
}
function drawFx(c,x,y,sz){   // floating score text
  for(const f of c.fx){ctx.globalAlpha=1-f.a*f.a;txt(f.t,x,y-f.a*sz*1.6,sz,f.col,'center');}
  ctx.globalAlpha=1;
}
function bigButton(x,y,r,down,label){   // the big red buzzer
  if(artOK('ui_buzzer')){artAt('ui_buzzer',down?1:0,x,y+r*.3,r*2.7);if(label)txt(label,x,y+r*1.5,r*.5,'#fff','center');return;}   // art buzzer
  ctx.fillStyle='#10151c';ctx.beginPath();ctx.ellipse(x,y+r*.35,r*1.15,r*.6,0,0,7);ctx.fill();
  ctx.fillStyle=down?'#a3101c':'#e0202e';ctx.strokeStyle='#19131c';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(x,y+(down?r*.18:0),r,r*.78,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(x-r*.3,y-r*.2+(down?r*.18:0),r*.35,r*.16,-.4,0,7);ctx.fill();
  if(label)txt(label,x,y+r*1.5,r*.5,'#fff','center');
}
function gearPath(x,y,r,teeth){ctx.beginPath();for(let k=0;k<teeth*2;k++){const a=k*Math.PI/teeth,rr=k%2?r*.78:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}ctx.closePath();}

/* ---- 1. BOLT BASH: whack-a-mole on four coloured holes ---- */
const BOLT={id:'bolt',name:'Bolt Bash',
 blurb:'Mischief-bots pop out of the holes! Press the matching coloured button to bonk them. Gold bots score 3. Leave the spiky purple ones alone!',
 lens:[{n:'20 seconds',v:20},{n:'30 seconds',v:30},{n:'45 seconds',v:45}],lenDef:1,
 plan(R,len){
  const ev=[];let t=1.2,prev=-1;
  while(t<len-.9){
    const pr=t/len;let hole=Math.floor(R()*4);if(hole===prev)hole=(hole+1+Math.floor(R()*3))%4;prev=hole;
    const r=R(),kind=(t>4&&r<.15)?'bomb':(r>.86?'gold':'bot');
    ev.push({t,hole,kind,dur:1.25-.5*pr});
    t+=.95-.4*pr+R()*.15;
  }
  return ev;},
 init(c){return {done:{},hits:[],combo:0,aiSeen:{}};},
 step(c,inp,dt,P){
  const g=c.g;
  for(let d=0;d<4;d++){
    const n=inp[DIRS[d]]|0;
    for(let k=0;k<n;k++){
      let hit=-1;
      for(let i=0;i<G.sched.length;i++){const e=G.sched[i];if(e.hole===d&&!g.done[i]&&G.t>=e.t&&G.t<e.t+e.dur*P.win){hit=i;break;}}
      if(hit>=0){
        const e=G.sched[hit];g.done[hit]=G.t;g.hits.push({hole:d,t:G.t});
        if(e.kind==='bomb'){const lose=pen(P,2);c.score=Math.max(0,c.score-lose);g.combo=0;setPose(c,'zap',.5);pop(c,lose?'-'+lose:'ZAP!','#d9a6ff');if(c.human)beep(140,.25);}
        else{const v=e.kind==='gold'?3:1;c.score+=v;g.combo++;c.lastT=G.t;setPose(c,'whack',.3);pop(c,'+'+v,e.kind==='gold'?'#ffd23f':'#9bffb0');if(c.human)beep(e.kind==='gold'?990:660,.07);}
      }else{
        const lose=pen(P,1);if(lose){c.score=Math.max(0,c.score-lose);pop(c,'-'+lose,'#ffb3c0');}
        g.combo=0;if(c.human)beep(200,.08);
      }
    }
  }
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),acc=clamp(c.skill-.1,.5,.9);
  for(let i=0;i<G.sched.length;i++){
    const e=G.sched[i];if(G.t<e.t||G.t>=e.t+e.dur*P.win||g.done[i])continue;
    let a=g.aiSeen[i];
    if(!a)a=g.aiSeen[i]={press:rand()<(e.kind==='bomb'?.06:acc),at:e.t+.32+(1-c.skill)*.9+rand()*.35};
    if(a.press&&!a.sent&&G.t>=a.at){a.sent=true;o[DIRS[e.hole]]++;}
  }
  return o;},
 banner(c){return c.g&&c.g.combo>=3?'COMBO x'+c.g.combo+'!':null;},
 draw(c,b){
  const g=c.g,P=prm(c),cx=b.x+b.w/2,r=Math.min(b.w*.2,b.h*.17),cy=b.y+b.h*.36;
  for(let d=0;d<4;d++){
    const o=PAD_OFF[DIRS[d]],hx=cx+o[0]*r*1.75,hy=cy+o[1]*r*1.2,rx=r*.62,ry=r*.3;
    if(!artCell('prop_hole',0,hx-rx*1.3,hy-ry*1.3,rx*2.6,ry*2.6)){ctx.fillStyle='#05080f';ctx.beginPath();ctx.ellipse(hx,hy,rx,ry,0,0,7);ctx.fill();}
    for(let i=0;i<G.sched.length;i++){
      const e=G.sched[i];if(e.hole!==d||g.done[i])continue;
      const end=e.t+e.dur*P.win;if(G.t<e.t||G.t>=end)continue;
      const up=Math.min(1,(G.t-e.t)/.14)*Math.min(1,(end-G.t)/.14),rr=r*.5;
      ctx.save();ctx.beginPath();ctx.rect(hx-r,hy-r*3,r*2,r*3+ry*.2);ctx.clip();
      const by=hy+ry*.3-up*rr*1.3;
      const col=e.kind==='gold'?'#ffd23f':e.kind==='bomb'?'#7b2cbf':'#9fb3c8';
      if(artAt('prop_gremlins',e.kind==='gold'?1:e.kind==='bomb'?2:0,hx,by+rr*1.2,rr*3.2,{anchor:'bottom'})){ctx.restore();continue;}   // art gremlin
      ctx.strokeStyle='#19131c';ctx.lineWidth=3;ctx.fillStyle=col;
      if(e.kind==='bomb'){for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(hx+Math.cos(a)*rr*.8,by+Math.sin(a)*rr*.8);ctx.lineTo(hx+Math.cos(a)*rr*1.3,by+Math.sin(a)*rr*1.3);ctx.stroke();}}
      ctx.beginPath();ctx.moveTo(hx,by-rr);ctx.lineTo(hx,by-rr*1.5);ctx.stroke();ctx.beginPath();ctx.arc(hx,by-rr*1.6,rr*.18,0,7);ctx.fillStyle=e.kind==='gold'?'#fff6b0':'#4cc9f0';ctx.fill();ctx.fillStyle=col;
      ctx.beginPath();ctx.arc(hx,by,rr,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';for(const s of[-1,1]){ctx.beginPath();ctx.arc(hx+s*rr*.38,by-rr*.1,rr*.24,0,7);ctx.fill();}
      ctx.fillStyle='#10151c';for(const s of[-1,1]){ctx.beginPath();ctx.arc(hx+s*rr*.38,by-rr*.05,rr*.11,0,7);ctx.fill();}
      if(e.kind==='bomb'){ctx.strokeStyle='#10151c';ctx.lineWidth=2.5;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(hx+s*rr*.7,by-rr*.55);ctx.lineTo(hx+s*rr*.15,by-rr*.3);ctx.stroke();}}
      ctx.restore();
    }
    ctx.strokeStyle=DIR_COL[DIRS[d]];ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(hx,hy,rx,ry,0,0,Math.PI);ctx.stroke();
    txt(DIR_GLYPH[DIRS[d]],hx,hy+ry+r*.5,r*.42,DIR_COL[DIRS[d]],'center',false);
    for(const h of g.hits)if(h.hole===d&&G.t-h.t<.22){   // mallet swing + star burst
      const a=(G.t-h.t)/.22;ctx.save();ctx.translate(hx,hy-ry);ctx.rotate(-1.1+a*1.3);
      if(artOK('prop_mallet')){ctx.rotate(.6);artCell('prop_mallet',0,-r*.7,-r*1.9,r*1.4,r*1.9,{anchor:'bottom'});}
      else{ctx.fillStyle='#8fa0b3';ctx.strokeStyle='#19131c';ctx.lineWidth=3;ctx.fillRect(-3,-r*1.1,6,r*1.1);ctx.strokeRect(-3,-r*1.1,6,r*1.1);
      ctx.fillStyle='#4cc9f0';ctx.fillRect(-r*.4,-r*1.5,r*.8,r*.45);ctx.strokeRect(-r*.4,-r*1.5,r*.8,r*.45);}
      ctx.restore();
      ctx.globalAlpha=1-a;txt('\u2605',hx,hy-r*.6-a*r*.6,r*.6,'#fff6b0','center',false);ctx.globalAlpha=1;
    }
  }
  drawRobot(c,cx,b.y+b.h-8,Math.min(b.h*.3,b.w*.42),c.pose);
  drawFx(c,cx,b.y+b.h*.62,Math.min(30,b.w*.1));
 }};

/* ---- 2. POWER SURGE: button mashing ---- */
const SURGE={id:'surge',name:'Power Surge',
 blurb:'Mash the big red button as fast as you can to charge the battery! Every full battery scores a point.',
 lens:[{n:'15 seconds',v:15},{n:'20 seconds',v:20},{n:'30 seconds',v:30}],lenDef:1,
 init(c){return {e:0,flash:0,mashT:0,acc:0,rate:5+(c.skill||.8)*1.6};},
 step(c,inp,dt,P){
  const g=c.g,n=inp.ok|0;
  if(n){g.e+=n*.12*P.aid;setPose(c,g.e>.8?'power':'mash',.18);g.mashT=.14;if(c.human)beep(300+Math.min(1,g.e)*500,.04);}
  g.mashT=Math.max(0,g.mashT-dt);g.e=Math.max(0,g.e-dt*.25);g.flash=Math.max(0,g.flash-dt);
  if(g.e>=1){g.e=0;c.score++;c.lastT=G.t;g.flash=.5;setPose(c,'cheer',.45);pop(c,'+1 BATTERY','#ffe66d');if(c.human)beep(880,.2);}
 },
 ai(c,dt){const g=c.g;g.acc+=dt*g.rate*(.85+.3*Math.sin(G.t*1.7+c.wob));const n=Math.floor(g.acc);g.acc-=n;return Object.assign({},NO_INPUT,{ok:n});},
 progress(c){return (c.score+(c.g?Math.min(1,c.g.e):0))*SCORE_UNIT;},
 banner(c){return G.t<3&&c.score===0?'MASH THE RED BUTTON!':null;},
 status(c){return c.score+(c.score===1?' battery':' batteries');},
 resultText(c){return c.score+(c.score===1?' battery':' batteries');},
 draw(c,b){
  const g=c.g,cx=b.x+b.w/2,tw=Math.min(b.w*.2,b.h*.2,70),th=b.h*.46,tx=cx-tw/2,ty=b.y+b.h*.1;
  for(let i=0;i<Math.min(c.score,14);i++){   // collected batteries
    const bx=b.x+8+i*Math.min(14,(b.w-16)/14);ctx.fillStyle='#ffe66d';ctx.fillRect(bx,b.y+2,Math.min(10,(b.w-16)/14-2),10);}
  if(g.flash>0)glow(cx,ty+th/2,th*.8,'#ffe66d',g.flash*.5);
  const e=Math.min(1,g.e),fh=(th-10)*e,col=e<.4?'#4cc9f0':e<.8?'#7dff9b':'#ffe66d';
  if(artOK('prop_battery')){   // art: glass tube + slime that rises
    const T=ART_ATLAS.prop_battery[0],L=ART_ATLAS.prop_battery[1],sc=Math.min(tw/T[2],th/T[3]),dw=T[2]*sc,dh=T[3]*sc,dx=tx+(tw-dw)/2,dy=ty+(th-dh)/2,ih=dh*.84*e;
    if(ih>1)ctx.drawImage(ART.img.prop_battery,L[0],L[1]+L[3]*(1-e),L[2],L[3]*e,dx+dw*.14,dy+dh*.93-ih,dw*.72,ih);
    artCell('prop_battery',0,tx,ty,tw,th);
  }else{
  rrect(tx,ty,tw,th,10,'#0c1226','#8fa0b3',4);
  rrect(tx+5,ty+th-5-fh,tw-10,fh,6,col);
  }
  for(let k=1;k<5;k++){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(tx+5,ty+5+(th-10)*k/5,tw-10,2);}
  ctx.fillStyle='#8fa0b3';ctx.fillRect(cx-tw*.2,ty-8,tw*.4,8);
  if(e>.02)txt('\u26A1',cx,ty+th/2+tw*.25,tw*.7,'rgba(16,21,28,.55)','center',false);
  drawRobot(c,cx-b.w*.2,b.y+b.h-8,Math.min(b.h*.3,b.w*.36),c.pose);
  bigButton(cx+b.w*.22,b.y+b.h-b.h*.14,Math.min(b.w*.1,b.h*.09),g.mashT>0);
  drawFx(c,cx,ty+th*.35,Math.min(26,b.w*.09));
 }};

/* ---- 3. ROCKET DASH: alternate left / right to run ---- */
const DASH={id:'dash',name:'Rocket Dash',
 blurb:'Race to the finish line! Tap the LEFT and RIGHT buttons one after the other to run. Hammering one button just makes you stumble.',
 lens:[{n:'Short track',v:60},{n:'Normal track',v:80},{n:'Long track',v:110}],lenDef:1,cap:()=>45,bestHigh:false,
 init(c){return {steps:0,last:'',stepT:-9,acc:0,rate:5.3+(c.skill||.8)*1.8,aiLast:'',stumble:0,rate2:0};},
 step(c,inp,dt,P){
  const g=c.g;let nl=inp.l|0,nr=inp.r|0;
  while(nl+nr>0){
    let k;if(g.last==='l')k=nr>0?'r':'l';else if(g.last==='r')k=nl>0?'l':'r';else k=nl>0?'l':'r';
    if(k==='l')nl--;else nr--;
    if(k!==g.last){g.steps+=P.aid;g.stepT=G.t;if(c.human)beep(220+(g.steps%8)*40,.03);}else{g.steps+=.2;g.stumble=.2;setPose(c,'dizzy',.25);}
    g.last=k;
  }
  g.stumble=Math.max(0,g.stumble-dt);
  if(g.steps>=G.v){g.steps=G.v;c.finished=true;c.finT=G.t;c.lastT=G.t;setPose(c,'cheer',3);if(c.human)beep(880,.3);return;}
  if(G.t-g.stepT<.3)setPose(c,'run',.3);
 },
 ai(c,dt){
  const g=c.g;g.acc+=dt*g.rate*(.9+.2*Math.sin(G.t*1.3+c.wob));const n=Math.floor(g.acc);g.acc-=n;
  const o=Object.assign({},NO_INPUT);
  for(let i=0;i<n;i++){let k=g.aiLast==='l'?'r':'l';if(rand()<.04)k=g.aiLast||'l';o[k]++;g.aiLast=k;}
  return o;},
 progress(c){return c.g?c.g.steps/G.v*1000:0;},
 maxProgress(){return 1000;},barEnd(){return '\u2605';},
 rank(a,b){
  if(a.finished!==b.finished)return a.finished?-1:1;
  if(a.finished)return a.finT-b.finT||a.ci-b.ci;
  return (b.g?b.g.steps:0)-(a.g?a.g.steps:0)||a.ci-b.ci;},
 status(c){return c.finished?c.finT.toFixed(1)+' s':Math.round(100*(c.g?c.g.steps:0)/G.v)+'%';},
 resultText(c){return c.finished?c.finT.toFixed(2)+' s':Math.round(100*(c.g?c.g.steps:0)/G.v)+'%';},
 bestOf(c){return c.finished?c.finT:null;},
 banner(c){return G.t<3.5&&c.g&&c.g.steps<2?'TAP \u25C0 \u25B6 ONE AFTER THE OTHER!':null;},
 draw(c,b){
  const g=c.g,px=18,gy=b.y+b.h*.74,rx=b.x+b.w*.3,off=g.steps*px;
  for(let i=0;i<24;i++){const sx=b.x+((i*97+13)%100)/100*b.w-(off*.08)%b.w,sy=b.y+((i*53)%60)/100*b.h;ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(((sx-b.x)%b.w+b.w)%b.w+b.x,sy,2,2);}
  const px2=((b.x+b.w*.78-off*.25)%(b.w*1.6)+b.w*1.6)%(b.w*1.6)-b.w*.3;
  if(artOK('prop_rocket_scenery')){artAt('prop_rocket_scenery',0,px2,b.y+b.h*.3,b.h*.4);artAt('prop_rocket_scenery',1,((px2+b.w*.55)%(b.w*1.4)+b.w*1.4)%(b.w*1.4)-b.w*.1,b.y+b.h*.13,b.h*.13);artAt('prop_rocket_scenery',2,(((b.x+b.w*.4-off*.35)%(b.w*1.3))+b.w*1.3)%(b.w*1.3)-b.w*.1,b.y+b.h*.5,b.h*.09);}
  else{glow(px2,b.y+b.h*.3,b.h*.12,'#5b6fd6',.55);glow(px2-b.h*.03,b.y+b.h*.28,b.h*.05,'#9aa8ff',.5);}
  ctx.fillStyle='#16213f';ctx.fillRect(b.x,gy,b.w,b.y+b.h-gy);ctx.fillStyle='#2d3d6b';ctx.fillRect(b.x,gy,b.w,5);
  ctx.fillStyle='#223059';for(let i=-1;i<b.w/60+2;i++){const mx=b.x+i*60-off%60;ctx.fillRect(mx,gy+16,30,6);}
  const fx=rx+(G.v-g.steps)*px;
  if(fx<b.x+b.w+40&&artAt('prop_rocket_scenery',3,fx,gy+4,b.h*.38,{anchor:'bottom'})){}
  else if(fx<b.x+b.w+40){ctx.fillStyle='#e8eef7';ctx.fillRect(fx-3,gy-b.h*.34,6,b.h*.34);
    for(let k=0;k<6;k++)for(let j=0;j<2;j++){ctx.fillStyle=(k+j)%2?'#10151c':'#fff';ctx.fillRect(fx+j*10,gy-b.h*.34+k*10,10,10);}
    ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(fx-2,gy,4,b.h*.1);}
  const running=G.t-g.stepT<.3,S=Math.min(b.h*.32,b.w*.34);
  if(running){ctx.fillStyle='#ffe66d';for(let k=0;k<3;k++){const l=S*(.18+.1*Math.sin(animClock*40+k));ctx.beginPath();ctx.moveTo(rx-S*.14,gy-S*.08-k*3);ctx.lineTo(rx-S*.14-l,gy-S*.06-k*3);ctx.lineTo(rx-S*.14,gy-S*.02-k*3);ctx.fill();}
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let k=0;k<4;k++){const yy=gy-S*(.2+k*.2);ctx.beginPath();ctx.moveTo(rx-S*.6-k*8,yy);ctx.lineTo(rx-S*.3-k*8,yy);ctx.stroke();}}
  for(const q of players){if(q===c||!q.g)continue;   // rivals: seen as soon as they come into view, in front (ahead) or behind (you just passed them)
    const X=rx+(q.g.steps-g.steps)*px,qr=G.t-q.g.stepT<.3,sc=S*.82;
    if(X>b.x-sc*.3&&X<b.x+b.w+sc*.3){ctx.save();ctx.globalAlpha=.88;drawRobot(q,X,gy+6-(players.indexOf(q)%2)*4,sc,q.finished?'cheer':(qr?'run':'idle'));ctx.restore();drawBadge(X,gy+6-sc*1.1,Math.max(5,sc*.1),q);}
    else{const ex=X<b.x?b.x+14:b.x+b.w-14;ctx.fillStyle=q.color||'#fff';ctx.beginPath();ctx.moveTo(ex+(X<b.x?-9:9),gy-S*.3);ctx.lineTo(ex+(X<b.x?9:-9),gy-S*.3-9);ctx.lineTo(ex+(X<b.x?9:-9),gy-S*.3+9);ctx.fill();}}
  drawRobot(c,rx,gy+6,S,c.finished?'cheer':(running?'run':'idle'));
  const bx=b.x+10,bw=b.w-20,by=b.y+8;                  // race ribbon: everybody's position
  ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by+4,bw,3);
  for(const q of players)drawBadge(bx+clamp(q.prog/1000,0,1)*bw,by+5,q===c?7:5,q,{map:true});
  txt('\u2605',bx+bw+2,by+10,10,'#ffd23f','center',false);
  const nx=g.last==='l'?'r':'l',pr=Math.min(b.w*.07,b.h*.07);
  drawPad('l',b.x+b.w*.38,b.y+b.h-pr*1.2,pr,g.last!=='l'&&G.t<30&&nx==='l'&&G.t-g.stepT>.25,true);
  drawPad('r',b.x+b.w*.62,b.y+b.h-pr*1.2,pr,g.last!=='r'&&nx==='r'&&G.t-g.stepT>.25,true);
 }};

/* ---- 4. STAMP PRESS: stop the marker in the green zone ---- */
const STAMP={id:'stamp',name:'Stamp Press',
 blurb:'Stop the glowing marker inside the green zone and STAMP! Press the big red button at just the right moment. The middle is worth 3 points.',
 lens:[{n:'6 stamps',v:6},{n:'8 stamps',v:8},{n:'12 stamps',v:12}],lenDef:1,cap:()=>70,
 plan(R,v){const a=[];for(let i=0;i<v;i++)a.push({ph:R()*2,sp:.75+.09*i});return a;},
 init(c){const ph=G.sched[0].ph;return {k:0,ph,pos:tri(ph),state:'run',t:0,res:null,results:[],aim:.5+(rand()-.5)*2*(1-(c.skill||.85)+.06)*.45};},
 step(c,inp,dt,P){
  const g=c.g;g.t+=dt;
  if(g.state==='run'){
    g.ph+=dt*G.sched[g.k].sp*P.slow;g.pos=tri(g.ph);
    if((inp.ok|0)>0&&g.t>.2){
      const d=Math.abs(g.pos-.5),w=P.win;let pts=0;
      if(d<=.045*w)pts=3;else if(d<=.11*w)pts=2;else if(d<=.2*w)pts=1;
      g.res={pts,pos:g.pos};g.results.push(pts);c.score+=pts;if(pts)c.lastT=G.t;
      g.state='hit';g.t=0;setPose(c,pts?'stamp':'sad',.6);
      pop(c,['MISS','OK +1','GOOD +2','PERFECT +3'][pts],['#ffb3c0','#ffd9a0','#ffe66d','#9bffb0'][pts]);
      if(c.human)beep([160,440,660,990][pts],.12);
    }
  }else if(g.t>.8){
    g.k++;
    if(g.k>=G.v){c.finished=true;c.finT=G.t;g.state='done';}
    else{g.state='run';g.t=0;g.ph=G.sched[g.k].ph;g.pos=tri(g.ph);g.aim=.5+(rand()-.5)*2*(1-c.skill+.06)*.45;}
  }
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);
  if(g.state==='run'&&g.t>.25){const np=tri(g.ph+dt*G.sched[g.k].sp*P.slow);if((g.pos-g.aim)*(np-g.aim)<=0&&g.pos!==np)o.ok=1;}
  return o;},
 maxProgress(){return Math.max(1,G.v)*300;},barEnd(){return String(G.v*3);},
 banner(c){return null;},
 draw(c,b){
  const g=c.g,P=prm(c),bw=b.w*.84,bx=b.x+(b.w-bw)/2,by=b.y+b.h*.2,bh=Math.max(18,b.h*.07);
  rrect(bx,by,bw,bh,bh/2,'#0c1226','#8fa0b3',3);
  const zone=(hw,col)=>{const w=Math.min(1,hw*2*P.win)*bw;ctx.fillStyle=col;ctx.fillRect(bx+bw/2-w/2,by+3,w,bh-6);};
  zone(.2,'#c9884a');zone(.11,'#ffd23f');zone(.045,'#3ddc84');
  const pos=g.state==='run'?g.pos:(g.res?g.res.pos:g.pos),mx=bx+pos*bw;
  glow(mx,by+bh/2,bh*.9,'#fff',g.state==='run'?.25:.1);
  ctx.fillStyle='#fff';ctx.strokeStyle='#19131c';ctx.lineWidth=2;ctx.fillRect(mx-3,by-8,6,bh+16);ctx.strokeRect(mx-3,by-8,6,bh+16);
  const crateY=b.y+b.h*.55,cw=Math.min(b.w*.34,b.h*.3),cx=b.x+b.w/2,drop=g.state==='hit'?Math.sin(clamp(g.t/.3,0,1)*Math.PI):0;
  ctx.strokeStyle='#19131c';ctx.lineWidth=3;
  if(!artAt('prop_stamp',1,cx,crateY+cw*.5,cw*.9,{anchor:'bottom'})){ctx.fillStyle='#4a5a85';ctx.fillRect(cx-cw/2,crateY,cw,cw*.45);ctx.strokeRect(cx-cw/2,crateY,cw,cw*.45);
  ctx.fillStyle='#e8eef7';ctx.fillRect(cx-cw*.38,crateY-4,cw*.76,6);}
  if(g.res&&g.state!=='run'&&g.res.pts>0)txt(['','\u2022','\u2605','\u2605\u2605\u2605'][g.res.pts],cx,crateY+cw*.3,cw*.3,['','#ffd9a0','#ffe66d','#9bffb0'][g.res.pts],'center',false);
  const sy=by+bh+10+drop*(crateY-by-bh-cw*.45);
  ctx.fillStyle='#8fa0b3';ctx.fillRect(cx-5,by+bh+4,10,Math.max(4,sy-by-bh-4));
  if(!artAt('prop_stamp',0,cx,sy+cw*.3,cw*.8,{anchor:'bottom'})){ctx.fillStyle='#4cc9f0';ctx.fillRect(cx-cw*.3,sy,cw*.6,cw*.22);ctx.strokeRect(cx-cw*.3,sy,cw*.6,cw*.22);}
  for(let i=0;i<G.v;i++){const x=b.x+b.w/2+(i-(G.v-1)/2)*Math.min(18,(b.w-20)/G.v),r=Math.min(6,b.w/G.v/3);   // stamp results
    ctx.fillStyle=i<g.results.length?['#ff8fa3','#ffd9a0','#ffe66d','#3ddc84'][g.results[i]]:'#25304f';ctx.beginPath();ctx.arc(x,b.y+b.h*.12,r,0,7);ctx.fill();}
  drawRobot(c,cx-b.w*.3,b.y+b.h-8,Math.min(b.h*.3,b.w*.34),c.pose);
  bigButton(cx+b.w*.26,b.y+b.h-b.h*.14,Math.min(b.w*.09,b.h*.085),g.state==='hit'&&g.t<.15);
  drawFx(c,cx,crateY-cw*.1,Math.min(26,b.w*.09));
 }};

/* ---- 5. COPY CIRCUIT: Simon says with four pads ---- */
const COPY={id:'copy',name:'Copy Circuit',
 blurb:'Watch the pads light up, then copy the pattern in the same order with the coloured buttons. Every pattern is one longer!',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R){const s=[];for(let i=0;i<40;i++)s.push(DIRS[Math.floor(R()*4)]);return s;},
 init(c){return {n:2,phase:'show',t:-.7,k:-1,lit:null,inIdx:0,idle:0,aiT:0,flash:{u:0,l:0,r:0,d:0},errs:0};},
 step(c,inp,dt,P){
  const g=c.g;for(const d of DIRS)g.flash[d]=Math.max(0,g.flash[d]-dt);
  if(g.phase==='show'){
    g.t+=dt;const per=.62/P.slow,on=per*.65,k=Math.floor(g.t/per);
    if(g.t<0||k>=g.n){g.lit=null;if(g.t>=0&&k>=g.n){g.phase='input';g.inIdx=0;g.idle=0;g.aiT=.7;}}
    else{g.lit=(g.t-k*per)<on?G.sched[k]:null;if(k!==g.k&&g.lit){g.k=k;if(c.human)beep({u:520,l:440,r:660,d:350}[g.lit],.18);}}
    if(g.lit){c.pose='look';c.lookDir=g.lit;c.poseT=.15;}else if(c.pose==='idle'||c.pose==='think'){setPose(c,'think',.15);}
  }else if(g.phase==='input'){
    g.idle+=dt;
    for(const d of DIRS){
      let n=inp[d]|0;
      while(n-->0&&g.phase==='input'){
        g.flash[d]=.22;g.idle=0;
        if(d===G.sched[g.inIdx]){
          g.inIdx++;if(c.human)beep({u:520,l:440,r:660,d:350}[d],.1);
          if(g.inIdx>=g.n){c.score+=g.n;c.lastT=G.t;pop(c,'+'+g.n,'#9bffb0');setPose(c,'nod',.7);g.n=Math.min(40,g.n+1);g.phase='good';g.t=0;if(c.human)beep(880,.2);}
        }else{
          const lose=pen(P,1);if(lose)c.score=Math.max(0,c.score-lose);
          pop(c,lose?'OOPS -'+lose:'OOPS','#ffb3c0');setPose(c,'shake',.6);g.phase='bad';g.t=0;g.errs++;if(c.human)beep(140,.3);
        }
      }
    }
    if(g.phase==='input'&&g.idle>6){g.phase='show';g.t=-.4;g.k=-1;}
    if(g.phase==='input'&&c.pose==='idle')setPose(c,'think',.15);
  }else{g.t+=dt;if(g.t>.8){g.phase='show';g.t=-.4;g.k=-1;g.inIdx=0;}}
 },
 ai(c,dt){
  const g=c.g,o=Object.assign({},NO_INPUT);
  if(g.phase!=='input')return o;
  g.aiT-=dt;
  if(g.aiT<=0){
    const ok=rand()<clamp(c.skill+.12-g.n*.045,.4,.97),want=G.sched[g.inIdx];
    let d=want;if(!ok){do{d=DIRS[Math.floor(rand()*4)];}while(d===want);}
    o[d]++;g.aiT=.42+rand()*.3+(1-c.skill)*.6;
  }
  return o;},
 banner(c){const g=c.g;return !g?null:g.phase==='show'?'WATCH!':g.phase==='input'?'YOUR TURN!':g.phase==='good'?'NICE!':'TRY AGAIN';},
 draw(c,b){
  const g=c.g,cx=b.x+b.w/2,r=Math.min(b.w*.15,b.h*.13),cy=b.y+b.h*.37;
  for(const d of DIRS){const o=PAD_OFF[d];drawPad(d,cx+o[0]*r*2.3,cy+o[1]*r*1.8,r,g.lit===d||g.flash[d]>0,false);}
  const dots=Math.min(g.n,12),dw=Math.min(16,(b.w-20)/dots);
  for(let i=0;i<dots;i++){ctx.fillStyle=(g.phase==='input'&&i<g.inIdx)||g.phase==='good'?'#3ddc84':'#25304f';ctx.strokeStyle='#8fa0b3';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx+(i-(dots-1)/2)*dw,b.y+b.h*.08,Math.min(5,dw*.35),0,7);ctx.fill();ctx.stroke();}
  drawRobot(c,cx,b.y+b.h-8,Math.min(b.h*.28,b.w*.38),c.pose);
  drawFx(c,cx,cy+r*2.4,Math.min(28,b.w*.09));
 }};

/* ---- 6. CARGO CATCH: slide along five lanes and catch the falling parts ---- */
const CATCH={id:'catch',name:'Cargo Catch',
 blurb:'Parts are falling off the cargo ship! Press LEFT and RIGHT to slide along and catch the bolts and gold gears. Dodge the zappy sparks!',
 lens:[{n:'20 seconds',v:20},{n:'30 seconds',v:30},{n:'45 seconds',v:45}],lenDef:1,
 plan(R,len){
  const ev=[];let t=1.3;
  while(t<len-.5){const pr=t/len,r=R(),kind=(r<.16&&t>3)?'spark':(r>.88?'gear':'bolt');ev.push({t,lane:Math.floor(R()*5),kind,fall:1.9-.6*pr});t+=.8-.32*pr+R()*.1;}
  return ev;},
 init(c){return {lane:2,pos:2,done:{},aiT:0,aiGoal:{},got:[]};},
 step(c,inp,dt,P){
  const g=c.g;
  g.lane=clamp(g.lane-(inp.l|0)+(inp.r|0),0,4);
  g.pos+=(g.lane-g.pos)*Math.min(1,dt*16);
  if(c.pose==='idle'||c.pose==='catch')setPose(c,'catch',.15);
  for(let i=0;i<G.sched.length;i++){
    const e=G.sched[i];if(g.done[i])continue;
    if(G.t>=e.t+e.fall/P.slow){
      g.done[i]=1;
      if(Math.abs(g.pos-e.lane)<.55*P.win){
        if(e.kind==='spark'){const lose=pen(P,2);c.score=Math.max(0,c.score-lose);setPose(c,'fumble',.5);pop(c,lose?'-'+lose:'ZAP!','#d9a6ff');if(c.human)beep(140,.25);}
        else{const v=e.kind==='gear'?3:1;c.score+=v;c.lastT=G.t;setPose(c,'catchJoy',.25);pop(c,'+'+v,e.kind==='gear'?'#ffd23f':'#9bffb0');if(c.human)beep(e.kind==='gear'?990:620,.06);}
      }
    }
  }
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);g.aiT-=dt;if(g.aiT>0)return o;
  let best=-1,bt=1e9;
  for(let i=0;i<G.sched.length;i++){const e=G.sched[i];if(g.done[i]||e.kind==='spark'||G.t<e.t)continue;const at=e.t+e.fall/P.slow;if(at<bt){bt=at;best=i;}}
  if(best<0)return o;
  const e=G.sched[best];let goal=g.aiGoal[best];
  if(goal==null)goal=g.aiGoal[best]=rand()<clamp(c.skill-.08,.5,.92)?e.lane:clamp(e.lane+(rand()<.5?-1:1),0,4);
  if(bt-G.t<1.2){if(g.lane<goal){o.r=1;g.aiT=.1+(1-c.skill)*.6*rand();}else if(g.lane>goal){o.l=1;g.aiT=.1+(1-c.skill)*.6*rand();}}
  return o;},
 draw(c,b){
  const g=c.g,P=prm(c),lw=Math.min(b.w*.17,b.h*.2),x0=b.x+b.w/2-lw*2.5,top=b.y+b.h*.08,S=Math.min(b.h*.28,lw*2.3),by=b.y+b.h-8-S*1.02;
  for(let l=0;l<5;l++){ctx.fillStyle=l%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.09)';ctx.fillRect(x0+l*lw,top,lw,by-top+lw*.4);}
  ctx.strokeStyle='#19131c';ctx.lineWidth=3;
  if(!artAt('prop_cargo',0,x0+lw*2.5,top+lw*.12,lw*1.45,{anchor:'bottom'})){ctx.fillStyle='#4a5a85';ctx.fillRect(x0-lw*.3,top-lw*.35,lw*5.6,lw*.35);ctx.strokeRect(x0-lw*.3,top-lw*.35,lw*5.6,lw*.35);}
  for(let i=0;i<G.sched.length;i++){
    const e=G.sched[i];if(g.done[i]||G.t<e.t)continue;
    const p=(G.t-e.t)/(e.fall/P.slow),x=x0+(e.lane+.5)*lw,y=top+(by-top)*p,s=lw*.3;
    if(artOK('prop_parts')){const ci=e.kind==='bolt'?0:e.kind==='gear'?1:2;if(ci===1)glow(x,y,s*1.6,'#ffd23f',.3);if(ci===2)glow(x,y,s*1.5,'#b862e8',.35);artAt('prop_parts',ci,x,y,s*2.7);continue;}   // art parts
    if(e.kind==='bolt'){ctx.fillStyle='#b9c6d6';ctx.strokeStyle='#19131c';ctx.lineWidth=2.5;ctx.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;ctx.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#16213f';ctx.beginPath();ctx.arc(x,y,s*.38,0,7);ctx.fill();}
    else if(e.kind==='gear'){glow(x,y,s*1.6,'#ffd23f',.3);ctx.fillStyle='#ffd23f';ctx.strokeStyle='#19131c';ctx.lineWidth=2.5;gearPath(x,y,s*1.15,8);ctx.fill();ctx.stroke();ctx.fillStyle='#16213f';ctx.beginPath();ctx.arc(x,y,s*.35,0,7);ctx.fill();}
    else{glow(x,y,s*1.5,'#b862e8',.35);ctx.fillStyle='#7b2cbf';ctx.strokeStyle='#19131c';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill();ctx.stroke();txt('\u26A1',x,y+s*.45,s*1.2,'#fff6b0','center',false);}
  }
  const rx=x0+(g.pos+.5)*lw;
  drawRobot(c,rx,b.y+b.h-8,S,c.pose);
  ctx.fillStyle='#c9d3de';ctx.strokeStyle='#19131c';ctx.lineWidth=3;   // basket held up high
  ctx.beginPath();ctx.moveTo(rx-lw*.42,by);ctx.lineTo(rx+lw*.42,by);ctx.lineTo(rx+lw*.3,by+lw*.34);ctx.lineTo(rx-lw*.3,by+lw*.34);ctx.closePath();ctx.fill();ctx.stroke();
  drawFx(c,rx,by-lw*.3,Math.min(26,b.w*.09));
 }};

/* ---- 6b. SKI SLALOM: tap LEFT / RIGHT to change lane down the slope; ski through flags, dodge trees. Plays in tall columns: it asks for the vertical split screen. ---- */
const SKI={id:'ski',name:'Ski Slalom',screen:'vertical',
 blurb:'Zoom down the mountain! Press LEFT and RIGHT to change lane. Ski through the flags and gold stars, and dodge the trees!',
 lens:[{n:'20 seconds',v:20},{n:'30 seconds',v:30},{n:'45 seconds',v:45}],lenDef:1,
 plan(R,len){
  const ev=[];let t=1.4;
  while(t<len-.6){const pr=t/len,fall=1.9-.55*pr,n=R()<.35+.3*pr?2:1,lanes=[0,1,2].sort(()=>R()-.5);
   for(let k=0;k<n;k++){const r=R();ev.push({t,lane:lanes[k],kind:k===0&&n===2?'tree':(r<.18?'star':(r<.5+.2*pr?'tree':'flag')),fall});}
   if(!ev.some(e=>e.t===t&&e.kind!=='tree'))ev.push({t,lane:lanes[n%3],kind:'flag',fall});   // every row has at least one safe lane
   t+=.85-.3*pr+R()*.12;}
  return ev;},
 init(c){return {lane:1,pos:1,done:{},aiT:0,tilt:0};},
 step(c,inp,dt,P){
  const g=c.g;g.lane=clamp(g.lane-(inp.l|0)+(inp.r|0),0,2);
  g.tilt=(g.lane-g.pos)*.5;g.pos+=(g.lane-g.pos)*Math.min(1,dt*14);
  if(c.pose==='idle')setPose(c,'run',.15);
  for(let i=0;i<G.sched.length;i++){
   const e=G.sched[i];if(g.done[i])continue;
   if(G.t>=e.t+e.fall/P.slow){g.done[i]=1;
    if(Math.abs(g.pos-e.lane)<.5*P.win){
     if(e.kind==='tree'){const lose=pen(P,2);c.score=Math.max(0,c.score-lose);setPose(c,'fumble',.6);pop(c,lose?'-'+lose:'OOF!','#ff9ec4');if(c.human)beep(140,.25);}
     else{const v=e.kind==='star'?3:1;c.score+=v;c.lastT=G.t;setPose(c,'catchJoy',.25);pop(c,'+'+v,e.kind==='star'?'#ffd23f':'#9bffb0');if(c.human)beep(e.kind==='star'?990:620,.06);}}}}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);g.aiT-=dt;if(g.aiT>0)return o;
  const val=[0,0,0];let any=false;
  for(let i=0;i<G.sched.length;i++){const e=G.sched[i];if(g.done[i]||G.t<e.t)continue;const at=e.t+e.fall/P.slow-G.t;if(at>1.1)continue;any=true;val[e.lane]+=e.kind==='tree'?-6:(e.kind==='star'?3:1)*(at<.5?1.5:1);}
  if(!any)return o;
  let best=g.lane,bv=val[g.lane]-(rand()>clamp(c.skill+.1,.5,.95)?3:0);   // weaker skiers sometimes misjudge
  for(const l of [g.lane-1,g.lane+1])if(l>=0&&l<=2&&val[l]>bv+.2){best=l;bv=val[l];}
  if(best<g.lane){o.l=1;g.aiT=.12+(1-c.skill)*.5*rand();}else if(best>g.lane){o.r=1;g.aiT=.12+(1-c.skill)*.5*rand();}
  return o;},
 draw(c,b){
  const g=c.g,P=prm(c),cx=b.x+b.w/2,top=b.y+b.h*.1,by=b.y+b.h*.84,lwB=Math.min(b.w*.3,b.h*.2),lwT=lwB*.45,S=Math.min(b.h*.26,lwB*1.9);
  const lg=ctx.createLinearGradient(0,b.y,0,b.y+b.h);lg.addColorStop(0,'#bfe3ff');lg.addColorStop(.12,'#e9f6ff');lg.addColorStop(1,'#ffffff');ctx.fillStyle=lg;ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.fillStyle='#9fb4c9';ctx.beginPath();ctx.moveTo(b.x,top);ctx.lineTo(b.x+b.w*.25,b.y+b.h*.02);ctx.lineTo(b.x+b.w*.5,top);ctx.lineTo(b.x+b.w*.78,b.y+b.h*.04);ctx.lineTo(b.x+b.w,top);ctx.lineTo(b.x+b.w,top+4);ctx.lineTo(b.x,top+4);ctx.fill();   // mountains
  const px=(l,p)=>cx+(l-1)*(lwT+(lwB-lwT)*p),yy=p=>top+(by+S*.12-top)*p,sz=p=>.25+.75*p;
  ctx.fillStyle='rgba(120,160,210,.18)';ctx.beginPath();ctx.moveTo(px(-.5,0),yy(0));ctx.lineTo(px(2.5,0),yy(0));ctx.lineTo(px(2.5,1.1),yy(1.1));ctx.lineTo(px(-.5,1.1),yy(1.1));ctx.fill();   // piste
  ctx.strokeStyle='rgba(120,160,210,.5)';ctx.lineWidth=2;for(let l=.5;l<2.5;l++){ctx.beginPath();ctx.moveTo(px(l,0),yy(0));ctx.lineTo(px(l,1.1),yy(1.1));ctx.stroke();}
  for(let k=0;k<7;k++){const p=((G.t*.9+k/7)%1),s=sz(p);for(const side of [-1,1]){const x=cx+side*(lwT*1.9+(lwB*1.9-lwT*1.9)*p),y=yy(p);ctx.fillStyle='#2f7d57';ctx.beginPath();ctx.moveTo(x,y-s*lwB*.9);ctx.lineTo(x+s*lwB*.28,y);ctx.lineTo(x-s*lwB*.28,y);ctx.fill();}}   // trees at the side rush past
  for(let i=0;i<G.sched.length;i++){const e=G.sched[i];if(g.done[i]||G.t<e.t)continue;const p=(G.t-e.t)/(e.fall/P.slow),x=px(e.lane,p),y=yy(p),s=sz(p)*lwB;
   if(e.kind==='tree'){ctx.fillStyle='#6b4a2b';ctx.fillRect(x-s*.06,y-s*.18,s*.12,s*.2);ctx.fillStyle='#1f6b46';ctx.strokeStyle='#0d3322';ctx.lineWidth=2;for(let k=0;k<3;k++){const w=s*(.42-k*.09),yb=y-s*.15-k*s*.28;ctx.beginPath();ctx.moveTo(x-w,yb);ctx.lineTo(x,yb-s*.42);ctx.lineTo(x+w,yb);ctx.closePath();ctx.fill();ctx.stroke();}ctx.fillStyle='#fff';ctx.fillRect(x-s*.1,y-s*.98,s*.2,s*.06);}
   else if(e.kind==='flag'){ctx.strokeStyle='#555';ctx.lineWidth=Math.max(2,s*.05);ctx.beginPath();ctx.moveTo(x-s*.34,y);ctx.lineTo(x-s*.34,y-s*.55);ctx.moveTo(x+s*.34,y);ctx.lineTo(x+s*.34,y-s*.55);ctx.stroke();ctx.fillStyle='#ff4d6d';ctx.fillRect(x-s*.34,y-s*.55,s*.26,s*.18);ctx.fillStyle='#4cc9f0';ctx.fillRect(x+s*.08,y-s*.55,s*.26,s*.18);ctx.fillStyle='rgba(126,224,129,.35)';ctx.fillRect(x-s*.34,y-s*.04,s*.68,s*.06);}
   else{glow(x,y-s*.3,s*.6,'#ffd23f',.4);ctx.fillStyle='#ffd23f';ctx.strokeStyle='#8a5a00';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?s*.17:s*.36;ctx.lineTo(x+Math.cos(a)*r,y-s*.3+Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();}}
  const rx=px(g.pos,1),ry=by+S*.12;ctx.save();ctx.translate(rx,ry);ctx.rotate(clamp(g.tilt,-.35,.35)*.5);ctx.fillStyle='#d94f4f';for(const sx of [-1,1])ctx.fillRect(sx*S*.14-S*.04,-S*.17,S*.08,S*.26);ctx.restore();
  ctx.save();ctx.translate(rx,ry);ctx.rotate(clamp(g.tilt,-.35,.35)*.4);drawRobot(c,0,-S*.02,S,c.pose);ctx.restore();
  drawFx(c,rx,ry-S*.8,Math.min(26,b.w*.09));
 }};

/* ===== SHARED-SCREEN ARENA GAMES =====
   Same hook contract as the buzzer games, with three differences: shared:true, one common arena drawn by drawShared(b) instead of one stage per robot,
   and a world(dt) hook that runs ONCE per tick (movement and collisions between robots). step() only stores the robot's input in c.g.in.
   The arena is a fixed 1600 x 900 world scaled to the screen (arenaView). Controls: stick / arrows = move, big red button = special move. */
const AW=1600,AH=900;
function arenaView(b){
  const top=Math.round(Math.max(b.h*.12,78)),s=Math.min(b.w/AW,(b.h-top)/AH),sh=G.shake||0;
  return {s,ox:b.x+(b.w-AW*s)/2+(sh?(Math.random()-.5)*sh*16:0),oy:b.y+top+((b.h-top)-AH*s)/2+(sh?(Math.random()-.5)*sh*16:0)};
}
function burst(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.3+Math.random())*(sp||200);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.4+Math.random()*.4,t:0,col,r:3+Math.random()*4});}}
function popAt(x,y,t,col){G.pops.push({x,y,t,col,a:0});}
function stepFx(dt){
  for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;}
  G.parts=G.parts.filter(p=>p.t<p.life);
  for(const p of G.pops)p.a+=dt/1.1;
  G.pops=G.pops.filter(p=>p.a<1);G.shake=Math.max(0,G.shake-dt*3);
}
function drawFxWorld(v){
  for(const p of G.parts){ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(v.ox+p.x*v.s,v.oy+p.y*v.s,p.r*v.s*1.4,0,7);ctx.fill();}
  ctx.globalAlpha=1;
  for(const p of G.pops){ctx.globalAlpha=1-p.a*p.a;txt(p.t,v.ox+p.x*v.s,v.oy+(p.y-60-p.a*70)*v.s,Math.max(16,34*v.s),p.col,'center');}
  ctx.globalAlpha=1;
}
function dirOf(inp){let x=inp.mx||0,y=inp.my||0;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}return [x,y];}
function walkMove(g,inp,dt,speed){   // direct, snappy movement for the walking arenas
  const [mx,my]=dirOf(inp),k=Math.min(1,dt*10);
  g.vx+=(mx*speed-g.vx)*k;g.vy+=(my*speed-g.vy)*k;g.x=clamp(g.x+g.vx*dt,34,AW-34);g.y=clamp(g.y+g.vy*dt,50,AH-24);
  if(Math.abs(g.vx)>15)g.face=g.vx>0?1:-1;
}
function softPush(list,rr){
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const A=list[i].g,B=list[j].g;let dx=B.x-A.x,dy=B.y-A.y;const d=Math.hypot(dx,dy)||.01;
    if(d<rr){const ov=(rr-d)/2;dx/=d;dy/=d;A.x-=dx*ov;A.y-=dy*ov;B.x+=dx*ov;B.y+=dy*ov;}
  }
}
function arenaRobot(c,v,pose,o){
  const g=c.g,S=100*v.s,lf=(o&&o.lift||0)*v.s,sx=v.ox+g.x*v.s,sy=v.oy+g.y*v.s-lf;
  drawRobot(c,sx,sy,S,pose,{flip:g.face<0});
  drawBadge(sx,sy-S*1.12,Math.max(5,S*.11),c);
}
const walkPose=g=>Math.hypot(g.vx,g.vy)>40?'run':'idle';
function stubInp(g){return g.in||(g.in={mx:0,my:0,ok:0,l:0,r:0,u:0,d:0});}

/* ---- 7. BUMPER BOTS: sumo on a shrinking platform ---- */
const BUMP={id:'bump',name:'Bumper Bots',shared:true,
 blurb:'Everyone shares one platform that keeps shrinking! Steer with the arrows and press the big button to DASH into rivals. Knock a robot off for +2. Falling costs 1.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 init(c){
  const i=players.indexOf(c),n=players.length,a=i/n*Math.PI*2-Math.PI/2;
  return {x:800+Math.cos(a)*240,y:450+Math.sin(a)*240,vx:0,vy:0,dash:0,cd:0,hitBy:null,hitT:0,stun:0,fall:0,inv:1,face:1,in:{mx:0,my:0,ok:0},aiT:0,tgt:null,tgtD:999};
 },
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  const R=lerp(380,230,clamp(G.t/G.len,0,1)),cx=800,cy=450,live=[];G.arenaR=R;
  for(const c of players){
    const g=c.g,P=prm(c);
    g.inv=Math.max(0,g.inv-dt);g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);g.hitT=Math.max(0,g.hitT-dt);g.stun=Math.max(0,g.stun-dt);
    if(g.fall>0){
      g.fall-=dt;g.x+=g.vx*dt*.4;g.y+=g.vy*dt*.4;
      if(g.fall<=0){const a=Math.random()*6.283;g.x=cx+Math.cos(a)*R*.5;g.y=cy+Math.sin(a)*R*.5;g.vx=g.vy=0;g.inv=1.8;g.hitBy=null;}
      continue;
    }
    const inp=stubInp(g),[mx,my]=dirOf(inp);
    if(g.stun<=0){g.vx+=mx*900*dt;g.vy+=my*900*dt;}
    if(inp.ok>0&&g.cd<=0&&g.stun<=0){
      let dx=mx,dy=my;if(!dx&&!dy){dx=g.face;dy=0;}const m=Math.hypot(dx,dy)||1;
      g.vx+=dx/m*650*P.aid;g.vy+=dy/m*650*P.aid;g.dash=.28;g.cd=1.2;burst(g.x,g.y,'#ffffff',8,160);if(c.human)beep(520,.06);
    }
    inp.ok=0;
    const damp=Math.exp(-2.6*dt);g.vx*=damp;g.vy*=damp;
    const sp=Math.hypot(g.vx,g.vy);if(sp>700){g.vx*=700/sp;g.vy*=700/sp;}
    g.x+=g.vx*dt;g.y+=g.vy*dt;if(Math.abs(g.vx)>15)g.face=g.vx>0?1:-1;
    live.push(c);
  }
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
    const a=live[i],b=live[j],A=a.g,B=b.g;let dx=B.x-A.x,dy=B.y-A.y;const d=Math.hypot(dx,dy)||.01,rr=64;
    if(d>=rr)continue;
    const nx=dx/d,ny=dy/d,ov=(rr-d)/2;A.x-=nx*ov;A.y-=ny*ov;B.x+=nx*ov;B.y+=ny*ov;
    const vn=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny;
    if(vn<0){
      const kA=.6+.4*prm(a).pen,kB=.6+.4*prm(b).pen,j2=-vn*.95;   // Tiny robots get knocked back less
      A.vx-=nx*j2*kA;A.vy-=ny*j2*kA;B.vx+=nx*j2*kB;B.vy+=ny*j2*kB;
      if(A.dash>0){B.vx+=nx*420*kB;B.vy+=ny*420*kB;B.hitBy=a;B.hitT=3;B.stun=.35;}
      if(B.dash>0){A.vx-=nx*420*kA;A.vy-=ny*420*kA;A.hitBy=b;A.hitT=3;A.stun=.35;}
      if(!A.dash&&!B.dash){A.hitBy=b;A.hitT=1.5;B.hitBy=a;B.hitT=1.5;}
      const f=Math.min(1,-vn/500);G.shake=Math.max(G.shake,f*.6);burst((A.x+B.x)/2,(A.y+B.y)/2,'#ffe66d',6,150);
      if(f>.3&&(a.human||b.human))beep(180,.08);
    }
  }
  for(const c of live){
    const g=c.g;
    if(g.inv<=0&&Math.hypot(g.x-cx,g.y-cy)>R+8){
      g.fall=1;burst(g.x,g.y,'#9fb3c8',10,200);
      if(g.hitBy&&g.hitT>0){g.hitBy.score+=2;g.hitBy.lastT=G.t;popAt(g.x,g.y,'KO! +2',g.hitBy.color);if(g.hitBy.human)beep(880,.15);}
      else popAt(g.x,g.y,'splash!','#cfe8ff');
      c.score=Math.max(0,c.score-pen(prm(c),1));
      if(c.human)beep(130,.25);
    }
  }
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);
  if(g.fall>0||g.stun>0)return o;
  g.aiT-=dt;
  if(g.aiT<=0){
    g.aiT=.2+(1-c.skill)*.6;let best=null,bd=1e9;
    for(const q of players){if(q===c||q.g.fall>0)continue;const d=Math.hypot(q.g.x-g.x,q.g.y-g.y);if(d<bd){bd=d;best=q;}}
    g.tgt=best;g.tgtD=bd;
  }
  const R=G.arenaR||380,dc=Math.hypot(g.x-800,g.y-450);
  let tx=800,ty=450;if(dc<=R-80&&g.tgt){tx=g.tgt.g.x;ty=g.tgt.g.y;}
  const dx=tx-g.x,dy=ty-g.y,m=Math.hypot(dx,dy)||1;o.mx=dx/m;o.my=dy/m;
  if(g.tgt&&dc<=R-80&&Math.hypot(g.tgt.g.x-g.x,g.tgt.g.y-g.y)<150&&g.cd<=0&&rand()<.05*c.skill)o.ok=1;
  return o;
 },
 progress(c){return c.score*SCORE_UNIT;},
 drawShared(b){
  const v=arenaView(b),s=v.s,R=G.arenaR||380,px=v.ox+800*s,py=v.oy+450*s;
  drawBackdrop(b.x,b.y,b.w,b.h);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(px,py+14*s,(R+10)*s,0,7);ctx.fill();
  if(!artAt('floor_platform',0,px,py,(R*2+40)*s)){
  ctx.fillStyle='#31457f';ctx.strokeStyle='#4cc9f0';ctx.lineWidth=Math.max(3,6*s);ctx.beginPath();ctx.arc(px,py,R*s,0,7);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=2;
  for(let k=1;k<4;k++){ctx.beginPath();ctx.arc(px,py,R*s*k/4,0,7);ctx.stroke();}
  for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a)*R*s,py+Math.sin(a)*R*s);ctx.stroke();}
  }
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){
    const g=c.g,f=g.fall>0?g.fall:1,S=100*s;
    ctx.save();if(g.fall>0)ctx.globalAlpha=Math.max(0,f);
    const pose=g.fall>0?'zap':g.stun>0?'dizzy':g.dash>0?'power':walkPose(g);
    drawRobot(c,v.ox+g.x*s,v.oy+g.y*s+(g.fall>0?(1-f)*S*.5:0),S*(g.fall>0?.45+.55*f:1),pose,{flip:g.face<0});
    ctx.restore();
    if(g.fall<=0){drawBadge(v.ox+g.x*s,v.oy+g.y*s-S*1.12,Math.max(5,S*.11),c);
      if(g.inv>0&&Math.floor(animClock*8)%2){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(v.ox+g.x*s,v.oy+g.y*s-S*.45,S*.45,S*.6,0,0,7);ctx.stroke();}}
  }
  drawFxWorld(v);
 }};

/* ---- 8. PAINT PANIC: paint the floor, hold the most tiles ---- */
const PAINT={id:'paint',name:'Paint Panic',
 shared:true,
 blurb:'Drive over the floor tiles to paint them your colour, and paint over your rivals! The big button throws a paint bomb (it recharges). Most tiles wins.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R,v){G.tiles=new Array(144).fill(-1);return null;},
 init(c){
  const p=ringPos(players.indexOf(c),players.length,560,300);
  return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,in:{mx:0,my:0,ok:0},aiT:0,tx:p[0],ty:p[1]};
 },
 step(c,inp,dt,P){c.g.in=inp;},
 paint(c,x,y,rad){
  let n=0;
  for(let r=Math.floor((y-rad)/100);r<=Math.floor((y+rad)/100);r++)for(let cc=Math.floor((x-rad)/100);cc<=Math.floor((x+rad)/100);cc++){
    if(cc<0||cc>15||r<0||r>8||Math.hypot(cc*100+50-x,r*100+50-y)>rad)continue;
    const k=r*16+cc,o=G.tiles[k];if(o===c.ci)continue;
    if(o>=0){const op=players.find(q=>q.ci===o);if(op)op.score--;}
    G.tiles[k]=c.ci;c.score++;c.lastT=G.t;n++;
  }
  return n;
 },
 world(dt){
  const live=[];
  for(const c of players){
    const g=c.g,P=prm(c),inp=stubInp(g);
    g.cd=Math.max(0,g.cd-dt);
    walkMove(g,inp,dt,250*Math.pow(P.aid,.4));
    if(PAINT.paint(c,g.x,g.y,58*P.win)&&c.human&&Math.random()<.3)beep(300+Math.random()*200,.02);
    if(inp.ok>0&&g.cd<=0){PAINT.paint(c,g.x,g.y,175);g.cd=6;burst(g.x,g.y,c.color,22,320);G.shake=Math.max(G.shake,.4);if(c.human)beep(260,.15);}
    inp.ok=0;live.push(c);
  }
  softPush(live,60);
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);g.aiT-=dt;
  if(g.aiT<=0){
    g.aiT=.35+(1-c.skill)*.5;let bs=1e9;
    for(let i=0;i<14;i++){const k=Math.floor(rand()*144),tx=(k%16)*100+50,ty=Math.floor(k/16)*100+50,sc=Math.hypot(tx-g.x,ty-g.y)+(G.tiles[k]===c.ci?600:0);if(sc<bs){bs=sc;g.tx=tx;g.ty=ty;}}
    if(g.cd<=0){let n=0;for(let r=0;r<9;r++)for(let cc=0;cc<16;cc++)if(Math.hypot(cc*100+50-g.x,r*100+50-g.y)<=175&&G.tiles[r*16+cc]!==c.ci)n++;g.bomb=n>=6;}
  }
  const dx=g.tx-g.x,dy=g.ty-g.y,m=Math.hypot(dx,dy)||1;o.mx=dx/m;o.my=dy/m;
  if(g.bomb&&g.cd<=0){o.ok=1;g.bomb=false;}
  return o;
 },
 progress(c){return c.score*SCORE_UNIT/6;},
 status(c){return c.score+(c.score===1?' tile':' tiles');},
 resultText(c){return c.score+(c.score===1?' tile':' tiles');},
 drawShared(b){
  const v=arenaView(b),s=v.s;
  drawBackdrop(b.x,b.y,b.w,b.h);
  for(let r=0;r<9;r++)for(let cc=0;cc<16;cc++){
    const o=G.tiles[r*16+cc];
    ctx.fillStyle=o>=0?COLORS[o%8]:((r+cc)%2?'#1c2a50':'#17223f');
    if(o>=0)ctx.globalAlpha=.88;
    ctx.fillRect(v.ox+cc*100*s,v.oy+r*100*s,100*s+.5,100*s+.5);ctx.globalAlpha=1;
  }
  ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1;
  for(let k=0;k<=16;k++){ctx.beginPath();ctx.moveTo(v.ox+k*100*s,v.oy);ctx.lineTo(v.ox+k*100*s,v.oy+AH*s);ctx.stroke();}
  for(let k=0;k<=9;k++){ctx.beginPath();ctx.moveTo(v.ox,v.oy+k*100*s);ctx.lineTo(v.ox+AW*s,v.oy+k*100*s);ctx.stroke();}
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){
    const g=c.g;
    if(g.cd<=0){ctx.strokeStyle='#fff';ctx.globalAlpha=.4+.4*Math.sin(animClock*8);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(v.ox+g.x*s,v.oy+g.y*s,34*s,12*s,0,0,7);ctx.stroke();ctx.globalAlpha=1;}
    arenaRobot(c,v,walkPose(g));
  }
  drawFxWorld(v);
 }};

/* ---- 9. BATTERY RUSH: grab batteries, bank them at your base, bump rivals to make them drop theirs ---- */
const RUSH={id:'rush',name:'Battery Rush',
 shared:true,
 blurb:'Grab batteries (gold = 3) and carry up to three back to your corner base to score. Press the big button to DASH into a rival and make them drop everything!',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 BASES:[{x:0,y:0},{x:1340,y:0},{x:0,y:640},{x:1340,y:640},{x:670,y:0},{x:670,y:640},{x:0,y:320},{x:1340,y:320}],   // 8 slots, ready for more than 4 controllers
 plan(R,v){G.batts=[];G.nextSpawn=.6;return null;},
 init(c){
  const i=players.indexOf(c)%8,B=RUSH.BASES[i];
  return {x:B.x+130,y:B.y+130,vx:0,vy:0,face:1,base:B,carry:[],cd:0,dash:0,stun:0,in:{mx:0,my:0,ok:0},aiT:0,tx:800,ty:450};
 },
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  G.nextSpawn-=dt;
  if(G.nextSpawn<=0&&G.batts.length<8){
    G.batts.push({x:340+Math.random()*920,y:90+Math.random()*720,v:Math.random()<.2?3:1,ign:null,ignT:0});G.nextSpawn=1.1;
  }
  for(const b of G.batts)b.ignT=Math.max(0,b.ignT-dt);
  const live=[];
  for(const c of players){
    const g=c.g,P=prm(c),inp=stubInp(g);
    g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);g.stun=Math.max(0,g.stun-dt);
    if(g.stun<=0)walkMove(g,inp,dt,(g.dash>0?520:240)*Math.pow(P.aid,.4)*(1-.06*g.carry.length));
    else{g.vx*=.9;g.vy*=.9;}
    if(inp.ok>0&&g.cd<=0&&g.stun<=0){
      let [dx,dy]=dirOf(inp);if(!dx&&!dy){dx=g.face;dy=0;}const m=Math.hypot(dx,dy)||1;
      g.vx=dx/m*520;g.vy=dy/m*520;g.dash=.25;g.cd=1.4;burst(g.x,g.y,'#fff',6,140);if(c.human)beep(520,.06);
    }
    inp.ok=0;
    for(let i=G.batts.length-1;i>=0;i--){   // pick up
      const b=G.batts[i];
      if(g.stun>0||g.carry.length>=3||(b.ign===c&&b.ignT>0))continue;
      if(Math.hypot(b.x-g.x,b.y-g.y)<46*P.win){g.carry.push(b.v);G.batts.splice(i,1);if(c.human)beep(700,.04);}
    }
    if(g.carry.length&&g.x>g.base.x&&g.x<g.base.x+260&&g.y>g.base.y&&g.y<g.base.y+260){   // bank
      const sum=g.carry.reduce((a,b)=>a+b,0);c.score+=sum;c.lastT=G.t;popAt(g.x,g.y,'+'+sum,c.color);burst(g.x,g.y,'#ffe66d',14,260);g.carry=[];if(c.human)beep(880,.15);
    }
    live.push(c);
  }
  for(const c of live){   // dash hits a carrier: they drop everything
    const g=c.g;if(g.dash<=0)continue;
    for(const q of live){
      if(q===c||q.g.stun>0||!q.g.carry.length||Math.hypot(q.g.x-g.x,q.g.y-g.y)>66)continue;
      const prot=prm(q).pen===0&&Math.random()<.5;   // Tiny robots sometimes keep one
      for(const v of q.g.carry.splice(prot?1:0))G.batts.push({x:q.g.x+(Math.random()-.5)*120,y:q.g.y+(Math.random()-.5)*120,v,ign:q,ignT:1.2});
      q.g.stun=.6;q.g.vx=g.vx*.6;q.g.vy=g.vy*.6;popAt(q.g.x,q.g.y,'DROP!','#ffffff');G.shake=Math.max(G.shake,.5);burst(q.g.x,q.g.y,'#ffe66d',12,260);if(q.human)beep(160,.2);
    }
  }
  softPush(live,60);
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);if(g.stun>0)return o;
  g.aiT-=dt;
  if(g.aiT<=0){
    g.aiT=.3+(1-c.skill)*.5;const home=g.carry.length>=3||(g.carry.length>0&&(!G.batts.length||G.t>G.len-6||g.carry.length>=2&&rand()<.5));
    if(home){g.tx=g.base.x+130;g.ty=g.base.y+130;}
    else{let bs=1e9;for(const b of G.batts){const sc=Math.hypot(b.x-g.x,b.y-g.y)-b.v*70;if(sc<bs){bs=sc;g.tx=b.x;g.ty=b.y;}}if(bs===1e9){g.tx=800;g.ty=450;}}
  }
  const dx=g.tx-g.x,dy=g.ty-g.y,m=Math.hypot(dx,dy)||1;o.mx=dx/m;o.my=dy/m;
  if(g.cd<=0)for(const q of players){if(q===c||!q.g.carry.length)continue;const d=Math.hypot(q.g.x-g.x,q.g.y-g.y);if(d<130&&(q.g.carry.length>=2||rand()<.3)&&rand()<.1*c.skill){o.ok=1;o.mx=(q.g.x-g.x)/d;o.my=(q.g.y-g.y)/d;break;}}
  return o;
 },
 progress(c){return c.score*SCORE_UNIT;},
 status(c){return c.score+(c.score===1?' battery':' batteries');},
 resultText(c){return c.score+(c.score===1?' battery':' batteries');},
 drawShared(b){
  const v=arenaView(b),s=v.s;
  drawBackdrop(b.x,b.y,b.w,b.h);
  if(artOK('floor_metal'))arenaFloor(b,v);else{ctx.fillStyle='rgba(23,34,63,.9)';ctx.fillRect(v.ox,v.oy,AW*s,AH*s);}
  ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=1;
  for(let k=0;k<=16;k++){ctx.beginPath();ctx.moveTo(v.ox+k*100*s,v.oy);ctx.lineTo(v.ox+k*100*s,v.oy+AH*s);ctx.stroke();}
  for(let k=0;k<=9;k++){ctx.beginPath();ctx.moveTo(v.ox,v.oy+k*100*s);ctx.lineTo(v.ox+AW*s,v.oy+k*100*s);ctx.stroke();}
  players.forEach((c)=>{const B=c.g.base;ctx.fillStyle=c.color;ctx.globalAlpha=.28;ctx.fillRect(v.ox+B.x*s,v.oy+B.y*s,260*s,260*s);ctx.globalAlpha=.9;ctx.strokeStyle=c.color;ctx.lineWidth=Math.max(2,4*s);ctx.strokeRect(v.ox+B.x*s,v.oy+B.y*s,260*s,260*s);ctx.globalAlpha=1;});
  const batt=(x,y,val,sc)=>{const w=26*sc,h=40*sc;if(val>1)glow(x,y,h*.9,'#ffd23f',.35);if(artAt('prop_battery_small',val>1?1:0,x,y,h*2.2))return;rrect(x-w/2,y-h/2,w,h,5*sc,val>1?'#ffd23f':'#7dff9b','#19131c',2.5);ctx.fillStyle='#19131c';ctx.fillRect(x-w*.22,y-h/2-4*sc,w*.44,4*sc);txt('\u26A1',x,y+h*.2,h*.55,'rgba(16,21,28,.7)','center',false);};
  for(const bt of G.batts)batt(v.ox+bt.x*s,v.oy+bt.y*s+Math.sin(animClock*4+bt.x)*3*s,bt.v,s*1.1);
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){
    const g=c.g;arenaRobot(c,v,g.stun>0?'dizzy':g.dash>0?'power':walkPose(g));
    g.carry.forEach((val,i)=>batt(v.ox+g.x*s+(i-(g.carry.length-1)/2)*30*s,v.oy+g.y*s-150*s,val,s*.8));
  }
  drawFxWorld(v);
 }};


/* ===== MORE ARENA GAMES ===== */
const TEAMCOL=['#4cc9f0','#ffd23f'];   // team rings for the team games
function teamRing(c,v){const g=c.g;ctx.strokeStyle=TEAMCOL[c.team%2];ctx.lineWidth=Math.max(2,4*v.s);ctx.beginPath();ctx.ellipse(v.ox+g.x*v.s,v.oy+g.y*v.s,36*v.s,13*v.s,0,0,7);ctx.stroke();}
function ringPos(i,n,rx,ry){const a=i/Math.max(1,n)*Math.PI*2-Math.PI/2;return [800+Math.cos(a)*rx,450+Math.sin(a)*ry];}
function aiGo(o,g,tx,ty){const dx=tx-g.x,dy=ty-g.y,m=Math.hypot(dx,dy)||1;o.mx=dx/m;o.my=dy/m;}
function distSeg(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy||1,t=clamp(((px-x1)*dx+(py-y1)*dy)/l2,0,1);return Math.hypot(px-(x1+dx*t),py-(y1+dy*t));}
function arenaFloor(b,v,col,key){drawBackdrop(b.x,b.y,b.w,b.h);
  if(artOK(key||'floor_metal')){artCover(key||'floor_metal',v.ox,v.oy,AW*v.s,AH*v.s,key==='floor_ice'?0:.1);ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=Math.max(2,4*v.s);ctx.strokeRect(v.ox,v.oy,AW*v.s,AH*v.s);return;}   // art floor
  ctx.fillStyle=col||'rgba(23,34,63,.92)';ctx.fillRect(v.ox,v.oy,AW*v.s,AH*v.s);ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=1;
  for(let k=0;k<=16;k++){ctx.beginPath();ctx.moveTo(v.ox+k*100*v.s,v.oy);ctx.lineTo(v.ox+k*100*v.s,v.oy+AH*v.s);ctx.stroke();}
  for(let k=0;k<=9;k++){ctx.beginPath();ctx.moveTo(v.ox,v.oy+k*100*v.s);ctx.lineTo(v.ox+AW*v.s,v.oy+k*100*v.s);ctx.stroke();}}
function walkers(c,v,pose,extra){ /* draws every robot sorted by depth */ }

/* ---- 10. GOAL BASH: four goals, one ball ---- */
const GOAL={id:'goal',name:'Goal Bash',shared:true,
 blurb:'Defend your goal! Keep the ball out of it and smack it into everybody else\'s. Every goal against you costs a life; at zero your goal closes. The big button is a power kick.',
 lens:[{n:'45 seconds',v:45},{n:'60 seconds',v:60},{n:'90 seconds',v:90}],lenDef:1,
 GC:[[0,450,1,0],[1600,450,-1,0],[800,0,0,1],[800,900,0,-1]],   // goal centre x,y and the direction pointing into the field
 plan(R,v){G.ball={x:800,y:450,vx:0,vy:0,serve:1.4};return null;},
 init(c){const i=players.indexOf(c)%4,s=GOAL.GC[i];c.score=8;c.elimT=0;return {x:s[0]+s[2]*240+(s[2]?0:0),y:s[1]+s[3]*240,vx:0,vy:0,face:1,cd:0,kick:0,in:{mx:0,my:0,ok:0},aiT:0,tx:800,ty:450};},
 step(c,inp,dt,P){c.g.in=inp;},
 open(i){const c=players[i];return !!c&&i<4&&c.score>0;},
 isOver(){return players.length>1&&players.filter(c=>c.score>0).length<=1;},
 rank(a,b){return b.score-a.score||b.elimT-a.elimT||a.ci-b.ci;},
 world(dt){
  const B=G.ball,live=[];
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.kick=Math.max(0,g.kick-dt);
   walkMove(g,inp,dt,270*Math.pow(P.aid,.4));
   if(inp.ok>0&&g.cd<=0){g.kick=.22;g.cd=1.1;burst(g.x,g.y,'#fff',6,160);if(c.human)beep(420,.05);}
   inp.ok=0;live.push(c);}
  softPush(live,62);
  if(B.serve>0){B.serve-=dt;if(B.serve<=0){const a=Math.random()*6.283;B.vx=Math.cos(a)*400;B.vy=Math.sin(a)*400;}return;}
  B.x+=B.vx*dt;B.y+=B.vy*dt;
  for(const c of live){const g=c.g,P=prm(c),dx=B.x-g.x,dy=B.y-g.y,d=Math.hypot(dx,dy)||.01,rr=58+10*(P.win-1);
   if(d<rr){const nx=dx/d,ny=dy/d;B.x=g.x+nx*rr;B.y=g.y+ny*rr;const vn=B.vx*nx+B.vy*ny;if(vn<0){B.vx-=2*vn*nx;B.vy-=2*vn*ny;}
    B.vx+=g.vx*.9+nx*60;B.vy+=g.vy*.9+ny*60;if(g.kick>0){B.vx+=nx*560*P.aid;B.vy+=ny*560*P.aid;G.shake=Math.max(G.shake,.3);}
    burst(B.x,B.y,'#ffe66d',4,140);if(c.human)beep(300,.03);}}
  const sp=Math.hypot(B.vx,B.vy);if(sp>950){B.vx*=950/sp;B.vy*=950/sp;}else if(sp<260&&sp>0){B.vx*=260/sp;B.vy*=260/sp;}
  const goal=(i)=>{const c=players[i];c.score--;G.shake=1;burst(B.x,B.y,c.color,24,380);popAt(Math.min(1500,Math.max(100,B.x)),Math.min(800,Math.max(100,B.y)),c.score>0?'GOAL! '+c.score+' left':'GOAL CLOSED',c.color);
    if(c.human)beep(150,.3);if(c.score<=0){c.elimT=G.t;}B.x=800;B.y=450;B.vx=B.vy=0;B.serve=1.2;};
  if(B.x<24){if(GOAL.open(0)&&B.y>300&&B.y<600){if(B.x<-20)goal(0);}else{B.x=24;B.vx=Math.abs(B.vx);}}
  if(B.x>AW-24){if(GOAL.open(1)&&B.y>300&&B.y<600){if(B.x>AW+20)goal(1);}else{B.x=AW-24;B.vx=-Math.abs(B.vx);}}
  if(B.y<24){if(GOAL.open(2)&&B.x>600&&B.x<1000){if(B.y<-20)goal(2);}else{B.y=24;B.vy=Math.abs(B.vy);}}
  if(B.y>AH-24){if(GOAL.open(3)&&B.x>600&&B.x<1000){if(B.y>AH+20)goal(3);}else{B.y=AH-24;B.vy=-Math.abs(B.vy);}}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),B=G.ball,s=GOAL.GC[players.indexOf(c)%4];g.aiT-=dt;
  if(g.aiT<=0){g.aiT=.1+(1-c.skill)*.25;const dB=Math.hypot(B.x-g.x,B.y-g.y),dG=Math.hypot(B.x-s[0],B.y-s[1]);
   if(dB<330&&dG<650){g.tx=B.x-B.vx*.15;g.ty=B.y-B.vy*.15;g.atk=true;}
   else{const gx=B.x-s[0],gy=B.y-s[1],m=Math.hypot(gx,gy)||1;g.tx=s[0]+gx/m*210;g.ty=s[1]+gy/m*210;g.atk=false;}}
  aiGo(o,g,g.tx,g.ty);
  if(g.atk&&g.cd<=0&&Math.hypot(B.x-g.x,B.y-g.y)<95&&rand()<.2)o.ok=1;
  return o;},
 progress(c){return c.score*SCORE_UNIT;},
 status(c){return c.score+(c.score===1?' life':' lives');},
 resultText(c){return c.score+(c.score===1?' life':' lives');},
 drawShared(b){
  const v=arenaView(b),s=v.s;arenaFloor(b,v,'rgba(24,52,60,.92)','floor_goal');
  ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(v.ox+800*s,v.oy+450*s,120*s,0,7);ctx.stroke();
  const mouth=[[0,300,14,300],[AW-14,300,14,300],[600,0,400,14],[600,AH-14,400,14]];
  mouth.forEach((m,i)=>{const c=players[i],open=GOAL.open(i);ctx.fillStyle=c?(open?c.color:'#2a2f40'):'#2a2f40';ctx.globalAlpha=open?.95:.6;ctx.fillRect(v.ox+m[0]*s,v.oy+m[1]*s,m[2]*s,m[3]*s);ctx.globalAlpha=1;
   if(open){glow(v.ox+(m[0]+m[2]/2)*s,v.oy+(m[1]+m[3]/2)*s,80*s,c.color,.18);}
   if(c){for(let k=0;k<c.score;k++){const gc=GOAL.GC[i],px=v.ox+(gc[0]+gc[2]*40+(gc[2]?0:(k-3.5)*26))*s,py=v.oy+(gc[1]+gc[3]*40+(gc[2]?(k-3.5)*26:0))*s;ctx.fillStyle=c.color;ctx.beginPath();ctx.arc(px,py,Math.max(3,8*s),0,7);ctx.fill();}}});
  const B=G.ball;glow(v.ox+B.x*s,v.oy+B.y*s,40*s,'#fff6b0',.35);if(!(artCell('prop_ball',0,v.ox+B.x*s-31*s,v.oy+B.y*s-31*s,62*s,62*s,{rot:(B.x+B.y)*.025}))){ctx.fillStyle='#fff';ctx.strokeStyle='#19131c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(v.ox+B.x*s,v.oy+B.y*s,24*s,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#19131c';ctx.beginPath();ctx.arc(v.ox+B.x*s,v.oy+B.y*s,8*s,0,7);ctx.fill();}
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;arenaRobot(c,v,g.kick>0?'power':walkPose(g));}
  drawFxWorld(v);
 }};

/* ---- 11. HOT BOLT: bomb tag ---- */
const HOT={id:'hot',name:'Hot Bolt',shared:true,
 blurb:'One robot is carrying a ticking bomb! Bump into someone to pass it on. If it explodes in your hands you are stunned, and everybody else scores. The big button dashes.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R,v){G.bomb={holder:null,prev:null,fuse:7,imm:0,assign:1.2,n:0};return null;},
 init(c){const p=ringPos(players.indexOf(c),players.length,330,200);return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,dash:0,stun:0,in:{mx:0,my:0,ok:0},aiT:0,tx:800,ty:450};},
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  const K=G.bomb;K.imm=Math.max(0,K.imm-dt);
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);g.stun=Math.max(0,g.stun-dt);
   if(g.stun<=0){walkMove(g,inp,dt,(g.dash>0?520:255)*(K.holder===c?1.12:1)*Math.pow(P.aid,.4));
    if(inp.ok>0&&g.cd<=0){let [dx,dy]=dirOf(inp);if(!dx&&!dy){dx=g.face;dy=0;}const m=Math.hypot(dx,dy)||1;g.vx=dx/m*520;g.vy=dy/m*520;g.dash=.22;g.cd=1.8;burst(g.x,g.y,'#fff',6,140);if(c.human)beep(520,.05);}}
   else{g.vx*=.9;g.vy*=.9;}
   inp.ok=0;}
  softPush(players.filter(c=>c.g.stun<=0),58);
  if(!K.holder){K.assign-=dt;if(K.assign<=0){const cand=players.filter(c=>c!==K.prev&&c.g.stun<=0);const pick=cand[Math.floor(Math.random()*cand.length)]||players[0];K.holder=pick;K.fuse=Math.max(3.5,7-.5*K.n);K.imm=.8;}return;}
  const h=K.holder;K.fuse-=dt;
  if(K.imm<=0)for(const q of players){if(q===h||q.g.stun>0)continue;if(Math.hypot(q.g.x-h.g.x,q.g.y-h.g.y)<(60+14*(prm(h).win-1))){K.prev=h;K.holder=q;K.imm=.7;burst((q.g.x+h.g.x)/2,(q.g.y+h.g.y)/2,'#ffb347',10,200);if(q.human||h.human)beep(700,.08);break;}}
  if(K.fuse<=0){const hh=K.holder;G.shake=1;burst(hh.g.x,hh.g.y,'#ffb347',40,480);popAt(hh.g.x,hh.g.y,'BOOM!','#ffb347');
   for(const q of players)if(q!==hh){q.score++;q.lastT=G.t;}
   hh.g.stun=1.8;if(hh.human)beep(110,.5);K.prev=hh;K.holder=null;K.assign=1.4;K.n++;}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),K=G.bomb;if(g.stun>0)return o;
  if(K.holder===c){let best=null,bd=1e9;for(const q of players){if(q===c||q.g.stun>0)continue;const d=Math.hypot(q.g.x-g.x,q.g.y-g.y);if(d<bd){bd=d;best=q;}}
   if(best){aiGo(o,g,best.g.x,best.g.y);if(bd<150&&g.cd<=0&&rand()<.1)o.ok=1;}}
  else if(K.holder){const h=K.holder.g;let dx=g.x-h.x,dy=g.y-h.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
   if(g.x<160)dx+=1;if(g.x>AW-160)dx-=1;if(g.y<150)dy+=1;if(g.y>AH-120)dy-=1;
   const m=Math.hypot(dx,dy)||1;o.mx=dx/m;o.my=dy/m;if(d<130&&g.cd<=0&&rand()<.08*c.skill)o.ok=1;}
  else aiGo(o,g,800,450);
  return o;},
 progress(c){return c.score*SCORE_UNIT;},
 status(c){return c.score+(c.score===1?' survived':' survived');},
 resultText(c){return c.score+' survived';},
 drawShared(b){
  const v=arenaView(b),s=v.s,K=G.bomb;arenaFloor(b,v,'rgba(45,32,50,.92)');
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;arenaRobot(c,v,g.stun>0?'zap':g.dash>0?'power':walkPose(g));}
  if(K.holder){const g=K.holder.g,x=v.ox+g.x*s,y=v.oy+(g.y-165)*s,r=26*s,fl=K.fuse<2.5&&Math.floor(animClock*(K.fuse<1.2?14:7))%2;
   glow(x,y,r*2.2,fl?'#ff6b6b':'#ffb347',.35);if(!(artAt('prop_bomb',K.fuse>2.5?0:K.fuse>1.5?1:K.fuse>.8?2:3,x,y-r*.1,r*3.2))){ctx.fillStyle='#232338';ctx.strokeStyle='#19131c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
   ctx.strokeStyle='#cfcfcf';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+r*.3,y-r*.9);ctx.quadraticCurveTo(x+r*.8,y-r*1.5,x+r*1.1,y-r*1.2);ctx.stroke();
   ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.arc(x+r*1.1,y-r*1.2,Math.max(2,r*.22+Math.sin(animClock*30)),0,7);ctx.fill();}
   txt(String(Math.ceil(K.fuse)),x,y+r*.4,r*1.1,'#fff','center');
   ctx.strokeStyle='#ffb347';ctx.lineWidth=Math.max(2,4*s);ctx.globalAlpha=.5+.4*Math.sin(animClock*10);ctx.beginPath();ctx.ellipse(v.ox+g.x*s,v.oy+g.y*s,42*s,15*s,0,0,7);ctx.stroke();ctx.globalAlpha=1;}
  drawFxWorld(v);
 }};

/* ---- 12. LASER LOCKDOWN: dodge the beams ---- */
const LASER={id:'laser',name:'Laser Lockdown',shared:true,
 blurb:'Sweeping lasers and falling junk! Stay alive as long as you can. Get zapped and you are out for a moment, so the longest survivor wins. The big button makes you JUMP right over a beam or a falling crate: a ring shows when your jump is ready again.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R,v){G.junk=[];G.junkT=1.6;return null;},
 init(c){const p=ringPos(players.indexOf(c),players.length,300,180);return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,dash:0,jmp:0,jmpD:.7,inv:0,down:0,alive:0,in:{mx:0,my:0,ok:0},aiT:0,dir:[0,0]};},
 step(c,inp,dt,P){c.g.in=inp;},
 beams(t){const a=.7*t+.01*t*t,l=[a,a+Math.PI];if(t>14)l.push(1-a*.6);return l;},
 hitAt(x,y,t,r){for(const a of LASER.beams(t))if(distSeg(x,y,800,450,800+Math.cos(a)*900,450+Math.sin(a)*900)<r)return true;return false;},
 zap(c){const g=c.g;g.down=2.2;g.vx=g.vy=0;G.shake=Math.max(G.shake,.6);burst(g.x,g.y,'#fff6b0',16,300);popAt(g.x,g.y,'ZAP!','#fff6b0');if(c.human)beep(140,.3);},
 world(dt){
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);g.inv=Math.max(0,g.inv-dt);if(g.jmp>0){g.jmp=Math.max(0,g.jmp-dt);if(g.jmp<=0)g.inv=Math.max(g.inv,.2);}
   if(g.down>0){g.down-=dt;g.jmp=0;if(g.down<=0)g.inv=1.5;inp.ok=0;continue;}
   g.alive+=dt;c.score=Math.floor(g.alive);
   walkMove(g,inp,dt,(g.jmp>0?330:265)*Math.pow(P.aid,.4));
   if(inp.ok>0&&g.cd<=0&&g.jmp<=0){g.jmpD=.7*Math.pow(P.win,.5);g.jmp=g.jmpD;g.cd=g.jmpD+.7;burst(g.x,g.y,'#fff',8,160);if(c.human)beep(520,.05);}   // a real hop: about 0.7 s in the air (longer on the easy levels), safe from beams and crates the whole time, ready again 0.7 s after landing
   inp.ok=0;
   if(g.inv<=0&&g.jmp<=0&&LASER.hitAt(g.x,g.y,G.t,34/Math.sqrt(P.win)))LASER.zap(c);}
  G.junkT-=dt;
  if(G.junkT<=0){const live=players.filter(c=>c.g.down<=0),t=live[Math.floor(Math.random()*live.length)];if(t)G.junk.push({x:clamp(t.g.x+(Math.random()-.5)*240,80,AW-80),y:clamp(t.g.y+(Math.random()-.5)*240,80,AH-80),t:0});G.junkT=Math.max(.55,1.4-G.t*.015);}
  for(const j of G.junk){j.t+=dt;if(j.t>=.9&&!j.hit){j.hit=1;burst(j.x,j.y,'#cfd8e8',14,300);G.shake=Math.max(G.shake,.3);for(const c of players)if(c.g.down<=0&&c.g.inv<=0&&c.g.jmp<=0&&Math.hypot(c.g.x-j.x,c.g.y-j.y)<80/Math.sqrt(prm(c).win))LASER.zap(c);}}
  G.junk=G.junk.filter(j=>j.t<1.2);
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);if(g.down>0)return o;g.aiT-=dt;
  if(g.aiT<=0){g.aiT=.06+(1-c.skill)*.25;let bs=1e9,bd=[0,0];
   for(let k=-1;k<8;k++){const d=k<0?[0,0]:[Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)];let pen=0;
    for(const tau of [.15,.3,.45]){const x=g.x+d[0]*265*tau,y=g.y+d[1]*265*tau;if(x<40||x>AW-40||y<60||y>AH-40)pen+=40;if(LASER.hitAt(x,y,G.t+tau,70))pen+=100;
     for(const j of G.junk)if(j.t+tau>.6&&j.t<1&&Math.hypot(x-j.x,y-j.y)<120)pen+=100;}
    pen+=Math.abs(Math.hypot(g.x-800,g.y-450)-320)*.02+(k<0?1:0);if(pen<bs){bs=pen;bd=d;}}
   g.dir=bd;g.danger=LASER.hitAt(g.x,g.y,G.t+.08,60);}
  o.mx=g.dir[0];o.my=g.dir[1];if(g.danger&&g.cd<=0&&rand()<.5){o.ok=1;}
  return o;},
 progress(c){return (c.g?c.g.alive:0)*SCORE_UNIT/5;},
 status(c){return c.score+' s alive';},resultText(c){return c.score+' s alive';},
 drawShared(b){
  const v=arenaView(b),s=v.s;arenaFloor(b,v,'rgba(20,26,48,.95)');
  for(const j of G.junk){const k=clamp(j.t/.9,0,1);ctx.strokeStyle=k>.7?'#ff6b6b':'#ffe66d';ctx.lineWidth=Math.max(2,4*s);ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(v.ox+j.x*s,v.oy+j.y*s,80*s*(1.15-.15*k),0,7);ctx.stroke();ctx.globalAlpha=.18+.3*k;ctx.fillStyle='#ff6b6b';ctx.beginPath();ctx.arc(v.ox+j.x*s,v.oy+j.y*s,80*s,0,7);ctx.fill();ctx.globalAlpha=1;}
  const cols=['#4cc9f0','#ff4fd8','#7dff9b'];LASER.beams(G.t).forEach((a,i)=>{const x2=v.ox+(800+Math.cos(a)*900)*s,y2=v.oy+(450+Math.sin(a)*900)*s;ctx.save();ctx.lineCap='round';ctx.strokeStyle=cols[i%3];ctx.globalAlpha=.25;ctx.lineWidth=34*s;ctx.beginPath();ctx.moveTo(v.ox+800*s,v.oy+450*s);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=10*s;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=3*s;ctx.stroke();ctx.restore();});
  if(!(artAt('prop_laser',0,v.ox+800*s,v.oy+450*s,104*s))){ctx.fillStyle='#8895a6';ctx.strokeStyle='#19131c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(v.ox+800*s,v.oy+450*s,36*s,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#4cc9f0';ctx.beginPath();ctx.arc(v.ox+800*s,v.oy+450*s,14*s,0,7);ctx.fill();}
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;ctx.save();if(g.down>0)ctx.globalAlpha=.4;else if(g.inv>0&&Math.floor(animClock*10)%2)ctx.globalAlpha=.6;const lift=g.jmp>0?Math.sin(Math.PI*(1-g.jmp/g.jmpD))*78:0;if(lift>0){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(v.ox+g.x*s,v.oy+g.y*s,34*s*(1-lift/220),11*s*(1-lift/220),0,0,7);ctx.fill();}
   arenaRobot(c,v,g.down>0?'zap':g.jmp>0?'cheer':walkPose(g),{lift});ctx.restore();
   if(g.down<=0&&g.cd>0&&g.jmp<=0){ctx.save();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=Math.max(3,5*s);ctx.beginPath();ctx.arc(v.ox+g.x*s,v.oy+g.y*s+4*s,42*s,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-Math.min(1,g.cd/.7)));ctx.stroke();ctx.restore();}}
  drawFxWorld(v);
 }};

/* ---- 13. TUG OF BOTS: teams push the crate into the other team's pit ---- */
const TUG={id:'tug',name:'Tug of Bots',shared:true,team:true,
 blurb:'Team game! The blue team stands left of the crate and pushes it right, the yellow team stands right and pushes it left. Walk into the crate together. The big button is a power shove. Crate in the pit scores.',
 lens:[{n:'45 seconds',v:45},{n:'60 seconds',v:60},{n:'90 seconds',v:90}],lenDef:1,
 plan(R,v){G.crate={x:800,v:0,freeze:0};return null;},
 init(c){const i=players.indexOf(c);c.team=i%2;const k=Math.floor(i/2);return {x:c.team?1150:450,y:330+k*240,vx:0,vy:0,face:c.team?-1:1,cd:0,dash:0,push:0,in:{mx:0,my:0,ok:0},aiT:0,tx:450,ty:450,slot:k};},
 step(c,inp,dt,P){c.g.in=inp;},
 rank(a,b){return b.score-a.score||b.g.push-a.g.push||a.ci-b.ci;},
 world(dt){
  const C=G.crate;C.freeze=Math.max(0,C.freeze-dt);let force=0;
  const size=[0,0];for(const c of players)size[c.team%2]++;
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);
   walkMove(g,inp,dt,(g.dash>0?420:240)*Math.pow(P.aid,.4));
   if(inp.ok>0&&g.cd<=0){g.dash=.3;g.cd=1.6;burst(g.x,g.y,'#fff',6,140);if(c.human)beep(420,.05);}
   inp.ok=0;
   const dx=C.x-g.x;
   if(Math.abs(dx)<92&&Math.abs(g.y-450)<150){   // body blocks, and pushing = moving into the crate
    if(Math.abs(dx)<62){g.x=C.x-Math.sign(dx||1)*62;}
    const dirIn=Math.sign(dx);if(dirIn*g.vx>55&&C.freeze<=0){const mult=(size[c.team%2]===1&&size[1-c.team%2]>1?1.6:1)*(g.dash>0?1.8:1)*Math.pow(P.aid,.3);force+=dirIn*mult;g.push+=dt;}}}
  softPush(players,58);
  const target=force*75;C.v+=(target-C.v)*Math.min(1,dt*4);C.x+=C.v*dt;
  if(C.x>=1330||C.x<=270){const win=C.x>=1330?0:1;for(const c of players)if(c.team%2===win){c.score++;c.lastT=G.t;}
   popAt(C.x>=1330?1350:250,450,'POINT!',TEAMCOL[win]);G.shake=.8;burst(C.x>=1330?1450:150,450,TEAMCOL[win],30,400);C.x=800;C.v=0;C.freeze=1.2;if(players.some(c=>c.human))beep(880,.2);}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),C=G.crate,side=c.team%2?1:-1;g.aiT-=dt;
  const px=C.x+side*100,py=450+(g.slot?1:-1)*55,near=Math.abs(g.x-px)<26&&Math.abs(g.y-py)<40;
  if(!near&&Math.abs(g.x-C.x)>88)aiGo(o,g,px,py);else{o.mx=-side;o.my=(py-g.y)*.02;}
  if(near&&g.cd<=0&&rand()<.01*c.skill)o.ok=1;
  return o;},
 progress(c){return c.score*SCORE_UNIT;},
 status(c){return 'team '+(c.team%2?'yellow':'blue')+'  '+c.score+' pts';},
 resultText(c){return c.score+' pts ('+(c.team%2?'yellow':'blue')+')';},
 drawShared(b){
  const v=arenaView(b),s=v.s,C=G.crate;arenaFloor(b,v);
  ctx.fillStyle=TEAMCOL[1];ctx.globalAlpha=.25;ctx.fillRect(v.ox,v.oy+300*s,270*s,300*s);ctx.fillStyle=TEAMCOL[0];ctx.fillRect(v.ox+1330*s,v.oy+300*s,270*s,300*s);ctx.globalAlpha=1;
  txt('YELLOW PIT',v.ox+135*s,v.oy+470*s,Math.max(10,28*s),TEAMCOL[1],'center');txt('BLUE PIT',v.ox+1465*s,v.oy+470*s,Math.max(10,28*s),TEAMCOL[0],'center');
  ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(v.ox+270*s,v.oy+320*s,1060*s,260*s);
  ctx.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<14;i++){const x=270+((i*80+animClock*C.v*.0)%1060);ctx.fillRect(v.ox+x*s,v.oy+445*s,40*s,10*s);}
  const cx=v.ox+C.x*s,cy=v.oy+450*s;if(!(artAt('prop_crate_tug',0,cx,cy,236*s))){ctx.fillStyle='#8895a6';ctx.strokeStyle='#19131c';ctx.lineWidth=Math.max(3,5*s);ctx.fillRect(cx-60*s,cy-110*s,120*s,220*s);ctx.strokeRect(cx-60*s,cy-110*s,120*s,220*s);
  ctx.fillStyle='#4a5a85';ctx.fillRect(cx-44*s,cy-94*s,88*s,188*s);}txt(C.v>5?'\u25B6':C.v<-5?'\u25C0':'\u25CF',cx,cy+20*s,Math.max(20,70*s),'#ffe66d','center',false);
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;teamRing(c,v);arenaRobot(c,v,g.dash>0?'power':walkPose(g));}
  drawFxWorld(v);
 }};

/* ---- 14. CROWN CHASE: hold the crown to score ---- */
const CROWN={id:'crown',name:'Crown Chase',shared:true,
 blurb:'Grab the crown and every second you wear it scores! Everybody else wants it: dash into the king to knock it off. The big button dashes.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R,v){G.crown={x:800,y:450,vx:0,vy:0,holder:null,ign:null,ignT:0};return null;},
 init(c){const p=ringPos(players.indexOf(c),players.length,420,240);return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,dash:0,stun:0,held:0,in:{mx:0,my:0,ok:0},aiT:0,tx:800,ty:450};},
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  const K=G.crown;K.ignT=Math.max(0,K.ignT-dt);
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);g.stun=Math.max(0,g.stun-dt);
   if(g.stun<=0){walkMove(g,inp,dt,(g.dash>0?540:250)*(K.holder===c?.9:1)*Math.pow(P.aid,.4));
    if(inp.ok>0&&g.cd<=0){let [dx,dy]=dirOf(inp);if(!dx&&!dy){dx=g.face;dy=0;}const m=Math.hypot(dx,dy)||1;g.vx=dx/m*540;g.vy=dy/m*540;g.dash=.25;g.cd=1.6;burst(g.x,g.y,'#fff',6,140);if(c.human)beep(520,.05);}}
   else{g.vx*=.9;g.vy*=.9;}
   inp.ok=0;}
  softPush(players,58);
  if(K.holder){const h=K.holder;h.g.held+=dt;h.score=Math.floor(h.g.held);h.lastT=G.t;K.x=h.g.x;K.y=h.g.y;
   for(const q of players){if(q===h||q.g.dash<=0)continue;if(Math.hypot(q.g.x-h.g.x,q.g.y-h.g.y)<68){const a=Math.atan2(h.g.y-q.g.y,h.g.x-q.g.x);K.holder=null;K.ign=h;K.ignT=1.3;K.vx=Math.cos(a)*420;K.vy=Math.sin(a)*420;h.g.stun=.5;popAt(h.g.x,h.g.y,'OFF!','#ffd23f');G.shake=.6;burst(h.g.x,h.g.y,'#ffd23f',16,300);if(h.human)beep(150,.2);break;}}}
  else{K.x+=K.vx*dt;K.y+=K.vy*dt;K.vx*=Math.exp(-2*dt);K.vy*=Math.exp(-2*dt);
   if(K.x<60||K.x>AW-60){K.vx*=-.7;K.x=clamp(K.x,60,AW-60);}if(K.y<60||K.y>AH-60){K.vy*=-.7;K.y=clamp(K.y,60,AH-60);}
   for(const c of players){if(c.g.stun>0||(K.ign===c&&K.ignT>0))continue;if(Math.hypot(c.g.x-K.x,c.g.y-K.y)<52*prm(c).win){K.holder=c;if(c.human)beep(880,.12);burst(K.x,K.y,'#ffd23f',10,200);break;}}}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),K=G.crown;if(g.stun>0)return o;
  if(!K.holder)aiGo(o,g,K.x,K.y);
  else if(K.holder===c){let dx=0,dy=0;for(const q of players){if(q===c)continue;const ex=g.x-q.g.x,ey=g.y-q.g.y,d=Math.hypot(ex,ey)||1;if(d<420){dx+=ex/d*(420-d)/420;dy+=ey/d*(420-d)/420;}}
   if(g.x<160)dx+=1;if(g.x>AW-160)dx-=1;if(g.y<150)dy+=1;if(g.y>AH-120)dy-=1;const m=Math.hypot(dx,dy);if(m>.05){o.mx=dx/m;o.my=dy/m;}else aiGo(o,g,800,450);}
  else{const h=K.holder.g;aiGo(o,g,h.x,h.y);if(Math.hypot(h.x-g.x,h.y-g.y)<150&&g.cd<=0&&rand()<.08*c.skill)o.ok=1;}
  return o;},
 progress(c){return c.score*SCORE_UNIT/3;},
 status(c){return c.score+' s crowned';},resultText(c){return c.score+' s crowned';},
 drawShared(b){
  const v=arenaView(b),s=v.s,K=G.crown;arenaFloor(b,v,'rgba(40,30,60,.92)');
  const crown=(x,y,r)=>{glow(x,y,r*2,'#ffd23f',.3);if(artAt('prop_crown',0,x,y-r*.1,r*2.9))return;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#19131c';ctx.lineWidth=Math.max(2,3*s);ctx.beginPath();ctx.moveTo(x-r,y+r*.7);ctx.lineTo(x-r,y-r*.3);ctx.lineTo(x-r*.5,y+r*.2);ctx.lineTo(x,y-r*.8);ctx.lineTo(x+r*.5,y+r*.2);ctx.lineTo(x+r,y-r*.3);ctx.lineTo(x+r,y+r*.7);ctx.closePath();ctx.fill();ctx.stroke();};
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;if(K.holder===c){ctx.strokeStyle='#ffd23f';ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.ellipse(v.ox+g.x*s,v.oy+g.y*s,42*s,15*s,0,0,7);ctx.stroke();}
   arenaRobot(c,v,g.stun>0?'dizzy':g.dash>0?'power':walkPose(g));}
  if(K.holder)crown(v.ox+K.holder.g.x*s,v.oy+(K.holder.g.y-128)*s,16*s);else crown(v.ox+K.x*s,v.oy+(K.y-20+Math.sin(animClock*5)*5)*s,20*s);
  drawFxWorld(v);
 }};

/* ---- 15. ICE RINK SLIDE: slippery floor, grab the energy cells ---- */
const ICE={id:'ice',name:'Ice Rink Slide',shared:true,
 blurb:'The floor is ice! Steer by sliding and grab the glowing energy cells. Bounce off the walls and pillars. The big button is the BRAKE (it recharges).',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 PILLARS:[{x:560,y:300,r:70},{x:1040,y:600,r:70},{x:800,y:450,r:55}],
 plan(R,v){G.cells=[];G.nextSpawn=.5;return null;},
 init(c){const p=ringPos(players.indexOf(c),players.length,560,300);return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,brake:0,in:{mx:0,my:0,ok:0},aiT:0,tx:800,ty:450};},
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  G.nextSpawn-=dt;
  if(G.nextSpawn<=0&&G.cells.length<7){for(let t=0;t<10;t++){const x=100+Math.random()*1400,y=100+Math.random()*700;if(ICE.PILLARS.every(p=>Math.hypot(p.x-x,p.y-y)>p.r+50)){G.cells.push({x,y});break;}}G.nextSpawn=.8;}
  const live=[];
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.brake=Math.max(0,g.brake-dt);
   const [mx,my]=dirOf(inp);g.vx+=mx*520*P.aid*dt;g.vy+=my*520*P.aid*dt;
   if(inp.ok>0&&g.cd<=0){g.brake=.6;g.cd=2;if(c.human)beep(200,.1);}
   inp.ok=0;const damp=Math.exp(-(g.brake>0?6:.45)*dt);g.vx*=damp;g.vy*=damp;
   const sp=Math.hypot(g.vx,g.vy);if(sp>560){g.vx*=560/sp;g.vy*=560/sp;}
   g.x+=g.vx*dt;g.y+=g.vy*dt;if(Math.abs(g.vx)>15)g.face=g.vx>0?1:-1;
   if(g.x<40){g.x=40;g.vx=Math.abs(g.vx)*.7;}if(g.x>AW-40){g.x=AW-40;g.vx=-Math.abs(g.vx)*.7;}if(g.y<60){g.y=60;g.vy=Math.abs(g.vy)*.7;}if(g.y>AH-30){g.y=AH-30;g.vy=-Math.abs(g.vy)*.7;}
   for(const p of ICE.PILLARS){const dx=g.x-p.x,dy=g.y-p.y,d=Math.hypot(dx,dy)||.01;if(d<p.r+30){const nx=dx/d,ny=dy/d;g.x=p.x+nx*(p.r+30);g.y=p.y+ny*(p.r+30);const vn=g.vx*nx+g.vy*ny;if(vn<0){g.vx-=1.7*vn*nx;g.vy-=1.7*vn*ny;burst(g.x,g.y,'#cfe8ff',4,120);}}}
   for(let i=G.cells.length-1;i>=0;i--){const q=G.cells[i];if(Math.hypot(q.x-g.x,q.y-g.y)<48*P.win){G.cells.splice(i,1);c.score++;c.lastT=G.t;popAt(g.x,g.y,'+1','#7fe8ff');burst(q.x,q.y,'#7fe8ff',8,220);if(c.human)beep(760,.05);}}
   live.push(c);}
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const A=live[i].g,B=live[j].g;let dx=B.x-A.x,dy=B.y-A.y;const d=Math.hypot(dx,dy)||.01;if(d<62){dx/=d;dy/=d;const ov=(62-d)/2;A.x-=dx*ov;A.y-=dy*ov;B.x+=dx*ov;B.y+=dy*ov;const vn=(B.vx-A.vx)*dx+(B.vy-A.vy)*dy;if(vn<0){A.vx+=dx*vn*.95;A.vy+=dy*vn*.95;B.vx-=dx*vn*.95;B.vy-=dy*vn*.95;G.shake=Math.max(G.shake,Math.min(.4,-vn/900));}}}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);g.aiT-=dt;
  if(g.aiT<=0){g.aiT=.12+(1-c.skill)*.3;let bs=1e9;for(const q of G.cells){const d=Math.hypot(q.x-g.x,q.y-g.y);if(d<bs){bs=d;g.tx=q.x;g.ty=q.y;}}if(bs===1e9){g.tx=800;g.ty=450;}}
  const ex=g.tx-g.x-g.vx*.9,ey=g.ty-g.y-g.vy*.9,m=Math.hypot(ex,ey)||1;o.mx=ex/m;o.my=ey/m;
  if(g.cd<=0&&Math.hypot(g.vx,g.vy)>280&&Math.hypot(g.tx-g.x,g.ty-g.y)<120&&rand()<.1)o.ok=1;
  return o;},
 progress(c){return c.score*SCORE_UNIT;},
 status(c){return c.score+(c.score===1?' cell':' cells');},resultText(c){return c.score+(c.score===1?' cell':' cells');},
 drawShared(b){
  const v=arenaView(b),s=v.s;arenaFloor(b,v,'rgba(130,190,230,.30)','floor_ice');
  ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=2;for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(v.ox+(150+k*260)*s,v.oy);ctx.lineTo(v.ox+(50+k*260)*s,v.oy+AH*s);ctx.stroke();}
  for(const p of ICE.PILLARS){if(artAt('prop_pillar',0,v.ox+p.x*s,v.oy+p.y*s,p.r*2.15*s))continue;ctx.fillStyle='#8895a6';ctx.strokeStyle='#19131c';ctx.lineWidth=Math.max(3,5*s);ctx.beginPath();ctx.arc(v.ox+p.x*s,v.oy+p.y*s,p.r*s,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#4cc9f0';ctx.beginPath();ctx.arc(v.ox+p.x*s,v.oy+p.y*s,p.r*s*.55,0,7);ctx.fill();}
  for(const q of G.cells){const x=v.ox+q.x*s,y=v.oy+q.y*s+Math.sin(animClock*4+q.x)*3*s;glow(x,y,34*s,'#7fe8ff',.4);if(artAt('prop_cell',0,x,y,62*s))continue;ctx.fillStyle='#7fe8ff';ctx.strokeStyle='#19131c';ctx.lineWidth=Math.max(2,3*s);ctx.beginPath();ctx.moveTo(x,y-20*s);ctx.lineTo(x+14*s,y);ctx.lineTo(x,y+20*s);ctx.lineTo(x-14*s,y);ctx.closePath();ctx.fill();ctx.stroke();}
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;arenaRobot(c,v,g.brake>0?'power':walkPose(g));}
  drawFxWorld(v);
 }};

/* ---- 16. ROCKET RELAY: team race, pass the baton ---- */
const RELAY={id:'relay',name:'Rocket Relay',shared:true,team:true,
 CPS:[[300,200],[1300,200],[1300,700],[300,700]],
 blurb:'Team race! Only the robot holding the baton can pass the four checkpoints, in order. The baton tires its carrier, so touch your team mate to hand it over for a fresh burst of speed. Laps score. The big button dashes.',
 lens:[{n:'45 seconds',v:45},{n:'60 seconds',v:60},{n:'90 seconds',v:90}],lenDef:1,
 plan(R,v){G.teams=[{cp:0,laps:0,holder:null,stam:1,imm:0},{cp:0,laps:0,holder:null,stam:1,imm:0}];return null;},
 init(c){const i=players.indexOf(c);c.team=i%2;const p=ringPos(i,players.length,260,150);return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,dash:0,stun:0,boost:0,cps:0,in:{mx:0,my:0,ok:0},aiT:0,tx:300,ty:200};},
 step(c,inp,dt,P){c.g.in=inp;},
 rank(a,b){return b.score-a.score||b.g.cps-a.g.cps||a.ci-b.ci;},
 world(dt){
  const T=G.teams,mem=[[],[]];for(const c of players)mem[c.team%2].push(c);
  for(let t=0;t<2;t++){const tm=T[t];if(mem[t].length&&!tm.holder)tm.holder=mem[t][0];tm.imm=Math.max(0,tm.imm-dt);if(tm.holder)tm.stam=Math.max(0,tm.stam-.16*dt);}
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g),tm=T[c.team%2],hold=tm.holder===c,solo=mem[c.team%2].length===1;
   g.cd=Math.max(0,g.cd-dt);g.dash=Math.max(0,g.dash-dt);g.stun=Math.max(0,g.stun-dt);g.boost=Math.max(0,g.boost-dt);
   if(g.stun<=0){const spd=250*(hold?(.7+.4*tm.stam)*(solo?1.25:1):.95)*(g.boost>0?1.3:1)*(g.dash>0?1.9:1)*Math.pow(P.aid,.4);walkMove(g,inp,dt,spd);
    if(inp.ok>0&&g.cd<=0){g.dash=.25;g.cd=2;burst(g.x,g.y,'#fff',6,140);if(c.human)beep(520,.05);}}
   else{g.vx*=.9;g.vy*=.9;}
   inp.ok=0;
   if(hold){const cp=RELAY.CPS[tm.cp];if(Math.hypot(g.x-cp[0],g.y-cp[1])<85){tm.cp++;g.cps++;burst(cp[0],cp[1],TEAMCOL[c.team%2],10,220);if(c.human)beep(660,.06);
     if(tm.cp>=4){tm.cp=0;tm.laps++;for(const q of mem[c.team%2]){q.score=tm.laps;q.lastT=G.t;}popAt(g.x,g.y,'LAP '+tm.laps+'!',TEAMCOL[c.team%2]);if(c.human)beep(990,.2);}}}}
  softPush(players,58);
  for(let t=0;t<2;t++){const tm=T[t],h=tm.holder;if(!h)continue;
   if(tm.imm<=0)for(const q of mem[t]){if(q===h||q.g.stun>0)continue;if(Math.hypot(q.g.x-h.g.x,q.g.y-h.g.y)<70*prm(h).win){tm.holder=q;tm.stam=1;tm.imm=.9;q.g.boost=1.5;burst((q.g.x+h.g.x)/2,(q.g.y+h.g.y)/2,TEAMCOL[t],12,240);if(q.human||h.human)beep(800,.1);break;}}
   for(const o of mem[1-t]){if(o.g.dash>0&&Math.hypot(o.g.x-h.g.x,o.g.y-h.g.y)<66&&h.g.stun<=0){h.g.stun=.6;tm.stam=Math.max(0,tm.stam-.15);popAt(h.g.x,h.g.y,'BUMP!','#fff');G.shake=.5;burst(h.g.x,h.g.y,'#fff',10,260);}}}
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),tm=G.teams[c.team%2];if(g.stun>0)return o;
  const mates=players.filter(q=>q!==c&&q.team%2===c.team%2),mate=mates[0];
  if(tm.holder===c){if(mate&&tm.stam<.45)aiGo(o,g,mate.g.x,mate.g.y);else{const cp=RELAY.CPS[tm.cp];aiGo(o,g,cp[0],cp[1]);}if(g.cd<=0&&rand()<.01)o.ok=1;}
  else if(tm.holder){const cp=RELAY.CPS[(tm.cp+1)%4],h=tm.holder.g;if(tm.stam<.55)aiGo(o,g,h.x,h.y);else aiGo(o,g,cp[0],cp[1]);}
  return o;},
 progress(c){return c.score*SCORE_UNIT*1.5+(c.g?c.g.cps*SCORE_UNIT*.3:0);},
 status(c){return 'team '+(c.team%2?'yellow':'blue')+'  '+c.score+(c.score===1?' lap':' laps');},
 resultText(c){return c.score+(c.score===1?' lap':' laps')+' ('+(c.team%2?'yellow':'blue')+')';},
 drawShared(b){
  const v=arenaView(b),s=v.s,T=G.teams;arenaFloor(b,v);
  ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=Math.max(3,26*s);ctx.lineJoin='round';ctx.beginPath();RELAY.CPS.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](v.ox+p[0]*s,v.oy+p[1]*s));ctx.closePath();ctx.stroke();
  RELAY.CPS.forEach((p,i)=>{const x=v.ox+p[0]*s,y=v.oy+p[1]*s;ctx.lineWidth=Math.max(2,5*s);[0,1].forEach(t=>{if(T[t]&&T[t].cp===i&&(players.some(c=>c.team%2===t))){ctx.strokeStyle=TEAMCOL[t];ctx.globalAlpha=.6+.3*Math.sin(animClock*8);ctx.beginPath();ctx.arc(x,y,(66+t*10)*s,0,7);ctx.stroke();ctx.globalAlpha=1;}});
   if(!artAt('prop_checkpoint',0,x,y,150*s)){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(x,y,60*s,0,7);ctx.stroke();}txt(String(i+1),x,y+10*s,Math.max(14,34*s),'rgba(255,255,255,.7)','center');});
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g,tm=T[c.team%2];teamRing(c,v);arenaRobot(c,v,g.stun>0?'dizzy':g.dash>0?'power':walkPose(g));
   if(tm.holder===c){const x=v.ox+g.x*s,y=v.oy+(g.y-150)*s;glow(x,y,26*s,TEAMCOL[c.team%2],.4);ctx.fillStyle='#e8eef7';ctx.strokeStyle='#19131c';ctx.lineWidth=Math.max(2,3*s);if(!artAt('prop_baton',0,x,y-4*s,66*s)){ctx.fillRect(x-7*s,y-22*s,14*s,36*s);ctx.strokeRect(x-7*s,y-22*s,14*s,36*s);};ctx.fillStyle=TEAMCOL[c.team%2];ctx.beginPath();ctx.moveTo(x-7*s,y-22*s);ctx.lineTo(x,y-38*s);ctx.lineTo(x+7*s,y-22*s);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x-24*s,y+20*s,48*s,7*s);ctx.fillStyle=tm.stam>.4?'#7dff9b':'#ffb347';ctx.fillRect(x-24*s,y+20*s,48*s*tm.stam,7*s);}}
  drawFxWorld(v);
 }};

/* ---- 17. MINE SWEEP: reveal the safe tiles, avoid the mines ---- */
const MINES={id:'mines',name:'Mine Sweep',shared:true,
 blurb:'Hidden mines under the floor! Drive over tiles to reveal them: safe ones score and show how many mines touch them. Hit a mine and you are zapped. The big button is a radar ping that shows mines nearby.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R,v){G.mines=[];G.mst=new Array(144).fill(0);G.own=new Array(144).fill(-1);G.pings=[];for(let k=0;k<144;k++)G.mines.push(R()<.14?1:0);return null;},
 init(c){const i=players.indexOf(c),p=ringPos(i,players.length,640,330);
  for(let r=0;r<9;r++)for(let cc=0;cc<16;cc++)if(Math.hypot(cc*100+50-p[0],r*100+50-p[1])<130)G.mines[r*16+cc]=0;   // safe start areas
  return {x:p[0],y:p[1],vx:0,vy:0,face:1,cd:0,stun:0,in:{mx:0,my:0,ok:0},aiT:0,tx:p[0],ty:p[1]};},
 step(c,inp,dt,P){c.g.in=inp;},
 adj(k){let n=0;const r=Math.floor(k/16),cc=k%16;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,c2=cc+dc;if(rr<0||rr>8||c2<0||c2>15)continue;n+=G.mines[rr*16+c2];}return n;},
 reveal(c,k,depth){
  if(G.mst[k]!==0)return;
  const g=c.g;
  if(G.mines[k]){G.mst[k]=2;const lose=pen(prm(c),2);c.score=Math.max(0,c.score-lose);g.stun=1.5;g.vx=g.vy=0;const x=(k%16)*100+50,y=Math.floor(k/16)*100+50;G.shake=.8;burst(x,y,'#ff9a3c',24,400);popAt(x,y,lose?'BOOM! -'+lose:'BOOM!','#ff9a3c');if(c.human)beep(110,.4);return;}
  G.mst[k]=1;G.own[k]=c.ci;c.score++;c.lastT=G.t;
  if(MINES.adj(k)===0&&!depth){const r=Math.floor(k/16),cc=k%16;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,c2=cc+dc;if((dr||dc)&&rr>=0&&rr<9&&c2>=0&&c2<16)MINES.reveal(c,rr*16+c2,1);}}   // a zero opens its neighbours (one level, so one step never reveals the whole board)
 },
 world(dt){
  for(const c of players){const g=c.g,P=prm(c),inp=stubInp(g);g.cd=Math.max(0,g.cd-dt);g.stun=Math.max(0,g.stun-dt);
   if(g.stun<=0){walkMove(g,inp,dt,235*Math.pow(P.aid,.4));MINES.reveal(c,Math.floor(g.y/100)*16+Math.floor(g.x/100));
    if(inp.ok>0&&g.cd<=0){g.cd=5;G.pings.push({x:g.x,y:g.y,t:0});if(c.human)beep(1000,.12);}}
   else{g.vx*=.9;g.vy*=.9;}
   inp.ok=0;}
  softPush(players,58);for(const p of G.pings)p.t+=dt;G.pings=G.pings.filter(p=>p.t<1.4);
 },
 known(){   // mines a careful player can deduce: a revealed number equal to its count of hidden neighbours
  const k=new Set();
  for(let i=0;i<144;i++){if(G.mst[i]!==1)continue;const n=MINES.adj(i);if(!n)continue;const r=Math.floor(i/16),cc=i%16,hid=[];
   for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,c2=cc+dc;if((dr||dc)&&rr>=0&&rr<9&&c2>=0&&c2<16&&G.mst[rr*16+c2]===0)hid.push(rr*16+c2);}
   if(hid.length===n)hid.forEach(h=>k.add(h));}
  return k;},
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);if(g.stun>0)return o;g.aiT-=dt;
  if(g.aiT<=0){g.aiT=.35+(1-c.skill)*.5;const kn=MINES.known(),sloppy=rand()<(1-c.skill)*.8;let bs=1e9;
   for(let i=0;i<144;i++){if(G.mst[i]!==0)continue;if(!sloppy&&kn.has(i))continue;const x=(i%16)*100+50,y=Math.floor(i/16)*100+50,d=Math.hypot(x-g.x,y-g.y)+(sloppy?Math.random()*500:0);if(d<bs){bs=d;g.tx=x;g.ty=y;}}}
  aiGo(o,g,g.tx,g.ty);return o;},
 progress(c){return c.score*SCORE_UNIT/6;},
 status(c){return c.score+(c.score===1?' tile':' tiles');},resultText(c){return c.score+(c.score===1?' tile':' tiles');},
 drawShared(b){
  const v=arenaView(b),s=v.s;drawBackdrop(b.x,b.y,b.w,b.h);const NC=['','#7fe8ff','#7dff9b','#ffe66d','#ffb347','#ff6b6b','#ff4fd8','#fff','#fff'];
  for(let r=0;r<9;r++)for(let cc=0;cc<16;cc++){const k=r*16+cc,st=G.mst[k],x=v.ox+cc*100*s,y=v.oy+r*100*s;
   ctx.fillStyle=st===1?COLORS[G.own[k]%8]:st===2?'#120d18':((r+cc)%2?'#27355f':'#212d52');if(st===1)ctx.globalAlpha=.55;ctx.fillRect(x,y,100*s+.5,100*s+.5);ctx.globalAlpha=1;
   if(st===1){const n=MINES.adj(k);if(n)txt(String(n),x+50*s,y+68*s,Math.max(12,52*s),NC[n],'center');}
   else if(st===2){if(!artAt('tile_crater',0,x+50*s,y+50*s,100*s))txt('\u2736',x+50*s,y+68*s,Math.max(12,56*s),'#ff9a3c','center',false);}}
  ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=1;for(let k=0;k<=16;k++){ctx.beginPath();ctx.moveTo(v.ox+k*100*s,v.oy);ctx.lineTo(v.ox+k*100*s,v.oy+AH*s);ctx.stroke();}for(let k=0;k<=9;k++){ctx.beginPath();ctx.moveTo(v.ox,v.oy+k*100*s);ctx.lineTo(v.ox+AW*s,v.oy+k*100*s);ctx.stroke();}
  for(const p of G.pings){ctx.strokeStyle='#ff4fd8';ctx.globalAlpha=1-p.t/1.4;ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.arc(v.ox+p.x*s,v.oy+p.y*s,Math.min(230,p.t*400)*s,0,7);ctx.stroke();
   for(let k=0;k<144;k++)if(G.mines[k]&&G.mst[k]===0&&Math.hypot((k%16)*100+50-p.x,Math.floor(k/16)*100+50-p.y)<230){ctx.fillStyle='#ff4fd8';ctx.globalAlpha=(1-p.t/1.4)*.6;ctx.fillRect(v.ox+(k%16)*100*s+10*s,v.oy+Math.floor(k/16)*100*s+10*s,80*s,80*s);}ctx.globalAlpha=1;}
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;arenaRobot(c,v,g.stun>0?'zap':walkPose(g));}
  drawFxWorld(v);
 }};

/* ---- shared defaults so a game only has to define what is special ---- */
const GAME_DEF={cap:v=>v,bestHigh:true,plan:()=>null,
 status(c){return c.score+(c.score===1?' pt':' pts');},
 banner(c){return null;},
 rank(a,b){return b.score-a.score||a.lastT-b.lastT||a.ci-b.ci;},
 resultText(c){return c.score+(c.score===1?' pt':' pts');},
 bestOf(c){return c.score;},
 progress(c){return c.score*SCORE_UNIT;},
 maxProgress(){let m=8*SCORE_UNIT;for(const c of players)m=Math.max(m,c.prog*1.15);return m;},
 barEnd(){return String(Math.round(this.maxProgress()/SCORE_UNIT));}};
/* ---- 19. PUTT PUTT GOLF: everybody putts at the same time on one little course; aim with the stick, HOLD the button to charge, RELEASE to hit ---- */
const GF_HOLES=[
 {name:'Hole 1: Straight and narrow',tee:[260,450],hole:[1340,450],walls:[[760,300,70,300]]},
 {name:'Hole 2: Round the wall',tee:[250,250],hole:[1350,250],walls:[[740,110,80,500]]},
 {name:'Hole 3: Zig-zag',tee:[200,450],hole:[1400,450],walls:[[520,110,70,500],[980,360,70,490]]},
 {name:'Hole 4: The four posts',tee:[250,450],hole:[1250,450],walls:[[620,200,60,500],[1100,330,60,60],[1100,510,60,60],[1390,330,60,60],[1390,510,60,60]]}];
const GF_B=[70,120,1530,850];
function gfStep(b,dt,walls){
  const n=4,h=dt/n;
  for(let i=0;i<n;i++){
    b.x+=b.vx*h;b.y+=b.vy*h;
    if(b.x<GF_B[0]+15){b.x=GF_B[0]+15;b.vx=Math.abs(b.vx)*.82;}if(b.x>GF_B[2]-15){b.x=GF_B[2]-15;b.vx=-Math.abs(b.vx)*.82;}
    if(b.y<GF_B[1]+15){b.y=GF_B[1]+15;b.vy=Math.abs(b.vy)*.82;}if(b.y>GF_B[3]-15){b.y=GF_B[3]-15;b.vy=-Math.abs(b.vy)*.82;}
    for(const w of walls){const cx=clamp(b.x,w[0],w[0]+w[2]),cy=clamp(b.y,w[1],w[1]+w[3]),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
      if(d<15){if(d>.001){const nx=dx/d,ny=dy/d;b.x=cx+nx*15;b.y=cy+ny*15;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.82*vn*nx;b.vy-=1.82*vn*ny;}}else{b.y=w[1]-15;b.vy=-Math.abs(b.vy);}}}
  }
  const k=Math.exp(-1.5*dt);b.vx*=k;b.vy*=k;
}
function gfSim(x,y,a,p,walls,hole){const b={x,y,vx:Math.cos(a)*1500*p,vy:Math.sin(a)*1500*p};let best=1e9;
  for(let i=0;i<300;i++){gfStep(b,1/40,walls);const d=Math.hypot(b.x-hole[0],b.y-hole[1]),sp=Math.hypot(b.vx,b.vy);if(d<best)best=d;if(d<30&&sp<700)return {sunk:true,d:0};if(sp<14)break;}
  return {sunk:false,d:best};}
function gfLoad(i){const K=G.gf,H=GF_HOLES[i%GF_HOLES.length];K.hole=i;K.name=H.name;K.tee=H.tee;K.holePos=H.hole;K.walls=H.walls;K.t=0;K.order=[];K.ending=false;K.wait=0;
  players.forEach((c,k)=>{const g=c.g;g.x=H.tee[0]+(k%2)*-4;g.y=H.tee[1]+(k-1.5)*26;g.vx=g.vy=0;g.rest=true;g.sunk=false;g.charge=0;g.cdir=1;g.holding=false;g.strokes=0;g.aim=Math.atan2(H.hole[1]-H.tee[1],H.hole[0]-H.tee[0]);g.aiT=.6+k*.4;});}
const GOLF={id:'golf',name:'Putt Putt Golf',shared:true,
 blurb:'Sink the ball first! Everybody putts at once. Point the STICK to aim, HOLD the big button to charge the power and let go to hit. Balls pass through each other.',
 lens:[{n:'2 holes',v:2},{n:'3 holes',v:3},{n:'4 holes',v:4}],lenDef:1,cap:v=>v*55+25,
 plan(R,v){G.gf={hole:0,done:false};return null;},
 init(c){return {x:0,y:0,vx:0,vy:0,rest:true,sunk:false,charge:0,cdir:1,holding:false,strokes:0,aim:0,aiT:1,in:{mx:0,my:0,ok:0}};},
 step(c,inp,dt,P){c.g.in=inp;},
 isOver(){return !!(G.gf&&G.gf.done);},
 world(dt){
  const K=G.gf;if(!K.walls){gfLoad(0);return;}
  if(K.wait>0){K.wait-=dt;if(K.wait<=0&&K.ending){if(K.hole+1>=G.v)K.done=true;else gfLoad(K.hole+1);}return;}
  K.t+=dt;
  for(const c of players){const g=c.g,inp=stubInp(g);if(g.sunk){inp.shoot=null;continue;}
   if(g.rest){
    if(Math.hypot(inp.mx||0,inp.my||0)>.35)g.aim=Math.atan2(inp.my,inp.mx);
    if(inp.shoot){const a=inp.shoot.a,p=inp.shoot.p;inp.shoot=null;g.aim=a;g.strokes++;g.rest=false;g.vx=Math.cos(a)*1500*p;g.vy=Math.sin(a)*1500*p;burst(g.x,g.y,'#fff',6,160);}
    else if(inp.act&&!K.ending){g.holding=true;g.charge+=g.cdir*dt*1.1;if(g.charge>=1){g.charge=1;g.cdir=-1;}if(g.charge<=0){g.charge=0;g.cdir=1;}}
    else if(g.holding){g.holding=false;if(g.charge>.07){const p=.14+.86*g.charge;g.strokes++;g.rest=false;g.vx=Math.cos(g.aim)*1500*p;g.vy=Math.sin(g.aim)*1500*p;burst(g.x,g.y,'#fff',6,160);if(c.human)beep(300+g.charge*400,.08);}g.charge=0;g.cdir=1;}
   }
   if(!g.rest){gfStep(g,dt,K.walls);if(Math.hypot(g.vx,g.vy)<14){g.vx=g.vy=0;g.rest=true;}}
   const hx=K.holePos[0]-g.x,hy=K.holePos[1]-g.y,d=Math.hypot(hx,hy),sp=Math.hypot(g.vx,g.vy);
   if(!g.rest&&d<62&&sp<300){g.vx+=hx/d*520*dt;g.vy+=hy/d*520*dt;}   // the hole pulls a slow ball in a little
   if(d<30&&(sp<700||g.rest)){g.sunk=true;g.x=K.holePos[0];g.y=K.holePos[1];g.vx=g.vy=0;K.order.push(c);popAt(g.x,g.y-30,K.order.length===1?'HOLE IN '+g.strokes+'!':'in!','#fff');burst(g.x,g.y,'#ffd23f',16,260);if(c.human)beep(880,.2);}
   inp.ok=0;}
  if(players.every(c=>c.g.sunk)||K.t>45){
   K.order.forEach((c,i)=>{c.score+=players.length-i;c.lastT=G.t;});K.ending=true;K.wait=2.4;
   if(K.order.length<players.length)popAt(800,300,'Time up!','#ffd23f');}
 },
 ai(c,dt,P){
  const g=c.g,K=G.gf,o=Object.assign({},NO_INPUT);if(!K.walls||!g.rest||g.sunk||K.ending)return o;
  g.aiT-=dt;if(g.aiT>0)return o;
  let best=null,bs=1e9;for(let a=0;a<6.2832;a+=.14)for(const p of [.28,.42,.56,.7,.85]){const r=gfSim(g.x,g.y,a,p,K.walls,K.holePos),s=r.sunk?-1000+p*10:r.d;if(s<bs){bs=s;best={a,p};}}
  const err=(1-c.skill)*.16;o.shoot={a:best.a+(rand()-.5)*err,p:clamp(best.p*(.93+rand()*.14),.1,1)};g.aiT=.5+(1-c.skill)*1.4+rand()*.5;return o;},
 progress(c){return c.score*SCORE_UNIT/2;},
 status(c){return c.score+(c.score===1?' pt':' pts');},
 drawShared(b){
  const v=arenaView(b),s=v.s,K=Object.assign({walls:[],tee:[0,0],holePos:[0,0],name:''},G.gf||{}),X=x=>v.ox+x*s,Y=y=>v.oy+y*s;
  arenaFloor(b,v,'rgba(24,60,40,.95)');
  ctx.fillStyle='#3f9b5c';ctx.beginPath();ctx.roundRect(X(GF_B[0]-20),Y(GF_B[1]-20),(GF_B[2]-GF_B[0]+40)*s,(GF_B[3]-GF_B[1]+40)*s,26*s);ctx.fill();ctx.strokeStyle='#6b4a2b';ctx.lineWidth=Math.max(4,22*s);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=Math.max(1,30*s);for(let x=GF_B[0];x<GF_B[2];x+=120){ctx.beginPath();ctx.moveTo(X(x),Y(GF_B[1]));ctx.lineTo(X(x),Y(GF_B[3]));ctx.stroke();}
  ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(X(K.tee[0]),Y(K.tee[1]),26*s,0,7);ctx.fill();
  for(const w of K.walls){ctx.fillStyle='#8a5a2b';ctx.strokeStyle='#4a2f14';ctx.lineWidth=Math.max(2,5*s);ctx.fillRect(X(w[0]),Y(w[1]),w[2]*s,w[3]*s);ctx.strokeRect(X(w[0]),Y(w[1]),w[2]*s,w[3]*s);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(X(w[0]),Y(w[1]),w[2]*s,10*s);}
  const hx=X(K.holePos[0]),hy=Y(K.holePos[1]);ctx.fillStyle='#111';ctx.beginPath();ctx.arc(hx,hy,30*s,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,3*s);ctx.stroke();
  ctx.strokeStyle='#ddd';ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx,hy-110*s);ctx.stroke();ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.moveTo(hx,hy-110*s);ctx.lineTo(hx+52*s,hy-90*s);ctx.lineTo(hx,hy-70*s);ctx.fill();
  for(const c of players){const g=c.g;if(g.sunk)continue;const bx=X(g.x),by=Y(g.y);
   if(g.rest){const len=(70+(g.charge||0)*210)*s;ctx.strokeStyle=c.color;ctx.lineWidth=Math.max(3,7*s);ctx.setLineDash([14*s,10*s]);ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(g.aim)*len,by+Math.sin(g.aim)*len);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=c.color;ctx.beginPath();const ax=bx+Math.cos(g.aim)*len,ay=by+Math.sin(g.aim)*len;ctx.moveTo(ax+Math.cos(g.aim)*16*s,ay+Math.sin(g.aim)*16*s);ctx.lineTo(ax+Math.cos(g.aim+2.5)*14*s,ay+Math.sin(g.aim+2.5)*14*s);ctx.lineTo(ax+Math.cos(g.aim-2.5)*14*s,ay+Math.sin(g.aim-2.5)*14*s);ctx.fill();
    if(g.holding){rrect(bx-40*s,by+26*s,80*s,12*s,6*s,'rgba(0,0,0,.5)');rrect(bx-38*s,by+28*s,Math.max(4,76*s*g.charge),8*s,4*s,g.charge>.8?'#ff6b6b':'#ffd23f');}
    drawRobot(c,X(g.x-52),Y(g.y+34),78*s,g.holding?'power':'idle',{flip:Math.cos(g.aim)<0});}
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(bx+3*s,by+8*s,15*s,8*s,0,0,7);ctx.fill();ctx.fillStyle=c.color;ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,3*s);ctx.beginPath();ctx.arc(bx,by,15*s,0,7);ctx.fill();ctx.stroke();drawBadge(bx,by-34*s,Math.max(5,9*s),c);}
  txt(K.name||'',b.x+b.w/2,v.oy-12,Math.max(16,30*s),'#fff','center');
  txt('Hole '+((K.hole||0)+1)+' of '+G.v,b.x+b.w-14,v.oy-12,Math.max(13,20*s),THEME.label,'right');
  drawFxWorld(v);
 }};

/* ---- 20. SNAKE PIT: one shared board, eat the apples, don't crash ---- */
const SN_C=32,SN_R=18,SN_CELL=50;
function snFree(x,y){for(const c of players){const g=c.g;if(g.alive&&g.body.some(s=>s.x===x&&s.y===y))return false;}return !G.sn.apples.some(a=>a.x===x&&a.y===y);}
function snApple(){for(let k=0;k<60;k++){const x=1+Math.floor(Math.random()*(SN_C-2)),y=1+Math.floor(Math.random()*(SN_R-2));if(snFree(x,y)){G.sn.apples.push({x,y});return;}}}
function snSpawn(c){const g=c.g;for(let k=0;k<80;k++){const x=4+Math.floor(Math.random()*(SN_C-8)),y=3+Math.floor(Math.random()*(SN_R-6)),dx=x<SN_C/2?1:-1;
  if([0,1,2,3].every(i=>snFree(x-dx*i,y))){g.body=[0,1,2].map(i=>({x:x-dx*i,y}));g.dir={x:dx,y:0};g.next={x:dx,y:0};g.alive=true;g.inv=1.6;g.grow=0;return;}}
  g.body=[{x:4,y:3+players.indexOf(c)*3}];g.dir={x:1,y:0};g.next={x:1,y:0};g.alive=true;g.inv=1.6;g.grow=0;}
const SNAKE={id:'snake',name:'Snake Pit',shared:true,
 blurb:'Everybody slithers around the same board! Steer with the stick or arrows, eat the apples to grow and score. Crash into a wall or a snake and you start again small.',
 lens:[{n:'30 seconds',v:30},{n:'45 seconds',v:45},{n:'60 seconds',v:60}],lenDef:1,
 plan(R,v){G.sn={apples:[],acc:0,ready:false};return null;},
 init(c){return {body:[],dir:{x:1,y:0},next:{x:1,y:0},alive:false,inv:0,grow:0,respawn:0,in:{mx:0,my:0,ok:0},aiT:0};},
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  const S=G.sn;
  if(!S.ready){S.ready=true;players.forEach(c=>snSpawn(c));for(let i=0;i<players.length+1;i++)snApple();}
  for(const c of players){const g=c.g,inp=stubInp(g);g.inv=Math.max(0,g.inv-dt);
   if(!g.alive){g.respawn-=dt;if(g.respawn<=0)snSpawn(c);continue;}
   let nx=null;if(inp.l)nx={x:-1,y:0};else if(inp.r)nx={x:1,y:0};else if(inp.u)nx={x:0,y:-1};else if(inp.d)nx={x:0,y:1};
   else if(Math.abs(inp.mx)>.6&&Math.abs(inp.mx)>=Math.abs(inp.my))nx={x:Math.sign(inp.mx),y:0};else if(Math.abs(inp.my)>.6)nx={x:0,y:Math.sign(inp.my)};
   if(nx&&!(nx.x===-g.dir.x&&nx.y===-g.dir.y))g.next=nx;inp.l=inp.r=inp.u=inp.d=inp.ok=0;}
  S.acc+=dt;const iv=Math.max(.1,.17-G.t*.0006);
  while(S.acc>=iv){S.acc-=iv;
   const heads=players.map(c=>{const g=c.g;if(!g.alive)return null;g.dir=g.next;return {x:g.body[0].x+g.dir.x,y:g.body[0].y+g.dir.y};});
   players.forEach((c,i)=>{const g=c.g,h=heads[i];if(!h)return;let crash=false;
    if(h.x<0||h.x>=SN_C||h.y<0||h.y>=SN_R)crash=true;
    if(!crash&&!g.inv){for(const q of players){const gq=q.g;if(!gq.alive||gq.inv>0)continue;const lim=gq.body.length-(gq.grow>0?0:1);for(let k=0;k<lim;k++){if(gq.body[k].x===h.x&&gq.body[k].y===h.y&&!(q===c&&k===0)){crash=true;break;}}if(crash)break;}
     players.forEach((q,j)=>{if(j!==i&&heads[j]&&heads[j].x===h.x&&heads[j].y===h.y&&!q.g.inv)crash=true;});}
    if(crash){g.alive=false;g.respawn=1.8;const P=prm(c);c.score=Math.max(0,c.score-pen(P,1));popAt(clamp(g.body[0].x,1,SN_C-2)*SN_CELL+25,clamp(g.body[0].y,1,SN_R-2)*SN_CELL+25,'OUCH!','#ff9ec4');burst(g.body[0].x*SN_CELL+25,g.body[0].y*SN_CELL+25,c.color,14,260);if(c.human)beep(140,.2);return;}
    g.body.unshift(h);const ai=S.apples.findIndex(a=>a.x===h.x&&a.y===h.y);
    if(ai>=0){S.apples.splice(ai,1);c.score++;c.lastT=G.t;g.grow+=2;snApple();popAt(h.x*SN_CELL+25,h.y*SN_CELL,'+1','#9bffb0');if(c.human)beep(660,.06);}
    if(g.grow>0)g.grow--;else g.body.pop();});
  }
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);if(!g.alive||!G.sn||!G.sn.ready)return o;
  const h=g.body[0],ap=G.sn.apples.slice().sort((a,b)=>Math.abs(a.x-h.x)+Math.abs(a.y-h.y)-Math.abs(b.x-h.x)-Math.abs(b.y-h.y))[0];
  const dirs=[{x:1,y:0,k:'r'},{x:-1,y:0,k:'l'},{x:0,y:1,k:'d'},{x:0,y:-1,k:'u'}].filter(d=>!(d.x===-g.dir.x&&d.y===-g.dir.y));
  const safe=dirs.filter(d=>{const nx=h.x+d.x,ny=h.y+d.y;if(nx<0||nx>=SN_C||ny<0||ny>=SN_R)return false;for(const q of players){const gq=q.g;if(!gq.alive||gq.inv>0&&q!==c)continue;for(let k=0;k<gq.body.length-1;k++)if(gq.body[k].x===nx&&gq.body[k].y===ny)return false;if(q!==c&&gq.alive&&Math.abs(gq.body[0].x-nx)+Math.abs(gq.body[0].y-ny)<=1)return false;}return true;});
  const pool=safe.length?safe:dirs;let pick=pool[0],bs=1e9;for(const d of pool){const sc=ap?Math.abs(ap.x-(h.x+d.x))+Math.abs(ap.y-(h.y+d.y))+(d.x===g.dir.x&&d.y===g.dir.y?-.3:0):0;if(sc<bs){bs=sc;pick=d;}}
  if(rand()<(1-c.skill)*.04&&safe.length>1)pick=safe[Math.floor(rand()*safe.length)];
  o[pick.k]=1;return o;},
 progress(c){return c.score*SCORE_UNIT/2;},
 status(c){return c.score+(c.score===1?' apple':' apples');},resultText(c){return c.score+(c.score===1?' apple':' apples');},
 drawShared(b){
  const v=arenaView(b),s=v.s,S=G.sn||{apples:[]},X=x=>v.ox+x*s,Y=y=>v.oy+y*s;arenaFloor(b,v,'rgba(14,30,26,.95)');
  for(let y=0;y<SN_R;y++)for(let x=0;x<SN_C;x++){ctx.fillStyle=(x+y)%2?'rgba(60,140,100,.20)':'rgba(60,140,100,.10)';ctx.fillRect(X(x*SN_CELL),Y(y*SN_CELL),SN_CELL*s+1,SN_CELL*s+1);}
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=Math.max(2,4*s);ctx.strokeRect(X(0),Y(0),AW*s,AH*s);
  for(const a of S.apples){const cx=X(a.x*SN_CELL+25),cy=Y(a.y*SN_CELL+27),r=19*s;glow(cx,cy,r*1.6,'#ff4d6d',.25);ctx.fillStyle='#ff4d6d';ctx.strokeStyle='#7a1030';ctx.lineWidth=Math.max(1.5,3*s);ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#46c46a';ctx.beginPath();ctx.ellipse(cx+5*s,cy-r-2*s,8*s,4*s,-.5,0,7);ctx.fill();}
  for(const c of players){const g=c.g;if(!g.alive)continue;if(g.inv>0&&Math.floor(animClock*10)%2)continue;
   for(let i=g.body.length-1;i>=0;i--){const sg=g.body[i],cx=X(sg.x*SN_CELL+25),cy=Y(sg.y*SN_CELL+25),r=(i===0?23:20-Math.min(6,i*.12))*s;ctx.fillStyle=i%2?c.color:c.color;ctx.globalAlpha=i===0?1:.88;ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=Math.max(1.5,3*s);ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.stroke();ctx.globalAlpha=1;}
   const h=g.body[0],hx=X(h.x*SN_CELL+25),hy=Y(h.y*SN_CELL+25),px=-g.dir.y,py=g.dir.x;ctx.fillStyle='#fff';for(const sd of [-1,1]){ctx.beginPath();ctx.arc(hx+g.dir.x*8*s+px*sd*9*s,hy+g.dir.y*8*s+py*sd*9*s,7*s,0,7);ctx.fill();}
   ctx.fillStyle='#111';for(const sd of [-1,1]){ctx.beginPath();ctx.arc(hx+g.dir.x*11*s+px*sd*9*s,hy+g.dir.y*11*s+py*sd*9*s,3.4*s,0,7);ctx.fill();}
   drawBadge(hx,hy-34*s,Math.max(5,9*s),c);}
  drawFxWorld(v);
 }};

/* ---- 21. FROG CROSSING: one shared road and river, hop to the far bank as often as you can ---- */
const FR_L=AW+600,FR_RIVER=[1,2,3],FR_ROAD=[5,6,7],FR_CAR=['#ff6b6b','#ffd23f','#4cc9f0','#c3a6ff','#ff9f43'];
const frX=it=>it.x,frAt=(it,t)=>it.x+it.dir*it.sp*t;
function frSafeRoad(row,x,t0,t1){const L=G.fr.lanes[row];for(let t=t0;t<=t1;t+=.1)for(const it of L.items)if(Math.abs(x-frAt(it,t))<it.w/2+50)return false;return true;}
function frLog(row,x,t,m){const L=G.fr.lanes[row];for(const it of L.items)if(Math.abs(x-frAt(it,t))<it.w/2-(m||24))return it;return null;}
function frRespawn(c){const g=c.g;g.row=8;g.x=200+Math.random()*(AW-400);g.y=8*100+88;g.hopT=0;g.cool=.1;g.dead=0;}
const FROG={id:'frog',name:'Frog Crossing',shared:true,
 blurb:'Cross the busy road and the river to the far bank! Hop with the arrows or stick. Cars squash you, and the water is wet: stay on the logs! Every crossing scores.',
 lens:[{n:'45 seconds',v:45},{n:'60 seconds',v:60},{n:'90 seconds',v:90}],lenDef:1,
 plan(R,v){const lanes={};[1,2,3,5,6,7].forEach((r,k)=>{const river=r<4,dir=(r%2?1:-1),n=river?3:4,sp=river?90+R()*70:170+R()*120,w0=river?220+R()*140:0;const items=[];const off=R()*FR_L;
   for(let i=0;i<n;i++){const w=river?w0:(R()<.3?170:96);let x=((off+i*FR_L/n)%FR_L)-300;items.push({x,w,dir,sp,col:river?0:Math.floor(R()*FR_CAR.length)});}lanes[r]={items,dir,sp,river};});
  G.fr={lanes};return null;},
 init(c){const g={x:800,y:788,row:8,hopT:0,cool:0,dead:0,in:{mx:0,my:0,ok:0},aiT:0};return g;},
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  const F=G.fr;for(const r in F.lanes)for(const it of F.lanes[r].items){it.x+=it.dir*it.sp*dt;if(it.x>AW+300)it.x-=FR_L;if(it.x<-300)it.x+=FR_L;}
  for(const c of players){const g=c.g,inp=stubInp(g);
   if(g.row===8&&g.y===788&&g.x===800&&!g.init){frRespawn(c);g.init=1;}
   if(g.dead>0){g.dead-=dt;if(g.dead<=0)frRespawn(c);inp.l=inp.r=inp.u=inp.d=inp.ok=0;continue;}
   g.cool-=dt;g.hopT-=dt;
   if(g.cool<=0){let d=null;if(inp.u)d='u';else if(inp.d)d='d';else if(inp.l)d='l';else if(inp.r)d='r';else if(Math.abs(inp.my)>.7)d=inp.my<0?'u':'d';else if(Math.abs(inp.mx)>.7)d=inp.mx<0?'l':'r';
    if(d){if(d==='u')g.row=Math.max(0,g.row-1);else if(d==='d')g.row=Math.min(8,g.row+1);else g.x=clamp(g.x+(d==='l'?-100:100),30,AW-30);g.cool=.17;g.hopT=.14;if(c.human)beep(d==='u'?520:380,.04);}}
   inp.l=inp.r=inp.u=inp.d=inp.ok=0;
   const arc=g.hopT>0?Math.sin(g.hopT/.14*Math.PI)*26:0;g.y=g.row*100+88-arc;
   if(g.hopT>0)continue;
   const L=F.lanes[g.row];
   if(g.row===0){c.score++;c.lastT=G.t;popAt(g.x,60,'+1','#9bffb0');burst(g.x,80,'#9bffb0',12,220);if(c.human)beep(880,.15);frRespawn(c);continue;}
   if(L&&L.river){const lg=frLog(g.row,g.x,0,10);if(lg)g.x+=lg.dir*lg.sp*dt;else{g.dead=1;popAt(g.x,g.row*100+30,'SPLASH!','#9be3ff');burst(g.x,g.row*100+80,'#6fc3ff',18,260);if(c.human)beep(200,.2);continue;}
    if(g.x<10||g.x>AW-10){g.dead=1;popAt(clamp(g.x,60,AW-60),g.row*100+30,'SPLASH!','#9be3ff');burst(clamp(g.x,0,AW),g.row*100+80,'#6fc3ff',18,260);continue;}}
   else if(L){for(const it of L.items)if(Math.abs(g.x-it.x)<it.w/2+30){g.dead=1;popAt(g.x,g.row*100+30,'SPLAT!','#ffb0b0');burst(g.x,g.row*100+70,'#ff6b6b',18,300);G.shake=.4;if(c.human)beep(120,.25);break;}}
  }
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT),F=G.fr;if(!F||g.dead>0||g.cool>0||g.hopT>0)return o;
  g.aiT-=dt;if(g.aiT>0)return o;g.aiT=.04+(1-c.skill)*.3*rand();
  const nxt=g.row-1,L=F.lanes[g.row];
  const landSafe=(row,x)=>{if(row===0||row===4||row===8)return true;if(row>=5)return frSafeRoad(row,x,.05,.5);return !!frLog(row,x,.2,36)&&!!frLog(row,x,.4,36);};
  if(landSafe(nxt,g.x)&&(!L||!L.river||(g.x>150&&g.x<AW-150)||nxt===0)){o.u=1;return o;}
  if(L&&L.river){   // on a log that cannot go on yet: stay on it, drift towards the next log
    const NL=F.lanes[nxt];if(NL&&NL.river){let best=null,bd=1e9;for(const it of NL.items){const px=frAt(it,.4),d=Math.abs(px-g.x);if(d<bd){bd=d;best=px;}}if(best!==null&&bd>70&&bd<420&&rand()<.7){o[best<g.x?'l':'r']=1;return o;}}
    if(g.x<150)o.r=1;else if(g.x>AW-150)o.l=1;return o;}
  if(L&&!frSafeRoad(g.row,g.x,0,.35)){o.d=1;}
  return o;},
 progress(c){return c.score*SCORE_UNIT;},
 status(c){return c.score+(c.score===1?' crossing':' crossings');},resultText(c){return c.score+(c.score===1?' crossing':' crossings');},
 drawShared(b){
  const v=arenaView(b),s=v.s,F=G.fr,X=x=>v.ox+x*s,Y=y=>v.oy+y*s;arenaFloor(b,v,'#222');
  for(let r=0;r<9;r++){const y=Y(r*100),h=100*s+1;ctx.fillStyle=r===0?'#2f8f4f':(r>=1&&r<=3)?'#2b6cc4':(r===4||r===8)?'#3f9b5c':'#2f333f';ctx.fillRect(v.ox,y,AW*s,h);
   if(r>=1&&r<=3){ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=Math.max(1,3*s);for(let k=0;k<10;k++){const x=((k*190+r*70+animClock*(r%2?20:-20))%AW+AW)%AW;ctx.beginPath();ctx.moveTo(X(x),y+50*s);ctx.quadraticCurveTo(X(x+20),y+38*s,X(x+40),y+50*s);ctx.stroke();}}
   if(r>=6&&r<=7){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=Math.max(1,4*s);ctx.setLineDash([40*s,30*s]);ctx.beginPath();ctx.moveTo(v.ox,y);ctx.lineTo(v.ox+AW*s,y);ctx.stroke();ctx.setLineDash([]);}}
  for(let k=0;k<8;k++){const x=100+k*200;ctx.fillStyle='#46c46a';ctx.beginPath();ctx.ellipse(X(x),Y(50),34*s,20*s,0,0,7);ctx.fill();}
  txt('FAR BANK',b.x+b.w/2,Y(38),Math.max(12,24*s),'rgba(255,255,255,.7)','center');
  for(const r in F.lanes){const L=F.lanes[r];for(const it of L.items){const x0=X(it.x-it.w/2),y0=Y(r*100+12),w=it.w*s,h=76*s;
    if(L.river){ctx.fillStyle='#8a5a2b';ctx.strokeStyle='#4a2f14';ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.roundRect(x0,y0,w,h,22*s);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(0,0,0,.25)';for(let k=1;k<it.w/70;k++){ctx.beginPath();ctx.moveTo(X(it.x-it.w/2+k*70),y0+8*s);ctx.lineTo(X(it.x-it.w/2+k*70),y0+h-8*s);ctx.stroke();}}
    else{ctx.fillStyle=FR_CAR[it.col];ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.roundRect(x0,y0+6*s,w,h-8*s,14*s);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(180,230,255,.8)';const wx=it.dir>0?x0+w*.55:x0+w*.12;ctx.fillRect(wx,y0+16*s,w*.33,h*.4);ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.arc(it.dir>0?x0+w-8*s:x0+8*s,y0+h*.45,7*s,0,7);ctx.fill();ctx.fillStyle='#111';for(const wxx of [.2,.8]){ctx.beginPath();ctx.arc(x0+w*wxx,y0+h-2*s,9*s,0,7);ctx.fill();}}}}
  for(const c of players.slice().sort((a,b)=>a.g.y-b.g.y)){const g=c.g;if(g.dead>0)continue;arenaRobot(c,v,g.hopT>0?'run':'idle');}
  drawFxWorld(v);
 }};

/* ---- 22. SKI JUMP: take turns! HOLD the button to build speed down the ramp, RELEASE in the green zone to jump, then hold your body in the green band ---- */
const SJ_T=3.2,SJ_X0=560,SJ_PX=8;
const sjDist=(V,q,good)=>Math.round((20+80*V*(.45+.55*q)*(.7+.3*clamp(good/SJ_T,0,1)))*2)/2;
const sjRamp=s=>({x:140+s*420,y:170+Math.pow(s,1.7)*160}),sjHill=x=>330+Math.max(0,x-SJ_X0)*.30,sjIdeal=f=>.68-.28*(f/SJ_T);
function sjNext(){const K=G.sj,c=players[K.turn];
  if(c.g.jumps>=G.v){c.finished=true;c.finT=G.t;}
  K.turn++;if(K.turn>=players.length){K.turn=0;K.jump++;}
  if(K.jump>=G.v){K.done=true;return;}
  K.phase='intro';K.t=0;const g=players[K.turn].g;g.aiRel=clamp(.93+(rand()-.5)*(1.15-players[K.turn].skill)*.5,.7,.99);g.aiOff=(rand()-.5)*(1.15-players[K.turn].skill)*.45;g.aiLag=0;}
function sjBanner(X,Y,s,str){   // instruction line on a dark panel with big white text (it used to be dark text straight on the sky and was hard to read)
  const w=780*s,h=46*s;rrect(X(330),Y(48),w,h,14*s,'rgba(14,22,48,.88)','rgba(255,255,255,.35)',2);
  let sz=Math.max(14,28*s);ctx.save();ctx.font='bold '+sz+'px system-ui,sans-serif';const tw=ctx.measureText(str).width;ctx.restore();if(tw>w-24)sz=Math.max(11,sz*(w-24)/tw);
  txt(str,X(720),Y(48)+h*.5+sz*.35,sz,'#fff','center');}
const SKIJUMP={id:'skijump',name:'Ski Jump',shared:true,
 blurb:'Take turns on the big hill! HOLD the big button to speed down the ramp, RELEASE it in the green zone to jump, then HOLD or let go to keep your body in the green band all the way. Longest jump wins!',
 lens:[{n:'1 jump each',v:1},{n:'2 jumps each',v:2},{n:'3 jumps each',v:3}],lenDef:1,cap:v=>40+v*players.length*19,
 plan(R,v){G.sj={turn:0,jump:0,phase:'intro',t:0,s:0,v:.12,wasAct:false,th:.25,good:0,fl:0,q:0,V:0,D:0,done:false};return null;},
 init(c){return {best:0,jumps:0,last:null,aiRel:.94,in:{mx:0,my:0,ok:0}};},
 step(c,inp,dt,P){c.g.in=inp;},
 isOver(){return !!(G.sj&&G.sj.done);},
 world(dt){
  const K=G.sj;if(K.done)return;const c=players[K.turn],g=c.g,inp=stubInp(g);K.t+=dt;
  if(K.phase==='intro'){if(K.t>1.6){K.phase='inrun';K.t=0;K.s=0;K.v=.12;K.wasAct=false;}}
  else if(K.phase==='inrun'){
   const held=!!inp.act;K.v=clamp(K.v+(held?.42:-.08)*dt,.1,1);K.s+=(.16+.30*K.v)*dt;
   let take=null;if(K.wasAct&&!held&&K.s>=.55)take=clamp(1-Math.abs(K.s-.94)/.16,.06,1);if(K.s>=1&&take===null)take=.1;K.wasAct=held;
   if(take!==null){K.q=take;K.V=K.v;K.phase='flight';K.t=0;K.fl=0;K.th=.25;K.good=0;K.s=Math.min(1,K.s);popAt(SJ_X0,260,take>.85?'PERFECT!':(take>.55?'Good jump!':(K.s<.8?'Too early!':'Too late!')),take>.55?'#9bffb0':'#ffd23f');if(c.human)beep(take>.55?780:300,.12);burst(SJ_X0,330,'#fff',10,200);}
  }
  else if(K.phase==='flight'){
   K.fl+=dt;const lean=(inp.act?.85:-.65)+(inp.my||0)*.7;K.th=clamp(K.th+lean*dt,0,1);if(Math.abs(K.th-sjIdeal(K.fl))<.13)K.good+=dt;
   if(K.fl>=SJ_T){const D=sjDist(K.V,K.q,K.good);K.D=D;g.last=D;g.jumps++;const nb=D>g.best;if(nb){g.best=D;c.score=D;c.lastT=G.t;}
    const top=players.reduce((m,q)=>Math.max(m,q.g.best),0);popAt(SJ_X0+D*SJ_PX,sjHill(SJ_X0+D*SJ_PX)-130,D+' m'+(nb&&D>=top?'  BEST!':''),'#fff');burst(SJ_X0+D*SJ_PX,sjHill(SJ_X0+D*SJ_PX),'#fff',16,260);if(c.human)beep(660,.2);K.phase='result';K.t=0;}
  }
  else if(K.phase==='result'){if(K.t>2.3)sjNext();}
  inp.ok=0;
 },
 ai(c,dt,P){
  const g=c.g,K=G.sj,o=Object.assign({},NO_INPUT);if(!K||K.done||players[K.turn]!==c)return o;
  if(K.phase==='inrun')o.act=K.s<g.aiRel?1:0;
  else if(K.phase==='flight'){g.aiLag-=dt;if(g.aiLag<=0){g.aiLag=.12+(1-c.skill)*.25;g.aiAct=K.th<sjIdeal(K.fl)+(g.aiOff||0)-.02?1:0;}o.act=g.aiAct;}
  return o;},
 progress(c){return c.score*4;},
 status(c){return c.score?c.score.toFixed(1)+' m':'-';},resultText(c){return c.score.toFixed(1)+' m';},
 drawShared(b){
  const v=arenaView(b),s=v.s,K=G.sj||{turn:0,jump:0,phase:'intro',s:0,fl:0,th:.25,v:.1,D:0,q:1},X=x=>v.ox+x*s,Y=y=>v.oy+y*s;
  arenaFloor(b,v,'#bfe3ff');const sky=ctx.createLinearGradient(0,v.oy,0,v.oy+AH*s);sky.addColorStop(0,'#7cc4ff');sky.addColorStop(1,'#e8f6ff');ctx.fillStyle=sky;ctx.fillRect(v.ox,v.oy,AW*s,AH*s);
  ctx.fillStyle='#b9cfe6';ctx.beginPath();ctx.moveTo(X(0),Y(520));ctx.lineTo(X(300),Y(300));ctx.lineTo(X(560),Y(470));ctx.lineTo(X(900),Y(250));ctx.lineTo(X(1300),Y(480));ctx.lineTo(X(1600),Y(330));ctx.lineTo(X(1600),Y(900));ctx.lineTo(X(0),Y(900));ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(X(SJ_X0),Y(330));ctx.lineTo(X(1600),Y(sjHill(1600)));ctx.lineTo(X(1600),Y(900));ctx.lineTo(X(0),Y(900));ctx.lineTo(X(0),Y(330));ctx.closePath();ctx.fill();ctx.strokeStyle='#cfe0ee';ctx.lineWidth=Math.max(2,5*s);ctx.stroke();
  // the in-run tower and ramp
  ctx.strokeStyle='#7a4a24';ctx.lineWidth=Math.max(2,6*s);for(let k=0;k<=10;k++){const p=sjRamp(k/10);ctx.beginPath();ctx.moveTo(X(p.x),Y(p.y));ctx.lineTo(X(p.x),Y(Math.max(p.y+20,sjHill(p.x)+40)));ctx.stroke();}
  ctx.strokeStyle='#e8f6ff';ctx.lineWidth=Math.max(4,12*s);ctx.beginPath();for(let k=0;k<=24;k++){const p=sjRamp(k/24);if(k)ctx.lineTo(X(p.x),Y(p.y));else ctx.moveTo(X(p.x),Y(p.y));}ctx.lineTo(X(SJ_X0+30),Y(332));ctx.stroke();
  for(let m=20;m<=120;m+=20){const x=SJ_X0+m*SJ_PX,y=sjHill(x),k=m===100?1:0;ctx.strokeStyle='#4a8ad0';ctx.lineWidth=Math.max(1,3*s);ctx.beginPath();ctx.moveTo(X(x),Y(y));ctx.lineTo(X(x),Y(y+22));ctx.stroke();txt(m+'',X(x),Y(y+46),Math.max(10,18*s),'#4a8ad0','center');}
  {const x=SJ_X0+90*SJ_PX,y=sjHill(x);ctx.strokeStyle='#ff4d6d';ctx.lineWidth=Math.max(2,5*s);ctx.beginPath();ctx.moveTo(X(x),Y(y));ctx.lineTo(X(x),Y(y-90));ctx.stroke();ctx.fillStyle='#ff4d6d';ctx.fillRect(X(x),Y(y-90),38*s,24*s);txt('K',X(x+19),Y(y-71),Math.max(10,18*s),'#fff','center');}
  for(const c of players){if(c.g.best>0){const x=SJ_X0+c.g.best*SJ_PX,y=sjHill(x);ctx.strokeStyle=c.color;ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.moveTo(X(x),Y(y));ctx.lineTo(X(x),Y(y-60));ctx.stroke();ctx.fillStyle=c.color;ctx.beginPath();ctx.moveTo(X(x),Y(y-60));ctx.lineTo(X(x+34*s/s),Y(y-50));ctx.lineTo(X(x),Y(y-40));ctx.fill();}}
  // the jumper
  const cur=players[K.turn]||players[0];let jx,jy,ang=0,pose='idle';
  if(K.phase==='intro'||K.phase==='inrun'){const sp=sjRamp(K.phase==='intro'?0:Math.min(1,K.s)),sp2=sjRamp(Math.min(1,(K.phase==='intro'?0:K.s)+.02));jx=sp.x;jy=sp.y;ang=Math.atan2(sp2.y-sp.y,sp2.x-sp.x);pose=K.phase==='inrun'?'power':'idle';}
  else if(K.phase==='flight'){const u=clamp(K.fl/SJ_T,0,1),D=sjDist(K.V,K.q,K.good);jx=SJ_X0+u*D*SJ_PX;jy=sjHill(jx)-4*(70+D*.9)*u*(1-u);ang=K.th*.9-.1;pose='power';}
  else{jx=SJ_X0+K.D*SJ_PX;jy=sjHill(jx);ang=Math.atan(.30);pose='cheer';}
  ctx.save();ctx.translate(X(jx),Y(jy));ctx.rotate(ang);ctx.fillStyle='#d94f4f';ctx.fillRect(-60*s,-4*s,130*s,7*s);drawRobot(cur,0,-2*s,96*s,pose);ctx.restore();drawBadge(X(jx),Y(jy)-130*s,Math.max(5,10*s),cur);
  // scoreboard + banner
  rrect(X(1180),Y(20),400*s,(46+players.length*34)*s,16*s,'rgba(14,22,48,.8)','rgba(255,255,255,.3)',2);txt('LONGEST JUMP',X(1380),Y(48),Math.max(11,20*s),'#bcd4ff','center');
  players.forEach((c,i)=>{const y=Y(82+i*34);drawBadge(X(1215),y-4*s,Math.max(5,10*s),c);txt(c.g.best?c.g.best.toFixed(1)+' m':'-',X(1560),y,Math.max(11,22*s),i===K.turn?'#ffd23f':'#fff','right');txt(c.g.jumps+'/'+G.v,X(1330),y,Math.max(10,16*s),'#9fb0cc','center');});
  const hum=cur.human;txt((cur.label||'Robot')+"'s jump",X(500),Y(40),Math.max(16,32*s),'#fff','center');
  if(K.phase==='inrun'||K.phase==='intro'){sjBanner(X,Y,s,hum?'HOLD the button to speed up, RELEASE in the green zone!':'Get ready...');
    rrect(X(330),Y(98),780*s,26*s,12*s,'rgba(14,22,48,.75)');rrect(X(330+780*.82),Y(98),780*.18*s,26*s,12*s,'#46c46a');ctx.fillStyle='#fff';ctx.fillRect(X(330+780*Math.min(1,K.s))-3*s,Y(92),6*s,38*s);
    rrect(X(330),Y(132),780*s,10*s,5*s,'rgba(14,22,48,.5)');rrect(X(330),Y(132),Math.max(6,780*s*K.v),10*s,5*s,'#ffd23f');txt('ramp and speed',X(1110),Y(150),Math.max(12,19*s),'#fff','right');}
  else if(K.phase==='flight'){sjBanner(X,Y,s,hum?'HOLD to lean forward, let go to sit up: stay in the green band!':'In the air!');
    rrect(X(330),Y(98),780*s,26*s,12*s,'rgba(14,22,48,.75)');const id=sjIdeal(K.fl);rrect(X(330+780*(id-.13)),Y(98),780*.26*s,26*s,12*s,'#46c46a');ctx.fillStyle='#fff';ctx.fillRect(X(330+780*K.th)-3*s,Y(92),6*s,38*s);txt('body',X(1110),Y(150),Math.max(12,19*s),'#fff','right');}
  drawFxWorld(v);
 }};

/* ---- 23. JUNGLE DASH: a third-person run and jump race: LEFT / RIGHT change lane, the big button JUMPS ---- */
const JD_VIEW=26;
const JUNGLE={id:'jungle',name:'Jungle Dash',screen:'vertical',
 blurb:'Race down the jungle path! LEFT and RIGHT change lane, the big button JUMPS. Leap over crates and pits and grab the fruit: every fruit makes your time faster!',
 lens:[{n:'Short run',v:100},{n:'Normal run',v:150},{n:'Long run',v:210}],lenDef:1,cap:v=>v/4.5+18,bestHigh:false,
 plan(R,len){const ev=[];let d=14,k=0;
  while(d<len-12){const r=R();
   if(r<.42){const a=Math.floor(R()*3);ev.push({d,lane:a,kind:'crate'});if(R()<.4)ev.push({d,lane:(a+1+Math.floor(R()*2))%3,kind:'crate'});}
   else if(r<.66)ev.push({d,lane:1,kind:'pit',w:2.6});
   else{const l=Math.floor(R()*3);for(let i=0;i<4;i++)ev.push({d:d+i*1.8,lane:l,kind:'fruit'});}
   if(k%2===1){const l=Math.floor(R()*3);for(let i=0;i<3;i++)ev.push({d:d+4+i*1.8,lane:l,kind:'fruit'});}
   d+=8+R()*3.5;k++;}
  return ev.sort((a,b)=>a.d-b.d);},
 init(c){return {d:0,lane:1,pos:1,y:0,vy:0,stumble:0,fruit:0,done:{},safeT:0,aiT:0};},
 step(c,inp,dt,P){
  const g=c.g;g.lane=clamp(g.lane-(inp.l|0)+(inp.r|0),0,2);g.pos+=(g.lane-g.pos)*Math.min(1,dt*12);
  if((inp.ok||inp.u)&&g.y<=0&&g.vy<=0){g.vy=8.6;g.y=.001;if(c.human)beep(520,.05);}
  if(g.y>0||g.vy>0){g.vy-=26*dt;g.y+=g.vy*dt;if(g.y<=0){g.y=0;g.vy=0;}}
  g.stumble=Math.max(0,g.stumble-dt);g.safeT=Math.max(0,g.safeT-dt);
  g.d+=(g.stumble>0?3.2:9)*dt;
  for(let i=0;i<G.sched.length;i++){const o=G.sched[i];if(o.d>g.d+3)break;if(g.done[i])continue;
   if(o.kind==='pit'){if(g.d>o.d&&g.d<o.d+o.w){if(g.y<.3&&g.safeT<=0){g.d=o.d-1.2;g.stumble=.9;g.safeT=1;g.y=0;g.vy=0;setPose(c,'dizzy',.8);pop(c,'SPLASH!','#9be3ff');if(c.human)beep(160,.25);}}else if(g.d>=o.d+o.w)g.done[i]=1;}
   else if(g.d>=o.d){g.done[i]=1;if(Math.abs(g.pos-o.lane)<.55*P.win){
     if(o.kind==='crate'){if(g.y<.75){g.stumble=.7;setPose(c,'fumble',.6);pop(c,'OOF!','#ff9ec4');if(c.human)beep(140,.2);}}
     else if(g.y<2.4){g.fruit++;pop(c,'+fruit','#ffb347');if(c.human)beep(700+g.fruit*20,.05);}}}}
  if(g.d>=G.v){g.d=G.v;c.finished=true;c.finT=Math.max(3,G.t-g.fruit*.3);c.lastT=G.t;setPose(c,'cheer',3);if(c.human)beep(880,.3);return;}
  if(g.stumble<=0&&c.pose==='idle'&&g.y<=0)setPose(c,'run',.15);
 },
 ai(c,dt,P){
  const g=c.g,o=Object.assign({},NO_INPUT);g.aiT-=dt;if(g.aiT>0)return o;g.aiT=.04+(1-c.skill)*.1*rand();
  const cost=[0,0,0];let jumpPit=false,crateNow=false;
  for(let i=0;i<G.sched.length;i++){const ob=G.sched[i];if(g.done[i]||ob.d<g.d-.3)continue;const dd=ob.d-g.d;if(dd>11)break;
   if(ob.kind==='pit'){if(dd<2.1)jumpPit=true;}
   else if(ob.kind==='crate'){cost[ob.lane]+=dd<6?10:3;if(ob.lane===g.lane&&dd<2.5&&dd>.3)crateNow=true;}
   else cost[ob.lane]-=1;}
  let best=g.lane;for(const l of [g.lane-1,g.lane+1])if(l>=0&&l<=2&&cost[l]<cost[best]-1)best=l;
  if(best<g.lane&&rand()>(1-c.skill)*.45)o.l=1;else if(best>g.lane&&rand()>(1-c.skill)*.45)o.r=1;
  if((jumpPit||(crateNow&&best===g.lane))&&g.y<=0&&rand()>(1-c.skill)*.4)o.ok=1;
  return o;},
 progress(c){return c.g?c.g.d/G.v*1000:0;},maxProgress(){return 1000;},barEnd(){return '\u2605';},
 rank(a,b){if(a.finished!==b.finished)return a.finished?-1:1;if(a.finished)return a.finT-b.finT||a.ci-b.ci;return (b.g?b.g.d:0)-(a.g?a.g.d:0)||a.ci-b.ci;},
 status(c){return c.finished?c.finT.toFixed(1)+' s':Math.round(100*(c.g?c.g.d:0)/G.v)+'%';},
 resultText(c){return c.finished?c.finT.toFixed(2)+' s':Math.round(100*(c.g?c.g.d:0)/G.v)+'%';},
 bestOf(c){return c.finished?c.finT:null;},
 banner(c){return G.t<3.5?'LEFT / RIGHT = LANE   BUTTON = JUMP!':null;},
 draw(c,b){
  const g=c.g,cx=b.x+b.w/2,top=b.y+b.h*.14,by=b.y+b.h*.84,lwB=Math.min(b.w*.3,b.h*.2),lwT=lwB*.4,S=Math.min(b.h*.26,lwB*1.9),V=JD_VIEW;
  const sky=ctx.createLinearGradient(0,b.y,0,top+20);sky.addColorStop(0,'#7fd8c8');sky.addColorStop(1,'#d9f5d0');ctx.fillStyle=sky;ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.fillStyle='#2f8a4e';ctx.fillRect(b.x,top,b.w,b.y+b.h-top);
  const px=(l,p)=>cx+(l-1)*(lwT+(lwB-lwT)*p),yy=p=>top+(by+S*.12-top)*p,sz=p=>.25+.75*Math.max(0,p);
  ctx.fillStyle='#b98a52';ctx.beginPath();ctx.moveTo(px(-.5,0),yy(0));ctx.lineTo(px(2.5,0),yy(0));ctx.lineTo(px(2.5,1.1),yy(1.1));ctx.lineTo(px(-.5,1.1),yy(1.1));ctx.fill();
  ctx.strokeStyle='rgba(90,60,30,.35)';ctx.lineWidth=2;for(let l=.5;l<2.5;l++){ctx.beginPath();ctx.moveTo(px(l,0),yy(0));ctx.lineTo(px(l,1.1),yy(1.1));ctx.stroke();}
  for(let k=0;k<8;k++){const p=((g.d*.12+k/8)%1),s=sz(p),y=yy(p);for(const side of [-1,1]){const x=cx+side*(lwT*1.9+(lwB*1.9-lwT*1.9)*p);ctx.fillStyle='#6b4a2b';ctx.fillRect(x-s*lwB*.05,y-s*lwB*.8,s*lwB*.1,s*lwB*.8);ctx.fillStyle='#1f7a3c';ctx.beginPath();ctx.ellipse(x,y-s*lwB*.9,s*lwB*.34,s*lwB*.2,0,0,7);ctx.fill();}}
  for(let i=0;i<G.sched.length;i++){const o=G.sched[i];if(o.kind!=='pit')continue;const u0=(o.d-g.d)/V,u1=(o.d+o.w-g.d)/V;if(u1<-.05||u0>1)continue;const p0=1-Math.max(-.05,u0),p1=1-Math.min(1,u1);
   ctx.fillStyle='#1a1208';ctx.beginPath();ctx.moveTo(px(-.5,p0),yy(p0));ctx.lineTo(px(2.5,p0),yy(p0));ctx.lineTo(px(2.5,p1),yy(p1));ctx.lineTo(px(-.5,p1),yy(p1));ctx.fill();ctx.fillStyle='rgba(255,120,40,.35)';ctx.fillRect(px(-.5,p0),yy(p0)-3,px(2.5,p0)-px(-.5,p0),4);}
  for(let i=G.sched.length-1;i>=0;i--){const o=G.sched[i];if(o.kind==='pit'||g.done[i])continue;const u=(o.d-g.d)/V;if(u>1||u<-.04)continue;const p=1-u,x=px(o.lane,p),y=yy(p),s=sz(p)*lwB;
   if(o.kind==='crate'){ctx.fillStyle='#c8873a';ctx.strokeStyle='#5a3414';ctx.lineWidth=Math.max(2,s*.05);ctx.fillRect(x-s*.32,y-s*.62,s*.64,s*.62);ctx.strokeRect(x-s*.32,y-s*.62,s*.64,s*.62);ctx.beginPath();ctx.moveTo(x-s*.32,y-s*.62);ctx.lineTo(x+s*.32,y);ctx.moveTo(x+s*.32,y-s*.62);ctx.lineTo(x-s*.32,y);ctx.stroke();}
   else{glow(x,y-s*.3,s*.25,'#ffb347',.35);ctx.fillStyle='#ff8c1a';ctx.strokeStyle='#7a3b00';ctx.lineWidth=Math.max(1.5,s*.04);ctx.beginPath();ctx.arc(x,y-s*.3,s*.16,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#46c46a';ctx.beginPath();ctx.ellipse(x+s*.05,y-s*.47,s*.07,s*.035,-.5,0,7);ctx.fill();}}
  const rx=px(g.pos,1),ry=by+S*.12;ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(rx,ry+S*.02,S*.3,S*.07,0,0,7);ctx.fill();
  drawRobot(c,rx,ry-g.y*S*.38,S,c.pose);
  ctx.fillStyle='rgba(14,22,48,.7)';ctx.beginPath();ctx.roundRect(b.x+8,b.y+b.h*.06,86,26,13);ctx.fill();ctx.fillStyle='#ff8c1a';ctx.beginPath();ctx.arc(b.x+24,b.y+b.h*.06+13,8,0,7);ctx.fill();txt(g.fruit+'',b.x+64,b.y+b.h*.06+19,17,'#fff','center');
  drawFx(c,rx,ry-S*.8-g.y*S*.38,Math.min(26,b.w*.09));
 }};

/* ---- 24. CIRCLE BREAKOUT: each robot guards a piece of the ring, bricks fill the middle, balls bounce around ---- */
const BR_R=400,BR_CX=800,BR_CY=450,BR_RINGS=[{r:120,n:10},{r:164,n:14},{r:208,n:18},{r:252,n:22}],BR_TH=34,BR_COL=['#ff6b6b','#ffd23f','#7ee081','#4cc9f0'],TAU=Math.PI*2;
const brNorm=a=>{a%=TAU;return a<0?a+TAU:a;},brDiff=(a,b)=>{const d=brNorm(a-b);return d>Math.PI?d-TAU:d;};
const brCen=i=>Math.PI/2+i*TAU/players.length;
function brBricks(){return BR_RINGS.map(r=>Array.from({length:r.n},()=>1));}
function brServe(b){b.x=BR_CX;b.y=BR_CY;const a=Math.random()*TAU;b.vx=Math.cos(a)*360;b.vy=Math.sin(a)*360;}
/* paddle size follows the player's level: Tiny / Easy = wider, Normal = standard, Pro = narrower; Adaptive slides between Normal and Tiny as help changes */
const brHalf=(c,sec)=>{const w=prm(c).win;return sec*.32*(w>=1?1+(w-1)*.375:1-(1-w)*1.6);};
const BREAKOUT={id:'breakout',name:'Circle Breakout',shared:true,
 blurb:'Every robot guards one part of the big circle with a paddle: push the stick to slide it. The paddle is wide on Tiny, standard on Normal and small on Pro. Bounce the balls back, smash the bricks in the middle (you score the bricks your last bounce hit) and do not let a ball escape through your part!',
 lens:[{n:'45 seconds',v:45},{n:'60 seconds',v:60},{n:'90 seconds',v:90}],lenDef:1,
 plan(R,v){G.br={ready:false,balls:[],bricks:null,rebuild:0};return null;},
 init(c){return {off:0,in:{mx:0,my:0,ok:0}};},
 step(c,inp,dt,P){c.g.in=inp;},
 world(dt){
  const B=G.br,n=players.length,sec=TAU/n;
  if(!B.ready){B.ready=true;B.bricks=brBricks();for(let i=0;i<(n>2?3:2);i++){const b={x:0,y:0,vx:0,vy:0,last:null,wait:i*.7};brServe(b);B.balls.push(b);}}
  players.forEach((c,i)=>{const g=c.g,inp=stubInp(g),a=brCen(i)+g.off,lim=Math.max(0,sec/2-brHalf(c,sec)-.02);g.off=clamp(g.off+((inp.mx||0)*-Math.sin(a)+(inp.my||0)*Math.cos(a))*2.6*dt,-lim,lim);inp.ok=0;});
  if(B.bricks.every(r=>r.every(k=>!k))){B.rebuild+=dt;if(B.rebuild>1.5){B.bricks=brBricks();B.rebuild=0;}}
  for(const b of B.balls){
   if(b.wait>0){b.wait-=dt;continue;}
   b.x+=b.vx*dt;b.y+=b.vy*dt;let dx=b.x-BR_CX,dy=b.y-BR_CY,r=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),nx=dx/r,ny=dy/r;
   for(let ri=0;ri<BR_RINGS.length;ri++){const R=BR_RINGS[ri];if(Math.abs(r-R.r)<BR_TH/2+13){const k=Math.floor(brNorm(ang)/(TAU/R.n)%R.n);
     if(B.bricks[ri][k]){B.bricks[ri][k]=0;const vn=b.vx*nx+b.vy*ny;b.vx-=2*vn*nx;b.vy-=2*vn*ny;const side=r>R.r?1:-1;b.x=BR_CX+nx*(R.r+side*(BR_TH/2+14));b.y=BR_CY+ny*(R.r+side*(BR_TH/2+14));
      if(b.last){b.last.score++;b.last.lastT=G.t;popAt(b.x,b.y,'+1',b.last.color);if(b.last.human)beep(500+ri*80,.04);}burst(b.x,b.y,BR_COL[ri],8,180);break;}}}
   dx=b.x-BR_CX;dy=b.y-BR_CY;r=Math.hypot(dx,dy)||1;ang=Math.atan2(dy,dx);nx=dx/r;ny=dy/r;
   if(r>=BR_R-19){const pi=Math.floor(brNorm(ang-(brCen(0)-sec/2))/sec)%n,pc=players[pi],half=brHalf(pc,sec),ap=brCen(pi)+pc.g.off,dA=brDiff(ang,ap),vn=b.vx*nx+b.vy*ny;
    if(vn>0&&Math.abs(dA)<half+18/BR_R){b.vx-=2*vn*nx;b.vy-=2*vn*ny;const rot=clamp(dA/half,-1,1)*.42,cs=Math.cos(rot),sn=Math.sin(rot),vx=b.vx*cs-b.vy*sn,vy=b.vx*sn+b.vy*cs,sp=Math.min(720,Math.hypot(vx,vy)*1.035+6),m=Math.hypot(vx,vy)||1;b.vx=vx/m*sp;b.vy=vy/m*sp;b.x=BR_CX+nx*(BR_R-20);b.y=BR_CY+ny*(BR_R-20);b.last=pc;burst(b.x,b.y,pc.color,6,160);if(pc.human)beep(300,.04);}
    else if(r>BR_R+12){pc.score=Math.max(0,pc.score-pen(prm(pc),1));popAt(BR_CX+nx*(BR_R-60),BR_CY+ny*(BR_R-60),'-1','#ff9ec4');G.shake=.3;if(pc.human)beep(130,.2);brServe(b);b.wait=1;b.last=null;}}
   const sp=Math.hypot(b.vx,b.vy);if(sp<300&&sp>0){b.vx*=300/sp;b.vy*=300/sp;}
  }
 },
 ai(c,dt,P){
  const g=c.g,B=G.br,o=Object.assign({},NO_INPUT);if(!B||!B.ready)return o;
  const i=players.indexOf(c),sec=TAU/players.length,cen=brCen(i);let tgt=null,bt=1e9;
  for(const b of B.balls){if(b.wait>0)continue;const dx=b.x-BR_CX,dy=b.y-BR_CY,r=Math.hypot(dx,dy),vr=(b.vx*dx+b.vy*dy)/(r||1);if(vr<=0)continue;const t=(BR_R-r)/vr,ang=Math.atan2(b.y+b.vy*t-BR_CY,b.x+b.vx*t-BR_CX),da=brDiff(ang,cen);if(Math.abs(da)<sec/2+.25&&t<bt){bt=t;tgt=da;}}
  const err=(tgt===null?0:tgt)-g.off;if(Math.abs(err)>.04&&rand()>(1-c.skill)*.06){const a=cen+g.off,s=Math.sign(err);o.mx=-Math.sin(a)*s;o.my=Math.cos(a)*s;}
  return o;},
 progress(c){return c.score*SCORE_UNIT/3;},
 status(c){return c.score+(c.score===1?' pt':' pts');},
 drawShared(b){
  const v=arenaView(b),s=v.s,B=Object.assign({balls:[],bricks:brBricks()},G.br||{}),n=players.length,sec=TAU/n,X=x=>v.ox+x*s,Y=y=>v.oy+y*s,cx=X(BR_CX),cy=Y(BR_CY);
  arenaFloor(b,v,'rgba(14,16,40,.95)');
  ctx.fillStyle='rgba(30,36,80,.9)';ctx.beginPath();ctx.arc(cx,cy,BR_R*s,0,7);ctx.fill();
  players.forEach((c,i)=>{const a0=brCen(i)-sec/2;ctx.strokeStyle=c.color;ctx.globalAlpha=.4;ctx.lineWidth=Math.max(4,16*s);ctx.beginPath();ctx.arc(cx,cy,(BR_R+4)*s,a0+.02,a0+sec-.02);ctx.stroke();ctx.globalAlpha=1;});
  const BK=B.bricks||brBricks();BR_RINGS.forEach((R,ri)=>{const w=TAU/R.n;for(let k=0;k<R.n;k++){if(!BK[ri][k])continue;ctx.fillStyle=BR_COL[ri];ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=Math.max(1.5,3*s);ctx.beginPath();ctx.arc(cx,cy,(R.r+BR_TH/2-2)*s,k*w+.012,(k+1)*w-.012);ctx.arc(cx,cy,(R.r-BR_TH/2+2)*s,(k+1)*w-.012,k*w+.012,true);ctx.closePath();ctx.fill();ctx.stroke();}});
  players.forEach((c,i)=>{const a=brCen(i)+c.g.off,half=brHalf(c,sec);ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(6,32*s);ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,(BR_R-8)*s,a-half,a+half);ctx.stroke();ctx.strokeStyle=c.color;ctx.lineWidth=Math.max(4,24*s);ctx.beginPath();ctx.arc(cx,cy,(BR_R-8)*s,a-half,a+half);ctx.stroke();ctx.lineCap='butt';drawBadge(cx+Math.cos(a)*(BR_R-62)*s,cy+Math.sin(a)*(BR_R-62)*s,Math.max(6,13*s),c);});
  for(const bl of B.balls){if(bl.wait>0)continue;glow(X(bl.x),Y(bl.y),24*s,'#fff',.3);ctx.fillStyle='#fff';ctx.strokeStyle=bl.last?bl.last.color:'#999';ctx.lineWidth=Math.max(2,4*s);ctx.beginPath();ctx.arc(X(bl.x),Y(bl.y),13*s,0,7);ctx.fill();ctx.stroke();}
  drawFxWorld(v);
 }};

const GAMES=[BOLT,SURGE,DASH,STAMP,COPY,CATCH,SKI,JUNGLE,BUMP,PAINT,RUSH,GOAL,HOT,LASER,TUG,CROWN,ICE,RELAY,MINES,GOLF,SNAKE,FROG,SKIJUMP,BREAKOUT].map(g=>Object.assign({},GAME_DEF,g));
