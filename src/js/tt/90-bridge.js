/* ===== bridge: the only door between Robo Rumble and Team Time. Robo Rumble decides WHO plays and feeds the inputs; Team Time runs the game. =====
   TT.GAMES            all game objects (group 'team': cooperative games; group 'play': playground games) ({id,name,blurb,color,...})
   TT.start(i,list)    start game i; list = [{color,name,dev?,bot?}] (humans first, helper robots after; at least 3, at most 6 entries)
   TT.update(dt,ins)   one step; ins[k] = {mx,my,act,pressed} for a human player k (null/undefined for a helper robot). Returns true when the game says it is done.
   TT.draw(x,y,w,h)    draws the game letterboxed (16:9) inside that rectangle of the host canvas
   TT.stop()           releases particles and off-screen canvases
   TT.drawOn(c2d,x,y,w,h)   the running game drawn on any 2D context
   TT.thumb(i,c2d,x,y,w,h,t)   a game's menu picture drawn on any 2D context (used to make the lobby pictures)
   TT.test             hooks for the automated tests (helper robots only) */
const GAMES=[typeof FireGame!=='undefined'&&FireGame,typeof TowerGame!=='undefined'&&TowerGame,typeof GardenGame!=='undefined'&&GardenGame,typeof CatGame!=='undefined'&&CatGame,typeof BakeryGame!=='undefined'&&BakeryGame,typeof DuckGame!=='undefined'&&DuckGame,typeof BridgeGame!=='undefined'&&BridgeGame,typeof SpaceGame!=='undefined'&&SpaceGame,typeof TreasureGame!=='undefined'&&TreasureGame,typeof BoatGame!=='undefined'&&BoatGame,typeof ShapeGame!=='undefined'&&ShapeGame,typeof SheepGame!=='undefined'&&SheepGame,typeof CrewGame!=='undefined'&&CrewGame,typeof RainbowGame!=='undefined'&&RainbowGame,typeof DragonGame!=='undefined'&&DragonGame,typeof PizzaGame!=='undefined'&&PizzaGame,typeof MoonGame!=='undefined'&&MoonGame,typeof RocketGame!=='undefined'&&RocketGame,typeof DigGame!=='undefined'&&DigGame,typeof WhaleGame!=='undefined'&&WhaleGame,typeof SnowmanGame!=='undefined'&&SnowmanGame,typeof TaxiGame!=='undefined'&&TaxiGame,typeof FishingGame!=='undefined'&&FishingGame,typeof ButterflyGame!=='undefined'&&ButterflyGame,typeof ClimbGame!=='undefined'&&ClimbGame,typeof PufflingGame!=='undefined'&&PufflingGame,typeof CarnivalGame!=='undefined'&&CarnivalGame,typeof HubGame!=='undefined'&&HubGame,typeof CopsGame!=='undefined'&&CopsGame,typeof AmbulanceGame!=='undefined'&&AmbulanceGame,typeof SkydiveGame!=='undefined'&&SkydiveGame,typeof MissionGame!=='undefined'&&MissionGame,typeof JungleGame!=='undefined'&&JungleGame,typeof LinecrewGame!=='undefined'&&LinecrewGame,typeof TightropeGame!=='undefined'&&TightropeGame,typeof DeliveryGame!=='undefined'&&DeliveryGame,typeof SubmarineGame!=='undefined'&&SubmarineGame,typeof WolfGame!=='undefined'&&WolfGame,typeof LightGame!=='undefined'&&LightGame,typeof StatuesGame!=='undefined'&&StatuesGame,typeof ChairsGame!=='undefined'&&ChairsGame,typeof ParcelGame!=='undefined'&&ParcelGame,typeof TagGame!=='undefined'&&TagGame,typeof MudGame!=='undefined'&&MudGame,typeof GooseGame!=='undefined'&&GooseGame,typeof SimonGame!=='undefined'&&SimonGame,typeof HopGame!=='undefined'&&HopGame,typeof EggGame!=='undefined'&&EggGame,typeof FlagGame!=='undefined'&&FlagGame,typeof DodgeGame!=='undefined'&&DodgeGame,typeof SardinesGame!=='undefined'&&SardinesGame,typeof BunnyGame!=='undefined'&&BunnyGame,typeof BeachDigGame!=='undefined'&&BeachDigGame,typeof FireworksGame!=='undefined'&&FireworksGame].filter(Boolean);
GAMES.forEach(g=>{g.group=g.group||'team';});   // 'team' = the cooperative Team Time games, 'play' = the playground (school) games
/* How-to-play text per game: one line per job (shown on the start card and under Pause > How to play) */
const HELP={
 fire:['PUMPER: stand at a hydrant or fountain and press the button again and again until the bucket is full.','CARRIER: take the full bucket from the Pumper and run it to the Firefighter (press next to each other to hand over).','FIREFIGHTER: the only one who can pour. Stand by the burning building and press the button. Jobs pass round with every fire.'],
 tower:['DIGGER: dig blocks from the pit.','CARRIER: carry blocks across to the builder.','BUILDER: stack the blocks on the tower. Pass blocks hand to hand with the button.'],
 garden:['GARDENER: plant a seed in a flower bed.','CLOUD: HOLD the button over a bed to water it.','SUN: HOLD the button over a bed to shine on it. Water and sun together make a rainbow flower!'],
 cats:['CATCHER: catch a cat and bring it over.','WASHER: HOLD the button at the tub to wash the cat.','DRYER: HOLD the button at the dryer, then pass the clean cat on.','MORE THAN THREE ROBOTS: a job with two robots gets two stations, and the cats wear a coloured bandana. Only work on the cats with YOUR colour, so everybody always has their own cats to look after.'],
 bakery:['FARMER: pick eggs, flour and berries.','BAKER: put them in the bowl, then HOLD the button at the oven.','WAITER: serve the cake to the houses.'],
 ducks:['BIRD: press near a bush to call a hidden duckling out.','BEAR: the only one who can wade through the pond. Carry the duckling.','RABBIT: stand on the gate pad and HOLD the button so the nest gate stays open while the Bear walks in.'],
 bridge:['SAWYER: take a log from the pile, then HOLD the button at the saw. Give the finished plank to the Engineer. (Press away from the saw to put a log back.)','CRANE: stand at the lever and HOLD the button to hold the plank steady.','ENGINEER: with a plank in your hands, HOLD the button at the bridge end to hammer it down. Crane and Engineer must hold at the same time.'],
 space:['Each robot has a room with a broken machine. The picture on it shows which tool it needs, and that tool is in ANOTHER room.','Take a tool from your toolbox (press), carry it to the hatch and hand it over (press next to a friend).','At your broken machine with the right tool, HOLD the button to fix it.'],
 treasure:['EVERYONE: walk INTO the chest together and keep pushing the same way. Two robots pushing get it rolling; more robots go faster.','STRONG: pushes twice as hard.','CLEARER: stand next to a big rock and HOLD the button to roll it into the sea. Follow the white arrows to the ship!'],
 boat:['LEFT OAR and RIGHT OAR: HOLD your button to row on your side. Both together = straight ahead, one only = the boat turns.','LANTERN: it is foggy and the rocks are hidden! Push the stick to point the light where you want to look, and HOLD the button for a big bright flash all round the boat. Tell the rowers where the rocks are!','Reach the lighthouse. Bumps are harmless.'],
 sheep:['RUNNER: fast! Chase sheep towards the pen (they run away from you).','BARKER: press the button for a big BARK that pushes every sheep nearby away.','WHISTLER: HOLD the button and the sheep walk towards you. Lead them to the gate!','GATE KEEPER: HOLD the button on the switch so the pen gate stays open.'],
 crew:['The ship flies a whole level, shown as a bar at the top. PROGRESS needs BOTH the ENGINE and the PILOT, both working and both with somebody holding the button. There are 9 stations and fewer crew: stand on a station and HOLD the button, then run to wherever you are needed.','SCIENCE: at each ? point the ship stops and a glowing thing appears. Hold the button at the SCIENCE station until the scan is done, then the journey goes on.','CANNONS (top, low, front): shoot the pink space BUGS that fly in. A bug that reaches the ship latches on and keeps breaking things until it is shot.','SHIELDS (top, low, front): when an orange plasma BOLT warning flashes, hold the matching shield. Bolts cannot be shot, only blocked, and the shield stays up for a moment after you let go.','Anything that gets hit smokes and stops working. A broken ENGINE or PILOT stops the ship. Hold the button next to a smoking station to fix it.'],
 rainbow:['POURER: HOLD the button at the fountain until the colour is READY.','TIMER: when the marker swings through the GREEN zone, press the button. If you miss, the green gets bigger, so nothing is lost.','BUILDER: take the finished arch from the rack (press), carry it to BUILD HERE and press to put it in the rainbow.'],
 dragon:['Everybody stands on an instrument: the DRUM, the BELL or the HORN (not the same one!).','Notes slide down towards the line. When a BIG glowing note reaches the line, press your button.','When all three big notes are played together it is a perfect chord. Eight perfect chords wake the dragon. The small notes are just for fun.'],
 pizza:['DOUGH: HOLD the button at the board to roll a pizza base for the next customer, then pass it on.','TOPPINGS: look at the customer\'s bubble and press at the bin of each topping it shows, then pass the pizza on.','WAITER: HOLD at the oven to bake the pizza, then carry it to the table with the same pizza picture and press.'],
 moon:['LANTERN: stand next to a flower and HOLD the button to give it light.','WATERING: stand next to a flower and HOLD the button to water it.','BEES: stand next to a flower and TAP the button three times to call the bees. A flower opens when it has light, water and bees.'],
 rocket:['SORTER: press next to a box on the belt to pick it up, then press at the bin with the same colour.','STACKER: press at a bin to take a box, carry it to the rocket and press. The rocket windows show which colours it still needs.','FUELER: HOLD the button at the fuel pump. When the rocket is full and fuelled it blasts off!'],
 dig:['COLUMN LOOKOUT: stand on your tower and PRESS to move your light until it is on the ★ column.','ROW LOOKOUT: stand on your tower and PRESS to move your light until it is on the ★ row. Where the two lights cross, the X shines.','DIGGER: walk to the shining X and HOLD the button to dig. The lookouts must keep holding!'],
 whale:['Everybody stands on a note bubble: LOW, MIDDLE or HIGH.','Listen to the whale. It sings a tune, one note at a time.','Then sing it back: press your button on your bubble when it is its turn in the tune. A wrong note just means the whale sings again.'],
 snowman:['ROLLER: HOLD the button and keep walking on the snow to roll a snowball. Pass it to a Stacker.','STACKER: carry the ball to BUILD HERE and press to stack it.','DRESSER: take a scarf, a carrot nose or a hat from the chest (press) and press next to the snowman to put it on.'],
 taxi:['Stand on a pedal and HOLD the button: LEFT turns the taxi left, RIGHT turns it right, GAS makes it go. Let go of the gas and the taxi slows down.','Every pedal is needed! Drive to the animal with the exclamation mark, then to its house.','Bumping into the edge is harmless. Five animals need a lift.'],
 fishing:['Everybody fishes from the dock. PRESS to cast your line.','Wait for the float to dip and the ! to show, then PRESS to hook the fish. Then HOLD the button to reel it in.','Every third fish is a BIG one: now EVERYBODY has to hold the button at the same time. A missed bite is fine, just cast again.'],
 butterfly:['Each robot has a net in its own colour and butterflies of its own colour to catch.','Walk next to one of your butterflies and PRESS to swing the net. Butterflies of another colour belong to a friend.','When everybody has caught theirs, a big rainbow butterfly appears. Go near it and swing your nets all together!'],
 climb:['SMASH the button as fast as you like to climb the mountain.','You are tied together with a rope, so the leader waits a little for the others. Climb as a team.','When the wind blows, everybody HOLDS the button to hang on tight. At the top, plant the flag!'],
 puffling:['TORCH: HOLD the button to shine a light. Pufflings can only be caught where it is lit (near a street lamp or in your torch light).','CATCHER: press next to a lit puffling to pick it up gently, then pass it to a Carrier.','CARRIER: take the puffling to the cliff and press to toss it in the air. It spreads its wings and flies out to sea!'],
 carnival:['Everybody has to go on every ride, together.','Walk ALL the robots onto the glowing pad of a ride. A ride never starts without everybody. When it says ALL ABOARD, wait a moment.','While the ride goes round, PRESS your button to cheer. When all six rides are done, the carnival is complete!'],
 hub:['Each driver runs one vehicle: the PLANE (airport to bus stop), the BUS (bus stop to ferry) or the FERRY (ferry to island). Stand at your vehicle\'s panel.','HOLD the button to drive. At a station, PRESS to turn round. Passengers climb on and off by themselves.','The flag above a passenger shows where they want to go. Many trips need two or three vehicles, so drivers take turns handing passengers on.'],
 cops:['CHASER: you are the fastest. Run at the thief and herd it towards your friends.','SIREN: press the button when you are near the thief: it gets dizzy for a moment. ROADBLOCK: press to drop traffic cones the thief has to run around.','When the thief is dizzy, TWO cops go right next to it and it is arrested. Catch three thieves!'],
 linecrew:['A storm has knocked out the power in four places. For each one there are three jobs, and after each repair the jobs rotate, so everybody does every job.','PACKER (at the depot): look at the work order and take the parts with the same colour frame to the truck. A pole down needs a new pole and a cross-arm, a broken line needs a cable reel and clamps, a transformer fault needs a transformer and a fuse.','DRIVER: steer the truck with the stick to the glowing spot on the road.','REPAIRER: press next to the truck to take a part, then press next to the fault to fit it. Do it twice and the lights come on!'],
 sub:['A yellow submarine explores a long cave. There are three jobs, and the crew swaps seats twice, so everybody does every job.','DEPTH: stick up and down to steer between the roof and the floor of the cave.','ENGINE: stick left and right to drive forward (or slowly backwards).','BUBBLES: press the button for a big friendly bubble ring. Fish swim away shy, and seaweed and sand that block the tunnel blow open. A pufferfish boings the sub backwards and a jellyfish gives it a tingle so it cannot be steered for a moment, but nobody is hurt.','Collect the pearls. In the treasure cave at the end everybody holds their button together to open the chest!'],
 delivery:['Packages come out of the depot on the belt. Everybody has the same job: deliver them all!','Press next to a box on the belt to take it. Look at the sticker: carry it to the building with the same colour and picture and press at its door.','Cars drive along the roads. If one bumps you, you are dizzy for a moment, but you keep your box.','A big crate with a 2 on it is too heavy for one robot: one robot presses to lift it, a friend presses at the same crate, and you carry it together to its building. It counts as two!'],
 fireworks:['Build each shell together, part by part, then fire it.','Stick: walk to the yellow box. Button: put the part on the shell, or light the fuse.','Where the colour stars go decides the shape in the sky. Nobody can lose.'],
 beachdig:['Dig one big hole on the beach until it is deep all the way across.','Stick: walk. Button: dig the sand under your feet.','A spot can only go one step deeper than its neighbours, so spread out.'],
 bunny:['Fetch the baby bunnies wearing your colour and climb to the carrot garden.','Stick: walk. Button: hop, or boing up when on a spring.','If you fall, a see-through block with your dot lets you walk across next time.'],
 tightrope:['One robot walks the high rope, the other two steady it from the ground. There are three acts and the jobs rotate, so everybody walks the rope once.','WALKER: HOLD the button to walk and let go to stand still. The stick leans your pole to help. When the wind is coming, stop!','HELPERS: stand on your pad and HOLD the button when the walker leans towards YOUR side (your pad lights up and says HOLD). The rope pulls them upright again.','If the walker falls, the safety net bounces them back up and the rope gets calmer each time.'],
 ambulance:['There are three patients and three jobs. After each patient the jobs rotate, so everybody does every job.','DRIVER: steer the ambulance with the stick to the patient, then to the hospital.','MEDIC (at the patient) and DOCTOR (at the hospital): look at the colour ring in the patient\'s bubble and take the treatment with the same colour, then press next to the patient.'],
 skydive:['Everybody jumps out of the plane and flies with the stick. The sky is seen from above.','A formation appears made of coloured rings. Fly into the ring with YOUR colour.','When everybody is in place, everybody HOLDS the button to grab hands. Make five formations, then open the parachutes together by pressing the button at the same time.'],
 mission:['A trip to the Moon and back in eight steps: launch, fly to the Moon, land, walk on the Moon, take off, re-entry, parachute, rescue boat.','Every step has ONE robot in charge, and the steps are shared out so everybody gets the same time at the controls. The name of the robot in charge is shown at the top.','Everybody else is the crew: when a bouncing arrow appears over you, press your button to say ALL OK. A step ends when the task is done and the crew has answered.'],
 jungle:['Everybody plays at the same time. Stick: run. Button: jump.','Jump over the thorn bushes. Jump onto the red mushroom to bounce up high. Jump out to the vine and HOLD the button to grab it, then let go to fly across the river.','If you fall in the river or touch thorns you pop back at the last checkpoint flag. Everybody has to reach the golden flag at the top.'],
 shape:['Heavy blocks lie at the edges. Stand next to a piece and HOLD the button; the dots above it show how many robots it needs.','One robot must be from the piece\'s own crew (the star).','Carry it to its dotted place in the middle to build the shape.']
};
GAMES.forEach(g=>{if(HELP[g.id]&&!g.help)g.help=HELP[g.id];});
function wrapText(s,maxW,size){ctx.font='700 '+size+'px '+FONT;const out=[];let line='';for(const w of String(s).split(' ')){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){out.push(line);line=w;}else line=t;}if(line)out.push(line);return out;}
/* start card: the game's name, what it is about and one line per job. The world waits until somebody presses a button (or 14 s pass). */
function drawIntro(g){const k=clamp(g.intro/.4,0,1);ctx.save();ctx.globalAlpha=Math.min(1,k);ctx.fillStyle='rgba(8,14,34,.82)';ctx.fillRect(0,0,W,H);
  txt(g.name.toUpperCase(),W/2,92,46,'#ffd23f');const bl=wrapText(g.blurb,W-260,22);bl.forEach((l,i)=>txt(l,W/2,138+i*28,22,'#fff'));
  let y=138+bl.length*28+26;const lines=g.help||(g.tipText?[g.tipText]:[]);
  for(const s of lines){const L=wrapText(s,W-300,20),h=L.length*25+18;rrect(110,y,W-220,h,14,'rgba(255,255,255,.1)','rgba(255,255,255,.25)',2);L.forEach((l,i)=>txt(l,134,y+25+i*25,20,'#fff','left'));y+=h+10;}
  txt('Press your big button to start!',W/2,H-46,26,'#7ee081');ctx.restore();}
function help(){if(!game)return null;return {name:game.name,blurb:game.blurb,lines:game.help||(game.tipText?[game.tipText]:[])};}
function cardArt(id,x,y,w,h,t){
  ctx.save();rr(x,y,w,h,18);ctx.clip();
  if(id==='fire'){ctx.fillStyle='#5b6a8c';ctx.fillRect(x,y,w,h);ctx.fillStyle='#8fd36a';ctx.fillRect(x+8,y+8,w-16,h-16);
    for(const [bx,by,bw,bh,c] of [[.08,.12,.34,.34,0],[.5,.1,.4,.38,1],[.12,.55,.4,.34,2],[.58,.58,.3,.3,3]]){const p=PAL[c];ctx.fillStyle='rgba(20,40,70,.25)';ctx.fillRect(x+w*bx+8,y+h*by+8,w*bw,h*bh);ctx.fillStyle=p.wall;ctx.fillRect(x+w*bx,y+h*by+h*bh*.6-4,w*bw,h*bh*.45);ctx.fillStyle=p.roof;ctx.fillRect(x+w*bx,y+h*by-6,w*bw,h*bh*.65);}
    const fx0=x+w*.7,fy0=y+h*.3;glow(fx0,fy0,60,'#ff7a1a',.7);for(let i=0;i<3;i++){ctx.fillStyle=['#ff6a1a','#ffb02e','#fff0a0'][i];ctx.beginPath();ctx.moveTo(fx0-16+i*4,fy0+4);ctx.quadraticCurveTo(fx0-8,fy0-26-i*4+Math.sin(t*7+i)*4,fx0,fy0-40+i*10+Math.sin(t*8)*3);ctx.quadraticCurveTo(fx0+10,fy0-20,fx0+16-i*4,fy0+4);ctx.fill();}
    Icons.drop(x+w*.3,y+h*.5,18+Math.sin(t*4)*2);}
  else if(id==='tower'){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#9bd8ff');g.addColorStop(1,'#cdeeb0');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='#8fd36a';ctx.fillRect(x,y+h*.78,w,h*.22);
    const C=['#ffb703','#8ecae6','#ff8fab','#9bd47f','#c3a6ff'];for(let i=0;i<5;i++){const bw=w*.3,bx=x+w*.5-bw/2+Math.sin(t*1.3+i)*(2+i*.5),by=y+h*.78-(i+1)*h*.12;ctx.fillStyle=C[i];ctx.fillRect(bx,by,bw,h*.12);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(bx,by,bw,5);ctx.fillStyle='#2a3d66';ctx.strokeStyle='#2a3d66';ctx.strokeRect(bx,by,bw,h*.12);ctx.fillStyle='#fff3c2';ctx.fillRect(bx+bw*.18,by+h*.03,bw*.16,h*.05);ctx.fillRect(bx+bw*.62,by+h*.03,bw*.16,h*.05);}
    const fy=y+h*.78-5*h*.12;ctx.fillStyle='#fff';ctx.fillRect(x+w*.5-1.5,fy-34,3,34);ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.moveTo(x+w*.5+1.5,fy-34);ctx.lineTo(x+w*.5+24+Math.sin(t*6)*3,fy-27);ctx.lineTo(x+w*.5+1.5,fy-20);ctx.fill();}
  else{const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#8fd8ff');g.addColorStop(1,'#a8e08a');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);glow(x+w*.8,y+h*.2,60,'#ffe066',.9);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(x+w*.8,y+h*.2,22,0,7);ctx.fill();
    ctx.fillStyle='#fff';for(const [dx,dy,r] of [[0,0,18],[20,-8,22],[42,0,18]]){ctx.beginPath();ctx.arc(x+w*.18+dx,y+h*.2+dy,r,0,7);ctx.fill();}
    for(let i=0;i<5;i++){ctx.fillStyle='rgba(80,170,255,.8)';ctx.fillRect(x+w*.2+i*8,y+h*.3+((t*90+i*17)%50),2,9);}
    for(let i=0;i<3;i++){const fx_=x+w*(.25+i*.25),fy_=y+h*.78;ctx.fillStyle='#4a9a3a';ctx.fillRect(fx_-2,fy_-34,4,34);const C=['#ff8fab','#ffe066','#c3a6ff'][i];for(let k=0;k<6;k++){const a=k*Math.PI/3+t*.5;ctx.fillStyle=C;ctx.beginPath();ctx.arc(fx_+Math.cos(a)*11,fy_-40+Math.sin(a)*11,8,0,7);ctx.fill();}ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(fx_,fy_-40,7,0,7);ctx.fill();}}
  ctx.restore();
}
let players=[],game=null,playCount=0,lastWon=false;
const MAXP=6;
function release(o,depth){   // free off-screen canvases held by a game object (layers, fog) so leaving a game gives the memory back
  if(!o||typeof o!=='object'||depth>2)return;
  for(const k of Object.keys(o)){const v=o[k];
    if(v&&typeof v==='object'){if(typeof v.getContext==='function'){try{v.width=v.height=0;}catch(e){}o[k]=null;}else if(!Array.isArray(v)&&depth<2)release(v,depth+1);}}
}
function start(i,list,opt){
  const n=clamp(list.length,3,MAXP);
  players=Array.from({length:n},(_,k)=>{const s=list[k]||{color:COLORS[k%COLORS.length],name:'Helper',bot:true};
    return {i:k,dev:s.bot?null:(s.dev||'host'),bot:!!s.bot,color:s.color,x:0,y:0,vx:0,vy:0,face:1,item:null,in:{mx:0,my:0,act:false,pressed:false}};});
  CNAMES.length=0;players.forEach((p,k)=>CNAMES.push((list[k]&&list[k].name)||'Robot'));
  if(game)release(game,0);
  lastWon=false;game=GAMES[i];FX.length=0;playCount++;game.shift=playCount;game.done=false;game.init();game.intro=(opt&&opt.intro)?14:0;game.tipText=game.tipText||'';
}
function update(dt,ins){
  if(!game)return true;
  animClock+=dt;
  if(game.intro>0){game.intro-=dt;if(ins&&ins.some(r=>r&&r.pressed))game.intro=0;return !!game.done;}
  for(const p of players){
    const r=ins&&ins[p.i];
    if(!p.bot&&r)p.in={mx:r.mx||0,my:r.my||0,act:!!r.act,pressed:!!r.pressed};
    else if(!p.bot)p.in={mx:0,my:0,act:false,pressed:false};
    else p.in=game.bot(p,dt);
  }
  game.update(dt);fxUpdate(dt);
  if(game.done)lastWon=!!game.won;
  return !!game.done;
}
function draw(x,y,w,h){
  if(!game)return;
  const s=Math.min(w/W,h/H),ox=x+(w-W*s)/2,oy=y+(h-H*s)/2;
  ctx.save();ctx.beginPath();ctx.rect(ox,oy,W*s,H*s);ctx.clip();ctx.translate(ox,oy);ctx.scale(s,s);
  try{game.draw();if(game.intro>0)drawIntro(game);}finally{ctx.restore();}
}
function stop(){
  FX.length=0;
  if(game){release(game,0);game.done=true;}
  game=null;players=[];
}
function drawOn(c2d,x,y,w,h){const old=ctx;ctx=c2d;try{draw(x,y,w,h);}finally{ctx=old;}}   // the running game on any 2D context (used for the lobby pictures)
function thumb(i,c2d,x,y,w,h,t){const g=GAMES[i];if(!g)return;const old=ctx;ctx=c2d;try{if(g.thumb)g.thumb(x,y,w,h,t||0);else cardArt(g.id,x,y,w,h,t||0);}finally{ctx=old;}}
/* test hooks: helper robots only, no host input */
const test={
  start(i,n){start(i,Array.from({length:n||3},(_,k)=>({color:COLORS[k%COLORS.length],name:CNAMES0[k%6],bot:true})));},
  step(dt){return update(dt||1/60,null);},
  run(seconds,maxLog){const log=[];let t=0;const G=game;for(let s=0;s<Math.round(60*seconds)&&!G.done;s++){update(1/60,null);t+=1/60;if(s%600===0)log.push(Math.round(t)+'s '+G.progress());}return {done:!!G.done,won:!!G.won,t:Math.round(t),prog:G.progress(),log};},
  /* the first `humans` seats are 'children' (not bots: the helper robots treat them as people). Their input comes from a simple cooperative stand-in written by the
     game's tester: game.child(p,dt) if the game has one, else the helper-robot policy; `lateSeconds` = they stand still for that long first. A stress test for mixed tables. */
  runMixed(i,n,humans,seconds,lateSeconds){start(i,Array.from({length:n},(_,k)=>({color:COLORS[k%COLORS.length],name:CNAMES0[k%6],bot:k>=humans})));const G=game;let t=0;
    for(let s=0;s<Math.round(60*seconds)&&!G.done;s++){const ins=[];for(const p of players){if(p.i<humans){if(t<(lateSeconds||0)){ins[p.i]={mx:0,my:0,act:false,pressed:false};continue;}
        if(G.child)ins[p.i]=G.child(p,1/60);else{p.bot=true;ins[p.i]=G.bot(p,1/60);p.bot=false;}}}update(1/60,ins);t+=1/60;}
    return {done:!!G.done,won:!!G.won,t:Math.round(t),prog:G.progress()};},
  winNow(){if(game)winNow(game);},   // trigger the real win flow (overlay, confetti, press-to-leave)
  get game(){return game;},get players(){return players;},get fx(){return FX.length;}
};
const CNAMES0=['Red','Blue','Yellow','Green','Orange','Purple'];
return {GAMES,start,update,draw,help,drawOn,stop,thumb,test,get active(){return !!game;},get won(){return lastWon;}};
