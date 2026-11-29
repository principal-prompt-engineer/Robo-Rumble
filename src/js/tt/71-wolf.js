/* ===== PLAYGROUND 1: WHAT'S THE TIME, MR WOLF? =====  creep up on the wolf while his back is turned; when he shouts DINNER TIME and turns round, FREEZE. Moving = a few steps back. Everybody must reach the wolf's den. */
const WOLF_GOAL=250,WOLF_X=640;
const WolfGame=pgStopGo({id:'wolf',name:'Mr Wolf',color:'#8d6e63',hud:'ALL SNEAKED UP',
  blurb:'What\u2019s the time, Mr Wolf? Creep up while his back is turned and FREEZE when he turns round. Everybody has to reach his den!',
  tip:'Sneak up on the wolf while he looks away (green). When he says DINNER TIME and turns round (red) stand perfectly still!',win:['SAFE AT THE DEN!','Nobody got gobbled!'],
  go:[1.8,2.8],rep:[2,4],stop:[1.6,2.2],speed:235,
  layer:()=>pgField('#b8e38f','#8fcf72',[[70,200],[1210,200],[70,650],[1216,650],[330,160],[950,160]]),
  place:(p,k,n)=>{const h=pgHome(k,n,625);p.x=h.x;p.y=h.y;},
  goal:p=>p.y<=WOLF_GOAL,back:p=>{p.y=Math.min(640,p.y+130);},dir:p=>[0,-1],
  back_:g=>{ctx.fillStyle='rgba(120,90,60,.25)';ctx.fillRect(56,108,W-112,WOLF_GOAL-108+20);ctx.save();ctx.setLineDash([16,12]);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(56,WOLF_GOAL+20);ctx.lineTo(W-56,WOLF_GOAL+20);ctx.stroke();ctx.restore();
    txt('THE DEN',200,WOLF_GOAL-6,22,'rgba(255,255,255,.8)');txt('START',200,650,20,'rgba(255,255,255,.6)');},
  npc:g=>{const w=pgNpc(7,'#8d6e63',WOLF_X,200),look=g.ph==='stop'||g.ph==='warn'&&g.pt>.5,col=g.ph==='go'?'#40d96b':(g.ph==='warn'?'#ffd43b':'#ff4d4d');
    ring(WOLF_X,150,66,1,col);drawBot(w,WOLF_X,205,118,g.ph==='stop'?'power':'think',1,{});pgEars(WOLF_X,108,118,'#8d6e63');
    if(look){ctx.fillStyle='#fff';for(const d of [-1,1]){ctx.beginPath();ctx.arc(WOLF_X+d*20,128,9,0,7);ctx.fill();ctx.fillStyle='#d00';ctx.beginPath();ctx.arc(WOLF_X+d*20,129,4,0,7);ctx.fill();ctx.fillStyle='#fff';}}
    else{ctx.fillStyle='#8d6e63';ctx.fillRect(WOLF_X-34,112,68,34);}   // his back is turned: a plain head
    const label=g.ph==='go'?(g.n+' o\u2019clock!'):(g.ph==='warn'?'DINNER TIME!':'FREEZE!');
    pgPanel(WOLF_X+90,58,200,46,col+'dd');txt(label,WOLF_X+190,88,g.ph==='go'?22:26,'#fff');},
  thumb:(x,y,w,h,t)=>{ctx.save();rr(x,y,w,h,16);ctx.clip();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#b8e38f');g.addColorStop(1,'#8fcf72');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    const s=h/270,cx=x+w/2;ctx.fillStyle='#8d6e63';ctx.beginPath();ctx.arc(cx,y+h*.3,h*.17,0,7);ctx.fill();for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(cx+d*h*.06,y+h*.18);ctx.lineTo(cx+d*h*.15,y+h*.04);ctx.lineTo(cx+d*h*.2,y+h*.2);ctx.fill();}
    ctx.fillStyle='#fff';for(const d of [-1,1]){ctx.beginPath();ctx.arc(cx+d*h*.07,y+h*.28,h*.04,0,7);ctx.fill();}ctx.fillStyle='#222';ctx.beginPath();ctx.arc(cx,y+h*.36,h*.03,0,7);ctx.fill();
    for(let i=0;i<3;i++){const bx=cx+(i-1)*w*.2,by=y+h*(.72-(i%2)*.1);ctx.fillStyle=PG_C[i+1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(bx-14*s*1.6,by-22*s*1.6,28*s*1.6,36*s*1.6,10);ctx.fill();ctx.stroke();}
    pgPanel(x+w*.58,y+h*.08,w*.36,h*.16,'rgba(255,77,77,.9)');ctx.restore();}
});
/* ===== PLAYGROUND 2: RED LIGHT, GREEN LIGHT =====  walk along the road on green, stop on red; moving on red = back to your last flag. Everybody to the far side. */
const LIGHT_GOAL=W-215,LIGHT_CP=[340,620,900];
const LightGame=pgStopGo({id:'light',name:'Red Light, Green Light',color:'#40d96b',hud:'ALL ACROSS',
  blurb:'Walk on green, stop on red! If you move on red you go back to your last flag. Everybody has to get across the road.',
  tip:'Walk when the light is GREEN, wait on YELLOW, stand still on RED. Moving on red sends you back to the last flag.',win:['EVERYBODY ACROSS!','Safe and sound!'],
  go:[2.4,4],stop:[1.4,2.2],speed:235,
  layer:()=>layerOf((g,rng)=>{grassLayer(g,rng,'#a5df8c','#80c870');g.fillStyle='#4c5566';g.fillRect(0,290,W,300);g.fillStyle='#e8ecf4';for(let x=30;x<W;x+=90)g.fillRect(x,438,50,8);
    g.fillStyle='rgba(255,255,255,.85)';for(let y=300;y<580;y+=34)g.fillRect(LIGHT_GOAL+30,y,110,18);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,284,W,8);g.fillRect(0,590,W,8);
    for(const [x,y] of [[70,200],[330,190],[1210,200],[70,660],[640,670],[1216,660]])treeAt(g,x,y,1);}),
  place:(p,k,n)=>{p.x=95;p.y=330+k*(240/Math.max(1,n-1||1))*(n>1?1:0)+(n>1?0:110);p.cp=0;},
  cp:p=>{for(const x of LIGHT_CP)if(p.x>=x&&(p.cpx||0)<x)p.cpx=x;},
  goal:p=>p.x>=LIGHT_GOAL,back:p=>{p.x=Math.max(95,p.cpx||95);},dir:p=>[1,0],
  back_:g=>{for(const x of LIGHT_CP){ctx.fillStyle='#8a5a2b';ctx.fillRect(x-2,230,5,64);ctx.fillStyle=players.some(p=>(p.cpx||0)>=x)?'#40d96b':'#fff';ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+2,232);ctx.lineTo(x+40,246);ctx.lineTo(x+2,262);ctx.closePath();ctx.fill();ctx.stroke();}
    txt('START',95,276,20,'rgba(255,255,255,.8)');txt('SAFE!',LIGHT_GOAL+85,276,22,'rgba(255,255,255,.9)');},
  npc:g=>{const on=g.ph==='go'?'green':(g.ph==='warn'?'yellow':'red');ctx.fillStyle='#39414f';ctx.fillRect(LIGHT_GOAL+16,200,10,100);pgSignal(LIGHT_GOAL+21,170,on,1.1);
    pgPanel(W/2-110,104,220,44,(on==='green'?'#40d96bdd':on==='yellow'?'#ffd43bdd':'#ff4d4ddd'));txt(on==='green'?'GO!':(on==='yellow'?'GET READY…':'STOP!'),W/2,134,28,'#fff');},
  thumb:(x,y,w,h,t)=>{ctx.save();rr(x,y,w,h,16);ctx.clip();ctx.fillStyle='#80c870';ctx.fillRect(x,y,w,h);ctx.fillStyle='#4c5566';ctx.fillRect(x,y+h*.38,w,h*.4);ctx.fillStyle='#e8ecf4';for(let i=0;i<7;i++)ctx.fillRect(x+i*w/6.5+8,y+h*.57,w*.07,6);
    const on=['green','yellow','red'][Math.floor(t*.8)%3];pgSignal(x+w*.8,y+h*.34,on,h/200);for(let i=0;i<3;i++){const bx=x+w*(.15+i*.14),by=y+h*(.5+(i%2)*.1);ctx.fillStyle=PG_C[i+1];ctx.strokeStyle='#243050';ctx.lineWidth=3;rr(bx-14,by-24,28,38,10);ctx.fill();ctx.stroke();}ctx.restore();}
});
