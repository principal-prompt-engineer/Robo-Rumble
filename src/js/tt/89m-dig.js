/* ===== BEACH DIG ===== Everybody digs one big hole. A column may never be more than one layer below its neighbours, so the diggers spread out and the walls stay as steps. */
const DIG_X=290,DIG_W=100,DIG_Y=260,DIG_H=70,DIG_N=7,DIG_D=5,DIG_HITS=3;
const DIG_FINDS=[[0,0,'🐚'],[5,1,'🦀'],[2,2,'⭐'],[6,2,'🐚'],[1,3,'🍾'],[3,4,'💎']];
const BeachDigGame={id:'beachdig',name:'Beach Dig',color:'#f2c46d',
  blurb:'Dig one big deep hole on the beach, all together! Stand on the sand and press to dig. What is buried down there?',
  init(){this.t=0;this.won=false;this.winT=0;this.d=Array(DIG_N).fill(0);this.hit=Array(DIG_N).fill(0);
    this.s=players.map((p,i)=>{p.x=DIG_X+50+i*(600/Math.max(1,players.length-1));p.y=DIG_Y;p.face=1;return {cool:0,no:0,bt:.3+i*.13};});},
  col(x){const c=Math.floor((x-DIG_X)/DIG_W);return c>=0&&c<DIG_N?c:-1;},
  can(c){const d=this.d[c];return c>=0&&d<DIG_D&&(c===0||d<=this.d[c-1])&&(c===DIG_N-1||d<=this.d[c+1]);},
  update(dt){this.t+=dt;pgTick(dt);if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    for(const p of players){const s=this.s[p.i],mx=p.in.mx;s.cool-=dt;s.no-=dt;
      p.x=clamp(p.x+mx*230*dt,200,1080);p.moving=Math.abs(mx)>.2;if(p.moving)p.face=mx<0?-1:1;
      const c=this.col(p.x),floor=DIG_Y+(c<0?0:this.d[c]*DIG_H);p.y+=(floor-p.y)*Math.min(1,dt*14);
      if(p.in.pressed&&s.cool<=0){s.cool=.25;
        if(this.can(c)){sfx('pop');burst(p.x,p.y,8,{col:'#e8b45a',speed:150});
          if(++this.hit[c]>=DIG_HITS){this.hit[c]=0;const d=this.d[c]++;if(DIG_FINDS.some(f=>f[0]===c&&f[1]===d)){sfx('pick');confetti(p.x,p.y,14);}}}
        else if(c>=0&&this.d[c]<DIG_D)s.no=1.2;}}
    if(this.d.every(v=>v>=DIG_D)){this.won=true;sfx('bloom');confetti(640,DIG_Y+DIG_D*DIG_H-40,40);}},
  done_(){return this.d.reduce((a,v)=>a+v,0);},
  progress(){return Math.round(this.done_()/(DIG_N*DIG_D)*100)+'% dug'+(this.won?' WON':'');},
  bot(p,dt){const K=botKit(p,dt),I=K.I,s=this.s[p.i];if(this.won)return I;
    let best=-1,score=1e9;for(let c=0;c<DIG_N;c++){if(!this.can(c))continue;const v=Math.abs(DIG_X+c*DIG_W+50-p.x)+this.d[c]*200+Math.abs(c-p.i%DIG_N)*40;if(v<score){score=v;best=c;}}
    if(best<0)return I;const dx=DIG_X+best*DIG_W+50-p.x;s.bt-=dt;
    if(Math.abs(dx)>20)I.mx=Math.sign(dx);else if(s.bt<=0){I.pressed=true;s.bt=.6;}
    return I;},
  draw(){const sky=ctx.createLinearGradient(0,0,0,DIG_Y);sky.addColorStop(0,'#7fd0ff');sky.addColorStop(1,'#d8f3ff');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#2f95d8';ctx.fillRect(0,DIG_Y-60,W,60);ctx.fillStyle='#f4d08a';ctx.fillRect(0,DIG_Y,W,H-DIG_Y);
    for(let c=0;c<DIG_N;c++){const x=DIG_X+c*DIG_W,depth=this.d[c]*DIG_H;ctx.fillStyle='#a9743f';ctx.fillRect(x,DIG_Y,DIG_W,depth);ctx.fillStyle='#c99752';ctx.fillRect(x,DIG_Y+depth,DIG_W,8);
      if(this.hit[c]){ctx.fillStyle='#a9743f';ctx.beginPath();ctx.ellipse(x+50,DIG_Y+depth+3,16*this.hit[c],7*this.hit[c],0,0,7);ctx.fill();}}
    for(const [c,d,e] of DIG_FINDS){const open=this.d[c]>d,x=DIG_X+c*DIG_W+50,y=DIG_Y+d*DIG_H+45;ctx.save();ctx.globalAlpha=open?1:.3;txt(e,x,y,36,'#243050');ctx.restore();}
    const pile=this.done_()*3;for(const x of [110,1170]){ctx.fillStyle='#e8bd6c';ctx.beginPath();ctx.moveTo(x-40-pile/2,DIG_Y);ctx.lineTo(x,DIG_Y-20-pile);ctx.lineTo(x+40+pile/2,DIG_Y);ctx.fill();}
    txt('☀️',1170,80,60,'#ffd23f');
    pgPlayers(this,p=>this.won?'cheer':this.s[p.i].cool>0?'cheer':(p.moving?'run':'idle'),null,62);
    for(const p of players)if(this.s[p.i].no>0)txt('dig beside me first!',p.x,p.y-115,22,'#243050');
    txt(this.progress().replace(' WON',''),640,50,30,'#243050');tipBar(this,this.won?'What a deep hole!':'Stand on the sand and press to dig. Make the whole hole deep, together!');},
  thumb(x,y,w,h){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#7fd0ff';ctx.fillRect(x,y,w,h);ctx.fillStyle='#f4d08a';ctx.fillRect(x,y+h*.35,w,h);
    ctx.fillStyle='#a9743f';[1,2,3,2,1].forEach((v,n)=>ctx.fillRect(x+w*(.15+n*.14),y+h*.35,w*.14+1,h*.18*v));txt('💎',x+w/2,y+h*.82,h*.2,'#243050');ctx.restore();}};
