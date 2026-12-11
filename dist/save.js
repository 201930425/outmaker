// A single browser-local run. Never treat stored display strings as HTML.
const runKey='outmaker.buildlab.run.v1';
const saveLists=['hand','draw','discard','exile'];
const phases=new Set(['play','discard','upgrade','discount','reward','dugout','brush','itemReward','over','won']);
const pitchNames=new Set(Object.values(cards).map(card=>card.pitch).filter(Boolean));
// Old runs keep their deck size, pile order, card instance IDs, and pending selections.
function migrateRetiredCard(s){
 const old='signSwap', replacement='tempo';
 if(Array.isArray(s.deck))s.deck=s.deck.map(id=>id===old?replacement:id);
 for(const key of saveLists){
  if(Array.isArray(s[key]))for(const card of s[key])if(card?.id===old)card.id=replacement;
 }
 let offer;
 if(s.phase==='reward'&&Array.isArray(s.choices)&&s.choices.includes(old)){
  offer=[replacement,'change','strikeout','curve','dropCurve','bait'].find(id=>!s.choices.includes(id));
  s.choices=s.choices.map(id=>id===old?offer:id);
  if(s.recommendedCard===old)s.recommendedCard=offer;
 }
 if(s.rewardKinds&&Object.hasOwn(s.rewardKinds,old)){
  if(offer)s.rewardKinds[offer]=s.rewardKinds[old];
  delete s.rewardKinds[old];
 }
}
function loadRun(storage){
 try{
  storage??=localStorage;
  const raw=JSON.parse(storage.getItem(runKey));
  if(raw?.version!==3||!Number.isSafeInteger(raw.serial)||raw.serial<1)return null;
  const s=raw.state, n=x=>Number.isFinite(x)&&x>=0;
  if(!Array.isArray(s?.route)||s.route.length!==roundSizes.length||!s.route.every((pick,i)=>Number.isInteger(pick)&&schoolPools[i]?.[pick]))return null;
  const school=schoolPools[s.school]?.[s.route[s.school]];
  if(!s||!phases.has(s.phase)||!Number.isInteger(s.school)||!Number.isInteger(s.batter)||!school?.batters[s.batter]||
   ![s.seed,s.rng].every(v=>Number.isInteger(v)&&v>=0&&v<=4294967295)||
   ![s.action,s.nextAction].every(v=>Number.isInteger(v)&&v>=0&&v<school.batters[s.batter].pattern.length)||
   !s.discounts||typeof s.discounts!=='object'||Array.isArray(s.discounts)||!Object.entries(s.discounts).every(([k,v])=>/^\d+$/.test(k)&&n(v))||
   !Number.isSafeInteger(s.turn)||s.turn<1||![s.hp,s.maxHp,s.enemy,s.energy,s.shield,s.power,s.fastCount,s.defenseCount,s.pitchCount,s.nextPitchBonus,s.enemyBonus,s.crisis].every(n)||
   (!Number.isInteger(s.charge)||s.charge<0||s.charge>buildTuning.chargeCap)||typeof s.lastFullBlock!=='boolean'||(s.lastTurnNoDamage!==undefined&&typeof s.lastTurnNoDamage!=='boolean')||typeof s.textbookUsed!=='boolean'||typeof s.goldReady!=='boolean'||
   (s.timingState!==undefined&&!['idle','ready','spent'].includes(s.timingState))||
   (s.timingHit!==undefined&&![0,batterTimingTuning.repeatHit].includes(s.timingHit))||
   (s.enemyShield!==undefined&&!n(s.enemyShield))||s.hp>s.maxHp||s.maxHp<=0||typeof s.testing!=='boolean'||typeof s.message!=='string'||
   (s.last!==null&&!pitchNames.has(s.last))||!Array.isArray(s.usedPitches)||!s.usedPitches.every(p=>pitchNames.has(p))||
   !s.buffs||typeof s.buffs!=='object'||Array.isArray(s.buffs)||!Object.entries(s.buffs).every(([p,v])=>pitchNames.has(p)&&n(v)))return null;
  migrateRetiredCard(s);
  const valid=(ids,catalogue)=>Array.isArray(ids)&&ids.every(id=>typeof id==='string'&&Object.hasOwn(catalogue,id));
  if(!valid(s.deck,cards)||!s.deck.length||!valid(s.items,items)||!valid(s.choices,s.phase==='itemReward'?items:cards))return null;
  if(!s.rewardKinds||typeof s.rewardKinds!=='object'||Array.isArray(s.rewardKinds)||!Object.entries(s.rewardKinds).every(([k,v])=>Object.hasOwn(cards,k)&&['combo','counter','magic','fit','pivot','neutral','scout'].includes(v)))return null;
  const uids=new Set();
  for(const key of saveLists){
   if(!Array.isArray(s[key]))return null;
   for(const c of s[key]){
    if(!c||typeof c.id!=='string'||!Object.hasOwn(cards,c.id)||!Number.isSafeInteger(c.uid)||c.uid<=0||c.uid>raw.serial||uids.has(c.uid))return null;
    uids.add(c.uid);
   }
  }
  if(s.phase==='discard'&&(!s.hand.length||!n(s.selection?.energy)))return null;
  if(s.phase==='discount'&&!s.hand.some(c=>cards[c.id].pitch))return null;
  if(s.phase==='upgrade'&&(!s.hand.some(c=>cards[c.id].pitch)||!n(s.selection?.amount)))return null;
  const game=Object.create(Game.prototype);
  s.enemyShield??=0;s.timingState??='idle';s.timingHit??=0;s.lastTurnNoDamage??=s.lastFullBlock;s.echoNext=s.echoNext===true;s.echoReady=s.echoReady===true;game.s=s;game.serial=raw.serial;
  return game;
 }catch{return null}
}
function clearRun(storage){
 try{(storage??localStorage).removeItem(runKey);return true}catch{return false}
}
function saveRun(game,storage){
 if(!phases.has(game.s.phase))return false;
 try{(storage??localStorage).setItem(runKey,JSON.stringify({version:3,serial:game.serial,state:game.s}));return true}catch{return false}
}
