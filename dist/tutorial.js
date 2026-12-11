// A fixed at-bat that uses the same cards, damage, defense, draw and reward rules as a run.
const trainingHand=['fast','slider','guard','two','curve'];
const trainingBatter={
 name:'연습 타자',type:'attack',hitBonus:0,
 hp:2*cards.fast.damage+cards.slider.damage+cards.slider.bonusDamage,
 pattern:[action('가벼운 스윙',cards.guard.block),action('다음 공 노리기',0)],
};
const trainingSteps=[
 {target:'fast',title:'포심을 던져 보세요',tip:()=>`카드 왼쪽 숫자는 필요한 행동력이에요. 포심은 ${cards.fast.cost}을 쓰고 타자의 공략치를 ${cards.fast.damage} 줄여요. 공략치를 0으로 만들면 아웃!`},
 {target:'slider',title:'다른 구종으로 이어 던지세요',tip:()=>`포심 다음에 슬라이더를 던지면 구종 연계가 발동해요. 이 카드는 연계로 피해가 ${cards.slider.damage}에서 ${cards.slider.damage+cards.slider.bonusDamage}(으)로 올라가요.`},
 {target:'guard',title:'상대 공격에 대비하세요',tip:g=>`타자 옆의 배트 아이콘과 숫자 ${g.intent().hit}는 다음 공격을 뜻해요. 수비 카드를 써서 내 수비력 바의 파란 배리어를 채워 보세요.`},
 {target:'end',title:'턴을 넘겨 공격을 막아 보세요',tip:()=>`‘턴 종료’를 누르면 타자가 예고한 대로 행동해요. 막지 못한 피해는 스태미나를 깎고, 스태미나가 0이면 도전이 끝나요.`},
 {target:'fast',title:'마지막 공으로 타자를 잡으세요',tip:g=>`완전 방어! 새 턴에 행동력 ${g.s.energy}과 새 손패를 받았어요. 남은 공략치는 ${g.s.enemy}. 포심으로 아웃을 잡아 보세요.`},
 {target:'reward',title:'보상으로 덱을 키우세요',tip:()=>`카드 한 장을 골라 다음 타석부터 덱에 넣거나, 원치 않으면 건너뛸 수 있어요.`},
];
class TrainingGame extends Game{
 constructor(){
  super(39);
  this.step=0;
  this.s.phase='play';
  this.s.deck=[...trainingHand,...trainingHand];
  this.s.hand=trainingHand.map(id=>this.instance(id));
  this.s.draw=[...trainingHand].reverse().map(id=>this.instance(id));
  this.s.message='연습 경기 · 투구부터 시작해 보세요.';
 }
 get sEnemy(){return trainingBatter;}
 rollAction(turn){return (turn-1)%trainingBatter.pattern.length;}
 rollRewards(){
  this.s.choices=['curve','strong','change'];
  this.s.rewardKinds={};
 }
}
