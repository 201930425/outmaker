// Audio is presentation-only. No combat or save state depends on playback.
const Sound=(()=>{
 const defaults={on:true,music:22,effects:55};
 const key='outmaker.sound.v1', names=['menu','battle','hit','block','proc'];
 const files=Object.fromEntries(names.map(name=>[name,'audio/'+name+'.mp3']));
 const url=name=>typeof inlineAudio==='undefined'?files[name]:inlineAudio[files[name]]||files[name];
 const scoped=(n,fallback)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(100,n)):fallback;
 let prefs={...defaults};
 try{const s=JSON.parse(localStorage.getItem(key));if(s)prefs={on:s.on!==false,music:scoped(s.music,defaults.music),effects:scoped(s.effects,defaults.effects)};}catch{}
 let ctx,musicGain,fxGain,source=null,active=null,scene='menu',token=0,unlocked=false;
 const buffers=new Map(),booting=new Map();
 function load(name){
  if(buffers.has(name))return Promise.resolve(buffers.get(name));
  if(!booting.has(name))booting.set(name,fetch(url(name)).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();}).then(b=>ctx.decodeAudioData(b)).then(b=>{buffers.set(name,b);return b;}).catch(()=>null).finally(()=>booting.delete(name)));
  return booting.get(name);
 }
 function mix(){
  if(!ctx)return;
  musicGain.gain.setTargetAtTime(prefs.on?prefs.music/100:0,ctx.currentTime,.012);
  fxGain.gain.setTargetAtTime(prefs.on?prefs.effects/100:0,ctx.currentTime,.006);
 }
 function refresh(){
  if(!ctx)return;
  const next=prefs.on&&prefs.music>0&&unlocked&&!document.hidden?scene:null;
  if(active===next)return;
  const request=++token;
  active=next;
  if(source){source.stop();source.disconnect();source=null;}
  if(!next)return;
  load(next).then(buffer=>{
   if(request!==token||!buffer){if(request===token&&!buffer)active=null;return;}
   const own=ctx.createBufferSource();own.buffer=buffer;own.loop=true;
   // Swingshot includes an intro. The creator marks the loop at 11.36 s.
   if(next==='menu'&&buffer.duration>12)own.loopStart=11.36;
   own.connect(musicGain);own.start();source=own;
  });
 }
 function unlock(){
  if(!prefs.on)return;
  const Type=window.AudioContext||window.webkitAudioContext;
  if(!Type)return;
  if(!ctx){
   try{ctx=new Type();musicGain=ctx.createGain();fxGain=ctx.createGain();musicGain.connect(ctx.destination);fxGain.connect(ctx.destination);mix();}
   catch{return;}
  }
  if(ctx.state!=='running'){ctx.resume().then(ready).catch(()=>{});}else ready();
 }
 function ready(){
  if(!unlocked){unlocked=true;for(const name of ['hit','block','proc'])load(name);}
  refresh();
 }
 function play(name){
  if(!ctx||!unlocked||!prefs.on||!prefs.effects||document.hidden||!['hit','block','proc'].includes(name))return;
  const at=performance.now();
  load(name).then(buffer=>{
   if(!buffer||performance.now()-at>500||!prefs.on||!prefs.effects||document.hidden)return;
   const own=ctx.createBufferSource();own.buffer=buffer;own.connect(fxGain);
   own.onended=()=>own.disconnect();own.start();
  });
 }
 function change(changes){
  Object.assign(prefs,changes);
  try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}
  mix();refresh();if(prefs.on)unlock();
 }
 function setScene(name){if(scene!==name){scene=name;refresh();}}
 document.addEventListener('click',unlock,true);
 document.addEventListener('visibilitychange',refresh);
 return {setScene,play,change,get settings(){return {...prefs};}};
})();
