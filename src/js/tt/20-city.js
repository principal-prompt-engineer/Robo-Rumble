/* ===== Procedural top-down city. Every building is its own object: city.buildings[i] / city.byId['B07'] =====
   {id,kind,x,y,w,h (footprint), ht (visual height), style, pal, fire (0..3), damage (0..1), ...} so any future feature can target one building. */
const PAL=[{wall:'#f4d9a8',roof:'#d9714f'},{wall:'#cfe3f5',roof:'#5a7fb8'},{wall:'#f6c9d4',roof:'#9b6fb3'},{wall:'#d5ecc2',roof:'#4f9a6b'},{wall:'#f7e3a1',roof:'#c98b3f'},{wall:'#e4d8f2',roof:'#6a6fc2'},{wall:'#ffd9c2',roof:'#6aa3b8'}];
const CELL=16,GW=W/CELL,GH=H/CELL;
function genCity(seed){
  const rng=mulberry(seed),r=(a,b)=>a+rng()*(b-a),R=46,cols=5,rows=3,BW=(W-(cols+1)*R)/cols,BH=(H-(rows+1)*R)/rows;
  const city={seed,R,cols,rows,BW,BH,blocks:[],buildings:[],byId:{},trees:[],sources:[],cars:[],colX:[],rowY:[],station:null,truck:null};
  for(let c=0;c<=cols;c++)city.colX.push(R/2+c*(BW+R));for(let q=0;q<=rows;q++)city.rowY.push(R/2+q*(BH+R));
  const types=Array(cols*rows).fill('houses'),idx=(c,q)=>q*cols+c,free=()=>{let i;do{i=Math.floor(rng()*types.length);}while(types[i]!=='houses');return i;};
  types[idx(1+Math.floor(rng()*(cols-2)),1)]='park';
  let i2=free();types[i2]='park';types[free()]='station';types[free()]='towers';types[free()]='towers';
  let n=0;
  for(let q=0;q<rows;q++)for(let c=0;c<cols;c++){
    const bx=R+c*(BW+R),by=R+q*(BH+R),type=types[idx(c,q)],blk={c,q,x:bx,y:by,w:BW,h:BH,type};city.blocks.push(blk);
    if(type==='park'){
      const cx=bx+BW/2,cy=by+BH/2;city.sources.push({type:'fountain',x:cx,y:cy,r:26,id:'F'+city.sources.length});
      let tries=0;while(blk.trees===undefined||blk.trees.length<8&&tries<60){blk.trees=blk.trees||[];tries++;const tx=bx+r(22,BW-22),ty=by+r(26,BH-14);if(dist(tx,ty,cx,cy)<62)continue;if(Math.abs(tx-cx)<14||Math.abs(ty-cy)<14)continue;if(blk.trees.some(t=>dist(t.x,t.y,tx,ty)<34))continue;blk.trees.push({x:tx,y:ty,s:r(.85,1.2),ph:r(0,6)});}
      blk.trees.forEach(t=>city.trees.push(t));continue;
    }
    const ix=bx+8,iy=by+8,iw=BW-16,ih=BH-16,lots=[];
    (function sp(x,y,w,h,d){const cut=(w>112&&(h<=104||rng()<.5))?'v':(h>104?'h':null);if(d>=2||!cut||(d>0&&rng()<.22)){lots.push([x,y,w,h]);return;}if(cut==='v'){const k=r(.42,.58)*w;sp(x,y,k,h,d+1);sp(x+k,y,w-k,h,d+1);}else{const k=r(.42,.58)*h;sp(x,y,w,k,d+1);sp(x,y+k,w,h-k,d+1);}})(ix,iy,iw,ih,0);
    let stationLot=-1;if(type==='station'){let best=0;lots.forEach((l,i)=>{if(l[2]*l[3]>best){best=l[2]*l[3];stationLot=i;}});}
    lots.forEach((l,i)=>{
      const m=r(5,10),x=l[0]+m,y=l[1]+m,w=l[2]-2*m,h=l[3]-2*m;if(w<46||h<40)return;
      const isSt=i===stationLot,ht=isSt?26:clamp(12+w*h/620+r(0,9)+(type==='towers'?12:0),12,type==='towers'?46:34);
      const b={id:'B'+String(++n).padStart(2,'0'),kind:isSt?'station':(type==='towers'?'tower':'house'),x,y,w,h,ht,style:Math.floor(rng()*5),pal:Math.floor(rng()*PAL.length),fire:0,damage:0,ph:r(0,6),seed:Math.floor(rng()*1e6),cheer:0};
      city.buildings.push(b);city.byId[b.id]=b;if(isSt){city.station=b;}
    });
    if(type!=='station'){[[bx+10,by+10],[bx+BW-10,by+10],[bx+10,by+BH-10],[bx+BW-10,by+BH-10]].forEach(p=>{if(rng()<.5&&!city.buildings.some(b=>p[0]>b.x-6&&p[0]<b.x+b.w+6&&p[1]>b.y-b.ht-6&&p[1]<b.y+b.h+6))city.trees.push({x:p[0],y:p[1],s:r(.6,.85),ph:r(0,6)});});}
  }
  // hydrants at some interior intersections
  const ints=[];for(let c=1;c<cols;c++)for(let q=1;q<rows;q++)ints.push([c,q]);
  for(let k=0;k<4&&ints.length;k++){const [c,q]=ints.splice(Math.floor(rng()*ints.length),1)[0];city.sources.push({type:'hydrant',x:city.colX[c]+R*.62,y:city.rowY[q]+R*.62,r:12,id:'H'+k});}
  if(city.station){const s=city.station;city.truck={x:s.x+s.w*.5,y:s.y+s.h+22};}
  // ambient cars
  const CC=['#ffd23f','#5bc0eb','#9bc53d','#fa7921','#c77dff','#f4f1de','#ff6f91'];
  for(let k=0;k<7;k++){const horiz=k%3!==2,line=horiz?city.rowY[1+Math.floor(rng()*(rows-1))]:city.colX[1+Math.floor(rng()*(cols-1))],dir=rng()<.5?1:-1;city.cars.push({horiz,lane:line+dir*(horiz?9:9)*(horiz?1:1),dir,pos:r(0,horiz?W:H),sp:r(40,72),col:CC[k%CC.length]});}
  // navigation grid for helper robots (cells blocked by buildings / fountains)
  city.blocked=new Uint8Array(GW*GH);
  const blockRect=(x0,y0,x1,y1)=>{for(let gy=Math.max(0,Math.floor(y0/CELL));gy<=Math.min(GH-1,Math.floor(y1/CELL));gy++)for(let gx=Math.max(0,Math.floor(x0/CELL));gx<=Math.min(GW-1,Math.floor(x1/CELL));gx++)city.blocked[gy*GW+gx]=1;};
  city.buildings.forEach(b=>blockRect(b.x-15,b.y-15,b.x+b.w+15,b.y+b.h+15));city.sources.filter(s=>s.type==='fountain').forEach(s=>blockRect(s.x-s.r-12,s.y-s.r-12,s.x+s.r+12,s.y+s.r+12));
  city.layer=renderCityLayer(city);
  return city;
}
/* breadth-first path over the nav grid: returns [{x,y}...] */
function navPath(city,x0,y0,x1,y1){
  const cell=(x,y)=>clamp(Math.floor(y/CELL),0,GH-1)*GW+clamp(Math.floor(x/CELL),0,GW-1),B=city.blocked;
  let s=cell(x0,y0),t=cell(x1,y1);
  const nearFree=c=>{if(!B[c])return c;for(let rad=1;rad<8;rad++)for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const gx=(c%GW)+dx,gy=Math.floor(c/GW)+dy;if(gx<0||gy<0||gx>=GW||gy>=GH)continue;const k=gy*GW+gx;if(!B[k])return k;}return c;};
  s=nearFree(s);t=nearFree(t);const prev=new Int32Array(GW*GH).fill(-1),q=[s];prev[s]=s;
  for(let h=0;h<q.length;h++){const c=q[h];if(c===t)break;const gx=c%GW,gy=(c-gx)/GW;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=gx+dx,ny=gy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const k=ny*GW+nx;if(prev[k]>=0||B[k])continue;if(dx&&dy&&(B[gy*GW+nx]||B[ny*GW+gx]))continue;prev[k]=c;q.push(k);}}
  if(prev[t]<0)return [{x:x1,y:y1}];
  const out=[];for(let c=t;c!==s;c=prev[c])out.push({x:(c%GW)*CELL+CELL/2,y:Math.floor(c/GW)*CELL+CELL/2});out.reverse();
  // thin out straight stretches
  return out.filter((p,i)=>i%2===1||i===out.length-1);
}
/* ---------- the static ground: grass, roads, markings, sidewalks, parks, soft shadows ---------- */
function renderCityLayer(city){
  const L=document.createElement('canvas');L.width=W;L.height=H;const g=L.getContext('2d'),rng=mulberry(city.seed^99),R=city.R;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#7fcc6e');gr.addColorStop(1,'#6cbf64');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='#424c68';g.fillRect(0,0,W,H);
  for(let i=0;i<1400;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';g.fillRect(rng()*W,rng()*H,rng()*3+1,rng()*2+1);}
  const rrg=(x,y,w,h,rad)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,rad):g.rect(x,y,w,h);};
  for(const b of city.blocks){
    g.fillStyle='#b9c2d4';rrg(b.x-4,b.y-4,b.w+8,b.h+8,16);g.fill();                      // curb
    g.fillStyle='#ece6d4';rrg(b.x,b.y,b.w,b.h,13);g.fill();                              // sidewalk
    if(b.type==='park'){g.fillStyle='#7fd072';rrg(b.x+7,b.y+7,b.w-14,b.h-14,9);g.fill();
      for(let i=0;i<40;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.08)':'rgba(20,80,30,.1)';g.beginPath();g.ellipse(b.x+10+rng()*(b.w-20),b.y+10+rng()*(b.h-20),rng()*9+3,rng()*4+2,0,0,7);g.fill();}
      g.fillStyle='#ecdcae';g.fillRect(b.x+b.w/2-8,b.y+7,16,b.h-14);g.fillRect(b.x+7,b.y+b.h/2-8,b.w-14,16);          // paths
      g.fillStyle='#e4d29a';g.beginPath();g.arc(b.x+b.w/2,b.y+b.h/2,50,0,7);g.fill();
      for(let i=0;i<26;i++){const fx_=b.x+14+rng()*(b.w-28),fy_=b.y+14+rng()*(b.h-28);if(Math.abs(fx_-b.x-b.w/2)<14||Math.abs(fy_-b.y-b.h/2)<14)continue;g.fillStyle=['#ff9ec4','#fff','#ffe066','#c3a6ff'][i%4];g.beginPath();g.arc(fx_,fy_,2.2,0,7);g.fill();}
    }else{g.fillStyle='#9fd786';rrg(b.x+7,b.y+7,b.w-14,b.h-14,9);g.fill();for(let i=0;i<24;i++){g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.ellipse(b.x+10+rng()*(b.w-20),b.y+10+rng()*(b.h-20),rng()*8+3,rng()*3+2,0,0,7);g.fill();}}
  }
  // lane markings (dashes) and crosswalks
  g.fillStyle='#f4e8b8';
  for(const y of city.rowY)for(let x=0;x<W;x+=34){const nearInt=city.colX.some(cx=>Math.abs(x+9-cx)<R*.95);if(!nearInt)g.fillRect(x,y-1.5,18,3);}
  for(const x of city.colX)for(let y=0;y<H;y+=34){const nearInt=city.rowY.some(cy=>Math.abs(y+9-cy)<R*.95);if(!nearInt)g.fillRect(x-1.5,y,3,18);}
  g.fillStyle='rgba(255,255,255,.82)';
  for(const cx of city.colX)for(const cy of city.rowY){for(let k=-3;k<=3;k++){g.fillRect(cx+k*6-2,cy-R*.5-12,4,9);g.fillRect(cx+k*6-2,cy+R*.5+3,4,9);g.fillRect(cx-R*.5-12,cy+k*6-2,9,4);g.fillRect(cx+R*.5+3,cy+k*6-2,9,4);}}
  // soft building shadows (light from the top-left)
  for(const b of city.buildings){const dx=b.ht*.7,dy=b.ht*.5;g.fillStyle='rgba(18,34,60,.24)';g.beginPath();g.moveTo(b.x,b.y+b.h);g.lineTo(b.x+dx,b.y+b.h+dy);g.lineTo(b.x+b.w+dx,b.y+b.h+dy);g.lineTo(b.x+b.w+dx,b.y+dy);g.lineTo(b.x+b.w,b.y);g.lineTo(b.x+b.w,b.y+b.h);g.closePath();g.fill();}
  return L;
}
/* ---------- buildings: wall + roof, several roof styles, windows, soot ---------- */
function drawBuilding(b,t){
  const pal=PAL[b.pal],rx=b.x,ry=b.y-b.ht,w=b.w,h=b.h,burn=b.fire>0;
  // front wall
  const wy=ry+h,wg=ctx.createLinearGradient(0,wy,0,wy+b.ht);wg.addColorStop(0,shade(pal.wall,.88));wg.addColorStop(1,shade(pal.wall,.7));
  ctx.fillStyle=wg;ctx.fillRect(rx,wy,w,b.ht);
  ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(rx,wy,w,2);ctx.fillStyle='rgba(20,30,60,.22)';ctx.fillRect(rx,wy+b.ht-3,w,3);
  const rowsW=Math.max(1,Math.floor((b.ht-6)/12)),colsW=Math.max(2,Math.floor(w/22));
  for(let rI=0;rI<rowsW;rI++)for(let cI=0;cI<colsW;cI++){const wx=rx+(cI+.5)*w/colsW-5,wyy=wy+4+rI*12;if(b.kind==='station'&&rI===rowsW-1&&cI>0&&cI<colsW-1)continue;
    const lit=burn?(.5+.5*Math.sin(t*9+cI+rI)):((b.seed+cI*7+rI*3)%5===0?1:0);ctx.fillStyle=burn?'rgba(255,170,60,'+(.55+.4*lit)+')':(lit?'#ffe9a8':'#8fb7d9');ctx.fillRect(wx,wyy,10,8);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(wx,wyy,10,2.5);ctx.strokeStyle='rgba(30,40,70,.5)';ctx.lineWidth=1;ctx.strokeRect(wx,wyy,10,8);}
  if(b.kind==='station'){for(let k=0;k<2;k++){const dx=rx+w*(.28+k*.34);ctx.fillStyle='#e9eef7';ctx.fillRect(dx,wy+b.ht-14,w*.22,14);ctx.strokeStyle='#6b7a99';ctx.lineWidth=1;for(let s=0;s<4;s++){ctx.beginPath();ctx.moveTo(dx,wy+b.ht-14+s*3.5);ctx.lineTo(dx+w*.22,wy+b.ht-14+s*3.5);ctx.stroke();}}}
  else if(b.ht>=15){ctx.fillStyle='#7a4f35';ctx.fillRect(rx+w/2-5,wy+b.ht-12,10,12);ctx.fillStyle='#ffd36b';ctx.fillRect(rx+w/2+2,wy+b.ht-6,2,2);}
  // roof
  const rg=ctx.createLinearGradient(rx,ry,rx+w,ry+h);const roofC=b.kind==='station'?'#c8d2e4':pal.roof;rg.addColorStop(0,shade(roofC,1.12));rg.addColorStop(1,shade(roofC,.86));
  ctx.fillStyle=rg;rr(rx,ry,w,h,4);ctx.fill();ctx.strokeStyle=shade(roofC,.55);ctx.lineWidth=2;ctx.stroke();
  const st=b.kind==='station'?9:b.style;
  ctx.save();rr(rx,ry,w,h,4);ctx.clip();
  if(st===0||st===1){ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(rx,ry,w,h/2);ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(rx,ry+h/2);ctx.lineTo(rx+w,ry+h/2);ctx.stroke();ctx.strokeStyle='rgba(0,0,0,.1)';ctx.lineWidth=1;for(let yy=ry+6;yy<ry+h;yy+=7){ctx.beginPath();ctx.moveTo(rx,yy);ctx.lineTo(rx+w,yy);ctx.stroke();}}
  else if(st===2){ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx+w,ry);ctx.lineTo(rx+w/2,ry+h/2);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.moveTo(rx,ry+h);ctx.lineTo(rx+w,ry+h);ctx.lineTo(rx+w/2,ry+h/2);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx+w/2,ry+h/2);ctx.lineTo(rx+w,ry);ctx.moveTo(rx,ry+h);ctx.lineTo(rx+w/2,ry+h/2);ctx.lineTo(rx+w,ry+h);ctx.stroke();}
  else if(st===3){ctx.fillStyle='#8fd16f';ctx.fillRect(rx+5,ry+5,w-10,h-10);for(let k=0;k<7;k++){ctx.fillStyle=['#ff9ec4','#fff','#ffe066'][k%3];ctx.beginPath();ctx.arc(rx+10+((b.seed*(k+3))%Math.max(8,w-20)),ry+10+((b.seed*(k+7))%Math.max(8,h-20)),2.4,0,7);ctx.fill();}}
  else if(st===4){ctx.fillStyle='#27406e';for(let px=rx+6;px<rx+w-12;px+=17)for(let py=ry+6;py<ry+h-10;py+=12){ctx.fillRect(px,py,14,9);ctx.fillStyle='rgba(120,190,255,.5)';ctx.fillRect(px,py,14,2.5);ctx.fillStyle='#27406e';}}
  else if(st===9){ctx.fillStyle='#e9eef7';ctx.fillRect(rx+w*.1,ry+h*.35,w*.8,h*.3);ctx.strokeStyle='#a33';ctx.lineWidth=3;ctx.strokeRect(rx+w*.1,ry+h*.35,w*.8,h*.3);ctx.fillStyle='#ff4d4d';ctx.beginPath();ctx.arc(rx+w/2,ry+h/2,9,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(rx+w/2-2,ry+h/2-6,4,12);ctx.fillRect(rx+w/2-6,ry+h/2-2,12,4);}
  if(b.kind!=='station'&&(st<=1||st===4)&&w>60){ctx.fillStyle='#d9dde6';ctx.fillRect(rx+w-26,ry+8,16,12);ctx.fillStyle='#8993a8';ctx.beginPath();ctx.arc(rx+w-18,ry+14,4,0,7);ctx.fill();}
  if(b.damage>0.02){const sg=ctx.createRadialGradient(rx+w/2,ry+h/2,4,rx+w/2,ry+h/2,Math.max(w,h)*.7);sg.addColorStop(0,'rgba(30,24,28,'+b.damage*.75+')');sg.addColorStop(1,'rgba(30,24,28,'+b.damage*.25+')');ctx.fillStyle=sg;ctx.fillRect(rx,ry,w,h);}
  if(b.cheer>0){ctx.fillStyle='rgba(255,255,255,'+b.cheer*.5+')';ctx.fillRect(rx,ry,w,h);}
  ctx.restore();
}
function drawTree(tr,t){const sw=Math.sin(t*1.4+tr.ph)*1.2,s=tr.s,x=tr.x,y=tr.y;shadowEll(x+8*s,y+6*s,17*s,8*s,.22);ctx.fillStyle='#7a5230';ctx.fillRect(x-2.5*s,y-4*s,5*s,10*s);
  const L=[['#2f8f4e',0,-18,17],['#3fa95c',-6,-26,14],['#4fbf6a',6,-24,13],['#68d27d',-1,-33,11]];for(const l of L){ctx.fillStyle=l[0];ctx.beginPath();ctx.arc(x+(l[1]+sw*(l[2]<-25?1:.4))*s,y+l[2]*s,l[3]*s,0,7);ctx.fill();}
  ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.arc(x-5*s+sw,y-31*s,5*s,0,7);ctx.fill();}
function drawSource(s,t,hot){
  if(s.type==='hydrant'){shadowEll(s.x+3,s.y+4,10,5,.25);ctx.fillStyle='#2f86d6';ctx.strokeStyle='#17324f';ctx.lineWidth=2.2;rr(s.x-7,s.y-16,14,22,5);ctx.fill();ctx.stroke();ctx.fillStyle='#5db4ff';ctx.fillRect(s.x-9,s.y-8,18,5);ctx.strokeRect(s.x-9,s.y-8,18,5);ctx.fillStyle='#d7e6f5';ctx.beginPath();ctx.arc(s.x,s.y-17,7,Math.PI,0);ctx.fill();ctx.stroke();}
  else{shadowEll(s.x+4,s.y+6,34,16,.22);ctx.fillStyle='#cfd8e6';ctx.strokeStyle='#5f6f8e';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(s.x,s.y,32,23,0,0,7);ctx.fill();ctx.stroke();const wg=ctx.createRadialGradient(s.x-6,s.y-5,2,s.x,s.y,26);wg.addColorStop(0,'#9be3ff');wg.addColorStop(1,'#3aa7e8');ctx.fillStyle=wg;ctx.beginPath();ctx.ellipse(s.x,s.y,26,18,0,0,7);ctx.fill();
    for(let k=0;k<3;k++){ctx.strokeStyle='rgba(255,255,255,'+(.6-k*.15)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(s.x,s.y,5+((t*14+k*8)%22),3+((t*10+k*6)%15),0,0,7);ctx.stroke();}
    ctx.fillStyle='#b7c2d6';ctx.fillRect(s.x-4,s.y-20,8,16);for(let k=0;k<6;k++){const a=-Math.PI/2+(k-2.5)*.28,p=((t*1.5+k*.17)%1);ctx.fillStyle='rgba(190,235,255,'+(1-p)+')';ctx.beginPath();ctx.arc(s.x+Math.cos(a)*p*26,s.y-22+Math.sin(a)*p*20+p*p*30,2.5,0,7);ctx.fill();}}
  const bob=Math.sin(t*4+s.x)*3;Icons.drop(s.x,s.y-(s.type==='hydrant'?34:38)+bob,hot?12:9);
}
function drawCar(c,t){const x=c.horiz?c.pos:c.lane,y=c.horiz?c.lane:c.pos,ang=c.horiz?(c.dir>0?0:Math.PI):(c.dir>0?Math.PI/2:-Math.PI/2);ctx.save();ctx.translate(x,y);ctx.rotate(ang);shadowEll(2,3,17,8,.25);ctx.fillStyle=c.col;ctx.strokeStyle='rgba(20,28,50,.8)';ctx.lineWidth=2;rr(-16,-8,32,16,6);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(20,30,55,.75)';rr(-4,-6,12,12,3);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-14,-6,8,2.5);ctx.fillStyle='#fff7c2';ctx.fillRect(14,-6,2.5,3);ctx.fillRect(14,3,2.5,3);ctx.restore();}
function drawTruck(tr,t,alarm){const x=tr.x,y=tr.y;ctx.save();ctx.translate(x,y);shadowEll(4,12,44,10,.25);ctx.fillStyle='#e03a3e';ctx.strokeStyle='#4a1519';ctx.lineWidth=2.5;rr(-44,-14,64,28,8);ctx.fill();ctx.stroke();ctx.fillStyle='#f35b5e';rr(20,-14,26,28,8);ctx.fill();ctx.stroke();ctx.fillStyle='#bfe6ff';rr(32,-9,11,18,3);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(-40,-3,58,5);ctx.strokeStyle='#cfd6e3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-38,-9);ctx.lineTo(10,-9);ctx.moveTo(-38,9);ctx.lineTo(10,9);ctx.stroke();ctx.lineWidth=2;for(let k=0;k<7;k++){ctx.beginPath();ctx.moveTo(-34+k*7,-9);ctx.lineTo(-34+k*7,9);ctx.stroke();}
  const on=alarm&&Math.floor(t*5)%2===0;ctx.fillStyle=on?'#4cc9ff':'#3b6a8a';ctx.fillRect(24,-17,6,5);ctx.fillStyle=on?'#8a2a2a':'#ff4d4d';ctx.fillRect(34,-17,6,5);if(on)glow(30,-14,26,'#8fd8ff',.6);ctx.restore();}
