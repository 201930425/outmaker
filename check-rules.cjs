const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// Overlay styling must not depend on where the card feedback layer is inserted.
assert.match(fs.readFileSync('dist/index.html','utf8'), /<dialog id="modal" class="diamond-dialog">/);
for(const name of ['diamond','broadcast']){
 const css=fs.readFileSync('dist/'+name+'.css','utf8');
 assert.match(css,/dialog\.diamond-dialog [^{]*\.card/);
 assert.doesNotMatch(css,/\.diamond\s*\+\s*dialog/);
}
const fixedOldPatterns=[
 [[8],[12]],[[0],[24]],[[7],[0],[14]],[[4,3],[8]],[[16],[0],[9]],[[0],[18],[5,2]],[[5,3],[0],[20]],[[12],[0],[26]],[[10],[6,3],[0],[28]]
];
const context=vm.createContext({console,assert,fixedOldPatterns});vm.runInContext(fs.readFileSync(process.env.CARD_TUNING||'dist/card-tuning.js','utf8')+fs.readFileSync('dist/content.js','utf8')+fs.readFileSync('dist/engine.js','utf8')+fs.readFileSync('dist/save.js','utf8')+fs.readFileSync('dist/tutorial.js','utf8')+`
let g;function setup(ids=[],itemIds=[]){g=new Game(0);Object.defineProperty(g,'sEnemy',{get:()=>g.school.batters[g.s.batter]||g.school.batters[0]});g.s.phase='play';g.s.choices=[];g.s.enemy=10000;g.s.hand=ids.map(id=>g.instance(id));g.s.draw=[];g.s.discard=[];g.s.energy=30;g.intent=()=>{const row=fixedOldPatterns[g.s.batter], [raw,count=1]=row[(g.s.turn-1)%row.length],hit=raw?raw+g.s.enemyBonus:0;return {name:'fixture',hit,firstHit:Math.max(0,hit-g.s.foeWeak),count}};for(const id of itemIds)g.acquire(id);return g}
function use(id){const c=g.s.hand.find(c=>c.id===id);assert.ok(c,'missing '+id);assert.ok(g.play(c.uid),'unplayable '+id)}
function damage(id){const before=g.s.enemy;use(id);return before-g.s.enemy}
assert.equal(Object.keys(cards).length,45);assert.equal(Object.keys(items).length,19);assert.equal(new Game().s.deck.length,10);
setup(['fast','two','repeat']);assert.equal(damage('fast'),6);assert.equal(damage('two'),14);assert.equal(damage('repeat'),10);assert.equal(g.s.last,'패스트볼');g.endTurn();assert.equal(g.s.last,'패스트볼');
setup(['slider','fast','slider','change','curve','sinker','guard','splitter']);assert.equal(damage('slider'),5);use('fast');assert.equal(damage('slider'),10);use('change');assert.equal(g.s.shield,5);g.s.draw=[g.instance('fast')];use('curve');assert.ok(g.s.hand.some(c=>c.id==='fast'));use('sinker');assert.equal(g.s.shield,9);use('guard');assert.equal(damage('splitter'),18);
setup(['doubleplay']);use('doubleplay');g.endTurn();assert.ok(g.s.turnDouble);g.s.hand=[g.instance('fast')];assert.equal(g.damage('fast'),12);g.endTurn();assert.ok(!g.s.turnDouble);
setup(['doubleplay']);g.s.batter=1;use('doubleplay');g.endTurn();assert.ok(g.s.turnDouble,'preparation is a damage-free turn');
setup(['doubleplay']);g.s.batter=8;g.s.turn=2;g.s.shield=10;use('doubleplay');g.endTurn();assert.ok(g.s.turnDouble,'all three hits blocked');
setup(['doubleplay']);g.s.batter=8;g.s.turn=2;use('doubleplay');g.endTurn();assert.ok(!g.s.turnDouble);assert.equal(g.s.hp,50);
setup(['organize','strong']);use('organize');use('strong');g.endTurn();assert.equal(g.s.shield,5);g.endTurn();assert.equal(g.s.shield,0);
setup(['dive']);use('dive');assert.equal(g.s.shield,15);assert.equal(g.s.exile.length,0);assert.equal(g.s.discard[0].id,'dive');g.endTurn();assert.ok(g.s.hand.some(c=>c.id==='dive'));
setup(['organize','dive']);use('organize');use('dive');g.endTurn();assert.equal(g.s.shield,12);g.endTurn();assert.equal(g.s.shield,0);
setup(['organize','dive'],['textbook']);use('organize');use('dive');g.endTurn();assert.equal(g.s.shield,12);
setup(['organize','dive']);g.s.batter=1;use('organize');use('dive');g.endTurn();assert.equal(g.s.shield,20);
for(let trial=0;trial<100;trial++){setup();assert.ok(g.s.deck.includes('fast')&&g.s.deck.includes('guard'));g.win();assert.equal(g.s.choices.length,3);assert.equal(new Set(g.s.choices).size,3);assert.ok(g.s.choices.every(id=>id!=='fast'&&id!=='guard'));assert.equal(g.reward('fast'),false);assert.equal(g.reward('guard'),false);}
setup(['shake','guard']);g.s.draw=[g.instance('fast'),g.instance('two')];use('shake');assert.equal(g.s.hand.length,3);assert.equal(g.s.phase,'discard');assert.equal(g.endTurn(),false);g.choose(g.s.hand[0].uid);assert.equal(g.s.phase,'play');assert.equal(g.s.hand.length,2);
setup(['breathe']);assert.equal(g.canPlay(g.s.hand[0].uid),false);g.s.hand.push(g.instance('fast'));use('breathe');g.choose(g.s.hand[0].uid);assert.equal(g.s.energy,31);
setup(['power','aggressive','fast','two']);use('power');use('aggressive');assert.equal(damage('fast'),20);assert.equal(damage('two'),18);g.s.shield=5;g.endTurn();assert.equal(g.s.hp,55.5);assert.equal(g.s.vulnerable,false);
setup(['tempo','fast','two','slider'],['rosin']);{const before=g.s.energy;use('tempo');assert.equal(g.s.energy,before-1);}assert.equal(g.cost(cards.fast),0);use('fast');assert.equal(g.cost(cards.two),2);assert.equal(g.cost(cards.slider),0);use('slider');assert.equal(g.cost(cards.two),1);
setup(['grip','training','fast','two'],['practice']);use('grip');g.choose(g.s.hand.find(c=>c.id==='fast').uid);use('training');g.choose(g.s.hand.find(c=>c.id==='two').uid);assert.equal(g.s.buffs['패스트볼'],11);assert.equal(g.damage('fast'),17);assert.equal(g.damage('two'),25);g.battle();assert.deepEqual(g.s.buffs,{});
setup(['crisis','guard']);use('crisis');use('guard');g.endTurn();assert.equal(g.s.energy,4);g.endTurn();assert.equal(g.s.energy,3);
setup(['strong','clutch','splitter']);use('strong');use('clutch');assert.equal(damage('splitter'),26);assert.equal(g.s.shield,4);
setup(['fast','two','repeat','fast'],['weight','gun']);assert.equal(damage('fast'),8);assert.equal(damage('two'),16);assert.equal(damage('repeat'),30);assert.equal(damage('fast'),8);
setup(['fast','slider','curve','change'],['analysis','sign','notebook']);g.s.draw=[g.instance('guard'),g.instance('guard')];use('fast');const size=g.s.hand.length;assert.equal(damage('slider'),12);assert.equal(g.s.hand.length,size);const energy=g.s.energy;use('curve');assert.equal(g.s.energy,energy);assert.equal(g.s.draw.length,0);use('change');assert.equal(g.s.energy,energy-1);
setup(['fast','fast','slider','change'],['timer','analysis']);
g.s.draw=[g.instance('guard'),g.instance('guard')];
use('fast');assert.equal(g.s.energy,29);assert.equal(g.s.comboUsed,false);
use('fast');assert.equal(g.s.energy,28);assert.equal(g.s.comboUsed,false);assert.equal(g.s.draw.length,2);
use('slider');assert.equal(g.s.energy,28);assert.equal(g.s.comboUsed,true);assert.equal(g.s.draw.length,1);assert.match(g.s.message,/피치 타이머/);
use('change');assert.equal(g.s.energy,27);assert.equal(g.s.draw.length,1);assert.doesNotMatch(g.s.message,/피치 타이머/);
g.endTurn();assert.equal(g.s.last,'체인지업');assert.equal(g.s.comboUsed,false);
g.s.hand=[g.instance('fast')];g.s.draw=[g.instance('guard')];
use('fast');assert.equal(g.s.energy,3);assert.equal(g.s.comboUsed,true);assert.equal(g.s.draw.length,0);
setup(['guard','guard'],['gold','textbook']);use('guard');assert.equal(g.s.shield,5);use('guard');assert.equal(g.s.shield,10);g.endTurn();assert.equal(g.s.shield,0);assert.ok(g.s.lastFullBlock);
g.s.hand=['fast','curve','change'].map(id=>g.instance(id));assert.equal(g.cost(cards.fast,g.s.hand[0].uid),1);assert.equal(g.cost(cards.curve,g.s.hand[1].uid),0);assert.equal(damage('fast'),11);g.s.draw=[g.instance('guard')];assert.equal(damage('curve'),6);assert.equal(g.s.hand[1].id,'guard');assert.equal(g.cost(cards.change,g.s.hand[0].uid),1);
setup(['strong','guard'],['gold','textbook']);g.s.batter=0;g.s.turn=2;use('strong');g.endTurn();assert.equal(g.s.hp,56);assert.ok(g.s.goldReady);assert.equal(g.s.lastFullBlock,false);g.s.hand=[g.instance('curve')];assert.equal(g.damage('curve'),11);assert.equal(g.cost(cards.curve,g.s.hand[0].uid),1);
setup(['guard','fast','slider'],['spikes']);assert.equal(g.damage('fast'),6);use('guard');assert.equal(damage('fast'),12);assert.equal(damage('slider'),10);
setup(['guard','fast'],['spikes']);assert.equal(damage('fast'),6);use('guard');assert.equal(g.s.shield,5);
setup([],['band']);assert.equal(g.s.maxHp,70);assert.equal(g.s.hp,70);assert.equal(g.acquire('band'),false);
setup(['fast'],['jacket']);g.s.hp=59;g.s.enemy=6;use('fast');assert.equal(g.s.hp,60);assert.equal(g.s.phase,'reward');
setup([],['captain']);g.s.hp=20;g.s.batter=8;g.s.turn=2;g.endTurn();assert.equal(g.s.hp,12);assert.ok(g.s.captainUsed); // 6 damage -> trigger, block 10 of remaining 12
setup([],['captain']);g.s.hp=5;g.endTurn();assert.equal(g.s.phase,'over');assert.equal(g.s.captainUsed,false);
const allRoutes=new Set();let checkedRuns=0;
for(let seed=0;seed<64;seed++){
 const run=new Game(seed),ids=run.route.map(s=>s.id);
 assert.deepEqual(ids,new Game(seed).route.map(s=>s.id));allRoutes.add(ids.join('/'));
 assert.deepEqual(run.route.map(s=>s.batters.length),[3,6,9]);
 assert.equal(run.s.phase,'bracket');assert.equal(run.startItem(run.s.choices[0]),false);
 assert.ok(run.begin());const item=run.s.choices[0];
 assert.ok(run.backToBracket());assert.deepEqual(run.route.map(s=>s.id),ids);assert.ok(run.begin());assert.ok(run.startItem(item));
 let dugouts=0,defeated=0;
 for(let school=0;school<3;school++){const limit=roundSizes[school];
  for(let batter=0;batter<limit;batter++){
   assert.equal(run.s.school,school);assert.equal(run.s.batter,batter);assert.equal(run.isLastBatter,batter===limit-1);run.s.enemy=0;run.win();defeated++;
   if(school===2&&batter===limit-1){assert.equal(run.s.phase,'won');break}
   assert.equal(run.s.choices.length,3);
   if(school===0&&batter===limit-1){assert.ok(run.nextSchool.counters.includes(run.s.recommendedCard));assert.ok(run.s.choices.includes(run.s.recommendedCard));}
   else assert.equal(run.s.recommendedCard,null);
   const before=run.s.deck.length,pick=run.s.choices[0];run.reward(pick);assert.equal(run.s.deck.length,before+1);
   if(batter===limit-1){
    if(run.s.phase==='brush')assert.ok(run.restStop('skip'));assert.equal(run.s.phase,'itemReward');assert.equal(run.s.choices.length,3);assert.ok(run.itemReward(run.s.choices[0]));
   }else if([2,5].includes(batter)){
    assert.equal(run.s.phase,'dugout');dugouts++;assert.ok(run.restStop('skip'));
   }else assert.equal(run.s.phase,'play');
  }
 }
 assert.equal(defeated,18);assert.equal(dugouts,3);assert.deepEqual(run.route.map(s=>s.id),ids);checkedRuns++;
}
assert.equal(checkedRuns,64);assert.equal(allRoutes.size,8);

setup();assert.ok(g.testCard('two'));assert.equal(g.s.deck.length,11);assert.ok(g.s.testing);assert.ok(g.testItem('weight'));assert.equal(g.testItem('weight'),false);g.s.phase='reward';assert.equal(g.testCard('fast'),false);
// Each catalogue card can resolve and move to exactly one pile without being lost.
for(const id of Object.keys(cards)){setup([id,'fast','guard']);if(id==='strikeout')g.s.usedPitches=['패스트볼','커브'];if(id==='moundVisit')g.s.batter=1;use(id);if(g.s.phase==='discount')g.choose(g.s.hand.find(x=>cards[x.id].pitch).uid);if(g.s.phase==='upgrade')g.choose(g.s.hand.find(x=>cards[x.id].pitch).uid);if(g.s.phase==='discard')g.choose(g.s.hand[0].uid);assert.equal(g.s.phase,'play',id);assert.ok([...g.s.discard,...g.s.exile].some(c=>c.id===id),id)}
// Starting item cannot be skipped, spoofed, or claimed twice.
for(let i=0;i<30;i++){const run=new Game();assert.equal(run.s.phase,'bracket');assert.ok(run.begin());assert.equal(run.s.phase,'startItem');assert.equal(run.s.choices.length,2);assert.equal(new Set(run.s.choices).size,2);assert.equal(run.endTurn(),false);assert.equal(run.play(run.s.hand[0].uid),false);assert.equal(run.startItem('invalid'),false);const id=run.s.choices[0];assert.ok(run.startItem(id));assert.deepEqual(run.s.items,[id]);assert.equal(run.s.phase,'play');assert.equal(run.s.turn,1);assert.equal(run.s.testing,false);assert.equal(run.startItem(id),false);}
const excludedStarters=['brush','band','jacket','towel'], starterOffers=new Set(), schoolOffers=new Set();
let choseBand=false;
for(const seed of [...Array.from({length:512},(_,i)=>i),2147483648,4294967295]){
 const run=new Game(seed), picks=[...run.s.choices];assert.equal(picks.length,2);assert.equal(new Set(picks).size,2);
 assert.deepEqual(picks,new Game(seed).s.choices);assert.ok(run.begin());assert.deepEqual(picks,run.s.choices);
 for(const id of excludedStarters){assert.ok(!picks.includes(id),seed+': '+id);assert.equal(run.startItem(id),false);}
 picks.forEach(id=>starterOffers.add(id));assert.ok(run.startItem(picks[0]));run.schoolReward();run.s.choices.forEach(id=>schoolOffers.add(id));
 if(!choseBand&&run.s.choices.includes('band')){assert.ok(run.itemReward('band'));assert.equal(run.s.maxHp,70);assert.equal(run.s.hp,70);choseBand=true;}
}
assert.deepEqual([...starterOffers].sort(),Object.keys(items).filter(id=>!excludedStarters.includes(id)).sort());
for(const id of excludedStarters){assert.ok(Object.hasOwn(items,id));assert.ok(schoolOffers.has(id),id);}
assert.ok(starterOffers.has('captain'));assert.ok(choseBand);
setup(['crisis']);use('crisis');g.endTurn();assert.equal(g.s.hp,55);assert.equal(g.s.energy,4);
setup(['extreme']);use('extreme');assert.equal(g.s.shield,30);g.endTurn();g.s.hand=['guard','pickoff','crisis'].map(id=>g.instance(id));assert.equal(g.canPlay(g.s.hand[0].uid),false);assert.equal(g.canPlay(g.s.hand[1].uid),false);assert.equal(g.canPlay(g.s.hand[2].uid),true);g.endTurn();g.s.hand=[g.instance('guard')];assert.equal(g.canPlay(g.s.hand[0].uid),true);
setup(['fast','repeat','brawl']);use('fast');use('repeat');assert.equal(g.s.pitchCount,2);assert.equal(damage('brawl'),10);g.endTurn();assert.equal(g.s.pitchCount,0);
setup(['rest']);g.s.hp=58;use('rest');assert.equal(g.s.hp,60);assert.equal(g.s.exile.length,1);
setup(['fork']);g.s.hp=40;g.s.enemy=2.5;use('fork');assert.equal(g.s.hp,42.5);assert.equal(g.s.exile.length,1);
setup(['inside']);g.s.batter=8;g.s.turn=2;use('inside');assert.equal(g.intent().hit,8);g.endTurn();assert.equal(g.s.hp,36);assert.equal(g.s.enemyBonus,0);
setup(['pickoff','fast','fast']);use('pickoff');assert.equal(g.s.shield,5);assert.equal(damage('fast'),9);assert.equal(damage('fast'),6);
setup(['clutch','fast']);g.s.shield=5;use('clutch');assert.equal(g.s.energy,30);assert.equal(damage('fast'),11);assert.equal(g.s.shield,2.5);
setup(['clutch','sinker']);g.s.shield=8;use('clutch');assert.equal(damage('sinker'),12);assert.equal(g.s.shield,8);
for(const [id,low,high] of [['knuckleCurve',4,9],['knuckle',6,18]]){setup([id]);let calls=0;g.random=()=>{calls++;return 0};assert.equal(g.damagePreview(id),low+'~'+high);assert.equal(calls,0);assert.equal(damage(id),low);assert.equal(calls,1);setup([id]);g.random=()=>.999999;assert.equal(damage(id),high)}
// All new cards and items, including order, target and cap mechanics.
setup(['fast','dropCurve']);use('fast');assert.equal(damage('dropCurve'),9);assert.equal(g.s.shield,2);
setup(['fast','bait','fast','bait']);g.s.batter=8;g.s.turn=2;use('fast');use('bait');use('fast');use('bait');assert.equal(g.s.foeWeak,4);assert.equal(g.incoming().damage,14);g.endTurn();assert.equal(g.s.foeWeak,0);
setup(['firstStrike','firstStrike']);assert.equal(damage('firstStrike'),8);assert.equal(damage('firstStrike'),4);
setup(['strikeout','fast','curve']);assert.ok(!g.canPlay(g.s.hand[0].uid));use('fast');use('curve');assert.equal(damage('strikeout'),9);
setup(['catcherBlock']);g.s.batter=3;assert.equal(g.blockPreview('catcherBlock'),8);use('catcherBlock');assert.equal(g.s.shield,8);
setup(['moundVisit']);assert.ok(!g.canPlay(g.s.hand[0].uid));g.s.batter=1;g.s.hp=50;g.s.draw=Array.from({length:6},()=>g.instance('fast'));use('moundVisit');g.endTurn();assert.equal(g.s.hp,54);assert.equal(g.s.hand.length,6);
setup(['lowSinker','guard','lowSinker']);use('lowSinker');assert.equal(g.s.shield,2);use('guard');use('lowSinker');assert.equal(g.s.shield,13);
setup(['guard','guard'],['mitt','spikes','gold']);g.s.shield=3;use('guard');assert.equal(g.s.shield,8);g.s.draw=Array.from({length:12},()=>g.instance('guard'));g.endTurn();assert.equal(g.s.hand.length,6);assert.ok(g.s.mittUsed);g.s.shield=50;g.endTurn();assert.equal(g.s.hand.length,5);assert.equal(g.blockPreview('guard'),5);
setup(['fast','curve','fast','curve'],['tape']);use('fast');use('curve');assert.equal(g.s.shield,3);use('fast');use('curve');assert.equal(g.s.shield,3);
setup(['fast'],['towel']);g.s.school=1;g.s.batter=2;g.s.enemy=4;g.s.hp=50;use('fast');assert.equal(g.s.hp,54);g.reward();assert.equal(g.s.phase,'dugout');assert.ok(g.restStop('heal'));assert.equal(g.s.hp,60);
setup([],['brush']);g.s.batter=2;g.s.hp=40;g.s.enemy=0;g.win();g.reward();assert.equal(g.s.phase,'brush');assert.ok(!g.restStop('heal'));assert.ok(g.restStop('remove','fast'));assert.equal(g.s.deck.length,9);assert.equal(g.s.phase,'itemReward');assert.equal(g.s.hp,55);
setup();g.s.phase='dugout';g.s.deck=g.s.deck.slice(0,8);assert.ok(!g.restStop('remove','fast'));assert.ok(g.restStop('skip'));
setup(['fast','fast','slider']);g.s.school=1;g.s.route[1]=1;g.s.batter=2;assert.equal(damage('fast'),6);assert.equal(damage('fast'),3);assert.equal(damage('slider'),10);
function trace(seed,type){const x=new Game(seed);Object.defineProperty(x,'sEnemy',{get:()=>({name:'fixture',hp:20,hitBonus:0,pattern:batterTypes[type].moves})});x.battle();const moves=[];for(let i=0;i<30;i++){const current=x.s.action,upcoming=x.s.nextAction,rng=x.s.rng;assert.equal(x.nextIntent().name,x.sEnemy.pattern[upcoming].name);assert.equal(x.intent().name,x.intent().name);assert.equal(x.s.rng,rng);assert.notEqual(current,upcoming);const next=x.sEnemy.pattern[upcoming];assert.ok(!next.onlyFirst);if(x.sEnemy.pattern[current].follow!==undefined)assert.equal(upcoming,x.sEnemy.pattern[current].follow);if(next.followOnly)assert.equal(x.sEnemy.pattern[current].follow,upcoming);moves.push(current);x.nextTurn();assert.equal(x.s.action,upcoming)}return moves}
for(const type of ['attack','slugger','contact','cutter','ambush','patient','series','reader','captain','bunt','alternator']){assert.deepEqual(trace(63,type),trace(63,type));assert.notDeepEqual(trace(63,type),trace(124,type))}
const original=new Game(256);original.begin();original.startItem(original.s.choices[0]);let stored;const memory={getItem:()=>stored,setItem:(_,v)=>stored=v,removeItem:()=>stored=null};assert.ok(saveRun(original,memory));const again=loadRun(memory);assert.deepEqual(again.s,original.s);assert.equal(again.intent().name,original.intent().name);assert.equal(again.nextIntent().name,original.nextIntent().name);assert.equal(again.random(),original.random());clearRun(memory);assert.equal(loadRun(memory),null);
// Bunt consumes the batter's action and blocks damage only on the next player turn.
const bunt=new Game(63);bunt.begin();bunt.startItem(bunt.s.choices[0]);bunt.s.school=1;bunt.s.route[1]=0;bunt.s.batter=0;bunt.battle();bunt.s.action=bunt.sEnemy.pattern.findIndex(a=>a.block);bunt.s.nextAction=0;
const hpBefore=bunt.s.hp;assert.equal(bunt.s.enemyShield,0);assert.equal(bunt.intent().block,8);assert.equal(bunt.incoming().damage,0);
bunt.s.items=['textbook','mitt'];bunt.s.doubleReady=true;assert.ok(bunt.endTurn());assert.equal(bunt.s.hp,hpBefore);assert.equal(bunt.s.enemyShield,8);assert.equal(bunt.s.shield,0);assert.equal(bunt.s.hand.length,5);assert.ok(bunt.s.turnDouble);
assert.ok(saveRun(bunt,memory));assert.equal(loadRun(memory).s.enemyShield,8);const legacy=JSON.parse(stored);delete legacy.state.enemyShield;stored=JSON.stringify(legacy);assert.equal(loadRun(memory).s.enemyShield,0);
setup(['fast','fast']);g.s.enemyShield=7;assert.equal(g.damagePreview('fast'),'0');assert.equal(damage('fast'),0);assert.equal(g.s.enemyShield,1);assert.equal(g.damagePreview('fast'),'5');assert.equal(damage('fast'),5);assert.equal(g.s.enemyShield,0);
setup(['fast','repeat']);g.s.last='패스트볼';g.s.enemyShield=7;assert.equal(g.damagePreview('repeat'),'3');assert.equal(damage('repeat'),3);assert.equal(g.s.enemyShield,0);
setup(['brawl','strikeout']);g.s.pitchCount=2;g.s.usedPitches=['패스트볼','커브'];g.s.enemyShield=12;assert.equal(damage('brawl'),0);assert.equal(g.s.enemyShield,2);assert.equal(damage('strikeout'),7);
setup(['fork']);g.s.hp=40;g.s.enemyShield=5;use('fork');assert.equal(g.s.hp,41);assert.equal(g.s.enemyShield,0);
setup([]);g.s.enemyShield=5;g.endTurn();assert.equal(g.s.enemyShield,0);g.s.enemyShield=5;g.battle();assert.equal(g.s.enemyShield,0);
for(const [type,amount] of [['contact',5],['patient',6],['reader',7]]){const a=batterTypes[type].moves.find(a=>a.name==='번트');assert.equal(a.hit,0);assert.equal(a.block,amount);}
// Stage scaling applies by round, not profile, and every boss opens with its own plan.
for(let stage=0;stage<3;stage++)for(let choice=0;choice<2;choice++){
 const run=new Game(63);run.s.school=stage;run.s.route[stage]=choice;
 const testBatter={name:'fixture',hp:20,hitBonus:0,pattern:[action('연타',4,3),action('번트',0,1,{block:6})]};
 Object.defineProperty(run,'sEnemy',{configurable:true,get:()=>testBatter});
 assert.equal(run.describeAction(0).hit,4+stage);assert.equal(run.describeAction(1).block,6+2*stage);
 delete run.sEnemy;run.s.batter=roundSizes[stage]-1;run.battle();const a=run.intent(),hp=run.s.hp;
 assert.ok(run.sEnemy.boss);assert.equal(a.onlyFirst,true);
 if(stage===0&&choice===0){assert.equal(a.hit,3);assert.equal(a.count,3);run.endTurn();assert.equal(run.s.hp,hp-9);}
 if(stage===0&&choice===1){assert.equal(a.hit,18);assert.equal(run.nextIntent().name,'숨 고르기');}
 if(stage===1&&choice===0){assert.equal(a.block,10);run.endTurn();assert.equal(run.s.enemyShield,10);}
 if(stage===1&&choice===1){assert.equal(a.drain,1);run.endTurn();assert.equal(run.s.energy,2);}
 if(stage===2&&choice===0){assert.equal(a.hit,0);assert.equal(run.nextIntent().hit,28);run.endTurn();assert.equal(run.intent().hit,28);}
 if(stage===2&&choice===1){assert.equal(a.hit,5);assert.equal(a.count,2);assert.equal(run.nextIntent().hit,26);}
}
// Six scenario-oriented magic pitches, their timing and ordinary reward eligibility.
setup(['fast','ghostSlider']);g.s.enemyShield=5;assert.equal(g.damagePreview('ghostSlider'),'0');g.s.last='패스트볼';assert.equal(g.damagePreview('ghostSlider'),'4');assert.equal(damage('ghostSlider'),4);assert.equal(g.s.enemyShield,5);assert.equal(damage('fast'),1);
setup(['echoCurve','echoCurve','fast']);assert.equal(damage('echoCurve'),5);use('echoCurve');assert.ok(g.s.echoNext);assert.equal(damage('fast'),6);
g.endTurn();g.s.hand=['slider','fast'].map(id=>g.instance(id));assert.ok(g.s.echoReady);assert.ok(saveRun(g,memory));assert.ok(loadRun(memory).s.echoReady);assert.equal(damage('slider'),14);assert.equal(damage('fast'),6);
setup(['echoCurve']);use('echoCurve');g.endTurn();g.s.hand=['echoCurve','fast'].map(id=>g.instance(id));assert.equal(damage('echoCurve'),5);assert.equal(damage('fast'),6);assert.ok(g.s.echoNext);
setup(['meteorFast']);assert.equal(g.damage('meteorFast'),11);g.s.batter=1;assert.equal(damage('meteorFast'),16);
setup(['tideChange','tideChange']);use('tideChange');assert.equal(g.s.shield,0);g.s.batter=3;use('tideChange');assert.equal(g.s.shield,6);
setup(['thunderSinker']);g.s.shield=7;assert.equal(g.damage('thunderSinker'),4);g.s.shield=8;assert.equal(damage('thunderSinker'),9);
setup(['thunderSinker']);g.s.batter=1;g.s.shield=20;assert.equal(g.damage('thunderSinker'),4);
setup(['eclipseFork']);g.s.hp=18;g.s.enemyShield=6;assert.equal(damage('eclipseFork'),2);assert.equal(g.s.hp,20);assert.equal(g.s.exile[0].id,'eclipseFork');
setup(['eclipseFork']);g.s.hp=45;assert.ok(g.magicActive('eclipseFork'));use('eclipseFork');assert.equal(g.s.hp,50);
setup(['eclipseFork']);g.s.hp=58;use('eclipseFork');assert.equal(g.s.hp,60);
setup(['eclipseFork']);g.s.hp=45;g.s.enemyShield=8;use('eclipseFork');assert.equal(g.s.hp,45);
setup(['eclipseFork']);g.s.hp=10;g.s.enemy=2;use('eclipseFork');assert.equal(g.s.hp,12);

assert.equal(Object.keys(cardFamily).length,Object.keys(cards).length);
assert.equal(Object.values(buildFamilies).flatMap(f=>f.ids).length,Object.keys(cards).length);
for(const id of Object.keys(cards))assert.ok(cardFamily[id],id);
setup(['counterFast','guard','strong']);assert.equal(g.damagePreview('counterFast'),'12');assert.equal(damage('counterFast'),12);use('strong');assert.ok(g.endTurn());assert.ok(g.s.lastFullBlock);g.s.hand=[g.instance('counterFast')];assert.equal(damage('counterFast'),12);
setup(['counterFast'],['textbook']);g.s.batter=1;assert.ok(g.endTurn());assert.equal(g.s.lastFullBlock,false);assert.equal(g.s.lastTurnNoDamage,true);assert.ok(g.counterReady());assert.equal(g.textbookReady(cards.slider),false);
assert.ok(saveRun(g,memory));assert.ok(loadRun(memory).counterReady());g.s.hand=[g.instance('counterFast')];assert.equal(damage('counterFast'),12);
setup(['counterFast']);g.s.shield=7;assert.ok(g.endTurn());assert.equal(g.s.lastFullBlock,false);assert.equal(g.s.lastTurnNoDamage,false);g.s.hand=[g.instance('counterFast')];assert.equal(damage('counterFast'),5);
g.battle();assert.equal(g.s.lastTurnNoDamage,false);assert.ok(g.counterReady());
{
 const old=new Game(39);old.begin();old.startItem(old.s.choices[0]);delete old.s.lastTurnNoDamage;old.s.turn=2;old.s.lastFullBlock=true;
 assert.ok(saveRun(old,memory));assert.ok(loadRun(memory).counterReady());
 old.s.lastFullBlock=false;assert.ok(saveRun(old,memory));assert.equal(loadRun(memory).counterReady(),false);
}
setup(['emberChange','emberChange','fast','meteorFast','ghostSlider']);
assert.equal(damage('emberChange'),4);assert.equal(g.s.shield,3);assert.equal(g.s.charge,2);assert.equal(damage('emberChange'),4);assert.equal(g.s.charge,3);
assert.equal(damage('fast'),6);assert.equal(g.s.charge,3);
assert.ok(g.endTurn());assert.equal(g.s.charge,3);g.s.hand=['meteorFast','ghostSlider'].map(id=>g.instance(id));
assert.ok(saveRun(g,memory));assert.equal(loadRun(memory).s.charge,3);
g.s.enemyShield=5;assert.equal(g.damagePreview('meteorFast'),'18');assert.equal(damage('meteorFast'),18);
assert.equal(g.s.charge,0);assert.equal(damage('ghostSlider'),4);
g.s.charge=3;g.s.lastFullBlock=true;g.battle();assert.equal(g.s.charge,0);assert.equal(g.s.lastFullBlock,false);
{
assert.ok(!Object.hasOwn(cards,'signSwap'));
const legacy=new Game(39);legacy.begin();legacy.startItem(legacy.s.choices[0]);
legacy.s.deck.push('signSwap');
const oldCard=legacy.instance('signSwap');legacy.s.discard.push(oldCard);
legacy.s.phase='discount';
assert.ok(saveRun(legacy,memory));
const migrated=loadRun(memory);
assert.equal(migrated.s.phase,'discount');
assert.equal(migrated.s.deck.length,legacy.s.deck.length);
assert.equal(migrated.s.deck.at(-1),'tempo');
assert.equal(migrated.s.discard.at(-1).id,'tempo');
assert.equal(migrated.s.discard.at(-1).uid,oldCard.uid);
const pitch=migrated.s.hand.find(c=>cards[c.id].pitch);
assert.ok(migrated.choose(pitch.uid));assert.equal(migrated.s.discounts[pitch.uid],1);
legacy.s.phase='reward';legacy.s.choices=['signSwap','tempo','strong'];
legacy.s.rewardKinds={signSwap:'combo',tempo:'pivot',strong:'counter'};
assert.ok(saveRun(legacy,memory));
const legacyReward=loadRun(memory);
assert.deepEqual(legacyReward.s.choices,['change','tempo','strong']);
assert.equal(legacyReward.s.rewardKinds.change,'combo');
assert.ok(legacyReward.reward('change'));
}
{
 const lesson=new TrainingGame();
 const useInLesson=id=>assert.ok(lesson.choose(lesson.s.hand.find(c=>c.id===id).uid));
 assert.equal(lesson.s.hand.length,5);assert.equal(lesson.s.energy,3);
 const startHp=lesson.s.hp;
 useInLesson('fast');assert.equal(lesson.s.energy,2);
 assert.equal(lesson.damage('slider'),cards.slider.damage+cards.slider.bonusDamage);
 useInLesson('slider');useInLesson('guard');
 assert.equal(lesson.s.energy,0);assert.equal(lesson.incoming().damage,0);
 assert.ok(lesson.endTurn());assert.equal(lesson.s.hp,startHp);
 assert.equal(lesson.s.turn,2);assert.equal(lesson.s.energy,3);assert.equal(lesson.s.hand.length,5);
 useInLesson('fast');assert.equal(lesson.s.enemy,0);assert.equal(lesson.s.phase,'reward');
 const deckSize=lesson.s.deck.length;
 assert.ok(lesson.reward('curve'));assert.equal(lesson.s.deck.length,deckSize+1);
}
const offered=new Set();
for(let seed=0;seed<512;seed++){
 const t=new Game(seed);t.begin();t.startItem(t.s.choices[0]);
 for(const first of [true,false]){
  t.win();assert.equal(t.s.phase,'reward');assert.deepEqual(t.s.choices.map(id=>t.s.rewardKinds[id]),['combo','counter','magic']);
  assert.equal(new Set(t.s.choices).size,3);
  const id=t.s.choices[2];if(first)assert.equal(id,'emberChange');else assert.ok(cards[id].magic);
  assert.ok(t.reward(id));
 }
 t.win();const s=t.s;
 assert.ok(t.nextSchool.counters.includes(s.recommendedCard));assert.equal(s.rewardKinds[s.recommendedCard],'scout');
 assert.equal(cardFamily[s.choices.find(id=>s.rewardKinds[id]==='fit')],'magic');
 assert.notEqual(cardFamily[s.choices.find(id=>s.rewardKinds[id]==='pivot')],'magic');
 assert.ok(saveRun(t,memory));assert.deepEqual(loadRun(memory).s.choices,s.choices);
 t.s.school=1;t.s.batter=0;t.battle();
 t.s.deck.push('counterFast','catcherBlock','strong');t.win();
 assert.deepEqual(t.s.choices.map(id=>t.s.rewardKinds[id]),['fit','pivot','neutral']);
 assert.equal(cardFamily[t.s.choices[0]],'counter');
 assert.notEqual(cardFamily[t.s.choices[1]],'counter');
 for(const build of ['combo','counter','magic']){
   t.s.deck=[...starterDeck,...buildFamilies[build].ids.slice(-2)];
   t.win();for(const id of t.s.choices)if(cards[id].magic)offered.add(id);
 }
}
assert.equal(offered.size,6);
// Equal hand and incoming attack: the productive order changes by batter,
 // while the no-reaction control treats the two orders alike.
function timingFixture(type,action=0){
 const run=new Game(0);
 Object.defineProperty(run,'sEnemy',{value:{type,name:'타자',hp:50,hitBonus:0,
 pattern:[{name:'공격',hit:5,count:1},{name:'쉼',hit:0,count:1}]}});
 run.battle();
 Object.assign(run.s,{action,nextAction:1-action,energy:3,hand:['fast','change','guard','fast'].map(id=>run.instance(id))});
 return run;
}
function sameHand(type,order){
 const run=timingFixture(type);
 for(const id of ['guard',...order])assert.ok(run.play(run.s.hand.find(c=>c.id===id).uid));
 assert.equal(run.incoming().damage,0);
 return 50-run.s.enemy;
}
const fastFirst=['fast','change'],changeFirst=['change','fast'];
assert.equal(sameHand('attack',fastFirst),sameHand('attack',changeFirst));
assert.equal(sameHand('slugger',fastFirst)-sameHand('slugger',changeFirst),batterTimingTuning.readDamage);
assert.equal(sameHand('patient',changeFirst)-sameHand('patient',fastFirst),batterTimingTuning.readDamage);
for(const action of [0,1]){
 const run=timingFixture('slugger',action), play=id=>run.play(run.s.hand.find(c=>c.id===id).uid);
 assert.ok(play('fast'));assert.equal(run.s.timingState,'ready');
 assert.ok(play('guard'));assert.equal(run.s.timingState,'ready');
 assert.equal(run.timingEffect(cards.change).bonus,batterTimingTuning.readDamage);
 assert.equal(run.damage('change'),cards.change.damage+batterTimingTuning.readDamage);
 assert.ok(play('fast'));assert.equal(run.s.timingState,'spent');
 assert.equal(run.intent().firstHit,action?0:5+batterTimingTuning.repeatHit);
 assert.equal(run.incoming().damage,action?0:batterTimingTuning.repeatHit);
 assert.equal(run.timingEffect(cards.change),null);
 assert.ok(run.endTurn());assert.equal(run.s.timingHit,0);
}
{
 const run=new Game(0);run.s.route=[0,1,0];run.s.school=1;run.s.batter=1;run.battle();
 run.s.hand=[run.instance('change'),run.instance('fast')];
 assert.ok(run.play(run.s.hand[0].uid));assert.equal(run.s.timingState,'ready');assert.ok(saveRun(run,memory));
 const resumed=loadRun(memory);assert.equal(resumed.s.timingState,'ready');assert.equal(resumed.damage('fast'),10);
 assert.ok(resumed.play(resumed.s.hand[0].uid));assert.equal(resumed.s.timingState,'spent');
 resumed.battle();assert.equal(resumed.s.timingState,'idle');
}
setup(['guard','fast'],['gold']);g.s.batter=0;use('guard');g.endTurn();
 assert.ok(g.s.goldReady,'one ordinary guard can set up the glove');assert.equal(g.damage('fast'),11);
for(const [family,id] of [['combo','strikeout'],['counter','counterFast'],['magic','meteorFast']]){
 const run=new Game(0);run.s.school=1;run.battle();run.s.deck.push(id);run.rollRewards();
 assert.ok(buildPairs[family][0].includes(run.s.choices[0]));
 assert.notEqual(cardFamily[run.s.choices[1]],family);
}
console.log('PASS: 45 cards, 19 items; existing rules and 8 routes, 512 seeds, early rewards, pivot, counter, ember spending, old-save migration, practice at-bat, and batter timing with matched hands');
`,context);
