/* "Full screen" pill: slides in at the top when the mouse leaves the game or touches the top edge. Browsers require a click to enter. */
(function(){
  const root=typeof document!=='undefined'&&document.documentElement;
  if(!root||!root.requestFullscreen||!document.body||!document.body.appendChild)return;
  const b=document.createElement('button');b.textContent='⛶ Full screen';b.type='button';
  b.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9;display:none;box-sizing:border-box;padding:0 18px;line-height:1;border-radius:20px;border:1px solid #ffd23f;background:rgba(0,0,0,.8);color:#fff;font:bold 15px system-ui,sans-serif;cursor:pointer';
  document.body.appendChild(b);
  const full=()=>!!document.fullscreenElement||innerHeight>=screen.height-1;   // second test covers F11
  let timer=0;
  // equal space above and below: centred between the top of the page and the top of the lobby title's capitals (same sums as the lobby drawing)
  const place=()=>{
    const compact=VH<640,y=Math.max(compact?34:46,VH*(compact?.09:.13)),size=Math.min(64,VW/10,compact?44:64);
    const titleTop=y-size*.8,h=clamp(titleTop*.55,20,38);
    Object.assign(b.style,{top:Math.max(0,(titleTop-h)/2)+'px',height:h+'px',fontSize:Math.max(12,Math.min(15,h*.5))+'px'});
  };
  const hide=()=>{b.style.display='none';};
  const show=()=>{if(full())return;place();b.style.display='block';clearTimeout(timer);timer=setTimeout(hide,4000);};
  root.addEventListener('mouseleave',show);
  addEventListener('mousemove',e=>{if(e.clientY<8)show();});
  b.onclick=()=>{b.blur();hide();root.requestFullscreen().catch(()=>{});};
  document.addEventListener('fullscreenchange',hide);
})();
