const fs=require('node:fs'),vm=require('node:vm');
const source=['card-tuning','content','engine'].map(n=>fs.readFileSync((n==='card-tuning'&&process.env.CARD_TUNING)||'dist/'+n+'.js','utf8')).join('\n');
vm.runInNewContext(source+`
const priorities={
 combo:['dropCurve','curve','bait','strikeout','brawl','change','slider','echoCurve','lowSinker','sinker','rest','crisis','firstStrike'],
 counter:['counterFast','thunderSinker','catcherBlock','doubleplay','strong','lowSinker','splitter','organize','clutch','tideChange','sinker','dive','rest','crisis','pickoff'],
 magic:['emberChange','meteorFast','echoCurve','ghostSlider','eclipseFork','tideChange','thunderSinker','signSwap','firstStrike','moundVisit','rest','sinker','strong'],
};
const gear={combo:['timer','analysis','notebook','sign','tape','jacket'],counter:['mitt','textbook','gold','spikes','jacket','band'],magic:['practice','scouting','weight','rosin','jacket','band']};
function playRun(seed,style,forcedItem){
 const g=new Game(seed),s=g.s,stats={combo:0,counter:0,charged:0,spent:0,starterProc:0},picked=[],openers=[];
 const start=forcedItem||s.choices[0];if(forcedItem)s.choices=[forcedItem];g.begin();if(!g.startItem(start))throw Error('Invalid starting gear');
 let defeated=0,totalTurns=0,firstHp=null;
 const keep=id=>s.deck.filter(x=>x===id).length < (id==='emberChange'?2:id==='extreme'?1:3);
 for(let steps=0;steps<3500;steps++){
  const phase=s.phase;
  if(phase==='over'||phase==='won')return {seed,style,route:g.route.map(x=>x.name),start:items[start].name,status:phase,batters:defeated+(phase==='won'?1:0),hp:s.hp,totalTurns,firstHp,stats,openers,picked};
  if(phase==='reward'){
   defeated++;
   if(s.school===0&&g.isLastBatter)firstHp=s.hp;
   let chosen=s.deck.length<20&&priorities[style].find(id=>s.choices.includes(id)&&keep(id));
   if(!chosen&&s.deck.length<17)chosen=s.choices.find(id=>cardFamily[id]===style&&keep(id));
   if(s.school===0&&s.batter<2)openers.push({offers:s.choices.map(id=>cards[id].name),chosen:chosen?cards[chosen].name:null});
   if(chosen)picked.push(cards[chosen].name);
   g.reward(chosen);continue;
  }
  if(phase==='itemReward'){g.itemReward(gear[style].find(id=>s.choices.includes(id))||s.choices[0]);continue}
  if(phase==='dugout'||phase==='brush'){
   if(phase==='dugout'&&s.maxHp-s.hp>=9)g.restStop('heal');
   else if(g.removable(phase==='brush').includes('guard')&&s.deck.filter(id=>id==='guard').length>2)g.restStop('remove','guard');
   else if(g.removable(phase==='brush').includes('fast')&&s.deck.filter(id=>id==='fast').length>2)g.restStop('remove','fast');
   else g.restStop('skip');continue;
  }
  if(phase!=='play'){
   const next=s.hand.filter(c=>phase==='discard'||cards[c.id].pitch).sort((a,b)=>{
    if(phase==='discard')return Number(cards[a.id].magic)-Number(cards[b.id].magic)||Number(a.id==='emberChange')-Number(b.id==='emberChange')||cards[a.id].cost-cards[b.id].cost;
    return (cards[b.id].cost||0)-(cards[a.id].cost||0);
   })[0];
   if(!next||!g.choose(next.uid))throw Error('Stalled choice: '+phase);
   continue;
  }
  const a=g.intent(),need=Math.max(0,a.firstHit+a.hit*((a.count||1)-1)-s.shield);
  const hand=s.hand.filter(c=>g.canPlay(c.uid)).map(c=>({...c,def:cards[c.id],cost:g.cost(cards[c.id],c.uid),damage:g.damage(c.id,cards[c.id].random?.[0]??cards[c.id].damage),block:g.blockPreview(c.id)}));
  const lethal=hand.filter(c=>c.damage>=s.enemy).sort((a,b)=>a.cost-b.cost)[0];
  const heal=hand.find(c=>s.maxHp-s.hp>=4&&['rest','moundVisit'].includes(c.id));
  const attack=hand.filter(c=>c.damage>0).sort((a,b)=> attackScore(b)-attackScore(a));
  function attackScore(c){
    let value=c.damage+Math.min(need,c.block)*.9;
    const combo=c.def.pitch&&s.last&&s.last!==c.def.pitch;
    if(combo&&style==='combo')value+=2+(c.id==='curve'?2:0);
    if(c.id==='bait'&&combo&&need)value+=Math.min(need,c.def.hitReduction);
    if(c.id==='emberChange'&&style==='magic')value+=s.charge<buildTuning.chargeCap?(s.hand.some(x=>cards[x.id].magic)?6:3):0;
    if(c.def.magic&&style==='magic'&&!s.charge&&hand.some(x=>x.id==='emberChange'&&x.cost+c.cost<=s.energy))value*=.5;
    if(c.id==='counterFast'&&s.lastFullBlock&&style==='counter')value+=2;
    return value/(c.cost||.6);
  }
  const block=hand.filter(x=>need&&x.block).sort((a,b)=>((Math.min(need,b.block)+b.damage*.2)/(b.cost||.6))-((Math.min(need,a.block)+a.damage*.2)/(a.cost||.6)))[0];
  const potentialKill=attack.some(x=>attack.some(y=>x.uid!==y.uid&&x.cost+y.cost<=s.energy&&x.damage+y.damage>=s.enemy));
  const tactical=hand.find(c=>c.id==='shake'&&s.hand.length<=4)||hand.find(c=>c.id==='clutch'&&s.shield>=4&&attack.length);
  const c=heal||lethal||tactical||(block&&!potentialKill&&(need>=s.hp||style==='counter'||attack[0]?.block<need)?block:null)||attack[0]||hand.find(x=>['shake','breathe','crisis'].includes(x.id));
  if(!c){totalTurns++;g.endTurn();continue}
  if(c.def.pitch&&s.last&&c.def.pitch!==s.last)stats.combo++;
  if(c.id==='counterFast'&&s.lastFullBlock)stats.counter++;
  if(c.def.magic&&s.charge){stats.charged++;stats.spent+=s.charge}
  if(start==='gold'&&g.gearPitch(c.def)?.gold||start==='spikes'&&g.gearPitch(c.def)?.spikes||start==='textbook'&&g.textbookReady(c.def)||start==='rosin'&&s.fastCount===0&&c.def.pitch==='패스트볼'||start==='weight'&&c.def.pitch==='패스트볼')stats.starterProc++;
  if(!g.play(c.uid))throw Error('Card did not play');
 }
 throw Error('Too many steps: '+seed+' '+style);
}
const representative=[...new Map(Array.from({length:100},(_,seed)=>[seededRoute(seed).join(''),seed])).values()];
const seeds=holdout?Array.from({length:32},(_,i)=>1000+i*17):[39,92,...representative.filter(s=>s!==39&&s!==92)];
const results=itemsOnly?['gold','textbook','spikes','rosin','weight'].flatMap(id=>seeds.map(seed=>playRun(seed,'counter',id))):Object.keys(priorities).flatMap(style=>seeds.map(seed=>playRun(seed,style)));
console.log(JSON.stringify({seeds,results},null,2));
`,{console,holdout:process.env.HOLDOUT==='1',itemsOnly:process.env.ITEMS==='1'});
