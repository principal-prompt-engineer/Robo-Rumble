/* Battery through WebHID (experimental). Permission is asked once; allowed controllers are then read automatically. */
const battery={msg:'',devs:new Map()};   // HIDDevice -> {level, at}
function hidStandard(dev,id,view){   // any device that declares a battery usage in its report descriptor
  const walk=cs=>{for(const c of cs||[]){
    for(const r of c.inputReports||[]){if(r.reportId!==id)continue;let bit=0;
      for(const it of r.items||[]){const k=(it.usages||[]).findIndex(x=>x===0x00060020||x===0x00850065);
        if(k>=0){let v=0,s=bit+k*it.reportSize;for(let b=0;b<it.reportSize&&(s+b)>>3<view.byteLength;b++)v|=((view.getUint8((s+b)>>3)>>((s+b)&7))&1)<<b;
          return Math.min(100,Math.round(v/(it.logicalMaximum||100)*100))+'%';}
        bit+=it.reportSize*it.reportCount;}}
    const x=walk(c.children);if(x)return x;}return null;};
  return walk(dev.collections);
}
function decodeBattery(dev,id,view){
  const std=hidStandard(dev,id,view);if(std)return std;
  const at=i=>i>=0&&i<view.byteLength?view.getUint8(i):null,v=dev.vendorId,p=dev.productId;
  if(v===0x054c){
    const ds=p===0x0ce6||p===0x0df2,big=view.byteLength>40;
    const b=at(ds?(id===0x31?53:id===1&&big?52:-1):(id===0x11?31:id===1&&big?29:-1));
    if(b!=null)return 'about '+Math.min(100,(b&15)*10+5)+'%';
  }
  if(v===0x057e&&(id===0x30||id===0x21)){   // the pad only sends five levels, so show words rather than a false percentage
    const b=at(1);if(b!=null)return ['Empty','Very low','Low (about 50%)','Good','Full'][Math.min(4,b>>5)].replace('Low (about 50%)','Medium (about 50%)')+((b&16)?', charging':'');
  }
  return null;
}
function askBattery(d){
  if(d.vendorId===0x054c)d.receiveFeatureReport(d.productId===0x0ce6||d.productId===0x0df2?5:2).catch(()=>{});
  if(d.vendorId===0x057e)d.sendReport(1,new Uint8Array([0,0,1,64,64,0,1,64,64,2])).catch(()=>{});
}
async function watchHid(d){
  if(battery.devs.has(d))return;
  const s={level:'',at:0};battery.devs.set(d,s);
  try{if(!d.opened)await d.open();}catch(e){s.level='cannot open';return;}
  d.oninputreport=e=>{const t=performance.now();if(t-s.at<1000)return;const r=decodeBattery(d,e.reportId,e.data);if(r){s.level=r;s.at=t;}};
  askBattery(d);
}
const isPadHid=d=>(d.collections||[]).some(c=>c.usagePage===1&&(c.usage===4||c.usage===5));
if(typeof navigator!=='undefined'&&navigator.hid){
  navigator.hid.getDevices().then(l=>l.filter(isPadHid).forEach(watchHid));
  navigator.hid.addEventListener('connect',e=>{if(isPadHid(e.device))watchHid(e.device);});
  navigator.hid.addEventListener('disconnect',e=>battery.devs.delete(e.device));
  setInterval(()=>battery.devs.forEach((s,d)=>askBattery(d)),60000);
}
function padBattery(p){   // match by vendor and product; identical models are matched in order
  const m=/Vendor: *([0-9a-f]{4}) *Product: *([0-9a-f]{4})/i.exec(p.id)||/^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(p.id);
  if(!m)return '';
  const same=d=>d.vendorId===parseInt(m[1],16)&&d.productId===parseInt(m[2],16);
  const list=[...battery.devs].filter(([d])=>same(d));
  const n=pads().filter(q=>q.index<p.index&&q.id===p.id).length;
  return list[n]?list[n][1].level:'';
}
async function testBattery(){
  if(!navigator.hid){battery.msg='This browser has no WebHID. Try Chrome or Edge on a computer.';return;}
  try{
    const l=await navigator.hid.requestDevice({filters:[{usagePage:1,usage:4},{usagePage:1,usage:5}]});
    battery.msg=l.length?'':'No controller chosen.';l.forEach(watchHid);
  }catch(e){battery.msg='Could not read the device: '+e.message;}
}
const levelOf=s=>{const m=/(\d+)%/.exec(s||'');if(m)return +m[1]/100;const w={Full:1,Good:.75,'Very low':.25,Empty:0}[String(s).split(',')[0]];return w==null?null:w;};
