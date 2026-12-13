/* ---------- game modes: plug-ins (skill 08). The shell never knows the rules, it only calls these hooks ----------
   Robo Rumble has seven modes: BOOT CAMP (a playlist of different minigames, one per round) and one mode per minigame.
   The minigames themselves live in 28-minigames.js; this file only wraps them in the hook contract:
   plan(R)        picks the minigame and builds its seeded schedule (G.game, G.sched)
   fill(R)        nothing to place
   spawn(k,n)     robots have no position: returns {x:0,y:0}
   start()        round begins: every robot gets its per-game state c.g
   tick(dt)       advance the round clock
   touch(c,P,inp,dt)  one step for one robot (P = its difficulty row, inp = its buzzer input, human or CPU)
   over(humans)   true when the round should end (plus a 1.2 s delay in the shell)
   ai(c,dt,P)     CPU robot: returns an input object; aiTarget stays as a null no-op for the shell test
   progress(c)    DISTANCE-LIKE units used by Adaptive and the standings bars (100 = one point)
   status/top/banner/rank/resultText/bestOf   HUD and results;   drawItems/marks/options/summary   unused here */
const SCORE_UNIT=100;   // one point counts as this many "distance" units for Adaptive and the standings bars
function opt(m,k,d){const o=CFG.opt[m.id];return o&&o[k]!=null?o[k]:d;}
function setOpt(m,k,v){(CFG.opt[m.id]=CFG.opt[m.id]||{})[k]=v;saveCfg();}
function lenIdx(m){return clamp(CFG.len[m.id]!=null?CFG.len[m.id]:m.lenDef,0,m.lens.length-1);}
let bcOrder=[],bcKey='',bcPool=[];   // the playlist of the current series: indexes into GAMES, shuffled once per series
const BUZZER_GAMES=GAMES.filter(g=>!g.shared),ARENA_GAMES=GAMES.filter(g=>g.shared);
function shuffled(n,R){const a=[];for(let i=0;i<n;i++)a.push(i);for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function nextGameName(){return bcOrder.length&&series.round<series.n?bcPool[bcOrder[series.round%bcPool.length]].name:'';}
function poolPick(id,pool,R){   // one game per round from a pool, every game once before any repeats
  if(series.round<=1||!bcOrder.length||bcKey!==id){bcOrder=shuffled(pool.length,R);bcKey=id;bcPool=pool;}
  return pool[bcOrder[(series.round-1)%pool.length]];
}

function mkMode(id,name,desc,lens,lenDef,pick,pool){
  return {id,name,desc,lens,lenDef,
  plan(R){
    const g=pick(R);G.game=g;G.zones=[];
    G.v=g.lens[lenIdx(this)].v;G.len=g.cap(G.v);G.sched=g.plan(R,G.v);
  },
  fill(R){},
  spawn(k,n){return {x:0,y:0};},
  start(){
    G.t=0;G.parts=[];G.pops=[];G.shake=0;
    for(const c of players){c.score=0;c.lastT=0;c.finished=false;c.pose='idle';c.poseT=0;c.poseAge=0;c.fx=[];c.g=G.game.init(c);}
    flushEdges();
  },
  tick(dt){G.t+=dt;if(G.game.world&&doneT<=0)G.game.world(dt);stepFx(dt);},
  touch(c,P,inp,dt){G.game.step(c,inp,dt,P);},
  over(humans){
    if(G.t>=G.len)return true;
    if(G.game.isOver&&G.game.isOver())return true;
    if(players.every(c=>c.finished||c.out))return true;
    const h=players.filter(c=>c.human);
    if(h.length&&h.every(c=>c.finished)){let t=0;for(const c of h)t=Math.max(t,c.finT);return G.t-t>5;}   // CPUs get a moment more
    return false;
  },
  aiTarget(c){return null;},
  ai(c,dt,P){return G.game.ai(c,dt,P);},
  progress(c){return G.game.progress(c);},
  maxProgress(){return G.game.maxProgress();},
  barEnd(){return G.game.barEnd();},
  status(c){return G.game.status(c);},
  top(){return state==='count'?G.game.name:Math.max(0,Math.ceil(G.len-G.t))+' s';},
  banner(c){return G.game.banner(c);},
  rank(list){return list.slice().sort((a,b)=>G.game.rank(a,b));},
  resultText(c){return G.game.resultText(c);},
  bestOf(c){return G.game.bestOf(c);},
  get bestHigh(){return G.game?G.game.bestHigh!==false:true;},
  bestKey(){return G.game?G.game.id:id;},
  options(){return [];},
  summary(){
    const l=[G.game.name+(series.n>1?'  ('+series.round+' of '+series.n+')':'')];
    const nx=pool?nextGameName():'';if(nx)l.push('Next up: '+nx);
    return l;},
  marks(){return [];},
  drawItems(x){}};
}
const MODES=[
 mkMode('bootcamp','Boot Camp: buzzer + arena mixed','A different challenge every round, buzzer games and shared-screen arena games mixed. Win the most points over the series to become Robot of the Month!',
  [{n:'Short',v:0},{n:'Normal',v:1},{n:'Long',v:2}],1,R=>poolPick('bootcamp',GAMES,R),true),
 mkMode('buzzer','Buzzer Rush: buzzer games','Only the eight buzzer games: everyone has their own stage and a quick trigger finger.',
  [{n:'Short',v:0},{n:'Normal',v:1},{n:'Long',v:2}],1,R=>poolPick('buzzer',BUZZER_GAMES,R),true),
 mkMode('arena','Arena Bash: shared screen','Only the sixteen arena games: everybody on one screen, bumping, painting, racing and grabbing.',
  [{n:'Short',v:0},{n:'Normal',v:1},{n:'Long',v:2}],1,R=>poolPick('arena',ARENA_GAMES,R),true)
].concat(GAMES.map(g=>mkMode(g.id,g.name,g.blurb,g.lens,g.lenDef,()=>g)));
CFG.mode=clamp(CFG.mode|0,0,MODES.length-1);

/* ---------- TEAM MODES (play style 'Team up'): kind:'team' ----------
   A team mode is the shell's only view of a Team Time game. It has the full hook contract (so every shell screen can ask it things), but the shell
   only relies on three of them: start() builds the Team Time game from the robots in `players`, tick(dt) feeds it the inputs and returns true when
   the game says it is done, draw(x,y,w,h) paints it letterboxed. No scores, no ranks, no series points. Everything about the rules stays in tt/. */
function teamInput(c){const r=getInput(c.dev);return {mx:r.mx,my:r.my,pressed:r.ok>0,act:!!r.act||r.ok>0};}   // human -> Team Time: stick, a fresh press (edge count) and the held button
function mkTeamMode(g,gi){
  const id='tt_'+g.id;
  return {id,name:g.name,kind:'team',desc:g.blurb+' Team games have no scores and nothing can be lost: everybody wins together. Everybody plays together; add computer players in the settings if you want more robots (at least three robots always play).',
  lens:[{n:'Team game',v:0}],lenDef:0,gi,
  plan(R){},fill(R){},spawn(k,n){return {x:0,y:0};},
  start(){
    const list=players.map(c=>({color:c.color,name:(c.human&&CFG.names&&c.profName)?c.profName:COLOR_NAMES[c.ci],bot:!c.human,dev:c.dev}));
    TT.start(gi,list,{intro:true});
  },
  tick(dt){return TT.update(dt,players.map(c=>c.human?teamInput(c):null));},
  draw(x,y,w,h){TT.draw(x,y,w,h);},
  stop(){TT.stop();},
  touch(c,P,inp,dt){},over(humans){return false;},aiTarget(c){return null;},ai(c,dt,P){return NO_INPUT;},
  progress(c){return 0;},maxProgress(){return 100;},barEnd(){return 100;},status(c){return '';},top(){return g.name;},banner(c){return '';},
  rank(list){return list.slice();},resultText(c){return '';},bestOf(c){return null;},bestHigh:true,bestKey(){return id;},
  options(){return [];},summary(){return [g.name];},marks(){return [];},drawItems(x){}};
}
/* a playlist plays a whole group of team games one after the other (same players, new random jobs every game) */
function mkPlaylist(src,id,name,desc){
  const m=mkTeamMode(TT.GAMES[src[0].gi],src[0].gi);m.id=id;m.name=name;m.desc=desc;m.playlist=true;m.list=src;m.pos=0;m.top=()=>name;m.summary=()=>[name];
  m.start=function(){m.cur=src[m.pos];const lst=players.map(c=>({color:c.color,name:(c.human&&CFG.names&&c.profName)?c.profName:COLOR_NAMES[c.ci],bot:!c.human,dev:c.dev}));TT.start(m.cur.gi,lst,{intro:true});};
  m.draw=function(x,y,w,h){TT.draw(x,y,w,h);rrect(x+w-190,y+10,176,34,17,'rgba(14,22,48,.8)','rgba(255,255,255,.3)',2);txt('Game '+(m.pos+1)+' of '+src.length+': '+m.cur.name.split(' ')[0],x+w-102,y+28,14,'#fff','center');};
  return m;}
const TT_LIST=(typeof TT==='object'&&TT&&Array.isArray(TT.GAMES))?TT.GAMES.map((g,i)=>({g,i})):[];
const TEAM_MODES=TT_LIST.filter(o=>o.g.group==='team').map(o=>mkTeamMode(o.g,o.i));   // empty if Team Time is missing: the lobby then has no Play style row and Robo Rumble works as before
const PLAY_MODES=TT_LIST.filter(o=>o.g.group==='play').map(o=>mkTeamMode(o.g,o.i));   // the school games
if(TEAM_MODES.length>1){TEAM_MODES.unshift(mkPlaylist(TEAM_MODES.slice(),'tt_teamall','All team games','Every team game one after the other, with new jobs each time. Win a game and the next one starts.'));}
if(PLAY_MODES.length){   // 'Surprise me!': a random school game every time (not the same one twice in a row)
  const list=PLAY_MODES.slice(),mix=mkTeamMode(list[0].gi!==undefined?TT.GAMES[list[0].gi]:TT.GAMES[0],list[0].gi);
  mix.id='tt_playmix';mix.name='Surprise me!';mix.desc='A random school game: you do not know which one you get! Playground games are gentle: nobody is knocked out and everybody wins together.';mix.top=()=>'Surprise me!';mix.summary=()=>['Surprise me!'];
  mix.start=function(){let k;do{k=Math.floor(Math.random()*list.length);}while(list.length>1&&k===mix.last);mix.last=k;mix.cur=list[k];const lst=players.map(c=>({color:c.color,name:(c.human&&CFG.names&&c.profName)?c.profName:COLOR_NAMES[c.ci],bot:!c.human,dev:c.dev}));TT.start(list[k].gi,lst);};
  PLAY_MODES.unshift(mix);PLAY_MODES.splice(1,0,mkPlaylist(list,'tt_playall','All school games','Every school game one after the other. Win a game and the next one starts.'));}
CFG.tmode=clamp(CFG.tmode|0,0,Math.max(0,TEAM_MODES.length-1));CFG.pmode=clamp(CFG.pmode|0,0,Math.max(0,PLAY_MODES.length-1));
if(CFG.style==='team'&&!TEAM_MODES.length)CFG.style='compete';if(CFG.style==='play'&&!PLAY_MODES.length)CFG.style='compete';
