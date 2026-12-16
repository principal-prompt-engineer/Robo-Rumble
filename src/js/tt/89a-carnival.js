/* ===== CARNIVAL DAY =====  Six rides and one rule: everybody has to go on EVERY ride, TOGETHER. Walk all the robots onto the glowing pad of a ride (any ride you like), wait for "all aboard", then cheer by pressing the button while the ride goes round.
   Carousel, ferris wheel, roller coaster, bumper cars, drop tower and swing ride. When all six have been ridden the carnival is complete. A ride never starts without everybody, and nobody can fall off. */
const CV_R=[{k:'carousel',n:'CAROUSEL',x:230,y:290,c:'#ff8fab'},{k:'ferris',n:'FERRIS WHEEL',x:640,y:290,c:'#4dabf7'},{k:'coaster',n:'ROLLER COASTER',x:1050,y:290,c:'#ff6b6b'},
  {k:'bumper',n:'BUMPER CARS',x:230,y:545,c:'#ffd43b'},{k:'drop',n:'DROP TOWER',x:640,y:545,c:'#cc5de8'},{k:'swing',n:'SWING RIDE',x:1050,y:545,c:'#51cf66'}];
const CV_PAD=r=>({x:r.x,y:r.y+(r.y<400?118:96)});
const CarnivalGame={id:'carnival',name:'Carnival Day',color:'#ff6fb5',
  blurb:'Welcome to the carnival! Go on every ride, all together. Walk onto a ride\'s glowing pad, wait for everybody, then cheer as it goes round. Six rides to ride.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=layerOf((g,rng)=>{kdSky(0,0,W,H,'#ffd9ef','#c9e8ff');g.fillStyle='#8fd878';g.fillRect(0,170,W,H);for(let i=0;i<500;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.12)':'rgba(10,70,30,.1)';g.fillRect(rng()*W,170+rng()*(H-170),3,2);}
      g.fillStyle='#f3dfa6';for(const r of CV_R){const p=CV_PAD(r);g.beginPath();g.ellipse(r.x,r.y+30,150,r.y<400?140:100,0,0,7);g.fill();}
      for(let i=0;i<20;i++){g.fillStyle=['#ff6b6b','#ffd43b','#4dabf7','#51cf66','#cc5de8'][i%5];g.beginPath();g.moveTo(i*70,0);g.lineTo(i*70+35,32);g.lineTo(i*70+70,0);g.fill();}});
    this.ride=CV_R.map(()=>({s:'idle',t:0,cnt:0,ch:players.map(()=>0)}));this.cur=-1;this.nDone=0;
    players.forEach((p,k)=>{p.x=560+k*30;p.y=420;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.seat=null;});},
  progress(){return this.ride.filter(r=>r.s==='done').length+'/6 rides'+(this.won?' WON':'');},
  allOn(i){const pd=CV_PAD(CV_R[i]);return players.every(p=>dist(p.x,p.y,pd.x,pd.y)<=105);},
  update(dt){this.t+=dt;pgTick(dt);
    if(!this.won){
      CV_R.forEach((R,i)=>{const r=this.ride[i];
        if(r.s==='idle'||r.s==='ready'){if(this.cur<0||this.cur===i){if(this.allOn(i)){if(r.s==='idle'){r.s='ready';r.cnt=1.6;this.cur=i;sfx('siren');}r.cnt-=dt;if(r.cnt<=0){r.s='going';r.t=0;r.ch=players.map(()=>0);sfx('rain');}}else if(r.s==='ready'){r.s='idle';this.cur=-1;}}}
        else if(r.s==='going'){r.t+=dt;players.forEach((p,k)=>{if(p.in.pressed){r.ch[k]++;sfx('pick');burst(p.x,p.y-60,6,{col:R.c,speed:90,add:true});}});
          if((r.t>=4.6&&r.ch.every(c=>c>=2))||r.t>=9){r.s='done';this.cur=-1;this.nDone++;sfx('bloom');confetti(R.x,R.y-40,26);popText('RIDE '+this.nDone+'!',R.x,R.y-120,'#fff',32);if(this.nDone>=6)winNow(this);}}
      });
    }
    for(const p of players){if(this.won||this.ride.some(r=>r.s==='going'))pgQuiet(p);if(!this.ride.some(r=>r.s==='going'))pgMove(p,dt,245);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,k=players.indexOf(p);if(this.won)return I;
    const going=this.ride.findIndex(r=>r.s==='going');if(going>=0){p.cc=(p.cc||0)-dt;if(p.cc<=0){p.cc=.5+.2*(k%3);K.press(.1);}return I;}
    let i=this.cur;if(i<0){const cx=players.reduce((a,q)=>a+q.x,0)/players.length,cy=players.reduce((a,q)=>a+q.y,0)/players.length;const open=CV_R.map((_,j)=>j).filter(j=>this.ride[j].s==='idle');open.sort((a,b)=>dist(cx,cy,CV_PAD(CV_R[a]).x,CV_PAD(CV_R[a]).y)-dist(cx,cy,CV_PAD(CV_R[b]).x,CV_PAD(CV_R[b]).y));i=open[0];if(i===undefined)return I;}
    const pd=CV_PAD(CV_R[i]),a=k*Math.PI*2/players.length;K.goto(pd.x+Math.cos(a)*36,pd.y+Math.sin(a)*22,8);return I;},
  seat(R,k,n,t){const a=k*Math.PI*2/n,cx=R.x,cy=R.y;switch(R.k){
    case 'carousel':return {x:cx+Math.cos(t*1.3+a)*82,y:cy+30+Math.sin(t*1.3+a)*30,z:Math.sin(t*1.3+a)};
    case 'ferris':return {x:cx+Math.cos(t*.7+a)*92,y:cy-30+Math.sin(t*.7+a)*92,z:0};
    case 'coaster':{const u=(((t*.2-k*.09)%1)+1)%1;return {x:cx-140+u*280,y:cy+20-Math.sin(u*Math.PI*2)*60,z:0};}
    case 'bumper':return {x:cx+Math.cos(t*1.1+a*1.7)*100,y:cy+36+Math.sin(t*1.7+a*2.3)*30,z:0};
    case 'drop':{const ph=(t%4.2),h=ph<2.2?ph/2.2*130:Math.max(0,130-(ph-2.2)*130/.5);return {x:cx+(k-(n-1)/2)*34,y:cy+50-h,z:0};}
    default:return {x:cx+Math.cos(t*1.6+a)*(70+26*Math.sin(t)),y:cy-10+Math.sin(t*1.6+a)*20+Math.sin(t*2)*10,z:0};}},
  scenery(R,i,t,going){const r=this.ride[i],tt=going?r.t:t*.3;ctx.save();ctx.strokeStyle='#243050';ctx.lineWidth=3.5;const cx=R.x,cy=R.y;
    if(R.k==='carousel'){ctx.fillStyle='#e8d6a8';ctx.beginPath();ctx.ellipse(cx,cy+54,100,32,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=R.c;ctx.beginPath();ctx.moveTo(cx-110,cy-50);ctx.lineTo(cx,cy-120);ctx.lineTo(cx+110,cy-50);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(cx-4,cy-50,8,100);}
    else if(R.k==='ferris'){ctx.fillStyle='#8a94a8';ctx.beginPath();ctx.moveTo(cx-60,cy+80);ctx.lineTo(cx,cy-30);ctx.lineTo(cx+60,cy+80);ctx.stroke();ctx.strokeStyle=R.c;ctx.lineWidth=7;ctx.beginPath();ctx.arc(cx,cy-30,92,0,7);ctx.stroke();ctx.lineWidth=3;for(let a=0;a<8;a++){ctx.beginPath();ctx.moveTo(cx,cy-30);ctx.lineTo(cx+Math.cos(a*Math.PI/4+tt*.7)*92,cy-30+Math.sin(a*Math.PI/4+tt*.7)*92);ctx.stroke();}}
    else if(R.k==='coaster'){ctx.strokeStyle='#8a94a8';ctx.lineWidth=5;ctx.beginPath();for(let u=0;u<=1.001;u+=.02){const x=cx-140+u*280,y=cy+20-Math.sin(u*Math.PI*2)*60;if(u===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();ctx.strokeStyle=R.c;ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle='#8a94a8';ctx.lineWidth=3;for(let u=0;u<=1.001;u+=.1){const x=cx-140+u*280,y=cy+20-Math.sin(u*Math.PI*2)*60;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,cy+70);ctx.stroke();}}
    else if(R.k==='bumper'){ctx.fillStyle='#4a5470';ctx.beginPath();ctx.roundRect(cx-130,cy-10,260,100,18);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.12)';for(let x=cx-120;x<cx+120;x+=30)ctx.fillRect(x,cy-6,14,92);for(let i=0;i<3;i++){ctx.fillStyle=['#ff6b6b','#4dabf7','#ffd43b'][i];const q=this.seat(R,i,3,going?r.t+7:t*.5+i);rrect(q.x-18,q.y+8,36,20,8,ctx.fillStyle,'#243050',2.5);}}
    else if(R.k==='drop'){ctx.fillStyle='#8a94a8';ctx.fillRect(cx-14,cy-110,28,200);ctx.strokeRect(cx-14,cy-110,28,200);ctx.fillStyle=R.c;ctx.beginPath();ctx.moveTo(cx-30,cy-110);ctx.lineTo(cx,cy-150);ctx.lineTo(cx+30,cy-110);ctx.closePath();ctx.fill();ctx.stroke();}
    else{ctx.fillStyle=R.c;ctx.beginPath();ctx.ellipse(cx,cy-96,110,22,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#8a94a8';ctx.fillRect(cx-10,cy-96,20,150);for(const a of [0,1,2,3]){const q=this.seat(R,a,4,going?r.t:t*.4);ctx.strokeStyle='rgba(36,48,80,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+(q.x-cx)*.7,cy-96);ctx.lineTo(q.x,q.y-30);ctx.stroke();}}
    ctx.restore();},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    CV_R.forEach((R,i)=>{const r=this.ride[i],pd=CV_PAD(R);this.scenery(R,i,t,r.s==='going');
      if(r.s==='idle'||r.s==='ready'){kdPad(pd.x,pd.y,64,R.c,'',r.s==='ready'||this.allOn(i));}
      rrect(R.x-78,pd.y+(R.y<400?-84:-70)-0,156,24,12,R.s==='done'?'#40d96b':R.c,'rgba(18,24,52,.85)',3);txt(R.s==='done'?R.n+' ✓':R.n,R.x,pd.y+(R.y<400?-66:-52),14,'#fff');
      if(r.s==='ready')txt('ALL ABOARD!',R.x,R.y-150,28,'#fff');if(r.s==='going')txt('CHEER! (press)',R.x,R.y-160,22,'#fff');
      if(r.s==='going')players.forEach((p,k)=>{const q=this.seat(R,k,players.length,r.t);p.x=q.x;p.y=q.y;});});
    // robots: those on a ride are drawn on it (small), the others walk around
    const riding=this.ride.findIndex(r=>r.s==='going');
    if(riding<0)pgPlayers(this,p=>p.moving?'run':'idle',p=>'',70);else{players.forEach((p,k)=>{drawBot(p,p.x,p.y,56,'cheer',1,{bob:Math.sin(t*10+k)*2});const C=CV_R[riding];ctx.fillStyle=C.c;ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(p.x-23,p.y-21,46,27,10);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(p.x-20,p.y-15,40,4);});}
    fxDraw();
    pgHud('RIDES',6,this.ride.filter(r=>r.s==='done').length,i=>CV_R[i].c);tipBar(this,'Walk ALL the robots onto the glowing pad of a ride, then cheer (press) while it goes round. Ride all six!',24);
    if(this.won)winOverlay(this,'WHAT A DAY!','You rode every ride together!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#ffd9ef','#c9e8ff');ctx.fillStyle='#8fd878';ctx.fillRect(x,y+h*.7,w,h*.3);const cx=x+w*.5,cy=y+h*.5,R=h*.3;ctx.strokeStyle='#4dabf7';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.lineWidth=2;for(let a=0;a<8;a++){ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a*Math.PI/4+t*.5)*R,cy+Math.sin(a*Math.PI/4+t*.5)*R);ctx.stroke();}
    ctx.strokeStyle='#8a94a8';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx-R*.5,y+h*.9);ctx.lineTo(cx,cy);ctx.lineTo(cx+R*.5,y+h*.9);ctx.stroke();for(let i=0;i<6;i++){ctx.fillStyle=['#ff6b6b','#ffd43b','#4dabf7','#51cf66','#cc5de8','#ff8fab'][i];ctx.beginPath();ctx.arc(cx+Math.cos(i*1.05+t*.5)*R,cy+Math.sin(i*1.05+t*.5)*R,h*.035,0,7);ctx.fill();}
    for(let i=0;i<8;i++){ctx.fillStyle=['#ff6b6b','#ffd43b','#4dabf7','#51cf66'][i%4];ctx.beginPath();ctx.moveTo(x+i*w/8,y);ctx.lineTo(x+i*w/8+w/16,y+h*.08);ctx.lineTo(x+(i+1)*w/8,y);ctx.fill();}ctx.restore();}
};
