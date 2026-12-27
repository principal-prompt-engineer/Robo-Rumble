/* ===== the robot friends (Robo Rumble's sprite sheet, recoloured per player) + simple accessories ===== */
/* the robot sheet and its recolour are Robo Rumble's (HOST.sheet), so the sprite sheet is embedded and recoloured once. Pose names are the shared ones. */
const robotSheet=hex=>HOST.sheet(hex);
/* draw a robot standing with its feet at (x,by); h = standing height in px; face = 1 right / -1 left */
function drawBot(p,x,by,h,pose,face,o){
  o=o||{};const sh=robotSheet(p.color),s=h/84;
  shadowEll(x,by+2,h*.34,h*.1,.3);
  if(sh){const PF=HOST.poses(),pf=PF[pose]||PF.idle,n=pf.f.length,fi=pf.f[Math.floor(animClock*pf.fps+p.i*1.7)%n],sx=(fi%8)*128,sy=pf.row*128;
    ctx.save();ctx.translate(x,by);ctx.scale((face<0?-1:1)*(o.squash||1),o.squash?1/(o.squash):1);ctx.drawImage(sh,sx,sy,128,128,-64*s,-120*s+(o.bob||0),128*s,128*s);ctx.restore();}
  else{ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x,by-h*.5,h*.4,0,7);ctx.fill();}
  const headY=by-h*.97+(o.bob||0);
  if(o.hat==='helmet'){ctx.save();ctx.translate(x,headY+h*.06);ctx.fillStyle='#ffd23f';ctx.strokeStyle='#334';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,0,h*.27,h*.17,0,Math.PI,0);ctx.fill();ctx.stroke();rrect(-h*.34,-1,h*.68,h*.06,3,'#e8a600','#334',2);ctx.fillStyle=p.color;ctx.fillRect(-h*.05,-h*.15,h*.1,h*.15);ctx.restore();}
  if(o.hat==='hardhat'){ctx.save();ctx.translate(x,headY+h*.06);ctx.fillStyle='#ffb02e';ctx.strokeStyle='#334';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,0,h*.25,h*.16,0,Math.PI,0);ctx.fill();ctx.stroke();rrect(-h*.31,-1,h*.62,h*.06,3,'#ffd36b','#334',2);ctx.restore();}
  if(o.hat==='sunhat'){ctx.save();ctx.translate(x,headY+h*.07);ctx.fillStyle='#ffe28a';ctx.strokeStyle='#334';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,0,h*.4,h*.09,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(0,-h*.05,h*.2,h*.12,0,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillStyle=p.color;ctx.fillRect(-h*.2,-h*.06,h*.4,h*.05);ctx.restore();}
}
/* name flag + role tag above a player */
function drawTag(p,x,y,label,sub){const n=p.slot!=null?p.slot:p.i;label='●■▲◆★⬢✚●'[n%8]+(n+1)+' '+label;ctx.save();ctx.font='900 15px '+FONT;const w=Math.max(46,ctx.measureText(label).width+22);rrect(x-w/2,y-18,w,24,12,p.color,'rgba(18,24,52,.9)',2.5);txt(label,x,y,15,'#fff');if(sub)txt(sub,x,y+19,12,'#fff');ctx.restore();}
function drawBucket(x,y,s,full,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='#8a97ad';ctx.strokeStyle='#2a3350';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-11*s,-8*s);ctx.lineTo(11*s,-8*s);ctx.lineTo(8*s,9*s);ctx.lineTo(-8*s,9*s);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#5d6a85';ctx.beginPath();ctx.arc(0,-8*s,11*s,Math.PI,0);ctx.stroke();
  if(full){ctx.fillStyle='#38b6ff';ctx.beginPath();ctx.ellipse(0,-8*s+Math.sin((t||0)*6)*.8,10*s,3.2*s,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(-3*s,-8.5*s,3*s,1*s,0,0,7);ctx.fill();}ctx.restore();}
