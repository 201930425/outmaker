// Art uses stable card IDs. Printed effects read the same data as the engine.
const magicTemplates = {
 ghostSlider:{name:'유령 슬라이더',pitch:'슬라이더',magic:'ghost',cue:'번트 수비 관통',describe:n=>`피해 ${n.damage}. 직전 구종이 패스트볼이면 이 카드 피해 중 최대 ${n.pierce}가 상대 수비력을 무시합니다.`},
 echoCurve:{name:'메아리 커브',pitch:'커브',magic:'echo',cue:'다음 턴 구종 배합',describe:n=>`피해 ${n.damage}. 다음 턴 첫 구종이 커브가 아니면 피해 +${n.echoDamage}. 중첩되지 않습니다.`},
 meteorFast:{name:'유성 포심',pitch:'패스트볼',magic:'meteor',cue:'상대가 공격하지 않을 때',describe:n=>`피해 ${n.damage}. 상대가 이번 턴 공격하지 않으면 추가 피해 ${n.bonusDamage}.`},
 tideChange:{name:'파도 체인지업',pitch:'체인지업',magic:'tide',cue:'상대 연타 대응',describe:n=>`피해 ${n.damage}. 상대가 두 번 이상 타격할 예정이라면 수비력 ${n.multiBlock}.`},
 thunderSinker:{name:'번개 싱커',pitch:'싱커',magic:'thunder',cue:'수비 후 역공',describe:n=>`피해 ${n.damage}. 상대가 공격하고 지금 수비력으로 스태미나 손실이 없다면 추가 피해 ${n.bonusDamage}.`},
 eclipseFork:{name:'월식 포크',pitch:'포크볼',magic:'eclipse',cue:'스태미나 위기',exhaust:true,describe:n=>`피해 ${n.damage}. 스태미나 ${n.hpPercent}% 이하라면 실제 피해만큼 최대 ${n.healCap} 회복. 소멸.`},
};
function magicCard(id,n=magicTuning[id]){const {describe,...meta}=magicTemplates[id];return {...meta,...n,type:'pitch',art:`card-art/${id}.png`,text:describe(n)}}
// Shared catalogue for combat, rewards and the testing catalogue.
const cards = {
 fast: {name:'포심',type:'pitch',pitch:'패스트볼',cost:1,damage:6,text:'피해 6.'},
 two: {name:'투심',type:'pitch',pitch:'패스트볼',cost:2,damage:14,text:'피해 14.'},
 repeat: {name:'연속 직구',type:'pitch',pitch:'패스트볼',cost:1,damage:5,text:'피해 5. 직전 구종이 패스트볼이면 한 번 더 던집니다.'},
 slider: {name:'슬라이더',type:'pitch',pitch:'슬라이더',cost:1,damage:5,text:'피해 5. 구종 연계 시 추가 피해 5.'},
 change: {name:'체인지업',type:'pitch',pitch:'체인지업',cost:1,damage:5,text:'피해 5. 구종 연계 시 수비력 5.'},
 curve: {name:'커브',type:'pitch',pitch:'커브',cost:1,damage:6,text:'피해 6. 구종 연계 시 카드 1장 뽑기.'},
 sinker: {name:'싱커',type:'pitch',pitch:'싱커',cost:1,damage:4,block:4,text:'피해 4. 수비력 4.'},
 splitter: {name:'스플리터',type:'pitch',pitch:'스플리터',cost:2,damage:12,text:'피해 12. 이번 턴 수비 카드를 사용했다면 추가 피해 6.'},
 guard: {name:'수비',type:'defense',cost:1,block:5,text:'수비력 5.'},
 strong: {name:'견고한 수비',type:'defense',cost:1,block:8,text:'수비력 8.'},
 organize: {name:'수비 조직력',type:'defense',cost:1,block:5,text:'수비력 5. 남은 수비력 전부를 다음 턴까지 유지.'},
 doubleplay: {name:'6-4-3',type:'defense',cost:2,block:8,text:'수비력 8. 이번 턴 피해를 받지 않으면 다음 턴 모든 구종 피해 2배.'},
 dive: {name:'몸을 날린 수비',type:'defense',cost:2,block:15,text:'수비력 15.'},
 shake: {name:'고개 젓기',type:'tactic',cost:0,exhaust:true,text:'카드 2장 뽑고 손패 1장 버리기. 소멸.'},
 power: {name:'전력투구',type:'tactic',cost:1,text:'이번 턴 모든 패스트볼의 피해 +4.'},
 aggressive: {name:'공격적인 피칭',type:'tactic',cost:0,exhaust:true,text:'이번 턴 다음 패스트볼 피해 2배. 다음 내 턴까지 받는 피해 +50%. 소멸.'},
 tempo: {name:'완급 조절',type:'tactic',cost:2,text:'이번 턴 구종 연계 카드의 비용 -1. 최소 0.'},
 grip: {name:'그립 조정',type:'tactic',cost:1,upgrade:3,text:'손패 구종 선택. 이번 전투 동안 해당 구종의 모든 카드 피해 +3. 중첩 가능.'},
 training: {name:'집중 훈련',type:'tactic',cost:2,upgrade:6,exhaust:true,text:'손패 구종 선택. 이번 전투 동안 해당 구종의 모든 카드 피해 +6. 소멸.'},
 crisis: {name:'위기관리',type:'tactic',cost:1,block:3,text:'수비력 3. 다음 턴 행동력 +1.'},
 breathe: {name:'호흡 조절',type:'tactic',cost:0,exhaust:true,text:'손패 1장을 버리고 행동력 1 획득. 버릴 카드 필요. 소멸.'},
 clutch: {name:'승부처',type:'tactic',cost:0,text:'이번 턴 다음 구종에 현재 수비력만큼 추가 피해. 적용 후 수비력은 절반이 됩니다.'},
 knuckleCurve: {name:'너클커브',type:'pitch',pitch:'너클볼',cost:1,damage:4,random:[4,9],text:'4~9의 무작위 피해.'},
 knuckle: {name:'너클볼',type:'pitch',pitch:'너클볼',cost:2,damage:6,random:[6,18],text:'6~18의 무작위 피해.'},
 extreme: {name:'극단적 시프트',type:'defense',cost:1,block:30,text:'수비력 30. 다음 턴 수비 카드 사용 불가.'},
 brawl: {name:'밴치클리어링',type:'tactic',cost:1,text:'이번 턴 사용한 구종 카드 수 × 5의 피해.'},
 rest: {name:'휴식',type:'tactic',cost:0,exhaust:true,text:'스태미나 5 회복. 소멸.'},
 fork: {name:'포크볼',type:'pitch',pitch:'포크볼',cost:2,damage:6,exhaust:true,text:'피해 6. 실제로 준 피해만큼 스태미나 회복. 소멸.'},
 inside: {name:'몸쪽 사시미',type:'pitch',pitch:'패스트볼',cost:2,damage:18,text:'피해 18. 이번 턴 상대의 각 타격 피해 +2.'},
 dropCurve:{name:'낙차 큰 커브',type:'pitch',pitch:'커브',cost:1,damage:4,text:'피해 4. 직전 구종이 패스트볼이면 피해 +5, 수비력 +2.'},
 bait:{name:'유인구',type:'pitch',pitch:'체인지업',cost:1,damage:3,text:'피해 3. 구종 연계 시 상대의 첫 타격 피해 -4. 턴당 1회.'},
 firstStrike:{name:'초구 스트라이크',type:'pitch',pitch:'패스트볼',cost:1,damage:4,text:'피해 4. 타자에게 던지는 첫 구종이면 추가 피해 4.'},
 strikeout:{name:'삼구삼진',type:'tactic',cost:1,text:'이번 턴 서로 다른 구종을 2종 이상 던졌다면 피해 9. 조건 충족 후 사용.'},
 catcherBlock:{name:'포수의 블로킹',type:'defense',cost:1,block:4,text:'수비력 4. 상대가 연타를 예고했다면 수비력 +4.'},
 moundVisit:{name:'마운드 방문',type:'tactic',cost:1,exhaust:true,text:'상대가 공격하지 않는 턴에만 사용. 스태미나 4 회복, 다음 턴 카드 1장 추가. 소멸.'},
 signSwap:{name:'사인 교환',type:'tactic',cost:1,text:'손패 구종 카드 1장을 선택합니다. 이번 턴 그 카드의 비용 -1. 중첩 가능, 최소 0.'},
 lowSinker:{name:'낮게 제구',type:'pitch',pitch:'싱커',cost:1,damage:4,block:2,text:'피해 4. 수비력 2. 이번 턴 수비 카드를 먼저 사용했다면 수비력 6.'},
 ghostSlider:magicCard('ghostSlider'),
 echoCurve:magicCard('echoCurve'),
 meteorFast:magicCard('meteorFast'),
 tideChange:magicCard('tideChange'),
 thunderSinker:magicCard('thunderSinker'),
 eclipseFork:magicCard('eclipseFork'),
 pickoff: {name:'1루 견제',type:'defense',cost:1,block:5,text:'수비력 5. 이번 턴 다음 구종 피해 +3.'}
};
const items = {
 weight:{name:'웨이트 볼',build:'강속구',text:'모든 패스트볼 피해 +2.'},
 rosin:{name:'로진백',build:'강속구',text:'매 턴 첫 패스트볼의 비용 -1. 최소 0.'},
 gun:{name:'스피드건',build:'강속구',text:'매 턴 세 번째 패스트볼의 피해 +8.'},
 analysis:{name:'전력분석 노트',build:'연계',text:'매 턴 첫 구종 연계 시 카드 1장 뽑기.'},
 sign:{name:'포수의 사인표',build:'연계',text:'구종 연계 공격의 피해 +2.'},
 notebook:{name:'배합 수첩',build:'연계',text:'매 턴 서로 다른 구종 3종 사용 시 행동력 +1. 턴당 1회.'},
 gold:{name:'골든 글러브',build:'수비',text:'매 턴 첫 수비 카드의 수비력 +2.'},
 textbook:{name:'수비 교본',build:'수비',text:'상대 피해 행동을 완전히 막으면 다음 턴 수비력 3.'},
 practice:{name:'낡은 연습공',build:'구종 강화',text:'전술로 특정 구종을 강화할 때 강화량 +1.'},
 band:{name:'트레이닝 밴드',build:'생존',text:'획득 시 최대 스태미나 +10, 현재 스태미나 10 회복.'},
 jacket:{name:'보온 재킷',build:'생존',text:'타자 격파 시 스태미나 3 회복.'},
 scouting:{name:'스카우팅 시트',build:'전술 정보',text:'이번 턴 예고 아래 다음 턴에 실제로 나올 기본 행동을 미리 표시합니다.'},
 mitt:{name:'포수 미트',build:'수비',text:'전투당 첫 완전 방어 후 다음 턴 카드 1장 추가. 상대가 공격하지 않는 턴 제외.'},
 tape:{name:'제구 테이프',build:'연계',text:'전투당 첫 변화구 연계 공격 시 수비력 3.'},
 brush:{name:'클리닝 브러시',build:'덱 정리',text:'학교 클리어 시 포심 또는 수비 1장 제거 가능. 덱 최소 8장.'},
 spikes:{name:'손질한 스파이크',build:'수비',text:'타자와 맞서는 첫 턴의 첫 수비 카드 수비력 +2.'},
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
const opponentTemplates=[
 ['적극적인 신인',17.5,'attack'],['한 방을 노리는 장타자',22.5,'slugger'],['밀어치는 교타자',24,'contact'],
 ['끈질긴 커트 타자',26,'cutter'],['초구를 노리는 타자',27.5,'ambush'],['차분한 선구안 타자',30,'patient'],
 ['연타형 중심 타자',32,'series'],['장타를 노리는 부주장',35,'slugger'],['노련한 4번 타자',37.5,'captain']
];
const makeBatter=([name,hp,type,read=false,hitBonus=0])=>({name,hp,type,read,hitBonus,pattern:batterTypes[type].moves});
const schools=[
 {name:'첫 번째 학교',batters:opponentTemplates.map(makeBatter)},
 {name:'두 번째 학교',batters:[
  ['그라운드볼 전문 타자',19.5,'contact'],['긴 승부를 보는 2번',24.5,'cutter'],['눈썰미 좋은 분석가',26,'reader',true],
  ['기습을 노리는 대타',28,'ambush'],['투구 폼을 읽는 타자',29.5,'reader',true],['존을 좁혀가는 선구안',32,'patient'],
  ['좌우로 찌르는 중심 타자',34,'series'],['타이밍을 재는 부주장',37,'slugger'],['배합에 익숙한 4번',40.5,'captain']
 ].map(makeBatter)},
 {name:'결승 학교',batters:[
  ['배트가 빠른 리드오프',21.5,'series'],['풀카운트 제조기',26.5,'cutter'],['초구 장타를 노리는 타자',28,'ambush'],
  ['질긴 파울 타자',30,'cutter',false,1],['스윙을 고르는 타자',31.5,'patient'],['담장을 노리는 중심',34,'slugger'],
  ['긴 승부 끝의 장타자',37,'captain'],['홈런과 커트를 섞는 부주장',40,'captain',false,1],['결승의 주장',43.5,'captain',false,1]
 ].map(makeBatter)}
];
// Shared school bonuses apply to every batter, special moves included.
const schoolBonuses=[{hit:0,block:0},{hit:1,block:2},{hit:2,block:4}];
const schoolBosses=[
 {name:'작전형 주장',title:'기습 번트',note:'첫 턴에 번트. 다음 턴 상대 수비력 6.',moves:()=>[action('기습 번트',0,1,{block:6,onlyFirst:true})]},
 {name:'사인을 읽는 주장',title:'사인 읽기',note:'첫 턴 다음 내 턴 행동력 -1. 같은 구종을 연속으로 던지면 피해 -3.',read:true,moves:()=>[action('사인 읽기',0,1,{drain:1,onlyFirst:true})]},
 {name:'결승의 해결사',title:'커트 후 장타',note:'첫 턴 5 피해 × 2 후, 다음 턴 26 피해가 확정됩니다.',moves:i=>[action('파울 압박',3,2,{follow:i+1,onlyFirst:true}),action('결승 풀스윙',24,1,{followOnly:true})]}
];
schools.forEach((school,i)=>{
 school.bonus=schoolBonuses[i];
 const batter=school.batters.at(-1),boss=schoolBosses[i];
 Object.assign(batter,{name:boss.name,boss,read:!!boss.read,hitBonus:0,pattern:[...batter.pattern,...boss.moves(batter.pattern.length)]});
});
const starterDeck=['fast','fast','fast','fast','guard','guard','guard','guard','slider','shake'];
