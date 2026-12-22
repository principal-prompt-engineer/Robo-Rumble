/* ===== STORM LINE CREW =====  A storm has knocked the power out in four places of the grid. Every call-out has three jobs that ROTATE after each repair, so everybody does every job:
   PACKER (at the depot: read the work order, take exactly the parts this fault needs from the shelves, put them on the truck), DRIVER (drive the truck along the road to the
   glowing spot) and REPAIRER (take the parts off the truck one after the other and fit them: press at the truck, press at the fault).
   POLE DOWN needs a new pole and a cross-arm, LINE BROKEN a cable reel and clamps, TRANSFORMER FAULT a new transformer and a fuse. Each fault has its own colour and so do the frames
   of its parts, so a picture and a colour tell the packer what to take. A wrong part is politely refused (after two tries the right one blinks); nothing can be lost. */
const LC_N=['PACKER','DRIVER','REPAIRER'];
const LC_DEPOT={x:560,y:585},LC_ROAD=335,LC_SLOT=[{x:100,y:527},{x:235,y:527},{x:370,y:527},{x:100,y:617},{x:235,y:617},{x:370,y:617}];
const LC_COLS=[{x:200,rows:[270]},{x:430,rows:[270]},{x:660,rows:[270,490]},{x:890,rows:[270,490]},{x:1120,rows:[270,490]}];   // at most one site per column: the road runs between the two rows
const LC_F=[{k:'pole',n:'POLE DOWN',c:'#c98e55',items:['pole','arm']},{k:'line',n:'LINE BROKEN',c:'#3dd68c',items:['reel','clamp']},{k:'trans',n:'TRANSFORMER FAULT',c:'#4dabf7',items:['xfmr','fuse']}];
const LC_NAME={pole:'new pole',arm:'cross-arm',reel:'cable reel',clamp:'clamps',xfmr:'transformer',fuse:'fuse'};
const LC_KIT={pole:[5,50],arm:[6,58],reel:[7,52],clamp:[8,60],xfmr:[9,44],fuse:[10,46]};   // cell of the kit_linecrew picture and its width at s=1
/* the six parts, drawn centred on (x,y), about 44 px big at s=1 */
function lcItem(k,x,y,s){const q=LC_KIT[k];if(q&&ks('kit_linecrew',q[0],x,y,0,{w:q[1]*s,mid:true}))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineWidth=2.6;ctx.strokeStyle='#243050';ctx.lineJoin='round';
  if(k==='pole'){ctx.rotate(-.7);ctx.fillStyle='#c98e55';rr(-6,-24,12,48,3);ctx.fill();ctx.stroke();ctx.fillStyle='#a8703c';for(const dy of [-12,0,12]){ctx.fillRect(-6,dy,12,3);}ctx.fillStyle='#8a5a2b';ctx.fillRect(-6,-24,12,5);}
  else if(k==='arm'){ctx.fillStyle='#d8a469';rr(-24,-3,48,10,3);ctx.fill();ctx.stroke();for(const dx of [-16,0,16]){ctx.fillStyle='#e8eef7';rr(dx-4,-13,8,10,3);ctx.fill();ctx.stroke();}}
  else if(k==='reel'){ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(0,0,18,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#8a6d00';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,12,0,7);ctx.arc(0,0,7,0,7);ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(0,0,3.5,0,7);ctx.fill();ctx.strokeStyle='#243050';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(10,15);ctx.quadraticCurveTo(22,24,28,14);ctx.stroke();}
  else if(k==='clamp'){for(const dx of [-12,12]){ctx.fillStyle='#b9c3d6';rr(dx-9,-12,18,24,5);ctx.fill();ctx.stroke();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(dx,-3,3,0,7);ctx.arc(dx,6,3,0,7);ctx.fill();}ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(24,0);ctx.stroke();}
  else if(k==='xfmr'){for(const dx of [-7,7]){ctx.fillStyle='#e8eef7';rr(dx-3.5,-24,7,12,2);ctx.fill();ctx.stroke();}ctx.fillStyle='#8f9bb5';rr(-15,-14,30,34,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#5d6a85';ctx.lineWidth=2;for(const dy of [-6,2,10]){ctx.beginPath();ctx.moveTo(-15,dy);ctx.lineTo(15,dy);ctx.stroke();}}
  else{ctx.rotate(-.6);ctx.fillStyle='#ffd23f';rr(-6,-20,12,40,5);ctx.fill();ctx.stroke();ctx.fillStyle='#b9c3d6';ctx.fillRect(-7,-22,14,7);ctx.fillRect(-7,15,14,7);ctx.strokeRect(-7,-22,14,7);ctx.strokeRect(-7,15,14,7);ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(-3,-12,3,22);}
  ctx.restore();}
function lcPole(x,top,base,lean){ctx.save();ctx.translate(x,base);ctx.rotate(lean||0);ctx.fillStyle='#b9824b';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.rect(-7,top-base,14,base-top);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(60,30,10,.25)';ctx.fillRect(-7,top-base,5,base-top);ctx.restore();}
function lcArm(x,y,al){ctx.save();if(al!==undefined)ctx.globalAlpha*=al;ctx.translate(x,y);ctx.fillStyle='#d8a469';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(-27,-5,54,10,3);ctx.fill();ctx.stroke();for(const dx of [-20,0,20]){ctx.fillStyle='#e8eef7';rr(dx-4,-14,8,10,3);ctx.fill();ctx.stroke();}ctx.restore();}
function lcWire(x1,y1,x2,y2,sag,on,t,al){ctx.save();if(al!==undefined)ctx.globalAlpha*=al;const mx=(x1+x2)/2,my=(y1+y2)/2+sag;ctx.lineCap='round';ctx.strokeStyle='#243050';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(mx,my,x2,y2);ctx.stroke();
  if(on){ctx.strokeStyle='rgba(255,226,90,.95)';ctx.lineWidth=2;ctx.setLineDash([9,13]);ctx.lineDashOffset=-t*70;ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(mx,my,x2,y2);ctx.stroke();ctx.setLineDash([]);}ctx.restore();}
function lcSpark(x,y,t,s){if(Math.sin(t*23+x)<-.2)return;ctx.save();ctx.translate(x,y);ctx.strokeStyle='#fff6a0';ctx.lineWidth=2.5;ctx.lineCap='round';for(let i=0;i<5;i++){const a=i*1.26+t*9,r1=4*s,r2=(10+6*Math.sin(t*31+i))*s;ctx.beginPath();ctx.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);ctx.stroke();}glow(0,0,16*s,'#ffe066',.8);ctx.restore();}
function lcHouse(x,base,w,h,col,on){if(ks('kit_linecrew',on?4:3,x,base+2,0,{w:w*1.45})){if(on)glow(x,base-26,40,'#ffe066',.4);return;}ctx.save();ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.fillStyle=col;ctx.fillRect(x-w/2,base-h,w,h);ctx.strokeRect(x-w/2,base-h,w,h);ctx.fillStyle='#8a5a4b';ctx.beginPath();ctx.moveTo(x-w/2-6,base-h);ctx.lineTo(x,base-h-20);ctx.lineTo(x+w/2+6,base-h);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#7a4f2b';ctx.fillRect(x-5,base-17,10,17);ctx.strokeRect(x-5,base-17,10,17);
  for(const dx of [-w/2+7,w/2-21]){ctx.fillStyle=on?'#ffe27a':'#46506b';ctx.fillRect(x+dx,base-h+9,14,13);ctx.strokeRect(x+dx,base-h+9,14,13);if(on)glow(x+dx+7,base-h+15,24,'#ffe066',.55);}ctx.restore();}
/* one site of the grid: two poles with a wire between them, two houses, and the fault k (0 pole down, 1 line broken, 2 transformer) repaired to the fraction pr (0 broken ... 1 mended); on = power is on */
function lcSite(x,y,k,pr,on,t){ctx.save();ctx.translate(x,y);
  const base=40,top=-104,L=-100,R=100,a=clamp(pr*2,0,1),b=clamp(pr*2-1,0,1),ea=ease(a),eb=ease(b),wl={x:L+20,y:top-8},wr={x:R-20,y:top-8};
  ctx.fillStyle='rgba(40,80,30,.22)';ctx.beginPath();ctx.ellipse(0,base+4,150,15,0,0,7);ctx.fill();
  lcHouse(-46,base,56,46,'#efc3ad',on);lcHouse(42,base,60,52,'#b4d0ec',on);
  lcPole(L,top,base,0);lcArm(L,top+8);
  if(k===0){   // POLE DOWN: a stump and a fallen pole; a new pole is raised, the cross-arm goes on top, the wire is pulled up
    const fk=HOST.kit('kit_linecrew',2);
    if(fk){if(ea<1)ks('kit_linecrew',2,R+62,base+20,0,{w:118,alpha:1-ea});}else lcPole(R,base-24,base,0);
    if(!fk&&ea<1){ctx.save();ctx.globalAlpha=1-ea;ctx.translate(62,base+20);ctx.rotate(.08);ctx.fillStyle='#b9824b';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.rect(-8,-9,104,18);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(60,30,10,.25)';ctx.fillRect(-8,-9,104,5);lcArm(84,-2,1);ctx.restore();}
    if(a>0)lcPole(R,top,base,(1-ea)*1.35);
    if(b>0)lcArm(R,top+8-(1-eb)*70,eb);
    const ex=lerp(R-42,wr.x,eb),ey=lerp(base+8,wr.y,eb);lcWire(wl.x,wl.y,ex,ey,lerp(26,12,eb),on&&pr>=1,t);
    if(pr<.5)lcSpark(ex,ey,t,1);}
  else{lcPole(R,top,base,0);lcArm(R,top+8);}
  if(k===1){   // LINE BROKEN: two loose ends; a new cable is rolled out, then the clamps go on
    if(ea<1){ctx.save();ctx.globalAlpha=1-ea;lcWire(wl.x,wl.y,wl.x+34,base-30,10,false,t);lcWire(wr.x,wr.y,wr.x-34,base-44,10,false,t);ctx.restore();if(pr<.5){lcSpark(wl.x+34,base-30,t,1);lcSpark(wr.x-34,base-44,t+1,1);}}
    if(a>0)lcWire(wl.x,wl.y,lerp(wl.x,wr.x,ea),lerp(wl.y,wr.y,ea),lerp(34,12,eb),on&&pr>=1,t);
    if(b>0)for(const [cx_,cy_] of [[wl.x,wl.y+2],[wr.x,wr.y+2]]){ctx.save();ctx.translate(cx_,cy_);ctx.scale(eb,eb);ctx.fillStyle='#b9c3d6';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;rr(-7,-7,14,14,4);ctx.fill();ctx.stroke();ctx.restore();}}
  else if(k===2)lcWire(wl.x,wl.y,wr.x,wr.y,12,on&&pr>=1,t);
  if(k===2){   // TRANSFORMER FAULT: a smoking drum is swapped for a new one, then the fuse goes in
    const tx=R+2,ty=top+46;
    if(ea<1){ctx.save();ctx.globalAlpha=1-ea;ctx.translate(0,ea*70);ctx.fillStyle='#59607a';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(tx-15,ty-16,30,36,7);ctx.fill();ctx.stroke();for(const dx of [-7,7]){ctx.fillStyle='#8a90a6';rr(tx+dx-3.5,ty-26,7,12,2);ctx.fill();ctx.stroke();}ctx.restore();
      if(pr<.5){for(let i=0;i<4;i++){const ph=((t*.7+i*.25)%1);ctx.fillStyle='rgba(70,76,96,'+(.5*(1-ph))+')';ctx.beginPath();ctx.arc(tx-6+Math.sin(ph*6+i)*10,ty-30-ph*60,7+ph*14,0,7);ctx.fill();}lcSpark(tx+8,ty-6,t,.8);}}
    if(a>0){ctx.save();ctx.translate(tx,ty+8);ctx.scale(ea,ea);ctx.translate(-tx,-(ty+8));ctx.fillStyle='#9fb3d1';ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(tx-15,ty-16,30,36,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#6d7fa3';ctx.lineWidth=2;for(const dy of [-6,2,10]){ctx.beginPath();ctx.moveTo(tx-15,ty+dy);ctx.lineTo(tx+15,ty+dy);ctx.stroke();}for(const dx of [-7,7]){ctx.fillStyle='#e8eef7';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;rr(tx+dx-3.5,ty-26,7,12,2);ctx.fill();ctx.stroke();}ctx.restore();}
    if(b>0){ctx.save();ctx.globalAlpha=eb;ctx.translate(tx-30,ty-18+(1-eb)*-20);ctx.rotate(-.4);ctx.fillStyle='#ffd23f';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;rr(-4,-12,8,24,4);ctx.fill();ctx.stroke();ctx.restore();}}
  if(on)glow(0,top,150,'#ffe27a',.18);
  ctx.restore();}
function lcTruck(x,y,flip,t,beacon){ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);shadowEll(0,34,78,11,.3);
  if(ks('kit_linecrew',0,0,40,0,{w:186})){if(beacon&&Math.floor(t*6)%2)glow(49,-60,42,'#ffd23f',.6);ctx.restore();return;}
  ctx.strokeStyle='#243050';ctx.lineWidth=3.4;ctx.lineJoin='round';
  ctx.strokeStyle='#243050';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-40,-40);ctx.lineTo(-6,-96);ctx.stroke();ctx.strokeStyle='#ffd23f';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(-40,-40);ctx.lineTo(-6,-96);ctx.stroke();
  rrect(-18,-110,26,20,5,'#e8eef7','#243050',3);   // bucket of the lifting arm
  rrect(-76,-44,100,58,6,'#f4f7ff','#243050',3.4);ctx.fillStyle='#ffd23f';ctx.fillRect(-73,-8,94,9);   // load bed with a stripe
  rrect(24,-34,52,48,8,'#ffd23f','#243050',3.4);rrect(44,-27,26,20,5,'#cfeaff','#243050',2.5);   // cab and window
  rrect(-80,12,160,10,4,'#4a5575','#243050',3);
  for(const wx of [-48,48]){ctx.fillStyle='#2b3350';ctx.beginPath();ctx.arc(wx,24,15,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#b9c3d6';ctx.beginPath();ctx.arc(wx,24,6,0,7);ctx.fill();}
  const on=beacon&&Math.floor(t*6)%2;ctx.fillStyle=beacon?(on?'#ffd23f':'#a58a00'):'#8896b8';ctx.beginPath();ctx.arc(50,-40,7,0,7);ctx.fill();ctx.stroke();if(on)glow(50,-40,40,'#ffd23f',.6);
  ctx.restore();}
const LinecrewGame={id:'linecrew',name:'Storm Line Crew',color:'#f59e0b',
  blurb:'A storm has knocked out the power in four places! One robot packs the repair truck with the right parts, one drives it to the fault, one mends it. A pole down, a broken line and a transformer fault each need different parts. The jobs rotate, so everybody does everything!',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.c=0;this.fixed=0;
    const cols=shuffle(LC_COLS).slice(0,4).sort((a,b)=>a.x-b.x),kinds=shuffle([0,1,2,Math.floor(Math.random()*3)]),order=shuffle([0,1,2,3]);   // four sites in four columns; all three faults at least once; random order of call-outs
    this.sites=cols.map(c=>({x:c.x,y:c.rows[Math.floor(Math.random()*c.rows.length)],kind:0,done:false,n:0}));this.order=order;
    order.forEach((si,ci)=>{this.sites[si].kind=kinds[ci];this.sites[si].n=ci;});
    this.shelf=shuffle(['pole','arm','reel','clamp','xfmr','fuse']);   // the crates keep their places all game, so the packer learns where things are
    this.layer=layerOf((g,rng)=>{grassLayer(g,rng,'#a6dd8f','#86c874',0);
      g.fillStyle='#7d879b';g.fillRect(40,LC_ROAD-27,W-40,54);g.fillRect(LC_DEPOT.x-27,LC_ROAD,54,LC_DEPOT.y-LC_ROAD+60);   // the main road and the way to the depot gate
      g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.setLineDash([22,18]);g.beginPath();g.moveTo(40,LC_ROAD);g.lineTo(W,LC_ROAD);g.moveTo(LC_DEPOT.x,LC_ROAD);g.lineTo(LC_DEPOT.x,LC_DEPOT.y+60);g.stroke();g.setLineDash([]);
      for(const [x,y] of [[700,650],[860,655],[1010,650],[1190,655],[1235,560]])treeAt(g,x,y,1);
      g.fillStyle='#c9ced9';g.fillRect(16,398,452,306);g.strokeStyle='#243050';g.lineWidth=4;g.strokeRect(16,398,452,306);   // the depot yard
      g.fillStyle='rgba(0,0,0,.08)';for(let x=16;x<468;x+=56)g.fillRect(x,398,2,306);for(let y=398;y<704;y+=51)g.fillRect(16,y,452,2);
      g.fillStyle='#8a5a2b';for(const y of [572,662])g.fillRect(40,y,386,10);   // the shelves
      });
    this.newCall();},
  newCall(){const S=this.sites[this.order[this.c]];this.S=S;this.F=LC_F[S.kind];this.ph='pack';this.pt=0;this.pr=0;this.step=0;this.bed=[];this.tries=0;this.flip=false;this.T={x:LC_DEPOT.x,y:LC_DEPOT.y};this.TS=null;
    if(this.c>0)this.roles=this.roles.map(r=>(r+1)%3);   // the jobs rotate after every repair
    players.forEach((p,k)=>{p.item=null;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=LC_DEPOT.x-110-(k%3)*44;p.y=LC_DEPOT.y-8+(k>>1)*16;});},
  slotOf(k){return LC_SLOT[this.shelf.indexOf(k)];},
  wanted(k){return this.F.items.includes(k)&&!this.bed.includes(k)&&!players.some(q=>q.item&&q.item.k===k);},
  fp(){return {x:this.S.x,y:this.S.y>300?this.S.y-70:this.S.y+50};},   // where the repairer stands to mend the fault
  progress(){return this.fixed+'/4 fixed'+(this.won?' WON':'');},
  update(dt){this.t+=dt;this.pt+=dt;pgTick(dt);
    if(!this.won){const T=this.T,S=this.S,F=this.F;
      if(this.ph==='pack'){
        for(const p of players)pgMove(p,dt,p.item?215:240);
        for(const p of players){if(this.role(p)!==0||!p.in.pressed)continue;
          if(!p.item){const c=LC_SLOT.map((q,j)=>({q,k:this.shelf[j],d:dist(p.x,p.y,q.x,q.y)})).filter(o=>o.d<88).sort((a,b)=>a.d-b.d)[0];
            if(!c)say(p,'arrow',1);else if(this.wanted(c.k)){p.item={k:c.k};sfx('pick');}else{this.tries++;sfx('oops');popText('not this one: look at the work order',p.x,p.y-110,'#fff',16);}}
          else if(near(p,T)<=130){this.bed.push(p.item.k);p.item=null;sfx('place');burst(T.x-20,T.y-50,12,{col:F.c,speed:130,add:true});
            if(this.bed.length>=F.items.length){this.ph='drive';this.pt=0;sfx('good');players.forEach(q=>{q.item=null;q.x=T.x;q.y=T.y;q.vx=q.vy=0;});}}
          else say(p,'arrow',1);}}
      else if(this.ph==='drive'){const drv=players.filter(p=>this.role(p)===1);
        for(const p of players)if(this.role(p)!==1){p.x=T.x;p.y=T.y;p.vx=p.vy=0;p.in={mx:0,my:0,act:false,pressed:false};}
        for(const p of drv)pgMove(p,dt,250);const lead=drv[0];if(lead){if(Math.abs(lead.x-T.x)>.3)this.flip=lead.x<T.x;T.x=lead.x;T.y=lead.y;}for(const p of drv){p.x=T.x;p.y=T.y;}
        if(dist(T.x,T.y,S.x,LC_ROAD)<80){this.ph='repair';this.pt=0;this.TS={x:T.x,y:T.y};sfx('good');
          const dir=T.x>640?-1:1;let n=0;players.slice().sort((a,b)=>this.role(a)-this.role(b)).forEach(p=>{p.x=clamp(T.x+dir*(110+(n++)*70),70,W-70);p.y=T.y+(S.y>300?-52:52);p.vx=p.vy=0;});}}
      else if(this.ph==='repair'){const FP=this.fp();
        for(const p of players)pgMove(p,dt,p.item?215:240);
        for(const p of players){if(this.role(p)!==2||!p.in.pressed)continue;
          if(!p.item){if(this.step<2&&near(p,T)<=150&&!players.some(q=>q.item)){const k=F.items[this.step];this.bed.splice(this.bed.indexOf(k),1);p.item={k};sfx('pick');}else say(p,'arrow',1);}
          else if(dist(p.x,p.y,FP.x,FP.y)<=135){p.item=null;this.step++;sfx('place');burst(FP.x,FP.y-50,16,{col:F.c,speed:150,add:true});}
          else say(p,'arrow',1);}
        this.pr=Math.min(this.step/2,this.pr+dt*.9);
        if(this.step>=2&&this.pr>=1){this.ph='done';this.pt=0;S.done=true;this.fixed++;sfx('bloom');confetti(S.x,S.y-60,26);}}
      else if(this.ph==='done'){
        for(const p of players){if(this.pt<1)pgMove(p,dt,240);}
        if(this.pt>=1){const k=ease(clamp((this.pt-1)/1.5,0,1)),A=this.TS;T.x=lerp(A.x,LC_DEPOT.x,k);T.y=lerp(A.y,LC_DEPOT.y,k);this.flip=LC_DEPOT.x<A.x;for(const p of players){p.x=T.x;p.y=T.y;p.vx=p.vy=0;p.in={mx:0,my:0,act:false,pressed:false};}}
        if(this.pt>=2.7){this.c++;if(this.c>=4)winNow(this);else this.newCall();}}
    }else for(const p of players)pgQuiet(p);
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;const T=this.T;
    if(this.ph==='pack'){
      if(r===0){if(!p.item){const need=this.F.items.find(k=>this.wanted(k));if(need){const s=this.slotOf(need);if(K.goto(s.x,s.y+24,12)||dist(p.x,p.y,s.x,s.y)<42)K.press(.45);}else K.goto(LC_DEPOT.x-130,LC_DEPOT.y+60,30);}
        else if(K.goto(T.x-96,T.y+40,14)||near(p,T)<=118)K.press(.45);}
      return I;}
    if(this.ph==='drive'){if(r===1)K.goto(this.S.x,LC_ROAD,6);return I;}
    if(this.ph==='repair'&&r===2){const FP=this.fp();
      if(!p.item){if(this.step<2&&!players.some(q=>q.item)){if(K.goto(T.x,T.y+(this.S.y>300?-60:60),14)||near(p,T)<=120)K.press(.45);}}
      else if(K.goto(FP.x,FP.y,14)||dist(p.x,p.y,FP.x,FP.y)<=100)K.press(.45);}
    return I;},
  ticket(x,y,w,h){const F=this.F,t=animClock;rrect(x,y,w,h,14,'#fffdf2','#243050',3.5);rrect(x,y,86,h,14,F.c+'55',null);
    ctx.save();rr(x+3,y+3,80,h-6,12);ctx.clip();ctx.translate(x+43,y+h-10);ctx.scale(.3,.3);lcSite(0,0,F.k==='pole'?0:F.k==='line'?1:2,0,false,t);ctx.restore();
    txt('WORK ORDER',x+96,y+19,13,'#243050','left','rgba(255,255,255,0)');txt(F.n,x+96,y+h-10,F.n.length>14?15:18,'#243050','left','rgba(255,255,255,0)');
    F.items.forEach((k,i)=>{const bx=x+w-118+i*58,got=this.bed.includes(k)||(this.ph!=='pack'&&this.ph!=='drive');rrect(bx-24,y+7,48,h-14,10,got?'#e6ffe9':'#fff',F.c,4);ctx.save();if(!got)ctx.globalAlpha=.4;lcItem(k,bx,y+h/2,.62);ctx.restore();
      if(got){ctx.strokeStyle='#2fb36a';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bx+4,y+h-18);ctx.lineTo(bx+10,y+h-12);ctx.lineTo(bx+20,y+h-28);ctx.stroke();}});},
  draw(){const t=animClock,S=this.S,F=this.F,T=this.T;ctx.drawImage(this.layer,0,0);
    // the sites of the grid: waiting ones show their fault and a number, the one to mend glows, mended ones have the lights on
    this.sites.forEach(s=>{const cur=s===S&&!s.done,pr=s.done?1:(cur?this.pr:0);ctx.save();ctx.translate(s.x,s.y);ctx.scale(.8,.8);lcSite(0,0,s.kind,pr,s.done,t);ctx.restore();
      const by=s.y-122;if(s.done){if(!ks('kit_sky',7,s.x,by,0,{w:46,mid:true}))star(s.x,by,15,t,'#ffd23f','#243050');}
      else if(cur&&(this.ph==='pack'||this.ph==='drive')){glow(s.x,s.y-30,110,'#ff6b6b',.35+.15*Math.sin(t*5));ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.arc(s.x,by,19,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();txt('!',s.x,by+10,28,'#fff');}
      else if(!cur){ctx.fillStyle='rgba(36,48,80,.75)';ctx.beginPath();ctx.arc(s.x,by,15,0,7);ctx.fill();txt(String(s.n+1),s.x,by+8,20,'#fff');}});
    if(this.ph==='drive'){const gx=S.x,gy=LC_ROAD;glow(gx,gy,80,'#9bffb0',.5+.2*Math.sin(t*5));ctx.save();ctx.strokeStyle='#9bffb0';ctx.lineWidth=5;ctx.setLineDash([12,10]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(gx,gy,76,0,7);ctx.stroke();ctx.restore();Icons.arrow(gx,gy-102+Math.sin(t*6)*6,16);}
    // the depot: work order, crates, truck
    txt('LINE CREW DEPOT',242,424,20,'#fff','center','#243050');
    this.ticket(28,430,424,46);   // the work order hangs above the shelves
    LC_SLOT.forEach((q,j)=>{const k=this.shelf[j],ft=F.items.indexOf(k)>=0?F:LC_F.find(f=>f.items.includes(k)),want=this.ph==='pack'&&this.wanted(k),hint=this.tries>=2&&want&&Math.floor(t*4)%2;
      rrect(q.x-46,q.y-38,92,84,12,hint?'#fff6a0':'#fff',ft.c,want?7:4);ctx.save();if(this.ph==='pack'&&!want&&this.F.items.includes(k))ctx.globalAlpha=.5;lcItem(k,q.x,q.y-8,1.15);ctx.restore();txt(LC_NAME[k],q.x,q.y+36,13,'#243050','center','rgba(255,255,255,0)');});
    // the truck with the parts that are on its bed
    const car=this.ph==='drive'||(this.ph==='done'&&this.pt>=1);
    lcTruck(T.x,T.y,this.flip,t,car||this.ph==='repair');
    this.bed.forEach((k,i)=>lcItem(k,T.x+(this.flip?-1:1)*(-50+i*40),T.y-62,.62));
    // robots (not while they ride in the truck)
    const dr=[];players.forEach(p=>{if(car||this.ph==='drive')return;dr.push({y:p.y,f:()=>{const r=this.role(p),h=64;
      drawBot(p,p.x,p.y,h,p.item?'catch':(p.moving?'run':(this.ph==='done'?'cheer':'idle')),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===2?'hardhat':(r===1?'helmet':null)});
      if(p.item){rrect(p.x-24,p.y-h-46,48,42,10,'#fff',F.c,4);lcItem(p.item.k,p.x,p.y-h-25,.8);}
      drawTag(p,p.x,p.y-h-(p.item?56:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],LC_N[r]);}});});
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    if(this.ph==='drive')players.filter(p=>this.role(p)===1).forEach(p=>drawTag(p,T.x,T.y-122,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],'DRIVER'));
    fxDraw();players.forEach(p=>{if(this.ph!=='drive')drawSay(p,p.x,p.y-120);});
    kdBanner(this.ph==='pack'?'PACKER: pack the truck for '+F.n+'!':this.ph==='drive'?'DRIVER: drive to the glowing spot!':this.ph==='repair'?'REPAIRER: fit the parts, one by one!':'POWER IS BACK ON!','#f59e0b',860,W/2,84);
    hudPanel('POWER ON',4,this.fixed,(x,y,i,done)=>{ctx.save();ctx.translate(x,y);if(ks('kit_linecrew',11,0,-4,0,{w:30,mid:true,alpha:done?1:.35})){ctx.restore();return;}ctx.fillStyle=done?'#ffe27a':'rgba(255,255,255,.2)';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-3,10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=done?'#ffd23f':'#8896b8';ctx.fillRect(-5,6,10,6);if(done)glow(0,-3,26,'#ffe066',.7);ctx.restore();});
    tipBar(this,'Packer: take the parts shown on the work order (same colour frame) to the truck · Driver: drive to the glowing spot · Repairer: press at the truck for a part, then press at the fault',26);
    if(this.won)winOverlay(this,'THE LIGHTS ARE ON!','What a line crew!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#3a4772');g.addColorStop(.6,'#7a90b9');g.addColorStop(1,'#a6dd8f');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    ctx.fillStyle='rgba(255,255,255,.18)';for(const [cx_,cy_,r] of [[.2,.16,.1],[.34,.2,.12],[.62,.14,.11],[.8,.2,.1]]){ctx.beginPath();ctx.arc(x+w*cx_,y+h*cy_,h*r,0,7);ctx.fill();}
    if(Math.sin(t*3)>.3){ctx.strokeStyle='#fff6a0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+w*.52,y);ctx.lineTo(x+w*.47,y+h*.18);ctx.lineTo(x+w*.52,y+h*.18);ctx.lineTo(x+w*.45,y+h*.36);ctx.stroke();}
    ctx.fillStyle='#8d97ab';ctx.fillRect(x,y+h*.78,w,h*.1);
    ctx.save();ctx.translate(x+w*.3,y+h*.66);ctx.scale(h/330,h/330);lcSite(0,0,0,0,false,t);ctx.restore();
    ctx.save();ctx.translate(x+w*.76,y+h*.8);ctx.scale(h/400,h/400);lcTruck(0,0,true,t,true);ctx.restore();ctx.restore();}
};
