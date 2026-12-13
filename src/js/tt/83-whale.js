/* ===== WHALE SONG =====  The friendly whale sings a short tune of three kinds of notes. Stand on a note bubble (low, middle or high) and press when it is your note's turn. Sing the whole tune back to the whale!
   Five tunes, getting longer. A wrong note just means the whale sings the tune again. Helper robots sing the notes nobody stands on. */
const WH_PADS=[{x:350,y:555,c:'#4dabf7',n:'LOW',f:262},{x:640,y:555,c:'#51cf66',n:'MIDDLE',f:330},{x:930,y:555,c:'#cc5de8',n:'HIGH',f:440}],WH_LEN=[2,3,4,4,5];
const WhaleGame={id:'whale',name:'Whale Song',color:'#4cc9f0',
  blurb:'A friendly whale sings a tune! Stand on a note bubble and sing when it is your turn. Listen carefully and sing the tune back together. Five tunes make the whale very happy.',
  init(){this.t=0;this.won=false;this.winT=0;this.song=0;this.msg='';this.msgT=0;this.pulse=[0,0,0];this.layer=this.makeLayer();this.startSong();
    players.forEach((p,k)=>{p.x=WH_PADS[k%3].x+(k>2?(k-2)*50:0);p.y=WH_PADS[k%3].y-(k>2?20:0);p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.kl=undefined;p.jit=rnd(.1,.5);});},
  progress(){return this.song+'/5 tunes'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1c6ea4');gr.addColorStop(1,'#0b2f66');g.fillStyle=gr;g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+(.05+rng()*.1)+')';g.beginPath();g.arc(rng()*W,rng()*H,rng()*6+2,0,7);g.fill();}g.fillStyle='#8a6f4a';g.fillRect(0,660,W,60);for(let x=0;x<W;x+=90){g.fillStyle='#e0668a';g.beginPath();g.arc(x+20,660,16,Math.PI,0);g.fill();}});},
  startSong(){const L=WH_LEN[Math.min(this.song,4)];let s;do{s=Array.from({length:L},()=>Math.floor(Math.random()*3));}while((L>=3&&new Set(s).size<3)||(L===2&&s[0]===s[1])||s.some((v,i)=>i>1&&v===s[i-1]&&v===s[i-2]));
    this.seq=s;this.ph='call';this.pt=-.8;this.ci=-1;this.e=0;this.idle=0;this.lastHit=-9;},
  sing(k){this.pulse[k]=1;tone(WH_PADS[k].f,.5,'sine',.12);tone(WH_PADS[k].f*2,.4,'sine',.04);},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;this.msgT=Math.max(0,this.msgT-dt);for(let k=0;k<3;k++)this.pulse[k]=Math.max(0,this.pulse[k]-dt*2.5);
    if(!this.won){
      if(this.ph==='call'){const ci=Math.floor(this.pt/.95);if(this.pt>=0&&ci!==this.ci&&ci<this.seq.length){this.ci=ci;this.sing(this.seq[ci]);}
        if(this.pt>=this.seq.length*.95+.4){this.ph='turn';this.pt=0;this.e=0;this.idle=0;this.lastHit=this.t;this.msg='YOUR TURN!';this.msgT=1.4;}}
      else if(this.ph==='turn'){this.idle+=dt;
        const sungNow=new Set();for(const p of players){if(!p.in.pressed)continue;let lane=-1,bd=1e9;WH_PADS.forEach((q,k)=>{const d=dist(p.x,p.y,q.x,q.y);if(d<=105&&d<bd){bd=d;lane=k;}});
          if(lane<0){say(p,'arrow',1.2);continue;}if(sungNow.has(lane))continue;sungNow.add(lane);this.sing(lane);this.idle=0;   // two robots pressing on the same bubble in the same instant sing ONE note
          if(this.seq[this.e]===lane){this.e++;this.lastHit=this.t;burst(WH_PADS[lane].x,WH_PADS[lane].y-60,10,{col:WH_PADS[lane].c,speed:140,add:true});}
          else{this.ph='again';this.pt=0;sfx('oops');this.msg='Listen again!';this.msgT=1.6;break;}}
        if(this.idle>14&&this.ph==='turn'){this.idle=11;const lane=this.seq[this.e];this.sing(lane);this.e++;this.lastHit=this.t;}   // somebody is busy: the whale helps with this note
        if(this.ph==='turn'&&this.e>=this.seq.length){this.song++;this.ph='cheer';this.pt=0;sfx('good');confetti(640,260,24);this.msg=this.song>=5?'WHALE SONG!':'Lovely tune!';this.msgT=1.8;if(this.song>=5)winNow(this);}}
      else if(this.ph==='again'&&this.pt>1.5){this.ph='call';this.pt=-.6;this.ci=-1;this.e=0;}
      else if(this.ph==='cheer'&&this.pt>1.9&&!this.won)this.startSong();
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const k=kdLane(p,WH_PADS,100),pad=WH_PADS[k];K.goto(pad.x+(p.i>2?(p.i%2?36:-36):0),pad.y+8,14);
    if(this.ph==='turn'&&kdOn(p,pad,100)&&this.seq[this.e]===k&&this.t-this.lastHit>.7+p.jit)K.press(.3);return I;},
  draw(){const t=animClock;ctx.save();ctx.drawImage(this.layer,0,0);
    // the whale
    const bob=Math.sin(t*1.4)*6,sing=this.ph==='call'&&this.pt>=0?(1-(this.pt%.95)/.95):0;const wf=this.ph==='cheer'||this.won?2:(this.ph==='call'&&this.pt>=0&&(this.pt%.95)<.6?1:(this.ph==='again'?3:0));if(!ks('kit_whale',wf,640,230+bob,0,{w:440,mid:true})){ctx.save();ctx.translate(640,230+bob);ctx.strokeStyle='#243050';ctx.lineWidth=4;ctx.fillStyle='#4a8fd8';ctx.beginPath();ctx.ellipse(0,0,200,95,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#bfe0ff';ctx.beginPath();ctx.ellipse(10,40,170,48,0,0,Math.PI);ctx.fill();
    ctx.fillStyle='#4a8fd8';ctx.beginPath();ctx.moveTo(190,0);ctx.quadraticCurveTo(250,-30,270,-80);ctx.quadraticCurveTo(280,-20,250,20);ctx.quadraticCurveTo(290,50,300,90);ctx.quadraticCurveTo(230,60,190,30);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-100,-20,17,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(-98,-18,8,0,7);ctx.fill();ctx.lineWidth=4;ctx.beginPath();ctx.arc(-125,22,40,.15*Math.PI,.5*Math.PI+sing*.6);ctx.stroke();
    ctx.fillStyle='rgba(255,143,171,.7)';ctx.beginPath();ctx.arc(-70,18,12,0,7);ctx.fill();
    for(let i=0;i<3;i++){const a=((t*.9+i/3)%1);ctx.strokeStyle='rgba(255,255,255,'+(1-a)+')';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-10,-92);ctx.quadraticCurveTo(-10+(i-1)*30*a,-92-90*a,-10+(i-1)*50*a,-92-60*a-30);ctx.stroke();}ctx.restore();}
    // the tune: one bubble per note
    const n=this.seq.length,x0=640-(n-1)*50;for(let i=0;i<n;i++){const k=this.seq[i],lit=(this.ph==='call'&&this.ci===i&&this.pt%.95<.6)||(this.ph!=='call'&&i<this.e)||this.ph==='cheer';const bx=x0+i*100,by=430;ctx.fillStyle=lit?WH_PADS[k].c:'rgba(255,255,255,.2)';ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(bx,by,25,0,7);ctx.fill();ctx.stroke();if(lit)glow(bx,by,50,WH_PADS[k].c,.6);
      if(this.ph==='turn'&&i===this.e){ctx.strokeStyle='#ffd23f';ctx.lineWidth=5;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc(bx,by,34,0,7);ctx.stroke();ctx.setLineDash([]);}}
    WH_PADS.forEach((q,k)=>{kdPad(q.x,q.y,64+this.pulse[k]*10,q.c,q.n,this.pulse[k]>0);});
    const L=players.slice().sort((a,b)=>a.y-b.y);for(const p of L){const lane=(()=>{let b=0,bd=1e9;WH_PADS.forEach((q,k)=>{const d=dist(p.x,p.y,q.x,q.y);if(d<bd){bd=d;b=k;}});return b;})();drawBot(p,p.x,p.y,70,this.pulse[lane]>.6&&kdOn(p,WH_PADS[lane],110)?'cheer':(p.moving?'run':'idle'),p.face,{bob:p.moving?Math.sin(t*10+p.i)*2:0});drawTag(p,p.x,p.y-94,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'');}
    for(const p of players)drawSay(p,p.x,p.y-118);fxDraw();ctx.restore();
    const lbl=this.ph==='call'?'LISTEN...':(this.ph==='turn'?'YOUR TURN!':this.msg);kdBanner(this.msgT>0?this.msg:lbl,this.ph==='turn'?'#40d96b':(this.ph==='call'?'#4dabf7':'#ffb347'),420,W/2,338);
    pgHud('TUNES',5,this.song,()=>'#4cc9f0');tipBar(this,'Stand on a note bubble. Listen to the whale, then press on your bubble when it is its turn in the tune.',24);
    if(this.won)winOverlay(this,'WHALE SONG!','The whale loves your music!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#1c6ea4','#0b2f66');ctx.fillStyle='#4a8fd8';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x+w*.45,y+h*.4,w*.3,h*.22,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#bfe0ff';ctx.beginPath();ctx.ellipse(x+w*.46,y+h*.5,w*.26,h*.1,0,0,Math.PI);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+w*.3,y+h*.35,h*.04,0,7);ctx.fill();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(x+w*.305,y+h*.36,h*.02,0,7);ctx.fill();
    for(let i=0;i<3;i++){ctx.fillStyle=WH_PADS[i].c;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+w*(.3+i*.2),y+h*.82,h*.09,0,7);ctx.fill();ctx.stroke();}ctx.restore();}
};
