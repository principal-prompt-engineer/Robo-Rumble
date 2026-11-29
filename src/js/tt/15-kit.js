/* ===== shared kit for the games: random roles, hand-overs, helper-robot toolkit, HUD + win screens ===== */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const near=(p,q)=>dist(p.x,p.y,q.x,q.y);
/* roles are drawn at random every time a game starts: roles[p.i] = 0,1 or 2 */
const newRoles=(n,k)=>{n=n||players.length;k=k||3;const l=[];while(l.length<n)l.push(...shuffle(Array.from({length:k},(_,i)=>i)));return shuffle(l.slice(0,n));};   // k jobs (default 3); 4 players with k=4: one each   // 3 players: one each; 4 to 6: the jobs are doubled up
const roleMates=(g,r)=>players.filter(q=>g.role(q)===r);
function nearestRole(g,p,r){const a=roleMates(g,r).filter(q=>q!==p);return a.sort((x,y)=>near(p,x)-near(p,y))[0]||p;}   // nearest OTHER player with that role (or yourself if there is none)
const rankOf=(g,p)=>roleMates(g,g.role(p)).indexOf(p);
function giveItem(a,b,icon){b.item=a.item;a.item=null;sfx('pass');burst((a.x+b.x)/2,(a.y+b.y)/2-40,12,{col:'#ffe066',speed:120,add:true});say(b,icon||'drop',1.2);}
/* hand an item on (or take one) with the single button: ok(giver,receiver) says who may give to whom. Works in both directions so nobody has to learn who presses. */
function handOver(p,ok,reach,icon){reach=reach||92;
  if(p.item){const m=players.filter(q=>q!==p&&!q.item&&ok(p,q)&&near(p,q)<=reach).sort((a,b)=>near(p,a)-near(p,b))[0];if(m){giveItem(p,m,icon);return true;}}
  else{const m=players.filter(q=>q!==p&&q.item&&ok(q,p)&&near(p,q)<=reach).sort((a,b)=>near(p,a)-near(p,b))[0];if(m){giveItem(m,p,icon);return true;}}
  return false;}
/* helper-robot toolkit: goto() steers, press() taps the button (with a short pause), hold() keeps it down */
function botKit(p,dt){const I={mx:0,my:0,act:false,pressed:false};p.bt=(p.bt||0)-dt;
  return {I,goto(x,y,stop){const d=dist(p.x,p.y,x,y);if(d<(stop||12))return true;I.mx=(x-p.x)/d;I.my=(y-p.y)/d;return false;},press(cd){if(p.bt<=0){I.pressed=true;p.bt=cd||.55;}},hold(){I.act=true;}};}
function hudPanel(title,total,doneN,itemFn){rrect(14,10,Math.max(260,total*34+30),58,16,'rgba(14,22,48,.78)','rgba(255,255,255,.25)',2);txt(title,24,30,13,'#bcd4ff','left');for(let i=0;i<total;i++)itemFn(34+i*34,50,i,i<doneN);}
function winOverlay(g,title,sub,y){const k=easeOut(Math.min(1,g.winT/.8));ctx.save();ctx.globalAlpha=k*.4;ctx.fillStyle='#0b1530';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.translate(W/2,y||250);ctx.scale(.6+.4*k,.6+.4*k);txt(title,0,0,Math.min(84,1300/Math.max(8,title.length)*1.5),'#ffd23f');txt(sub,0,52,34,'#fff');if(g.winT>1.8)txt('press your button to go back',0,98,22,'#bcd4ff');ctx.restore();}
function tipBar(g,s,secs){g.tipText=s;secs=secs||18;if(g.t<secs&&!g.won){ctx.save();ctx.globalAlpha=Math.min(1,(secs-g.t)/2);ctx.font='900 16px '+FONT;const tw=ctx.measureText(s).width,sz=Math.min(16,16*(W-80)/Math.max(1,tw)),w=Math.min(W-30,Math.max(760,tw*sz/16+44));rrect(W/2-w/2,H-62,w,46,18,'rgba(14,22,48,.78)');txt(s,W/2,H-33,sz,'#fff');ctx.restore();}}   // the panel grows (and the text shrinks if needed) so long hints stay inside it
function winTick(g,dt){if(!g.won)return;g.winT+=dt;if(Math.random()<dt*14)confetti(rnd(100,W-100),-10,2);if(g.winT>1.8&&players.some(p=>p.in.pressed&&!p.bot))g.done=true;if(g.winT>16)g.done=true;}
function winNow(g){if(g.won)return;g.won=true;g.winT=0;sfx('win');confetti(W/2,100,60);}
function treeAt(g,x,y,s){g.fillStyle='rgba(10,40,20,.2)';g.beginPath();g.ellipse(x+8*s,y+6*s,22*s,9*s,0,0,7);g.fill();g.fillStyle='#7a5230';g.fillRect(x-3*s,y-6*s,6*s,14*s);for(const [c,dx,dy,r] of [['#2f8f4e',0,-22,19],['#3fa95c',-8,-32,15],['#4fbf6a',8,-30,14],['#68d27d',0,-40,12]]){g.fillStyle=c;g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();}}
function layerOf(fn){const L=document.createElement('canvas');L.width=W;L.height=H;fn(L.getContext('2d'),mulberry(5));return L;}
function grassLayer(g,rng,c1,c2,from){const gr=g.createLinearGradient(0,from||0,0,H);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,from||0,W,H);for(let i=0;i<1100;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.07)':'rgba(10,70,30,.09)';g.fillRect(rng()*W,(from||0)+rng()*(H-(from||0)),rng()*4+1,rng()*2+1);}}
function zoneRect(g,z,col,label){g.fillStyle=col+'26';g.fillRect(z[0],z[1],z[2]-z[0],z[3]-z[1]);g.setLineDash([14,10]);g.strokeStyle=col;g.lineWidth=4;g.strokeRect(z[0]+2,z[1]+2,z[2]-z[0]-4,z[3]-z[1]-4);g.setLineDash([]);}
function roleTag(z,col,label){const cx=(z[0]+z[2])/2;rrect(cx-70,z[1]-30,140,28,14,col,'rgba(18,24,52,.85)',3);txt(label,cx,z[1]-10,16,'#fff');}
function padAt(g,x,y,c1,c2){g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x,y,48,0,7);g.fill();g.lineWidth=7;g.strokeStyle=c1;g.beginPath();g.arc(x,y,48,Math.PI/2,Math.PI*1.5);g.stroke();g.strokeStyle=c2;g.beginPath();g.arc(x,y,48,-Math.PI/2,Math.PI/2);g.stroke();}
function ring(x,y,r,k,col){ctx.save();ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=8;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.strokeStyle=col||'#ffd23f';ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke();ctx.restore();}
