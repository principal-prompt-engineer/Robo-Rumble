/* ===== PIZZA PARTY =====  DOUGH robots roll a pizza base for the next customer (hold the button at the board); TOPPINGS robots add exactly the toppings the customer asked for (the pictures show which bin);
   WAITER robots bake the pizza in the oven (hold) and carry it to the right table. Six happy customers win. Wrong things simply do not stick. Jobs are random. */
const PZ_N=['DOUGH','TOPPINGS','WAITER'],PZ_C=['#ffb347','#ff6b6b','#8e7dff'];
const PZ_BOARD={x:170,y:330},PZ_BINS=[{x:430,y:200,k:0,c:'#ff5c5c',n:'tomato'},{x:430,y:370,k:1,c:'#ffd43b',n:'cheese'},{x:430,y:540,k:2,c:'#c9b79a',n:'mushroom'}],PZ_OVEN={x:720,y:470},PZ_P1={x:300,y:430},PZ_P2={x:600,y:300};
const PZ_TABLES=[{x:990,y:200},{x:1160,y:200},{x:990,y:510},{x:1160,y:510}];
/* a topping picture: tomato (red with a leaf), cheese (yellow wedge), mushroom (cap and stem) */
function pzTop(k,x,y,s,done,faded){ctx.save();ctx.translate(x,y);ctx.scale(s,s);if(faded)ctx.globalAlpha=.55;ctx.strokeStyle='#243050';ctx.lineWidth=2.6;
  if(k===0){ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.arc(0,2,13,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#3fa95c';ctx.beginPath();ctx.ellipse(0,-11,6,3,0,0,7);ctx.fill();ctx.stroke();}
  else if(k===1){ctx.fillStyle='#ffd43b';ctx.beginPath();ctx.moveTo(-14,9);ctx.lineTo(14,9);ctx.lineTo(0,-12);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#e0a800';for(const [a,b] of [[-3,0],[4,5],[0,-6]]){ctx.beginPath();ctx.arc(a,b,2.2,0,7);ctx.fill();}}
  else{ctx.fillStyle='#f3ead8';ctx.fillRect(-4,0,8,12);ctx.strokeRect(-4,0,8,12);ctx.fillStyle='#b9a07a';ctx.beginPath();ctx.ellipse(0,0,14,10,0,Math.PI,0);ctx.fill();ctx.stroke();}
  ctx.restore();if(done){ctx.save();ctx.fillStyle='#40d96b';ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x+11*s,y-11*s,8*s,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+7*s,y-11*s);ctx.lineTo(x+10*s,y-7*s);ctx.lineTo(x+16*s,y-16*s);ctx.stroke();ctx.restore();}}
/* the row of toppings a pizza needs: a tick on the ones already on the pizza */
function pzRow(cx,cy,need,add,s){const n=need.length,gap=38*s;need.forEach((k,i)=>pzTop(k,cx+(i-(n-1)/2)*gap,cy,s,add&&add.includes(k),!(add&&add.includes(k))));}
function pzPizza(x,y,r,add,need,baked){if(baked&&ks('kit_pizza',5,x,y,0,{w:r*2.1,mid:true}))return;if(!baked&&!(add&&add.length)&&ks('kit_pizza',0,x,y,0,{w:r*2.1,mid:true}))return;ctx.save();ctx.translate(x,y);ctx.strokeStyle='#243050';ctx.lineWidth=2.6;ctx.fillStyle=baked?'#e6a04f':'#f7dca0';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();   // plain dough until the first topping goes on
  const has=add&&add.length;if(has||baked){ctx.fillStyle=baked?'#d1432b':'#e8503a';ctx.beginPath();ctx.arc(0,0,r*.82,0,7);ctx.fill();}
  const cols=['#ff5c5c','#ffe066','#c9b79a'];
  for(const k of (need||[])){if(!(add&&add.includes(k)))continue;ctx.fillStyle=cols[k];for(let i=0;i<5;i++){const a=k*2.1+i*1.26,rr_=r*(.25+.3*((i+k)%2));ctx.beginPath();ctx.arc(Math.cos(a)*rr_,Math.sin(a)*rr_,r*.14,0,7);ctx.fill();if(k!==1)ctx.stroke();}}
  ctx.restore();}
const PizzaGame={id:'pizza',name:'Pizza Party',color:'#ff922b',
  blurb:'Open the pizza shop! Roll the dough, add the toppings the customer wants, bake the pizza and carry it to the right table. A three-step team.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.served=0;this.goal=6;this.oid=0;this.layer=this.makeLayer();
    this.cust=PZ_TABLES.map((q,i)=>({x:q.x,y:q.y,want:null,happy:0,wait:1.5+i*2.5,col:['#ffb3c7','#a9d6ff','#c9f2a0','#ffe28a'][i]}));
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.work=0;p.x=[PZ_BOARD.x+90,PZ_BINS[1].x-60,PZ_OVEN.x][r]+(p.i-1)*12;p.y=r===0?430:(r===1?380:560);});},
  progress(){return this.served+'/'+this.goal+' served'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{g.fillStyle='#f2e2c2';g.fillRect(0,0,W,H);for(let x=0;x<860;x+=60)for(let y=100;y<H;y+=60){g.fillStyle=((x+y)/60)%2?'rgba(190,130,90,.2)':'rgba(255,255,255,.35)';g.fillRect(x,y,60,60);}
    g.fillStyle='#a9d9a0';g.fillRect(860,100,W-860,H-100);for(let i=0;i<500;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.1)':'rgba(10,70,30,.1)';g.fillRect(860+rng()*(W-860),100+rng()*(H-100),3,2);}
    g.fillStyle='#8a5a3a';g.fillRect(852,100,10,H-100);for(const [x,y,s] of [[1220,640,1],[900,650,.9]])treeAt(g,x,y,s);});},
  nextOrder(){const need=[0,1,2].sort(()=>Math.random()-.5).slice(0,this.served<2?1:(this.served<4?(Math.random()<.5?1:2):1+Math.floor(Math.random()*3)));return {id:++this.oid,need,assigned:false};},
  chain(a,b){return this.role(b)===this.role(a)+1&&a.item&&(this.role(a)!==1||a.item.topped);},
  update(dt){this.t+=dt;pgTick(dt);
    if(!this.won){
      for(const p of players){const r=this.role(p);
        if(r===0&&!p.item&&p.in.act&&kdOn(p,PZ_BOARD,115)){const o=this.cust.map(c=>c.want).find(w=>w&&!w.assigned);
          if(o){p.work+=dt/1.8;if(Math.random()<dt*14)fx({x:PZ_BOARD.x+rnd(-26,26),y:PZ_BOARD.y-10,vy:-50,life:.6,size:4,col:'#fff',g:80});if(p.work>=1){p.work=0;o.assigned=true;p.item={ord:o.id,need:o.need,add:[],topped:false,baked:false};sfx('pick');burst(PZ_BOARD.x,PZ_BOARD.y-20,12,{col:'#f7dca0',speed:120});}}
          else if(p.in.pressed)say(p,'drop',1.2);}
        else if(r===0)p.work=Math.max(0,p.work-dt*.5);
        if(r===2&&p.item&&p.item.topped&&!p.item.baked&&p.in.act&&kdOn(p,PZ_OVEN,115)){p.work+=dt/2.2;if(Math.random()<dt*16)fx({x:PZ_OVEN.x+rnd(-20,20),y:PZ_OVEN.y-40,vy:rnd(-60,-30),life:.8,size:rnd(8,13),col:'rgba(255,255,255,.7)',k:'smoke',grow:10});if(p.work>=1){p.work=0;p.item.baked=true;sfx('good');burst(PZ_OVEN.x,PZ_OVEN.y-30,14,{col:'#ffe066',speed:150,add:true});}}
        else if(r===2)p.work=0;
        if(!p.in.pressed)continue;
        if(handOver(p,(a,b)=>this.chain(a,b),96,'drop'))continue;
        if(r===1&&p.item&&!p.item.topped&&!kdOn(p,PZ_BINS[0],95)&&!kdOn(p,PZ_BINS[1],95)&&!kdOn(p,PZ_BINS[2],95)){popText('add every topping with a tick first',p.x,p.y-110,'#fff',16);continue;}
        if(r===1&&p.item&&p.item.need&&!p.item.topped){const bn=PZ_BINS.filter(b=>kdOn(p,b,95)).sort((a,b)=>near(p,{x:a.x,y:a.y})-near(p,{x:b.x,y:b.y}))[0];
          if(bn){if(p.item.need.includes(bn.k)&&!p.item.add.includes(bn.k)){p.item.add.push(bn.k);sfx('plant');burst(bn.x,bn.y-20,10,{col:bn.c,speed:120});if(p.item.need.every(k=>p.item.add.includes(k))){p.item.topped=true;sfx('good');say(p,'heart',1.3);}}
            else{sfx('oops');popText(p.item.add.includes(bn.k)?'already on!':'not on this pizza',p.x,p.y-100,'#fff',18);}}else say(p,'arrow',1);continue;}
        if(r===2&&p.item&&p.item.baked){const c=this.cust.filter(c=>c.want&&c.want.id===p.item.ord).sort((a,b)=>near(p,a)-near(p,b))[0];
          if(c&&near(p,c)<=115){c.want=null;c.happy=2.4;c.wait=rnd(2.5,4.5);p.item=null;this.served++;sfx('good');burst(c.x,c.y-20,18,{col:'#ff9ec4',speed:170,add:true});popText('yum!',c.x,c.y-70,'#fff',26);if(this.served>=this.goal)winNow(this);}else say(p,'arrow',1.1);continue;}
        if(r===2&&p.item&&p.item.topped&&!p.item.baked)say(p,'flame',1.2);
      }
      for(const c of this.cust){c.happy=Math.max(0,c.happy-dt);if(!c.want&&c.happy<=0&&this.oid<this.goal&&this.cust.filter(q=>q.want).length<2){c.wait-=dt;if(c.wait<=0){c.want=this.nextOrder();sfx('rain');}}}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,p.item?215:235);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;const it=p.item;
    if(r===0){if(!it){const o=this.cust.map(c=>c.want).find(w=>w&&!w.assigned);if(o){if(K.goto(PZ_BOARD.x+60,PZ_BOARD.y+70,14)||kdOn(p,PZ_BOARD,100))K.hold();}else K.goto(PZ_BOARD.x+80,PZ_BOARD.y+90,16);}
      else{const m=nearestRole(this,p,1);K.goto(PZ_P1.x-26,PZ_P1.y,10);if(near(p,m)<=90&&!m.item)K.press(.4);}}
    else if(r===1){if(!it)K.goto(PZ_P1.x+30,PZ_P1.y+6,10);
      else if(!it.topped){const k=it.need.find(k=>!it.add.includes(k)),b=PZ_BINS[k];if(K.goto(b.x+10,b.y+66,12)||kdOn(p,b,90))K.press(.5);}
      else{const m=nearestRole(this,p,2);K.goto(PZ_P2.x-26,PZ_P2.y,10);if(near(p,m)<=90&&!m.item)K.press(.4);}}
    else{if(!it)K.goto(PZ_P2.x+30,PZ_P2.y+6,10);
      else if(!it.baked){if(K.goto(PZ_OVEN.x,PZ_OVEN.y+66,12)||kdOn(p,PZ_OVEN,104))K.hold();}
      else{const c=this.cust.find(c=>c.want&&c.want.id===it.ord);if(c){if(K.goto(c.x-10,c.y+62,16)||near(p,c)<=100)K.press(.4);}else K.goto(PZ_OVEN.x+60,PZ_OVEN.y-60,20);}}
    return I;},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    PZ_N.forEach((n,i)=>{const x=[PZ_BOARD.x,PZ_BINS[1].x,PZ_OVEN.x][i];rrect(x-70,76,140,28,14,PZ_C[i],'rgba(18,24,52,.85)',3);txt(n,x,96,16,'#fff');});
    txt('pass here',PZ_P1.x,PZ_P1.y+70,15,'#fff');txt('pass here',PZ_P2.x,PZ_P2.y+70,15,'#fff');kdPad(PZ_P1.x,PZ_P1.y,44,PZ_C[0],'',false);kdPad(PZ_P2.x,PZ_P2.y,44,PZ_C[1],'',false);
    const dr=[];
    dr.push({y:PZ_BOARD.y+20,f:()=>{shadowEll(PZ_BOARD.x,PZ_BOARD.y+34,70,14,.25);if(!ks('kit_pizza',7,PZ_BOARD.x,PZ_BOARD.y+38,0,{w:156})){rrect(PZ_BOARD.x-62,PZ_BOARD.y-30,124,64,14,'#c58b52','#4a2a0a',3);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(PZ_BOARD.x,PZ_BOARD.y-4,36,20,0,0,7);ctx.fill();}txt('flour',PZ_BOARD.x,PZ_BOARD.y+60,15,'#fff');}});
    PZ_BINS.forEach(b=>dr.push({y:b.y+20,f:()=>{shadowEll(b.x,b.y+34,52,12,.25);if(!ks('kit_pizza',8+b.k,b.x,b.y+40,0,{w:116})){rrect(b.x-46,b.y-30,92,62,14,'#e9eef7','#243050',3);pzTop(b.k,b.x,b.y-4,1.5,false,false);}txt(b.n,b.x,b.y+58,15,'#fff');}}));
    dr.push({y:PZ_OVEN.y+30,f:()=>{shadowEll(PZ_OVEN.x,PZ_OVEN.y+34,58,12,.28);if(!ks('kit_pizza',6,PZ_OVEN.x,PZ_OVEN.y+40,0,{w:136})){ctx.fillStyle='#b9623c';ctx.strokeStyle='#4a2216';ctx.lineWidth=3.5;rr(PZ_OVEN.x-52,PZ_OVEN.y-38,104,76,16);ctx.fill();ctx.stroke();ctx.fillStyle='#2a1810';ctx.beginPath();ctx.arc(PZ_OVEN.x,PZ_OVEN.y+6,28,Math.PI,0);ctx.fillRect(PZ_OVEN.x-28,PZ_OVEN.y+6,56,14);ctx.fill();}if(players.some(p=>p.item&&p.item.topped&&!p.item.baked))glow(PZ_OVEN.x,PZ_OVEN.y+4,50,'#ff8a1f',.5+.2*Math.sin(t*8));txt('oven',PZ_OVEN.x,PZ_OVEN.y+62,15,'#fff');}});
    this.cust.forEach((c,i)=>dr.push({y:c.y+30,f:()=>{const q=PZ_TABLES[i];shadowEll(q.x,q.y+52,62,14,.25);if(!ks('kit_pizza',11,q.x,q.y+60,0,{w:132})){ctx.fillStyle='#c58b52';ctx.strokeStyle='#4a2a0a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(q.x,q.y+34,56,24,0,0,7);ctx.fill();ctx.stroke();}
      const bob=Math.sin(t*4+i)*(c.want?3:0);ctx.fillStyle=c.col;ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(q.x,q.y-6+bob,19,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(q.x-7,q.y-9+bob,4.5,0,7);ctx.arc(q.x+7,q.y-9+bob,4.5,0,7);ctx.fill();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(q.x-7,q.y-9+bob,2,0,7);ctx.arc(q.x+7,q.y-9+bob,2,0,7);ctx.fill();
      if(c.want){rrect(q.x-62,q.y-92,124,52,16,'#fff','#243050',2.5);pzRow(q.x,q.y-66,c.want.need,[],1);}if(c.happy>0)Icons.heart(q.x,q.y-46-(2.4-c.happy)*10,11);}}));
    players.forEach(p=>dr.push({y:p.y,f:()=>{const r=this.role(p),h=70;drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':'idle'),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===0?'sunhat':(r===2?'hardhat':null)});
      if(p.item){rrect(p.x-42,p.y-h-46,84,48,12,'#fff','#243050',2.5);pzPizza(p.x-20,p.y-h-22,17,p.item.add,p.item.need,p.item.baked);pzRow(p.x+24,p.y-h-22,p.item.need,p.item.add,.55);}
      if(r===0&&p.work>0)kdBar(p.x-30,p.y-h-34,60,12,p.work,'#fff');if(r===2&&p.work>0)kdBar(p.x-30,p.y-h-34,60,12,p.work,'#ffb347');
      drawTag(p,p.x,p.y-h-(p.item?60:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],PZ_N[r]);}}));
    dr.push({y:900,f:()=>{for(const p of players)if(this.role(p)===1&&p.item&&p.item.need&&!p.item.topped)for(const k of p.item.need)if(!p.item.add.includes(k)){const b=PZ_BINS[k],yy=b.y-58+Math.abs(Math.sin(t*6))*-10;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x,yy+16);ctx.lineTo(b.x-14,yy-6);ctx.lineTo(b.x+14,yy-6);ctx.closePath();ctx.fill();ctx.stroke();}}});   // bouncing arrows over the bins this pizza still needs
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-132));
    pgHud('HAPPY CUSTOMERS',this.goal,this.served,()=>'#ff922b');tipBar(this,'Dough: HOLD at the board · Toppings: press at the bins shown in the bubble · Waiter: HOLD at the oven, then bring the pizza to its table',24);
    if(this.won)winOverlay(this,'PIZZA PARTY!','Everybody got their pizza!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#f2e2c2';ctx.fillRect(x,y,w,h);for(let i=0;i<8;i++)for(let j=0;j<5;j++){ctx.fillStyle=(i+j)&1?'rgba(190,130,90,.2)':'rgba(255,255,255,.35)';ctx.fillRect(x+i*w/8,y+j*h/5,w/8,h/5);}
    ctx.save();ctx.translate(x+w*.5,y+h*.52);ctx.rotate(Math.sin(t)*.05);pzPizza(0,0,h*.36,[0,1,2],[0,1,2],true);ctx.restore();ctx.restore();}
};
