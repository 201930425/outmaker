const shuffle = a => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
class Game {
 constructor(){this.serial=0;this.s={hp:60,maxHp:60,school:0,batter:0,deck:[...starterDeck],items:[],testing:false};this.battle();this.s.phase='startItem';this.s.choices=shuffle(Object.keys(items)).slice(0,2);this.s.message='시작 아이템 2개 중 하나를 선택하세요.'}
 startItem(id){if(this.s.phase!=='startItem'||!this.s.choices.includes(id))return false;this.acquire(id);this.battle();return true}
 instance(id){return {id,uid:++this.serial}}
 get sEnemy(){return schools[this.s.school].batters[this.s.batter]}
 has(id){return this.s.items.includes(id)}
 intent(){const p=this.sEnemy.pattern,a=p[(this.s.turn-1)%p.length];return {...a,hit:a.hit>0?a.hit+(this.s.enemyBonus||0):0}}
 battle(){Object.assign(this.s,{enemy:this.sEnemy.hp,hand:[],draw:shuffle(this.s.deck.map(id=>this.instance(id))),discard:[],exile:[],last:null,buffs:{},turn:0,phase:'play',captainUsed:false,selection:null,choices:[]});this.nextTurn();this.s.message=`${schools[this.s.school].name} — ${this.sEnemy.name} 등장`}
 draw(n){const s=this.s;for(let i=0;i<n;i++){if(!s.draw.length)s.draw=shuffle(s.discard.splice(0));if(!s.draw.length)break;s.hand.push(s.draw.pop())}}
 nextTurn({block=0,energy=0,double=false,defenseLocked=false}={}){const s=this.s;s.turn++;Object.assign(s,{energy:3+energy,shield:block,power:0,tempo:false,aggressive:false,vulnerable:false,clutch:false,retain:false,doubleReady:false,crisis:0,turnDouble:double,fastCount:0,defenseCount:0,pitchCount:0,nextPitchBonus:0,enemyBonus:0,defenseLocked,lockNext:false,comboUsed:false,notebookUsed:false,usedPitches:[]});this.draw(5);this.checkCaptain()}
 checkCaptain(){const s=this.s;if(this.has('captain')&&!s.captainUsed&&s.hp>0&&s.hp<=s.maxHp*.3){s.shield+=10;s.captainUsed=true;return true}return false}
 cost(c){const s=this.s;return Math.max(0,c.cost-(s.tempo&&c.pitch&&s.last&&s.last!==c.pitch?1:0)-(this.has('rosin')&&c.pitch==='패스트볼'&&s.fastCount===0?1:0))}
 canPlay(uid){const s=this.s,c=cards[s.hand.find(x=>x.uid===uid)?.id];if(!c||s.phase!=='play'||s.energy<this.cost(c))return false;if(s.defenseLocked&&c.type==='defense')return false;if(c.upgrade&&!s.hand.some(x=>cards[x.id].pitch))return false;if(c===cards.breathe&&s.hand.length<2)return false;return true}
 hits(id){return id==='repeat'&&this.s.last==='패스트볼'?2:1}
 damage(id,base=cards[id].damage){const s=this.s,c=cards[id];if(id==='brawl')return s.pitchCount*5;if(!c.pitch)return 0;const combo=!!s.last&&s.last!==c.pitch,fast=c.pitch==='패스트볼';let n=base+(s.buffs[c.pitch]||0)+s.nextPitchBonus;
 if(fast)n+=s.power+(this.has('weight')?2:0)+(this.has('gun')&&s.fastCount===2?8:0);
 if(id==='slider'&&combo)n+=5;if(id==='splitter'&&s.defenseCount>0)n+=6;
 if(combo&&this.has('sign'))n+=2;if(s.clutch)n+=s.shield;
 return n*(s.turnDouble?2:1)*(fast&&s.aggressive?2:1)*this.hits(id)}
 damagePreview(id){const c=cards[id];if(c.random)return `${this.damage(id,c.random[0])}~${this.damage(id,c.random[1])}`;const total=this.damage(id),hits=this.hits(id);return hits>1?`${total/hits} × ${hits} = ${total}`:String(total)}
 play(uid){if(!this.canPlay(uid))return false;const s=this.s,index=s.hand.findIndex(x=>x.uid===uid),card=s.hand[index],c=cards[card.id],id=card.id;const combo=!!c.pitch&&!!s.last&&s.last!==c.pitch,base=c.random?c.random[0]+Math.floor(Math.random()*(c.random[1]-c.random[0]+1)):c.damage,damage=this.damage(id,base),hits=this.hits(id);s.energy-=this.cost(c);s.hand.splice(index,1);
 // Resolve first, then discard. Draw effects cannot redraw their own resolving card.
 if(c.pitch&&s.clutch){s.shield/=2;s.clutch=false}
 if(c.block)s.shield+=c.block+(c.type==='defense'&&this.has('gold')&&s.defenseCount===0?2:0);
 if(c.type==='defense')s.defenseCount++;
 if(c.pitch){if(id==='change'&&combo)s.shield+=5;if(id==='curve'&&combo)this.draw(1);
 if(combo&&!s.comboUsed){if(this.has('analysis'))this.draw(1);s.comboUsed=true}
 if(c.pitch==='패스트볼'){s.fastCount++;s.aggressive=false}if(!s.usedPitches.includes(c.pitch))s.usedPitches.push(c.pitch);
 if(this.has('notebook')&&!s.notebookUsed&&s.usedPitches.length>=3){s.energy++;s.notebookUsed=true}
 const actual=Math.min(s.enemy,damage);s.last=c.pitch;s.enemy=Math.max(0,s.enemy-damage);s.pitchCount++;s.nextPitchBonus=0;if(id==='fork')this.heal(actual);s.message=`${c.name}${combo?' · 구종 연계':''} — 피해 ${hits>1?`${damage/hits} × ${hits}`:damage}${id==='fork'?` / 회복 ${actual}`:''}`;
 }else s.message=`${c.name} 사용`;
 if(id==='organize')s.retain=true;if(id==='doubleplay')s.doubleReady=true;if(id==='power')s.power+=4;if(id==='tempo')s.tempo=true;
 if(id==='aggressive'){s.aggressive=true;s.vulnerable=true}if(id==='clutch')s.clutch=true;if(id==='crisis')s.crisis++;
 if(id==='extreme')s.lockNext=true;if(id==='pickoff')s.nextPitchBonus+=3;if(id==='inside')s.enemyBonus+=2;
 if(id==='rest')this.heal(5);if(id==='brawl'){s.enemy=Math.max(0,s.enemy-damage);s.message=`밴치클리어링 — 구종 ${s.pitchCount}장 × 5 = 피해 ${damage}`}
 if(c.upgrade){s.phase='upgrade';s.selection={amount:c.upgrade+(this.has('practice')?1:0)};s.message='강화할 구종을 손패에서 선택하세요.'}
 if(id==='shake'){this.draw(2);if(s.hand.length){s.phase='discard';s.selection={energy:0};s.message='버릴 카드 1장을 선택하세요.'}}
 if(id==='breathe'){s.phase='discard';s.selection={energy:1};s.message='버릴 카드 1장을 선택하면 행동력 1을 얻습니다.'}
 (c.exhaust?s.exile:s.discard).push(card);if(s.enemy===0)this.win();return true}
 choose(uid){const s=this.s,i=s.hand.findIndex(c=>c.uid===uid);if(i<0)return false;if(s.phase==='discard'){const [c]=s.hand.splice(i,1);s.discard.push(c);s.energy+=s.selection.energy;s.message=`${cards[c.id].name} 버리기 완료`}
 else if(s.phase==='upgrade'){const c=cards[s.hand[i].id];if(!c.pitch)return false;s.buffs[c.pitch]=(s.buffs[c.pitch]||0)+s.selection.amount;s.message=`${c.pitch} 피해 +${s.selection.amount} — 이번 전투 동안 유지`}
 else return this.play(uid);s.selection=null;s.phase='play';return true}
 incoming(){const s=this.s,a=this.intent();let hp=s.hp,shield=s.shield,damage=0,trigger=false;
 for(let i=0;i<(a.count||1);i++){const blocked=Math.min(shield,a.hit);shield-=blocked;const loss=(a.hit-blocked)*(s.vulnerable?1.5:1);damage+=loss;hp=Math.max(0,hp-loss);
 if(!trigger&&this.has('captain')&&!s.captainUsed&&hp>0&&hp<=s.maxHp*.3){shield+=10;trigger=true}
 if(!hp)break}
 return {a,hp,shield,damage,trigger}}
 endTurn(){const s=this.s;if(s.phase!=='play')return false;const {a,hp,shield,damage,trigger}=this.incoming();
 s.hp=hp;s.shield=shield;if(trigger)s.captainUsed=true;
 s.discard.push(...s.hand.splice(0));const full=a.hit>0&&damage===0;
 if(!s.hp){s.phase='over';s.message='스태미나가 소진되어 강판되었습니다.';return true}
 const carry=(s.retain?s.shield:0)+(full&&this.has('textbook')?3:0),energy=s.crisis,double=damage===0&&s.doubleReady,defenseLocked=s.lockNext;
 this.nextTurn({block:carry,energy,double,defenseLocked});s.message=`${a.name} — 스태미나 ${damage} 소모${full?' / 완전 방어':''}${double?' / 이번 턴 피해 2배':''}${trigger?' / 주장의 손목밴드 발동':''}`;return true}
 heal(n){this.s.hp=Math.min(this.s.maxHp,this.s.hp+n)}
 acquire(id){if(!items[id]||this.has(id))return false;this.s.items.push(id);if(id==='band'){this.s.maxHp+=10;this.heal(10)}this.checkCaptain();return true}
 win(){const s=this.s;if(this.has('jacket'))this.heal(3);if(s.school===schools.length-1&&s.batter===schools[s.school].batters.length-1){s.phase='won';s.message='마지막 아웃! 대회 우승';return}
 s.phase='reward';s.choices=shuffle(Object.keys(cards).filter(id=>id!=='fast'&&id!=='guard')).slice(0,3);s.message='타자 아웃! 카드 보상을 선택하세요.'}
 reward(id){const s=this.s;if(s.phase!=='reward'||(id&&!s.choices.includes(id)))return false;if(id)s.deck.push(id);
 if(s.batter===schools[s.school].batters.length-1){s.phase='itemReward';s.choices=shuffle(Object.keys(items).filter(k=>!this.has(k))).slice(0,3);this.heal(15);s.message='학교 클리어! 스태미나 15 회복. 아이템을 선택하세요.'}
 else{s.batter++;this.battle()}return true}
 itemReward(id){const s=this.s;if(s.phase!=='itemReward'||(id&&!s.choices.includes(id)))return false;if(id)this.acquire(id);s.school++;s.batter=0;this.battle();return true}
 testCard(id){if(!cards[id]||this.s.phase!=='play')return false;this.s.testing=true;this.s.deck.push(id);this.s.hand.push(this.instance(id));this.s.message=`테스트: ${cards[id].name}을 덱과 현재 손패에 추가`;return true}
 testItem(id){if(this.s.phase!=='play'||!this.acquire(id))return false;this.s.testing=true;this.s.message=`테스트: ${items[id].name} 획득`;return true}
}

