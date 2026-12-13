#!/usr/bin/env node
/* Captures one gameplay picture per minigame from the real, built game (dist/robo-rumble.html) into art_src/levels/raw/.
   Usage: node tools/make_level_images.js bolt surge ...   then   python3 tools/make_level_images.py   (resizes, makes the three mode collages, writes art/lvl_*.jpg)
   Needs: npm i playwright && npx playwright install chromium */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=path.resolve(__dirname,'../art_src/levels/raw');fs.mkdirSync(out,{recursive:true});
const ids=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(__dirname,'../dist/robo-rumble.html')+'?seed=11');await p.waitForTimeout(1200);
  await p.keyboard.press('Enter');await p.keyboard.press('Space');await p.keyboard.press('KeyO');await p.waitForTimeout(300);
  for(const id of ids){
    await p.evaluate(id=>{CFG.mode=MODES.findIndex(m=>m.id===id);CFG.ai=1;CFG.series=1;for(const q of slots)if(q)q.ready=true;},id);
    await p.waitForTimeout(6500);await p.keyboard.down('ArrowRight');await p.waitForTimeout(4200);
    await p.screenshot({path:out+'/'+id+'.png'});await p.keyboard.up('ArrowRight');
    await p.evaluate(()=>{toLobby();});await p.waitForTimeout(300);
  }
  console.log('captured',ids.length,'| page errors:',errs.length?errs:'none');await b.close();})();
