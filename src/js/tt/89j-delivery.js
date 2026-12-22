/* ===== DELIVERY DAY =====  One shared screen, one big city. At the depot (left) a conveyor belt brings out packages. EVERY robot does the same job: take a package from the belt (press next to it),
   carry it through the city to the building whose COLOUR and PICTURE match the sticker on the box (press at its door). Six places: bakery, school, hospital, cafe, shop, house.
   Cars drive along the roads: a robot that gets bumped is dizzy for a moment but keeps its package. Now and then a BIG crate comes out that is too heavy for one robot: one robot
   presses to lift, a friend presses at the same crate within five seconds, and the two carry it together (it counts as two packages). A big crate nobody can lift splits into two small
   ones after a while, so the round can always be finished. A wrong building politely refuses the box; after a while the right building blinks. Nothing can be lost. */
const DV_DEST=[
  {n:'BAKERY',c:'#c98e55',door:{x:620,y:254},cx:620,cy:204,w:132},{n:'SCHOOL',c:'#4dabf7',door:{x:965,y:254},cx:965,cy:204,w:132},{n:'HOSPITAL',c:'#3dd68c',door:{x:1219,y:254},cx:1219,cy:204,w:108},
  {n:'CAFE',c:'#b197fc',door:{x:620,y:520},cx:620,cy:470,w:132},{n:'SHOP',c:'#ffd43b',door:{x:965,y:520},cx:965,cy:470,w:132},{n:'HOUSE',c:'#20c997',door:{x:1219,y:520},cx:1219,cy:470,w:108}];
const DV_SLOT=[225,295,365,435,505].map(y=>({x:312,y})),DV_ROADS={h:[292,560],v:[440,800,1130]};
/* the picture of a place, drawn centred on (x,y), about 30 px at s=1 */
function dvIcon(i,x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineWidth=2.4;ctx.strokeStyle='#243050';ctx.lineJoin='round';ctx.lineCap='round';
  if(i===0){ctx.fillStyle='#e0a96d';ctx.beginPath();ctx.ellipse(0,2,15,9,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();for(const dx of [-7,0,7]){ctx.moveTo(dx-2,-4);ctx.lineTo(dx+2,3);}ctx.stroke();}
  else if(i===1){ctx.fillStyle='#fff';rr(-14,-10,13,20,2);ctx.fill();ctx.stroke();rr(1,-10,13,20,2);ctx.fill();ctx.stroke();ctx.fillStyle='#4dabf7';ctx.fillRect(-11,-6,7,3);ctx.fillRect(4,-6,7,3);}
  else if(i===2){ctx.fillStyle='#fff';ctx.beginPath();ctx.rect(-5,-14,10,28);ctx.rect(-14,-5,28,10);ctx.fill();ctx.stroke();ctx.fillStyle='#3dd68c';ctx.fillRect(-3,-11,6,22);ctx.fillRect(-11,-3,22,6);}
  else if(i===3){ctx.fillStyle='#fff';rr(-11,-7,20,17,4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(11,2,6,-1.5,1.5);ctx.stroke();ctx.strokeStyle='#8896b8';ctx.beginPath();ctx.moveTo(-5,-12);ctx.quadraticCurveTo(-2,-16,-5,-19);ctx.moveTo(3,-12);ctx.quadraticCurveTo(6,-16,3,-19);ctx.stroke();}
  else if(i===4){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-14,-4);ctx.lineTo(14,-4);ctx.lineTo(10,13);ctx.lineTo(-10,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-4,8,Math.PI,0);ctx.stroke();}
  else{ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-15,-1);ctx.lineTo(0,-14);ctx.lineTo(15,-1);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillRect(-10,-1,20,14);ctx.strokeRect(-10,-1,20,14);ctx.fillStyle='#20c997';ctx.fillRect(-3,5,6,8);}
  ctx.restore();}
/* a cardboard box with the sticker of its place; big = a heavy crate */
function dvBox(x,y,s,dest,big){const d=DV_DEST[dest],w=(big?60:40)*s,h=(big?48:32)*s;ctx.save();ctx.translate(x,y);
  rrect(-w/2,-h,w,h,5*s,big?'#b98a52':'#d9b27c','#243050',3);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-4*s,-h,8*s,h);
  ctx.fillStyle=d.c;ctx.strokeStyle='#243050';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,-h/2,(big?17:13)*s,0,7);ctx.fill();ctx.stroke();dvIcon(dest,0,-h/2,(big?.62:.46)*s);
  if(big){txt('2',w/2-8*s,-h+14*s,15*s,'#fff');}ctx.restore();}
function dvCar(x,y,horiz,dir,col,al){ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);if(!horiz)ctx.rotate(dir>0?Math.PI/2:-Math.PI/2);else if(dir<0)ctx.scale(-1,1);
  shadowEll(0,18,40,8,.25);rrect(-42,-17,84,34,11,col,'#243050',3);rrect(-14,-22,36,18,7,'#cfeaff','#243050',2.5);rrect(26,-6,12,10,3,'#fff6a0',null);ctx.fillStyle='#2b3350';for(const wx of [-26,26]){ctx.beginPath();ctx.arc(wx,17,8,0,7);ctx.fill();}ctx.restore();}
const DeliveryGame={id:'delivery',name:'Delivery Day',color:'#14b8a6',
  blurb:'Packages are coming out of the depot! Everybody takes a box and carries it through the city to the building with the same colour and picture. Watch out for cars, and when a big crate comes out, two robots carry it together!',
  init(){this.t=0;this.won=false;this.winT=0;this.n=players.length;this.goal=clamp(this.n*4,10,18);this.sent=0;this.made=0;this.bigMade=0;this.tries=0;this.belt=[null,null,null,null,null];this.lift=null;this.spawn=.2;this.thanks=[];this.bag=[];
    this.cars=[{h:1,x:700,y:278,dir:1,v:170,col:'#f4f7ff'},{h:1,x:1100,y:306,dir:-1,v:190,col:'#ffd43b'},{h:1,x:900,y:574,dir:-1,v:160,col:'#4dabf7'},{h:0,x:800-14,y:300,dir:1,v:150,col:'#3dd68c'}];
    this.layer=layerOf((g,rng)=>{grassLayer(g,rng,'#a9dd92','#8cc977',0);
      g.fillStyle='#7d879b';for(const y of DV_ROADS.h)g.fillRect(340,y-28,W-340,56);for(const x of DV_ROADS.v)g.fillRect(x-28,90,56,H-90);
      g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.setLineDash([22,18]);g.beginPath();for(const y of DV_ROADS.h){g.moveTo(340,y);g.lineTo(W,y);}for(const x of DV_ROADS.v){g.moveTo(x,90);g.lineTo(x,H);}g.stroke();g.setLineDash([]);
      for(const [x,y] of [[390,140],[390,450],[510,380],[735,380],[860,380],[1050,380],[505,150],[745,150],[870,150],[1070,150],[520,650],[700,650],[900,650],[1050,650],[1230,650]])treeAt(g,x,y,1);
      g.fillStyle='#b8c2d6';g.fillRect(24,190,246,340);g.fillStyle='#6b7a99';g.fillRect(24,190,246,44);g.strokeStyle='#243050';g.lineWidth=4;g.strokeRect(24,190,246,340);
      for(const y of [270,400]){g.fillStyle='#d9e0ee';g.fillRect(50,y,150,100);g.strokeRect(50,y,150,100);g.strokeStyle='rgba(36,48,80,.35)';g.lineWidth=2;for(let k=1;k<6;k++){g.beginPath();g.moveTo(50,y+k*16);g.lineTo(200,y+k*16);g.stroke();}g.strokeStyle='#243050';g.lineWidth=4;}});
    for(let k=0;k<3;k++)this.makePkg(k);},
  slotPos(i){return DV_SLOT[i];},   // (the tests use these two)
  doorPos(i){const d=DV_DEST[i];return {x:d.door.x,y:d.door.y+22};},
  nextDest(){if(!this.bag.length)this.bag=shuffle([0,1,2,3,4,5]);return this.bag.pop();},
  makePkg(i){const big=this.n>=2&&this.bigMade<2&&this.made>=3&&this.made+2<=this.goal&&Math.random()<.35;this.belt[i]={dest:this.nextDest(),big,age:0,pop:0};this.made+=big?2:1;if(big)this.bigMade++;},
  progress(){return this.sent+'/'+this.goal+' delivered'+(this.won?' WON':'');},
  update(dt){this.t+=dt;pgTick(dt);
    if(this.won){for(const p of players)pgQuiet(p);winTick(this,dt);return;}
    for(const c of this.cars){if(c.h){c.x+=c.dir*c.v*dt;if(c.dir>0&&c.x>W+70)c.x=300;if(c.dir<0&&c.x<290)c.x=W+70;}else{c.y+=c.dir*c.v*dt;if(c.dir>0&&c.y>H+70)c.y=40;if(c.dir<0&&c.y<40)c.y=H+70;}}
    for(const p of players){if(p.stun>0)pgQuiet(p);pgMove(p,dt,p.item?215:240);p.inv=(p.inv||0)-dt;
      if(p.inv<=0&&!(p.stun>0))for(const c of this.cars){const hx=c.h?46:24,hy=c.h?24:46;if(Math.abs(p.x-c.x)<hx&&Math.abs(p.y-c.y)<hy){p.stun=1;p.inv=2.4;p.vx=p.vy=0;sfx('oops');popText('beep beep!',p.x,p.y-100,'#fff',18);break;}}}
    // the belt
    this.spawn-=dt;if(this.made<this.goal&&this.spawn<=0){const i=this.belt.findIndex(x=>!x);if(i>=0){this.makePkg(i);this.spawn=2.4;sfx('place');}else this.spawn=.4;}
    this.belt.forEach((k,i)=>{if(!k)return;k.age+=dt;k.pop+=dt;
      if(k.big&&k.age>20&&!(this.lift&&this.lift.i===i)){const j=this.belt.findIndex(x=>!x);if(j>=0){this.belt[i]={dest:k.dest,big:false,age:0,pop:0};this.belt[j]={dest:k.dest,big:false,age:0,pop:0};popText('the big crate split in two!',DV_SLOT[i].x+120,DV_SLOT[i].y,'#fff',18);sfx('bloom');}}});
    if(this.lift){const L=this.lift;L.t+=dt;if(L.t>5||dist(L.p.x,L.p.y,DV_SLOT[L.i].x,DV_SLOT[L.i].y)>150||!this.belt[L.i])this.lift=null;}
    for(const p of players)if(p.item)p.item.age+=dt;
    for(const p of players){if(!p.in.pressed||p.stun>0)continue;
      if(!p.item){let bi=-1,bd=92;this.belt.forEach((k,i)=>{if(!k)return;const d=dist(p.x,p.y,DV_SLOT[i].x,DV_SLOT[i].y);if(d<bd){bd=d;bi=i;}});
        if(bi<0){say(p,'arrow',1);continue;}
        const pk=this.belt[bi];
        if(!pk.big){this.belt[bi]=null;p.item={pk,age:0,tr:0};sfx('pick');}
        else if(this.lift&&this.lift.i===bi&&this.lift.p!==p){const a=this.lift.p;this.belt[bi]=null;a.item={pk,age:0,tr:0,partner:p};p.item={pk,age:0,tr:0,partner:a};this.lift=null;sfx('good');burst(DV_SLOT[bi].x+20,DV_SLOT[bi].y-20,14,{col:'#ffd23f',speed:150,add:true});popText('lifted together!',p.x,p.y-110,'#fff',18);}
        else if(!this.lift){this.lift={p,i:bi,t:0};sfx('pick');popText('too heavy: a friend must help!',p.x+60,p.y-100,'#fff',16);}}
      else{const it=p.item,o=DV_DEST.map((d,i)=>({i,dd:dist(p.x,p.y,d.door.x,d.door.y+22)})).filter(q=>q.dd<100).sort((a,b)=>a.dd-b.dd)[0];
        if(!o)say(p,'arrow',1);
        else if(o.i!==it.pk.dest){it.tr++;this.tries++;sfx('oops');popText('not here: match the picture',p.x,p.y-110,'#fff',16);}
        else if(it.partner&&dist(p.x,p.y,it.partner.x,it.partner.y)>300)popText('wait for your friend!',p.x,p.y-110,'#fff',16);
        else{const d=DV_DEST[o.i],units=it.pk.big?2:1,pa=it.partner;p.item=null;if(pa)pa.item=null;this.sent+=units;this.thanks.push({dest:o.i,t:0});sfx('good');burst(d.door.x,d.door.y-10,18,{col:d.c,speed:170,add:true});confetti(d.door.x,d.door.y-40,14);
          if(this.sent>=this.goal){winNow(this);break;}}}}
    for(const k of this.thanks)k.t+=dt;this.thanks=this.thanks.filter(k=>k.t<1.8);
    winTick(this,dt);},
  idleCount(){return players.filter(q=>!q.item&&!(q.stun>0)).length;},
  bot(p,dt){const K=botKit(p,dt),I=K.I;if(this.won||p.stun>0)return I;
    if(p.item){const d=DV_DEST[p.item.pk.dest],tx=d.door.x,ty=d.door.y+24,pa=p.item.partner;
      if(K.goto(tx,ty,16)||dist(p.x,p.y,tx,ty)<76){if(!pa||dist(p.x,p.y,pa.x,pa.y)<240)K.press(.5);}return I;}
    // an idle robot goes for the package it is nearest to (among the idle robots); a big crate only when a friend is free too
    const idle=players.filter(q=>!q.item&&!(q.stun>0));let best=-1,bd=1e9;
    this.belt.forEach((k,i)=>{if(!k)return;if(k.big&&(idle.length<2||this.belt.some(o=>o&&!o.big)&&k.age<9))return;const s=DV_SLOT[i],d=dist(p.x,p.y,s.x,s.y);
      if(idle.some(q=>q!==p&&dist(q.x,q.y,s.x,s.y)<d-4&&!(k.big)))return;if(d<bd){bd=d;best=i;}});
    if(best>=0){const s=DV_SLOT[best];if(this.lift&&this.lift.p===p){K.goto(s.x+58,s.y,20);return I;}if(K.goto(s.x+58,s.y,16)||dist(p.x,p.y,s.x,s.y)<70)K.press(.45);}
    else K.goto(400+(p.i%3)*26,380+(p.i%2)*30,30);
    return I;},
  draw(){const t=animClock;ctx.drawImage(this.layer,0,0);
    // depot: sign and conveyor
    rrect(52,198,190,34,10,'#ffd23f','#243050',3);txt('DEPOT',147,224,26,'#243050','center','rgba(255,255,255,0)');
    rrect(280,196,64,342,10,'#59627a','#243050',3);ctx.save();ctx.beginPath();ctx.rect(284,200,56,334);ctx.clip();ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=4;for(let y=-40;y<560;y+=36){const yy=y+(t*40)%36;ctx.beginPath();ctx.moveTo(290,yy);ctx.lineTo(312,yy+12);ctx.lineTo(334,yy);ctx.stroke();}ctx.restore();
    // the buildings
    DV_DEST.forEach((d,i)=>{const hint=this.hintFor(i),pulse=hint?.5+.5*Math.sin(t*8):0,bx=d.cx-d.w/2,by=d.cy-50;
      if(hint)glow(d.cx,d.cy,110,d.c,.5*pulse+.2);
      rrect(bx,by,d.w,100,10,'#f1f4fb','#243050',3.5);rrect(bx-6,by-16,d.w+12,30,9,d.c,'#243050',3.5);
      rrect(d.cx-16,by+60,32,40,5,'#8a5a3b','#243050',3);for(const wx of [-d.w/2+12,d.w/2-34]){rrect(d.cx+wx,by+46,22,20,4,'#cfeaff','#243050',2.5);}
      ctx.fillStyle='#fff';ctx.strokeStyle=d.c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(d.cx,by+4,19,0,7);ctx.fill();ctx.stroke();dvIcon(i,d.cx,by+4,.62);
      txt(d.n,d.cx,by+40,14,'#243050','center','rgba(255,255,255,0)');
      if(hint){ctx.strokeStyle=d.c;ctx.lineWidth=5;ctx.setLineDash([10,8]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(d.door.x,d.door.y+22,64,0,7);ctx.stroke();ctx.setLineDash([]);Icons.arrow(d.door.x,d.door.y+22-84+Math.sin(t*7)*5,14);}});
    for(const k of this.thanks){const d=DV_DEST[k.dest];ctx.save();ctx.globalAlpha=clamp(1.8-k.t,0,1);rrect(d.cx-52,d.door.y+30-k.t*16,104,30,12,'#fff','#243050',3);txt('Thank you!',d.cx,d.door.y+51-k.t*16,16,'#243050','center','rgba(255,255,255,0)');ctx.restore();}
    // packages on the belt
    this.belt.forEach((k,i)=>{if(!k)return;const s=DV_SLOT[i],sc=ease(clamp(k.pop/.4,0,1)),lifting=this.lift&&this.lift.i===i;dvBox(s.x,s.y+18,sc*(k.big?1:1.05),k.dest,k.big);
      if(k.big)txt(lifting?'+ a friend!':'needs two',s.x,s.y+36,13,'#fff');});
    // cars, robots (sorted by their feet)
    const dr=[];for(const c of this.cars){const al=c.h?clamp((c.x-360)/60,0,1):clamp((c.y-100)/60,0,1);dr.push({y:c.y+(c.h?0:30),f:()=>dvCar(c.x,c.y,c.h,c.dir,c.col,al)});}
    players.forEach(p=>dr.push({y:p.y,f:()=>{const h=64,it=p.item,hd=it?.partner;
      drawBot(p,p.x,p.y,h,p.stun>0?'dizzy':(it?(p.moving?'run':'catch'):(p.moving?'run':'idle')),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:null});
      if(it&&!hd)dvBox(p.x,p.y-h-4+Math.sin(t*8+p.i)*(p.moving?2:0),1,it.pk.dest,false);
      if(it&&hd&&p.i<hd.i){const mx=(p.x+hd.x)/2,my=(p.y+hd.y)/2-h-6;ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,p.y-h*.5);ctx.lineTo(mx,my-20);ctx.lineTo(hd.x,hd.y-h*.5);ctx.stroke();dvBox(mx,my,1,it.pk.dest,true);}
      drawTag(p,p.x,p.y-h-(it&&!hd?52:24),p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],null);}}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-120));
    kdBanner(this.sent>=this.goal?'ALL DELIVERED!':'Deliver every box to the matching building!','#14b8a6',700,W/2,84);
    rrect(14,10,300,58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt('DELIVERED',24,30,13,'#bcd4ff','left');kdBar(24,38,200,18,this.sent/this.goal,'#3dd68c');txt(this.sent+' / '+this.goal,262,53,20,'#fff');
    tipBar(this,'Everybody: press next to a box on the belt to take it, carry it to the building with the same colour and picture, press at its door · Big crates: two robots press together · Dodge the cars!',24);
    if(this.won)winOverlay(this,'THE WHOLE CITY GOT ITS PACKAGES!','Great delivery team!',230);},
  hintFor(i){for(const p of players){const it=p.item;if(it&&it.pk.dest===i&&(it.age>8||it.tr>=2))return true;}return false;},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#a9dd92';ctx.fillRect(x,y,w,h);ctx.fillStyle='#7d879b';ctx.fillRect(x,y+h*.52,w,h*.14);ctx.fillRect(x+w*.62,y,w*.1,h);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.setLineDash([12,10]);ctx.beginPath();ctx.moveTo(x,y+h*.59);ctx.lineTo(x+w,y+h*.59);ctx.stroke();ctx.setLineDash([]);
    DV_DEST.slice(0,4).forEach((d,i)=>{const bx=x+w*(.08+(i%2)*.4),by=y+h*(i<2?.08:.74)-(i<2?0:h*.28);rrect(bx,by+(i<2?0:h*.2),w*.22,h*.32,8,'#f1f4fb','#243050',2.5);rrect(bx-3,by+(i<2?0:h*.2)-6,w*.22+6,h*.1,6,d.c,'#243050',2.5);});
    ctx.fillStyle='#b8c2d6';ctx.fillRect(x+w*.78,y+h*.1,w*.22,h*.36);dvBox(x+w*.45+Math.sin(t*2)*w*.1,y+h*.6,1.4,2,false);dvBox(x+w*.82,y+h*.88,1.1,1,false);ctx.restore();}
};
