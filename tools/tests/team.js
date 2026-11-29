// Team Time games inside the integrated Robo Jam build (fake-DOM harness, helper robots only; same idea as Team Time's own tools/test.js and tools/test-roles.js).
// Every game must be WON by helper robots alone with 3, 4 and 6 players (no failure state, no deadlock), roles must be random and doubled up evenly,
// and Team Time must stay inside its one namespace.
const h=require('./_harness')(process.argv[2]);const {ev,assert}=h;
const N=ev('TT.GAMES.length'),names=ev('TT.GAMES.map(g=>g.name)');
const grp=ev('TT.GAMES.map(g=>g.group)');
assert(N===27&&grp.filter(x=>x==='team').length===13&&grp.filter(x=>x==='play').length===14,'thirteen team games and fourteen playground games registered ('+names.join(', ')+')');
assert(ev('typeof TT')==='object'&&ev('typeof FireGame')==='undefined'&&ev('typeof newRoles')==='undefined'&&ev('typeof handOver')==='undefined'&&ev('typeof botKit')==='undefined','Team Time lives inside the namespace TT (its game objects and kit are not global)');
for(const n of [3,4,6])for(let i=0;i<N;i++){
  ev('TT.test.start('+i+','+n+')');
  const r=ev('TT.test.run(240)');
  assert(r.won&&r.done,names[i]+' with '+n+' helper robots is won in '+r.t+' s');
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
