/* ===== GAME 11: SHAPE BUILDERS =====  A random geometric shape appears as dotted block outlines in the middle. The building pieces lie at the edges.
   Every piece is too heavy for one robot: it lifts when as many robots as it has blocks HOLD the button next to it, and one of them must be from the
   crew of that edge (the colour of the piece). Walk it to its place in the outline together; it clicks in when it is close. Pieces can be put down anywhere:
   nothing can be lost or wedged. Roles = the three crews (left, right, top edge), random each game; with 4 to 6 players crews are doubled up. */
const SH_CELL=56,SH_C=['#ff9f43','#2ec4b6','#b57cf0'],SH_N=['LEFT CREW','RIGHT CREW','TOP CREW'],SH_X=640,SH_Y=402;
const SH_REACH=76,SH_LEASH=210,SH_SNAP=50,SH_MAGNET=92,SH_SPD=235,SH_SPD_CARRY=170,SH_ZONE=[[20,120,250,H-60],[1030,120,1260,H-60],[300,100,980,258]];
const SH_LIB=[
  ['XXXX','XXXX','XXXX','XXXX'],                      // square
  ['XXXXX','XXXXX','XXXXX'],                          // rectangle
  ['.XX.','XXXX','XXXX','.XX.'],                      // rounded cross
  ['..X..','.XXX.','XXXXX','.XXX.','..X..'],          // diamond
  ['X....','XX...','XXX..','XXXX.','XXXXX'],          // triangle
  ['XXXX','X..X','X..X','XXXX'],                      // frame
  ['X.X','X.X','XXX','X.X','X.X'],                    // letter H
  ['XXXXX','XXXXX','..X..','..X..','..X..'],          // letter T
  ['..X..','.XXX.','XXXXX','..X..','..X..'],          // arrow
  ['X.X.X','XXXXX','XXXXX'],                          // crown
  ['XX..','XX..','XXXX','XXXX']                       // boot
];
function shShape(){   // a random shape from the library, randomly turned and mirrored: [[x,y]...]
  const rows=SH_LIB[Math.floor(Math.random()*SH_LIB.length)];let c=[];rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='X')c.push([x,y]);}));
  let gw=rows[0].length,gh=rows.length;
  for(let k=Math.floor(Math.random()*4);k>0;k--){c=c.map(([x,y])=>[gh-1-y,x]);[gw,gh]=[gh,gw];}
  if(Math.random()<.5)c=c.map(([x,y])=>[gw-1-x,y]);
  return {cells:c,gw,gh};
}
function shTile(cells){   // cut the shape into pieces of 2 or 3 blocks (random, mostly 3): [[[x,y]...]...] or null
  const set=new Set(cells.map(c=>c[0]+','+c[1])),out=[],S=[[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[-1,1]]];
  const rec=()=>{
    if(!set.size)return true;
    let f=null;for(const k of set){const [x,y]=k.split(',').map(Number);if(!f||y<f[1]||(y===f[1]&&x<f[0]))f=[x,y];}
    const tri=shuffle([2,3,4,5,6,7]),dom=shuffle([0,1]),order=Math.random()<.85?tri.concat(dom):dom.concat(tri);
    for(const i of order){const ks=S[i].map(o=>(f[0]+o[0])+','+(f[1]+o[1]));
      if(ks.every(k=>set.has(k))){ks.forEach(k=>set.delete(k));out.push(ks.map(k=>k.split(',').map(Number)));if(rec())return true;out.pop();ks.forEach(k=>set.add(k));}}
    return false;};
  return rec()?out:null;
}
const ShapeGame={
  id:'shape',name:'Shape Builders',blurb:'A shape made of dotted blocks! Carry the heavy building pieces in from the edges together: one robot from the right crew, plus friends.',color:'#ff9f43',
  role(p){return this.roles[p.i];},
  init(){
    this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.layer=this.makeLayer();this.build();
    const rk=[0,0,0];
    players.forEach(p=>{const r=this.roles[p.i],k=rk[r]++;p.x=[200,1080,640][r]+(r===2?(k%2?60:-60):0);p.y=r===2?290+(k>>1)*50:330+(k%3)*70;p.vx=p.vy=0;p.face=r===1?-1:1;p.item=null;p.say=null;p.hold=null;p.job=-1;});
  },
  build(){   // choose a shape that cuts into 4 to 7 pieces, at least half of them 3-block (so everybody has to help)
    let best=null;
    for(let a=0;a<120;a++){const sh=shShape(),t=shTile(sh.cells);if(!t)continue;
      const tri=t.filter(q=>q.length===3).length;if(t.length<4||t.length>7)continue;
      best={sh,t};if(tri*2>=t.length)break;}
    if(!best){const sh={cells:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],gw:3,gh:2};best={sh,t:[[[0,0],[1,0],[2,0]],[[0,1],[1,1],[2,1]]]};}
    const {sh,t}=best,ox=SH_X-sh.gw*SH_CELL/2,oy=SH_Y-sh.gh*SH_CELL/2;this.gw=sh.gw;this.gh=sh.gh;this.ox=ox;this.oy=oy;
    const list=t.map(q=>{const w=q.map(([x,y])=>[ox+(x+.5)*SH_CELL,oy+(y+.5)*SH_CELL]),cx=w.reduce((s,c)=>s+c[0],0)/w.length,cy=w.reduce((s,c)=>s+c[1],0)/w.length;
      return {grid:q,loc:w.map(c=>[c[0]-cx,c[1]-cy]),need:q.length,tx:cx,ty:cy,x:cx,y:cy,placed:false,holders:[],own:false,lifted:false,wasL:false,sig:'',off:{x:0,y:0},hintT:0,pop:0};});
    list.sort((a,b)=>b.need-a.need||Math.random()-.5);   // big pieces first (the bots start with these)
    const n=list.length,top=Math.ceil(n/3),left=Math.ceil((n-top)/2),right=n-top-left,cnt=[left,right,top],ord=shuffle(list.map((_,i)=>i)),use=[0,0,0];
    let o=0;for(let e=0;e<3;e++)for(let k=0;k<cnt[e];k++)list[ord[o++]].edge=e;
    list.forEach((pc,i)=>{pc.id=i;});
    for(let e=0;e<3;e++){const mine=list.filter(q=>q.edge===e);mine.forEach((pc,k)=>{const c=mine.length;
      if(e===0){pc.x=135;pc.y=lerp(215,595,(k+.5)/c);}else if(e===1){pc.x=1145;pc.y=lerp(215,595,(k+.5)/c);}else{pc.x=lerp(400,900,(k+.5)/c);pc.y=170;}});}
    this.pieces=list;
    this.owner={};list.forEach(pc=>pc.grid.forEach(([x,y])=>{this.owner[x+','+y]=pc.id;}));
  },
  placedN(){return this.pieces.filter(q=>q.placed).length;},
  progress(){return this.placedN()+'/'+this.pieces.length+' pieces'+(this.won?' WON':'');},
  makeLayer(){return layerOf((g,rng)=>{
    grassLayer(g,rng,'#9fdc86','#7cc46c');
    g.fillStyle='rgba(235,225,190,.55)';g.beginPath();g.ellipse(SH_X,SH_Y,360,250,0,0,7);g.fill();   // the building site
    for(const [x,y] of [[70,70],[1210,86],[60,690],[1220,690],[640,690],[300,690],[980,690]])treeAt(g,x,y,1);
    SH_ZONE.forEach((z,i)=>zoneRect(g,z,SH_C[i]));
  });},
  reach(p,pc){   // distance from a robot to the nearest block of a piece (Infinity if it is too far from the middle of the piece: the leash)
    if(dist(p.x,p.y,pc.x,pc.y)>SH_LEASH)return Infinity;
    let d=1e9;for(const [lx,ly] of pc.loc)d=Math.min(d,dist(p.x,p.y,pc.x+lx,pc.y+ly));return d;
  },
  place(pc){
    pc.placed=true;pc.x=pc.tx;pc.y=pc.ty;pc.lifted=false;pc.pop=1;
    for(const q of players)if(q.hold===pc)q.hold=null;
    sfx('good');burst(pc.x,pc.y,22,{col:SH_C[pc.edge],speed:210,add:true});popText('click!',pc.x,pc.y-70,'#fff',26);
    if(this.placedN()===this.pieces.length)winNow(this);
  },
  update(dt){
    this.t+=dt;
    for(const p of players){   // who holds what: the nearest piece within reach of a robot that is holding the button
      p.hold=null;if(p.say){p.say.t-=dt;if(p.say.t<=0)p.say=null;}
      if(p.in.act&&!this.won){let best=null,bd=1e9;for(const pc of this.pieces){if(pc.placed)continue;const d=this.reach(p,pc);if(d<bd){bd=d;best=pc;}}if(best&&bd<=SH_REACH)p.hold=best;}
    }
    for(const pc of this.pieces){
      pc.pop=Math.max(0,pc.pop-dt*2);if(pc.placed)continue;
      pc.holders=players.filter(q=>q.hold===pc);pc.own=pc.holders.some(q=>this.roles[q.i]===pc.edge);
      const lifted=pc.holders.length>=pc.need&&pc.own;
      if(lifted){const n=pc.holders.length,cx=pc.holders.reduce((s,q)=>s+q.x,0)/n,cy=pc.holders.reduce((s,q)=>s+q.y,0)/n,sig=pc.holders.map(q=>q.i).join();
        if(!pc.wasL||sig!==pc.sig){pc.off={x:pc.x-cx,y:pc.y-cy};pc.sig=sig;}   // whoever joins or lets go, the piece does not jump
        const k=1-Math.exp(-16*dt);pc.x=clamp(lerp(pc.x,cx+pc.off.x,k),70,W-70);pc.y=clamp(lerp(pc.y,cy+pc.off.y,k),120,H-90);}
      if(!lifted&&pc.holders.length){pc.hintT-=dt;if(pc.hintT<=0){pc.hintT=2.4;sfx('oops');for(const q of pc.holders)say(q,'hand',1.3);}}else if(!pc.holders.length)pc.hintT=.5;
      pc.lifted=lifted;pc.wasL=lifted;
      const d=dist(pc.x,pc.y,pc.tx,pc.ty);
      if((lifted&&d<=SH_SNAP)||(!pc.holders.length&&d<=SH_MAGNET))this.place(pc);
    }
    for(const p of players){const r=this.roles[p.i];
      movePlayer(p,dt,p.hold&&p.hold.lifted?SH_SPD_CARRY:SH_SPD,null,[40,100,W-40,H-70]);
      if(p.hold&&p.hold.lifted&&Math.random()<dt*10)fx({x:p.x+rnd(-14,14),y:p.y+4,vx:rnd(-20,20),vy:rnd(-30,-10),g:50,life:.4,size:3,col:SH_C[p.hold.edge]});}
    winTick(this,dt);
  },
  bot(p,dt){
    const K=botKit(p,dt),I=K.I;if(this.won)return I;
    const open=this.pieces.filter(q=>!q.placed),botOwns=q=>players.some(b=>b.bot&&this.roles[b.i]===q.edge);
    let pc=open.find(q=>q.id===p.job&&q.lifted);                                    // carrying: finish it
    if(!pc)pc=open.filter(q=>q.holders.some(h=>!h.bot)).sort((a,b)=>b.holders.length-a.holders.length||a.id-b.id)[0];   // a child is holding one: ALL robots go and help the same one (the fullest; never split between two pieces, or both wait for a helper who is somewhere else)
    if(!pc)pc=open.find(botOwns);                                                   // otherwise the first piece a robot of its crew can start
    if(!pc){K.goto(640+(p.i-1)*40,640,14);return I;}
    p.job=pc.id;
    if(p.hold===pc){K.hold();if(pc.lifted){const d=dist(pc.x,pc.y,pc.tx,pc.ty);if(d>3){I.mx=(pc.tx-pc.x)/d;I.my=(pc.ty-pc.y)/d;}}return I;}
    const rank=players.filter(q=>q.bot).indexOf(p),c=pc.loc[rank%pc.loc.length],sx=pc.x+c[0],sy=pc.y+c[1];
    if(K.goto(sx,sy,10)||dist(p.x,p.y,sx,sy)<46)K.hold();                             // arrive, then hold
    return I;
  },
  child(p,dt){   // test stand-in for a cooperative child: everybody works on the first piece that is left, stands on a block of it, holds, and walks it home
    const I={mx:0,my:0,act:false,pressed:false},pc=this.pieces.find(q=>!q.placed);if(!pc||this.won)return I;
    if(p.hold===pc){I.act=true;if(pc.lifted){const d=dist(pc.x,pc.y,pc.tx,pc.ty);if(d>3){I.mx=(pc.tx-pc.x)/d;I.my=(pc.ty-pc.y)/d;}}return I;}
    const c=pc.loc[p.i%pc.loc.length],sx=pc.x+c[0],sy=pc.y+c[1],d=dist(p.x,p.y,sx,sy);if(d>10){I.mx=(sx-p.x)/d;I.my=(sy-p.y)/d;}if(d<46)I.act=true;return I;
  },
  draw(){
    const t=animClock;ctx.save();ctx.drawImage(this.layer,0,0);
    // the blueprint board and the dotted outline
    const bx=this.ox-26,by=this.oy-26,bw=this.gw*SH_CELL+52,bh=this.gh*SH_CELL+52;
    rrect(bx,by,bw,bh,16,'rgba(255,255,255,.72)','rgba(36,48,80,.45)',3);
    ctx.save();ctx.strokeStyle='rgba(60,100,170,.16)';ctx.lineWidth=1;for(let i=0;i<=this.gw;i++){ctx.beginPath();ctx.moveTo(this.ox+i*SH_CELL,by+6);ctx.lineTo(this.ox+i*SH_CELL,by+bh-6);ctx.stroke();}for(let j=0;j<=this.gh;j++){ctx.beginPath();ctx.moveTo(bx+6,this.oy+j*SH_CELL);ctx.lineTo(bx+bw-6,this.oy+j*SH_CELL);ctx.stroke();}ctx.restore();
    this.drawOutline(t);
    SH_ZONE.forEach((z,i)=>{const cx=i===2?z[0]+72:(z[0]+z[2])/2;rrect(cx-66,z[1]-30,132,28,14,SH_C[i],'rgba(18,24,52,.85)',3);txt(SH_N[i],cx,z[1]-10,16,'#fff');});
    const dr=[];
    for(const pc of this.pieces)dr.push({y:pc.placed?pc.y-300:pc.y+(pc.lifted?200:0),f:()=>this.drawPiece(pc,t)});
    players.forEach(p=>dr.push({y:p.y,f:()=>this.drawPlayer(p,t)}));
    dr.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-118));ctx.restore();
    hudPanel('SHAPE BUILT',this.pieces.length,this.placedN(),(x,y,i,done)=>rrect(x-12,y-12,24,24,6,done?SH_C[this.pieces[i].edge]:'rgba(255,255,255,.18)','#fff',2));
    tipBar(this,'Carry the heavy blocks in from the edges TOGETHER: hold the button next to a piece, friends too! A star robot of the piece\u2019s colour must help. Walk it to its dotted place.',22);
    if(this.won)winOverlay(this,'SHAPE COMPLETE!','What a team!',230);
  },
  drawOutline(t){   // the dotted places: tinted in the colour of the piece that fits, thick lines between pieces, pulsing when that piece is being held
    const own=this.owner;
    for(const pc of this.pieces){if(pc.placed)continue;const hot=pc.holders.length>0,pul=hot?.28+.2*Math.sin(t*8):0;
      for(const [gx,gy] of pc.grid){const x=this.ox+gx*SH_CELL,y=this.oy+gy*SH_CELL;
        ctx.fillStyle=SH_C[pc.edge]+'38';ctx.fillRect(x+2,y+2,SH_CELL-4,SH_CELL-4);
        if(hot){ctx.fillStyle='rgba(255,255,255,'+pul+')';ctx.fillRect(x+2,y+2,SH_CELL-4,SH_CELL-4);}
        ctx.save();ctx.setLineDash([7,6]);ctx.strokeStyle='rgba(36,48,80,.55)';ctx.lineWidth=2;ctx.strokeRect(x+3,y+3,SH_CELL-6,SH_CELL-6);ctx.restore();
        ctx.strokeStyle=hot?'#fff':SH_C[pc.edge];ctx.lineWidth=hot?5:3.5;ctx.beginPath();
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){if(own[(gx+dx)+','+(gy+dy)]===pc.id)continue;   // an edge of the piece's place (not shared with its own blocks)
          const ex=x+(dx>0?SH_CELL:0),ey=y+(dy>0?SH_CELL:0);if(dx){ctx.moveTo(ex,y);ctx.lineTo(ex,y+SH_CELL);}else{ctx.moveTo(x,ey);ctx.lineTo(x+SH_CELL,ey);}}
        ctx.stroke();}}
  },
  drawPiece(pc,t){
    const lift=pc.lifted?1:0,bob=lift?Math.sin(t*9)*2:0,pop=pc.pop>0?1+.12*Math.sin(pc.pop*Math.PI):1,col=SH_C[pc.edge];
    ctx.save();ctx.translate(pc.x,pc.y);ctx.scale(pop,pop);ctx.translate(-pc.x,-pc.y);
    let minY=1e9;
    for(const [lx,ly] of pc.loc){const x=pc.x+lx,y=pc.y+ly;minY=Math.min(minY,y);
      if(!pc.placed)shadowEll(x+4,y+SH_CELL/2-2+(lift?12:0),SH_CELL*.42,10,lift?.22:.3);}
    for(const [lx,ly] of pc.loc){const x=pc.x+lx,y=pc.y+ly-(lift?12:0)+bob,s=SH_CELL-4;
      const g=ctx.createLinearGradient(0,y-s/2,0,y+s/2);g.addColorStop(0,shade(col,1.12));g.addColorStop(1,shade(col,.78));
      ctx.fillStyle=g;ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(x-s/2,y-s/2,s,s,9);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x-s/2+6,y-s/2+5,s-12,5);
      ctx.fillStyle='rgba(36,48,80,.35)';for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.arc(x+dx*(s/2-9),y+dy*(s/2-9),2.6,0,7);ctx.fill();}}
    ctx.restore();
    if(!pc.placed){   // pips: one per robot needed; the star is the crew robot (it lights up when one of them is holding)
      const n=pc.need,top=minY-SH_CELL/2-(lift?24:14),sx=pc.x-(n-1)*14;
      for(let i=0;i<n;i++){const x=sx+i*28,filled=i<pc.holders.length;
        if(i===0){star(x,top,13,0,pc.own?col:'rgba(255,255,255,.55)','#243050');}
        else{ctx.fillStyle=filled?'#fff':'rgba(255,255,255,.35)';ctx.strokeStyle='#243050';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,top,8.5,0,7);ctx.fill();ctx.stroke();}}
    }
  },
  drawPlayer(p,t){const r=this.roles[p.i],h=70,bob=Math.sin(t*10+p.i)*(p.moving?2.5:0),pose=this.won?'cheer':(p.hold&&p.hold.lifted?'power':(p.moving?'run':'idle'));
    drawBot(p,p.x,p.y,h,pose,p.face,{hat:'hardhat',bob});
    if(p.hold){ctx.save();ctx.strokeStyle=SH_C[p.hold.edge];ctx.lineWidth=4;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(p.x,p.y-20);const q=p.hold,c=q.loc.map(l=>[q.x+l[0],q.y+l[1]]).sort((a,b)=>dist(p.x,p.y,a[0],a[1])-dist(p.x,p.y,b[0],b[1]))[0];ctx.lineTo(c[0],c[1]);ctx.stroke();ctx.restore();}   // a rope to the piece it holds
    drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],SH_N[r]);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#9fdc86');g.addColorStop(1,'#7cc46c');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    const c=Math.min(w,h)*.17,cells=[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]],ox=x+w/2-2*c,oy=y+h/2-2*c;
    rrect(ox-c*.5,oy-c*.5,c*5,c*5,14,'rgba(255,255,255,.75)','rgba(36,48,80,.4)',3);
    cells.forEach(([cx,cy],i)=>{const X=ox+cx*c,Y=oy+cy*c,filled=i<7;
      if(filled){const col=SH_C[i<3?0:1];ctx.fillStyle=col;ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(X+2,Y+2,c-4,c-4,6);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(X+7,Y+6,c-14,4);}
      else{ctx.save();ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(36,48,80,.6)';ctx.lineWidth=2.5;ctx.strokeRect(X+4,Y+4,c-8,c-8);ctx.restore();}});
    const bob=Math.sin(t*3)*4;ctx.fillStyle=SH_C[2];ctx.strokeStyle='#243050';ctx.lineWidth=3;for(let k=0;k<2;k++){rr(x+w*.78,y+h*.2+bob+k*c,c-4,c-4,6);ctx.fill();ctx.stroke();}
    ctx.restore();}
};
