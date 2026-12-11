const shuffle = (a,random) => {for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const nonStarterItems = new Set(['brush','band','jacket','towel']);
class Game {
 constructor(seed=Math.floor(Math.random()*4294967296)){this.serial=0;seed=Number(seed)>>>0;this.s={seed,rng:seed,route:seededRoute(seed),hp:60,maxHp:60,school:0,batter:0,deck:[...starterDeck],items:[],testing:false};this.battle();this.s.phase='bracket';const rolled=shuffle(Object.keys(items).filter(id=>id!=='brush'),()=>this.random());this.s.choices=rolled.filter(id=>!nonStarterItems.has(id)).slice(0,2);this.s.message='대회 대진표를 확인하세요.'}
 random(){this.s.rng=(Math.imul(1664525,this.s.rng)+1013904223)>>>0;return this.s.rng/4294967296}
 get route(){return schoolPools.map((pair,i)=>pair[this.s.route[i]])}
 get school(){return this.route[this.s.school]}
 get nextSchool(){return this.route[this.s.school+1]}
 get isLastBatter(){return this.s.batter===this.school.batters.length-1}
 begin(){if(this.s.phase!=='bracket')return false;this.s.phase='startItem';return true}
 backToBracket(){if(this.s.phase!=='startItem')return false;this.s.phase='bracket';return true}
 startItem(id){if(this.s.phase!=='startItem'||nonStarterItems.has(id)||!this.s.choices.includes(id))return false;this.acquire(id);this.battle();return true}
 instance(id){return {id,uid:++this.serial}}
 get sEnemy(){return this.school.batters[this.s.batter]}
 has(id){return this.s.items.includes(id)}
 rollAction(turn,previous=null){
 const moves=this.sEnemy.pattern,forced=moves[previous]?.follow;
 if(forced!==undefined)return forced;
 if(turn===1){const opening=moves.findLastIndex(a=>a.onlyFirst);if(opening>=0)return opening}
 const allowed=moves.map((a,i)=>({a,i})).filter(({a,i})=>!a.followOnly&&!a.onlyFirst&&i!==previous);
 return allowed[Math.floor(this.random()*allowed.length)].i}
 describeAction(index){const a=this.sEnemy.pattern[index],bonus=this.school.bonus;return {...a,hit:a.hit?a.hit+this.sEnemy.hitBonus+bonus.hit:0,block:a.block?a.block+bonus.block:0}}
 intent(){const a=this.describeAction(this.s.action);const hit=a.hit?a.hit+this.s.enemyBonus:0;
 return {...a,hit,firstHit:Math.max(0,hit+(hit?this.s.timingHit||0:0)-this.s.foeWeak)}}
 forcedNextAttack(a){return a.follow!==undefined&&this.nextIntent().hit>0}
 get timing(){return batterTiming[this.sEnemy.type]}
 timingEffect(c){
  const mode=this.timing;
  if(!mode||!c.pitch)return null;
  if(this.s.timingState==='ready'){
   if(c.pitch===mode.answer)return {bonus:batterTimingTuning.readDamage,label:mode.result};
   if(c.pitch===mode.bait&&this.intent().hit>0)return {risk:batterTimingTuning.repeatHit};
  }
  return null;
 }
 advanceTiming(c){
  const mode=this.timing,s=this.s;
  if(!mode||!c.pitch)return;
  if(s.timingState==='ready'){
   const effect=this.timingEffect(c);
   if(effect?.risk)s.timingHit=effect.risk;
   s.timingState='spent';
  }else if(s.timingState==='idle'&&c.pitch===mode.bait)s.timingState='ready';
 }
 nextIntent(){return this.describeAction(this.s.nextAction)}
 magicActive(id){const s=this.s,a=this.intent();
 if(id==='ghostSlider')return s.last==='패스트볼'&&s.enemyShield>0;
 if(id==='meteorFast')return !a.hit;
 if(id==='tideChange')return a.hit>0&&a.count>=2;
 if(id==='thunderSinker')return a.hit>0&&this.incoming().damage===0;
 if(id==='eclipseFork')return s.hp<s.maxHp;
 return false}
 blockPreview(id){const s=this.s,c=cards[id];
 return (c.block||0)+(id==='tideChange'&&this.magicActive(id)?c.multiBlock:0)+(id==='catcherBlock'&&this.intent().count>=2&&this.intent().hit>0?c.multiBlock:0)+(id==='lowSinker'&&s.defenseCount>0?c.defenseBonus:0)+(id==='dropCurve'&&s.last==='패스트볼'?c.comboBlock:0)+(id==='change'&&s.last&&s.last!==c.pitch?c.comboBlock:0)+(c.pitch&&c.pitch!=='패스트볼'&&s.last&&s.last!==c.pitch&&this.has('tape')&&!s.tapeUsed?3:0)}
 battle(){Object.assign(this.s,{enemy:this.sEnemy.hp,enemyShield:0,hand:[],draw:shuffle(this.s.deck.map(id=>this.instance(id)),()=>this.random()),discard:[],exile:[],last:null,buffs:{},turn:0,phase:'play',captainUsed:false,mittUsed:false,tapeUsed:false,firstPitch:false,echoNext:false,echoReady:false,action:null,nextAction:null,selection:null,choices:[],recommendedCard:null,rewardKinds:{},charge:0,timingState:'idle',timingHit:0,lastFullBlock:false,lastTurnNoDamage:false,goldReady:false});this.nextTurn();this.s.message=`${this.school.name} — ${this.sEnemy.name} 등장`}
 draw(n){const s=this.s;for(let i=0;i<n;i++){if(!s.draw.length)s.draw=shuffle(s.discard.splice(0),()=>this.random());if(!s.draw.length)break;s.hand.push(s.draw.pop())}}
 nextTurn({block=0,energy=0,double=false,defenseLocked=false,drawBonus=0}={}){const s=this.s;s.turn++;s.echoReady=!!s.echoNext;s.echoNext=false;s.action=s.nextAction??this.rollAction(s.turn);s.nextAction=this.rollAction(s.turn+1,s.action);Object.assign(s,{energy:3+energy,timingHit:0,shield:block,textbookUsed:false,power:0,tempo:false,aggressive:false,vulnerable:false,clutch:false,retain:false,doubleReady:false,crisis:0,turnDouble:double,fastCount:0,defenseCount:0,pitchCount:0,nextPitchBonus:0,enemyBonus:0,defenseLocked,lockNext:false,comboUsed:false,notebookUsed:false,usedPitches:[],foeWeak:0,visitDraw:0,discounts:{}});this.draw(5+drawBonus);this.checkCaptain()}
 checkCaptain(){const s=this.s;if(this.has('captain')&&!s.captainUsed&&s.hp>0&&s.hp<=s.maxHp*.3){s.shield+=10;s.captainUsed=true;return true}return false}
 cost(c,uid){const s=this.s;return Math.max(0,c.cost-(s.tempo&&c.pitch&&s.last&&s.last!==c.pitch?cards.tempo.discount:0)-(this.has('rosin')&&c.pitch==='패스트볼'&&s.fastCount===0?1:0)-(this.textbookReady(c)?counterItemTuning.textbookDiscount:0)-(s.discounts[uid]||0))}
 counterReady(){return this.s.turn===1||this.s.lastTurnNoDamage===true}
 textbookReady(c){return !!c.pitch&&c.pitch!=='패스트볼'&&this.has('textbook')&&this.s.lastFullBlock&&!this.s.textbookUsed}
 gearPitch(c){const s=this.s;if(!c.pitch||s.pitchCount)return null;
 const gold=this.has('gold')&&s.goldReady,spikes=this.has('spikes')&&s.turn===1&&s.defenseCount>0;
 return {gold,spikes,bonus:(gold?counterItemTuning.goldDamage:0)+(spikes?counterItemTuning.spikesDamage:0)};
 }
 canPlay(uid){const s=this.s,c=cards[s.hand.find(x=>x.uid===uid)?.id];if(!c||s.phase!=='play'||s.energy<this.cost(c,uid))return false;if(s.defenseLocked&&c.type==='defense')return false;if(c.upgrade&&!s.hand.some(x=>cards[x.id].pitch))return false;if(c===cards.strikeout&&s.usedPitches.length<c.requiredPitches)return false;if(c===cards.moundVisit&&this.intent().hit)return false;if(c===cards.breathe&&s.hand.length<2)return false;return true}
 hits(id){return id==='repeat'&&this.s.last==='패스트볼'?cards.repeat.repeatHits:1}
 rawDamage(id,base=cards[id].damage){const s=this.s,c=cards[id];if(id==='brawl')return s.pitchCount*c.damagePerPitch;if(id==='strikeout')return c.damage;if(!c.pitch)return 0;const combo=!!s.last&&s.last!==c.pitch,fast=c.pitch==='패스트볼';let n=base+(s.buffs[c.pitch]||0)+s.nextPitchBonus+(this.gearPitch(c)?.bonus||0);
 if(fast)n+=s.power+(this.has('weight')?2:0)+(this.has('gun')&&s.fastCount===2?8:0);
 if(s.echoReady&&s.pitchCount===0&&c.pitch!=='커브')n+=cards.echoCurve.echoDamage;if(['meteorFast','thunderSinker'].includes(id)&&this.magicActive(id))n+=c.bonusDamage;
 if(c.magic)n+=s.charge*buildTuning.chargeDamage;if(id==='counterFast'&&this.counterReady())n+=c.bonusDamage;
 if(id==='slider'&&combo)n+=c.bonusDamage;if(id==='dropCurve'&&s.last==='패스트볼')n+=c.bonusDamage;if(id==='firstStrike'&&!s.firstPitch)n+=c.bonusDamage;if(id==='splitter'&&s.defenseCount>0)n+=c.bonusDamage;
 if(combo&&this.has('sign'))n+=2;if(s.clutch)n+=s.shield;
 return Math.max(0,n*(s.turnDouble?cards.doubleplay.damageMultiplier:1)*(fast&&s.aggressive?cards.aggressive.damageMultiplier:1)*this.hits(id)-(this.sEnemy.read&&s.last===c.pitch?3:0)+(this.timingEffect(c)?.bonus||0))}
 blockedDamage(id,raw){const bypass=id==='ghostSlider'&&this.magicActive(id)?cards.ghostSlider.pierce:0;return Math.min(this.s.enemyShield,Math.max(0,raw-bypass))}
 damage(id,base){const raw=this.rawDamage(id,base);return raw-this.blockedDamage(id,raw)}
 strike(id,base){
 const s=this.s,raw=this.rawDamage(id,base),blocked=this.blockedDamage(id,raw),damage=raw-blocked;
 s.enemyShield-=blocked;const actual=Math.min(s.enemy,damage);s.enemy-=actual;return {damage,actual,blocked}
 }
 damagePreview(id){const c=cards[id];if(c.random){const lo=this.damage(id,c.random[0]),hi=this.damage(id,c.random[1]);return lo===hi&&this.s.enemyShield?String(lo):`${lo}~${hi}`}
 const total=this.damage(id),hits=this.hits(id);return hits>1&&!this.s.enemyShield&&!this.timingEffect(c)?.bonus&&!(this.sEnemy.read&&this.s.last===c.pitch)?`${total/hits} × ${hits} = ${total}`:String(total)}
 play(uid){if(!this.canPlay(uid))return false;const s=this.s,index=s.hand.findIndex(x=>x.uid===uid),card=s.hand[index],c=cards[card.id],id=card.id;const combo=!!c.pitch&&!!s.last&&s.last!==c.pitch,base=c.random?c.random[0]+Math.floor(this.random()*(c.random[1]-c.random[0]+1)):c.damage,hits=this.hits(id),block=this.blockPreview(id),gear=this.gearPitch(c),discounted=this.textbookReady(c)&&c.cost>0;s.energy-=this.cost(c,uid);delete s.discounts[uid];s.hand.splice(index,1);if(discounted)s.textbookUsed=true;
 const timing=this.timingEffect(c),spent=c.magic?s.charge:0;const {damage,actual,blocked}=this.strike(id,base);this.advanceTiming(c);
 if(spent)s.charge=0;const beforeCharge=s.charge;if(id==='emberChange')s.charge=Math.min(buildTuning.chargeCap,s.charge+c.chargeGain);const blockedNote=blocked?` / 상대 수비 ${blocked} 소모`:'';
 // Resolve first, then discard. Draw effects cannot redraw their own resolving card.
 if(c.pitch&&s.clutch){s.shield*=cards.clutch.retainPercent/100;s.clutch=false}
 s.shield+=block;
 if(c.type==='defense')s.defenseCount++;
 if(c.pitch){if(combo&&c.pitch!=='패스트볼'&&this.has('tape'))s.tapeUsed=true;if(id==='curve'&&combo)this.draw(c.drawCards);if(discounted)this.draw(counterItemTuning.textbookDraw);
 if(id==='bait'&&combo)s.foeWeak=c.hitReduction;if(id==='echoCurve')s.echoNext=true;s.echoReady=false;s.firstPitch=true;
 const timerTriggered=combo&&!s.comboUsed&&this.has('timer');
 if(combo&&!s.comboUsed){if(this.has('analysis'))this.draw(1);if(timerTriggered)s.energy++;s.comboUsed=true}
 if(c.pitch==='패스트볼'){s.fastCount++;s.aggressive=false}if(!s.usedPitches.includes(c.pitch))s.usedPitches.push(c.pitch);
 if(this.has('notebook')&&!s.notebookUsed&&s.usedPitches.length>=3){s.energy++;s.notebookUsed=true}
 s.last=c.pitch;s.pitchCount++;s.nextPitchBonus=0;const healed=id==='fork'?actual:id==='eclipseFork'?Math.min(c.healCap,actual):0;
 const beforeHeal=s.hp;if(healed)this.heal(healed);const recovery=s.hp-beforeHeal;s.message=`${c.name}${combo?' · 구종 연계':''} — 피해 ${hits>1?`합계 ${damage}`:damage}${recovery?` / 회복 ${recovery}`:''}${blockedNote}${timerTriggered?' / 피치 타이머 · 행동력 +1':''}${spent?` / 불씨 ${spent} 소모`:''}${s.charge>beforeCharge?` / 불씨 +${s.charge-beforeCharge}`:''}${id==='counterFast'&&this.counterReady()?' / 역습 발동':''}${gear?.gold?' / 골든 글러브':''}${gear?.spikes?' / 스파이크':''}${discounted?' / 수비 교본':''}${timing?.bonus?' / '+timing.label+' +'+timing.bonus:timing?.risk?' / 상대 첫 타격 +'+timing.risk:''}`;
 }else s.message=`${c.name} 사용`;
 if(id==='organize')s.retain=true;if(id==='doubleplay')s.doubleReady=true;if(id==='power')s.power+=c.bonusDamage;if(id==='tempo')s.tempo=true;
 if(id==='aggressive'){s.aggressive=true;s.vulnerable=true}if(id==='clutch')s.clutch=true;if(id==='crisis')s.crisis+=c.nextEnergy;
 if(id==='extreme')s.lockNext=true;if(id==='pickoff')s.nextPitchBonus+=c.bonusDamage;if(id==='inside')s.enemyBonus+=c.enemyHitBonus;
 if(id==='rest')this.heal(c.heal);if(id==='moundVisit'){this.heal(c.heal);s.visitDraw+=c.nextDraw}if(id==='strikeout'){s.message='삼구삼진 — 피해 '+damage+blockedNote}
 if(id==='brawl'){s.message=`밴치클리어링 — 구종 ${s.pitchCount}장 × ${c.damagePerPitch} · 피해 ${damage}${blockedNote}`}
 if(c.upgrade){s.phase='upgrade';s.selection={amount:c.upgrade+(this.has('practice')?1:0)};s.message='강화할 구종을 손패에서 선택하세요.'}
 if(id==='shake'){this.draw(c.drawCards);if(s.hand.length){s.phase='discard';s.selection={energy:0};s.message='버릴 카드 1장을 선택하세요.'}}
 if(id==='breathe'){s.phase='discard';s.selection={energy:c.bonusEnergy};s.message=`버릴 카드 1장을 선택하면 행동력 ${c.bonusEnergy}을 얻습니다.`}
 (c.exhaust?s.exile:s.discard).push(card);if(s.enemy===0)this.win();return true}
 choose(uid){const s=this.s,i=s.hand.findIndex(c=>c.uid===uid);if(i<0)return false;if(s.phase==='discard'){const [c]=s.hand.splice(i,1);s.discard.push(c);s.energy+=s.selection.energy;s.message=`${cards[c.id].name} 버리기 완료`}
 // Only runs saved with the retired Sign Swap card can enter this phase.
 else if(s.phase==='discount'){const c=s.hand[i];if(!cards[c.id].pitch)return false;s.discounts[uid]=(s.discounts[uid]||0)+1;s.message=`${cards[c.id].name} 비용 -1 · 이번 턴`}
 else if(s.phase==='upgrade'){const c=cards[s.hand[i].id];if(!c.pitch)return false;s.buffs[c.pitch]=(s.buffs[c.pitch]||0)+s.selection.amount;s.message=`${c.pitch} 피해 +${s.selection.amount} — 이번 전투 동안 유지`}
 else return this.play(uid);s.selection=null;s.phase='play';return true}
 incoming(){const s=this.s,a=this.intent();let hp=s.hp,shield=s.shield,damage=0,blockedTotal=0,trigger=false;
 for(let i=0;i<(a.count||1);i++){const hit=i===0?a.firstHit:a.hit,blocked=Math.min(shield,hit);shield-=blocked;blockedTotal+=blocked;const loss=(hit-blocked)*(s.vulnerable?1+cards.aggressive.vulnerabilityPercent/100:1);damage+=loss;hp=Math.max(0,hp-loss);
 if(!trigger&&this.has('captain')&&!s.captainUsed&&hp>0&&hp<=s.maxHp*.3){shield+=10;trigger=true}
 if(!hp)break}
 return {a,hp,shield,damage,blockedTotal,trigger}}
 endTurn(){const s=this.s;if(s.phase!=='play')return false;const {a,hp,shield,damage,blockedTotal,trigger}=this.incoming();
 s.hp=hp;s.shield=shield;if(trigger)s.captainUsed=true;
 s.discard.push(...s.hand.splice(0));const full=a.hit>0&&damage===0;s.lastFullBlock=full;s.lastTurnNoDamage=damage===0;s.goldReady=blockedTotal>=counterItemTuning.goldThreshold;
 if(!s.hp){s.phase='over';s.message='스태미나가 소진되어 강판되었습니다.';return true}
 const carry=s.retain?s.shield:0,energy=s.crisis-(a.drain||0),double=damage===0&&s.doubleReady,defenseLocked=s.lockNext;
 const mitt=full&&this.has('mitt')&&!s.mittUsed;if(mitt)s.mittUsed=true;
 s.enemyShield=a.block||0;
 this.nextTurn({block:carry,energy,double,defenseLocked,drawBonus:s.visitDraw+(mitt?1:0)});s.message=`${a.name} — ${a.block?`상대 수비력 +${a.block} (이번 턴)`:a.drain?`이번 턴 행동력 -${a.drain}`:`스태미나 ${damage} 소모`}${full?' / 완전 방어':''}${double?` / 이번 턴 피해 ${cards.doubleplay.damageMultiplier}배`:''}${trigger?' / 주장의 손목밴드 발동':''}`;return true}
 heal(n){this.s.hp=Math.min(this.s.maxHp,this.s.hp+n)}
 acquire(id){if(!items[id]||this.has(id))return false;this.s.items.push(id);if(id==='band'){this.s.maxHp+=10;this.heal(10)}this.checkCaptain();return true}
 win(){const s=this.s;if(this.has('jacket'))this.heal(3);if(this.has('towel')&&[3,6].includes(s.batter+1))this.heal(4);if(s.school===roundSizes.length-1&&this.isLastBatter){s.phase='won';s.message='마지막 아웃! 대회 우승';return}
 s.phase='reward';this.rollRewards();
 s.message='타자 아웃! 카드 보상을 선택하세요.'}
 rollRewards(){
 const s=this.s,pool=shuffle(Object.keys(cards).filter(id=>id!=='fast'&&id!=='guard'),()=>this.random()),picked=[];
 s.recommendedCard=null;s.rewardKinds={};
 const take=(id,kind)=>{if(id&&!picked.includes(id)){picked.push(id);s.rewardKinds[id]=kind;}};
 const find=ids=>pool.find(id=>ids.includes(id)&&!picked.includes(id));
 const early=s.school===0?firstSchoolOffers[s.batter]:null;
 if(early){for(const [family,ids] of Object.entries(early))take(find(ids),family);}
 else{
  const families=['combo','counter','magic'];
  const extra={combo:0,counter:0,magic:0};
  const counts={};for(const id of s.deck)counts[id]=(counts[id]||0)+1;
  for(const id of starterDeck)counts[id]=(counts[id]||0)-1;
  for(const [id,n] of Object.entries(counts)){const f=cardFamily[id];if(n>0&&Object.hasOwn(extra,f))extra[f]+=n;}
  // Equipment only breaks ties. No build is locked in.
  const ranked=families.map(f=>({f,n:extra[f],t:buildFamilies[f].itemIds.some(id=>this.has(id))?1:0,order:pool.findIndex(id=>cardFamily[id]===f)})).sort((a,b)=>b.n-a.n||b.t-a.t||a.order-b.order);
  const primary=ranked[0].f;
  const pivot=cardFamily[pool.find(id=>families.includes(cardFamily[id])&&cardFamily[id]!==primary)];
  if(s.school===0&&this.isLastBatter){
   s.recommendedCard=find(this.nextSchool.counters);take(s.recommendedCard,'scout');
  }
  const [openers,payoffs]=buildPairs[primary];
  const hasOpener=s.deck.some(id=>openers.includes(id)),hasPayoff=s.deck.some(id=>payoffs.includes(id));
  const missing=hasOpener&&!hasPayoff?payoffs:hasPayoff&&!hasOpener?openers:null;
  take((missing&&find(missing))||find(buildFamilies[primary].ids), 'fit');
  take(find(buildFamilies[pivot].ids), 'pivot');
  if(picked.length<3)take(find(buildFamilies.neutral.ids),'neutral');
 }
 s.choices=picked;
 }
 reward(id){const s=this.s;if(s.phase!=='reward'||(id&&!s.choices.includes(id)))return false;if(id)s.deck.push(id);
 if(this.isLastBatter){
  if(this.has('brush')&&this.removable(true).length){s.phase='brush';s.choices=[];s.message='클리닝 브러시로 기본 카드를 정리할 수 있습니다.'}
  else this.schoolReward();
 }else if([3,6].includes(s.batter+1)){s.phase='dugout';s.choices=[];s.message='더그아웃에서 회복하거나 덱을 정리할 수 있습니다.'}
 else{s.batter++;this.battle()}return true}
 removable(baseOnly=false){return this.s.deck.length>8?[...new Set(this.s.deck.filter(id=>!baseOnly||['fast','guard'].includes(id)))]:[]}
 schoolReward(){const s=this.s;s.phase='itemReward';s.choices=shuffle(Object.keys(items).filter(k=>!this.has(k)),()=>this.random()).slice(0,3);this.heal(15);s.message='학교 클리어! 스태미나 15 회복. 아이템을 선택하세요.'}
 restStop(action,id){
 const s=this.s,brush=s.phase==='brush';
 if(!brush&&s.phase!=='dugout')return false;
 if(action==='remove'){if(!this.removable(brush).includes(id))return false;s.deck.splice(s.deck.indexOf(id),1)}
 else if(action==='heal'&&!brush)this.heal(6);
 else if(action!=='skip')return false;
 if(brush)this.schoolReward();else{s.batter++;this.battle()}return true
 }
 itemReward(id){const s=this.s;if(s.phase!=='itemReward'||(id&&!s.choices.includes(id)))return false;if(id)this.acquire(id);s.school++;s.batter=0;this.battle();return true}
 testCard(id){if(!cards[id]||this.s.phase!=='play')return false;this.s.testing=true;this.s.deck.push(id);this.s.hand.push(this.instance(id));this.s.message=`테스트: ${cards[id].name}을 덱과 현재 손패에 추가`;return true}
 testItem(id){if(this.s.phase!=='play'||!this.acquire(id))return false;this.s.testing=true;this.s.message=`테스트: ${items[id].name} 획득`;return true}
}

