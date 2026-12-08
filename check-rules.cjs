const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({console,assert});vm.runInContext(fs.readFileSync('dist/content.js','utf8')+fs.readFileSync('dist/engine.js','utf8')+`
let g;function setup(ids=[],itemIds=[]){g=new Game();g.s.phase='play';g.s.choices=[];g.s.enemy=10000;g.s.hand=ids.map(id=>g.instance(id));g.s.draw=[];g.s.discard=[];g.s.energy=30;for(const id of itemIds)g.acquire(id);return g}
function use(id){const c=g.s.hand.find(c=>c.id===id);assert.ok(c,'missing '+id);assert.ok(g.play(c.uid),'unplayable '+id)}
function damage(id){const before=g.s.enemy;use(id);return before-g.s.enemy}
assert.equal(Object.keys(cards).length,30);assert.equal(Object.keys(items).length,12);assert.equal(new Game().s.deck.length,10);
setup(['fast','two','repeat']);assert.equal(damage('fast'),6);assert.equal(damage('two'),14);assert.equal(damage('repeat'),10);assert.equal(g.s.last,'패스트볼');g.endTurn();assert.equal(g.s.last,'패스트볼');
setup(['slider','fast','slider','change','curve','sinker','guard','splitter']);assert.equal(damage('slider'),5);use('fast');assert.equal(damage('slider'),10);use('change');assert.equal(g.s.shield,5);g.s.draw=[g.instance('fast')];use('curve');assert.ok(g.s.hand.some(c=>c.id==='fast'));use('sinker');assert.equal(g.s.shield,9);use('guard');assert.equal(damage('splitter'),18);
setup(['doubleplay']);use('doubleplay');g.endTurn();assert.ok(g.s.turnDouble);g.s.hand=[g.instance('fast')];assert.equal(g.damage('fast'),12);g.endTurn();assert.ok(!g.s.turnDouble);
setup(['doubleplay']);g.s.batter=1;use('doubleplay');g.endTurn();assert.ok(g.s.turnDouble,'preparation is a damage-free turn');
setup(['doubleplay']);g.s.batter=8;g.s.turn=2;g.s.shield=10;use('doubleplay');g.endTurn();assert.ok(g.s.turnDouble,'all three hits blocked');
setup(['doubleplay']);g.s.batter=8;g.s.turn=2;use('doubleplay');g.endTurn();assert.ok(!g.s.turnDouble);assert.equal(g.s.hp,50);
setup(['organize','strong']);use('organize');use('strong');g.endTurn();assert.equal(g.s.shield,5);g.endTurn();assert.equal(g.s.shield,0);
setup(['dive']);use('dive');assert.equal(g.s.shield,15);assert.equal(g.s.exile.length,0);assert.equal(g.s.discard[0].id,'dive');g.endTurn();assert.ok(g.s.hand.some(c=>c.id==='dive'));
setup(['organize','dive']);use('organize');use('dive');g.endTurn();assert.equal(g.s.shield,12);g.endTurn();assert.equal(g.s.shield,0);
setup(['organize','dive'],['textbook']);use('organize');use('dive');g.endTurn();assert.equal(g.s.shield,15);
setup(['organize','dive']);g.s.batter=1;use('organize');use('dive');g.endTurn();assert.equal(g.s.shield,20);
for(let trial=0;trial<100;trial++){setup();assert.ok(g.s.deck.includes('fast')&&g.s.deck.includes('guard'));g.win();assert.equal(g.s.choices.length,3);assert.equal(new Set(g.s.choices).size,3);assert.ok(g.s.choices.every(id=>id!=='fast'&&id!=='guard'));assert.equal(g.reward('fast'),false);assert.equal(g.reward('guard'),false);}
setup(['shake','guard']);g.s.draw=[g.instance('fast'),g.instance('two')];use('shake');assert.equal(g.s.hand.length,3);assert.equal(g.s.phase,'discard');assert.equal(g.endTurn(),false);g.choose(g.s.hand[0].uid);assert.equal(g.s.phase,'play');assert.equal(g.s.hand.length,2);
setup(['breathe']);assert.equal(g.canPlay(g.s.hand[0].uid),false);g.s.hand.push(g.instance('fast'));use('breathe');g.choose(g.s.hand[0].uid);assert.equal(g.s.energy,31);
setup(['power','aggressive','fast','two']);use('power');use('aggressive');assert.equal(damage('fast'),20);assert.equal(damage('two'),18);g.s.shield=5;g.endTurn();assert.equal(g.s.hp,55.5);assert.equal(g.s.vulnerable,false);
setup(['tempo','fast','two','slider'],['rosin']);use('tempo');assert.equal(g.cost(cards.fast),0);use('fast');assert.equal(g.cost(cards.two),2);assert.equal(g.cost(cards.slider),0);use('slider');assert.equal(g.cost(cards.two),1);
setup(['grip','training','fast','two'],['practice']);use('grip');g.choose(g.s.hand.find(c=>c.id==='fast').uid);use('training');g.choose(g.s.hand.find(c=>c.id==='two').uid);assert.equal(g.s.buffs['패스트볼'],11);assert.equal(g.damage('fast'),17);assert.equal(g.damage('two'),25);g.battle();assert.deepEqual(g.s.buffs,{});
setup(['crisis','guard']);use('crisis');use('guard');g.endTurn();assert.equal(g.s.energy,4);g.endTurn();assert.equal(g.s.energy,3);
setup(['strong','clutch','splitter']);use('strong');use('clutch');assert.equal(damage('splitter'),26);assert.equal(g.s.shield,4);
setup(['fast','two','repeat','fast'],['weight','gun']);assert.equal(damage('fast'),8);assert.equal(damage('two'),16);assert.equal(damage('repeat'),30);assert.equal(damage('fast'),8);
setup(['fast','slider','curve','change'],['analysis','sign','notebook']);g.s.draw=[g.instance('guard'),g.instance('guard')];use('fast');const size=g.s.hand.length;assert.equal(damage('slider'),12);assert.equal(g.s.hand.length,size);const energy=g.s.energy;use('curve');assert.equal(g.s.energy,energy);assert.equal(g.s.draw.length,0);use('change');assert.equal(g.s.energy,energy-1);
setup(['guard','guard'],['gold','textbook']);use('guard');assert.equal(g.s.shield,7);use('guard');assert.equal(g.s.shield,12);g.endTurn();assert.equal(g.s.shield,3);
setup([],['band']);assert.equal(g.s.maxHp,70);assert.equal(g.s.hp,70);assert.equal(g.acquire('band'),false);
setup(['fast'],['jacket']);g.s.hp=59;g.s.enemy=6;use('fast');assert.equal(g.s.hp,60);assert.equal(g.s.phase,'reward');
setup([],['captain']);g.s.hp=20;g.s.batter=8;g.s.turn=2;g.endTurn();assert.equal(g.s.hp,12);assert.ok(g.s.captainUsed); // 6 damage -> trigger, block 10 of remaining 12
setup([],['captain']);g.s.hp=5;g.endTurn();assert.equal(g.s.phase,'over');assert.equal(g.s.captainUsed,false);
setup();g.s.hp=30;for(let school=0;school<3;school++){for(let batter=0;batter<9;batter++){assert.equal(g.s.school,school);assert.equal(g.s.batter,batter);g.s.enemy=0;g.win();if(school===2&&batter===8){assert.equal(g.s.phase,'won');break}assert.equal(g.s.choices.length,3);const before=g.s.deck.length;const pick=g.s.choices[0];g.reward(pick);assert.equal(g.s.deck.length,before+1);if(batter===8){assert.equal(g.s.phase,'itemReward');assert.equal(g.s.choices.length,3);g.itemReward(g.s.choices[0]);}}}assert.equal(g.s.items.length,2);
setup();assert.ok(g.testCard('two'));assert.equal(g.s.deck.length,11);assert.ok(g.s.testing);assert.ok(g.testItem('weight'));assert.equal(g.testItem('weight'),false);g.s.phase='reward';assert.equal(g.testCard('fast'),false);
// Each catalogue card can resolve and move to exactly one pile without being lost.
for(const id of Object.keys(cards)){setup([id,'fast','guard']);use(id);if(g.s.phase==='upgrade')g.choose(g.s.hand.find(x=>cards[x.id].pitch).uid);if(g.s.phase==='discard')g.choose(g.s.hand[0].uid);assert.equal(g.s.phase,'play',id);assert.ok([...g.s.discard,...g.s.exile].some(c=>c.id===id),id)}
// Starting item cannot be skipped, spoofed, or claimed twice.
for(let i=0;i<30;i++){const run=new Game();assert.equal(run.s.phase,'startItem');assert.equal(run.s.choices.length,2);assert.equal(new Set(run.s.choices).size,2);assert.equal(run.endTurn(),false);assert.equal(run.play(run.s.hand[0].uid),false);assert.equal(run.startItem('invalid'),false);const id=run.s.choices[0];assert.ok(run.startItem(id));assert.deepEqual(run.s.items,[id]);assert.equal(run.s.phase,'play');assert.equal(run.s.turn,1);assert.equal(run.s.testing,false);assert.equal(run.startItem(id),false);}
const startBand=new Game();startBand.s.choices=['band','weight'];startBand.startItem('band');assert.equal(startBand.s.maxHp,70);assert.equal(startBand.s.hp,70);
setup(['crisis']);use('crisis');g.endTurn();assert.equal(g.s.hp,55);assert.equal(g.s.energy,4);
setup(['extreme']);use('extreme');assert.equal(g.s.shield,30);g.endTurn();g.s.hand=['guard','pickoff','crisis'].map(id=>g.instance(id));assert.equal(g.canPlay(g.s.hand[0].uid),false);assert.equal(g.canPlay(g.s.hand[1].uid),false);assert.equal(g.canPlay(g.s.hand[2].uid),true);g.endTurn();g.s.hand=[g.instance('guard')];assert.equal(g.canPlay(g.s.hand[0].uid),true);
setup(['fast','repeat','brawl']);use('fast');use('repeat');assert.equal(g.s.pitchCount,2);assert.equal(damage('brawl'),10);g.endTurn();assert.equal(g.s.pitchCount,0);
setup(['rest']);g.s.hp=58;use('rest');assert.equal(g.s.hp,60);assert.equal(g.s.exile.length,1);
setup(['fork']);g.s.hp=40;g.s.enemy=2.5;use('fork');assert.equal(g.s.hp,42.5);assert.equal(g.s.exile.length,1);
setup(['inside']);g.s.batter=8;g.s.turn=2;use('inside');assert.equal(g.intent().hit,8);g.endTurn();assert.equal(g.s.hp,36);assert.equal(g.s.enemyBonus,0);
setup(['pickoff','fast','fast']);use('pickoff');assert.equal(g.s.shield,5);assert.equal(damage('fast'),9);assert.equal(damage('fast'),6);
setup(['clutch','fast']);g.s.shield=5;use('clutch');assert.equal(g.s.energy,30);assert.equal(damage('fast'),11);assert.equal(g.s.shield,2.5);
setup(['clutch','sinker']);g.s.shield=8;use('clutch');assert.equal(damage('sinker'),12);assert.equal(g.s.shield,8);
const savedRandom=Math.random;for(const [id,low,high] of [['knuckleCurve',4,9],['knuckle',6,18]]){setup([id]);let calls=0;Math.random=()=>{calls++;return 0};assert.equal(g.damagePreview(id),low+'~'+high);assert.equal(calls,0);assert.equal(damage(id),low);assert.equal(calls,1);setup([id]);Math.random=()=>.999999;assert.equal(damage(id),high)}Math.random=savedRandom;
console.log('PASS: 30 cards, 12 items, starting choice, random damage bounds, repeats, healing, defense lock, counter reset, 27-opponent progression');
`,context);

