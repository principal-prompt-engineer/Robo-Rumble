/* ===== GAME 8: SPACE STATION REPAIR =====  Three rooms, three toolboxes, three broken consoles. Every console needs a tool from ANOTHER room (A needs the battery from B, B needs the chip from C, C needs the wrench from A: A's wrench is relayed through B).
   Tools go hand to hand through the two hatches. Hold the button at a console with the right tool to fix it; each console breaks twice. Roles = rooms, random each game. */
const SP_C0=['#4cc9f0','#7ee081','#c3a6ff','#ffb347'],SP_N0=['ENGINE ROOM','LAB','BRIDGE','CARGO BAY'],TOOL_N=['wrench','battery','chip','gear'],SP_FIX=2;
/* three rooms for three robots, four rooms for four or more: every room has a toolbox and a broken machine; tool k starts in room k and is needed in room TOOL_TO[k] (always two rooms away, so friends relay it) */
let SP_N=SP_N0.slice(0,3),SP_C=SP_C0.slice(0,3),SP_ZONE,SP_PADS,SP_CON,SP_BOX,TOOL_TO=[2,0,1],NRm=3;
function spSetup(n){NRm=n;SP_N=SP_N0.slice(0,n);SP_C=SP_C0.slice(0,n);TOOL_TO=n===4?[2,3,0,1]:[2,0,1];
  const zx=n===4?[[30,410],[310,690],[590,970],[870,1250]]:[[30,490],[390,890],[790,1250]],cx=n===4?[220,500,780,1060]:[210,640,1030],px=n===4?[360,640,920]:[440,840];
  SP_ZONE=zx.map(z=>[z[0],110,z[1],690]);SP_PADS=px.map(x=>({x,y:575}));SP_CON=cx.map((x,j)=>({x,y:330,need:TOOL_TO.indexOf(j)}));SP_BOX=cx.map((x,j)=>({x,y:575,k:j}));}
spSetup(3);
const SpaceGame={
  id:'space',roleCount:4,name:'Space Station Repair',blurb:'A room each, a broken machine each, and every fix needs a tool from a friend. Pass tools through the hatches!',color:'#c3a6ff',
  room(p){return this.roles[p.i];},
  init(){
    spSetup(players.length>=4?4:3);this.roles=newRoles(players.length,NRm);this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();
    this.cons=SP_CON.map(c=>({x:c.x,y:c.y,need:c.need,broken:true,fixes:0,prog:0,cool:0,flash:0}));
    players.forEach(p=>{const r=this.room(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.work=0;p.x=SP_CON[r].x;p.y=470;});
  },
  fixed(){return this.cons.reduce((a,c)=>a+c.fixes,0);},
  progress(){return this.fixed()+'/'+(SP_FIX*NRm)+' repairs'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#101a3c');bg.addColorStop(1,'#1c2a58');g.fillStyle=bg;g.fillRect(0,0,W,H);
    for(let i=0;i<120;i++){g.fillStyle='rgba(255,255,255,'+(.3+rng()*.6)+')';g.beginPath();g.arc(rng()*W,rng()*110,rng()*1.6+.4,0,7);g.fill();}
    g.fillStyle='#4a7fd0';g.beginPath();g.arc(1120,34,60,0,7);g.fill();g.fillStyle='#7fb0ff';g.beginPath();g.arc(1106,22,40,0,7);g.fill();
    SP_ZONE.forEach((z,i)=>{const x=z[0],y=z[1],w=z[2]-z[0],h=z[3]-z[1];const fl=g.createLinearGradient(0,y,0,y+h);fl.addColorStop(0,shade(SP_C[i],.42));fl.addColorStop(1,shade(SP_C[i],.28));g.fillStyle=fl;g.fillRect(x,y,w,h);
      for(let tx=x;tx<x+w;tx+=46)for(let ty=y;ty<y+h;ty+=46){g.strokeStyle='rgba(255,255,255,.07)';g.strokeRect(tx,ty,46,46);if(rng()<.06){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(tx,ty,46,46);}}
      g.strokeStyle=SP_C[i];g.lineWidth=5;g.setLineDash([16,10]);g.strokeRect(x+3,y+3,w-6,h-6);g.setLineDash([]);});
    g.fillStyle='#2b3a6b';g.fillRect(0,100,W,16);for(let x=0;x<W;x+=40){g.fillStyle='#ffd23f';g.fillRect(x,106,20,4);}
    SP_PADS.forEach((p,i)=>padAt(g,p.x,p.y,SP_C[i],SP_C[i+1]));
    for(const x of SP_PADS.map(q=>q.x)){g.fillStyle='#8893b3';g.fillRect(x-6,130,12,540);g.fillStyle='#4a5680';for(let y=140;y<660;y+=40)g.fillRect(x-4,y,8,22);}
  });},
  ok(a,b){return Math.abs(this.room(a)-this.room(b))===1;},
  /* does handing tool k from room 'from' to room 'to' bring it closer to the room that needs it? */
  better(k,from,to){return Math.abs(to-TOOL_TO[k])<Math.abs(from-TOOL_TO[k]);},
  swappable(p,q){return this.ok(p,q)&&p.item&&q.item&&this.better(p.item.k,this.room(p),this.room(q))&&this.better(q.item.k,this.room(q),this.room(p));},
  onAct(p){
    const r=this.room(p);
    if(p.item){const q=players.find(q=>q!==p&&near(p,q)<=96&&this.swappable(p,q));
      if(q){const a=p.item;p.item=q.item;q.item=a;sfx('pass');burst((p.x+q.x)/2,(p.y+q.y)/2-40,14,{col:'#ffe066',speed:140,add:true});say(p,'arrow',1.2);say(q,'arrow',1.2);return;}}
    if(!p.item&&dist(p.x,p.y,SP_BOX[r].x,SP_BOX[r].y)<=104){p.item={k:SP_BOX[r].k};sfx('pick');burst(p.x,p.y-30,10,{col:'#ffe066',speed:100});return;}
    if(handOver(p,(a,b)=>this.ok(a,b)&&this.better(a.item.k,this.room(a),this.room(b)),96,'block'))return;   // tools only change hands in the direction that brings them closer
    sfx('oops');say(p,'hand',1);
  },
  update(dt){
    this.t+=dt;
    for(const p of players){const r=this.room(p),z=SP_ZONE[r];movePlayer(p,dt,235,null,[z[0]+16,z[1]+24,z[2]-16,z[3]-12]);if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.in.pressed&&!this.won)this.onAct(p);
      const c=this.cons[r];
      if(c.broken&&p.item&&p.item.k===c.need&&p.in.act&&dist(p.x,p.y,c.x,c.y)<=110){p.work+=dt/1.5;if(Math.random()<dt*20)fx({x:c.x+rnd(-30,30),y:c.y+rnd(-10,20),vx:rnd(-80,80),vy:rnd(-90,-30),g:240,life:.5,size:2.4,col:'#ffe066',add:true});
        if(p.work>=1){p.work=0;p.item=null;c.broken=false;c.fixes++;c.cool=3;sfx('good');burst(c.x,c.y-10,22,{col:'#7ee081',speed:200,add:true});popText('fixed!',c.x,c.y-60,'#fff',28);if(this.fixed()>=SP_FIX*NRm)winNow(this);}}
      else p.work=Math.max(0,p.work-dt*.4);}
    for(const c of this.cons){c.flash+=dt;if(!c.broken&&c.fixes<SP_FIX){c.cool-=dt;if(c.cool<=0){c.broken=true;sfx('oops');}}}
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I,r=this.room(p);if(this.won)return I;
    const holder=k=>players.some(q=>q.item&&q.item.k===k),pad=dir=>SP_PADS[dir>0?r:r-1];
    if(p.item){const k=p.item.k,tg=TOOL_TO[k];
      if(tg===r){const c=this.cons[r];if(c.broken&&K.goto(c.x,c.y+66,12)||dist(p.x,p.y,c.x,c.y)<=104)K.hold();}
      else{const dir=tg>r?1:-1,pd=pad(dir),n=players.filter(q=>q!==p&&this.room(q)===r+dir).sort((a,b)=>near(p,a)-near(p,b))[0];K.goto(pd.x-dir*26,pd.y,10);if(n&&near(p,n)<=88&&(!n.item||this.swappable(p,n)))K.press(.5);}
      return I;}
    // fetch a tool that a broken machine somewhere is waiting for (and nobody carries it yet)
    for(let j=0;j<NRm;j++){const c=this.cons[j];if(c.broken&&c.need===r&&!holder(c.need)){if(K.goto(SP_BOX[r].x,SP_BOX[r].y+64,12)||dist(p.x,p.y,SP_BOX[r].x,SP_BOX[r].y)<=100)K.press(.5);return I;}}
    // otherwise wait at the hatch where a tool is coming towards this room (and take it)
    let wd=0;for(const q of players){if(!q.item)continue;const rq=this.room(q);if(Math.abs(rq-r)===1&&this.better(q.item.k,rq,r)){wd=rq-r;break;}}
    if(!wd){for(const q of players){if(!q.item)continue;const rq=this.room(q),tg=TOOL_TO[q.item.k];if((tg-rq)*(r-rq)>0&&Math.abs(rq-r)>1){wd=rq<r?-1:1;break;}}}
    if(!wd)wd=r===0?1:(r===NRm-1?-1:(this.cons[r].broken?(this.cons[r].need<r?-1:1):1));
    const pd=pad(wd);K.goto(pd.x+wd*26,pd.y+6,10);
    if(wd){const n=players.find(q=>q!==p&&q.item&&this.room(q)===r+wd&&near(p,q)<=88&&this.better(q.item.k,this.room(q),r)&&!p.item);if(n)K.press(.5);}
    return I;
  },
  tool(k,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#243050';ctx.lineWidth=2.4;if(k===0){ctx.fillStyle='#c9d2e2';ctx.rotate(-.7);ctx.fillRect(-4,-14,8,30);ctx.strokeRect(-4,-14,8,30);ctx.beginPath();ctx.arc(0,-16,9,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.fillRect(-3,-24,6,9);}
    else if(k===1){ctx.fillStyle='#7ee081';rr(-10,-13,20,28,4);ctx.fill();ctx.stroke();ctx.fillStyle='#c9d2e2';ctx.fillRect(-4,-17,8,5);ctx.strokeRect(-4,-17,8,5);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(1,-7);ctx.lineTo(-5,3);ctx.lineTo(0,3);ctx.lineTo(-2,11);ctx.lineTo(5,-1);ctx.lineTo(0,-1);ctx.fill();}
    else if(k===3){ctx.fillStyle='#ffd23f';ctx.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,rd=i%2?10:14;ctx.lineTo(Math.cos(a)*rd,Math.sin(a)*rd);}ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill();}
    else{ctx.fillStyle='#2a8a5a';rr(-13,-10,26,22,3);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd23f';for(let i=-1;i<=1;i++){ctx.fillRect(i*8-2,-16,4,6);ctx.fillRect(i*8-2,12,4,6);}ctx.fillStyle='#bfe9d2';ctx.fillRect(-6,-5,12,10);}ctx.restore();},
  draw(){
    const t=animClock;ctx.drawImage(this.layer,0,0);
    SP_ZONE.forEach((z,i)=>{const cx=(z[0]+z[2])/2;rrect(cx-74,z[1]-30+6,148,26,13,SP_C[i],'rgba(18,24,52,.85)',3);txt(SP_N[i],cx,z[1]-6,15,'#fff');});
    SP_PADS.forEach(q=>txt('hatch',q.x,q.y+72,15,'#fff'));
    this.cons.forEach((c,i)=>this.drawConsole(c,i,t));
    SP_BOX.forEach((b,i)=>{const x=b.x,y=b.y;shadowEll(x+4,y+30,44,10,.3);ctx.fillStyle=SP_C[i];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(x-40,y-22,80,48,8);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(x-36,y-18,72,8);ctx.fillStyle='#243050';ctx.fillRect(x-6,y-6,12,10);this.tool(b.k,x,y-38+Math.sin(t*3+i)*3,1.2);txt('toolbox',x,y+50,14,'#fff');});
    const dr=[];players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-124));this.drawHud(t);
  },
  drawConsole(c,i,t){const x=c.x,y=c.y;shadowEll(x+4,y+40,70,12,.3);ctx.fillStyle='#3a4a7a';ctx.strokeStyle='#0f1838';ctx.lineWidth=3.5;rr(x-72,y-46,144,92,12);ctx.fill();ctx.stroke();
    const on=!c.broken,fl=Math.floor(t*4)%2===0;ctx.fillStyle=on?'#0d3d2a':(fl?'#4a1020':'#2a0a14');rr(x-60,y-36,120,50,8);ctx.fill();ctx.strokeStyle=on?'#7ee081':'#ff5c5c';ctx.lineWidth=2.5;ctx.stroke();
    if(on){ctx.fillStyle='#7ee081';ctx.beginPath();ctx.moveTo(x-18,y-10);ctx.lineTo(x-6,y+2);ctx.lineTo(x+18,y-24);ctx.lineTo(x+14,y-28);ctx.lineTo(x-6,y-6);ctx.lineTo(x-14,y-14);ctx.fill();glow(x,y-10,70,'#7ee081',.25);}
    else{ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.moveTo(x,y-32);ctx.lineTo(x+16,y);ctx.lineTo(x-16,y);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x-2,y-24,4,12);ctx.fillRect(x-2,y-8,4,4);this.tool(c.need,x+44,y-12,.8);if(Math.random()<.08)fx({x:x+rnd(-50,50),y:y-30,vx:rnd(-40,40),vy:rnd(-40,-10),life:.4,size:2,col:'#ffe066',add:true});}
    for(let k=0;k<SP_FIX;k++){ctx.fillStyle=k<c.fixes?'#7ee081':'rgba(255,255,255,.2)';ctx.beginPath();ctx.arc(x-12+k*24,y+30,7,0,7);ctx.fill();}},
  drawPlayer(p,t){const r=this.room(p),h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0);drawBot(p,p.x,p.y,h,p.item?'catch':(p.work>0?'power':(p.moving?'run':'idle')),p.face,{bob,hat:'hardhat'});
    if(p.item){rrect(p.x-20,p.y-h-36+Math.sin(t*6)*2,40,34,9,'#fff','#243050',2.5);this.tool(p.item.k,p.x,p.y-h-18+Math.sin(t*6)*2,1);}
    if(p.work>.02)ring(p.x,p.y-h-(p.item?58:30),16,p.work,'#7ee081');drawTag(p,p.x,p.y-h-(p.item?48:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],SP_N[r]);},
  drawHud(t){hudPanel('STATION POWER',SP_FIX*NRm,this.fixed(),(x,y,i,on)=>{ctx.fillStyle=on?'#7ee081':'rgba(255,255,255,.15)';ctx.strokeStyle=on?'#243050':'rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.fillRect(x-12,y-9,24,18);ctx.strokeRect(x-12,y-9,24,18);});
    tipBar(this,'Take a tool from your toolbox · pass it through the hatch · hold the button at the broken console with the right tool (the picture shows which)',22);
    if(this.won)winOverlay(this,'STATION FIXED!','The lights are all back on!');},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#16224a';ctx.fillRect(x,y,w,h);for(let i=0;i<26;i++){ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(x+((i*53)%w),y+((i*31)%(h*.5)),2,2);}ctx.fillStyle='#3a4a7a';rr(x+w*.14,y+h*.38,w*.72,h*.4,10);ctx.fill();ctx.fillStyle='#4a1020';rr(x+w*.2,y+h*.44,w*.6,h*.2,6);ctx.fill();ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.moveTo(x+w*.5,y+h*.46);ctx.lineTo(x+w*.57,y+h*.6);ctx.lineTo(x+w*.43,y+h*.6);ctx.fill();this.tool(0,x+w*.2,y+h*.3,1.4);this.tool(1,x+w*.8,y+h*.3,1.4);ctx.restore();}
};
