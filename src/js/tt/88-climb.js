/* ===== MOUNTAIN CLIMB =====  SMASH the button to climb! The whole team is tied together with a rope, so the leader has to wait for the others (the rope is only so long) and nobody is left behind.
   Now and then a WIND GUST blows: everybody HOLDS the button to hang on. At the top: plant the flag together. */
const CL_TOP=100,CL_ROPE=16,CL_GUSTS=[28,58,82];
const ClimbGame={id:'climb',name:'Mountain Climb',color:'#94a3b8',
  blurb:'Climb the mountain together! Smash your button to climb. You are all tied together, so you climb as a team. When the wind blows, hold on tight!',
  init(){this.t=0;this.won=false;this.winT=0;this.alt=players.map(()=>0);this.gust=null;this.gi=0;this.tap=players.map(()=>0);this.rate=players.map(()=>0);this.cam=0;
    players.forEach((p,k)=>{p.x=0;p.y=0;p.vx=p.vy=0;p.face=1;p.item=null;p.say=null;p.stun=0;p.moving=false;});},
  progress(){const lo=Math.min(...this.alt);return Math.round(lo)+'/'+CL_TOP+' team height'+(this.won?' WON':'');},
  lane(k){return 200+(k+.5)*(W-400)/players.length;},
  update(dt){this.t+=dt;pgTick(dt);this.tap=this.tap.map(v=>Math.max(0,v-dt*5));
    const lo=Math.min(...this.alt);
    if(!this.won){
      if(!this.gust&&this.gi<CL_GUSTS.length&&lo>=CL_GUSTS[this.gi]){this.gust={t:0,need:2.2,ok:0};sfx('siren');}
      if(this.gust){const G=this.gust;G.t+=dt;const holders=players.filter(p=>p.in.act).length;G.ok+=dt*(holders/players.length);players.forEach((p,k)=>{if(!p.in.act&&G.t>.6){this.alt[k]=Math.max(0,this.alt[k]-dt*1.2);}});   // a robot that is not holding slips down a little, never far
        if(G.ok>=G.need){this.gust=null;this.gi++;sfx('good');popText('Phew! Well held!',640,260,'#fff',34);}}
      else players.forEach((p,k)=>{if(p.in.pressed){const gap=this.alt[k]-lo,room=clamp(1-gap/CL_ROPE,0,1);this.alt[k]=Math.min(CL_TOP,this.alt[k]+.85*room);this.tap[k]=1;if(room<.25&&gap>CL_ROPE*.8)p.hint=this.t;sfx('pick');if(Math.random()<.5)fx({x:this.lane(k),y:360,vy:-30,life:.5,size:3,col:'#e8eef7'});}});
      if(Math.min(...this.alt)>=CL_TOP-.01){winNow(this);confetti(640,200,40);}
    }
    this.cam=lerp(this.cam,Math.max(...this.alt)*.5+lo*.5,1-Math.exp(-3*dt));
    players.forEach((p,k)=>{p.x=this.lane(k);p.y=this.yOf(this.alt[k]);p.moving=this.tap[k]>.3;});
    winTick(this,dt);},
  yOf(a){return 540-(a-this.cam)*7.2;},
  bot(p,dt){const K=botKit(p,dt),I=K.I,k=players.indexOf(p);if(this.won)return I;
    if(this.gust){K.hold();return I;}
    p.cl=(p.cl||0)-dt;const rate=[3.2,4.4,5.2,3.8,4.8,4.0][k%6];if(p.cl<=0){p.cl=1/rate*(.8+.4*((k*7+Math.floor(this.t*3))%5)/5);I.pressed=true;}
    return I;},
  draw(){const t=animClock,cam=this.cam;ctx.save();kdSky(0,0,W,H,'#9fd4ff','#d9efff');
    // the mountain face scrolls down as the team goes up
    const top=this.yOf(CL_TOP+6);ctx.fillStyle='#8c95a8';ctx.fillRect(140,0,W-280,H);for(let i=-3;i<30;i++){const yy=(((i*70+cam*7.2)%700)+700)%700;ctx.fillStyle='rgba(60,70,95,.18)';ctx.beginPath();ctx.ellipse(220+((i*131)%(W-440)),yy,50,16,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.1)';ctx.beginPath();ctx.ellipse(260+((i*197)%(W-520)),(yy+300)%720,30,10,0,0,7);ctx.fill();}
    ctx.fillStyle='#fff';ctx.fillRect(140,0,W-280,Math.max(0,top));ctx.fillStyle='#e6eef9';ctx.beginPath();ctx.moveTo(140,top);for(let x=140;x<=W-140;x+=40)ctx.lineTo(x,top+(x/40%2?14:-4));ctx.lineTo(W-140,top-60);ctx.lineTo(140,top-60);ctx.fill();
    ctx.fillStyle='#6d7790';ctx.fillRect(0,0,140,H);ctx.fillRect(W-140,0,140,H);
    for(const [i,a] of CL_GUSTS.entries()){const y=this.yOf(a)+30;if(y>60&&y<H){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(140,y,W-280,8);}}
    // summit flag
    const fy=this.yOf(CL_TOP);if(fy>-100&&fy<H+100){ctx.strokeStyle='#5a3a1a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(640,fy+10);ctx.lineTo(640,fy-80);ctx.stroke();ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(640,fy-80);ctx.lineTo(700,fy-62);ctx.lineTo(640,fy-44);ctx.fill();txt('SUMMIT',640,fy+36,20,'#243050');}
    // the rope joins everybody
    const ys=players.map(p=>({x:p.x,y:p.y-40}));ctx.strokeStyle='#e07b39';ctx.lineWidth=5;ctx.beginPath();ys.forEach((q,i)=>{if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.stroke();ctx.strokeStyle='#fff3';ctx.lineWidth=2;ctx.stroke();
    if(this.gust){ctx.save();ctx.globalAlpha=.55;ctx.strokeStyle='#fff';ctx.lineWidth=4;for(let i=0;i<14;i++){const y=(i*53+t*400)%H,x=((i*211+t*900)%(W+300))-150;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+60,y-16,x+120,y);ctx.stroke();}ctx.restore();}
    pgPlayers(this,p=>this.gust?'stamp':(this.tap[players.indexOf(p)]>.3?'catch':'idle'),p=>Math.round(this.alt[players.indexOf(p)])+' m',72);
    ctx.restore();
    if(this.gust){kdBanner('WIND! EVERYBODY HOLD THE BUTTON!','#4dabf7',560);kdBar(W/2-150,150,300,20,this.gust.ok/this.gust.need,'#7ee081');}
    pgHud('CLIMB',CL_GUSTS.length,this.gi,()=>'#94a3b8');tipBar(this,'SMASH the button to climb! The rope keeps the team together · wind: everybody HOLD the button',24);
    if(this.won)winOverlay(this,'ON TOP OF THE WORLD!','The whole team made it!',230);},
  thumb(x,y,w,h,t){ctx.save();rr(x,y,w,h,16);ctx.clip();kdSky(x,y,w,h,'#9fd4ff','#d9efff');ctx.fillStyle='#8c95a8';ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x+w*.35,y+h*.2);ctx.lineTo(x+w*.5,y+h*.35);ctx.lineTo(x+w*.7,y+h*.1);ctx.lineTo(x+w,y+h);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+w*.7,y+h*.1);ctx.lineTo(x+w*.6,y+h*.3);ctx.lineTo(x+w*.8,y+h*.3);ctx.fill();
    ctx.strokeStyle='#e07b39';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+w*.45,y+h*.8);ctx.lineTo(x+w*.52,y+h*.55);ctx.lineTo(x+w*.6,y+h*.3);ctx.stroke();for(const [a,b,c] of [[.45,.8,'#ff6b6b'],[.52,.55,'#4dabf7'],[.6,.3,'#ffd43b']]){ctx.fillStyle=c;ctx.strokeStyle='#243050';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+w*a,y+h*b,h*.05,0,7);ctx.fill();ctx.stroke();}ctx.restore();}
};
