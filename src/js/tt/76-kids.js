/* ===== NEW TEAM GAMES FOR LITTLE ONES (v11): shared helpers =====
   Rules for every game in 77 to 85: nothing can be lost (a mistake only makes the next try easier), every robot is needed, one stick + one button,
   pictures instead of reading, and the helper robots can play every job. Games with FIXED jobs use newRoles(); games where the kids CHOOSE their job by
   standing on a pad (Sleepy Dragon Band, Whale Song, Animal Taxi) use kdLane() so that helper robots only take the pads no person stands on. */
const KD_PAL=['#ff6b6b','#ffd43b','#4dabf7','#51cf66','#cc5de8','#ff922b'];
const kdOn=(p,pad,r)=>dist(p.x,p.y,pad.x,pad.y)<=(r||95);
/* draw sprite i of picture kit k with its bottom-centre at (x,y) and the given HEIGHT (o.w = give the WIDTH instead, o.mid = centre it on (x,y), o.flip, o.rot, o.alpha); returns false when the art is missing so that the caller draws the code version */
const KS_TINT={};   // sprites drawn in white and grey are recoloured per player: one small canvas per sprite and colour
function ksTinted(k,i,r,col){const key=k+'|'+i+'|'+col;let t=KS_TINT[key];if(t)return t;const c=r.c;t=document.createElement('canvas');t.width=c[2];t.height=c[3];const g=t.getContext('2d');
  g.drawImage(r.im,c[0],c[1],c[2],c[3],0,0,c[2],c[3]);g.globalCompositeOperation='color';g.fillStyle=col;g.fillRect(0,0,c[2],c[3]);   // the hue and strength of the colour, keeping the shading of the grey
  g.globalCompositeOperation='multiply';g.globalAlpha=.55;g.fillRect(0,0,c[2],c[3]);   // and a little deeper so it does not look washed out
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(r.im,c[0],c[1],c[2],c[3],0,0,c[2],c[3]);return KS_TINT[key]=t;}
function ks(k,i,x,y,h,o){const r=HOST.kit(k,i);if(!r)return false;o=o||{};const c=r.c,s=o.w?o.w/c[2]:h/c[3],w=c[2]*s,hh=c[3]*s;ctx.save();if(o.alpha!==undefined)ctx.globalAlpha*=o.alpha;ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);if(o.flip)ctx.scale(-1,1);
  if(o.tint)ctx.drawImage(ksTinted(k,i,r,o.tint),-w/2,o.mid?-hh/2:-hh,w,hh);else ctx.drawImage(r.im,c[0],c[1],c[2],c[3],-w/2,o.mid?-hh/2:-hh,w,hh);ctx.restore();return true;}
/* a whole picture (bg_*), fitted over the screen; false while it is missing */
function kbg(k,x,y,w,h){const im=HOST.bg&&HOST.bg(k);if(!im)return false;ctx.drawImage(im,x||0,y||0,w||W,h||H);return true;}
function kdPad(x,y,r,col,label,lit){ctx.save();ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();if(lit){ctx.globalAlpha=.42;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.globalAlpha=1;}
  ctx.lineWidth=lit?10:6;ctx.strokeStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.restore();if(label)txt(label,x,y+r+24,17,'#fff');}
function kdBar(x,y,w,h,k,col){rrect(x,y,w,h,h/2,'rgba(14,22,48,.72)','rgba(255,255,255,.45)',2);if(k>0)rrect(x+2,y+2,Math.max(h-4,(w-4)*clamp(k,0,1)),h-4,(h-4)/2,col||'#7ee081');}
function kdBanner(s,col,w,cx,y){w=w||520;cx=cx||W/2;y=y||84;pgPanel(cx-w/2,y,w,52,(col||'#4dabf7')+'cc');txt(s,cx,y+37,28,'#fff');}
/* the pad a helper robot looks after: it keeps its pad unless somebody else covers it and another pad is free (the robot with the higher number moves) */
function kdLane(p,pads,r){r=r||95;const others=players.filter(q=>q!==p);
  const cover=k=>others.filter(q=>q.bot?q.kl===k:kdOn(q,pads[k],r)).length;
  if(p.kl===undefined||p.kl>=pads.length){let best=0;for(let k=1;k<pads.length;k++)if(cover(k)<cover(best))best=k;p.kl=best;return p.kl;}
  if(cover(p.kl)>0){const sh=others.filter(q=>(q.bot?q.kl:-1)===p.kl||(!q.bot&&kdOn(q,pads[p.kl],r)));const free=pads.map((_,k)=>k).find(k=>cover(k)===0);
    if(free!==undefined&&sh.every(q=>q.i<p.i))p.kl=free;}
  return p.kl;}
/* tiny animals for the taxi and the snowman park */
function kdAnimal(type,x,y,s,happy){if(ks('kit_animals',type+(happy?5:0),x,y+26*s,66*s))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#243050';ctx.lineWidth=2.4;
  const face=c=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,16,0,7);ctx.fill();ctx.stroke();},eyes=()=>{ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(-6,-2,2.6,0,7);ctx.arc(6,-2,2.6,0,7);ctx.fill();};
  if(type===0){ctx.fillStyle='#ffa94d';for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(d*6,-12);ctx.lineTo(d*15,-26);ctx.lineTo(d*16,-8);ctx.closePath();ctx.fill();ctx.stroke();}face('#ffa94d');eyes();ctx.fillStyle='#ff8fab';ctx.beginPath();ctx.arc(0,4,2.4,0,7);ctx.fill();}
  else if(type===1){ctx.fillStyle='#8a5a2b';for(const d of [-1,1]){ctx.beginPath();ctx.ellipse(d*16,-4,6,12,d*.3,0,7);ctx.fill();ctx.stroke();}face('#d9a066');eyes();ctx.fillStyle='#243050';ctx.beginPath();ctx.arc(0,4,3.2,0,7);ctx.fill();}
  else if(type===2){ctx.fillStyle='#fff';for(const d of [-1,1]){ctx.beginPath();ctx.ellipse(d*7,-24,5,14,d*.15,0,7);ctx.fill();ctx.stroke();}face('#fff');eyes();ctx.fillStyle='#ff8fab';ctx.beginPath();ctx.arc(0,4,2.4,0,7);ctx.fill();}
  else if(type===3){ctx.fillStyle='#8a5a2b';for(const d of [-1,1]){ctx.beginPath();ctx.arc(d*12,-12,7,0,7);ctx.fill();ctx.stroke();}face('#a9743d');eyes();ctx.fillStyle='#e8c99a';ctx.beginPath();ctx.ellipse(0,5,7,5,0,0,7);ctx.fill();ctx.stroke();}
  else{face('#ffe066');eyes();ctx.fillStyle='#ff922b';ctx.beginPath();ctx.ellipse(0,6,8,4.5,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe066';ctx.beginPath();ctx.arc(0,-17,5,0,7);ctx.fill();ctx.stroke();}
  ctx.restore();}
function kdSky(x,y,w,h,c1,c2){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);}
