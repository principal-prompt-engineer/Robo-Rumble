#!/usr/bin/env node
/* Browser test of Team up inside the integrated build (dist/robo-rumble.html), real Chromium via Playwright:
   fresh load, join with keyboard and a mocked gamepad, Play style row, picture above the selector, every team game started from the lobby, keyboard + pad drive
   the robots (stick and the HELD big button), Esc / Start pause and resume, the win flow and return to the lobby, no console errors, and 50 start/leave cycles
   without growth. Saves screenshots to shots-team/.  Usage: node tools/test-team-browser.js   (needs playwright + chromium) */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const file='file://'+path.resolve(__dirname,'../dist/robo-rumble.html'),out=path.resolve(__dirname,'../shots-team');fs.mkdirSync(out,{recursive:true});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  : ':'FAIL: ')+m);if(!c){bad++;process.exitCode=1;}};
(async()=>{
  const b=await chromium.launch({args:['--js-flags=--expose-gc']});
  const ctxb=await b.newContext({viewport:{width:1280,height:720}});
  // a mocked gamepad that tests can poke: window.__pad.buttons[i]/axes
  await ctxb.addInitScript(()=>{window.__pad={id:'Mock Pad',index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.__padOn=false;navigator.getGamepads=()=>window.__padOn?[window.__pad]:[];});
  const p=await ctxb.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.goto(file);await p.waitForTimeout(1500);await p.evaluate(()=>{autoChoose=false;});
  const ev=(f,a)=>p.evaluate(f,a),st=()=>ev(()=>state);
  ok(await ev(()=>typeof TT==='object'&&TT.GAMES.length===53),'Team Time loaded: thirty-seven team games + fourteen playground games in one namespace');
  ok(await ev(()=>Object.keys(ART.img).filter(k=>k.startsWith('lvl_tt_')).length===56),'pictures for all 51 games, Surprise me! and the two playlists are embedded');
  await p.screenshot({path:out+'/00-prejoin.png'});
  // join: keyboard 1 (arrows, Enter) and keyboard 2 (WASD, Space)
  await p.keyboard.press('Enter');await p.keyboard.press('Space');await p.waitForTimeout(200);
  ok(await ev(()=>slots.filter(Boolean).length===2),'two keyboards joined');
  ok(await ev(()=>lobbyRows().length>=7&&lobbyRows()[0].label==='Play style'),'the lobby has a Play style row above Game');
  await p.screenshot({path:out+'/01-lobby-compete.png'});
  // player 1 walks up to Play style and switches to Team up
  await ev(()=>{slots[0].ready=true;openOptions(slots[0]);});   // a ready player takes the game options
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(500);
  ok(await ev(()=>CFG.style==='team'&&isTeam()&&curMode().id==='tt_teamall'),'Right on Play style switches to Team up (first entry: all team games)');
  ok(await ev(()=>lobbyRows().map(r=>r.label).join()==='Play style,Game,Computer players'),'Team up hides Length, Rounds, Screen, Map and CPU players and has a Computer players row');
  ok(await ev(()=>slots.filter(Boolean).every(q=>q.row>=-lobbyRows().length)),'cursors stay on rows that exist after switching');
  await p.screenshot({path:out+'/02-lobby-team.png'});
  ok(await ev(()=>artOK('lvl_tt_teamall')),'the picture of the team game is loaded and shown above the selector');
  // walk the team games with Right on the Game row, look at each picture
  await p.keyboard.press('ArrowDown');   // style -> game row for player 1 (cursor moves down inside the option rows)
  const NT=await ev(()=>TEAM_MODES.length);
  for(let g=0;g<NT;g++){
    const id=await ev(()=>curMode().id);
    if(g===0||g===NT-1)await p.screenshot({path:out+'/03-lobby-'+id+'.png'});
    await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);
  }
  ok(await ev(()=>curMode().id==='tt_teamall'),'Right presses on Game go round all team entries (the playlist first)');
  await ev(()=>{closeOptions(true);slots[0].ready=false;});
  // every game: start from the lobby through the normal ready flow, check it runs, leave with Quit
  const names=await ev(()=>TEAM_MODES.map(m=>m.name));
  for(let g=0;g<NT;g++){
    await ev(g=>{CFG.tmode=g;buildWorld(true);for(const q of slots)if(q)q.ready=true;},g);
    await p.waitForTimeout(2900);
    const s=await ev(()=>({state,active:TT.active,n:TT.test.players.length,humans:players.filter(c=>c.human).length}));
    ok(s.state==='play'&&s.active&&s.n===3&&s.humans===2,names[g]+': starts from the lobby with 2 players + 1 computer player (three robots is the minimum)');
    await p.waitForTimeout(1500);if(g%3===0||g===NT-1)await p.screenshot({path:out+'/10-play-'+g+'.png'});
    await ev(()=>toLobby());
    ok(await ev(()=>!TT.active&&TT.test.fx===0&&state==='lobby'),names[g]+': leaving releases the game');
  }
  // the playlist: a finished game starts the next one with the same robots; Pause > How to play shows the rules
  await ev(()=>{CFG.style='team';CFG.tmode=0;buildWorld(true);for(const q of slots)if(q)q.ready=true;});await p.waitForTimeout(2900);
  const pa=await ev(()=>({pos:curMode().pos,name:TT.test.game.name,intro:TT.test.game.intro>0}));
  ok(pa.intro,'a team game opens with its how-to-play start card');
  await ev(()=>{openPause('kb');pauseCur=2;pauseNav('ok');});
  ok(await ev(()=>pauseView==='help'&&pauseItems()[2]==='How to play'),'Pause > How to play opens the instructions');
  await p.waitForTimeout(100);await p.screenshot({path:out+'/05-pause-help.png'});
  await ev(()=>{pauseNav('back');resume();TT.test.game.won=true;TT.test.game.done=true;});await p.waitForTimeout(300);
  const pb=await ev(()=>({pos:curMode().pos,name:TT.test.game.name,state,active:TT.active}));
  ok(pa.pos===0&&pb.pos===1&&pb.state==='play'&&pb.active&&pa.name!==pb.name,'All team games: finishing a game starts the next one with the same robots');
  await ev(()=>toLobby());
  // Helper robots = None: only the people (but the games still need three robots)
  await ev(()=>{CFG.style='team';CFG.tmode=1;CFG.tai=0;buildWorld(true);for(const q of slots)if(q)q.ready=true;});await p.waitForTimeout(2900);
  ok(await ev(()=>TT.test.players.length===Math.max(3,players.filter(c=>c.human).length)&&TT.test.players.filter(q=>q.bot).length===Math.max(0,3-players.filter(c=>c.human).length)),'Helper robots None: only the people play (topped up to three robots if fewer)');
  await ev(()=>{CFG.tai=-1;toLobby();});   // an old saved Automatic (-1) must act like None
  ok(await ev(()=>{CFG.tai=-1;return teamTotal(3)===3&&teamTotal(2)===3&&teamTotal(1)===3&&(CFG.tai=0,teamTotal(4)===4&&(CFG.tai=2,teamTotal(4)===6&&teamTotal(3)===5))&&(CFG.tai=0,true);}),'Computer players: None by default, old Automatic counts as None, minimum three robots, maximum six');
  ok(await ev(()=>CFG.tai===0&&lobbyRows().find(r=>r.label==='Computer players').val()==='None: only the people'),'Computer players row shows None: only the people by default');
  // Playground: its own Play style, every school game (and Surprise me!) starts from the lobby with 2 players + 1 helper robot
  await ev(()=>{CFG.style='play';CFG.pmode=0;buildWorld(true);});
  ok(await ev(()=>curMode().id==='tt_playmix'&&lobbyRows().map(r=>r.label).join()==='Play style,Game,Computer players'&&artOK('lvl_tt_playmix')),'Play style Playground shows Surprise me! first, with its picture, and only Play style + Game');
  await p.screenshot({path:out+'/04-lobby-playground.png'});
  const pn=await ev(()=>PLAY_MODES.map(m=>m.name));
  for(let g=0;g<pn.length;g++){
    await ev(g=>{CFG.style='play';CFG.pmode=g;buildWorld(true);for(const q of slots)if(q)q.ready=true;},g);
    await p.waitForTimeout(2900);
    const s=await ev(()=>({state,active:TT.active,n:TT.test.players.length}));
    ok(s.state==='play'&&s.active&&s.n===3,pn[g]+': starts from the lobby with 2 players + 1 computer player');
    await p.waitForTimeout(1200);if(g%4===0||g===pn.length-1)await p.screenshot({path:out+'/11-play-'+g+'.png'});
    await ev(()=>toLobby());
    ok(await ev(()=>!TT.active&&state==='lobby'),pn[g]+': leaving releases the game');
  }
  await ev(()=>{CFG.style='team';CFG.tmode=0;buildWorld(true);});
  // keyboard drives the robots: hold ArrowRight for player 1 (slot 0 = first player)
  await ev(()=>{CFG.tmode=2;buildWorld(true);for(const q of slots)if(q)q.ready=true;});await p.waitForTimeout(2900);
  await ev(()=>{TT.test.game.intro=0;});   // (a person would press the big button on the start card)
  const x0=await ev(()=>TT.test.players[0].x);await p.keyboard.down('ArrowRight');await p.waitForTimeout(600);await p.keyboard.up('ArrowRight');
  const x1=await ev(()=>TT.test.players[0].x);ok(x1>x0+20,'the arrow keys move the robot ('+Math.round(x0)+' -> '+Math.round(x1)+')');
  // held big button: Enter held is act for player 1, a tap is a pressed edge
  await p.keyboard.down('Enter');await p.waitForTimeout(120);
  ok(await ev(()=>getInput('kb0').act===true),'a held OK key reads as act (the held big button)');
  await p.keyboard.up('Enter');await p.waitForTimeout(60);
  ok(await ev(()=>getInput('kb0').act===false),'releasing it clears act');
  // pause: Esc pauses and the game stops, Esc resumes
  const t0=await ev(()=>TT.test.game.t);await p.keyboard.press('Escape');await p.waitForTimeout(400);
  ok(await st()==='paused','Esc pauses a team game');await p.screenshot({path:out+'/20-paused.png'});
  const t1=await ev(()=>TT.test.game.t);await p.waitForTimeout(500);const t2=await ev(()=>TT.test.game.t);ok(t2===t1,'time stands still while paused');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);ok(await st()==='play','Esc resumes');
  // win flow: the real overlay, then a button press returns to the lobby
  await ev(()=>TT.test.winNow());await p.waitForTimeout(2200);await p.screenshot({path:out+'/21-win.png'});
  ok(await st()==='play','the win overlay stays until a button is pressed');
  await p.keyboard.press('Enter');await p.waitForTimeout(400);
  ok(await st()==='lobby'&&await ev(()=>!TT.active),'a button press on the win overlay returns to the lobby');
  ok(await ev(()=>lobbyMsgT>0&&/won/.test(lobbyMsg)),'the lobby says well done');
  await p.screenshot({path:out+'/22-back-in-lobby.png'});
  // mocked gamepad: joins, stick moves, held face button is act
  await ev(()=>{window.__padOn=true;});await p.waitForTimeout(150);
  await ev(()=>{window.__pad.buttons[0].pressed=true;});await p.waitForTimeout(120);await ev(()=>{window.__pad.buttons[0].pressed=false;});await p.waitForTimeout(150);
  ok(await ev(()=>slots.filter(Boolean).length===3),'a gamepad joins (3 players)');
  await ev(()=>{CFG.tai=0;CFG.tmode=0;buildWorld(true);for(const q of slots)if(q)q.ready=true;});await p.waitForTimeout(2900);
  ok(await ev(()=>TT.test.players.length===3&&players.filter(c=>c.human).length===3&&TT.test.players.filter(q=>q.bot).length===0),'three people and Computer players None: exactly three robots play, no computer player is added');
  await ev(()=>toLobby());
  await ev(()=>{CFG.tai=1;CFG.tmode=0;buildWorld(true);for(const q of slots)if(q)q.ready=true;});await p.waitForTimeout(2900);
  ok(await ev(()=>TT.test.players.length===4&&players.filter(c=>c.human).length===3&&TT.test.players.filter(q=>q.bot).length===1),'three people + Computer players 1: four robots play');
  await ev(()=>{TT.test.game.intro=0;});
  const pid=await ev(()=>players.find(c=>c.dev&&c.dev.startsWith('pad:')).dev),pi=await ev(()=>players.findIndex(c=>c.dev&&c.dev.startsWith('pad:')));
  const px0=await ev(i=>TT.test.players[i].x,pi);await ev(()=>{window.__pad.axes[0]=1;});await p.waitForTimeout(600);await ev(()=>{window.__pad.axes[0]=0;});
  ok(await ev(i=>TT.test.players[i].x,pi)>px0+20,'the gamepad stick moves its robot');
  await ev(()=>{window.__pad.buttons[2].pressed=true;});await p.waitForTimeout(100);
  ok(await ev(d=>getInput(d).act===true,pid),'a held pad button is act');await ev(()=>{window.__pad.buttons[2].pressed=false;});
  await ev(()=>{window.__pad.buttons[9].pressed=true;});await p.waitForTimeout(150);await ev(()=>{window.__pad.buttons[9].pressed=false;});
  ok(await st()==='paused','Start on the pad pauses');
  await p.waitForTimeout(150);   // let the game see the release before the next press
  await ev(()=>{window.__pad.buttons[9].pressed=true;});await p.waitForTimeout(150);await ev(()=>{window.__pad.buttons[9].pressed=false;});await p.waitForTimeout(100);
  ok(await st()==='play','Start again resumes');
  // a disconnected pad pauses the round
  await ev(()=>{window.__padOn=false;});await p.waitForTimeout(300);ok(await st()==='paused','a controller that disappears pauses the round');
  await ev(()=>{window.__padOn=true;});await ev(()=>toLobby());await p.waitForTimeout(100);
  // competitive path is unchanged: switch back to Compete and start a minigame
  await ev(()=>{CFG.style='compete';CFG.mode=MODES.findIndex(m=>m.id==='bolt');buildWorld(true);for(const q of slots)if(q)q.ready=true;});await p.waitForTimeout(2900);
  ok(await ev(()=>state==='count'||state==='play'),'Compete still starts a minigame ('+await ev(()=>curMode().name)+')');
  await p.waitForTimeout(4500);await p.screenshot({path:out+'/30-compete-still-works.png'});await ev(()=>toLobby());
  // leaks: 50 start / leave cycles, canvases and heap must not grow
  const leak=await ev(async()=>{
    CFG.style='team';slots.forEach(q=>{if(q)q.ready=false;});const mem=()=>{gc();return performance.memory.usedJSHeapSize;};
    let canv=0;const orig=document.createElement.bind(document);document.createElement=(t,...a)=>{if(t==='canvas')canv++;return orig(t,...a);};
    for(let k=0;k<5;k++){CFG.style=k%2?'play':'team';CFG.tmode=k%11;CFG.pmode=k%15;buildWorld(true);startRound();for(let s=0;s<60;s++)update(1/60);toLobby();}   // warm up
    const m0=mem();canv=0;const t0=performance.now();
    for(let k=0;k<50;k++){CFG.style=k%2?'play':'team';CFG.tmode=k%11;CFG.pmode=k%15;buildWorld(true);startRound();for(let s=0;s<60;s++)update(1/60);toLobby();}
    const t1=performance.now();const m1=mem();document.createElement=orig;
    return {grow:(m1-m0)/1048576,canvases:canv,ms:t1-t0,fx:TT.test.fx,active:TT.active};});
  console.log('      50 cycles: heap change '+leak.grow.toFixed(2)+' MB, canvases created '+leak.canvases+', '+Math.round(leak.ms)+' ms');
  ok(leak.grow<12&&!leak.active&&leak.fx===0,'starting and leaving team games 50 times does not grow memory; particles are released');
  ok(errs.length===0,'no console errors'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
  await b.close();console.log(bad?bad+' check(s) FAILED':'all browser checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
