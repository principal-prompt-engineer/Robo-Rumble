/* ===== TEAM TIME inside Robo Rumble: shared engine (namespace TT). One stick + ONE big button each.
   Differences from the standalone Team Time: no own canvas / resize / keyboard / gamepad / audio context. The canvas context, the robot sheet, the
   sound output and the players' inputs all come from Robo Rumble through HOST (see tt/_host.js). `ctx` is a let so the bridge can point it at an
   off-screen canvas (level pictures). ===== */
const W=1280,H=720;let ctx=HOST.ctx;
const COLORS=HOST.colors,CNAMES=['Red','Blue','Yellow','Green','Orange','Purple'];   // CNAMES is refilled at every start with the colour names of the players in play
let animClock=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeOut=t=>1-Math.pow(1-t,3);
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

/* ---------- drawing helpers ---------- */
const FONT='"Trebuchet MS","Segoe UI",system-ui,sans-serif';
function txt(s,x,y,size,col,al,sc){ctx.font='900 '+size+'px '+FONT;ctx.textAlign=al||'center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size/5);ctx.strokeStyle=sc||'rgba(18,24,52,.9)';ctx.strokeText(s,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(s,x,y);}
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}}
function rrect(x,y,w,h,r,fill,stroke,lw){rr(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||2;ctx.stroke();}}
function shadowEll(x,y,rx,ry,a){ctx.fillStyle='rgba(10,18,40,'+(a===undefined?.28:a)+')';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();}
function glow(x,y,r,col,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');ctx.save();ctx.globalAlpha=a===undefined?1:a;ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();}
function star(x,y,r,rot,fill,stroke){ctx.beginPath();for(let k=0;k<10;k++){const a=rot-Math.PI/2+k*Math.PI/5,rr_=k%2?r*.45:r;const px=x+Math.cos(a)*rr_,py=y+Math.sin(a)*rr_;k?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=c=>clamp(Math.round(c*k),0,255);return '#'+[f(n>>16),f((n>>8)&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function mix(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),f=(x,y)=>Math.round(lerp(x,y,t));return '#'+[f(A>>16,B>>16),f((A>>8)&255,(B>>8)&255),f(A&255,B&255)].map(v=>v.toString(16).padStart(2,'0')).join('');}

/* ---------- particles (all games share them) ---------- */
const FX=[];
function fx(o){FX.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,life:1,age:0,size:4,col:'#fff',k:'dot',rot:0,vr:0,grow:0,drag:0,add:false},o));}
function fxUpdate(dt){for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.age+=dt;if(p.age>=p.life){FX.splice(i,1);continue;}p.vy+=p.g*dt;if(p.drag){const d=Math.max(0,1-p.drag*dt);p.vx*=d;p.vy*=d;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.size+=p.grow*dt;}}
function fxDraw(){for(const p of FX){const t=p.age/p.life,a=Math.max(0,p.k==='ring'?1-t:p.fade===undefined?1-t:p.fade);ctx.save();ctx.globalAlpha=clamp(a,0,1);if(p.add)ctx.globalCompositeOperation='lighter';
  if(p.k==='dot'){ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.1,p.size),0,7);ctx.fill();}
  else if(p.k==='smoke'){const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size);g.addColorStop(0,p.col);g.addColorStop(1,'rgba(90,96,112,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill();}
  else if(p.k==='ring'){ctx.strokeStyle=p.col;ctx.lineWidth=Math.max(1,4*(1-t));ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.stroke();}
  else if(p.k==='conf'){ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(1,Math.abs(Math.cos(p.age*6+p.rot)));ctx.fillStyle=p.col;ctx.fillRect(-p.size,-p.size*.5,p.size*2,p.size);}
  else if(p.k==='star'){star(p.x,p.y,p.size,p.rot,p.col);}
  else if(p.k==='text'){txt(p.text,p.x,p.y,p.size,p.col);}
  ctx.restore();}}
const burst=(x,y,n,o)=>{for(let i=0;i<n;i++){const a=Math.random()*7,s=rnd(40,(o&&o.speed)||200);fx(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,g:300,life:rnd(.4,.9),size:rnd(2,5),col:'#fff'},o||{}));}};
const confetti=(x,y,n)=>{const C=['#ffc93c','#2a9df4','#7ee081','#ff8fab','#b388ff','#fff'];for(let i=0;i<n;i++)fx({k:'conf',x:x+rnd(-80,80),y,vx:rnd(-200,200),vy:rnd(-520,-180),g:380,life:rnd(1.8,3.2),size:rnd(4,8),col:C[i%C.length],rot:rnd(0,6),vr:rnd(-6,6),drag:.6});};
const popText=(s,x,y,col,size)=>fx({k:'text',text:s,x,y,vy:-46,life:1.1,size:size||26,col:col||'#fff'});

/* ---------- sound: soft synth through Robo Rumble's audio context (HOST.ac) and its Sound setting (HOST.muted) ---------- */
function tone(f,d,type,v,delay,slide){const AC=HOST.ac();if(!AC)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.1,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05);}
function noise(d,v,fl){const AC=HOST.ac();if(!AC)return;const n=Math.max(1,Math.floor(AC.sampleRate*d)),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.value=fl||1800;g.gain.value=v||.15;s.buffer=b;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();}
const SFX={pick:()=>{tone(520,.09,'sine',.12);tone(780,.12,'sine',.1,.07);},pass:()=>{tone(660,.09,'triangle',.14);tone(990,.14,'triangle',.12,.08);tone(1320,.14,'triangle',.08,.16);},
  splash:()=>{noise(.35,.18,2400);tone(300,.25,'sine',.06,0,150);},good:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.12,i*.09));},win:()=>{[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.3,'triangle',.12,i*.12));},
  oops:()=>{tone(300,.16,'sine',.1,0,220);},siren:()=>{tone(520,.25,'sine',.06,0,700);tone(700,.25,'sine',.06,.26,520);},place:()=>{tone(200,.12,'square',.07,0,120);noise(.1,.1,900);},
  rain:()=>{noise(.12,.05,3500);},bloom:()=>{[784,988,1175].forEach((f,i)=>tone(f,.25,'sine',.1,i*.07));},plant:()=>{tone(260,.1,'sine',.1,0,380);noise(.08,.06,700);}};
function sfx(n){if(HOST.muted()||!HOST.ac())return;try{SFX[n]();}catch(e){}}

/* ---------- speech bubbles above players (little hints, never blocking) ---------- */
function say(p,icon,secs){p.say={icon,t:secs||1.6};}
function drawSay(p,x,y){if(!p.say)return;const a=Math.min(1,p.say.t*3,(1.6-Math.max(0,p.say.t-1.2))*4),k=clamp(a,0,1);ctx.save();ctx.globalAlpha=k;ctx.translate(x,y-8*(1-k));rrect(-30,-30,60,44,14,'#fff','#334',2);ctx.beginPath();ctx.moveTo(-6,14);ctx.lineTo(0,24);ctx.lineTo(6,14);ctx.fillStyle='#fff';ctx.fill();Icons[p.say.icon]&&Icons[p.say.icon](0,-8,13);ctx.restore();}
const Icons={
  drop:(x,y,r)=>{ctx.fillStyle='#2aa6ff';ctx.beginPath();ctx.moveTo(x,y-r);ctx.bezierCurveTo(x+r,y,x+r*.9,y+r*.9,x,y+r*.9);ctx.bezierCurveTo(x-r*.9,y+r*.9,x-r,y,x,y-r);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(x-r*.3,y+r*.1,r*.2,0,7);ctx.fill();},
  flame:(x,y,r)=>{ctx.fillStyle='#ff8a1f';ctx.beginPath();ctx.moveTo(x,y-r);ctx.bezierCurveTo(x+r*.9,y-r*.1,x+r*.8,y+r,x,y+r);ctx.bezierCurveTo(x-r*.9,y+r,x-r*.9,y-r*.1,x,y-r);ctx.fill();ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(x,y+r*.35,r*.4,r*.6,0,0,7);ctx.fill();},
  hand:(x,y,r)=>{ctx.strokeStyle='#334';ctx.lineWidth=2;ctx.fillStyle='#ffd23f';for(const s of [-1,1]){ctx.beginPath();ctx.arc(x+s*r*.95,y,r*.42,0,7);ctx.fill();ctx.stroke();}ctx.fillStyle='#2fb36a';ctx.beginPath();ctx.moveTo(x-r*.42,y-r*.18);ctx.lineTo(x+r*.02,y-r*.18);ctx.lineTo(x+r*.02,y-r*.4);ctx.lineTo(x+r*.46,y);ctx.lineTo(x+r*.02,y+r*.4);ctx.lineTo(x+r*.02,y+r*.18);ctx.lineTo(x-r*.42,y+r*.18);ctx.closePath();ctx.fill();},   // 'pass it to a friend' arrow
  arrow:(x,y,r)=>{ctx.fillStyle='#2a9df4';ctx.beginPath();ctx.moveTo(x-r,y-r*.4);ctx.lineTo(x+r*.2,y-r*.4);ctx.lineTo(x+r*.2,y-r*.9);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.2,y+r*.9);ctx.lineTo(x+r*.2,y+r*.4);ctx.lineTo(x-r,y+r*.4);ctx.closePath();ctx.fill();},
  heart:(x,y,r)=>{ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(x,y+r*.9);ctx.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.6,y-r*1.2,x,y-r*.4);ctx.bezierCurveTo(x+r*.6,y-r*1.2,x+r*1.6,y-r*.2,x,y+r*.9);ctx.fill();},
  block:(x,y,r)=>{ctx.fillStyle='#d9a066';ctx.strokeStyle='#334';ctx.lineWidth=2;ctx.fillRect(x-r,y-r*.7,r*2,r*1.4);ctx.strokeRect(x-r,y-r*.7,r*2,r*1.4);},
  seed:(x,y,r)=>{ctx.fillStyle='#8a5a2b';ctx.beginPath();ctx.ellipse(x,y,r*.7,r,.4,0,7);ctx.fill();ctx.fillStyle='#7ee081';ctx.beginPath();ctx.ellipse(x+r*.2,y-r,r*.5,r*.25,-.6,0,7);ctx.fill();}
};
