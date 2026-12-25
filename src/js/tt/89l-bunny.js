/* ===== BUNNY CLIMB ===== Everybody brings the baby bunnies in their own colour up to the carrot garden.
   One button: on a spring it boings you up a floor, elsewhere it hops. A fall puts your dot on a see-through block over that gap: solid for you only. */
const BN_Y=[660,525,390,255,120],BN_GAP=[[],[[560,680]],[[330,450],[850,970]],[[600,720]],[[380,500],[780,900]]],BN_SPR=[150,1130,150,1130];
const BN_AT=[[],[270,380,480,760,870,980],[230,290,560,700,760,1060],[250,360,470,820,930,1030]],BN_G=1600;
const BunnyGame={id:'bunny',name:'Bunny Climb',color:'#51cf66',
  blurb:'Take the baby bunnies up to the carrot garden! Fetch the ones wearing your colour. Press on a spring to boing up.',
  init(){this.t=0;this.won=false;this.winT=0;this.gaps=BN_GAP.map(l=>l.map(g=>({a:g[0],b:g[1],dots:[]})));
    const used=[0,0,0,0];this.bun=[];
    for(let k=0;k<2;k++)for(const p of players){const f=1+(p.i+k*2)%3;this.bun.push({o:p.i,f,x:BN_AT[f][used[f]++%6],got:false});}
    this.s=players.map((p,i)=>{p.x=240+i*70;p.y=BN_Y[0];p.face=1;return {f:0,vy:0,air:false,spr:false,hole:null,dir:1,trail:[]};});},
  gapAt(f,x){return this.gaps[f].find(g=>x>g.a&&x<g.b);},
  solid(f,x,i){const g=this.gapAt(f,x);return !g||g.dots.includes(i);},
  spring(p){const s=this.s[p.i];return s.f<4&&Math.abs(p.x-BN_SPR[s.f])<55;},
  update(dt){this.t+=dt;pgTick(dt);if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    for(const p of players){const s=this.s[p.i],mx=p.in.mx;
      if(!s.spr)p.x=clamp(p.x+mx*230*dt,30,1250);
      p.moving=Math.abs(mx)>.2;if(p.moving)p.face=mx<0?-1:1;
      if(!s.air){
        if(p.in.pressed){s.air=true;s.spr=this.spring(p);s.vy=s.spr?-748:-500;if(s.spr)p.x=BN_SPR[s.f];sfx('pop');}
        else if(!this.solid(s.f,p.x,p.i)){s.air=true;s.vy=0;}}
      if(s.air){const old=p.y;s.vy+=BN_G*dt;p.y+=s.vy*dt;
        if(s.vy>0)for(let f=4;f>=0;f--){const Y=BN_Y[f];if(old<=Y&&p.y>=Y){
          if(this.solid(f,p.x,p.i)){p.y=Y;s.f=f;s.air=s.spr=false;s.vy=0;
            if(s.hole){if(!s.hole.dots.includes(p.i))s.hole.dots.push(p.i);s.hole=null;}break;}
          s.hole=this.gapAt(f,p.x);}}}
      const last=s.trail[0];if(!last||dist(last.x,last.y,p.x,p.y)>5){s.trail.unshift({x:p.x,y:p.y});s.trail.length=Math.min(s.trail.length,30);}
      for(const b of this.bun)if(!b.got&&b.o===p.i&&!s.air&&s.f===b.f&&Math.abs(p.x-b.x)<34){b.got=true;sfx('pop');}}
    if(this.bun.every(b=>b.got)&&this.s.every(s=>s.f===4&&!s.air))this.won=true;},
  progress(){return this.bun.filter(b=>b.got).length+'/'+this.bun.length+' bunnies'+(this.won?' WON':'');},
  bot(p,dt){const K=botKit(p,dt),I=K.I,s=this.s[p.i];if(this.won)return I;
    if(s.air){I.mx=s.spr?0:s.dir;return I;}
    const need=this.bun.filter(b=>!b.got&&b.o===p.i).sort((a,b)=>a.f-b.f)[0],tf=need?need.f:4;
    const up=s.f<tf,tx=up?BN_SPR[s.f]:(need?need.x:1100-p.i*55),d=tx-p.x;
    if(Math.abs(d)<14){if(up)I.pressed=true;return I;}
    I.mx=s.dir=d<0?-1:1;
    const g=this.gapAt(s.f,p.x+I.mx*24);if(g&&!g.dots.includes(p.i)&&!this.spring(p))I.pressed=true;
    return I;},
  bunny(x,y,col,hop){const b=Math.abs(Math.sin(animClock*7+x/30))*(hop?6:2),Y=y-b;
    const oval=(cx,cy,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fill();};
    for(const d of [-5,5]){oval(x+d,Y-32,4,11,'#fff');oval(x+d,Y-32,2,7,'#d9c2f0');}
    oval(x,Y-8,11,9,'#fff');oval(x,Y-19,9,8,'#fff');oval(x-3,Y-20,1.5,2,'#243050');oval(x+3,Y-20,1.5,2,'#243050');
    oval(x-4,Y-11,5,4,col);oval(x+4,Y-11,5,4,col);},
  draw(){const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#9ddcff');sky.addColorStop(1,'#e8f8d8');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    BN_Y.forEach((Y,f)=>{let x=0;for(const g of this.gaps[f].concat({a:W,b:W,dots:null})){
        ctx.fillStyle='#8a5a3b';ctx.fillRect(x,Y,g.a-x,26);ctx.fillStyle='#51b05a';ctx.fillRect(x,Y,g.a-x,9);x=g.b;
        if(g.dots&&g.dots.length){ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(g.a,Y,g.b-g.a,24);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(g.a,Y,g.b-g.a,24);
          g.dots.forEach((i,n)=>{ctx.fillStyle=players[i].color;ctx.beginPath();ctx.arc(g.a+14+n*18,Y+12,7,0,7);ctx.fill();});}}});
    for(let f=0;f<4;f++){const x=BN_SPR[f],Y=BN_Y[f];ctx.strokeStyle='#5b6478';ctx.lineWidth=5;ctx.beginPath();for(let n=0;n<5;n++)ctx.lineTo(x+(n%2?22:-22),Y-n*4);ctx.stroke();
      ctx.fillStyle='#ffd23f';ctx.fillRect(x-36,Y-24,72,8);
      if(players.some(p=>this.s[p.i].f===f&&this.spring(p)))txt('▲ press!',x,Y-90-Math.sin(animClock*8)*4,24,'#243050');}
    for(let n=0;n<5;n++){const x=950+n*55;ctx.fillStyle='#51b05a';ctx.fillRect(x-6,92,12,14);ctx.fillStyle='#f2b134';ctx.beginPath();ctx.moveTo(x-9,104);ctx.lineTo(x+9,104);ctx.lineTo(x,122);ctx.fill();}
    for(const b of this.bun)if(!b.got)this.bunny(b.x,BN_Y[b.f],players[b.o].color);
    for(const p of players){let n=0;for(const b of this.bun)if(b.got&&b.o===p.i){const t=this.s[p.i].trail,q=t[Math.min(t.length-1,8+8*n++)]||p;this.bunny(q.x,q.y,p.color,p.moving);}}
    pgPlayers(this,p=>this.s[p.i].air?'cheer':(p.moving?'run':'idle'),null,62);
    txt(this.progress().replace(' WON',''),640,704,22,'#fff');tipBar(this,'Fetch the bunnies in your colour, then climb to the carrots. Press on a spring to boing up!');},
  thumb(x,y,w,h){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#9ddcff';ctx.fillRect(x,y,w,h);
    for(let n=1;n<4;n++){ctx.fillStyle='#51b05a';ctx.fillRect(x+(n%2?0:w*.3),y+h*n/4+8,w*.7,10);}
    ctx.translate(x+w/2,y+h*.75+8);ctx.scale(h/90,h/90);this.bunny(0,0,'#4dabf7');ctx.restore();}};
