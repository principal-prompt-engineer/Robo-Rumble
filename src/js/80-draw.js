/* ---------- drawing helpers ---------- */
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function fmt(t){const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2);}
function txt(s,x,y,size,col,al,stroke){
  ctx.font='bold '+size+'px system-ui,sans-serif';ctx.textAlign=al||'left';ctx.textBaseline='alphabetic';
  ctx.lineWidth=Math.max(3,size/6);ctx.strokeStyle='rgba(0,0,0,.75)';ctx.lineJoin='round';
  if(stroke!==false)ctx.strokeText(s,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y);
}
function wrapLines(s,maxW,size){
  ctx.font=size+'px system-ui,sans-serif';
  const w=String(s).split(' '),out=[];let l='';
  for(const x of w){const t=l?l+' '+x:x;if(ctx.measureText(t).width>maxW&&l){out.push(l);l=x;}else l=t;}
  if(l)out.push(l);return out;
}
function rrect(x,y,w,h,r,fill,stroke,lw){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.lineWidth=lw||2;ctx.strokeStyle=stroke;ctx.stroke();}
}
/* PLAYER MARKS: every player has a colour AND a shape (SHAPE_NAMES, by colour index) and a number (P1, P2 ...). CFG.ident picks both / shape only / number only / none.
   The same badge is used in the lobby (left of "P1  Red"), HUD, results, maps and above the character. */
function shapePath(x,y,r,i){
  ctx.beginPath();
  const poly=(n,rot,rr)=>{for(let k=0;k<n;k++){const a=rot+k*2*Math.PI/n,px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.closePath();};
  switch(((i%8)+8)%8){
    case 0:ctx.arc(x,y,r,0,7);break;                                   // circle
    case 1:ctx.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);break;                // square
    case 2:poly(3,-Math.PI/2,r*1.2);break;                             // triangle
    case 3:poly(4,-Math.PI/2,r*1.25);break;                            // diamond
    case 4:for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.5:r*1.2,px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.closePath();break;   // star
    case 5:poly(6,0,r*1.1);break;                                      // hexagon
    case 6:{const t=r*.4;ctx.moveTo(x-t,y-r);ctx.lineTo(x+t,y-r);ctx.lineTo(x+t,y-t);ctx.lineTo(x+r,y-t);ctx.lineTo(x+r,y+t);ctx.lineTo(x+t,y+t);ctx.lineTo(x+t,y+r);ctx.lineTo(x-t,y+r);ctx.lineTo(x-t,y+t);ctx.lineTo(x-r,y+t);ctx.lineTo(x-r,y-t);ctx.lineTo(x-t,y-t);ctx.closePath();break;}   // plus
    default:poly(5,-Math.PI/2,r*1.15);                                 // pentagon
  }
}
const identShape=()=>CFG.ident==='both'||CFG.ident==='shape', identNum=()=>CFG.ident==='both'||CFG.ident==='num', identNone=()=>CFG.ident==='none';
function drawBadge(x,y,r,c,opt){   // c = anything with {color, ci}; opt.map = thinner outline for small map markers
  if(artOK('ui_badges')){const t=artBadge(identShape()?((c.ci%8)+8)%8:0,c.color);if(t){const sz=r*2.6;ctx.drawImage(t,x-sz/2,y-sz/2,sz,sz);return;}}   // art: the same shape, tinted
  shapePath(x,y,r,identShape()?c.ci:0);
  ctx.lineJoin='round';ctx.lineWidth=opt&&opt.map?2:Math.max(3,r*.32);ctx.strokeStyle='rgba(0,0,0,.75)';ctx.stroke();   // outline first, then the fill on top: the same thin outline as the text and the arrows
  ctx.fillStyle=c.color;ctx.fill();
}
/* what is written above a player in the world: their saved name (if set and CFG.names is on), otherwise P1, P2 ... (when numbers are shown) */
/* HUD name: 'P1 ANNA' for a named player, 'Player 1' for a Guest or when names are switched off (CFG.names) */
function hudName(c){return !c.human?c.label:((CFG.names&&c.profName)?c.tag+' '+c.profName:'Player '+(c.slot+1));}
function tagText(c){return (CFG.names&&c.profName)?c.profName:(identNum()?c.tag:'');}

/* ---------- the stages: one per robot (skill 04 section 7) ---------- */
function drawBackdrop(x,y,w,h,key){
  if(artCover(key||'bg_station',x,y,w,h,.16))return;   // art backdrop (the code-drawn one below is the fallback)
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#16224a');g.addColorStop(1,'#0a1022');
  ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  ctx.fillStyle='rgba(255,255,255,.5)';
  for(let i=0;i<26;i++){const sx=x+((i*89+17)%100)/100*w,sy=y+((i*47+9)%70)/100*h,tw=.5+.5*Math.sin(animClock*2+i);ctx.globalAlpha=.25+.5*tw;ctx.fillRect(sx,sy,2,2);}
  ctx.globalAlpha=1;
  ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(x,y+h*.86,w,h*.14);       // station floor
  ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(x,y+h*.86,w,2);
}
function drawStage(p){
  if(p.shared){G.game.drawShared({x:0,y:0,w:VW,h:VH});return;}
  const c=p.list[0],hs=CFG.hud*(p.w<500?.85:1);
  ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();
  drawBackdrop(p.x,p.y,p.w,p.h);
  if(state!=='lobby'&&c&&G.game&&c.g){
    const hh=Math.round(60*hs),b={x:p.x+6,y:p.y+hh,w:p.w-12,h:p.h-hh-22};
    G.game.draw(c,b);
    if(c.human)drawNameplate(c,p.x+p.w/2,p.y+p.h-6);
  }
  ctx.restore();
}
/* nameplate under a human's robot: saved name (if set and CFG.names is on) or P1, P2 ..., with the colour/shape badge */
function drawNameplate(c,x,y){
  const label=tagText(c),sh=identShape();
  ctx.font='bold 14px system-ui,sans-serif';ctx.textAlign='center';
  const tw=label?ctx.measureText(label).width:0,total=tw+(sh&&label?20:0)+(sh&&!label?16:0),x0=x-total/2;
  if(sh)drawBadge(x0+8,y-5,7,c);
  if(label)txt(label,x0+(sh?20:0)+tw/2,y,14,'#fff','center');
}
/* lobby backdrop: four robots on a station floor, waving */
const LOBBY_BOTS=[0,1,2,3].map(i=>({color:COLORS[i],ci:i,wob:i*1.7,pose:'idle',poseAge:0,lv:2,assist:0,out:false}));
function drawLobbyBackdrop(){
  drawBackdrop(0,0,VW,VH,'bg_title');
  const S=Math.min(VH*.27,VW*.16);
  LOBBY_BOTS.forEach((b,i)=>{b.pose=(Math.floor(animClock/2.2)+i)%4===0?'wave':'idle';b.poseAge=animClock%2.2;
    drawRobot(b,VW*(.14+i*.24),VH*.97,S,b.pose);});
}
function playerLines(c,st,x,y,hs,cw){
  const pl=st.indexOf(c)+1;
  if(cw&&artOK('ui_chip')){   // art: a chip tinted to the player's colour holds badge + name; level and place sit beside it
    const h=38*hs,w=h*3.7,cy=y-6*hs,t=artChip('ui_chip',c.color,.34);
    if(t){
      ctx.drawImage(t,x,cy-h/2,w,h);
      if(!identNone())drawBadge(x+w*.205,cy,h*.19,c);
      fitTxt(hudName(c),x+w*.37,cy+h*.16,h*.42,'#fff','left',w*.57);
      const tx=x+w+8,mw=cw-w-16;
      fitTxt(lvLabel(c),tx,y-8*hs,13*hs,c.lv===LV_ADAPTIVE&&c.assist>.02?THEME.help:THEME.info,'left',mw);
      fitTxt(`${ordinal(pl)} / ${players.length}   ${curMode().status(c)}`,tx,y+12*hs,14*hs,THEME.text,'left',mw);
      return;
    }
  }
  ctx.fillStyle=c.color;ctx.fillRect(x,y-18*hs,6,44*hs);
  const bw=14*hs,none=identNone();
  if(!none)drawBadge(x+14+bw*.6,y-6*hs,bw*.5,c);                           // badge left of the name
  txt(hudName(c),x+14+(none?0:bw*1.5),y,18*hs,THEME.text);
  txt(lvLabel(c),x+14,y+22*hs,14*hs,c.lv===LV_ADAPTIVE&&c.assist>.02?THEME.help:THEME.info);
  txt(`${ordinal(pl)} / ${players.length}   ${curMode().status(c)}`,x+14,y+42*hs,15*hs,THEME.text);
}
function drawSharedHUD(st){
  const hs=CFG.hud*(VW<900?.85:1),m=curMode(),n=players.length;
  players.forEach((c,i)=>{ctx.save();ctx.beginPath();ctx.rect(i*VW/n,0,VW/n,80*hs+8);ctx.clip();playerLines(c,st,i*VW/n+8,30*hs,hs,VW/n-14);ctx.restore();});
  if(state!=='lobby'){
    const s=m.top();
    if(artOK('ui_timer')){const th=58*hs,tw=th*480/164;artCell('ui_timer',0,VW/2-tw/2,VH-th-4,tw,th);fitTxt(s,VW/2,VH-th/2-4+9*hs,26*hs,'#fff','center',tw*.74);}   // art: the timer plate
    else txt(s,VW/2,VH-14,30*hs,'#fff','center');
  }
}
function drawPaneHUD(p,st){
  if(p.shared){drawSharedHUD(st);return;}
  const hs=CFG.hud*(p.w<500?.85:1),m=curMode(),c=p.list[0];
  ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();ctx.translate(p.x,p.y);
  if(c)playerLines(c,st,12,30*hs,hs,p.w-20);
  if(state!=='lobby'){
    txt(m.top(),p.w-12,26*hs,16*hs,'#ddd','right');
    if(firstFinT!==null&&state==='play')txt('Results in '+Math.max(0,Math.ceil(FIRST_FIN_TIMEOUT-(roundT-firstFinT)))+'s',p.w-12,48*hs,13*hs,THEME.title,'right');
  }
  if(c&&state==='play'){
    if(c.finished)txt('FINISHED! '+ordinal(st.indexOf(c)+1),p.w/2,p.h*.22,26*hs,THEME.go,'center');
    else{const b=m.banner(c);if(b)txt(b,p.w/2,p.h*.22,Math.min(22*hs,p.w/Math.max(8,b.length*.62)),THEME.title,'center');}
  }
  if(state==='count'&&c&&c.human)wrapLines(devHint(c.dev),p.w-16,12).slice(0,2).forEach((l,i)=>txt(l,p.w/2,p.h-30+i*14,12,THEME.dim,'center',false));
  ctx.restore();
}
function drawFrameWorld(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle=THEME.bg;ctx.fillRect(0,0,VW,VH);
  if(state==='lobby'){drawLobbyBackdrop();return layoutPanes();}
  if(isTeam()){curMode().draw(0,0,VW,VH);hits.length=0;return [];}   // Team up: one shared screen, 16:9 letterboxed with dark side bars, no panes / HUD / maps
  const panes=layoutPanes();
  for(const p of panes)drawStage(p);
  const st=standings();
  for(const p of panes)drawPaneHUD(p,st);
  if(panes.length>1){ctx.fillStyle='#000';for(const p of panes){ctx.fillRect(p.x,p.y,p.w,2);ctx.fillRect(p.x,p.y,2,p.h);}}
  for(const j of mapJobs(panes))drawMap(j);
  if(state==='count'){
    if(holdMsg)txt(holdMsg,VW/2,VH/2+10,26,THEME.title,'center');
    else{
      const n=Math.ceil(cdT-.6),g=G.game;
      txt(n>0?String(n):'GO!',VW/2,VH/2+30,120,n>0?THEME.text:THEME.go,'center');
      if(g){const w=Math.min(VW-40,620),ty=Math.max(60,VH*.12);{const bw=w+28,bh=30+wrapLines(g.blurb,w,17).length*22+16;if(!artNine('ui_panel',VW/2-bw/2,ty-34,bw,bh,56))rrect(VW/2-bw/2,ty-34,bw,bh,14,'rgba(0,0,0,.72)');}
        txt(g.name.toUpperCase(),VW/2,ty,30,THEME.title,'center');wrapLines(g.blurb,w,17).forEach((l,i)=>txt(l,VW/2,ty+28+i*22,17,'#fff','center',false));}
    }
  }else if(state==='play'&&doneT>0)txt(G.t>=G.len?'TIME!':'FINISH!',VW/2,VH/2+30,110,THEME.title,'center');
  else if(state==='play'&&roundT<.9)txt('GO!',VW/2,VH/2+30,120,THEME.go,'center');
  drawDebug();
  return panes;
}

/* ---------- lobby / settings / pause / results screens ---------- */
function drawWheel(p,x,y,w,h){
  const wl=p.wheel;
  txt('Type a name',x+w/2,y+20,14,THEME.dim,'center',false);
  txt((wl.text||'_')+'_',x+w/2,y+50,26,'#fff','center');
  const n=LETTERS.length,cx=x+w/2,cy=y+h*.62,step=Math.min(26,(w-30)/9);
  for(let o=-4;o<=4;o++){
    const L=LETTERS[(wl.ch+o+n*3)%n],a=1-Math.abs(o)*.2;
    ctx.globalAlpha=Math.max(.15,a);
    txt(L,cx+o*step,cy+(o===0?8:0),o===0?32:20,o===0?THEME.title:'#fff',o===0?'center':'center',o===0);
  }
  ctx.globalAlpha=1;
  txt('◀ ▶ letter · ▲ ▼ jump · OK add · BACK delete · ✓ done',x+w/2,y+h-12,11,THEME.dim,'center',false);
}
/* The original menu look: grey label right-aligned just left of centre, white value left-aligned just right of centre.
   The row under the cursor gets a marker, a white label and a yellow value with arrows when it can be adjusted. */
function menuRow(cx,y,label,val,o){
  const sz=o.sz||22,sel=!!o.sel;
  txt((sel?'▶ ':'')+label,cx-14,y,sz,sel?'#fff':THEME.label,'right');
  if(val!=null)txt((o.adj&&sel?'◀ ':'')+val+(o.adj&&sel?' ▶':''),cx+14,y,sz,o.col||(sel?THEME.title:'#fff'),'left');
}
let LT={s:1,ox:0,oy:0};   // transform of the player cell being drawn (lobby shrinks cells to fit), so click areas stay in screen space
function lhit(x,y,w,h,fn){hits.push({x:LT.ox+x*LT.s,y:LT.oy+y*LT.s,w:w*LT.s,h:h*LT.s,fn});}
function drawPlayer(p,cx,y0,colW,bh,sz,rh){
  const col=COLORS[p.slot],hl=!p.ready&&!p.wheel;
  ctx.fillStyle=col;ctx.fillRect(cx-colW*.42,y0,colW*.84,3);
  const head='P'+(p.slot+1)+'  '+COLOR_NAMES[p.slot];
  ctx.font='bold 18px system-ui,sans-serif';const hw=ctx.measureText(head).width;
  if(identNone())txt(head,cx,y0+26,18,col,'center');
  else{drawBadge(cx-hw/2-16,y0+20,10,{color:col,ci:p.slot});             // shape badge to the left of "P1  Red"
    txt(head,cx+10,y0+26,18,col,'center');}
  txt(devHint(p.dev),cx,y0+44,12,THEME.dim,'center',false);
  if(p.wheel){drawWheel(p,cx-colW/2,y0+48,colW,bh-48);return;}
  const newName=p.nameSel===nameOptions().length-1;
  const team=isTeam();   // Team up has no per-player Level: the tile shows Name and Ready only
  const rows=[
    {ri:0,k:'Name',v:newName?'+ New':(p.name||'Guest'),adj:true,fn:()=>{leaveNameRow(p);p.row=0;}},
    {ri:1,k:'Level',v:LEVELS[p.lv].name,adj:true,fn:()=>{leaveNameRow(p);p.row=1;p.lv=(p.lv+1)%LEVELS.length;}},
    {ri:2,k:'Ready',v:optLock&&optLock.p===p?'choosing':p.ready?'READY!':'not yet',adj:false,col:p.ready?THEME.go:'#888',fn:()=>{leaveNameRow(p);p.row=2;if(p.ready){p.ready=false;graceT=0;}else if(canReady(p)){p.ready=true;graceT=0;}}}].filter(r=>!(team&&r.ri===1));
  rows.forEach((r,i)=>{
    const y=y0+76+i*rh;
    menuRow(cx,y,r.k,r.v,{sz,sel:hl&&p.row===r.ri,adj:r.adj,col:r.col});
    lhit(cx-colW/2,y-sz,colW,rh,r.fn);
  });
  const ny=y0+76+rows.length*rh;
  if(p.ready&&!optLock)txt('Up/Down: change game options',cx,ny,12,THEME.go,'center',false);
  else if(nameTaken(p))txt('that name is already in use',cx,ny,12,THEME.bad,'center',false);
  else if(team)wrapLines((CFG.style==='play'?'Playground games have no levels: everybody joins in together.':'Team games have no levels: everybody plays together and helps each other.'),colW-16,12).slice(0,3).forEach((l,i)=>txt(l,cx,ny+i*15,12,'#aab6c6','center',false));
  else if(hl&&p.row===1)wrapLines(LEVELS[p.lv].desc,colW-16,12).slice(0,3).forEach((l,i)=>txt(l,cx,ny+i*15,12,'#aab6c6','center',false));
}
/* one gamepad icon per connected controller, top right: see-through while only connected, solid in the player colour once joined */
function drawPadIcon(x,y,w,color,solid){
  const h=w*.62;
  ctx.save();ctx.globalAlpha=solid?1:.3;ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(x+w*.22,y);ctx.lineTo(x+w*.78,y);
  ctx.quadraticCurveTo(x+w*.9,y,x+w*.95,y+h*.5);
  ctx.quadraticCurveTo(x+w,y+h*.95,x+w*.86,y+h);
  ctx.quadraticCurveTo(x+w*.74,y+h*1.02,x+w*.66,y+h*.78);
  ctx.lineTo(x+w*.34,y+h*.78);
  ctx.quadraticCurveTo(x+w*.26,y+h*1.02,x+w*.14,y+h);
  ctx.quadraticCurveTo(x,y+h*.95,x+w*.05,y+h*.5);
  ctx.quadraticCurveTo(x+w*.1,y,x+w*.22,y);
  ctx.closePath();ctx.fill();
  ctx.globalAlpha=solid?.9:.5;ctx.fillStyle='#10151c';          // d-pad and buttons cut out
  ctx.fillRect(x+w*.2,y+h*.4,w*.2,h*.12);ctx.fillRect(x+w*.24,y+h*.26,w*.12,h*.4);
  ctx.beginPath();ctx.arc(x+w*.66,y+h*.5,w*.05,0,7);ctx.arc(x+w*.78,y+h*.38,w*.05,0,7);ctx.fill();
  ctx.restore();
}
function drawBatteryPad(x,y,w,color,level,pressed){
  const h=w*.62,f=level==null?1:Math.max(.12,level);
  ctx.save();padShape(x,y,w);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fill();
  ctx.save();ctx.clip();ctx.globalAlpha=level==null?.35:1;ctx.fillStyle=level!=null&&level<=.25?THEME.bad:color;ctx.fillRect(x,y+h*(1-f),w,h*f);ctx.restore();
  padShape(x,y,w);if(!pressed&&ctx.setLineDash)ctx.setLineDash([3,3]);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  if(level==null)txt('?',x+w/2,y+h*.62,13,'#fff','center');
}
function drawPadIcons(){
  const w=38,gap=8;let x=VW-12-w;
  const icon=(color,level,pressed,label)=>{if(x<8)return;drawBatteryPad(x,12,w,color,level,pressed);if(label)txt(label,x+w/2,12+w*.62+16,11,color,'center');x-=w+gap;};
  const seen=pads();
  for(const p of seen){
    const pl=slotOf(padId(p));
    icon(pl?COLORS[pl.slot]:'#9aa0a6',levelOf(padBattery(p)),true,pl?'P'+(pl.slot+1):(state==='lobby'?'press':'join'));
  }
  const left=seen.map(p=>String(p.id).toLowerCase());   // allowed controllers that have not pressed anything yet
  battery.devs.forEach((s,dv)=>{
    const h=n=>n.toString(16).padStart(4,'0'),k=left.findIndex(id=>id.includes(h(dv.vendorId))&&id.includes(h(dv.productId)));
    if(k>=0){left.splice(k,1);return;}
    icon('#9aa0a6',levelOf(s.level),false,'press');
  });
}
/* Before anyone joins: only the join heading and the control help. The round options (Game, Length, Rounds, Screen, Map, CPU players, mode options)
   and the player tiles appear once the first player joins. Colours: heading go, Keyboard N = player colour N, controller = link, note = dim. */
function drawPreJoin(cx,y,compact){
  const size=compact?13:15,lineH=compact?19:23;
  y+=compact?10:34;
  txt('Press any button to join',cx,y+34,compact?24:30,THEME.go,'center');
  SCHEMES.forEach((k,i)=>txt('Keyboard '+(i+1)+':  '+devHint(k.id),cx,y+68+i*lineH,size,COLORS[i],'center',false));               // slot colour
  txt('Controller:  '+devHint('pad'),cx,y+68+SCHEMES.length*lineH,size,THEME.link,'center',false);                                  // theme link colour
  if(!pads().length)txt('Controllers appear after their first button press',cx,y+68+(SCHEMES.length+1)*lineH,size-3,THEME.dim,'center',false);
}
/* the picture of the chosen game, shown above the game selector (fades when the choice changes). Pictures are lvl_<mode id> in art/ (see tools/make_level_images.js) */
const LPIC={key:null,prev:null,t0:-9};
function drawLevelPic(cx,y,h){
  const k='lvl_'+curMode().id;if(!artOK(k))return 0;
  if(LPIC.key!==k){LPIC.prev=LPIC.key;LPIC.key=k;LPIC.t0=animClock;}
  const w=Math.round(h*16/9),x=cx-w/2,f=clamp((animClock-LPIC.t0)/.25,0,1),fading=LPIC.prev&&artOK(LPIC.prev)&&f<1;
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,14);ctx.clip();ctx.fillStyle='#0e1630';ctx.fillRect(x,y,w,h);
  if(fading){ctx.globalAlpha=1-f;ctx.drawImage(ART.img[LPIC.prev],x,y,w,h);ctx.globalAlpha=f;}
  ctx.drawImage(ART.img[k],x,y,w,h);ctx.restore();
  rrect(x,y,w,h,14,null,'rgba(255,255,255,.6)',3);
  return h;
}
/* ---------- lobby round options: grouped list + live preview card (multiplayer-lobby skill, option A) ---------- */
function drawPicRect(x,y,w,h){   // the game's picture, cropped to fill the box, with the same cross-fade as the old picture
  const k='lvl_'+curMode().id;rrect(x,y,w,h,12,'#0e1630');if(!artOK(k))return false;
  if(LPIC.key!==k){LPIC.prev=LPIC.key;LPIC.key=k;LPIC.t0=animClock;}
  const f=clamp((animClock-LPIC.t0)/.25,0,1),fading=LPIC.prev&&artOK(LPIC.prev)&&f<1;
  const cover=im=>{const ar=im.width/im.height,r=w/h;let sw=im.width,sh=im.height,sx=0,sy=0;if(ar>r){sw=im.height*r;sx=(im.width-sw)/2;}else{sh=im.width/r;sy=(im.height-sh)/2;}ctx.drawImage(im,sx,sy,sw,sh,x,y,w,h);};
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.clip();
  if(fading){ctx.globalAlpha=1-f;cover(ART.img[LPIC.prev]);ctx.globalAlpha=f;}cover(ART.img[k]);ctx.restore();
  rrect(x,y,w,h,12,null,'rgba(255,255,255,.5)',2);return true;
}
const LOBBY_GROUP={style:'GAME',game:'GAME',length:'GAME',rounds:'GAME',cpu:'GAME',screen:'DISPLAY',map:'DISPLAY'};
let lobbyDesc='';   // one sentence about the row somebody is on; replaces the generic hint under the player cards
function robotCount(){const h=slots.filter(Boolean).length;return isTeam()?teamTotal(h):h+Math.min(CFG.ai,maxAI());}
function splitDiagram(x,y,w,h,n,scr){   // separate filled panes with a small gap (never a box with lines through it)
  const d=splitDims(Math.max(1,n),scr),g=3,hum=slots.filter(Boolean);let k=0;
  for(let r=0;r<d.rows;r++){const inRow=Math.min(d.cols,n-r*d.cols),cw=(w-g*(inRow-1))/inRow,ch=(h-g*(d.rows-1))/d.rows;
    for(let c=0;c<inRow;c++,k++){ctx.fillStyle=k<hum.length?COLORS[hum[k].slot]:'rgba(255,255,255,.55)';ctx.globalAlpha=.85;ctx.beginPath();ctx.roundRect(x+c*(cw+g),y+r*(ch+g),cw,ch,3);ctx.fill();ctx.globalAlpha=1;}}
}
function forcedScreen(){const g=GAMES.find(q=>q.id===curMode().id);return g&&g.screen?g.screen:null;}
function drawPreviewCard(x,y,w,h0,compact){
  const m=curMode(),team=isTeam(),pad=12,iw=w-pad*2,fs=compact?12:13,hum=slots.filter(Boolean),n=robotCount();
  const chips=team?['One shared screen','Jobs are random','Nobody loses']:[lenOf(m).n,CFG.series===1?'Single round':'Best of '+CFG.series,Math.min(CFG.ai,maxAI())+' CPU'].concat(modeOptions().filter(o=>o.lobby).map(o=>String(o.val())));
  ctx.font='bold '+fs+'px system-ui,sans-serif';
  const cws=chips.map(s=>ctx.measureText(s).width+16),rowsC=[];let cur=[],sum=0;
  chips.forEach((s,i)=>{if(cur.length&&sum+cws[i]>iw){rowsC.push(cur);cur=[];sum=0;}cur.push(i);sum+=cws[i]+6;});if(cur.length)rowsC.push(cur);
  // measured from the top: header, picture (takes what is left), chips, grid dots, screen split. Nothing is pinned to the bottom edge.
  const headH=compact?36:42,chipRowH=compact?24:26,chipsH=rowsC.length*chipRowH,dotsH=24,splitH=team?0:(compact?40:46),gap=8,picMin=compact?66:104;
  const fixed=pad+headH+gap+chipsH+gap+dotsH+(splitH?gap+splitH:0)+pad,H=Math.max(h0,fixed+picMin),picH=H-fixed;
  rrect(x,y,w,H,16,'rgba(14,22,48,.82)','rgba(255,255,255,.28)',2);
  let yy=y+pad;
  let nm=m.name,nsz=compact?17:20;ctx.font='bold '+nsz+'px system-ui,sans-serif';while(ctx.measureText(nm).width>iw&&nsz>11){nsz--;ctx.font='bold '+nsz+'px system-ui,sans-serif';}
  txt(nm,x+pad,yy+nsz,nsz,'#fff','left',false);
  txt(CFG.style==='team'?'TEAM UP':(CFG.style==='play'?'PLAYGROUND':'COMPETE'),x+pad,yy+nsz+16,11,THEME.label,'left',false);yy+=headH+gap;
  drawPicRect(x+pad,yy-gap+2,iw,picH-2);yy+=picH;
  rowsC.forEach((r,ri)=>{let cx2=x+pad;for(const i of r){rrect(cx2,yy+ri*chipRowH,cws[i],chipRowH-5,(chipRowH-5)/2,'rgba(255,255,255,.14)');txt(chips[i],cx2+cws[i]/2,yy+ri*chipRowH+(chipRowH-5)/2+fs*.35,fs,'#fff','center',false);cx2+=cws[i]+6;}});
  yy+=chipsH+gap;
  // starting grid: a filled dot per joined player in that player's colour, a hollow dot per CPU robot
  const cpu=n-hum.length;let dx=x+pad+8;hum.forEach(p=>{ctx.fillStyle=COLORS[p.slot];ctx.beginPath();ctx.arc(dx,yy+11,7,0,7);ctx.fill();dx+=19;});
  for(let i=0;i<cpu;i++){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(dx,yy+11,6,0,7);ctx.stroke();dx+=19;}
  txt(n+(n===1?' robot':' robots'),x+w-pad,yy+15,fs+1,'#fff','right',false);yy+=dotsH;
  if(splitH){yy+=gap;const scr=forcedScreen()||CFG.screen,sn=Math.max(1,n);splitDiagram(x+pad,yy,splitH*1.5,splitH,sn,(scr==='vertical'&&VW<VH*.75)?'horizontal':scr);
    const nm2={vertical:'Side by side',horizontal:'Stacked',grid:'Grid'}[scr];txt(nm2+(forcedScreen()?' (this game)':''),x+pad+splitH*1.5+10,yy+splitH*.42,fs,'#fff','left',false);txt({off:'No standings bar',vertical:'Standings bar: upright',horizontal:'Standings bar: flat'}[CFG.map],x+pad+splitH*1.5+10,yy+splitH*.42+fs+4,fs-1,THEME.label,'left',false);}
  return H;
}
function drawLobbyOptions(y,compact,j){
  const LR=lobbyRows(),sz=compact?16:19,rh=compact?22:25,hh=compact?18:22,cardW=330,showCard=VW>=860;
  const groups=[];LR.forEach((r,i)=>{const key=Object.keys(ROW).find(k=>ROW[k]===r),g=LOBBY_GROUP[key]||'GAME';let G2=groups.find(q=>q.name===g);if(!G2){G2={name:g,rows:[]};groups.push(G2);}G2.rows.push({r,i});});
  groups.sort((a,b)=>a.name==='GAME'?-1:(b.name==='GAME'?1:0));
  const listH=groups.reduce((s,g)=>s+hh+g.rows.length*rh,0),listW=540,total=showCard?listW+20+cardW:listW,bx=Math.round((VW-total)/2),labX=bx+180,valX=labX+16;
  lobbyDesc='';let yy=y;
  if(!showCard&&j.length){const used=drawLevelPic(VW/2,yy,compact?52:72);if(used)yy+=used+10;}   // narrow window: no card, so the picture goes above the list
  groups.forEach(g=>{
    txt(g.name,bx+8,yy+hh*.7,compact?11:12,THEME.label,'left',false);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(bx+8+(g.name.length*9)+8,yy+hh*.55,listW-(g.name.length*9)-24,1);yy+=hh;
    for(const {r,i} of g.rows){
      const here=optLock&&optLock.cur===i?[optLock.p]:[],sel=here.length>0,changed=r.def&&!r.def();
      txt((sel?'▶ ':'')+r.label,labX,yy+rh*.72,sz,sel?'#fff':THEME.label,'right');
      txt((sel?'◀ ':'')+r.val()+(sel?' ▶':'')+(changed?' •':''),valX,yy+rh*.72,sz,sel?THEME.title:'#fff','left');
      ctx.font='bold '+sz+'px system-ui,sans-serif';const lw=ctx.measureText((sel?'▶ ':'')+r.label).width;
      here.forEach((p,k)=>drawBadge(labX-lw-16-k*18,yy+rh*.45,sz*.3,{color:COLORS[p.slot],ci:p.slot},{map:true}));   // whose cursor is on this row
      if(sel&&!lobbyDesc)lobbyDesc=(typeof r.note==='function'?r.note():r.note)||'';
      hits.push({x:bx,y:yy,w:listW,h:rh,fn:()=>{if(optLock&&optLock.p.dev!=='touch')sayLocked();else changeOption(r,1);}});
      yy+=rh;}
  });
  if(optLock){txt(lockName()+' is choosing  ·  Up/Down pick  ·  Left/Right change  ·  OK = done',bx+listW/2,yy+14,13,COLORS[optLock.p.slot],'center',false);
    const ty=yy;hits.push({x:bx,y:ty,w:listW,h:20,fn:()=>{if(optLock&&optLock.p.dev==='touch')closeOptions(true);}});yy+=20;}
  if(isTeam()){rrect(bx,yy+2,listW,22,8,'#ffd23f','#243050',2);txt('Team up: each player’s difficulty level has no effect',bx+listW/2,yy+18,13,'#243050','center',false);yy+=28;}
  let bottom=yy;   // the rows have advanced yy: it is the bottom of the list
  if(showCard)bottom=Math.max(yy,y+drawPreviewCard(bx+listW+20,y,cardW,listH,compact));
  return bottom+(compact?6:12);
}
function drawLobby(){
  hits.length=0;
  ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,VW,VH);
  const cx=VW/2,compact=VH<640,j=slots.filter(Boolean),picOn=!compact&&j.length>0&&artOK('lvl_'+curMode().id);   // picOn: the game's picture is shown, so everything above it is a little tighter
  let y=Math.max(compact?34:46,VH*(compact?.09:(picOn?.1:.13)));
  if(artOK('logo')){const H=Math.min(compact?50:(picOn?64:92),VW/9.5);artAt('logo',0,cx,y-H*.3,H);y+=compact?20:(picOn?30:50);}   // art: the logo
  else{txt(APP_TITLE,cx,y,Math.min(64,VW/10,compact?44:64),THEME.title,'center');y+=compact?26:42;}
  txt(isTeam()?(CFG.style==='play'?'Playground: school games for everybody!':'Team up: one team, one goal, nobody loses!'):APP_TAGLINE,cx,y,compact?15:18,'#ddd','center');y+=compact?30:(picOn?32:46);
  if(!j.length){drawPreJoin(cx,y,compact);drawLobbyFooter(cx,j);return;}   // nothing but the join help until a button is pressed
  y=drawLobbyOptions(y,compact,j);   // grouped rows + live preview card (the game's picture lives in the card)
  // players: fixed-size tiles in a centred grid. Tiles keep their size while they fit: a full row wraps to a new row first, and only when
  // the rows no longer fit the screen do the tiles shrink. The "press any button" tile is just another tile at the end (the only one when nobody has joined).
  const hs=compact?12:15,hh=compact?16:20;
  const items=j.map(p=>({p}));if(slots.includes(null))items.push({join:true});
  const n=items.length,prh=compact?26:30,psz=compact?16:18,bh=76+3*prh+54,nw=272,nh=j.length?bh+6:84;   // the lone join tile needs no player-sized height
  const availW=VW-24,availH=Math.max(120,VH-(IS_TOUCH?150:100)-y-44);
  let cols=Math.min(n,Math.max(1,Math.floor(availW/nw))),sc=1;
  if(Math.ceil(n/cols)*nh>availH){       // wrapping is not enough: pick the column count that keeps tiles biggest
    let best=0;
    for(let c=1;c<=n;c++){const r=Math.ceil(n/c),q=Math.min(1,availW/(c*nw),availH/(r*nh));if(q>best+1e-6){best=q;cols=c;}}
    sc=Math.max(.45,best);
  }
  const rows=Math.ceil(n/cols);
  items.forEach((it,k)=>{
    const r=Math.floor(k/cols),inRow=Math.min(cols,n-r*cols);          // each row is centred on its own
    const gx=(VW-inRow*nw*sc)/2+(k%cols)*nw*sc,gy=y+r*nh*sc;
    ctx.save();ctx.translate(gx,gy);ctx.scale(sc,sc);LT={s:sc,ox:gx,oy:gy};
    const lx=nw/2;
    if(it.p)drawPlayer(it.p,lx,0,nw-10,bh,psz,prh);
    else{
      ctx.fillStyle=THEME.go;ctx.fillRect(lx-(nw-10)*.42,0,(nw-10)*.84,3);
      txt('Press any button',lx,36,psz+4,THEME.go,'center');
      txt('to join',lx,36+psz+10,psz+4,THEME.go,'center');
    }
    ctx.restore();LT={s:1,ox:0,oy:0};
  });
  y+=rows*nh*sc+8;
  y=Math.min(y,VH-(IS_TOUCH?150:100));
  if(j.length&&j.every(p=>p.ready)&&graceT>0){
    txt('Starting in '+Math.max(0,Math.ceil(GRACE_START-graceT))+'...',cx,y+16,30,THEME.go,'center');
    txt('anyone: BACK to cancel',cx,y+42,15,THEME.hint,'center',false);
  }else if(j.length){
    wrapLines(lobbyDesc||'Up/Down choose a row · Left/Right change · OK select · BACK step back · everyone ready = round starts',Math.min(VW-40,780),15)
      .forEach((l,i)=>txt(l,cx,y+16+i*20,15,lobbyDesc?'#fff':THEME.hint,'center',false));   // a player on an option row sees one sentence about that row
  }
  drawLobbyFooter(cx,j);
}
/* pad icons, status message, bottom line, settings hit area, touch START: shared by the pre-join screen and the full lobby */
function drawLobbyFooter(cx,j){
  drawPadIcons();
  if(lobbyMsgT>0)txt(lobbyMsg,cx,VH-(IS_TOUCH?76:46),16,THEME.title,'center');
  const np=pads().length;
  txt(buildLabel(),12,VH-12,12,'#888','left',false);
  txt('Tab / Select = settings   ·   '+np+' controller'+(np===1?'':'s')+' active',VW-12,VH-12-(VW<640?16:0),13,THEME.hint,'right',false);
  hits.push({x:VW-340,y:VH-32,w:340,h:32,fn:()=>{if(claimSettings('mouse'))openSettings('mouse');}});
  if(IS_TOUCH&&j.length){
    rrect(cx-90,VH-64,180,44,12,THEME.go);txt('START',cx,VH-34,24,'#06240f','center',false);
    hits.push({x:cx-90,y:VH-64,w:180,h:44,fn:()=>{if(optLock)sayLocked();else startRound();}});
  }
}
/* ONE renderer for the lobby settings and the in-game (pause) settings, so both look identical:
   o = {veil, sub, cats[], cat, focus('cat'|'panel'), st{cur,scroll}, rows(maxW), confirm, pick(itemIdx,row), pickCat(i), hint} */
function drawSettingsScreen(o){
  ctx.fillStyle='rgba(0,0,0,'+o.veil+')';ctx.fillRect(0,0,VW,VH);
  const cx=VW/2,compact=VH<640,st=o.st;
  let y=Math.max(compact?34:44,VH*(compact?.08:.11));
  txt('SETTINGS',cx,y,Math.min(compact?40:56,VW/10),THEME.title,'center');y+=compact?22:28;
  txt(o.sub,cx,y,14,THEME.link,'center',false);y+=compact?26:34;
  // sections as one centred line
  let tsz=VW<640?13:17,gap=VW<640?12:28,ws,total;
  for(;;){ctx.font='bold '+tsz+'px system-ui,sans-serif';
    ws=o.cats.map(n=>ctx.measureText(n).width);total=ws.reduce((a,b)=>a+b,0)+gap*(o.cats.length-1);
    if(total<=VW-16||tsz<=9)break;tsz--;gap=Math.max(8,gap-1);}
  let tx=cx-total/2;
  o.cats.forEach((n,i)=>{
    const on=i===o.cat,col=on?(o.focus==='cat'?THEME.title:'#fff'):'#8b97a8';
    txt(n,tx,y,tsz,col,'left',on);
    if(on){ctx.fillStyle=col;ctx.fillRect(tx,y+6,ws[i],3);}
    const ii=i;hits.push({x:tx-6,y:y-tsz-4,w:ws[i]+12,h:tsz+16,fn:()=>o.pickCat(ii)});
    tx+=ws[i]+gap;
  });
  y+=compact?22:30;
  // rows: the same grey-label / white-value look as the first menu
  const bottom=VH-(compact?46:58),rowH=compact?27:32,vis=Math.max(3,Math.floor((bottom-y)/rowH)),sz=compact?17:20;
  const mw=Math.min(VW-40,720),rows=o.rows(mw);
  const itemIdx=[];rows.forEach((r,i)=>{if(r.k==='t')itemIdx.push(i);});
  if(st.cur>=itemIdx.length)st.cur=Math.max(0,itemIdx.length-1);
  const cr=itemIdx[st.cur];
  if(cr!==undefined){if(cr<st.scroll)st.scroll=cr;if(cr>=st.scroll+vis)st.scroll=cr-vis+1;}
  st.scroll=clamp(st.scroll,0,Math.max(0,rows.length-vis));
  for(let i=st.scroll;i<Math.min(rows.length,st.scroll+vis);i++){
    const r=rows[i],ry=y+(i-st.scroll)*rowH+rowH*.7;
    if(r.k==='i'){txt(r.t,cx,ry,r.sz,r.c,'center',false);continue;}
    const sel=o.focus==='panel'&&itemIdx[st.cur]===i,warn=o.confirm===r.key;
    menuRow(cx,ry,r.t,r.v,{sz,sel,adj:r.adj,col:warn?'#ff8a8a':(!r.adj&&!sel?THEME.link:undefined)});
    const ii=itemIdx.indexOf(i);
    hits.push({x:cx-mw/2,y:ry-sz,w:mw,h:rowH,fn:()=>o.pick(ii,r)});
  }
  if(st.scroll>0)txt('▲ more',VW-16,y+10,13,THEME.hint,'right',false);
  if(st.scroll+vis<rows.length)txt('▼ more',VW-16,bottom+4,13,THEME.hint,'right',false);
  drawPadIcons();
  const hl=wrapLines(o.hint,VW-40,14);
  hl.forEach((l,i)=>txt(l,cx,VH-12-(hl.length-1-i)*18,14,THEME.hint,'center',false));
}
function drawSettings(){
  hits.length=0;
  if(capture){drawCapture();return;}
  drawSettingsScreen({veil:.74,sub:'Opened by '+set.by,cats:SET_CATS,cat:set.cat,focus:set.focus,st:set,rows:mw=>buildPanel(set.cat,mw),confirm:set.confirm,
    pickCat:i=>{set.cat=i;set.focus='cat';set.cur=0;set.scroll=0;set.confirm=null;},
    pick:(ii,r)=>{set.focus='panel';set.cur=ii;r.act(r.adj?1:0);},
    hint:set.focus==='cat'?'Left/Right choose a section · Down or OK opens it · BACK or Start closes':'Up/Down move · Left/Right adjust · OK select · BACK to sections · Start closes'});
}
/* Pause > How to play: the rules of the game that is running (team games: one line per job) */
function drawPauseHelp(){
  ctx.fillStyle='rgba(6,10,24,.96)';ctx.fillRect(0,0,VW,VH);
  const m=curMode(),h=(m.kind==='team'&&typeof TT==='object'&&TT&&TT.help)?TT.help():null,cx=VW/2,mw=Math.min(VW-60,900),fs=VH<560?15:19;
  let y=VH*.1;txt('HOW TO PLAY',cx,y,VH<560?30:42,THEME.title,'center');y+=VH<560?26:36;
  txt((h&&h.name)||m.name,cx,y,VH<560?20:26,'#fff','center');y+=fs+20;
  const wrap=(s)=>{ctx.font='600 '+fs+'px system-ui,sans-serif';const out=[];let line='';for(const w of String(s).split(' ')){const t=line?line+' '+w:w;if(ctx.measureText(t).width>mw&&line){out.push(line);line=w;}else line=t;}if(line)out.push(line);return out;};
  const paras=h?[h.blurb].concat(h.lines):[m.desc||m.blurb||''];
  for(const s of paras){for(const l of wrap(s)){txt(l,cx-mw/2,y,fs,'#ddd','left',false);y+=fs+6;}y+=fs*.6;}
  txt('Controls: stick or arrows move · the big button does the job (hold it where it says HOLD)',cx,Math.min(VH-50,y+10),fs-3,THEME.hint,'center',false);
  txt('OK or BACK returns to pause',cx,Math.min(VH-26,y+34),fs-3,THEME.hint,'center',false);
}
function drawPause(){
  hits.length=0;
  if(pauseView==='settings'){drawPauseSettings();return;}
  if(pauseView==='help'){drawPauseHelp();return;}
  ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(0,0,VW,VH);
  const cx=VW/2;let y=VH*.28;
  txt('PAUSED',cx,y,56,THEME.title,'center');y+=40;
  txt(pauseMsg||pauseBy,cx,y,20,pauseMsg?'#ff8a8a':THEME.link,'center');y+=54;
  pauseItems().forEach((t,i)=>{
    const on=i===pauseCur;
    txt(t,cx,y,26,on?'#fff':THEME.label,'center');
    if(on){ctx.font='bold 26px system-ui,sans-serif';txt('▶',cx-ctx.measureText(t).width/2-24,y,26,THEME.title,'center');}
    const idx=i;hits.push({x:cx-150,y:y-28,w:300,h:40,fn:()=>{pauseCur=idx;pauseNav('ok');}});
    y+=46;
  });
  txt('Up/Down · OK select · BACK resumes',cx,y+10,15,THEME.hint,'center',false);
}
/* Pause > Settings: the live subset of SETTINGS drawn by the SAME renderer as the lobby settings (title, "opened by" line, section line, rows with notes).
   The veil is a little lighter so the world behind (maps, layout, shared map position) is still visible while you change things. */
const pauseSt={get cur(){return pauseSetCur;},set cur(v){pauseSetCur=v;},get scroll(){return pauseSetScroll;},set scroll(v){pauseSetScroll=v;}};
function drawPauseSettings(){
  drawSettingsScreen({veil:.68,sub:pauseBy||pauseMsg,cats:['Display'],cat:0,focus:'panel',st:pauseSt,rows:liveRows,confirm:null,
    pickCat:()=>{},pick:(ii,r)=>{pauseSetCur=ii;r.act(1);},
    hint:'Up/Down move · Left/Right change · OK next value · BACK returns to pause'});
}
/* F3: leader, and per player progress / gap / help, the numbers Adaptive works from */
function drawDebug(){
  if(!CFG.debug||!players.length)return;
  const hs=12,lh=16,lines=['DEBUG  lead '+Math.round(dbg.lead)+'  FULL_GAP '+ADAPT.FULL_GAP+'  '+ADAPT.MODE+'  t '+roundT.toFixed(1)];
  for(const c of players){const gap=Math.max(0,dbg.lead-c.prog);lines.push(c.label.slice(0,10)+'  '+lvLabel(c)+'  prog '+Math.round(c.prog)+'  gap '+Math.round(gap)+(c.out?'  OUT':'')+(c.finished?'  DONE':''));}
  ctx.font=hs+'px monospace';let w=0;for(const l of lines)w=Math.max(w,ctx.measureText(l).width);
  const x=8,y=VH-lines.length*lh-(IS_TOUCH?140:10);
  rrect(x-4,y-14,w+12,lines.length*lh+8,6,'rgba(0,0,0,.7)');
  lines.forEach((l,i)=>{ctx.font=hs+'px monospace';ctx.textAlign='left';ctx.fillStyle=i?'#d6f5d6':THEME.title;ctx.fillText(l,x,y+i*lh);});
}
function drawResults(){
  hits.length=0;
  if(!(results&&results.final?artCover('bg_podium',0,0,VW,VH,.38):artCover('bg_station',0,0,VW,VH,.62))){ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(0,0,VW,VH);}
  if(results&&results.final&&artOK('fx_confetti'))for(let i=0;i<46;i++){const px=((i*97)%100)/100*VW+Math.sin(animClock*1.5+i)*14,py=((animClock*70+i*53)%(VH+60))-30;artAt('fx_confetti',i%8,px,py,24,{rot:animClock*2+i});}
  if(!results)return;
  const cx=VW/2,two=VW>=760&&results.classes.length>0;
  txt(results.final?'BOOT CAMP COMPLETE':results.n>1?'ROUND '+results.round+' / '+results.n:'RESULTS',cx,Math.min(50,VH*.09)+(results.final?30:0),results.final?32:44,THEME.title,'center');
  results.summary.forEach((l,i)=>txt(l,cx,Math.min(50,VH*.09)+24+i*20,16,THEME.link,'center',false));
  const colW=two?Math.min(380,VW/2-30):Math.min(420,VW-40);
  const lx=two?cx-colW-14:cx-colW/2,y0=Math.min(84,VH*.15);
  const rowH=Math.min(34,(VH-y0-80)/Math.max(results.overall.length+1,6));
  txt('Overall',lx,y0+14,18,THEME.link,null,false);
  results.overall.forEach((c,i)=>{
    const y=y0+36+i*rowH;
    ctx.fillStyle=c.color;ctx.fillRect(lx,y-rowH*.62,6,rowH*.8);
    if(!identNone())drawBadge(lx+20,y-rowH*.22,rowH*.27,c);
    txt((i+1)+'.  '+c.label,lx+(identNone()?14:44),y,rowH*.62,'#fff');
    txt(curMode().resultText(c),lx+colW,y,rowH*.6,c.finished||c.score?'#fff':THEME.hint,'right');
  });
  if(results.classes.length){
    const rx=two?cx+14:lx;let y=two?y0+14:y0+36+results.overall.length*rowH+24;
    txt(results.multi?'By class (strongest first)':'Your level',rx,y,18,THEME.link,null,false);y+=rowH;
    for(const cl of results.classes){
      txt(LEVELS[cl.lv].name,rx,y,rowH*.62,THEME.title,null,false);y+=rowH*.9;
      cl.list.forEach((c,i)=>{
        if(!identNone())drawBadge(rx+16,y-rowH*.2,rowH*.26,c);
        txt((i+1)+'. '+c.label,rx+(identNone()?14:34),y,rowH*.58,'#fff',null,false);
        txt(curMode().resultText(c),rx+colW,y,rowH*.56,c.finished?'#fff':THEME.hint,'right',false);
        y+=rowH*.85;
      });
      y+=rowH*.2;
    }
  }
  if(results.n>1){   // Robot of the Month points for every robot
    const line=(results.final?'Final points: ':'Points after round '+results.round+': ')+results.board.map(t=>t.c.tag==='CPU'?t.c.label.replace('CPU ','C')+' '+t.v:t.c.tag+' '+t.v).join('   ');
    wrapLines(line,VW-40,16).forEach((l,i)=>txt(l,cx,VH-70+i*20,16,THEME.title,'center',false));
  }
  if(results.final){
    const w=results.board[0].c,bx=cx,by=VH*.9;
    txt('ROBOT OF THE MONTH',cx,Math.max(34,VH*.075),26,THEME.go,'center');
    txt(w.label,cx,Math.max(34,VH*.075)+26,22,w.color,'center');
  }
  const more=results.n>1&&results.round<results.n;
  txt(more?(IS_TOUCH?'Tap for next round':'OK = next round   ·   BACK = lobby'):(IS_TOUCH?'Tap for lobby':'OK / BACK = lobby'),cx,VH-24,22,THEME.go,'center');
}


function drawCapture(){
  ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(0,0,VW,VH);
  const cx=VW/2,sc=SCHEMES.find(x=>x.id===capture.sid),st=BIND_STEPS[capture.step];
  txt('REBIND KEYS',cx,VH*.25,44,THEME.title,'center');
  txt('Keyboard '+(SCHEMES.indexOf(sc)+1)+'  ('+sc.n+')',cx,VH*.25+34,18,THEME.link,'center',false);
  txt('Press the key for',cx,VH*.45,22,THEME.label,'center');
  txt(st[1].toUpperCase(),cx,VH*.45+60,64,THEME.text,'center');
  txt('step '+(capture.step+1)+' of '+BIND_STEPS.length+'   ·   Esc cancels',cx,VH*.45+100,15,THEME.hint,'center',false);
  if(capture.msg)txt(capture.msg,cx,VH*.45+136,18,THEME.bad,'center',false);
}

function padShape(x,y,w){
  const h=w*.62;ctx.beginPath();ctx.moveTo(x+w*.22,y);ctx.lineTo(x+w*.78,y);
  ctx.quadraticCurveTo(x+w*.9,y,x+w*.95,y+h*.5);ctx.quadraticCurveTo(x+w,y+h*.95,x+w*.86,y+h);ctx.quadraticCurveTo(x+w*.74,y+h*1.02,x+w*.66,y+h*.78);
  ctx.lineTo(x+w*.34,y+h*.78);ctx.quadraticCurveTo(x+w*.26,y+h*1.02,x+w*.14,y+h);ctx.quadraticCurveTo(x,y+h*.95,x+w*.05,y+h*.5);ctx.quadraticCurveTo(x+w*.1,y,x+w*.22,y);ctx.closePath();
}
