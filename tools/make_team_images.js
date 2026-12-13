#!/usr/bin/env node
/* Makes the ten lobby pictures of the team games: art/lvl_tt_<id>.jpg (480 x 270), taken from the real, built game (dist/robo-rumble.html).
   Default: each Team Time game's own menu picture (its thumb(x,y,w,h,t) drawn at 480 x 270): clean and readable at the small size the lobby shows it.
   --play: instead a real gameplay frame (three helper robots in the first three player colours play for a while), busier but shows the robots.
   Usage: node tools/make_team_images.js [--play] [id ...]
   Needs: npm i playwright && npx playwright install chromium.  After changing a team game's look, run this again and rebuild. */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const args=process.argv.slice(2),useThumb=!args.includes('--play'),want=args.filter(a=>!a.startsWith('--'));
const out=path.resolve(__dirname,'../art');fs.mkdirSync(out,{recursive:true});
const SECS={fire:14,tower:16,garden:16,cats:16,bakery:22,ducks:14,bridge:30,space:12,treasure:10,boat:14,shape:20,sheep:14,crew:14,rainbow:20,dragon:12,pizza:22,moon:12,rocket:16,dig:10,whale:9,snowman:30,taxi:14,fishing:18,butterfly:10,climb:12,puffling:14,carnival:12,hub:20,cops:10,ambulance:14,skydive:12,mission:30,jungle:6};   // how long the helper robots play before the frame is taken (something should be happening)
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.goto('file://'+path.resolve(__dirname,'../dist/robo-rumble.html'));await p.waitForTimeout(1500);   // the robot sheet needs a moment
  const ids=await p.evaluate(()=>TT.GAMES.map(g=>g.id));let n=0;
  for(let i=0;i<ids.length;i++){const id=ids[i];if(want.length&&!want.includes(id))continue;
    const url=await p.evaluate(([i,secs,useThumb])=>{
      const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d');
      if(useThumb){g.fillStyle='#0e1630';g.fillRect(0,0,480,270);TT.thumb(i,g,0,0,480,270,1.2);}
      else{TT.test.start(i,3);TT.test.run(secs);TT.drawOn(g,0,0,480,270);TT.stop();}
      return c.toDataURL('image/jpeg',.86);},[i,SECS[id]||12,useThumb]);
    fs.writeFileSync(path.join(out,'lvl_tt_'+id+'.jpg'),Buffer.from(url.split(',')[1],'base64'));n++;console.log('wrote art/lvl_tt_'+id+'.jpg');}
  if(!want.length||want.includes('playmix')){   // 'Surprise me!' in Playground: a collage of four school games with a question mark
    const url=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d');g.fillStyle='#0e1630';g.fillRect(0,0,480,270);
      const pick=['wolf','tag','simon','dodge'].map(id=>TT.GAMES.findIndex(x=>x.id===id));pick.forEach((gi,k)=>{const x=(k%2)*240,y=Math.floor(k/2)*135;g.save();g.beginPath();g.rect(x+3,y+3,234,129);g.clip();TT.thumb(gi,g,x+3,y+3,234,129,1.2);g.restore();});
      g.fillStyle='rgba(14,22,48,.55)';g.fillRect(0,0,480,270);g.fillStyle='#ffd23f';g.strokeStyle='#243050';g.lineWidth=10;g.font='900 190px sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('?',240,140);g.fillText('?',240,140);
      return c.toDataURL('image/jpeg',.86);});
    fs.writeFileSync(path.join(out,'lvl_tt_playmix.jpg'),Buffer.from(url.split(',')[1],'base64'));n++;console.log('wrote art/lvl_tt_playmix.jpg');}
  for(const [key,pick,label] of [['teamall',['fire','bridge','sheep','crew'],'ALL'],['playall',['wolf','tag','simon','dodge'],'ALL']]){   // the two playlist pictures: a collage of four games with the word ALL
    if(want.length&&!want.includes(key))continue;
    const url=await p.evaluate(([pick,label])=>{const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d');g.fillStyle='#0e1630';g.fillRect(0,0,480,270);
      pick.map(id=>TT.GAMES.findIndex(x=>x.id===id)).forEach((gi,k)=>{const x=(k%2)*240,y=Math.floor(k/2)*135;g.save();g.beginPath();g.rect(x+3,y+3,234,129);g.clip();TT.thumb(gi,g,x+3,y+3,234,129,1.2);g.restore();});
      g.fillStyle='rgba(14,22,48,.5)';g.fillRect(0,0,480,270);g.fillStyle='#7ee081';g.strokeStyle='#243050';g.lineWidth=10;g.font='900 120px sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(label,240,125);g.fillText(label,240,125);
      g.font='900 34px sans-serif';g.lineWidth=7;g.strokeText('one after the other',240,215);g.fillStyle='#fff';g.fillText('one after the other',240,215);
      return c.toDataURL('image/jpeg',.86);},[pick,label]);
    fs.writeFileSync(path.join(out,'lvl_tt_'+key+'.jpg'),Buffer.from(url.split(',')[1],'base64'));n++;console.log('wrote art/lvl_tt_'+key+'.jpg');}
  console.log('pictures:',n,'| page errors:',errs.length?errs:'none');await b.close();})();
