const canvas=$('field'),ctx=canvas.getContext('2d');function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function person(x,y,scale,pitcher=false){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);rect(-5,-26,10,7,'#dbaa7c');rect(-6,-29,12,4,pitcher?'#f1e6c7':'#d56e50');rect(-7,-26,4,3,pitcher?'#f1e6c7':'#d56e50');rect(-7,-18,14,13,pitcher?'#eee5c9':'#cf7257');rect(-9,-16,3,10,'#dbaa7c');rect(7,-16,3,10,'#dbaa7c');rect(-6,-5,5,12,'#d7dbc9');rect(2,-5,5,12,'#d7dbc9');rect(-7,6,7,3,'#192a2e');rect(2,6,7,3,'#192a2e');rect(-7,-6,14,2,'#263b39');if(pitcher){rect(-2,-14,4,6,'#315850');rect(-10,-10,4,5,'#8c5b37')}else{rect(10,-29,3,20,'#e9c48b');rect(8,-13,4,3,'#e9c48b')}ctx.restore()}
function fallbackField(){rect(0,0,640,280,'#17343e');rect(0,30,640,6,'#264b52');for(let y=40;y<104;y+=11){rect(0,y,640,7,y%2?'#355553':'#304b50');for(let x=0;x<640;x+=8){let n=(x*7+y*13)%23;rect(x,y,3,3,n<8?'#b1ac7d':n<15?'#638d7c':'#273f45')}}rect(0,103,640,24,'#18494b');rect(0,104,640,3,'#c4b77d');for(let x=40;x<640;x+=90){rect(x,109,35,10,'#225658');rect(x+4,112,27,2,'#97ac83')}poly([[0,127],[640,127],[640,280],[0,280]],'#446e51');for(let i=0;i<7;i++)poly([[i*120-240,280],[i*60+120,127],[i*60+155,127],[i*120-180,280]],'#4b7657');poly([[320,136],[470,280],[170,280]],'#a28559');poly([[320,144],[434,280],[206,280]],'#b69b6c');poly([[310,139],[320,135],[330,139],[320,145]],'#e3dcc0');poly([[318,144],[161,280],[164,280],[320,145]],'#d7d0ac');poly([[322,144],[479,280],[476,280],[320,145]],'#d7d0ac');rect(295,135,2,15,'#d7d0ac');rect(295,149,13,2,'#d7d0ac');rect(334,135,2,15,'#d7d0ac');rect(324,149,12,2,'#d7d0ac');person(303,138,.65);person(321,126,.45);poly([[280,246],[300,231],[338,231],[360,246],[341,258],[300,258]],'#c5ad7d');rect(312,238,18,3,'#e5dfc5');person(320,237,2,true);for(const x of [115,525]){rect(x,5,3,88,'#597875');rect(x-20,4,44,9,'#849d8d');for(let i=0;i<6;i++)rect(x-18+i*7,5,5,5,'#f4efb9')}rect(272,48,96,36,'#142e32');ctx.fillStyle='#d9edac';ctx.font='bold 12px monospace';ctx.fillText('ROOKIE PARK',280,64);ctx.font='8px monospace';ctx.fillText('01   NIGHT GAME',282,77)}
const stadium=$('stadiumArt');
if(typeof inlineCardArt!=='undefined')stadium.src=inlineCardArt['stadium/diamond-club.webp']||stadium.src;
function field(){ctx.clearRect(0,0,640,280);if(!stadium.complete||!stadium.naturalWidth)fallbackField()}
stadium.addEventListener('load',field);
stadium.addEventListener('error',field);
const magicTrails={ghost:['#c4b8ff','#eee6ff'],echo:['#d0a4ff','#f8e8ff'],meteor:['#ff9e58','#fff0a2'],tide:['#41e5de','#d6fff9'],thunder:['#fff292','#ffffff'],eclipse:['#ba8ff4','#f7e6ff']};
let pitchFrame=0;
function pitchAnimation(kind){
 const start=performance.now(),palette=magicTrails[kind],duration=palette?460:420;
 if(pitchFrame)cancelAnimationFrame(pitchFrame);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){field();return}
 function step(now){
  field();const t=Math.min(1,(now-start)/duration);
  if(t>=1){pitchFrame=0;return}
  const illustrated=stadium.complete&&stadium.naturalWidth;
  const calc=u=>illustrated?[246+u*195+Math.sin(u*(kind==='thunder'?13:3))*(kind==='tide'?15:7),147-u*14-Math.sin(u*Math.PI)*19]:[320+Math.sin(u*3)*7,205-u*62];
  if(palette){
   if(kind!=='ghost'||t<.35||t>.62)for(let i=6;i>=0;i--){const at=t-i*.055;if(at<0)continue;const [x,y]=calc(at);ctx.globalAlpha=1-i*.125;const size=i?3:6;rect(x,y,size,size,i?palette[0]:palette[1]);if(!i&&kind==='echo')rect(x-11,y+4,3,3,palette[0]);}
   ctx.globalAlpha=1;
  }else{const [x,y]=calc(t);rect(x,y,3,3,'#fff8d8')}
  pitchFrame=requestAnimationFrame(step);
 }
 pitchFrame=requestAnimationFrame(step)
}
field();



