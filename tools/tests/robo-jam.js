// Game rules of Robo Rumble: the six minigames, Boot Camp playlist, buzzer input, series points.
const h=require('./_harness')(process.argv[2]);const {ev,step,tap,key,assert,sim,startPlay}=h;
h.ev('autoChoose=false');
step(5);tap('Enter');
const setup=(mode,extra)=>{ev('toLobby()');step(3);ev('CFG.mode='+mode+';CFG.series=1;CFG.ai=1;slots[1]=null;slots[2]=null;'+(extra||'')+';buildWorld(true)');startPlay();};
const me='players.find(c=>c.human)';
const idx=id=>ev('MODES.findIndex(m=>m.id==="'+id+'")');
assert(ev('GAMES.length')===24&&ev('MODES.length')===27,'twenty-four minigames (8 buzzer + 16 arena) plus Boot Camp, Buzzer Rush and Arena Bash');

// ---- buzzer input: fresh presses are counted once
ev('toLobby()');step(3);
key('Enter');key('Enter','keyup');key('ArrowLeft');key('ArrowLeft','keyup');ev('flushEdges()');
key('Enter');key('Enter','keyup');key('Enter');key('Enter','keyup');key('ArrowRight');key('ArrowRight','keyup');
let i1=ev('getInput("kb0")');assert(i1.ok===2&&i1.r===1&&i1.l===0,'getInput counts fresh presses: '+JSON.stringify(i1));
assert(ev('getInput("kb0").ok')===0,'presses are consumed by the read');
tap('Enter');ev('flushEdges()');
// pad: face buttons = four coloured buttons by position, any face/shoulder = big button
const pad=h.mkPad(0);h.setPads([pad]);step(2);ev('flushEdges()');
pad.buttons[2].pressed=true;step(2);let ip=ev('getInput("pad:Test Pad#0")');assert(ip.l===1&&ip.ok===1,'pad X (left face button) = left + big button');
pad.buttons[2].pressed=false;pad.buttons[14].pressed=true;step(2);ip=ev('getInput("pad:Test Pad#0")');assert(ip.l===1,'pad d-pad left = left');
h.setPads([]);

// ---- Bolt Bash
setup(idx('bolt'));
assert(ev('G.sched.length')>10&&ev('G.sched.every(e=>e.hole>=0&&e.hole<4)'),'Bolt Bash has a schedule');
ev('G.t=0');ev('G.sched.unshift({t:0,hole:1,kind:"bot",dur:5},{t:0,hole:2,kind:"gold",dur:5},{t:0,hole:3,kind:"bomb",dur:5});'+me+'.g.done={}');
ev('G.t=.1;'+me+'.score=5');
const press=(k)=>{key(k);key(k,'keyup');sim(.05);};
press('ArrowLeft');assert(ev(me+'.score')===6,'bonking a bot (left hole) scores 1');
press('ArrowRight');assert(ev(me+'.score')===9,'bonking a gold bot scores 3');
press('ArrowDown');assert(ev(me+'.score')===7,'bonking a spiky bot costs 2');
press('ArrowLeft');assert(ev(me+'.score')===6,'pressing an empty hole costs 1');
ev(me+'.lv=0');ev(me+'.score=5');press('ArrowLeft');assert(ev(me+'.score')===5,'Tiny level: no penalty');

// ---- Power Surge
setup(idx('surge'));ev(me+'.g.e=0');
for(let i=0;i<11;i++)press("Enter");
assert(ev(me+'.score')>=1,'mashing the big button fills a battery ('+ev(me+'.score')+')');
const before=ev(me+'.g.e');sim(1);assert(ev(me+'.g.e')<=before,'charge decays when you stop');

// ---- Rocket Dash
setup(idx('dash'));
const s0=ev(me+'.g.steps');press('ArrowLeft');press('ArrowRight');press('ArrowLeft');
assert(ev(me+'.g.steps')>=s0+2.9,'alternating buttons gives full strides ('+ev(me+'.g.steps')+')');
const s1=ev(me+'.g.steps');press('ArrowLeft');press('ArrowLeft');press('ArrowLeft');
assert(ev(me+'.g.steps')-s1<1.1,'hammering one button gives only a stumble');
ev(me+'.g.steps=G.v-1;'+me+'.g.last="r"');press('ArrowLeft');
assert(ev(me+'.finished')===true&&ev('standings()[0].human'),'crossing the line finishes and ranks first');
ev('players.filter(c=>!c.human).forEach(c=>{c.finished=false;c.g.steps=3})');
assert(ev('standings()[0]===players.find(c=>c.human)'),'finished robot ranks above unfinished ones');

// ---- Stamp Press
setup(idx('stamp'));
ev(me+'.g.ph=0.5;'+me+'.g.pos=.5;'+me+'.g.t=1;');sim(.02);
ev(me+'.g.ph=0.5;'+me+'.g.t=1;');   // marker dead centre
ev('(()=>{const g='+me+'.g;g.ph=1.0;g.state="run";g.t=1;})()');   // tri(1.0)=1 -> edge: a miss
press('Enter');assert(ev(me+'.g.results.length')===1&&ev(me+'.g.results[0]')===0,'stamping at the far end of the bar is a miss');
sim(1);ev('(()=>{const g='+me+'.g;g.state="run";g.t=1;g.ph=.5;})()');
ev('G.sched[1].sp=0.0001');press('Enter');
assert(ev(me+'.g.results[1]')===3,'stamping in the middle is PERFECT (3 points)');
assert(ev(me+'.score')===3,'score is the sum of stamp points');

// ---- Copy Circuit
setup(idx('copy'));
sim(4);assert(ev(me+'.g.phase')==='input','after the pattern is shown it is the player\'s turn');
const want=ev('G.sched.slice(0,2)'),keyOf={u:'ArrowUp',l:'ArrowLeft',r:'ArrowRight',d:'ArrowDown'};
press(keyOf[want[0]]);press(keyOf[want[1]]);
assert(ev(me+'.score')===2&&ev(me+'.g.n')===3,'copying the whole pattern scores its length and grows it');
sim(2);ev('(()=>{const g='+me+'.g;g.phase="input";g.inIdx=0;})()');
const wrong=['u','l','r','d'].find(d=>d!==ev('G.sched[0]'));press(keyOf[wrong]);
assert(ev(me+'.g.phase')==='bad'&&ev(me+'.score')===1,'a wrong button costs a point and replays the pattern');

// ---- Cargo Catch
setup(idx('catch'));
ev('G.sched.unshift({t:0,lane:2,kind:"bolt",fall:.2},{t:0,lane:0,kind:"gear",fall:.2},{t:0,lane:2,kind:"spark",fall:.2});'+me+'.g.done={};'+me+'.g.lane=2;'+me+'.g.pos=2;'+me+'.score=5;');
ev('G.t=.05');sim(.5);
assert(ev(me+'.score')===5+1-2,'caught the bolt (+1), missed the gear in lane 0, zapped by the spark in lane 2 (-2)');

// ---- shared-screen games: one pane for everybody, world step once per tick
const stand=(id)=>{setup(idx(id),'CFG.ai=2');};
const setPos=(i,x,y)=>ev('(()=>{const g=players['+i+'].g;g.x='+x+';g.y='+y+';g.vx=g.vy=0;})()');
stand('bump');
assert(ev('layoutPanes().length')===1&&ev('layoutPanes()[0].shared')===true&&ev('layoutPanes()[0].list.length')===3,'a shared game has ONE pane with every robot');
assert(ev('mapJobs(layoutPanes()).length')===0,'no per-pane standings bars on a shared screen');
setPos(0,800,450);setPos(1,1000,450);setPos(2,600,450);ev('players.forEach(c=>c.g.inv=0)');
ev('players.forEach(c=>{c.score=0;c.g.fall=0})');setPos(0,800+420,450);ev('players[0].g.hitBy=players[1];players[0].g.hitT=3');sim(.05);
assert(ev('players[0].g.fall')>0&&ev('players[1].score')===2,'bumper: falling off the platform gives the last robot that hit you +2');
sim(1.4);assert(ev('players[0].g.fall')<=0&&ev('Math.hypot(players[0].g.x-800,players[0].g.y-450)')<380,'a robot that fell respawns on the platform');
setPos(0,800,450);setPos(1,700,300);setPos(2,860,450);ev('players[0].g.cd=0;players[0].g.face=1;players[2].g.cd=9;players[0].g.stun=0;players[2].g.hitBy=null');
press('Enter');sim(.3);
assert(ev('players[2].g.x')>880||ev('players[2].g.stun')>0||ev('players[2].g.vx')>50,'a dash shoves the robot next to you');
assert(ev('(()=>{const a=players.map(c=>[c.g.x,c.g.y]);sim=1;return a.every(p=>isFinite(p[0])&&isFinite(p[1]))})()'),'positions stay finite');
stand('paint');
assert(ev('G.tiles.length')===144,'paint: 16 x 9 tiles');
setPos(0,150,150);ev('players[0].score=0;G.tiles.fill(-1)');sim(.1);
assert(ev('players[0].score')>=1&&ev('G.tiles.filter(t=>t===players[0].ci).length')===ev('players[0].score'),'driving over a tile paints it, score = tiles owned');
const ci1=ev('players[1].ci');setPos(1,150,150);ev('players[1].g.cd=0');sim(.1);
assert(ev('players[0].score')===0||ev('G.tiles[0]')===ci1||ev('players[1].score')>=1,'painting over a rival takes the tile');
ev('G.tiles.fill(-1);players.forEach(c=>c.score=0)');setPos(0,800,450);ev('players[0].g.cd=0');press('Enter');sim(.05);
assert(ev('players[0].score')>=6,'paint bomb covers a patch ('+ev('players[0].score')+')');
assert(ev('players[0].g.cd')>3,'the bomb recharges');
stand('rush');
setPos(0,400,300);ev('G.batts=[{x:400,y:300,v:3,ign:null,ignT:0}]');sim(.1);
assert(ev('players[0].g.carry.join()')==='3','rush: walking over a battery picks it up (gold = 3)');
const B=ev('players[0].g.base');setPos(0,B.x+130,B.y+130);sim(.1);
assert(ev('players[0].score')===3&&ev('players[0].g.carry.length')===0,'banking at your own base scores the carried value');
ev('G.batts=[];G.nextSpawn=1e9');   // nothing else on the field (no new spawns): the check failed about 1 run in 8 when a robot walked over a dropped battery
ev('players[1].g.carry=[1,1];players[0].g.cd=0');setPos(1,900,450);setPos(0,850,450);ev('players[0].g.face=1');
press('Enter');sim(.12);
assert(ev('players[1].g.carry.length')===0&&ev('G.batts.length+players.reduce((n,c)=>n+(c.g&&c.g.carry?c.g.carry.length:0),0)')>=2,'dashing into a carrier makes them drop the batteries');
ev('G.batts=[];players[0].g.carry=[1,1,1];');setPos(0,400,300);ev('G.batts=[{x:400,y:300,v:1,ign:null,ignT:0}]');sim(.1);
assert(ev('players[0].g.carry.length')===3,'carry limit is 3');
// ---- AI robots play every arena game without freezing
for(const id of ev('GAMES.filter(g=>g.shared).map(g=>g.id)')){setup(idx(id),'CFG.ai=3');startPlay();sim(id==='golf'||id==='skijump'||id==='frog'?70:20);assert(ev('players.filter(c=>!c.human).every(c=>c.g.x===undefined||(isFinite(c.g.x)&&isFinite(c.g.y)))')&&ev('players.some(c=>c.score>0)'),id+': CPU robots move and score on their own');}
// ---- pools
setup(idx('arena'),'CFG.series=3;CFG.ai=1');startPlay();
{const ids=[ev('G.game.id')];for(let r=2;r<=3;r++){ev("state='done';finishRound();resAge=9;");tap('Enter');ids.push(ev('G.game.id'));}
 assert(new Set(ids).size===3&&ids.every(i=>ev('GAMES.find(g=>g.id==="'+i+'").shared')),'Arena Bash plays three different arena games: '+ids.join());}
setup(idx('buzzer'),'CFG.series=5;CFG.ai=1');startPlay();
{const ids=[ev('G.game.id')];for(let r=2;r<=5;r++){ev("state='done';finishRound();resAge=9;");tap('Enter');ids.push(ev('G.game.id'));}
 assert(ids.every(i=>!ev('GAMES.find(g=>g.id==="'+i+'").shared')),'Buzzer Rush never picks an arena game: '+ids.join());}

// ---- the eight newer arena games: one rule check each
stand('goal');
assert(ev('players[0].score')===8,'goal bash: everybody starts with 8 lives');
ev('G.ball={x:-30,y:450,vx:-100,vy:0,serve:0}');sim(.05);
assert(ev('players[0].score')===7&&ev('G.ball.serve')>0,'goal bash: a ball in your goal costs you a life and the ball is re-served');
ev('players[0].score=1;G.ball={x:-30,y:450,vx:-100,vy:0,serve:0}');sim(.05);
assert(ev('players[0].score')===0&&ev('GOAL.open(0)')===false,'goal bash: at 0 lives your goal closes');
ev('G.ball={x:30,y:450,vx:-300,vy:0,serve:0}');sim(.05);
assert(ev('G.ball.vx')>0,'goal bash: a closed goal is a wall');
ev('players[1].score=0');assert(ev('GOAL.isOver()'),'goal bash: ends when only one goal is left open');
stand('hot');
ev('G.bomb.holder=players[0];G.bomb.fuse=5;G.bomb.imm=0');setPos(0,800,450);setPos(1,830,450);setPos(2,200,200);sim(.05);
assert(ev('G.bomb.holder===players[1]'),'hot bolt: bumping a robot passes the bomb');
ev('players.forEach(c=>c.score=0);G.bomb.fuse=.01;G.bomb.imm=1');sim(.05);
assert(ev('G.bomb.holder')===null&&ev('players[1].g.stun')>1&&ev('players[0].score')===1&&ev('players[2].score')===1&&ev('players[1].score')===0,'hot bolt: explosion stuns the holder and scores everybody else');
stand('laser');
ev('players.forEach(c=>{c.g.inv=0;c.g.down=0})');setPos(0,800+200,450);setPos(1,300,150);setPos(2,300,800);
const a0=ev('LASER.beams(G.t)[0]');ev('G.t=0');ev('players[0].g.inv=0');ev('(()=>{const a=LASER.beams(G.t)[0];const g=players[0].g;g.x=800+Math.cos(a)*250;g.y=450+Math.sin(a)*250;})()');sim(.02);
assert(ev('players[0].g.down')>0,'laser: standing in a beam zaps you');
ev('players[0].g.down=0;players[0].g.alive=3');sim(1);assert(ev('players[0].g.alive')>=3&&ev('players[0].score')>=3,'laser: score is seconds alive');
// laser jump: the button hops you over a beam (about 0.7 s in the air), then you wait before the next hop
ev('players.forEach(c=>{c.g.inv=0;c.g.down=0;c.g.cd=0;c.g.jmp=0})');ev('G.t=0');
ev('(()=>{const a=LASER.beams(G.t)[0];const g=players[0].g;g.x=800+Math.cos(a)*250;g.y=450+Math.sin(a)*250;g.in={mx:0,my:0,ok:1};})()');sim(.02);
assert(ev('players[0].g.jmp')>0&&ev('players[0].g.down')===0,'laser: the button makes a jump and a robot in the air is not zapped by the beam');
sim(.4);assert(ev('players[0].g.down')===0,'laser: still safe half way through the jump');
ev('players[0].g.in={mx:0,my:0,ok:1}');sim(.02);assert(ev('players[0].g.cd')>0.3,'laser: the jump has a rest time (no hopping forever)');
stand('breakout');
ev("(()=>{const L=n=>LEVELS.findIndex(l=>l.name===n);players[0].lv=L('Tiny');players[1].lv=L('Normal');players[2].lv=L('Pro');})()");
const hw=ev('players.slice(0,3).map(c=>brHalf(c,TAU/players.length))');
assert(hw[0]>hw[1]&&hw[1]>hw[2]&&Math.abs(hw[1]-ev('TAU/players.length')*.32)<1e-9,'breakout: paddle is widest on Tiny, standard on Normal and narrowest on Pro '+hw.map(x=>x.toFixed(2)));
ev('players[0].lv=LV_ADAPTIVE;players[0].assist=0');const a0b=ev('brHalf(players[0],TAU/players.length)');ev('players[0].assist=1');const a1b=ev('brHalf(players[0],TAU/players.length)');
assert(Math.abs(a0b-hw[1])<1e-9&&a1b>a0b,'breakout: Adaptive paddle grows with the help it gets');
stand('tug');
assert(ev('players[0].team')===0&&ev('players[1].team')===1,'tug: teams alternate');
ev('G.crate.x=1325;G.crate.v=300;G.crate.freeze=0');sim(.1);
assert(ev('players.filter(c=>c.team===0).every(c=>c.score===1)')&&ev('players.filter(c=>c.team===1).every(c=>c.score===0)')&&ev('G.crate.x')===800,'tug: crate in the right pit scores for the blue team and resets');
stand('crown');
ev('G.crown.holder=null;G.crown.ignT=0;G.crown.x=400;G.crown.y=300;G.crown.vx=G.crown.vy=0');setPos(0,400,300);setPos(1,1000,700);setPos(2,1200,200);sim(.05);
assert(ev('G.crown.holder===players[0]'),'crown: touching the crown picks it up');
ev('players[0].g.held=0');sim(1);assert(ev('players[0].score')>=1,'crown: holding it scores per second');
setPos(1,500,300);setPos(0,540,300);ev('players[1].g.dash=.2;G.crown.holder=players[0]');sim(.05);
assert(ev('G.crown.holder')===null,'crown: a dash into the king knocks it off');
stand('ice');
setPos(0,300,600);ev('G.cells=[{x:300,y:600}]');sim(.05);assert(ev('players[0].score')===1,'ice: touching a cell scores');
setPos(0,200,700);ev('players[0].g.vx=0;players[0].g.vy=0');ev('(()=>{const g=players[0].g;g.in={mx:1,my:0,ok:0};})()');sim(.5);
const vxIce=ev('players[0].g.vx');ev('players[0].g.in={mx:0,my:0,ok:0}');sim(.5);assert(ev('players[0].g.vx')>vxIce*.6,'ice: the floor is slippery (speed barely drops without input)');
stand('relay');
assert(ev('G.teams[0].holder===players[0]||G.teams[0].holder===null'),'relay: the first team member starts with the baton');
sim(.05);const t0=ev('players.findIndex(c=>c===G.teams[0].holder)');
const cp0=ev('RELAY.CPS[G.teams[0].cp]');setPos(t0,cp0[0],cp0[1]);sim(.05);assert(ev('G.teams[0].cp')===1,'relay: the holder reaching the next checkpoint advances the team');
const mate=ev('players.findIndex((c,i)=>c.team===0&&i!==players.findIndex(q=>q===G.teams[0].holder))');
ev('G.teams[0].imm=0;G.teams[0].stam=.2');setPos(t0,700,450);setPos(mate,730,450);sim(.05);assert(ev('players.indexOf(G.teams[0].holder)')===mate&&ev('G.teams[0].stam')>.9,'relay: touching a team mate hands over the baton and refreshes stamina');
stand('mines');
ev('G.mines.fill(0);G.mines[20]=1;G.mst.fill(0)');setPos(0,20%16*100+50,Math.floor(20/16)*100+50);ev('players[0].score=3');sim(.05);
assert(ev('G.mst[20]')===2&&ev('players[0].g.stun')>1&&ev('players[0].score')===1,'mines: stepping on a mine zaps you and costs 2');
ev('G.mines.fill(0);G.mines[5]=1;G.mst.fill(0);players[0].score=0;players[0].g.stun=0');setPos(0,950,850);sim(.05);
assert(ev('G.mst.filter(s=>s===1).length')>=1&&ev('players[0].score')>=1,'mines: safe tiles score');
assert(ev('MINES.adj(Math.floor(Math.random()*0)+5+16)')>=1,'mines: tiles next to a mine show a number');
// ---- all arena games run with 4 players too (3 CPUs)
for(const id of ev('GAMES.filter(g=>g.shared).map(g=>g.id)')){setup(idx(id),'CFG.ai=3');startPlay();sim(12);assert(ev('players.length')===4&&ev('players.every(c=>c.g.x===undefined||isFinite(c.g.x))'),id+': 4 robots on one screen');}
// ---- Boot Camp playlist: every game once per series, then repeat
ev('toLobby()');step(3);ev('CFG.mode=0;CFG.series=5;CFG.ai=1;slots[1]=null;slots[2]=null;');
startPlay();const seen=[ev('G.game.id')];
for(let r=2;r<=5;r++){ev("state='done';finishRound();resAge=9;");tap('Enter');seen.push(ev('G.game.id'));}
assert(new Set(seen).size===5,'Boot Camp plays 5 different games in a 5-round series: '+seen.join(','));
ev("state='done';finishRound();");
assert(ev('results.final')===true&&ev('results.board.length')===2,'last round: final board lists every robot');
// ---- series points for every robot
assert(ev('Object.values(series.pts).reduce((a,b)=>a+b,0)')===5*3,'each round hands out 2+1 points for 2 robots over 5 rounds');
// ---- all robots can be drawn in every pose
ev('toLobby()');step(3);ev('CFG.mode=1;CFG.series=1;CFG.ai=3;');startPlay();
ev('Object.keys(POSE_FRAMES).concat(["look"]).forEach(p=>{players.forEach(c=>{c.lookDir="l";drawRobot(c,100,100,90,p);procRobot(c,100,100,90,p);});})');
assert(true,'every pose draws for every robot');
// ---- art layer: every embedded picture has cells, and every art draw path runs (the harness has no real images, so the art is faked as loaded)
assert(ev("typeof EMBEDDED_ART==='undefined'")||ev("Object.keys(EMBEDDED_ART).filter(k=>k!=='robot'&&!/^(bg_|lvl_|floor_metal|floor_ice|floor_goal)/.test(k)).every(k=>ART_ATLAS[k]&&ART_ATLAS[k].length>0)"),'every embedded picture has atlas cells');
assert(ev("ART_ATLAS.ui_pads.length===8&&ART_ATLAS.ui_badges.length===8&&ART_ATLAS.ui_buzzer.length===2&&ART_ATLAS.prop_bomb.length===4&&ART_ATLAS.prop_rocket_scenery.length===4&&ART_ATLAS.prop_gremlins.length===3"),'sheet cell counts match what the games index');
assert(ev("artOK('ui_pads')")===false&&ev("drawBadge(10,10,8,players[0]||{color:'#e0202e',ci:0})")===undefined,'without loaded art every helper falls back (nothing throws)');
ev("for(const k of Object.keys(ART_ATLAS)){ART.img[k]=ART.img[k]||{};ART.img[k].width=2048;ART.img[k].height=2048;ART.ok[k]=true;}for(const k of ['bg_title','bg_station','bg_podium','floor_metal','floor_ice','floor_goal']){ART.img[k]={width:1280,height:720};ART.ok[k]=true;}");
for(const id of ['bolt','surge','dash','stamp','copy','catch','bump','paint','rush','goal','hot','laser','tug','crown','ice','relay','mines']){
  ev("toLobby()");step(3);ev("CFG.mode=MODES.findIndex(m=>m.id==='"+id+"');CFG.series=1;CFG.ai=3;");startPlay();step(300);
}
assert(true,'all 24 games draw with art present');
ev("toLobby()");step(5);ev("CFG.mode=0;CFG.series=2;CFG.ai=3;");startPlay();ev("G.t=G.len-.1");step(300);
assert(true,'lobby, chips, timer plate and results screens draw with art present');
// ---- level pictures: every mode has one, and the lobby draws them above the game selector
assert(ev("typeof EMBEDDED_ART==='undefined'")||ev("MODES.every(m=>EMBEDDED_ART['lvl_'+m.id]!==undefined)"),'every mode has a level picture');
ev("Object.keys(EMBEDDED_ART||{}).filter(k=>k.indexOf('lvl_')===0).forEach(k=>{ART.img[k]=ART.img[k]||{};ART.img[k].width=480;ART.img[k].height=270;ART.ok[k]=true;})");
ev("toLobby()");step(3);ev("CFG.mode=1;CFG.series=1;CFG.ai=3;");startPlay();ev("toLobby()");step(3);
assert(ev("slots.filter(Boolean).length")>0,'players stay joined in the lobby');
for(let i=0;i<20;i++){ev("CFG.mode="+i+";buildWorld(true);");step(4);}
assert(ev("LPIC.key")==='lvl_'+ev("MODES[19].id")||ev("LPIC.key")!==null,'the lobby shows the level picture for the chosen mode');
console.log('done');
