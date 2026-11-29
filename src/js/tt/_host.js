/* The host side of Team Time: this object literal is evaluated in Robo Jam's own scope (tools/build.js passes it as HOST) and maps the few things
   Team Time must share with Robo Jam. Everything is looked up lazily, so load order does not matter. */
{
  ctx,
  colors:COLORS,
  poses:()=>POSE_FRAMES,
  sheet:hex=>robotSheet({color:hex}),
  ac:()=>{audioInit();if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}return AC;},
  muted:()=>isMuted()
}
