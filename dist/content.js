// Art uses stable card IDs. Printed effects read the same data as the engine.
const magicTemplates = {
 ghostSlider:{name:'유령 슬라이더',pitch:'슬라이더',magic:'ghost',cue:'번트 수비 관통',describe:n=>`피해 ${n.damage}. 직전 구종이 패스트볼이면 이 카드 피해 중 최대 ${n.pierce}가 상대 수비력을 무시합니다.`},
 echoCurve:{name:'메아리 커브',pitch:'커브',magic:'echo',cue:'다음 턴 구종 배합',describe:n=>`피해 ${n.damage}. 다음 턴 첫 구종이 커브가 아니면 피해 +${n.echoDamage}. 중첩되지 않습니다.`},
 meteorFast:{name:'유성 포심',pitch:'패스트볼',magic:'meteor',cue:'상대가 공격하지 않을 때',describe:n=>`피해 ${n.damage}. 상대가 이번 턴 공격하지 않으면 추가 피해 ${n.bonusDamage}.`},
 tideChange:{name:'파도 체인지업',pitch:'체인지업',magic:'tide',cue:'상대 연타 대응',describe:n=>`피해 ${n.damage}. 상대가 두 번 이상 타격할 예정이라면 수비력 ${n.multiBlock}.`},
 thunderSinker:{name:'번개 싱커',pitch:'싱커',magic:'thunder',cue:'수비 후 역공',describe:n=>`피해 ${n.damage}. 상대가 공격하고 지금 수비력으로 스태미나 손실이 없다면 추가 피해 ${n.bonusDamage}.`},
 eclipseFork:{name:'월식 포크',pitch:'포크볼',magic:'eclipse',cue:'피해량만큼 회복',exhaust:true,describe:n=>`피해 ${n.damage}. 실제로 준 피해만큼 스태미나를 최대 ${n.healCap} 회복. 소멸.`},
};
const ordinaryTemplates={
 fast:{name:'포심',type:'pitch',pitch:'패스트볼',describe:n=>`피해 ${n.damage}.`},
 two:{name:'투심',type:'pitch',pitch:'패스트볼',describe:n=>`피해 ${n.damage}.`},
 repeat:{name:'연속 직구',type:'pitch',pitch:'패스트볼',describe:n=>`피해 ${n.damage}. 직전 구종이 패스트볼이면 총 ${n.repeatHits}회 던집니다.`},
 slider:{name:'슬라이더',type:'pitch',pitch:'슬라이더',describe:n=>`피해 ${n.damage}. 구종 연계 시 추가 피해 ${n.bonusDamage}.`},
 change:{name:'체인지업',type:'pitch',pitch:'체인지업',describe:n=>`피해 ${n.damage}. 구종 연계 시 수비력 ${n.comboBlock}.`},
 curve:{name:'커브',type:'pitch',pitch:'커브',describe:n=>`피해 ${n.damage}. 구종 연계 시 카드 ${n.drawCards}장 뽑기.`},
 sinker:{name:'싱커',type:'pitch',pitch:'싱커',describe:n=>`피해 ${n.damage}. 수비력 ${n.block}.`},
 splitter:{name:'스플리터',type:'pitch',pitch:'스플리터',describe:n=>`피해 ${n.damage}. 이번 턴 수비 카드를 사용했다면 추가 피해 ${n.bonusDamage}.`},
 guard:{name:'수비',type:'defense',describe:n=>`수비력 ${n.block}.`},
 strong:{name:'견고한 수비',type:'defense',describe:n=>`수비력 ${n.block}.`},
 organize:{name:'수비 조직력',type:'defense',describe:n=>`수비력 ${n.block}. 남은 수비력 전부를 다음 턴까지 유지.`},
 doubleplay:{name:'6-4-3',type:'defense',describe:n=>`수비력 ${n.block}. 이번 턴 피해를 받지 않으면 다음 턴 모든 구종 피해 ${n.damageMultiplier}배.`},
 dive:{name:'몸을 날린 수비',type:'defense',describe:n=>`수비력 ${n.block}.`},
 shake:{name:'고개 젓기',type:'tactic',exhaust:true,describe:n=>`카드 ${n.drawCards}장 뽑고 손패 1장 버리기. 소멸.`},
 power:{name:'전력투구',type:'tactic',describe:n=>`이번 턴 모든 패스트볼의 피해 +${n.bonusDamage}.`},
 aggressive:{name:'공격적인 피칭',type:'tactic',exhaust:true,describe:n=>`이번 턴 다음 패스트볼 피해 ${n.damageMultiplier}배. 다음 내 턴까지 받는 피해 +${n.vulnerabilityPercent}%. 소멸.`},
 tempo:{name:'완급 조절',type:'tactic',describe:n=>`이번 턴 구종 연계 카드의 비용 -${n.discount}. 최소 0.`},
 grip:{name:'그립 조정',type:'tactic',describe:n=>`손패 구종 선택. 이번 전투 동안 해당 구종의 모든 카드 피해 +${n.upgrade}. 중첩 가능.`},
 training:{name:'집중 훈련',type:'tactic',exhaust:true,describe:n=>`손패 구종 선택. 이번 전투 동안 해당 구종의 모든 카드 피해 +${n.upgrade}. 소멸.`},
 crisis:{name:'위기관리',type:'tactic',describe:n=>`수비력 ${n.block}. 다음 턴 행동력 +${n.nextEnergy}.`},
 breathe:{name:'호흡 조절',type:'tactic',exhaust:true,describe:n=>`손패 1장을 버리고 행동력 ${n.bonusEnergy} 획득. 버릴 카드 필요. 소멸.`},
 clutch:{name:'승부처',type:'tactic',describe:n=>`이번 턴 다음 구종에 현재 수비력만큼 추가 피해. 적용 후 수비력은 기존의 ${n.retainPercent}%가 됩니다.`},
 knuckleCurve:{name:'너클커브',type:'pitch',pitch:'너클볼',describe:n=>`${n.randomMin}~${n.randomMax}의 무작위 피해.`},
 knuckle:{name:'너클볼',type:'pitch',pitch:'너클볼',describe:n=>`${n.randomMin}~${n.randomMax}의 무작위 피해.`},
 extreme:{name:'극단적 시프트',type:'defense',describe:n=>`수비력 ${n.block}. 다음 턴 수비 카드 사용 불가.`},
 brawl:{name:'밴치클리어링',type:'tactic',describe:n=>`이번 턴 사용한 구종 카드 수 × ${n.damagePerPitch}의 피해.`},
 rest:{name:'휴식',type:'tactic',exhaust:true,describe:n=>`스태미나 ${n.heal} 회복. 소멸.`},
 fork:{name:'포크볼',type:'pitch',pitch:'포크볼',exhaust:true,describe:n=>`피해 ${n.damage}. 실제로 준 피해만큼 스태미나 회복. 소멸.`},
 inside:{name:'몸쪽 사시미',type:'pitch',pitch:'패스트볼',describe:n=>`피해 ${n.damage}. 이번 턴 상대의 각 타격 피해 +${n.enemyHitBonus}.`},
 dropCurve:{name:'낙차 큰 커브',type:'pitch',pitch:'커브',describe:n=>`피해 ${n.damage}. 직전 구종이 패스트볼이면 피해 +${n.bonusDamage}, 수비력 +${n.comboBlock}.`},
 bait:{name:'유인구',type:'pitch',pitch:'체인지업',describe:n=>`피해 ${n.damage}. 구종 연계 시 상대의 첫 타격 피해 -${n.hitReduction}. 턴당 1회.`},
 firstStrike:{name:'초구 스트라이크',type:'pitch',pitch:'패스트볼',describe:n=>`피해 ${n.damage}. 타자에게 던지는 첫 구종이면 추가 피해 ${n.bonusDamage}.`},
 strikeout:{name:'삼구삼진',type:'tactic',describe:n=>`이번 턴 서로 다른 구종을 ${n.requiredPitches}종 이상 던졌다면 피해 ${n.damage}. 조건 충족 후 사용.`},
 catcherBlock:{name:'포수의 블로킹',type:'defense',describe:n=>`수비력 ${n.block}. 상대가 연타를 예고했다면 수비력 +${n.multiBlock}.`},
 moundVisit:{name:'마운드 방문',type:'tactic',exhaust:true,describe:n=>`상대가 공격하지 않는 턴에만 사용. 스태미나 ${n.heal} 회복, 다음 턴 카드 ${n.nextDraw}장 추가. 소멸.`},
 lowSinker:{name:'낮게 제구',type:'pitch',pitch:'싱커',describe:n=>`피해 ${n.damage}. 수비력 ${n.block}. 이번 턴 수비 카드를 먼저 사용했다면 수비력 ${n.block+n.defenseBonus}.`},
 counterFast:{name:'역습 포심',type:'pitch',pitch:'패스트볼',art:'card-art/fast.webp',describe:n=>`피해 ${n.damage}. 첫 턴이거나 직전 상대 턴에 스태미나를 잃지 않았다면 추가 피해 ${n.bonusDamage}.`},
 emberChange:{name:'불씨 체인지업',type:'pitch',pitch:'체인지업',art:'card-art/change.webp',describe:n=>`피해 ${n.damage}, 수비력 ${n.block}. 불씨 +${n.chargeGain}(최대 ${buildTuning.chargeCap}). 다음 마구가 전부 소모해 불씨당 피해 +${buildTuning.chargeDamage}.`},
 pickoff:{name:'1루 견제',type:'defense',describe:n=>`수비력 ${n.block}. 이번 턴 다음 구종 피해 +${n.bonusDamage}.`},
};
function buildCard(id,n=cardTuning[id]){
 const {describe,...meta}=magicTemplates[id]||ordinaryTemplates[id];
 const range=n.randomMin===undefined?{}:{random:[n.randomMin,n.randomMax],damage:n.randomMin};
 return {type:'pitch',...meta,...n,...range,art:meta.art||`card-art/${id}.webp`,text:describe(n)};
}

// Shared catalogue for combat, rewards and the testing catalogue.
const cards = {
 fast:buildCard('fast'),
 two:buildCard('two'),
 repeat:buildCard('repeat'),
 slider:buildCard('slider'),
 change:buildCard('change'),
 curve:buildCard('curve'),
 sinker:buildCard('sinker'),
 splitter:buildCard('splitter'),
 guard:buildCard('guard'),
 strong:buildCard('strong'),
 organize:buildCard('organize'),
 doubleplay:buildCard('doubleplay'),
 dive:buildCard('dive'),
 shake:buildCard('shake'),
 power:buildCard('power'),
 aggressive:buildCard('aggressive'),
 tempo:buildCard('tempo'),
 grip:buildCard('grip'),
 training:buildCard('training'),
 crisis:buildCard('crisis'),
 breathe:buildCard('breathe'),
 clutch:buildCard('clutch'),
 knuckleCurve:buildCard('knuckleCurve'),
 knuckle:buildCard('knuckle'),
 extreme:buildCard('extreme'),
 brawl:buildCard('brawl'),
 rest:buildCard('rest'),
 fork:buildCard('fork'),
 inside:buildCard('inside'),
 dropCurve:buildCard('dropCurve'),
 bait:buildCard('bait'),
 firstStrike:buildCard('firstStrike'),
 strikeout:buildCard('strikeout'),
 catcherBlock:buildCard('catcherBlock'),
 moundVisit:buildCard('moundVisit'),
 lowSinker:buildCard('lowSinker'),
 ghostSlider:buildCard('ghostSlider'),
 echoCurve:buildCard('echoCurve'),
 meteorFast:buildCard('meteorFast'),
 tideChange:buildCard('tideChange'),
 thunderSinker:buildCard('thunderSinker'),
 eclipseFork:buildCard('eclipseFork'),
 pickoff:buildCard('pickoff'),
 counterFast:buildCard('counterFast'),
 emberChange:buildCard('emberChange'),
};
// Primary reward families; mechanical synergies can cross families.
const buildFamilies={
 combo:{label:'구종 연계',ids:'slider change curve dropCurve bait strikeout tempo brawl'.split(' '),itemIds:['timer','analysis','sign','notebook','tape']},
 counter:{label:'수비·역습',ids:'sinker splitter strong organize doubleplay dive clutch extreme catcherBlock lowSinker tideChange thunderSinker pickoff counterFast'.split(' '),itemIds:['mitt','gold','spikes','textbook']},
 magic:{label:'마구·축적',ids:'emberChange ghostSlider echoCurve meteorFast eclipseFork'.split(' '),itemIds:[]},
 neutral:{label:'범용',ids:'fast two repeat guard shake power aggressive grip training crisis breathe knuckleCurve knuckle rest fork inside firstStrike moundVisit'.split(' '),itemIds:[]},
};
const cardFamily=Object.fromEntries(Object.entries(buildFamilies).flatMap(([family,{ids}])=>ids.map(id=>[id,family])));
const firstSchoolOffers=[
 {combo:['curve','dropCurve','bait'],counter:['counterFast'],magic:['emberChange']},
 {combo:['strikeout','change','tempo'],counter:['catcherBlock','strong','organize'],magic:['meteorFast','ghostSlider','echoCurve','eclipseFork']}
];
// Core enablers and payoffs are offered in pairs without removing off-build options.
const buildPairs={
 combo:[['curve','bait','tempo','change'],['dropCurve','strikeout','brawl','slider']],
 counter:[['strong','catcherBlock','organize','dive','lowSinker','tideChange','sinker','pickoff','extreme'],['counterFast','splitter','doubleplay','thunderSinker','clutch']],
 magic:[['emberChange'],['ghostSlider','echoCurve','meteorFast','eclipseFork']],
};
const items = {
 weight:{name:'웨이트 볼',build:'강속구',text:'모든 패스트볼 피해 +2.'},
 rosin:{name:'로진백',build:'강속구',text:'매 턴 첫 패스트볼의 비용 -1. 최소 0.'},
 gun:{name:'스피드건',build:'강속구',text:'매 턴 세 번째 패스트볼의 피해 +8.'},
 analysis:{name:'전력분석 노트',build:'연계',text:'매 턴 첫 구종 연계 시 카드 1장 뽑기.'},
 timer:{name:'피치 타이머',build:'연계',text:'매 턴 첫 구종 연계 시 행동력 +1.'},
 sign:{name:'포수의 사인표',build:'연계',text:'구종 연계 공격의 피해 +2.'},
 notebook:{name:'배합 수첩',build:'연계',text:'매 턴 서로 다른 구종 3종 사용 시 행동력 +1. 턴당 1회.'},
 gold:{name:'골든 글러브',build:'수비·역습',text:`한 상대 턴에 수비력으로 피해를 ${counterItemTuning.goldThreshold} 이상 막으면 다음 턴 첫 구종 피해 +${counterItemTuning.goldDamage}.`},
 textbook:{name:'수비 교본',build:'수비·배합',text:`상대 공격을 완전히 막으면 다음 턴 첫 변화구 비용 -${counterItemTuning.textbookDiscount}, 사용 시 카드 ${counterItemTuning.textbookDraw}장 뽑기.`},
 practice:{name:'낡은 연습공',build:'구종 강화',text:'전술로 특정 구종을 강화할 때 강화량 +1.'},
 band:{name:'트레이닝 밴드',build:'생존',text:'획득 시 최대 스태미나 +10, 현재 스태미나 10 회복.'},
 jacket:{name:'보온 재킷',build:'생존',text:'타자 격파 시 스태미나 3 회복.'},
 scouting:{name:'스카우팅 시트',build:'전술 정보',text:'이번 턴 예고 아래 다음 턴에 실제로 나올 기본 행동을 미리 표시합니다.'},
 mitt:{name:'포수 미트',build:'수비',text:'전투당 첫 완전 방어 후 다음 턴 카드 1장 추가. 상대가 공격하지 않는 턴 제외.'},
 tape:{name:'제구 테이프',build:'연계',text:'전투당 첫 변화구 연계 공격 시 수비력 3.'},
 brush:{name:'클리닝 브러시',build:'덱 정리',text:'학교 클리어 시 포심 또는 수비 1장 제거 가능. 덱 최소 8장.'},
 spikes:{name:'손질한 스파이크',build:'초구 준비',text:`타자와 맞서는 첫 턴, 구종보다 먼저 수비 카드를 쓰면 첫 구종 피해 +${counterItemTuning.spikesDamage}.`},
 towel:{name:'불펜 타월',build:'생존',text:'학교의 3번째·6번째 타자를 격파할 때 스태미나 4 회복.'},
 captain:{name:'주장의 손목밴드',build:'위기 대응',text:'전투당 최초로 스태미나가 최대치의 30% 이하가 되면 수비력 10. 사망 시 미발동.'}
};
// All action rolls are committed before the turn; 'follow' is a guaranteed next action.
const action=(name,hit,count=1,opts={})=>({name,hit,count,...opts});
const batterTypes={
 attack:{label:'적극형',moves:[action('과감한 스윙',8),action('강공',12),action('빠른 스윙',6,2),action('호흡 고르기',0)]},
 slugger:{label:'장타형',moves:[action('묵직한 타구',12),action('큰 스윙 준비',0,1,{follow:2}),action('홈런 스윙',24,1,{followOnly:true}),action('힘을 뺀 스윙',8)]},
 contact:{label:'교타형',moves:[action('밀어치기',7),action('짧게 끊어치기',9),action('정교한 타격',14),action('코스 살피기',0),action('번트',0,1,{block:5})]},
 cutter:{label:'커트형',moves:[action('연속 커트',4,3),action('짧은 스윙',8),action('긴 커트 승부',3,4),action('자세 재정비',0)]},
 ambush:{label:'초구형',moves:[action('기습 강공',16,1,{onlyFirst:true}),action('호흡 고르기',0),action('짧게 끊어치기',9),action('초구 타이밍 재현',12)]},
 patient:{label:'선구안형',moves:[action('구종 관찰',0,1,{follow:1}),action('노림수 타격',18,1,{followOnly:true}),action('연속 커트',5,2),action('볼 배합 읽기',8),action('번트',0,1,{block:6})]},
 series:{label:'연타형',moves:[action('연속 타격',5,3),action('빠른 배트',7,2),action('스윙 조정',0,1,{follow:3}),action('강한 타구',20,1,{followOnly:true})]},
 reader:{label:'배합 간파형',moves:[action('높은 공 노리기',11),action('구종을 기다림',0,1,{follow:2}),action('익숙한 구종 타격',17,1,{followOnly:true}),action('맞춰 치기',5,2),action('번트',0,1,{block:7})]},
 captain:{label:'커트·장타형',moves:[action('날카로운 타구',10),action('끈질긴 커트',6,3),action('결정적인 한 방 준비',0,1,{follow:3}),action('풀 스윙',28,1,{followOnly:true}),action('강한 라인드라이브',14)]}
};
const batterTiming={
 slugger:{bait:'패스트볼',answer:'체인지업',signal:'빠른 공을 노림',result:'헛스윙'},
 patient:{bait:'체인지업',answer:'패스트볼',signal:'느린 공을 기다림',result:'타이밍 뺏기'},
};
const roundSizes=[3,6,9];
const schoolBonuses=[{hit:0,block:0},{hit:1,block:2},{hit:2,block:4}];
batterTypes.bunt={label:'번트 수비형',moves:[action('번트',0,1,{block:6}),action('라인 타격',8),action('밀어치기',10),action('짧은 연타',4,2)]};
batterTypes.alternator={label:'연타·장타 변칙형',moves:[action('짧은 연타',5,2),action('긴 커트 승부',4,3),action('한 방을 위한 준비',0,1,{follow:3}),action('변칙 장타',24,1,{followOnly:true}),action('빠른 스윙',8)]};
const schoolPools=[
 [
  {id:'cut',name:'해솔고',style:'연타·커트',plan:'작은 피해를 여러 번 줍니다. 연타를 막을 수비를 준비하세요.',opponents:[
   ['끈질긴 리드오프',17.5,'cutter'],['연타형 교타자',22.5,'series'],['커트의 달인',26,'cutter']
  ],boss:{title:'끊임없는 파울',note:'첫 턴 3 피해를 세 번 줍니다.',moves:()=>[action('끊임없는 파울',3,3,{onlyFirst:true})]}},
  {id:'early',name:'질풍고',style:'초구 승부',plan:'첫 턴부터 강하게 칩니다. 첫 손패에서 수비를 놓치지 마세요.',opponents:[
   ['빠른 리드오프',17.5,'ambush'],['타이밍을 보는 교타자',22.5,'contact'],['초구의 승부사',26,'ambush']
  ],boss:{title:'첫 공 강타',note:'첫 턴 18 피해. 다음 턴은 숨 고르기로 확정됩니다.',moves:i=>[action('첫 공 강타',18,1,{onlyFirst:true,follow:i+1}),action('숨 고르기',0,1,{followOnly:true})]}}
 ],
 [
  {id:'wall',name:'철벽고',style:'번트·수비',plan:'번트로 다음 턴을 버팁니다. 상대 수비를 넘길 구종을 준비하세요.',counters:['ghostSlider','two','meteorFast','splitter','dropCurve'],opponents:[
   ['작전형 리드오프',24,'bunt'],['밀어치는 교타자',26,'contact'],['라인을 보는 타자',28,'bunt'],
   ['흐름을 끊는 커트 타자',30,'cutter'],['번트 전문 타자',33,'bunt'],['철벽의 주장',37,'bunt']
  ],boss:{title:'철벽 번트',note:'첫 턴 수비를 준비합니다. 다음 턴 상대 수비력 10.',moves:()=>[action('철벽 번트',0,1,{block:8,onlyFirst:true})]}},
  {id:'read',name:'혜안고',style:'배합 간파',plan:'반복 구종의 피해를 깎습니다. 여러 구종을 이어 던지세요.',counters:['echoCurve','slider','change','dropCurve','bait','strikeout'],opponents:[
   ['구종을 훑는 리드오프',24,'reader',true],['공을 오래 보는 타자',26,'patient'],['투구 폼을 읽는 타자',28,'reader',true],
   ['배트를 빠르게 내는 타자',30,'series'],['노림수를 좁히는 타자',33,'reader',true],['사인을 읽는 주장',37,'reader',true]
  ],boss:{title:'사인 읽기',note:'첫 턴 다음 내 턴 행동력 -1. 같은 구종 연속 피해 -3.',moves:()=>[action('사인 읽기',0,1,{drain:1,onlyFirst:true})]}}
 ],
 [
  {id:'power',name:'백호고',style:'준비 후 장타',plan:'준비 다음에 큰 스윙이 옵니다. 공격할 턴과 막을 턴을 나누세요.',opponents:[
   ['긴 스윙의 리드오프',27,'slugger'],['코스를 엿보는 타자',28.5,'patient'],['담장을 노리는 타자',30,'slugger'],
   ['초구 장타 대타',32,'ambush'],['큰 스윙의 중심 타자',34,'slugger'],['벽을 넘기는 클린업',36,'slugger'],
   ['풀스윙 전문 타자',38,'slugger'],['홈런을 노리는 부주장',40,'slugger'],['백호의 거포',43.5,'slugger']
  ],boss:{title:'백호 풀스윙',note:'첫 턴에 큰 스윙을 준비하고, 다음 턴 28 피해를 줍니다.',moves:i=>[action('백호 스윙 준비',0,1,{onlyFirst:true,follow:i+1}),action('백호 풀스윙',26,1,{followOnly:true})]}},
  {id:'mix',name:'변화고',style:'연타·장타 변칙',plan:'연타와 큰 타격을 섞습니다. 타격 횟수와 예고를 같이 읽으세요.',opponents:[
   ['변화무쌍 리드오프',27,'alternator'],['끈질긴 커트 타자',28.5,'cutter'],['타이밍이 다른 타자',30,'alternator'],
   ['페이스를 비트는 타자',32,'alternator'],['선구안 좋은 타자',34,'patient'],['짧고 긴 스윙을 섞는 타자',36,'alternator'],
   ['변칙형 중심 타자',38,'alternator'],['장타를 섞는 부주장',40,'alternator'],['변화고의 해결사',43.5,'alternator']
  ],boss:{title:'커트 후 장타',note:'첫 턴 5 피해 두 번, 다음 턴 26 피해가 확정됩니다.',moves:i=>[action('파울 압박',3,2,{onlyFirst:true,follow:i+1}),action('결승 풀스윙',24,1,{followOnly:true})]}}
 ]
].map((pair,round)=>pair.map(profile=>{
 const batters=profile.opponents.map(([name,hp,type,read=false])=>({name,hp,type,read,hitBonus:0,pattern:batterTypes[type].moves}));
 const face=batters.at(-1);
 Object.assign(face,{boss:profile.boss,pattern:[...face.pattern,...profile.boss.moves(face.pattern.length)]});
 return {...profile,round,bonus:schoolBonuses[round],batters}
}));
function seededRoute(seed){
 let n=seed>>>0;n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b);n^=n>>>16;
 return [n&1,(n>>>1)&1,(n>>>2)&1];
}
const starterDeck=['fast','fast','fast','fast','guard','guard','guard','guard','slider','shake'];
