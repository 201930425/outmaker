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
 captain:{name:'주장의 손목밴드',build:'위기 대응',text:'전투당 최초로 스태미나가 최대치의 30% 이하가 되면 수비력 10. 사망 시 미발동.'}
};
const opponentTemplates = [
 {name:'적극적인 신인',hp:17.5,pattern:[{name:'과감한 스윙',hit:8},{name:'강공',hit:12}]},
 {name:'한 방을 노리는 장타자',hp:22.5,pattern:[{name:'홈런 스윙 준비',hit:0},{name:'홈런 스윙',hit:24}]},
 {name:'밀어치는 교타자',hp:24,pattern:[{name:'밀어치기',hit:7},{name:'코스 살피기',hit:0},{name:'정교한 타격',hit:14}]},
 {name:'끈질긴 커트 타자',hp:26,pattern:[{name:'연속 커트',hit:4,count:3},{name:'짧은 스윙',hit:8}]},
 {name:'초구를 노리는 타자',hp:27.5,pattern:[{name:'기습 강공',hit:16},{name:'호흡 고르기',hit:0},{name:'짧게 끊어치기',hit:9}]},
 {name:'차분한 선구안 타자',hp:30,pattern:[{name:'구종 관찰',hit:0},{name:'노림수 타격',hit:18},{name:'연속 커트',hit:5,count:2}]},
 {name:'연타형 중심 타자',hp:32,pattern:[{name:'연속 타격',hit:5,count:3},{name:'스윙 조정',hit:0},{name:'강한 타구',hit:20}]},
 {name:'장타를 노리는 부주장',hp:35,pattern:[{name:'묵직한 타구',hit:12},{name:'큰 스윙 준비',hit:0},{name:'장타 스윙',hit:26}]},
 {name:'노련한 4번 타자',hp:37.5,pattern:[{name:'날카로운 타구',hit:10},{name:'끈질긴 커트',hit:6,count:3},{name:'결정적인 한 방 준비',hit:0},{name:'풀 스윙',hit:28}]}
];
// Playtime prototype: all schools use the same nine-opponent lineup for now.
const schools = ['첫 번째 학교','두 번째 학교','결승 학교'].map(name=>({name,batters:opponentTemplates.map(b=>({...b,pattern:b.pattern.map(a=>({...a}))}))}));
const starterDeck=['fast','fast','fast','fast','guard','guard','guard','guard','slider','shake'];
