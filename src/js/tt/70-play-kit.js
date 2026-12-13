/* ===== PLAYGROUND KIT: shared by the school games (group:'play'). Gentle rules: nobody is knocked out, a setback is a few steps, the world waits. ===== */
const PG_B=[56,108,W-56,H-80];
const PG_C=['#ff6b6b','#4dabf7','#ffd43b','#51cf66','#cc5de8','#ff922b'],PG_CN=['RED','BLUE','YELLOW','GREEN','PURPLE','ORANGE'];
function pgNpc(i,color,x,y){return {i,color,x:x||0,y:y||0,face:1,vx:0,vy:0,moving:false,say:null,in:{mx:0,my:0,act:false,pressed:false}};}   // a robot that is not a player (wolf, Simon, guards): drawBot only needs i and color
function pgMove(p,dt,spd){movePlayer(p,dt,spd||235,null,PG_B);}
function pgNote(i,len,v){tone([262,294,330,392,440,523,587,659][((i%8)+8)%8],len||.2,'triangle',v||.06);}
function pgField(c1,c2,trees){return layerOf((g,rng)=>{grassLayer(g,rng,c1||'#a5df8c',c2||'#80c870');for(const [x,y] of (trees||[[70,160],[1210,150],[64,650],[1216,650]]))treeAt(g,x,y,1);});}
function pgHome(k,n,y){return {x:W/2+(k-(n-1)/2)*Math.min(150,900/Math.max(1,n)),y};}
function pgReset(y){players.forEach((p,k)=>{const h=pgHome(k,players.length,y);p.x=h.x;p.y=h.y;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.moving=false;});}
function pgTick(dt){for(const p of players){if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}if(p.stun>0)p.stun-=dt;}}
function pgQuiet(p){p.in.mx=0;p.in.my=0;}
function pgFast(p){return Math.hypot(p.vx,p.vy)>70;}
function pgPlayers(g,pose,sub,h){   // all robots, back to front, with name tags and speech bubbles
  const L=players.slice().sort((a,b)=>a.y-b.y),hh=h||70;
  for(const p of L){if(p.hid)continue;const ps=g.won?'cheer':(p.stun>0?'think':(pose?pose(p):(p.moving?'run':'idle')));
    ctx.save();if(p.stun>0&&Math.floor(animClock*12)%2)ctx.globalAlpha=.55;
    drawBot(p,p.x,p.y,hh,ps,p.face,{bob:p.moving?Math.sin(animClock*10+p.i)*2:0});ctx.restore();
    drawTag(p,p.x,p.y-hh-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],sub?sub(p):'');}
  for(const p of players)if(!p.hid)drawSay(p,p.x,p.y-118);
}
function pgPanel(x,y,w,h,col){rrect(x,y,w,h,18,col||'rgba(14,22,48,.82)','rgba(255,255,255,.3)',2);}
function pgSignal(x,y,on,s){s=s||1;rrect(x-22*s,y-62*s,44*s,124*s,14*s,'#2b3350','#111827',3);   // traffic light: on = 'red' | 'yellow' | 'green'
  [['red','#ff4d4d'],['yellow','#ffd43b'],['green','#40d96b']].forEach(([n,c],i)=>{ctx.fillStyle=on===n?c:'rgba(255,255,255,.12)';ctx.beginPath();ctx.arc(x,y+(i-1)*38*s,14*s,0,7);ctx.fill();if(on===n){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y+(i-1)*38*s,26*s,0,7);ctx.fill();ctx.restore();}});}
function pgEars(x,y,h,col){ctx.fillStyle=col;ctx.strokeStyle='#334';ctx.lineWidth=2.5;for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(x+d*h*.08,y);ctx.lineTo(x+d*h*.2,y-h*.2);ctx.lineTo(x+d*h*.28,y+h*.04);ctx.closePath();ctx.fill();ctx.stroke();}}
function pgHud(title,n,doneN,colFn){hudPanel(title,n,doneN,(x,y,i,done)=>rrect(x-12,y-12,24,24,12,done?(colFn?colFn(i):'#ffd23f'):'rgba(255,255,255,.18)','#fff',2));}
/* stop-and-go games (Mr Wolf, Red Light Green Light): everybody moves while it is GO, freezes on STOP; a robot that moves on STOP is sent back a few steps (nothing else) */
function pgStopGo(c){return {id:c.id,name:c.name,blurb:c.blurb,color:c.color,group:'play',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=c.layer();this.ph='go';this.pt=0;this.dur=rnd(c.go[0],c.go[1]);this.rep=c.rep?Math.floor(rnd(c.rep[0],c.rep[1]+.99)):1;this.n=1;
    players.forEach((p,k)=>{c.place(p,k,players.length);p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.caught=false;p.cp=0;});},
  progress(){return players.filter(c.goal).length+'/'+players.length+' across'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;
    if(!this.won){
      if(this.ph==='go'&&this.pt>=this.dur){this.pt=0;if(--this.rep>0){this.n++;this.dur=rnd(c.go[0],c.go[1]);pgNote(this.n,.15);}else{this.ph='warn';sfx('oops');}}
      else if(this.ph==='warn'&&this.pt>=.95){this.ph='stop';this.pt=0;this.dur=rnd(c.stop[0],c.stop[1]);for(const p of players)p.caught=false;}
      else if(this.ph==='stop'&&this.pt>=this.dur){this.ph='go';this.pt=0;this.dur=rnd(c.go[0],c.go[1]);this.rep=c.rep?Math.floor(rnd(c.rep[0],c.rep[1]+.99)):1;this.n=1;pgNote(4,.2);}
    }
    for(const p of players){if(p.stun>0||this.won)pgQuiet(p);pgMove(p,dt,c.speed||235);if(c.cp)c.cp(p);
      if(this.ph==='stop'&&this.pt>.35&&!p.caught&&pgFast(p)&&!c.goal(p)){p.caught=true;p.stun=1;c.back(p);p.vx=p.vy=0;sfx('oops');say(p,'hand',1.3);}}
    if(!this.won&&players.every(c.goal))winNow(this);
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||c.goal(p)||p.stun>0)return I;
    if(this.ph==='go'&&this.dur-this.pt>.05&&!(this.rep<=1&&this.dur-this.pt<.15)){const d=c.dir(p);I.mx=d[0];I.my=d[1];}return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);c.back_(this);c.npc(this);pgPlayers(this,null,null);ctx.restore();
    pgHud(c.hud,players.length,players.filter(c.goal).length,i=>players[i].color);
    tipBar(this,c.tip,22);if(this.won)winOverlay(this,c.win[0],c.win[1],230);},
  thumb:c.thumb};}
