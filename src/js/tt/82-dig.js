/* ===== DIG FOR TREASURE =====  The island is hidden in fog. The COLUMN lookout holds the button on tower 1 to light up one column, the ROW lookout holds the button on tower 2 to light up one row. Where the two lights cross, a big X shines:
   the DIGGER walks there and holds the button to dig. Five treasures win. If a lookout lets go, the dig just waits. Jobs are random. */
const DG_N=['COLUMN LOOKOUT','ROW LOOKOUT','DIGGER'],DG_C=['#4dabf7','#ffb347','#7ee081'],DG_COLS=6,DG_ROWS=3,DG_X0=190,DG_Y0=190,DG_TW=150,DG_TH=120;
const DG_TOW=[{x:90,y:250},{x:90,y:520}];
const dgTile=(c,r)=>({x:DG_X0+c*DG_TW+DG_TW/2,y:DG_Y0+r*DG_TH+DG_TH/2});
const DigGame={id:'dig',name:'Dig for Treasure',color:'#f2b134',
  blurb:'Find the buried treasure! Two lookouts light up a column and a row of the foggy island. Where the lights cross, a big X shines, and the digger digs it up.',
  role(p){return this.roles[p.i];},
  init(){this.roles=newRoles();this.t=0;this.won=false;this.winT=0;this.found=0;this.dig=0;this.tc=Math.floor(Math.random()*DG_COLS);this.tr=Math.floor(Math.random()*DG_ROWS);this.chest=0;this.aim=[(this.tc+2)%DG_COLS,(this.tr+1)%DG_ROWS];
    players.forEach(p=>{const r=this.role(p);p.item=null;p.face=1;p.say=null;p.vx=p.vy=0;p.stun=0;p.x=r===2?640:DG_TOW[r].x+80;p.y=r===2?600:DG_TOW[r].y+(p.i-1)*10;});},
  progress(){return this.found+'/5 treasures'+(this.won?' WON':'');},
  lit(r){return this.aim[r]===(r?this.tr:this.tc)&&players.some(p=>this.role(p)===r&&kdOn(p,DG_TOW[r],105));},
  xOn(){return this.lit(0)&&this.lit(1);},
  update(dt){this.t+=dt;pgTick(dt);this.chest=Math.max(0,this.chest-dt);
    if(!this.won){const T=dgTile(this.tc,this.tr);
      for(const p of players){const r=this.role(p);if(r<2&&p.in.pressed&&kdOn(p,DG_TOW[r],105)){this.aim[r]=(this.aim[r]+1)%(r?DG_ROWS:DG_COLS);sfx('pick');}}
      if(this.xOn()){const dg=players.filter(p=>this.role(p)===2&&p.in.act&&dist(p.x,p.y,T.x,T.y)<=80);
        if(dg.length){this.dig=Math.min(1,this.dig+dt/2.4*Math.min(2,1+.5*(dg.length-1)));if(Math.random()<dt*18)fx({x:T.x+rnd(-30,30),y:T.y+rnd(0,20),vx:rnd(-60,60),vy:-120,g:400,life:.6,size:4,col:'#c99a5a'});
          if(this.dig>=1){this.dig=0;this.found++;this.chest=1.6;sfx('bloom');burst(T.x,T.y-20,30,{col:'#ffd23f',speed:260,add:true});confetti(T.x,T.y-40,14);if(this.found>=5)winNow(this);else{let c,r;do{c=Math.floor(Math.random()*DG_COLS);r=Math.floor(Math.random()*DG_ROWS);}while(c===this.tc&&r===this.tr);this.tc=c;this.tr=r;}}}
        else for(const p of players)if(this.role(p)===2&&p.in.pressed)say(p,'arrow',1.2);}
    }
    for(const p of players){if(this.won)pgQuiet(p);pgMove(p,dt,this.role(p)===2?250:215);}
    winTick(this,dt);},
  bot(p,dt){const K=botKit(p,dt),I=K.I,r=this.role(p);if(this.won)return I;
    if(r<2){if((K.goto(DG_TOW[r].x+34,DG_TOW[r].y+56,14)||kdOn(p,DG_TOW[r],95))&&this.aim[r]!==(r?this.tr:this.tc)&&players.find(q=>this.role(q)===r)===p)K.press(.5);}
    else{if(this.xOn()){const T=dgTile(this.tc,this.tr);if(K.goto(T.x+(p.i%2?18:-18),T.y+14,12)||dist(p.x,p.y,T.x,T.y)<=60)K.hold();}else K.goto(640+(p.i%3-1)*60,600,30);}
    return I;},
  draw(){const t=animClock,T=dgTile(this.tc,this.tr),cl=this.lit(0),rw=this.lit(1);ctx.save();kdSky(0,0,W,H,'#6fd0ff','#2f9fd8');for(let x=0;x<W;x+=70){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,H-30+Math.sin(t+x)*4);ctx.quadraticCurveTo(x+17,H-40,x+35,H-30);ctx.stroke();}
    ctx.fillStyle='#f1d9a0';rrect(DG_X0-30,DG_Y0-30,DG_COLS*DG_TW+60,DG_ROWS*DG_TH+60,50,'#f1d9a0','#b9965a',5);
    for(let c=0;c<DG_COLS;c++)for(let r=0;r<DG_ROWS;r++){const q=dgTile(c,r);ctx.fillStyle=(c+r)%2?'rgba(190,150,80,.18)':'rgba(255,255,255,.2)';ctx.fillRect(q.x-DG_TW/2,q.y-DG_TH/2,DG_TW,DG_TH);}
    for(const [x,y] of [[DG_X0-10,DG_Y0-10],[DG_X0+DG_COLS*DG_TW+10,DG_Y0+DG_ROWS*DG_TH]]){if(ks('kit_treasure',3,x,y+18,160))continue;ctx.strokeStyle='#8a5a2b';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4,y-50);ctx.stroke();ctx.fillStyle='#3fa95c';for(const a of [-2,-1,0,1,2]){ctx.beginPath();ctx.ellipse(x+4+a*18,y-56+Math.abs(a)*8,22,8,a*.5,0,7);ctx.fill();}}
    // fog everywhere except the lit column / row
    ctx.fillStyle='rgba(235,240,250,.78)';for(let c=0;c<DG_COLS;c++)for(let r=0;r<DG_ROWS;r++){const q=dgTile(c,r),on=(cl&&c===this.tc)||(rw&&r===this.tr);if(!on){ctx.fillRect(q.x-DG_TW/2,q.y-DG_TH/2,DG_TW,DG_TH);}}
    if(cl){ctx.fillStyle='rgba(77,171,247,.25)';ctx.fillRect(T.x-DG_TW/2,DG_Y0,DG_TW,DG_ROWS*DG_TH);}if(rw){ctx.fillStyle='rgba(255,179,71,.25)';ctx.fillRect(DG_X0,T.y-DG_TH/2,DG_COLS*DG_TW,DG_TH);}
    if(cl&&rw){glow(T.x,T.y,90,'#ffe066',.7+.2*Math.sin(t*6));if(!ks('kit_treasure',2,T.x,T.y,0,{w:108,mid:true})){ctx.strokeStyle='#e0202e';ctx.lineWidth=14;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(T.x-30,T.y-30);ctx.lineTo(T.x+30,T.y+30);ctx.moveTo(T.x+30,T.y-30);ctx.lineTo(T.x-30,T.y+30);ctx.stroke();}if(this.dig>0&&!ks('kit_treasure',6,T.x+20,T.y+46,56+this.dig*52)){ctx.fillStyle='#b98b55';ctx.beginPath();ctx.ellipse(T.x,T.y+34,28+this.dig*30,10+this.dig*10,0,0,7);ctx.fill();}}
    if(this.chest>0){ctx.save();ctx.translate(T.x,T.y-30-(1.6-this.chest)*30);ctx.globalAlpha=Math.min(1,this.chest*2);if(!ks('kit_treasure',1,0,28,0,{w:104})){rrect(-30,-20,60,44,8,'#c58b52','#4a2a0a',3);rrect(-30,-20,60,18,8,'#e0a45f','#4a2a0a',3);ctx.fillStyle='#ffd23f';ctx.fillRect(-6,-6,12,14);}ctx.restore();}
    ks('kit_treasure',7,1150,668,0,{w:70});ks('kit_treasure',7,120,640,0,{w:60,flip:true});
    DG_TOW.forEach((q,k)=>{const on=k?rw:cl;shadowEll(q.x,q.y+42,50,12,.3);ctx.strokeStyle=DG_C[k];ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(q.x,q.y+46,46,13,0,0,7);ctx.stroke();if(on)glow(q.x,q.y-58,80,'#fff6a0',.8);if(!ks('kit_treasure',on?5:4,q.x,q.y+48,130)){ctx.fillStyle=DG_C[k];ctx.strokeStyle='#243050';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(q.x-30,q.y+40);ctx.lineTo(q.x-18,q.y-40);ctx.lineTo(q.x+18,q.y-40);ctx.lineTo(q.x+30,q.y+40);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=on?'#fff6a0':'#8896b8';ctx.beginPath();ctx.arc(q.x,q.y-52,18,0,7);ctx.fill();ctx.stroke();}
      txt(k?'ROW':'COLUMN',q.x,q.y+78,15,'#fff');});
    // the light beams along the lit column / row
    for(const r of [0,1]){const on=this.lit(r),a=this.aim[r],o=DG_TOW[r],bx=r?DG_X0:DG_X0+a*DG_TW,by=r?DG_Y0+a*DG_TH:DG_Y0,bw=r?DG_COLS*DG_TW:DG_TW,bh=r?DG_TH:DG_ROWS*DG_TH,col=on?'#ffe566':DG_C[r];
      ctx.save();ctx.globalAlpha=.2;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(o.x,o.y-60);ctx.lineTo(bx,by);ctx.lineTo(r?bx:bx+bw,r?by+bh:by);ctx.fill();ctx.fillRect(bx,by,bw,bh);ctx.globalAlpha=1;ctx.strokeStyle=col;ctx.lineWidth=on?7:4;ctx.strokeRect(bx+3,by+3,bw-6,bh-6);ctx.restore();
      const gx=r?DG_X0-14:DG_X0+(this.tc+.5)*DG_TW,gy=r?DG_Y0+(this.tr+.5)*DG_TH:DG_Y0-14;txt('★',gx,gy+10,28+Math.sin(t*7)*8,'#ffd23f');
      ctx.fillStyle='#fff';ctx.strokeStyle='#243050';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(o.x-24,o.y+20);ctx.lineTo(o.x-15,o.y-56);ctx.lineTo(o.x+15,o.y-56);ctx.lineTo(o.x+24,o.y+20);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=DG_C[r];ctx.fillRect(o.x-19,o.y-30,38,13);ctx.fillRect(o.x-22,o.y-2,44,13);ctx.fillStyle=col;ctx.beginPath();ctx.arc(o.x,o.y-70,15+(on?Math.sin(t*9)*3:0),0,7);ctx.fill();ctx.stroke();}
    const dr=players.map(p=>({y:p.y,p}));dr.sort((a,b)=>a.y-b.y).forEach(({p})=>{const r=this.role(p),h=70;drawBot(p,p.x,p.y,h,r<2&&p.in.act?'cheer':(p.moving?'run':'idle'),p.face,{bob:Math.sin(t*10+p.i)*(p.moving?2.5:0),hat:r===2?'hardhat':null});
      if(r===2&&p.in.act&&this.xOn()&&dist(p.x,p.y,T.x,T.y)<=80){ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(p.x+p.face*24,p.y-40);ctx.lineTo(p.x+p.face*40,p.y+4);ctx.stroke();}
      drawTag(p,p.x,p.y-h-24,p.bot?CNAMES[p.i]+' bot':CNAMES[p.i],DG_N[r]);});
    fxDraw();players.forEach(p=>drawSay(p,p.x,p.y-118));ctx.restore();
    if(this.xOn()&&this.dig>0)kdBar(W/2-120,150,240,18,this.dig,'#ffd23f');
    pgHud('TREASURES',5,this.found,()=>'#f2b134');tipBar(this,'Lookouts: stand on your tower and PRESS to move your light onto the ★ · Digger: walk to the shining X and HOLD the button to dig',24);
    if(this.won)winOverlay(this,'TREASURE FOUND!','All five chests are yours!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#6fd0ff','#2f9fd8');rrect(x+w*.12,y+h*.18,w*.76,h*.62,30,'#f1d9a0','#b9965a',4);ctx.fillStyle='rgba(235,240,250,.75)';for(let i=0;i<5;i++)for(let j=0;j<3;j++)if(i!==3&&j!==1)ctx.fillRect(x+w*.14+i*w*.145,y+h*.22+j*h*.18,w*.14,h*.17);
    ctx.strokeStyle='#e0202e';ctx.lineWidth=7;ctx.lineCap='round';const cx=x+w*.14+3.5*w*.145,cy=y+h*.22+1.5*h*.18;ctx.beginPath();ctx.moveTo(cx-14,cy-14);ctx.lineTo(cx+14,cy+14);ctx.moveTo(cx+14,cy-14);ctx.lineTo(cx-14,cy+14);ctx.stroke();glow(cx,cy,50,'#ffe066',.7);ctx.restore();}
};
