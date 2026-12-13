/* ===== PLAYGROUND 9: SIMON SAYS =====  Do what Simon says, but ONLY when he says "Simon says"! Eight good rounds (everybody right) win. A wrong round just tries again. */
const SIMON_MAT=[{x:300,y:560},{x:640,y:560},{x:980,y:560}],SIMON_N=['RED','BLUE','YELLOW'],SIMON_WIN=8;
const SimonGame={id:'simon',name:'Simon Says',color:'#4dabf7',group:'play',
  blurb:'Simon gives orders: stand on a coloured mat, press the button, freeze. But only do it when he says \u201CSimon says\u201D!',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=pgField('#bfe3ff','#8fc6f0',[[70,160],[1210,150],[64,650],[1216,650]]);pgReset(400);this.ok=0;this.ph='pre';this.pt=0;this.cmd=null;this.msg='';this.good=false;
    players.forEach(p=>{p.pc=false;p.mv=false;p.dly=0;p.did=false;});},
  progress(){return this.ok+'/'+SIMON_WIN+' rounds'+(this.won?' WON':'');},
  onMat(p,m){return dist(p.x,p.y,SIMON_MAT[m].x,SIMON_MAT[m].y)<88;},
  next(){const says=Math.random()<.72,types=says?['mat','mat','press','freeze']:['mat','press'],type=types[Math.floor(Math.random()*types.length)];
    this.cmd={says,type,col:Math.floor(Math.random()*3),dur:type==='mat'?5.4:3.4};this.ph='cmd';this.pt=0;sfx('oops');
    for(const p of players){p.pc=false;p.mv=false;p.did=false;p.dly=rnd(.3,.9);}},
  text(){const c=this.cmd;return (c.says?'Simon says: ':'')+(c.type==='mat'?'stand on the '+SIMON_N[c.col]+' mat!':(c.type==='press'?'press your button!':'FREEZE!'));},
  update(dt){this.t+=dt;pgTick(dt);this.pt+=dt;
    if(!this.won){
      if(this.ph==='pre'&&this.pt>=1.5)this.next();
      else if(this.ph==='cmd'){const c=this.cmd;for(const p of players){if(p.in.pressed)p.pc=true;if(c.type==='freeze'&&this.pt>1&&pgFast(p))p.mv=true;}
        if(this.pt>=c.dur){let ok;
          if(c.says)ok=c.type==='mat'?players.every(p=>this.onMat(p,c.col)):(c.type==='press'?players.every(p=>p.pc):players.every(p=>!p.mv));
          else ok=c.type==='mat'?players.every(p=>!this.onMat(p,c.col)):players.every(p=>!p.pc);
          this.good=ok;this.msg=ok?(c.says?'Everybody did it!':'Well done: Simon did not say!'):(c.says?'Not everybody did it. Again!':'Simon did not say! Again!');
          if(ok){this.ok++;sfx('good');confetti(W/2,250,22);if(this.ok>=SIMON_WIN)winNow(this);}else sfx('oops');this.ph='result';this.pt=0;}}
      else if(this.ph==='result'&&this.pt>=1.9){this.ph='pre';this.pt=0;}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const c=this.cmd,n=players.length,home=pgHome(p.i,n,400);
    if(this.ph==='cmd'){p.dly-=dt;
      if(c.says){if(p.dly>0)return I;if(c.type==='mat'){const m=SIMON_MAT[c.col];K.goto(m.x+((p.i%3)-1)*44,m.y+(Math.floor(p.i/3)-(n>3?.5:0))*34,8);}else if(c.type==='press'&&!p.did){K.press(.2);p.did=true;}return I;}
      if(c.type==='mat'&&this.onMat(p,c.col)){K.goto(home.x,home.y,8);}return I;}
    if(this.ph==='result'||this.ph==='pre'){K.goto(home.x,home.y,10);}return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);const c=this.cmd;
    SIMON_MAT.forEach((m,i)=>{const hot=this.ph==='cmd'&&c.type==='mat'&&c.col===i;ctx.save();ctx.globalAlpha=hot?1:.85;rrect(m.x-92,m.y-52,184,104,24,PG_C[i],hot?'#fff':'#243050',hot?6:3);ctx.restore();txt(SIMON_N[i],m.x,m.y+11,32,'#fff');});
    const S=pgNpc(7,'#4dabf7',640,250),says=this.ph==='cmd'&&c.says;drawBot(S,640,250,128,says?'cheer':(this.ph==='cmd'?'think':'idle'),1,{hat:'helmet'});drawTag(S,640,96,'SIMON','');
    if(this.ph==='cmd'||this.ph==='result'){   // big dark panel + white text so it can be read from the sofa: a gold frame means "Simon says", a grey frame means do NOTHING
      const res=this.ph==='result',good=res&&this.good,fr=res?(good?'#7ee081':'#ff8f8f'):(says?'#ffd23f':'#aab4c8');
      rrect(700,74,540,128,22,'rgba(14,22,48,.95)',fr,6);
      const fit=(str,sz,wMax)=>{ctx.save();ctx.font='900 '+sz+'px '+FONT;const w=ctx.measureText(str).width;ctx.restore();return Math.min(sz,sz*wMax/Math.max(wMax,w));};
      if(res){const m=this.msg;txt(m,970,152,fit(m,38,520),good?'#9bffb0':'#ffc2c2');}
      else{txt(says?'SIMON SAYS:':'Simon did NOT say',970,112,26,says?'#ffd23f':'#d5dbe8');
        const cmd=c.type==='mat'?'stand on the '+SIMON_N[c.col]+' mat!':(c.type==='press'?'press your button!':'FREEZE!');txt(cmd,970,168,fit(cmd,44,520),'#fff');}
      if(this.ph==='cmd')ring(640,128,34,Math.min(1,this.pt/c.dur),says?'#ffd23f':'#9aa4b8');}
    pgPlayers(this,p=>this.ph==='cmd'&&c.says&&c.type==='freeze'?'stamp':(p.moving?'run':'idle'));
    ctx.restore();pgHud('GOOD ROUNDS',SIMON_WIN,this.ok,()=>'#4dabf7');tipBar(this,'Do what Simon says, but ONLY when he says \u201CSimon says\u201D (gold frame)! A grey frame means: do NOTHING.',22);
    if(this.won)winOverlay(this,'SIMON SAYS: WELL DONE!','Everybody listened!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#bfe3ff');g.addColorStop(1,'#8fc6f0');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    for(let i=0;i<3;i++)rrect(x+w*(.1+i*.3),y+h*.74,w*.26,h*.18,10,PG_C[i],'#243050',3);const s=h/270*1.7,cx=x+w*.3,cy=y+h*.62;ctx.fillStyle='#4dabf7';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(cx-18*s,cy-44*s,36*s,52*s,12);ctx.fill();ctx.stroke();
    rrect(x+w*.5,y+h*.1,w*.44,h*.3,16,'#ffd23f','#243050',3);ctx.fillStyle='#243050';ctx.font='900 '+Math.round(h*.09)+'px sans-serif';ctx.textAlign='center';ctx.fillText('Simon says:',x+w*.72,y+h*.22);ctx.fillText('JUMP!',x+w*.72,y+h*.33);ctx.restore();}
};
/* ===== PLAYGROUND 10: HOPSCOTCH =====  everybody hops up their own court and back, one press = one hop. Stay together: nobody may hop more than two squares ahead of the last friend. */
const HOP_ROWS=[1,1,2,1,2,1,1,2],HOP_SQ=56,HOP_Y0=662;
const HopGame={id:'hop',name:'Hopscotch',color:'#f783ac',group:'play',
  blurb:'Hop up your court and back, one press of the button for each hop! Stay together: you can\u2019t hop more than two squares ahead of your slowest friend.',
  init(){this.t=0;this.won=false;this.winT=0;this.layer=layerOf((g,rng)=>{grassLayer(g,rng,'#c7c7cf','#aeb0bc');for(let i=0;i<500;i++){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(rng()*W,rng()*H,3,3);}});
    players.forEach((p,k)=>{p.pr=0;p.hopT=0;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.side=0;p.fin=false;p.gap=0;this.place(p);});},
  lane(k){const n=players.length;return W/2+(k-(n-1)/2)*Math.min(176,880/n);},
  idx(pr){return pr<=8?pr:16-pr;},
  place(p){const i=this.idx(p.pr),sq=i>=1?HOP_ROWS[i-1]:1,x=this.lane(p.i)+(sq===2?(p.side||-1)*30:0),y=HOP_Y0-i*HOP_SQ;p.x=x;p.y=y-(p.hopT>0?Math.sin(p.hopT/.3*Math.PI)*26:0);p.face=p.pr>=9?-1:1;},
  progress(){return players.filter(p=>p.fin).length+'/'+players.length+' home'+(this.won?' WON':'');},
  minPr(){return Math.min(...players.map(p=>p.pr));},
  update(dt){this.t+=dt;pgTick(dt);const mn=this.minPr();
    for(const p of players){p.hopT-=dt;p.gap-=dt;p.vx=p.vy=0;p.moving=false;
      if(!this.won&&p.in.pressed&&p.hopT<=0&&p.pr<16){
        if(p.pr+1-mn>2){say(p,'hand',1.3);sfx('oops');p.hopT=.12;}
        else{p.pr++;p.hopT=.3;const i=this.idx(p.pr),sq=i>=1?HOP_ROWS[i-1]:1;if(sq===2)p.side=p.in.mx<-.3?-1:(p.in.mx>.3?1:-(p.side||1));pgNote(p.pr,.12,.05);if(p.pr===16){p.fin=true;sfx('good');confetti(p.x,p.y-60,10);}}}
      this.place(p);}
    if(!this.won&&players.every(p=>p.fin))winNow(this);winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||p.fin)return I;const mn=this.minPr();
    I.mx=((p.i+p.pr)%2)?.8:-.8;if(p.pr+1-mn<=2&&p.hopT<=0)K.press(.34+((p.i*7)%5)*.03);return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    for(let k=0;k<players.length;k++){const lx=this.lane(k);
      for(let r=0;r<8;r++){const y=HOP_Y0-(r+1)*HOP_SQ;ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.fillStyle=PG_C[k%6]+'33';
        if(HOP_ROWS[r]===1){ctx.fillRect(lx-26,y-26,52,52);ctx.strokeRect(lx-26,y-26,52,52);}else{ctx.fillRect(lx-54,y-26,108,52);ctx.strokeRect(lx-54,y-26,54,52);ctx.strokeRect(lx,y-26,54,52);}
        txt(String(r+1),lx+(HOP_ROWS[r]===2?-27:0),y+7,22,'rgba(255,255,255,.85)');}
      txt('START',lx,HOP_Y0+36,15,'rgba(255,255,255,.8)');}
    pgPlayers(this,p=>p.hopT>0?'run':(p.fin?'cheer':'idle'),p=>p.pr>=9?(p.fin?'HOME!':'coming back'):'');
    ctx.restore();pgHud('HOPPED HOME',players.length,players.filter(p=>p.fin).length,i=>players[i].color);
    const mn=this.minPr();for(const p of players)if(!p.fin&&p.pr-mn>=2&&animClock%1<.7)txt('wait for friends!',p.x,p.y-150,18,'#fff');
    tipBar(this,'Press the button to hop up your court and back down. Stay together: you can wait for slow friends, but you cannot hop too far ahead!',22);
    if(this.won)winOverlay(this,'HOPPED HOME!','All together!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#bdbfca';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#fff';ctx.lineWidth=4;const sq=h*.17,cx=x+w/2;
    for(let r=0;r<5;r++){const yy=y+h*.84-r*sq;ctx.fillStyle='rgba(247,131,172,.3)';if(HOP_ROWS[r]===1){ctx.fillRect(cx-sq/2,yy-sq,sq,sq);ctx.strokeRect(cx-sq/2,yy-sq,sq,sq);}else{ctx.fillRect(cx-sq,yy-sq,sq*2,sq);ctx.strokeRect(cx-sq,yy-sq,sq,sq);ctx.strokeRect(cx,yy-sq,sq,sq);}
      ctx.fillStyle='#fff';ctx.font='900 '+Math.round(sq*.5)+'px sans-serif';ctx.textAlign='center';ctx.fillText(String(r+1),cx-(HOP_ROWS[r]===2?sq/2:0),yy-sq*.32);}
    const hop=Math.abs(Math.sin(t*3))*h*.08,s=h/270*1.3;ctx.fillStyle=PG_C[1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(cx-16*s,y+h*.5-hop-36*s,32*s,40*s,10);ctx.fill();ctx.stroke();ctx.restore();}
};
/* ===== PLAYGROUND 11: EGG AND SPOON RELAY =====  carry the egg along three legs and hand it on. Walk too long without steadying and it wobbles: HOLD the button to steady the spoon (you slow down). A dropped egg goes back to the start of the leg. */
const EG_Z=[[60,500],[370,910],[780,1230]],EG_START=[110,430,830],EG_PAD=[470,880];
const EggGame={id:'egg',name:'Egg and Spoon',color:'#ffd23f',group:'play',
  blurb:'A relay with an egg on a spoon! Walk carefully, HOLD the button to steady the wobbling egg, and hand it to the next runner.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;
    this.layer=layerOf((g,rng)=>{grassLayer(g,rng,'#a5df8c','#80c870');g.fillStyle='rgba(235,225,190,.7)';g.fillRect(40,300,W-80,200);g.setLineDash([16,12]);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(60,400);g.lineTo(W-60,400);g.stroke();g.setLineDash([]);
      EG_Z.forEach((z,i)=>zoneRect(g,[z[0],270,z[1],530],PG_C[[0,1,3][i]]));for(const [x,y] of [[70,160],[1210,160],[64,650],[1216,650],[640,630]])treeAt(g,x,y,1);});
    this.egg={x:EG_START[0]+30,y:400,holder:-1,wob:0};const rk=[0,0,0];
    players.forEach(p=>{const r=this.roles[p.i],k=rk[r]++;p.x=EG_START[r]+(r===0?-30:20)+(k%2)*40;p.y=360+(k>>1)*50+(k%2)*30;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.steady=false;});},
  leg(){const h=this.egg.holder;return h>=0?this.roles[h]:this.egg.leg||0;},
  progress(){return 'leg '+(this.leg()+1)+'/3'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);const E=this.egg;
    for(const p of players){const r=this.roles[p.i],carry=E.holder===p.i,spd=carry?(p.in.act?58:132):235;if(this.won)pgQuiet(p);movePlayer(p,dt,spd,null,[EG_Z[r][0],120,EG_Z[r][1],H-90]);}
    if(!this.won){
      const lg=E.leg||0;
      if(E.holder<0){for(const p of players)if(p.in.pressed&&this.roles[p.i]===lg&&dist(p.x,p.y,E.x,E.y)<75){E.holder=p.i;E.wob=0;sfx('good');break;}}
      else{const H=players[E.holder],r=this.roles[E.holder];E.leg=r;
        if(H.in.act)E.wob=Math.max(0,E.wob-.6*dt);else if(H.moving)E.wob+=.3*dt;
        if(E.wob>=1){E.holder=-1;E.x=EG_START[r]+(r?20:30);E.y=400;E.wob=0;sfx('oops');say(H,'drop',1.5);burst(H.x,H.y-70,12,{col:'#ffe08a',speed:140});}
        else if(r<2){const nx=players.filter(q=>q!==H&&this.roles[q.i]===r+1&&dist(q.x,q.y,H.x,H.y)<125);
          if(nx.length&&(H.in.pressed||nx.some(q=>q.in.pressed))){E.holder=nx[0].i;E.wob=Math.max(0,E.wob-.4);sfx('pass');}}
        else if(H.x>=1180){winNow(this);}}
    }
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won)return I;const E=this.egg,r=this.roles[p.i];
    if(E.holder===p.i){if(E.wob>.58)p.steady=true;else if(E.wob<.2)p.steady=false;if(p.steady)I.act=true;
      if(r<2){const nx=players.filter(q=>q!==p&&this.roles[q.i]===r+1).sort((a,b)=>dist(a.x,a.y,p.x,p.y)-dist(b.x,b.y,p.x,p.y))[0];K.goto(EG_PAD[r]-4,400,6);if(nx&&dist(nx.x,nx.y,p.x,p.y)<95)K.press(.3);}
      else K.goto(1200,400,6);return I;}
    if(E.holder<0&&r===(E.leg||0)){if(K.goto(E.x,E.y,40)||dist(p.x,p.y,E.x,E.y)<60)K.press(.3);return I;}
    if(E.holder>=0&&r===this.roles[E.holder]+1){const pad=EG_PAD[this.roles[E.holder]];if(K.goto(pad+40,400,10)||true)if(dist(p.x,p.y,players[E.holder].x,players[E.holder].y)<110)K.press(.3);return I;}
    K.goto(EG_START[r]+(r===0?-30:20),400+((p.i%3)-1)*40,24);return I;},
  draw(){ctx.save();ctx.drawImage(this.layer,0,0);
    [0,1,2].forEach(i=>{const z=EG_Z[i];roleTag([z[0],270,z[1],530],PG_C[[0,1,3][i]],'LEG '+(i+1));});
    txt('FINISH',1195,258,20,'rgba(255,255,255,.9)');ctx.fillStyle='#fff';ctx.fillRect(1196,280,5,120);ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.moveTo(1201,282);ctx.lineTo(1236,296);ctx.lineTo(1201,312);ctx.fill();
    const E=this.egg;
    if(E.holder<0){ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(E.x,E.y-12,13,17,0,0,7);ctx.fill();ctx.stroke();txt('egg',E.x,E.y-40,16,'#fff');}
    pgPlayers(this,p=>E.holder===p.i?'catch':(p.moving?'run':'idle'),p=>'LEG '+(this.roles[p.i]+1));
    if(E.holder>=0){const H=players[E.holder],wob=Math.sin(animClock*14)*E.wob*.7,hx=H.x+H.face*34,hy=H.y-42;ctx.save();ctx.translate(hx,hy);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(H.face*26,-4);ctx.stroke();ctx.translate(H.face*30,-8);ctx.rotate(wob);
      ctx.fillStyle='#c8d0e0';ctx.beginPath();ctx.ellipse(0,0,15,8,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-14,10,13,0,0,7);ctx.fill();ctx.stroke();ctx.restore();
      rrect(H.x-36,H.y-150,72,12,6,'rgba(14,22,48,.7)');rrect(H.x-34,H.y-148,68*Math.min(1,E.wob),8,4,E.wob>.7?'#ff4d4d':(E.wob>.4?'#ffd23f':'#40d96b'));if(E.wob>.55)txt('HOLD to steady!',H.x,H.y-166,16,'#fff');}
    ctx.restore();pgHud('LEGS DONE',3,this.won?3:this.leg(),()=>'#ffd23f');tipBar(this,'Take the egg and walk to the next runner. If the wobble bar gets red, HOLD the button to steady the spoon (you walk slowly). Then hand it over!',22);
    if(this.won)winOverlay(this,'EGG DELIVERED!','Not a crack!',250);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#a5df8c');g.addColorStop(1,'#80c870');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    const s=h/270*1.6,bx=x+w*.4,by=y+h*.7,wob=Math.sin(t*6)*.4;ctx.fillStyle=PG_C[1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(bx-16*s,by-40*s,32*s,44*s,10);ctx.fill();ctx.stroke();
    ctx.save();ctx.translate(bx+36*s,by-30*s);ctx.rotate(wob);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-34*s,6*s);ctx.lineTo(0,0);ctx.stroke();ctx.fillStyle='#c8d0e0';ctx.beginPath();ctx.ellipse(0,0,18*s,9*s,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.beginPath();ctx.ellipse(0,-16*s,12*s,16*s,0,0,7);ctx.fill();ctx.stroke();ctx.restore();ctx.restore();}
};
