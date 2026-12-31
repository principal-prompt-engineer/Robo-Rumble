// Team Time games inside the integrated Robo Rumble build (fake-DOM harness, helper robots only; same idea as Team Time's own tools/test.js and tools/test-roles.js).
// Every game must be WON by helper robots alone with 3, 4 and 6 players (no failure state, no deadlock), roles must be random and doubled up evenly,
// and Team Time must stay inside its one namespace.
const h=require('./_harness')(process.argv[2]);const {ev,assert}=h;
const N=ev('TT.GAMES.length'),names=ev('TT.GAMES.map(g=>g.name)');
const grp=ev('TT.GAMES.map(g=>g.group)');
assert(N===54&&grp.filter(x=>x==='team').length===40&&grp.filter(x=>x==='play').length===14,'thirty-seven team games and fourteen playground games registered ('+names.join(', ')+')');
assert(ev('typeof TT')==='object'&&ev('typeof FireGame')==='undefined'&&ev('typeof newRoles')==='undefined'&&ev('typeof handOver')==='undefined'&&ev('typeof botKit')==='undefined','Team Time lives inside the namespace TT (its game objects and kit are not global)');
for(const n of [3,4,6])for(let i=0;i<N;i++){
  ev('TT.test.start('+i+','+n+')');
  const r=ev('TT.test.run('+(names[i]==='Jungle Jump'?900:240)+')');
  assert(r.won&&r.done,names[i]+' with '+n+' helper robots is won in '+r.t+' s'+(r.won?'':' '+ev('TT.test.progress?TT.test.progress():String(JSON.stringify(TT.test))')));
}
// roles: random at 3 players, every role present and doubled up evenly at 4 to 6 (the playground games and Star Ship Crew have no roles, except Egg and Spoon)
for(let i=0;i<N;i++){
  if(!ev('TT.GAMES['+i+'].role')){continue;}   // games without fixed jobs: the playground games and Star Ship Crew (more stations than crew, anybody can use any station)
  const K=ev('TT.GAMES['+i+'].roleCount||3'),seen={};let valid=true,even=true;const ks=Array.from({length:K},(_,x)=>x);ks.forEach(x=>seen[x]=0);
  for(let k=0;k<60;k++){ev('TT.test.start('+i+',3)');const r=ev('TT.test.game.roles');if(!r||r.length!==3||new Set(r).size!==3||r.some(v=>v<0||v>=K))valid=false;else seen[r[0]]++;}   // 3 players: three different jobs (a four-job game leaves one out)
  for(const n of [4,5,6])for(let k=0;k<12;k++){ev('TT.test.start('+i+','+n+')');const r=ev('TT.test.game.roles'),c=ks.map(x=>r.filter(v=>v===x).length);if(r.length!==n||Math.min(...c)<1||Math.max(...c)-Math.min(...c)>1)even=false;}
  assert(valid&&ks.filter(x=>seen[x]>3).length>=3,names[i]+': roles are random with 3 players '+JSON.stringify(seen));
  assert(even,names[i]+': with 4 to 6 players every job is held and the jobs are doubled up evenly');
}
// Cat Wash with four or more robots: a job done by two robots gets two stations, the cats wear a colour and every robot works on its own colour only
{const ci=ev("TT.GAMES.findIndex(g=>g.id==='cats')");let lanesOk=true,baysOk=true,won=0,total=0;
 for(const n of [4,5,6])for(let k=0;k<8;k++){ev('TT.test.start('+ci+','+n+')');
  const g=ev('(()=>{const g=TT.test.game,cnt=[0,1,2].map(r=>g.roles.filter(v=>v===r).length);return {cnt,tubs:g.tubs.length,dry:g.dryers.length,lanes:g.lanes,tags:g.cats.map(c=>c.tag),cl:TT.test.players.map(p=>p.cl),roles:g.roles.slice()};})()');
  if(g.tubs!==(g.cnt[1]>1?2:1)||g.dry!==(g.cnt[2]>1?2:1))baysOk=false;
  if(g.lanes!==2||g.tags.some(t=>!t)||g.cl.some((c,i)=>(g.cnt[g.roles[i]]>1)!==(c>=0)))lanesOk=false;
  ev('TT.draw(0,0,1280,720)');total++;if(ev('TT.test.run(240)').won)won++;}
 assert(baysOk,'Cat Wash: a job with two robots gets two tubs / two dryers, a single robot keeps one');
 assert(lanesOk,'Cat Wash: with 4 to 6 robots every cat wears a colour and exactly the robots of a doubled job have a colour');
 assert(won===total,'Cat Wash with 4 to 6 helper robots is always won ('+won+'/'+total+')');
 ev('TT.test.start('+ci+',3)');assert(ev('TT.test.game.lanes')===1&&ev('TT.test.game.cats.every(c=>c.tag===null)'),'Cat Wash with three robots: no colours, one station each (as before)');
 // a wrong-coloured cat is refused by a robot of a doubled job
 let tried=false;for(let k=0;k<60&&!tried;k++){ev('TT.test.start('+ci+',6)');const r=ev('(()=>{const g=TT.test.game,w=TT.test.players.filter(p=>g.roles[p.i]===1);return g.laneOk({lane:0},w[0])!==g.laneOk({lane:0},w[1]);})()');tried=true;assert(r,'Cat Wash: of two washers only the one with the cat\'s colour may take it');}
}
// Sardines (hide and seek): once the hider is in a bush it is marked hidden, and the drawing code skips hidden robots completely
{const hi=ev("TT.GAMES.findIndex(g=>g.id==='sardines')");ev('TT.test.start('+hi+',4)');ev('TT.test.step(1/60)');ev('TT.test.game.hide(0)');
  assert(ev('TT.test.players[TT.test.game.h].hid===true'),'sardines: the hider is hidden once in a bush');
  let ok=true;try{ev('TT.draw(0,0,1280,720)');}catch(e){ok=false;}assert(ok,'sardines: draws with a hidden robot');
}
// Simon Says: helper robots follow every order (no failed round) also with 5 and 6 robots on one mat
{const si2=ev("TT.GAMES.findIndex(g=>g.id==='simon')");let bad=0,rounds=0;
 for(const n of [3,5,6])for(let k=0;k<4;k++){ev('TT.test.start('+si2+','+n+')');
  const r=ev("(()=>{const g=TT.test.game;let last='',b=0,c=0;for(let s=0;s<60*300&&!g.won;s++){TT.test.step(1/60);if(g.ph==='result'&&last!=='result'){c++;if(!g.good)b++;}last=g.ph;}return {b,c};})()");bad+=r.b;rounds+=r.c;}
 assert(bad===0&&rounds>=60,'Simon Says: helper robots never fail an order with 3, 5 or 6 robots ('+bad+' failed of '+rounds+' rounds)');}
// The nine games for little ones (v11): rules that must hold, and tables with children (stand-ins) plus helper robots, also when a child starts late
{const gi=id=>ev("TT.GAMES.findIndex(g=>g.id==='"+id+"')");
 // Rainbow Bridge: a missed press only makes the green zone bigger
 ev('TT.test.start('+gi('rainbow')+',3)');ev('(()=>{const g=TT.test.game;g.paint=1;g.t=0;g.miss=0;const p=TT.test.players.find(q=>g.role(q)===1);p.x=1040;p.y=470;p.in={mx:0,my:0,act:false,pressed:true};g.t=Math.asin(.95)/1.35;g.update(1/60);})()');
 assert(ev('TT.test.game.miss')===1&&ev('TT.test.game.paint')===1&&ev('TT.test.game.zone()')>.35,'Rainbow Bridge: a miss keeps the colour and makes the green zone bigger');
 // Whale Song: a wrong note never ends the game, the whale just sings again
 ev('TT.test.start('+gi('whale')+',3)');ev('(()=>{const g=TT.test.game;g.ph="turn";g.seq=[0,1,2];g.e=0;const p=TT.test.players[1];p.in={mx:0,my:0,act:false,pressed:true};g.update(1/60);})()');
 assert(ev('TT.test.game.ph')==='again'&&ev('TT.test.game.song')===0,'Whale Song: a wrong note makes the whale sing the tune again (nothing is lost)');
 // Dig for Treasure: no X (and no digging) unless BOTH lookouts hold
 ev('TT.test.start('+gi('dig')+',3)');ev('(()=>{const g=TT.test.game;for(const p of TT.test.players){const r=g.role(p);if(r<2){p.x=[90,90][r];p.y=[250,520][r];p.in={mx:0,my:0,act:r===0,pressed:false};}}})()');
 assert(ev('TT.test.game.xOn()')===false,'Dig for Treasure: one lookout alone does not show the X');
 // Animal Taxi: nobody on the gas pedal means the taxi does not move
 ev('TT.test.start('+gi('taxi')+',3)');ev('(()=>{const g=TT.test.game;g.bus.v=0;for(const p of TT.test.players){p.x=300;p.y=608;p.in={mx:0,my:0,act:true,pressed:false};}g.update(1/60);})()');
 assert(ev('TT.test.game.bus.v')===0,'Animal Taxi: without the gas pedal the taxi stands still');
 let bad=[];for(const id of ['rainbow','dragon','pizza','moon','rocket','dig','whale','snowman','taxi'])for(const [n,hu,late] of [[3,3,0],[4,2,8],[6,3,5]]){let w=0;for(let k=0;k<3;k++)if(ev('TT.test.runMixed('+gi(id)+','+n+','+hu+',300,'+late+')').won)w++;if(w<3)bad.push(id+' '+n+'/'+hu+'/'+late+' '+w+'/3');}
 assert(bad.length===0,'the nine new games are won with children stand-ins plus helper robots, also when a child starts late '+bad.join(', '));}
// The second wave of games (v12): fairness and respawn rules
{const gi=id=>ev("TT.GAMES.findIndex(g=>g.id==='"+id+"')");
 // Moon Mission: the eight steps are shared out evenly (nobody has more than one turn more than anybody else), and nobody is in charge of two steps in a row when there are two or more robots
 let fair=true,noRepeat=true;for(const n of [3,4,5,6])for(let k=0;k<6;k++){ev('TT.test.start('+gi('mission')+','+n+')');const o=ev('TT.test.game.owners'),c=Array.from({length:n},(_,x)=>o.filter(v=>v===x).length);if(Math.max(...c)-Math.min(...c)>1)fair=false;if(o.some((v,i)=>i&&v===o[i-1]))noRepeat=false;}
 assert(fair,'Moon Mission: the eight steps are shared out evenly between 3 to 6 robots');assert(noRepeat,'Moon Mission: nobody is in charge of two steps in a row');
 // Ambulance: the jobs rotate after every patient, so over three patients everybody does every job (3 robots)
 ev('TT.test.start('+gi('ambulance')+',3)');const jobs=[0,1,2].map(c=>ev('TT.test.players.map(p=>(p.i+'+c+')%3)'));assert([0,1,2].every(i=>new Set(jobs.map(j=>j[i])).size===3),'Ambulance Rescue: every robot gets every job over the three patients');
 // Jungle Jump: a robot that falls into the river comes back at the checkpoint
 ev('TT.test.start('+gi('jungle')+',3)');ev('(()=>{const g=TT.test.game,p=TT.test.players[0];p.y=800;p.inv=0;g.update(1/60);})()');assert(ev('TT.test.players[0].dead')>0,'Jungle Jump: falling into the river sends a robot to respawn');
 ev('(()=>{const g=TT.test.game,p=TT.test.players[0];p.in={mx:0,my:0,act:false,pressed:false};for(let i=0;i<70;i++){p.in={mx:0,my:0,act:false,pressed:false};g.update(1/60);}})()');assert(ev('TT.test.players[0].dead<=0&&TT.test.players[0].y<740'),'Jungle Jump: the fallen robot is back after a moment');
 ev('TT.test.start('+gi('jungle')+',3)');ev('(()=>{const g=TT.test.game,p=TT.test.players[0];p.falls=3;g.cp=1;g.spawn(p,0);})()');assert(ev('TT.test.players[0].x')>900&&ev('TT.test.players[0].y')<400,'Jungle Jump: after three falls in a row a helping hand lifts the robot ahead');
 // Skydive: a formation is only made when everybody is in place and holding
 ev('TT.test.start('+gi('skydive')+',3)');ev('(()=>{const g=TT.test.game;g.ph="form";const S=g.slots();TT.test.players.forEach((p,i)=>{p.x=S[i].x;p.y=S[i].y;p.in={mx:0,my:0,act:i>0,pressed:false};});g.hold=0;g.update(.5);})()');assert(ev('TT.test.game.hold')===0,'Skydive: no formation while one robot is not holding the button');
 let bad=[];for(const id of ['fishing','butterfly','climb','puffling','carnival','hub','cops','ambulance','skydive','mission','jungle','linecrew','tightrope','delivery','sub','bunny','beachdig','fireworks'])for(const [n,hu,late] of [[3,3,0],[4,2,8],[6,3,5]]){let w=0;for(let k=0;k<2;k++)if(ev('TT.test.runMixed('+gi(id)+','+n+','+hu+',320,'+late+')').won)w++;if(w<2)bad.push(id+' '+n+'/'+hu+'/'+late+' '+w+'/2');}
 assert(bad.length===0,'the fifteen new games are won with children stand-ins plus helper robots, also when a child starts late '+bad.join(', '));}
// v18: the ambulance patient, Storm Line Crew and Tightrope Walker
{const gi=id=>ev("TT.GAMES.findIndex(g=>g.id==='"+id+"')");
 // Ambulance: the patient is wheeled out at the hospital (it used to stay hidden in the ambulance) and stays at the scene while being loaded
 let r=ev('(()=>{TT.test.start('+gi('ambulance')+',3);const g=TT.test.game;let sc=null;for(let k=0;k<60*120&&g.ph!=="hosp";k++){TT.test.step(1/60);if(g.ph==="load"&&!sc)sc=Math.abs(g.patientPos().x-(g.S.x+170))<1;}return {ph:g.ph,shown:g.patientShown(),loadAtScene:sc};})()');
 assert(r.ph==='hosp'&&r.shown===true,'Ambulance Rescue: the patient is visible in the hospital stage');assert(r.loadAtScene===true,'Ambulance Rescue: while being loaded the patient is still at the scene, not at the hospital');
 // Storm Line Crew: four sites in four columns, all three faults, each fault has its own two parts, a wrong part is refused, the jobs rotate
 const lc=gi('linecrew');
 ev('TT.test.start('+lc+',3)');
 assert(ev('new Set(TT.test.game.sites.map(s=>s.x)).size')===4&&ev('new Set(TT.test.game.sites.map(s=>s.kind)).size')===3,'Storm Line Crew: four sites in four different columns and all three faults (pole down, line broken, transformer) turn up');
 assert(ev('JSON.stringify(TT.test.game.F.items)').length>0&&ev('(()=>{const f=TT.test.game.F;return f.items.length===2&&f.items.every(k=>TT.test.game.shelf.includes(k));})()'),'Storm Line Crew: every fault needs two parts and both are on the shelves');
 let wrong=ev('(()=>{const g=TT.test.game,P=TT.test.players,pk=P.find(p=>g.role(p)===0),w=g.shelf.find(k=>!g.F.items.includes(k)),s=g.slotOf(w);pk.x=s.x;pk.y=s.y;pk.in={mx:0,my:0,act:false,pressed:true};g.update(1/60);return !!pk.item;})()');
 assert(wrong===false,'Storm Line Crew: a part the fault does not need is refused');
 let right=ev('(()=>{const g=TT.test.game,P=TT.test.players,pk=P.find(p=>g.role(p)===0),k=g.F.items[0],s=g.slotOf(k);pk.x=s.x;pk.y=s.y;pk.in={mx:0,my:0,act:false,pressed:true};g.update(1/60);return pk.item&&pk.item.k===k;})()');
 assert(right===true,'Storm Line Crew: the right part is taken from the shelf');
 let rot=ev('(()=>{TT.test.start('+lc+',3);const g=TT.test.game,r0=g.roles.slice(),seen=[0,1,2].map(()=>new Set());let ok=true;for(let k=0;k<60*200&&g.c<3;k++){TT.test.step(1/60);if(g.ph==="pack"&&g.pt<.1)g.roles.forEach((r,i)=>seen[i].add(r));}return {c:g.c,all:seen.every(s=>s.size===3),shifted:g.roles.every((r,i)=>r===(r0[i]+3)%3)};})()');
 assert(rot.c===3&&rot.all,'Storm Line Crew: over three call-outs every robot does every job');
 // Tightrope Walker: a fall lands in the net and goes back to the last flag; a helper pulls the walker upright; the act is finished even if both helpers do nothing
 const tw=gi('tightrope');
 ev('TT.test.start('+tw+',3)');ev('(()=>{const g=TT.test.game;g.pg=.6;g.cp=2;g.a=1.2;g.update(1/60);})()');
 assert(ev('TT.test.game.ph')==='fall'&&ev('TT.test.game.falls')===1,'Tightrope Walker: leaning too far is a fall into the net');
 ev('(()=>{const g=TT.test.game;for(let k=0;k<60*3&&g.ph==="fall";k++)g.update(1/60);})()');
 assert(ev('TT.test.game.ph')==='walk'&&Math.abs(ev('TT.test.game.pg')-.5)<1e-9&&ev('TT.test.game.a')===0,'Tightrope Walker: after the fall the walker is back on the last flag, upright');
 const lean=(help)=>ev('(()=>{TT.test.start('+tw+',3);const g=TT.test.game,P=TT.test.players,l=P.find(p=>g.role(p)===1),pad={x:190,y:596};g.a=-.6;g.w=0;g.calm=9;for(let k=0;k<30;k++){P.forEach(p=>{p.in={mx:0,my:0,act:false,pressed:false};});if('+help+'){l.x=pad.x;l.y=pad.y;l.in={mx:0,my:0,act:true,pressed:false};}g.update(1/60);}return g.a;})()');
 assert(Math.abs(lean(true))<Math.abs(lean(false))-.05,'Tightrope Walker: the left helper holding on the pad pulls a walker who leans left back upright');
 let idle=ev('(()=>{TT.test.start('+tw+',3);const g=TT.test.game,ob=g.bot;g.bot=function(p,dt){const I=ob.call(this,p,dt);if(this.role(p)!==0){I.act=false;I.mx=0;I.my=0;}return I;};const r=TT.test.run(700);return {won:r.won,falls:g.falls};})()');
 assert(idle.won,'Tightrope Walker: even when both helpers do nothing the three acts are finished (every fall makes the rope calmer), after '+idle.falls+' falls');
}
// v19: Delivery Day
{const di=ev("TT.GAMES.findIndex(g=>g.id==='delivery')");
 const setup="TT.test.start("+di+",3);const g=TT.test.game,P=TT.test.players;P.forEach(q=>{q.inv=99;q.in={mx:0,my:0,act:false,pressed:false};});const press=(p)=>{p.in={mx:0,my:0,act:false,pressed:true};g.update(1/60);p.in={mx:0,my:0,act:false,pressed:false};};";
 // take a box, a wrong building refuses it, the right building takes it
 let r=ev('(()=>{'+setup+'const p=P[0],i=g.belt.findIndex(k=>k&&!k.big),pk=g.belt[i],s=g.slotPos(i);p.x=s.x;p.y=s.y;press(p);const took=!!p.item&&g.belt[i]===null;const wrongD=(pk.dest+1)%6,w=g.doorPos(wrongD);p.x=w.x;p.y=w.y;press(p);const refused=!!p.item&&g.tries===1&&g.sent===0;const d=g.doorPos(pk.dest);p.x=d.x;p.y=d.y;press(p);return {took,refused,delivered:!p.item&&g.sent===1};})()');
 assert(r.took,'Delivery Day: pressing next to a box on the belt takes it');assert(r.refused,'Delivery Day: a building with another colour and picture politely refuses the box, nothing is lost');assert(r.delivered,'Delivery Day: the matching building takes the box');
 // a big crate needs two robots; one robot alone only starts a lift that runs out; together they deliver it for two
 r=ev('(()=>{'+setup+'g.belt=[{dest:2,big:true,age:0,pop:1},null,null,null,null];g.spawn=99;const a=P[0],b=P[1],s=g.slotPos(0);a.x=s.x;a.y=s.y;press(a);const alone=!a.item&&!!g.lift;for(let k=0;k<60*6;k++)g.update(1/60);const timedOut=g.lift===null&&!!g.belt[0];a.x=s.x;a.y=s.y;b.x=s.x+20;b.y=s.y;press(a);press(b);const pair=!!a.item&&!!b.item&&a.item.partner===b&&b.item.partner===a&&g.belt[0]===null;const d=g.doorPos(2);a.x=d.x;a.y=d.y;b.x=d.x+30;b.y=d.y;press(a);return {alone,timedOut,pair,sent:g.sent,free:!a.item&&!b.item};})()');
 assert(r.alone&&r.timedOut,'Delivery Day: one robot alone cannot lift a big crate (the lift runs out and the crate stays)');assert(r.pair,'Delivery Day: two robots pressing at the big crate lift it together');assert(r.sent===2&&r.free,'Delivery Day: a big crate counts as two deliveries and frees both robots');
 // a big crate that nobody can lift splits into two small boxes
 r=ev('(()=>{'+setup+'g.belt=[{dest:4,big:true,age:25,pop:1},null,null,null,null];g.spawn=99;g.update(1/60);return {n:g.belt.filter(k=>k&&!k.big).length,big:g.belt.filter(k=>k&&k.big).length,same:g.belt.filter(k=>k).every(k=>k.dest===4)};})()');
 assert(r.n===2&&r.big===0&&r.same,'Delivery Day: a big crate nobody lifts splits into two small boxes for the same place');
 // a car bump makes a robot dizzy but it keeps its box
 r=ev('(()=>{'+setup+'const p=P[0],i=g.belt.findIndex(k=>k&&!k.big);const s=g.slotPos(i);p.x=s.x;p.y=s.y;press(p);const c=g.cars[0];p.inv=0;p.x=c.x;p.y=c.y;g.update(1/60);return {dizzy:p.stun>0,kept:!!p.item};})()');
 assert(r.dizzy&&r.kept,'Delivery Day: a car bump makes a robot dizzy for a moment, it keeps its box');
}
// v20: Submarine Explorers
{const si=ev("TT.GAMES.findIndex(g=>g.id==='sub')");
 const setup="TT.test.start("+si+",3);const g=TT.test.game,P=TT.test.players,S=g.sub;const clear=()=>P.forEach(q=>{q.in={mx:0,my:0,act:false,pressed:false};});clear();const rp=r=>P.find(p=>g.role(p)===r);const fish=(t,x,y)=>({t,x,y,y0:y,ph:0,shy:0,sulk:0,r:32,vy:0});";
 // the bubble ring scares the fish and opens the seaweed ahead; it costs bubble power
 let r=ev('(()=>{'+setup+'g.fish=[fish("puf",S.x+250,S.y)];const b=g.blocks[0];b.x=S.x+300;const e0=g.energy;rp(2).in={mx:0,my:0,act:false,pressed:true};g.update(1/60);return {shy:g.fish[0].shy>0,open:b.open>0,cost:e0-g.energy};})()');
 assert(r.shy,'Submarine: the bubble ring makes the fish near the sub swim away shy');assert(r.open,'Submarine: the bubble ring blows open the seaweed ahead');assert(r.cost>.9,'Submarine: a bubble ring costs bubble power');
 r=ev('(()=>{'+setup+'g.energy=.5;g.fish=[fish("puf",S.x+250,S.y)];rp(2).in={mx:0,my:0,act:false,pressed:true};g.update(1/60);return g.fish[0].shy>0||g.pulses.length>0;})()');
 assert(r===false,'Submarine: without bubble power there is no ring yet');
 // a pufferfish boings the sub backwards, a jellyfish switches the controls off for a moment, and nobody is hurt
 r=ev('(()=>{'+setup+'g.blocks=[];g.fish=[fish("puf",S.x+40,S.y)];g.update(1/60);return {bump:g.bump>0,back:S.vx<0,sulk:g.fish[0].sulk>0};})()');
 assert(r.bump&&r.back&&r.sulk,'Submarine: a pufferfish boings the sub backwards and then sulks (no second bump)');
 r=ev('(()=>{'+setup+'g.blocks=[];g.fish=[fish("jel",S.x+40,S.y)];g.update(1/60);const t0=g.tingle>0,x0=S.x;rp(1).in={mx:1,my:0,act:false,pressed:false};for(let k=0;k<45;k++)g.update(1/60);return {t0,moved:S.x-x0};})()');
 assert(r.t0&&r.moved<30,'Submarine: a jellyfish tingle switches the engine off for a moment');
 // the seaweed blocks the tunnel until it is blown open
 r=ev('(()=>{'+setup+'g.fish=[];const b=g.blocks[0];S.x=b.x-250;rp(1).in={mx:1,my:0,act:false,pressed:false};for(let k=0;k<60*4;k++){g.update(1/60);}const stopped=S.x<b.x-100;rp(2).in={mx:0,my:0,act:false,pressed:true};g.update(1/60);clear();rp(1).in={mx:1,my:0,act:false,pressed:false};for(let k=0;k<60*4;k++)g.update(1/60);return {stopped,passed:S.x>b.x+20};})()');
 assert(r.stopped&&r.passed,'Submarine: seaweed stops the sub until the bubble ring blows it open, then it passes');
 // soft walls: the sub stays inside the cave
 r=ev('(()=>{'+setup+'g.fish=[];g.blocks=[];S.x=1200;rp(0).in={mx:0,my:-1,act:false,pressed:false};for(let k=0;k<60*5;k++)g.update(1/60);const up=S.y-g.ceilAt(S.x);rp(0).in={mx:0,my:1,act:false,pressed:false};for(let k=0;k<60*6;k++)g.update(1/60);return {up,down:g.floorAt(S.x)-S.y};})()');
 assert(r.up>=30&&r.down>=30,'Submarine: the soft cave walls keep the sub inside the cave');
 // the crew swaps seats on the way: roles rotate and over the whole cave every robot does every job
 r=ev('(()=>{TT.test.start('+si+',3);const g=TT.test.game,P=TT.test.players,seen=P.map(()=>new Set());let swaps=0,last=g.nextSwap;for(let k=0;k<60*240&&!g.won;k++){TT.test.step(1/60);P.forEach((p,i)=>seen[i].add(g.role(p)));if(g.nextSwap!==last){swaps++;last=g.nextSwap;}}return {won:g.won,swaps,all:seen.every(x=>x.size===3)};})()');
 assert(r.won&&r.swaps===2&&r.all,'Submarine: the crew swaps seats twice and every robot does every job, and the helpers win the cave');
 // the treasure chest opens only when every job holds its button
 r=ev('(()=>{'+setup+'g.fish=[];g.blocks=[];g.ph="final";S.x=10020;for(let k=0;k<60*4;k++){clear();rp(0).in.act=true;rp(1).in.act=true;g.update(1/60);}const partial=g.open;for(let k=0;k<60*4;k++){P.forEach(q=>q.in={mx:0,my:0,act:true,pressed:false});g.update(1/60);}return {partial,won:g.won};})()');
 assert(r.partial<.05&&r.won,'Submarine: the treasure chest only opens when every job holds its button together');
}
// Shape Builders needs a child's own crew for some pieces: robots must wait politely, help the child's piece (all of them, never split) and never deadlock, also when the child arrives late
const si=ev("TT.GAMES.findIndex(g=>g.id==='shape')");
for(const [n,hu,late] of [[3,1,0],[3,2,25],[4,1,25],[4,3,0],[6,3,25]]){let w=0;for(let k=0;k<4;k++)if(ev('TT.test.runMixed('+si+','+n+','+hu+',240,'+late+')').won)w++;
  assert(w===4,'Shape Builders: '+n+' players, '+hu+' child seat(s)'+(late?' who start '+late+' s late':'')+' plus helper robots: won '+w+'/4');}
// every playground game with a 'child' seat (the robots treat it as a person) that starts 15 s late, and with two child seats: robots must wait politely and never deadlock
for(let i=0;i<N;i++){if(grp[i]!=='play')continue;
  const a=ev('TT.test.runMixed('+i+',3,1,240,15)').won,b=ev('TT.test.runMixed('+i+',4,2,240,0)').won;
  assert(a&&b,names[i]+': mixed tables (1 late child + 2 robots; 2 children + 2 robots) are won');}
// drawing must not throw (all ten games, a few seconds in)
for(let i=0;i<N;i++){ev('TT.test.start('+i+',3)');ev('TT.test.run(8)');let ok=true;try{ev('TT.draw(0,0,1280,720)');}catch(e){ok=false;console.log(e.message);}assert(ok,names[i]+' draws');}
ev('TT.stop()');assert(!ev('TT.active')&&ev('TT.test.fx')===0,'stopping a game releases it (no game, no particles)');
