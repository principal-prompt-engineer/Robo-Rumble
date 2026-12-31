/* ===== FIREWORKS FACTORY ===== The team builds each shell part by part, then fires it. "Stars" (colour pellets) sit around the central burst charge; the burst follows where they were put.
   Cartoon parts only: no mixtures, amounts or construction technique. No red, orange or pink props (those are the robots). */
const FW_C={x:640,y:390};
const FW_PART=[['case','Shell half'],['pellet','Colour stars'],['bang','Burst charge'],['lid','Other half'],['paper','Paper wrap'],['fuse','Time fuse'],['lift','Lift charge']];
const FW_BOX=[[130,200],[130,330],[130,460],[130,590],[1150,200],[1150,330],[1150,460]];
const FW_ROUND=[{name:'Peony: a ball of colour',r:150,R:190,col:['#4dabf7']},{name:'Heart pattern shell',r:170,R:230,col:['#b197fc']},
  {name:'Two-break shell: gold willow, then green',r:190,R:250,col:['#ffd23f','#69db7c']},{name:'Grand finale: giant chrysanthemum',r:210,R:320,col:['#4dabf7','#ffffff']}];
const FireworksGame={id:'fireworks',name:'Fireworks Factory',color:'#b197fc',
  blurb:'Build firework shells together, part by part, then light the fuse and watch them burst!',
  init(){this.t=0;this.won=false;this.winT=0;this.round=0;players.forEach((p,i)=>{p.x=420+i*90;p.y=660;p.face=1;});this.shows=[];this.load();},
  load(){this.step=0;this.stage='pack';this.wait=0;this.pel=[];this.s=players.map((p,i)=>({carry:false,lit:false,n:0,bt:.3+i*.15}));this.start();},
  start(){const n=players.length,R=FW_ROUND[this.round],m=n*(this.round===3?6:5);this.put=0;this.wait=0;this.need=this.step===1?m:[0,3,5].includes(this.step)?1:n;
    for(const s of this.s)s.n=0;
    if(this.step===1){this.spots=[];for(let k=0;k<m;k++){const a=k/m*Math.PI*2,q=Math.sin(a);let x=Math.cos(a)*R.r*.72,y=Math.sin(a)*R.r*.72;
        if(this.round===1){x=R.r*.7*q*q*q;y=-R.r*.044*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));}
        this.spots.push({k,x:FW_C.x+x,y:FW_C.y+y,done:false});}}},
  owner(){return (this.round+this.step)%players.length;},
  may(i){const s=this.s[i],held=this.s.filter(o=>o.carry).length;if(s.carry||this.put+held>=this.need)return false;
    if(this.need===1)return i===this.owner()||this.wait>12;return s.n<Math.ceil(this.need/players.length)||this.wait>12;},
  target(p){if(this.step!==1)return FW_C;const open=this.spots.filter(q=>!q.done);return open.sort((a,b)=>dist(p.x,p.y,a.x,a.y)-dist(p.x,p.y,b.x,b.y))[0]||FW_C;},
  update(dt){this.t+=dt;pgTick(dt);if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    this.wait+=dt;
    for(const p of players){const s=this.s[p.i],mx=p.in.mx,my=p.in.my;p.x=clamp(p.x+mx*240*dt,40,1240);p.y=clamp(p.y+my*240*dt,150,690);p.moving=Math.hypot(mx,my)>.2;if(Math.abs(mx)>.2)p.face=mx<0?-1:1;
      if(this.stage==='pack'){const b=FW_BOX[this.step];
        if(this.may(p.i)&&dist(p.x,p.y,b[0],b[1])<65){s.carry=true;sfx('pick');}
        else if(s.carry&&p.in.pressed&&dist(p.x,p.y,FW_C.x,FW_C.y)<270){s.carry=false;s.n++;this.put++;sfx('pop');burst(p.x,p.y-30,8,{col:'#ffffff',speed:120});
          if(this.step===1){const q=this.target(p),near=dist(p.x,p.y,q.x,q.y)<60;q.done=true;this.pel.push({k:q.k,x:near?q.x:p.x,y:near?q.y:p.y});}}}
      else if(this.stage==='light'&&!s.lit&&p.in.pressed){s.lit=true;sfx('pop');}}
    if(this.stage==='pack'&&this.put>=this.need){if(this.step<6){this.step++;this.start();}else{this.stage='light';this.wait=0;}}
    else if(this.stage==='light'&&(this.s.every(s=>s.lit)||this.wait>9)){this.stage='fly';this.wait=0;sfx('siren');this.shows.push({pel:this.pel.slice().sort((a,b)=>a.k-b.k),round:this.round});}
    else if(this.stage==='fly'&&this.wait>1.6){this.stage='boom';this.wait=0;sfx('bloom');}
    else if(this.stage==='boom'&&this.wait>(this.round===3?8:4.5)){if(this.round===3){this.won=true;confetti(640,300,60);}else{this.round++;this.load();}}},
  progress(){return 'round '+(this.round+1)+'/4 '+(this.stage==='pack'?FW_PART[this.step][1]:this.stage)+(this.won?' WON':'');},
  bot(p,dt){const K=botKit(p,dt),I=K.I,s=this.s[p.i];if(this.won)return I;s.bt-=dt;
    let q=null;if(this.stage==='pack'){if(s.carry)q=this.target(p);else if(this.may(p.i))q={x:FW_BOX[this.step][0],y:FW_BOX[this.step][1]};}
    if(q){const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>16){I.mx=dx/d;I.my=dy/d;}else if(s.carry&&s.bt<=0){I.pressed=true;s.bt=.4;}}
    else if(this.stage==='light'&&!s.lit&&this.wait>1+p.i*.3)I.pressed=true;
    return I;},
  dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();},
  item(kind,x,y,c){if(kind==='pellet'){this.dot(x,y,14,'#243050');this.dot(x,y,10,c);this.dot(x-3,y-3,3,'#fff');}
    else if(kind==='case'||kind==='lid'){ctx.strokeStyle='#b08a5a';ctx.lineWidth=9;ctx.beginPath();ctx.arc(x,y,17,kind==='case'?0:Math.PI,kind==='case'?Math.PI:Math.PI*2);ctx.stroke();}
    else if(kind==='bang'){this.dot(x,y,15,'#3d4455');this.dot(x-5,y-5,4,'#8c92a6');}
    else if(kind==='paper'){ctx.fillStyle='#d9b97c';ctx.fillRect(x-18,y-13,36,26);ctx.fillStyle='#a8844c';ctx.fillRect(x-4,y-13,8,26);}
    else if(kind==='fuse'){ctx.strokeStyle='#69db7c';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x-16,y+14);ctx.quadraticCurveTo(x+18,y+8,x+2,y-16);ctx.stroke();this.dot(x+2,y-16,5,'#ffd23f');}
    else{ctx.fillStyle='#6c7590';rr(x-15,y-10,30,26,10);ctx.fill();ctx.fillStyle='#ffd23f';ctx.fillRect(x-11,y-15,22,6);}},
  burst(show,t,x,y,scale){if(t<=0)return;const n=show.round,R=FW_ROUND[n].R*scale,cols=FW_ROUND[n].col,pel=show.pel,N=Math.round([220,240,160,420][n]*Math.max(.5,scale));
    const fac=a=>{let best=1,bd=9;for(const q of pel){const d=Math.abs(Math.atan2(Math.sin(a-Math.atan2(q.y-FW_C.y,q.x-FW_C.x)),Math.cos(a-Math.atan2(q.y-FW_C.y,q.x-FW_C.x))));if(d<bd){bd=d;best=Math.hypot(q.x-FW_C.x,q.y-FW_C.y)/(FW_ROUND[n].r*.72);}}return clamp(best,.4,1.5);};
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let part=0;part<(n===2?2:1);part++){const u=t-part*1.3;if(u<=0)continue;const willow=n===2&&!part,life=willow?4:3,fade=Math.max(0,1-u/life),px=x+part*90*scale,py=y-part*70*scale;
      if(u<.25){ctx.globalAlpha=1-u*4;this.dot(px,py,R*.3,'#fff');}
      if(!fade)continue;
      for(let i=0;i<N;i++){let dx,dy;
        if(n===1){const j=i/N*pel.length,a=pel[Math.floor(j)],b=pel[(Math.floor(j)+1)%pel.length],f=j%1,w=1+((i*37)%11-5)*.012;dx=(a.x+(b.x-a.x)*f-FW_C.x)/(FW_ROUND[n].r*.72)*w;dy=(a.y+(b.y-a.y)*f-FW_C.y)/(FW_ROUND[n].r*.72)*w;}
        else{const z=1-2*(i+.5)/N,h=Math.sqrt(1-z*z),a=i*2.39996,f=fac(a)*(.92+((i*53)%17)/100);dx=Math.cos(a)*h*f;dy=Math.sin(a)*h*f;}
        const at=v=>{const e=R*(1-Math.exp(-3*v));return [px+dx*e,py+dy*e+(willow?34:14)*v*v];},A=at(u),B=at(Math.max(0,u-(willow?.7:n===3?.4:.18)));
        ctx.globalAlpha=fade*(u>life*.55&&(i+Math.floor(this.t*14))%3===0?.15:.9);ctx.strokeStyle=cols[n===3?(i%3===0?1:0):part%cols.length];ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(B[0],B[1]);ctx.lineTo(A[0],A[1]);ctx.stroke();this.dot(A[0],A[1],2.4,i%9?ctx.strokeStyle:'#fff');}}
    ctx.restore();},
  draw(){const night=this.stage==='fly'||this.stage==='boom'||this.won,R=FW_ROUND[this.round];
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,night?'#04061a':'#3b3566');sky.addColorStop(1,night?'#1b2352':'#4a427c');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    if(night){for(let k=0;k<70;k++)this.dot((k*263)%W,(k*k*97)%520,1.2,'#aab6e8');
      const last=this.shows[this.shows.length-1],T=this.won?this.winT%4:this.wait;
      if(this.stage==='fly'&&!this.won){const y=640-this.wait/1.6*380;for(let k=0;k<22;k++)this.dot(640+Math.sin(k*2+this.t*30)*k*.4,y+k*9,Math.max(1,6-k*.25),k<3?'#fff':'#ffd23f');}
      else{if(this.won||this.round===3)this.shows.slice(0,3).forEach((s,k)=>this.burst(s,T-.6-k*.7,240+k*400,220+(k%2)*90,.6));this.burst(last,T,640,290,1);}
      ctx.fillStyle='#02030c';ctx.fillRect(0,650,W,70);ctx.fillRect(615,600,50,60);}
    else{const x=FW_C.x,y=FW_C.y,r=R.r,st=this.step,packed=this.stage==='light';
      this.dot(x,y,r,'#b08a5a');this.dot(x,y,r-14,'#ead9b0');
      if(st>=2)for(let k=0;k<this.s.length&&(st>2||k<this.put);k++){const a=k/players.length*Math.PI*2;this.dot(x+Math.cos(a)*r*.14,y+Math.sin(a)*r*.14,r*.17,'#3d4455');}
      if(st===1)for(const q of this.spots)if(!q.done){ctx.globalAlpha=.35+Math.sin(this.t*5)*.15;this.dot(q.x,q.y,15,R.col[0]);ctx.globalAlpha=1;}
      this.pel.forEach((q,k)=>this.item('pellet',q.x,q.y,R.col[k%R.col.length]));
      if(st>=4){ctx.globalAlpha=.6;this.dot(x,y,r,'#b08a5a');ctx.globalAlpha=1;for(let k=0;k<(st>4?players.length:this.put);k++){ctx.strokeStyle='#d9b97c';ctx.lineWidth=18;ctx.beginPath();ctx.arc(x,y,r-10,k/players.length*7,(k+1)/players.length*6.28);ctx.stroke();}}
      if(st>=6||packed){ctx.strokeStyle='#69db7c';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(x,y-r+10);ctx.lineTo(x+30,y-r-40);ctx.stroke();}
      FW_PART.forEach(([kind,label],i)=>{const [bx,by]=FW_BOX[i],on=!packed&&i===st;ctx.fillStyle=on?'#ffd23f':'#243050';rr(bx-70,by-52,140,104,14);ctx.fill();ctx.fillStyle=on?'#243050':'#3b4a70';rr(bx-64,by-46,128,70,10);ctx.fill();
        this.item(kind,bx,by-10,R.col[0]);txt((i<st||packed?'✓ ':'')+label,bx,by+42,17,on?'#243050':'#fff');});}
    if(!night)pgPlayers(this,p=>p.moving?'run':'idle',null,58);
    if(!night)for(const p of players)if(this.s[p.i].carry)this.item(FW_PART[this.step][0],p.x+28,p.y-42,R.col[0]);
    txt(this.won?'What a show!':'Shell '+(this.round+1)+' of 4  ·  '+R.name,640,44,30,'#fff');
    if(this.stage==='pack'&&this.need===1)txt(players[this.owner()].color&&'Player '+(this.owner()+1)+': your turn!',640,86,24,players[this.owner()].color);
    tipBar(this,this.stage==='pack'?'Fetch from the yellow box ('+FW_PART[this.step][1]+'), then press on the shell.':this.stage==='light'?'Into the launch tube! Everybody press to light it!':'Look up!');},
  thumb(x,y,w,h){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#0b1030';ctx.fillRect(x,y,w,h);
    ['#4dabf7','#ffd23f','#69db7c'].forEach((c,n)=>{for(let k=0;k<14;k++){const a=k*.449,cx=x+w*(.25+n*.25),cy=y+h*(.55-(n%2)*.2);this.dot(cx+Math.cos(a)*h*.22,cy+Math.sin(a)*h*.22,h*.025,c);}});ctx.restore();}};
