const vm=require('node:vm'),fs=require('node:fs');
vm.runInNewContext(fs.readFileSync(process.env.CARD_TUNING||'dist/card-tuning.js','utf8')+fs.readFileSync('dist/content.js','utf8')+fs.readFileSync('dist/engine.js','utf8')+`
const preferred={
 base:[],
 fast:['meteorFast','firstStrike','repeat','two','power','inside','aggressive','rest','guard'],
 combo:['echoCurve','ghostSlider','dropCurve','bait','curve','change','slider','strikeout','rest','sinker','firstStrike'],
 defense:['tideChange','thunderSinker','catcherBlock','lowSinker','strong','sinker','doubleplay','organize','clutch','splitter','rest','moundVisit']
};
const itemPrefs={base:['jacket','band','towel'],fast:['rosin','weight','gun','jacket','band'],combo:['scouting','analysis','sign','notebook','tape','jacket'],defense:['mitt','gold','spikes','textbook','band','jacket']};
function ranked(opts,priority){return priority.find(id=>opts.includes(id))}
function playRun(seed,style,startingItem){
 const g=new Game(seed),s=g.s, wins=[],turns=[0,0,0],loss=[0,0,0],skips=[0,0,0],clears=[];
 if(startingItem)s.choices=[startingItem];const start=ranked(s.choices,itemPrefs[style])||s.choices[0];g.begin();g.startItem(start);
 for(let moves=0;moves<2500;moves++){
  if(s.phase==='over'||s.phase==='won'){
   if(s.phase==='won'){wins.push([s.school,s.batter]);turns[s.school]++;clears.push(s.hp)}
   return {seed,route:g.route.map(s=>s.id),style,start,status:s.phase,defeated:wins.length,hp:s.hp,school:s.school+1,batter:s.batter+1,first:{turns:turns[0],damage:loss[0],skips:skips[0],endHp:clears[0]??null}};
  }
  if(s.phase==='reward'){wins.push([s.school,s.batter]);turns[s.school]++;if(g.isLastBatter)clears.push(s.hp);
   const id=s.deck.length<19&&ranked(s.choices,preferred[style]);if(!id)skips[s.school]++;g.reward(id);continue;}
  if(s.phase==='itemReward'){g.itemReward(ranked(s.choices,itemPrefs[style])||s.choices[0]);continue;}
  if(s.phase==='dugout'||s.phase==='brush'){if(s.phase==='dugout'&&s.maxHp-s.hp>=6)g.restStop('heal');else if(style!=='base'&&s.deck.filter(id=>id==='guard').length>2&&g.removable().includes('guard'))g.restStop('remove','guard');else g.restStop('skip');continue;}
  if(s.phase==='discard'){const c=s.hand.find(x=>cards[x.id].type==='tactic')||s.hand.find(x=>cards[x.id].type==='defense')||s.hand[0];g.choose(c.uid);continue;}
  if(s.phase==='upgrade'||s.phase==='discount'){g.choose(s.hand.find(c=>cards[c.id].pitch).uid);continue;}
  const incoming=g.incoming(),need=incoming.a.firstHit+incoming.a.hit*(incoming.a.count-1), netNeed=Math.max(0,need-s.shield);
  const hand=s.hand.filter(c=>g.canPlay(c.uid)).map(c=>({...c,d:cards[c.id],block:g.blockPreview(c.id),damage:g.damage(c.id,cards[c.id].random?.[0]??cards[c.id].damage),cost:g.cost(cards[c.id],c.uid)}));
  const kill=hand.find(c=>c.damage>=s.enemy), recover=hand.find(c=>s.maxHp-s.hp>=4&&['rest','moundVisit'].includes(c.id));
  const attack=hand.filter(c=>c.damage>0).sort((a,b)=>{
   function score(c){const fast=style==='fast'&&c.d.pitch==='패스트볼'?1:0,combo=style==='combo'&&s.last&&c.d.pitch!==s.last?1:0;
    return (c.damage+Math.min(netNeed,c.block)+(c.id==='bait'&&s.last&&s.last!==c.d.pitch&&netNeed?4:0)+fast+combo)/(c.cost||.5)}
   return score(b)-score(a);
  });
  const pair=attack.some(a=>attack.some(b=>a.uid!==b.uid&&a.cost+b.cost<=s.energy&&a.damage+b.damage>=s.enemy));
  const block=netNeed?hand.filter(x=>x.block>0).sort((a,b)=>Math.min(netNeed,b.block)/(b.cost||.5)-Math.min(netNeed,a.block)/(a.cost||.5))[0]:null;
  const draw=hand.find(c=>c.id==='shake'&&s.hand.length<=4);
  const booster=hand.find(c=>c.id==='clutch'&&s.shield>=4&&attack.length>0)||hand.find(c=>c.id==='aggressive'&&attack.some(a=>a.d.pitch==='패스트볼'&&2*a.damage>=s.enemy));
  const c=recover||kill||draw||booster||(!pair&&block)||attack[0]||hand.find(c=>['shake','breathe','crisis'].includes(c.id));
  if(c)g.choose(c.uid);else{const before=s.hp;turns[s.school]++;g.endTurn();loss[s.school]+=before-s.hp}
 }
 throw Error('too many steps: '+seed+' '+style);
}
const seeds=[...new Map(Array.from({length:100},(_,seed)=>[seededRoute(seed).join(''),seed])).values()];
const builds=Object.keys(preferred).map(style=>({style,runs:seeds.map(seed=>playRun(seed,style))}));
const forced=['jacket','rosin'].map(item=>({item,runs:seeds.map(seed=>playRun(seed,'fast',item))}));
console.log(JSON.stringify({builds,forced},null,2));
`,{console});
