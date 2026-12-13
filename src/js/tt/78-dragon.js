/* ===== SLEEPY DRAGON BAND =====  Stand on an instrument (drum, bell or horn) and press when the glowing notes reach the line. Every few seconds a BIG chord comes: all three instruments at once.
   Eight perfect chords wake the dragon (happy). A missed chord just comes round again. Small notes (bell and horn) are extra fun. Helper robots play the instruments nobody stands on. */
const DR_PADS=[{x:350,y:555,c:'#ff6b6b',n:'DRUM'},{x:640,y:555,c:'#ffd43b',n:'BELL'},{x:930,y:555,c:'#4dabf7',n:'HORN'}];
const DR_HIT=465,DR_TOP=235,DR_AHEAD=2.2,DR_GAP=2.7,DR_WIN=8;
const DragonGame={id:'dragon',name:'Sleepy Dragon Band',color:'#51cf66',
  blurb:'Wake the sleepy dragon with music! Stand on the drum, the bell or the horn. When the big glowing notes reach the line, press your button together. Eight good chords wake the dragon.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField('#6a4fb3','#3d2f7a',[[70,180],[1210,170]]);this.notes=[];this.chords=[];this.next=3.2;this.wake=0;this.msg='';this.msgT=0;this.pulse=[0,0,0];this.nudge=[0,0,0];
    players.forEach((p,k)=>{p.x=DR_PADS[k%3].x+(k>2?(k-2)*50:0);p.y=DR_PADS[k%3].y-(k>2?20:0);p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.kl=undefined;p.jit=rnd(-.08,.08);});},
  progress(){return this.wake+'/'+DR_WIN+' chords'+(this.won?' WON':'');},
  spawn(T){const ch={T,notes:[],done:false};for(let k=0;k<3;k++){const n={T,lane:k,big:true,hit:false};this.notes.push(n);ch.notes.push(n);}
    for(const [lane,dt] of [[1,1.35],[2,.675],[2,1.35],[2,2.025]])this.notes.push({T:T+dt,lane,big:false,hit:false});this.chords.push(ch);},
  tone_(k){[()=>{tone(110,.14,'sine',.16,0,55);noise(.06,.08,500);},()=>{tone(880,.4,'sine',.1);tone(1320,.3,'sine',.04);},()=>{tone(330,.45,'sawtooth',.06,0,300);}][k]();},
  update(dt){this.t+=dt;pgTick(dt);this.msgT=Math.max(0,this.msgT-dt);for(let k=0;k<3;k++){this.pulse[k]=Math.max(0,this.pulse[k]-dt*3);this.nudge[k]=Math.max(0,this.nudge[k]-dt);}
    if(!this.won){
      while(this.next<this.t+DR_AHEAD+.5){this.spawn(this.next);this.next+=DR_GAP;}
      for(const p of players){if(!p.in.pressed)continue;let lane=-1,bd=1e9;DR_PADS.forEach((q,k)=>{const d=dist(p.x,p.y,q.x,q.y);if(d<=105&&d<bd){bd=d;lane=k;}});
        if(lane<0){say(p,'arrow',1.2);popText('walk onto an instrument!',p.x,p.y-110,'#cfe3ff',18);continue;}   // always friendly: tell what to do, never what went wrong
        this.pulse[lane]=1;this.tone_(lane);let best=null;for(const n of this.notes)if(n.lane===lane&&!n.hit&&Math.abs(n.T-this.t)<=.5&&(!best||Math.abs(n.T-this.t)<Math.abs(best.T-this.t)))best=n;
        if(best){const e=Math.abs(best.T-this.t);best.hit=true;burst(DR_PADS[lane].x,DR_HIT,best.big?14:7,{col:DR_PADS[lane].c,speed:150,add:true});if(best.big)popText(e<.16?'GREAT!':'Good!',DR_PADS[lane].x,DR_HIT-70,e<.16?'#7ee081':'#fff6a0',e<.16?30:24);}
        else popText('wait for the glowing star...',DR_PADS[lane].x,DR_HIT-80,'#cfe3ff',17);}
      for(const ch of this.chords)if(!ch.done&&this.t>=ch.T+.55){ch.done=true;if(ch.notes.every(n=>n.hit)){this.wake++;this.msg='PERFECT CHORD!';this.msgT=1.4;sfx('good');confetti(640,150,16);if(this.wake>=DR_WIN)winNow(this);}else{const miss=ch.notes.filter(n=>!n.hit).map(n=>n.lane);miss.forEach(k=>this.nudge[k]=2.2);this.msg='Almost! The '+miss.map(k=>DR_PADS[k].n).join(' and the ')+(miss.length>1?' want':' wants')+' to play too';this.msgT=2;}}
      this.notes=this.notes.filter(n=>n.T>this.t-1);this.chords=this.chords.filter(c=>c.T>this.t-3);
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const k=kdLane(p,DR_PADS,100),pad=DR_PADS[k];K.goto(pad.x+((p.i%2)?36:-36)*(p.i>2?1:0),pad.y+8,14);
    if(kdOn(p,pad,100))for(const n of this.notes)if(n.lane===k&&!n.hit&&Math.abs(n.T-this.t-p.jit)<.04){K.press(.2);break;}
    return I;},
  dragon(){const t=animClock,k=this.wake/DR_WIN,cx=640,cy=150,fr=this.won||(this.msgT>0&&this.msg[0]==='P')?3:(k<.12?0:(k<.5?1:2)),spr=ks('kit_dragon',fr,cx,cy+80+Math.sin(t*(1+k*5))*3,fr===0?112:176);if(!spr){ctx.save();ctx.translate(cx,cy);const sc=1+.04*Math.sin(t*(1+k*5))*(.4+k);ctx.scale(sc,sc);
    ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.fillStyle='#7ed957';ctx.beginPath();ctx.ellipse(-110,40,70,36,-.2,0,7);ctx.fill();ctx.stroke();   // tail
    ctx.fillStyle='#4fb83a';for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(d*70,10);ctx.quadraticCurveTo(d*150,-60-k*30,d*170,0);ctx.quadraticCurveTo(d*130,20,d*70,36);ctx.fill();ctx.stroke();}   // wings
    ctx.fillStyle='#7ed957';ctx.beginPath();ctx.ellipse(0,20,92,70,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#c6f0a6';ctx.beginPath();ctx.ellipse(0,44,60,38,0,0,7);ctx.fill();
    ctx.fillStyle='#ffd23f';for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(d*44,-44);ctx.lineTo(d*58,-82);ctx.lineTo(d*26,-52);ctx.closePath();ctx.fill();ctx.stroke();}   // horns
    const open=k>.12||this.msgT>0&&this.msg[0]==='P';ctx.strokeStyle='#243050';ctx.lineWidth=4;
    for(const d of [-1,1]){if(open||this.won){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(d*30,-10,13,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(d*30,-8,6.5,0,7);ctx.fill();}else{ctx.beginPath();ctx.arc(d*30,-8,12,.15*Math.PI,.85*Math.PI);ctx.stroke();}}
    ctx.fillStyle='#ff8fab';ctx.beginPath();ctx.arc(-22,26,6,0,7);ctx.arc(22,26,6,0,7);ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#243050';ctx.beginPath();ctx.arc(0,24,16,.1*Math.PI,.9*Math.PI,k<.3&&!this.won);ctx.stroke();
    ctx.restore();}if(k<.5&&!this.won){const f=(t*.8)%1;txt('Z',cx+110+f*30,cy-40-f*50,26-f*8,'rgba(255,255,255,'+(1-f)+')');txt('z',cx+130+((f+.5)%1)*20,cy-30-((f+.5)%1)*40,20,'rgba(255,255,255,.7)');}},
  draw(){const t=animClock;ctx.save();ctx.drawImage(this.layer,0,0);
    for(let i=0;i<40;i++){ctx.fillStyle='rgba(255,255,255,'+(.2+.3*Math.abs(Math.sin(t+i)))+')';ctx.fillRect((i*131)%W,(i*71)%260,3,3);}
    this.dragon();
    DR_PADS.forEach((q,k)=>{ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(q.x-40,DR_TOP,80,DR_HIT-DR_TOP+30);ctx.fillStyle=q.c+'66';ctx.fillRect(q.x-48,DR_HIT-4,96,8);});
    for(const n of this.notes){const q=DR_PADS[n.lane],y=DR_HIT-(n.T-this.t)/DR_AHEAD*(DR_HIT-DR_TOP);if(y<DR_TOP-30||y>DR_HIT+60)continue;const a=clamp((y-DR_TOP)/60,0,1);ctx.save();ctx.globalAlpha=n.hit?.25:a;
      if(n.big){glow(q.x,y,52,q.c,.6);ctx.fillStyle=q.c;ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(q.x,y,28,0,7);ctx.fill();ctx.stroke();star(q.x,y,14,0,'#fff');}
      else{ctx.fillStyle=q.c;ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x,y,13,0,7);ctx.fill();ctx.stroke();}ctx.restore();}
    DR_PADS.forEach((q,k)=>{const empty=!players.some(p=>kdOn(p,q,100))&&this.t>1.5,hint=this.nudge[k]>0||empty;if(hint){ctx.save();ctx.globalAlpha=.5+.4*Math.abs(Math.sin(t*5));ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.beginPath();ctx.arc(q.x,q.y,80,0,7);ctx.stroke();ctx.restore();const yy=q.y-112+Math.abs(Math.sin(t*6))*-12;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q.x,yy+18);ctx.lineTo(q.x-16,yy-8);ctx.lineTo(q.x+16,yy-8);ctx.closePath();ctx.fill();ctx.stroke();if(empty&&this.nudge[k]<=0)txt('stand here!',q.x,yy-16,16,'#fff');}
      kdPad(q.x,q.y,66+this.pulse[k]*8,q.c,q.n,this.pulse[k]>0);
      if(k===0){ctx.fillStyle=q.c;ctx.beginPath();ctx.ellipse(q.x,q.y-76,38,14,0,0,7);ctx.fill();}});
    const L=players.slice().sort((a,b)=>a.y-b.y);for(const p of L){drawBot(p,p.x,p.y,70,p.in.act||this.pulse[kdLane0(p)]>.5?'cheer':(p.moving?'run':'idle'),p.face,{bob:p.moving?Math.sin(t*10+p.i)*2:0});drawTag(p,p.x,p.y-94,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'');}
    for(const p of players)drawSay(p,p.x,p.y-118);fxDraw();ctx.restore();
    if(this.msgT>0)kdBanner(this.msg,this.msg[0]==='P'?'#40d96b':'#4dabf7',this.msg[0]==='A'?470:400,this.msg[0]==='A'?300:250,100);
    pgHud('DRAGON WAKES',DR_WIN,this.wake,()=>'#51cf66');tipBar(this,'Stand on the drum, the bell or the horn. When the BIG glowing notes reach the line, everybody press together!',24);
    if(this.won)winOverlay(this,'THE DRAGON IS AWAKE!','What a band!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#6a4fb3','#3d2f7a');ctx.fillStyle='#7ed957';ctx.beginPath();ctx.ellipse(x+w/2,y+h*.35,w*.2,h*.22,0,0,7);ctx.fill();ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#243050';ctx.lineWidth=4;for(const d of [-1,1]){ctx.beginPath();ctx.arc(x+w/2+d*w*.07,y+h*.33,h*.04,.15*Math.PI,.85*Math.PI);ctx.stroke();}
    DR_PADS.forEach((q,k)=>{const px=x+w*(.25+k*.25),py=y+h*.82;ctx.fillStyle=q.c;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,h*.1,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(px,y+h*(.6-.04*Math.sin(t*3+k)),h*.07,0,7);ctx.fill();});
    ctx.fillStyle='#fff';ctx.font='900 '+Math.round(h*.16)+'px sans-serif';ctx.textAlign='center';ctx.fillText('Zzz',x+w*.74,y+h*.2);ctx.restore();}
};
function kdLane0(p){let b=0,bd=1e9;DR_PADS.forEach((q,k)=>{const d=dist(p.x,p.y,q.x,q.y);if(d<bd){bd=d;b=k;}});return b;}
