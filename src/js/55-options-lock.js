/* Game options: the first player to press Ready chooses while the others get ready. OK = done; after that any ready player
   can take the options with Up or Down. One at a time, and the countdown only runs while nobody is choosing. */
const LOCK_IDLE=20,SET_IDLE=30;
let optLock=null,optDone=false,autoChoose=true,setOwner=null,setIdle=0;   // optLock {p,cur,t}; setOwner = device that opened lobby Settings
const lockName=()=>'P'+(optLock.p.slot+1);
function sayLocked(){lobbyMsg=lockName()+' is choosing the game options';lobbyMsgT=2;}
function openOptions(p){
  if(optLock){if(optLock.p!==p)sayLocked();return;}
  graceT=0;optLock={p,cur:0,t:0};
}
function closeOptions(done){optLock=null;graceT=0;if(done)optDone=true;}
function changeOption(r,d){
  const sig=()=>lobbyRows().map(x=>x.val()).join('|'),before=sig();
  r.adj(d);
  if(sig()!==before)optionsChanged();   // nobody starts a round they did not agree to
}
function optionsNav(act){
  const rows=lobbyRows(),n=rows.length;optLock.t=0;optLock.cur=Math.min(optLock.cur,n-1);
  if(act==='up')optLock.cur=(optLock.cur+n-1)%n;
  else if(act==='down')optLock.cur=(optLock.cur+1)%n;
  else if(act==='left'||act==='right')changeOption(rows[optLock.cur],act==='left'?-1:1);
  else if(act==='ok')closeOptions(true);
  else if(act==='back'){optLock.p.ready=false;closeOptions();}
}
const gone=dev=>String(dev).startsWith('pad:')&&!findPad(dev);
function lockTick(dt){
  if(optLock){
    const p=optLock.p;optLock.t+=dt;
    if(optLock.t>LOCK_IDLE)closeOptions(true);
    else if(slots[p.slot]!==p||!p.ready||gone(p.dev))closeOptions();
  }
  if(!optLock&&!optDone&&autoChoose&&!set.open){const p=slots.find(q=>q&&q.ready&&!gone(q.dev));if(p)openOptions(p);}   // first ready, or next in line
  if(set.open)setIdle+=dt;
}
/* lobby Settings follows the same rule: only whoever opened it can drive it (any keyboard set counts as the keyboard) */
function claimSettings(dev){
  if(optLock&&optLock.p.dev!==dev&&!(dev==='kb'&&optLock.p.dev.startsWith('kb'))){sayLocked();return false;}
  closeOptions();setOwner=dev;setIdle=0;return true;
}
function mayDriveSettings(dev){
  const o=String(setOwner);
  const ok=o==='null'||o==='mouse'||o===dev||(o.startsWith('kb')&&dev.startsWith('kb'))||gone(o)||setIdle>SET_IDLE;
  if(ok){if(o!==dev&&!o.startsWith('kb')&&o!=='mouse')setOwner=dev;setIdle=0;}
  return ok;
}
