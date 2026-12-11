const $=id=>document.getElementById(id);
const restoredGame=loadRun();
let game=restoredGame||new Game(),flashTimer,restoredNotice=!!restoredGame,homeVisible=true,gameBeforeTraining=null,rewardFxTimer;
const cardMarks={
 pitch:['패스트볼','M2 6h8M4 9h6M6 3h4m0 0 2 3-2 3'],
 breaking:['변화구','M2 3h3a4 4 0 0 1 4 4v3m-2-2 2 2 2-2'],
 defense:['수비','M6 1 2 3v3c0 2 2 4 4 5 2-1 4-3 4-5V3L6 1Z'],
 tactic:['전술','M3 2h6v8H3zM5 5h2m-2 2h2'],
 magic:['마구','m6 1 1.4 3.6L11 6 7.4 7.4 6 11 4.6 7.4 1 6l3.6-1.4L6 1Z'],
};
function cardKind(c){return c.magic?'magic':c.type==='pitch'&&c.pitch!=='패스트볼'?'breaking':c.type}
function cardKicker(c){
 const kind=cardKind(c),[label,path]=cardMarks[kind];
 const subtype=c.pitch&&kind!=='pitch'?c.pitch:'';
 return `<small class="card-kicker"><span class="card-kind-mark"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="${path}"/></svg>${label}</span>${subtype?' · '+subtype:''}${c.exhaust?' · 소멸':''}</small>`;
}
const icons={pitch:'━━●',defense:'▰ ◇ ▰',tactic:'↶ ◇ ↷'};
function flash(t){$('announce').textContent=t;$('announce').classList.add('show');clearTimeout(flashTimer);flashTimer=setTimeout(()=>$('announce').classList.remove('show'),1300)}
function cardTone(c){return c.magic?'magic '+c.magic:cardKind(c)==='breaking'?'breaking':''}
function assetSrc(path){return typeof inlineCardArt!=='undefined'?inlineCardArt[path]||path:path}
function itemArt(id,klass='item-portrait'){return `<img class="${klass}" src="${assetSrc('item-art/'+id+'.webp')}" alt="" draggable="false">`}
function itemInfo(id){const item=items[id];return `${itemArt(id)}<small>${item.build}</small><h3>${item.name}</h3><p>${item.text}</p>`}
function cardArt(c){return c.art?`<div class="art illustrated"><img src="${assetSrc(c.art)}" alt="" draggable="false"></div>`:`<div class="art">${icons[c.type]}</div>`}
function pitchReadCue(c){
 const effect=game.timingEffect(c);
 return effect?.bonus?`<span class="read-cue good">${effect.label} +${effect.bonus}</span>`:effect?.risk?`<span class="read-cue risk">첫 타격 +${effect.risk} 주의</span>`:'';
}
function cardHTML(id,live=false,uid){const c=cards[id];return `<div class="card-heading"><span class="cost">${live?game.cost(c,uid):c.cost}</span><h3>${c.name}</h3></div>${cardKicker(c)}${cardArt(c)}${c.magic?`<span class="magic-cue${live&&game.magicActive(id)?' ready':''}">${live&&game.magicActive(id)?'발동 · ':''}${c.cue}</span>`:''}<p>${c.text}</p>${live&&(c.pitch||['brawl','strikeout'].includes(id))?`<b class="damage-preview">현재 피해 ${game.damagePreview(id)}${game.s.enemyShield?' (수비 반영)':''}${pitchReadCue(c)}</b>`:''}`}
function actionText(a){return a.block?`공격 없음 · 다음 턴 상대 수비 +${a.block}`:a.drain?`공격 없음 · 다음 턴 내 행동력 -${a.drain}`:a.hit?(a.count>1?`${a.hit} × ${a.count} 피해`:`${a.hit} 피해`):'공격 없음'}
function currentActionText(a){return a.firstHit===a.hit?actionText(a):a.count>1?`첫 타격 ${a.firstHit} + ${a.hit} × ${a.count-1} 피해`:`첫 타격 ${a.firstHit} 피해`}
// Broadcast icons use filled pixel silhouettes, not font glyphs.
const pixelBat='<path fill="#241c2c" d="M17 2h5v2h2v5h-2v2h-2v2h-2v2h-2v2h-2v2h-3v2H8v2H4v-2H2v-4h2v-2h3v-2h2v-2h2V9h2V7h2V5h2z"/><path fill="#d7863b" d="M18 4h3v2h1v2h-2v2h-2v2h-2v2h-2v2h-2v2H9v2H6v1H4v-3h2v-2h3v-2h2v-2h2v-2h2V8h2V6h1z"/><path fill="#ffe5a0" d="M18 5h3v2h-2v2h-2v2h-2v2h-2v-2h2V9h2V7h1z"/><path fill="#fff0c7" d="M4 18h2v2H4z"/>';
const intentIcons={
 attack:pixelBat+'<path fill="#f58a68" d="M4 3h2v2h2v2H6v2H4V7H2V5h2z"/>',
 multi:`<path fill="#281d2e" d="M5 4h5v2H8v2H4v2H1V7h2V5h2zM3 12h5v2H6v2H1v-2h2z"/><path fill="#ffb765" d="M4 6h4v1H6v2H2V8h2zM3 13h3v1H2v1H1v-1h2z"/><g transform="translate(7 4) scale(.7)">${pixelBat}</g><path fill="#ffe19a" d="M19 1h2v2h2v2h-2v2h-2V5h-2V3h2z"/>`,
 block:'<path fill="#152637" d="M3 4h5V2h8v2h5v11h-2v4h-3v2h-2v2h-4v-2H8v-2H5v-4H3z"/><path fill="#46a581" d="M5 6h4V4h6v2h4v9h-2v3h-3v2h-4v-2H7v-3H5z"/><path fill="#8ce0aa" d="M5 6h4V4h3v16h-2v-2H7v-3H5z"/><path fill="#fff1bf" d="M11 7h2v4h4v2h-4v4h-2v-4H7v-2h4z"/>',
 drain:'<path fill="#241a37" d="M11 2h8v5h-2v3h5v4h-3v3h-3v3h-3v3H7v-5h2v-3H3v-4h3V8h2V5h3z"/><path fill="#b58ef3" d="M12 4h5v3h-2v4h5v2h-3v3h-3v3h-3v2H9v-3h2v-5H5v-2h3V8h2V5h2z"/><path fill="#f9e1ff" d="M12 4h3v3h-2v4h-2v2H8v-2h2V8h2z"/>',
 wait:'<path fill="#18283e" d="M4 2h16v5h-2v4h-2v2h2v4h2v5H4v-5h2v-4h2v-2H6V7H4z"/><path fill="#7fc5e4" d="M6 4h12v2H6zm0 14h12v2H6zM7 6h10v4h-2v2h-2v1h2v2h2v3H7v-3h2v-2h2v-1H9v-2H7z"/><path fill="#243f5a" d="M9 7h6v3h-2v2h-2v-2H9zm2 7h2v2h2v2H9v-2h2z"/><path fill="#f8da8c" d="M10 8h4v2h-4zm1 3h2v2h-2zm0 4h2v2h2v1H9v-1h2z"/>',
};
function intentDisplay(a,forced){
 if(a.block)return ['block','+'+a.block];
 if(a.drain)return ['drain','−'+a.drain];
 if(!a.hit)return forced?['prep','다음 턴 강공']:['wait','공격 없음'];
 if(a.count>1)return ['multi',a.firstHit===a.hit?`${a.hit} × ${a.count}`:a.count===2?`${a.firstHit} + ${a.hit}`:`${a.firstHit} + ${a.hit} × ${a.count-1}`];
 return ['attack',String(a.firstHit)];
}
function renderIntent(a){
 const intent=$('intent'),forced=game.forcedNextAttack(a),[kind,value]=intentDisplay(a,forced);
 const detail=a.name+' · '+currentActionText(a)+(forced?' · 다음 턴 강공 확정':'');

 intent.dataset.kind=kind;
 intent.title=detail;
 intent.setAttribute('aria-label',detail);
 intent.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${intentIcons[kind]||intentIcons.wait}</svg><strong class="intent-value">${value}</strong>`;
}
function renderTiming(){
 const read=$('batterTiming'),s=game.s,mode=game.timing;
 const visible=mode&&['play','discard','upgrade','discount'].includes(s.phase)&&s.timingState!=='spent';
 read.hidden=!visible;
 if(!visible){read.textContent='';return;}
 const ready=s.timingState==='ready';
 read.dataset.ready=String(ready);
 read.textContent=ready?mode.signal+' · '+mode.answer+' +'+batterTimingTuning.readDamage
 :mode.bait+' → '+mode.answer+'에 약함';
}
function patternGuide(){
 show(`<span class="eyebrow">BATTER SCOUTING</span><h2>타자 유형별 패턴 목록</h2><p>아래 목록은 첫 학교 기준입니다. 두 번째 학교는 타격당 +1 · 상대 수비 +2, 결승은 타격당 +2 · 상대 수비 +4가 적용됩니다. 일부 결승 타자의 고유 타격 보정은 실제 예고에 포함됩니다.</p><div class="boss-guide">${schoolPools.flat().map(school=>`<div><strong>${school.name} · ${school.batters.at(-1).name}</strong><p>${school.boss.note}</p></div>`).join('')}</div><p>같은 행동은 연속으로 뽑히지 않습니다. 준비가 예고한 강공은 다음 턴에 확정됩니다. 타자의 기본 행동은 새로고침으로 바뀌지 않습니다. 장타형은 패스트볼 → 체인지업, 선구안형은 체인지업 → 패스트볼에 약합니다. 타석당 한 번, 노림수가 생긴 뒤 다음 구종에만 적용됩니다.</p><div class="pattern-grid">${Object.values(batterTypes).map(({label,moves})=>`<section><h3>${label}</h3><ul>${moves.map(a=>`<li>${a.name} · ${actionText(a)}${a.onlyFirst?' (첫 턴)':a.followOnly?' (준비 후)':a.follow!==undefined?' → '+moves[a.follow].name:''}</li>`).join('')}</ul></section>`).join('')}</div><button class="action" id="close">닫기</button>`);
 closeButton();
}
function show(html){$('modalBody').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function closeButton(){ $('close').onclick=()=>$('modal').close() }
function activeTraining(){return game instanceof TrainingGame?trainingSteps[game.step]:null;}
function renderTraining(step){
 const root=$('gameScreen'),coach=$('trainingCoach');
 root.classList.toggle('training-mode',!!step);
 coach.hidden=!step;
 $('end').classList.toggle('training-target',step?.target==='end');
 if(!step)return;
 coach.innerHTML=`<div class="training-kicker">연습 경기 <b>${game.step+1} / ${trainingSteps.length}</b></div><strong>${step.title}</strong><p>${step.tip(game)}</p>`;
 $('scoreRound').textContent='튜토리얼';
 $('scoreOpponent').textContent='연습 경기';
 $('scoreOut').textContent=`${game.s.phase==='reward'?1:0} / 1`;
 $('stageTitle').textContent='튜토리얼 연습 경기';
 $('enemyTag').textContent='튜토리얼 · 연습 타석';
 $('hint').textContent='연습 경기는 도전 기록에 저장되지 않아요.';
 $('seedLabel').textContent='';
}
function focusTrainingTarget(event){
 if(event.detail===0&&!$('modal').open)$('gameScreen').querySelector('.training-target')?.focus({preventScroll:true});
}
function trainingReward(){
 const lesson=activeTraining();
 show(`<span class="eyebrow">연습 경기 · ${game.step+1} / ${trainingSteps.length}</span><h2>${lesson.title}</h2><p>공략치 0, 타자 아웃! ${lesson.tip()}</p><div class="choices">${game.s.choices.map(id=>`<button class="card ${cards[id].type} ${cardTone(cards[id])}" data-reward="${id}">${cardHTML(id)}</button>`).join('')}</div><button class="action" id="skip">건너뛰기</button>`);
 const complete=id=>{
  if(!game.reward(id))return;
  show(`<span class="eyebrow">연습 완료</span><h2>첫 아웃을 잡았어요!</h2><p>${id?`‘${cards[id].name}’ 카드를 연습 덱에 넣었어요.`:'카드를 추가하지 않고 덱을 유지했어요.'} 연습에서 고른 카드는 실제 도전에 넘어가지 않아요.</p><p>실전에서는 <b>상대 예고 확인 → 투구와 수비에 행동력 배분 → 턴 종료</b>를 반복하면 돼요. 대진표와 시작 장비를 고른 뒤 첫 타자를 만나세요.</p><button class="action" id="trainingHome">메인으로</button><button class="quiet" id="trainingRetry">다시 연습</button>`);
  $('trainingHome').onclick=showHome;$('trainingHome').focus();
  $('trainingRetry').onclick=startTutorial;
 };
 $('modalBody').querySelectorAll('[data-reward]').forEach(b=>b.onclick=()=>complete(b.dataset.reward));
 $('skip').onclick=()=>complete();
}
function useHandCard(event,card,def,lesson){
 const current=game,s=current.s,was=s.phase;
 const before={enemy:s.enemy,ward:s.enemyShield,shield:s.shield,charge:s.charge};
 const origin=event.currentTarget.getBoundingClientRect();
 const combo=!!def.pitch&&!!s.last&&s.last!==def.pitch;
 const timing=was==='play'?current.timingEffect(def):null;
 const proc=was==='play'&&(!!timing?.bonus||(card.id==='counterFast'&&current.counterReady())||(def.magic&&s.charge>0)||(combo&&!s.comboUsed&&game.has('timer')));
 if(!current.choose(card.uid))return;
 if(lesson)current.step++;
 render();
 let delay=0;
 if(was==='play'){
  const damage=before.enemy-s.enemy,ward=before.ward-s.enemyShield,guard=s.shield-before.shield;
  const chargeGain=s.charge-before.charge;
  const note=timing?.bonus?timing.label:timing?.risk?'노림수 적중':chargeGain>0?'불씨 +'+chargeGain
   :def.magic&&chargeGain<0?'불씨 '+(-chargeGain)+' 소모':card.id==='counterFast'&&current.counterReady()?'역습':null;
  delay=cardUseFeedback({def,origin,combo,proc,damage,ward,guard,note,wardBroken:before.ward>0&&s.enemyShield===0,finisher:s.enemy===0});
 }
 if(delay&&['reward','won'].includes(s.phase)){
  const pending=s.phase;
  rewardFxTimer=setTimeout(()=>{if(!homeVisible&&game===current&&s.phase===pending)phaseDialog();},delay);
 }else phaseDialog();
 if(lesson)focusTrainingTarget(event);
}
const guardNumber=new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2});
function renderPlayerGuard(s,a){
 const shield=s.shield;
 // Guard soaks each hit before damage multipliers and survival items apply.
 const planning=['play','discard','upgrade','discount'].includes(s.phase);
 const needed=planning&&a.hit?Math.max(0,a.firstHit+a.hit*((a.count||1)-1)):0;
 const gap=Math.max(0,needed-shield);
 const target=$('shieldTarget'), short=$('shieldGap');
 $('shield').textContent=guardNumber.format(shield);
 target.hidden=needed<=0;
 target.textContent=' / '+guardNumber.format(needed);
 target.title='이번 공격을 모두 막는 데 필요한 수비력';
 short.hidden=gap<=0;
 short.textContent=guardNumber.format(gap)+' 부족';
 $('playerGuard').classList.toggle('guard-active',shield>0);
 $('playerMeter').classList.toggle('has-ward',shield>0);
 $('playerWardBar').style.width=Math.min(100,shield/(needed||s.maxHp)*100)+'%';
}
function render(){const s=game.s,e=game.sEnemy,a=game.intent(),lesson=activeTraining();
 Sound.setScene(!homeVisible&&!['bracket','startItem','over','won'].includes(s.phase)?'battle':'menu');
 $('hpText').textContent=`${s.hp} / ${s.maxHp}`;$('hpBar').style.width=s.hp/s.maxHp*100+'%';
 $('scoreOut').textContent=`${s.batter+(['reward','dugout','brush','itemReward','won'].includes(s.phase)?1:0)} / ${game.school.batters.length}`;
 $('scoreRound').textContent=roundNames[s.school];$('scoreOpponent').textContent=game.school.name;
 $('stageTitle').textContent=`${roundNames[s.school]} · ${game.school.name} · ${s.batter+1} / ${game.school.batters.length} 타자`;
 $('enemyTag').textContent=`${game.isLastBatter?'간판 타자':'상대 타자'} · ${batterTypes[e.type].label} / 학교 ${s.school+1}`;
 $('enemyName').textContent=e.name;$('enemyText').textContent=`${s.enemy} / ${e.hp}`;$('enemyBar').style.width=s.enemy/e.hp*100+'%';
 const ward=s.enemyShield||0;
 $('enemyWardBar').style.width=Math.min(100,ward/e.hp*100)+'%';
 $('enemyMeter').classList.toggle('has-ward',ward>0);
 $('enemyShield').textContent=ward;$('enemyShieldRow').classList.toggle('active',ward>0);
 renderIntent(a);renderTiming();
 $('readNote').textContent=e.boss?`고유 패턴: ${e.boss.title} · ${e.boss.note}`:e.read?'같은 구종 연속 사용 시 해당 카드 피해 -3.':'';
 const next=game.nextIntent();
 $('nextIntent').textContent=game.has('scouting')&&['play','discard','upgrade','discount'].includes(s.phase)?`다음 턴: ${next.name} · ${actionText(next)}`:'';
 $('seedLabel').textContent=`시드 ${s.seed}`;
 const forecast=$('forecast');forecast.hidden=s.phase!=='play'||!a.hit;
 if(!forecast.hidden){const f=game.incoming();const loss=s.hp-f.hp;
  forecast.dataset.tone=f.hp===0?'out':loss?'risk':'safe';
  forecast.textContent=f.hp===0?`턴 종료 시 스태미나 −${loss} · 강판`:loss?`턴 종료 시 스태미나 −${loss}`:'턴 종료 시 완전 방어';
  if(f.trigger)forecast.textContent+=' · 손목밴드 발동';
 }
 $('energy').textContent=s.energy;renderPlayerGuard(s,a);$('last').textContent=s.last||'없음';
 const statuses=[...Object.entries(s.buffs).map(([k,v])=>`${k} +${v}`),s.power?`패스트볼 +${s.power}`:'',s.tempo?`연계 비용 -${cards.tempo.discount}`:'',s.turnDouble?`모든 구종 피해 ×${cards.doubleplay.damageMultiplier}`:'',s.aggressive?`다음 패스트볼 ×${cards.aggressive.damageMultiplier}`:'',s.vulnerable?`받는 피해 +${cards.aggressive.vulnerabilityPercent}%`:'',s.clutch?'승부처 대기':'',s.doubleReady?'6-4-3 대기':'',s.crisis?`위기관리 ${s.crisis}`:'',s.retain?'남은 수비력 전부 유지':'',s.defenseLocked?'수비 카드 사용 불가':'',s.lockNext?'다음 턴 수비 금지':'',s.nextPitchBonus?"다음 구종 +"+s.nextPitchBonus:'',s.enemyBonus?"상대 타격 +"+s.enemyBonus:'',s.echoReady?`메아리 대기 · 커브 외 첫 구종 +${cards.echoCurve.echoDamage}`:'',s.echoNext?'다음 턴 메아리 예약':'',s.charge?`불씨 ${s.charge}/${buildTuning.chargeCap} · 다음 마구 +${s.charge*buildTuning.chargeDamage}`:'',s.lastFullBlock?'직전 공격 완전 방어':'',game.counterReady()&&s.hand.some(c=>c.id==='counterFast')?'역습 포심 발동 가능':'',s.goldReady&&game.has('gold')&&!s.pitchCount?'골든 글러브 대기':'',s.lastFullBlock&&game.has('textbook')&&!s.textbookUsed?'수비 교본 대기':'',s.turn===1&&s.defenseCount>0&&!s.pitchCount&&game.has('spikes')?'스파이크 대기':''].filter(Boolean);
 $('buff').textContent=statuses.join(' · ')||'없음';$('turn').textContent=s.turn;$('end').disabled=s.phase!=='play'||(!!lesson&&lesson.target!=='end');
 $('drawCount').textContent=s.draw.length;$('discardCount').textContent=s.discard.length;$('exile').textContent=`소멸 ${s.exile.length}장 · 전체 덱 ${s.deck.length}장`;
 $('route').innerHTML=game.route.map((school,i)=>`<span class="node ${i<=s.school?'active':''}" title="${school.name}"></span>`).join('');
 $('hint').textContent=s.phase==='discard'?'버릴 카드 1장을 선택하세요.':s.phase==='upgrade'?'강화할 구종을 선택하세요.':s.phase==='discount'?'비용을 낮출 구종 카드를 선택하세요.':'패스트볼로 분류된 카드는 모두 같은 구종입니다.';
 $('badge').closest('.field-label').hidden=!s.testing;$('badge').textContent=s.testing?'TEST RUN / 도감으로 카드·아이템 추가됨':'확장 실험판 / 3라운드 · 18명의 타자';$('log').textContent=s.message;
 $('item').innerHTML=s.items.length?s.items.map(id=>`<button class="item-chip" data-item="${id}" title="${items[id].text}">${itemArt(id,'item-mini')}<span>${items[id].name}</span></button>`).join(''):'장비 없음';
 document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const id=b.dataset.item,x=items[id];show(`<div class="item-detail">${itemArt(id)}<div><span class="eyebrow">장비 · ${x.build}</span><h2>${x.name}</h2><p>${x.text}</p></div></div><button class="action" id="close">닫기</button>`);closeButton()});
 $('hand').innerHTML='';for(const c of s.hand){const def=cards[c.id],b=document.createElement('button');b.className=`card ${def.type} ${cardTone(def)} ${def.pitch&&s.last&&s.last!==def.pitch?'combo':''}`;b.innerHTML=cardHTML(c.id,true,c.uid);b.title=def.name+' · '+def.text;b.disabled=s.phase==='play'?!game.canPlay(c.uid):['upgrade','discount'].includes(s.phase)?!def.pitch:s.phase!=='discard';if(lesson){b.disabled||=lesson.target!==c.id;if(!b.disabled)b.classList.add('training-target')}b.onclick=event=>useHandCard(event,c,def,lesson);$('hand').append(b)}
 $('catalog').disabled=s.phase!=='play';$('drawPile').disabled=!['play','upgrade','discard','discount'].includes(s.phase);$('discardPile').disabled=$('drawPile').disabled;
 const saved=!lesson&&saveRun(game);
 $('bracket').disabled=!!lesson||s.phase!=='play';
 $('saveStatus').textContent=lesson?'':['bracket','startItem'].includes(s.phase)?'':!saved?'자동 저장을 사용할 수 없음':restoredNotice?'저장된 도전 이어서 진행':'이 브라우저에 자동 저장';
 renderTraining(lesson);
 restoredNotice=false;
}
const roundNames=['1라운드','2라운드','결승'];
function bracketScreen(before=false){
 const s=game.s;
 const steps=game.route.map((school,i)=>{
  const status=before?'편성 확정':s.school===i?'현재 라운드':s.school>i?'통과':'다음 라운드';
  return `<li class="bracket-slot ${!before&&s.school===i?'current':''}" data-route-school="${school.id}">
  <div class="slot-head"><span>${roundNames[i]}</span><span class="round-tag">${status}</span></div>
  <div class="slot-main"><span class="school-mark" aria-hidden="true">${school.name.slice(0,1)}</span><div><h3>${school.name}</h3><strong>${school.style}</strong></div><span class="round-count">${school.batters.length}<small>타자</small></span></div>
  <p>${school.plan}</p><small class="slot-boss">간판 타자 · ${school.batters.at(-1).name}</small>
  </li>`
 }).join('');
 show(`<div class="postseason"><div class="bracket-kicker"><span class="eyebrow">OUTMAKER / POSTSEASON</span><span class="route-seed">시드 ${s.seed}</span></div>
 <h2>대회 대진표</h2><p>라운드마다 후보 두 학교 중 한 곳이 편성됩니다. 이번 도전의 상대 3개교와 18타자를 미리 확인하세요.</p>
 <ol class="postseason-grid">${steps}</ol>
 ${before?`<div class="seed-controls"><label for="runSeed">재현 시드</label><input id="runSeed" inputmode="numeric" maxlength="10" value="${s.seed}"><button class="quiet" id="setSeed">시드 적용</button><span id="seedError" role="status"></span></div>
 <button class="action" id="toEquipment">시작 아이템 선택 →</button>`:'<button class="action" id="close">경기로 돌아가기</button>'}</div>`);
 if(!before){closeButton();return}
 $('setSeed').onclick=()=>{const v=$('runSeed').value.trim();if(!/^\d{1,10}$/.test(v)||Number(v)>4294967295){$('seedError').textContent='0~4294967295의 정수를 입력하세요.';return}game=new Game(Number(v));render();phaseDialog()};
 $('toEquipment').onclick=()=>{if(game.begin()){render();phaseDialog()}};
}
function phaseDialog(){const s=game.s;if(s.phase==='bracket'){bracketScreen(true);
 }else if(s.phase==='startItem'){
 show(`<span class="eyebrow">STARTING EQUIPMENT</span><h2>첫 등판을 위한 선택</h2><p>무작위 아이템 2개 중 하나를 선택하세요. 선택한 아이템을 들고 대회를 시작합니다.</p><div class="choices">${s.choices.map(id=>`<button class="item-choice" data-start-item="${id}">${itemInfo(id)}<strong>선택하고 시작</strong></button>`).join('')}</div><button class="quiet" id="equipmentBack">대진표로</button>`);
 $('equipmentBack').onclick=()=>{if(game.backToBracket()){render();phaseDialog()}};
 document.querySelectorAll('[data-start-item]').forEach(b=>b.onclick=()=>{if(game.startItem(b.dataset.startItem)){$('modal').close();render()}});
 }else if(s.phase==='reward'){
 if(activeTraining()){trainingReward();return;}
 const next=game.isLastBatter?game.nextSchool:null;
 show(`<span class="eyebrow">BATTER OUT</span><h2>${next?'라운드 클리어 · 카드 보상':'다음 승부를 위한 선택'}</h2><p>카드 1장을 덱에 추가하거나 건너뛰세요.</p>${next?`<div class="next-school" id="nextSchool"><strong>다음 상대 · ${next.name} / ${next.style}</strong><span>${next.plan}</span></div>`:''}<div class="choices">${s.choices.map(id=>`<button class="card ${cards[id].type} ${cardTone(cards[id])}" data-reward="${id}">${cardHTML(id)}</button>`).join('')}</div><button class="action" id="skip">건너뛰기</button>`);
 document.querySelectorAll('[data-reward]').forEach(b=>b.onclick=()=>reward(b.dataset.reward));$('skip').onclick=()=>reward();
 }else if(s.phase==='dugout'||s.phase==='brush'){
 const brush=s.phase==='brush',removable=new Set(game.removable(brush)),counts=new Map();
 for(const id of s.deck){if(!brush||['fast','guard'].includes(id))counts.set(id,(counts.get(id)||0)+1);}
 const options=[...counts].map(([id,count])=>{
  const card=cards[id];
  return `<button type="button" class="card ${card.type} ${cardTone(card)}" data-remove="${id}" aria-label="${card.name}, 덱에 ${count}장${removable.has(id)?', 1장 제거':''}"${removable.has(id)?'':' disabled'}>${cardHTML(id)}<span class="stop-card-count">덱에 <strong>${count}장</strong></span></button>`;
 }).join('');
 show(`<span class="eyebrow">${brush?'CLUBHOUSE':'DUGOUT'}</span><h2>${brush?'클리닝 브러시':'더그아웃에서 한숨 돌리기'}</h2><p>${brush?'포심·수비 중 1장을 제거할 수 있습니다.':'카드 1장을 빼거나 스태미나를 6 회복하세요.'} · 현재 스태미나 ${s.hp} / ${s.maxHp} · 덱 ${s.deck.length}장 (최소 8장)</p><p class="stop-deck-note">${removable.size?'같은 카드는 한곳에 모여 있습니다. 카드를 선택하면 1장만 제거합니다.':'덱은 최소 8장을 유지해야 하므로 카드를 제거할 수 없습니다.'}</p><div class="choices stop-choices" aria-label="${brush?'정리 가능한 기본 카드':'현재 덱 카드와 보유 수량'}">${options}</div>${brush?'':'<button class="action" id="stopHeal">스태미나 6 회복</button>'}<button class="action" id="stopSkip">건너뛰기</button>`);
 const take=(action,id)=>{if(game.restStop(action,id)){$('modal').close();render();phaseDialog()}};
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>take('remove',b.dataset.remove));
 if(!brush)$('stopHeal').onclick=()=>take('heal');$('stopSkip').onclick=()=>take('skip');
 }else if(s.phase==='itemReward'){
 show(`<span class="eyebrow">SCHOOL CLEAR</span><h2>학교 클리어 보상</h2><p>스태미나 15 회복 완료 (${s.hp} / ${s.maxHp}). 아이템은 이번 도전 내내 적용됩니다.</p><div class="choices">${s.choices.map(id=>`<button class="item-choice" data-reward-item="${id}">${itemInfo(id)}</button>`).join('')}</div><button class="action" id="skip">아이템 없이 다음 학교</button>`);
 document.querySelectorAll('[data-reward-item]').forEach(b=>b.onclick=()=>rewardItem(b.dataset.rewardItem));$('skip').onclick=()=>rewardItem();
 }else if(s.phase==='over'||s.phase==='won'){
 show(`<span class="eyebrow">${s.phase==='won'?'CHAMPIONS':'END OF RUN'}</span><h2>${s.phase==='won'?'마지막 아웃, 대회 우승!':'마운드를 내려올 시간'}</h2><p>${game.school.name} · ${s.batter+1}번째 타자<br>스태미나 ${s.hp} / ${s.maxHp} · 덱 ${s.deck.length}장 · 아이템 ${s.items.length}개${s.testing?'<br>도감 기능을 사용한 테스트 도전입니다.':''}</p><button class="action" id="again">메인으로</button>`);$('again').onclick=showHome;
 }}
function reward(id){if(game.reward(id)){$('modal').close();render();phaseDialog()}}
function rewardItem(id){if(game.itemReward(id)){$('modal').close();render()}}
const sessionKey='outmaker.buildlab.view.v1';
function isResumable(run){return !!run&&['play','discard','upgrade','discount','reward','dugout','brush','itemReward'].includes(run.s.phase)}
function setSession(value){try{if(value)sessionStorage.setItem(sessionKey,'game');else sessionStorage.removeItem(sessionKey)}catch{}}
function sessionWasInGame(){try{return sessionStorage.getItem(sessionKey)==='game'}catch{return false}}
function enterGame(next,resume=false){
 clearTimeout(rewardFxTimer);if(typeof clearPlayFx==='function')clearPlayFx();
 if($('modal').open)$('modal').close();
 game=next;homeVisible=false;restoredNotice=resume;setSession(!(next instanceof TrainingGame));
 $('homeScreen').hidden=true;$('gameScreen').hidden=false;
 window.scrollTo(0,0);render();phaseDialog();
 if(resume&&game.s.phase==='play')$('bracket').focus({preventScroll:true});
}
function start(){clearRun();enterGame(new Game())}
function startTutorial(){
 if(!(game instanceof TrainingGame))gameBeforeTraining=game;
 enterGame(new TrainingGame());
}
function showHome(){
 clearTimeout(rewardFxTimer);if(typeof clearPlayFx==='function')clearPlayFx();
 const leavingGame=!homeVisible;
 const leavingTraining=game instanceof TrainingGame;
 if(leavingTraining){game=gameBeforeTraining||new Game();gameBeforeTraining=null;}
 else if(leavingGame&&isResumable(game))saveRun(game);
 homeVisible=true;setSession(false);Sound.setScene('menu');
 if($('modal').open)$('modal').close();
 const stored=loadRun(),saved=isResumable(game)?game:isResumable(stored)?stored:null;
 $('gameScreen').hidden=true;$('homeScreen').hidden=false;
 renderHome(saved);window.scrollTo(0,0);
 $('homeNew').onclick=()=>{if(!saved){start();return}show('<h2>새 도전을 시작할까요?</h2><p>이어할 수 있는 이전 도전을 지우고 새 대진표를 만듭니다.</p><button class="action" id="confirm">새 도전 시작</button><button class="action" id="close">취소</button>');$('confirm').onclick=start;closeButton()};
 $('homeContinue').onclick=()=>{if(saved)enterGame(saved,true)};
 $('homeTutorial').onclick=startTutorial;$('homeSound').onclick=soundSettings;$('homeHelp').onclick=showHelp;$('homeCatalog').onclick=()=>catalog('cards');
 if(leavingGame)$(leavingTraining?'homeTutorial':'homeNew').focus({preventScroll:true});
}
function soundSettings(){
 const prefs=Sound.settings;
 show(`<span class="eyebrow">AUDIO</span><h2>소리 설정</h2><div class="audio-controls"><label class="audio-switch"><input type="checkbox" id="soundOn" ${prefs.on?'checked':''}> 소리 켜기</label><label for="musicVolume">배경음 <output id="musicPct">${prefs.music}%</output></label><input type="range" min="0" max="100" value="${prefs.music}" id="musicVolume"><label for="effectVolume">효과음 <output id="fxPct">${prefs.effects}%</output></label><input type="range" min="0" max="100" value="${prefs.effects}" id="effectVolume"><button class="quiet" id="previewSound">효과음 미리 듣기</button></div>
 <details class="audio-credits"><summary>음원 출처</summary><ul>
 <li><a href="https://opengameart.org/content/nes-chiptune-swingshot-swing-jazz" target="_blank" rel="noopener noreferrer">Swingshot</a> · Haley Halcyon · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0</a></li>
 <li><a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500023" target="_blank" rel="noopener noreferrer">Level Up</a> · Kevin MacLeod (incompetech.com) · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · 웹용 압축 및 음량 조정</li>
 <li><a href="https://freesound.org/s/162873/" target="_blank" rel="noopener noreferrer">Bat Hit 11 FF093</a> / <a href="https://freesound.org/s/164525/" target="_blank" rel="noopener noreferrer">Glove Catch 10 FF005</a> · martinimeniscus · CC0</li>
 <li><a href="https://freesound.org/s/396193/" target="_blank" rel="noopener noreferrer">UI Cute Select Major 6th</a> · plasterbrain · CC0</li>
 </ul></details><button class="action" id="close">닫기</button>`);
 $('soundOn').onchange=e=>{Sound.change({on:e.target.checked});$('previewSound').disabled=!e.target.checked};
 $('musicVolume').oninput=e=>{Sound.change({music:Number(e.target.value)});$('musicPct').textContent=e.target.value+'%'};
 $('effectVolume').oninput=e=>{Sound.change({effects:Number(e.target.value)});$('fxPct').textContent=e.target.value+'%'};
 $('previewSound').disabled=!prefs.on;$('previewSound').onclick=()=>Sound.play('proc');closeButton();
}
function pile(which,title){show(`<h2>${title}</h2><ul>${[...game.s[which]].sort((a,b)=>cards[a.id].name.localeCompare(cards[b.id].name)).map(c=>`<li>${cards[c.id].name}</li>`).join('')||'<li>카드가 없습니다.</li>'}</ul><button class="action" id="close">닫기</button>`);closeButton()}
const catalogTypes=[
 {id:'pitch',label:'구종'},
 {id:'defense',label:'수비'},
 {id:'tactic',label:'전술'},
 {id:'magic',label:'마구'},
];
const pitchOrder=['패스트볼','슬라이더','커브','체인지업','싱커','스플리터','포크볼','너클볼'];
const catalogNameOrder=new Intl.Collator('ko');
function sortedCatalog(type){
 const rank=pitch=>{const i=pitchOrder.indexOf(pitch);return i<0?pitchOrder.length:i;};
 return Object.entries(cards)
 .filter(([,c])=>(c.magic?'magic':c.type)===type)
 .sort(([,a],[,b])=>(type==='pitch'?rank(a.pitch)-rank(b.pitch):0)||catalogNameOrder.compare(a.name,b.name));
}
function catalog(tab='cards',filter='all'){
 const groups=catalogTypes.map(type=>({...type,entries:sortedCatalog(type.id)}));
 const list=tab==='cards'?`
  <div class="catalog-kind-bar" role="group" aria-label="카드 종류 필터">
   ${[{id:'all',label:'전체',count:Object.keys(cards).length},...groups.map(g=>({...g,count:g.entries.length}))].map(g=>`<button type="button" class="quiet" data-catalog-filter="${g.id}" aria-pressed="${filter===g.id}">${g.label} <span>${g.count}</span></button>`).join('')}
  </div>
  <div class="catalog-groups">${groups.map(g=>`
   <section class="catalog-group" data-catalog-group="${g.id}" aria-labelledby="catalog-kind-${g.id}" ${filter==='all'||filter===g.id?'':'hidden'}>
    <h3 class="catalog-group-heading" id="catalog-kind-${g.id}"><span>${g.label}</span><small>${g.entries.length}종</small></h3>
    <div class="catalog-grid cards-view">${g.entries.map(([id,c])=>`<article class="catalog-entry"><div class="card ${c.type} ${cardTone(c)}">${cardHTML(id)}<span class="reward-recommend build-tag">${buildFamilies[cardFamily[id]].label}</span></div></article>`).join('')}</div>
   </section>`).join('')}</div>`:
  `<div class="catalog-grid">${Object.keys(items).map(id=>`<article class="item-choice">${itemInfo(id)}</article>`).join('')}</div>`;
 show(`<span class="eyebrow">FIELD GUIDE</span><h2>카드와 아이템 도감</h2><p>카드와 장비의 효과를 미리 확인하세요.</p>
 <div class="catalog-tabs"><button class="action" id="cardsTab" aria-pressed="${tab==='cards'}">카드 ${Object.keys(cards).length}종</button><button class="action" id="itemsTab" aria-pressed="${tab==='items'}">아이템 ${Object.keys(items).length}종</button><button class="quiet" id="close">닫기</button></div>${list}`);
 for(const button of $('modalBody').querySelectorAll('[data-catalog-filter]')){
  button.onclick=()=>{
   filter=button.dataset.catalogFilter;
   for(const b of $('modalBody').querySelectorAll('[data-catalog-filter]'))b.setAttribute('aria-pressed', String(b===button));
   for(const group of $('modalBody').querySelectorAll('[data-catalog-group]'))group.hidden=filter!=='all'&&filter!==group.dataset.catalogGroup;
  };
 }
 $('cardsTab').onclick=()=>{catalog('cards',filter);$('cardsTab').focus();};
 $('itemsTab').onclick=()=>{catalog('items',filter);$('itemsTab').focus();};
 closeButton();
}
$('bracket').onclick=()=>{if(game.s.phase==='play')bracketScreen()};
$('end').onclick=event=>{
 const lesson=activeTraining();
 const before=game.s.hp;const {a,blockedTotal,damage}=game.incoming();
 if(game.endTurn()){if(game.s.hp<before)Sound.play('hit');else if(a.hit>0&&blockedTotal>0&&damage===0)Sound.play('block');if(lesson)game.step++;render();phaseDialog();if(lesson)focusTrainingTarget(event)}
};
$('gameSound').onclick=soundSettings;
$('restart').onclick=showHome;
$('homeBrand').onclick=e=>{e.preventDefault();showHome()};
$('drawPile').onclick=()=>pile('draw','뽑을 카드 — 이름순');$('discardPile').onclick=()=>pile('discard','버린 카드');$('catalog').onclick=()=>catalog('cards');
function showHelp(){show('<h2>아웃메이커 전투 안내</h2><p>행동력 3으로 손패 5장을 사용합니다. 타자의 공략치를 0으로 만들면 승리합니다.<br><br>턴 종료 시 상대가 예고한 행동을 합니다. 수비로 막지 못한 만큼 스태미나가 줄고, 0이면 탈락합니다. 준비 행동은 완전 방어 아이템을 발동시키지 않습니다. 6-4-3은 피해를 받지 않으면 발동합니다.<br><br>직전 구종은 턴이 바뀌어도 유지됩니다. 패스트볼로 분류된 카드는 모두 같은 구종입니다.<br><br>시작 대진표는 시드로 정해집니다. 라운드마다 후보 두 학교 중 한 곳이 나오며 3·6·9타자, 총 18타자를 돌파하면 우승입니다. 타자마다 패턴 목록에서 행동을 뽑고, 이번 턴 행동은 미리 표시됩니다. 뒤 학교로 갈수록 같은 행동의 위력이 오릅니다. 각 학교의 마지막 타자는 첫 턴에 고유 패턴을 씁니다. 번트는 공격 대신 상대가 다음 턴에만 쓸 수비력을 얻는 행동입니다. 상대 수비력부터 줄고, 남은 피해가 공략치에 들어갑니다. 2라운드의 3번 뒤와 결승의 3·6번 뒤에 더그아웃이 열립니다. 덱 정리 또는 스태미나 6 회복을 선택합니다. 학교 클리어 시 스태미나 15 회복과 아이템 보상을 얻습니다.<br><br>도감에서 카드 종류별로 효과와 장비를 살펴볼 수 있습니다. 같은 시드에서 같은 선택을 하면 패턴과 보상이 재현됩니다. 진행 상황은 이 브라우저에서 자동 저장되고, 다시 열면 이어집니다. 다른 기기와 동기화되지 않습니다.</p><button class="action" id="patternGuide">타자 패턴 목록</button><button class="action" id="close">닫기</button>');$('patternGuide').onclick=patternGuide;closeButton()}
$('help').onclick=showHelp;
$('modal').addEventListener('cancel',e=>{if(!homeVisible&&((game instanceof TrainingGame&&$('trainingHome'))||['bracket','startItem','reward','dugout','brush','itemReward','over','won'].includes(game.s.phase)))e.preventDefault()});
if(isResumable(restoredGame)&&sessionWasInGame())enterGame(restoredGame,true);else showHome();


