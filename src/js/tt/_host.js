/* The host side of Team Time: this object literal is evaluated in Robo Rumble's own scope (tools/build.js passes it as HOST) and maps the few things
   Team Time must share with Robo Rumble. Everything is looked up lazily, so load order does not matter. */
{
  ctx,
  colors:COLORS,
  poses:()=>POSE_FRAMES,
  sheet:hex=>robotSheet({color:hex}),
  ac:()=>{audioInit();if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}return AC;},
  muted:()=>isMuted(),
  bg:k=>artOK(k)?ART.img[k]:null,   // a whole picture (bg_*), or null while it is missing or loading
  kit:(k,i)=>{const c=typeof ART_ATLAS!=='undefined'&&ART_ATLAS[k]&&ART_ATLAS[k][i];return (c&&artOK(k))?{im:ART.img[k],c}:null;}   // a sprite of a kit_* atlas (cut from the Gemini sheets), or null while the picture is missing or loading
}
