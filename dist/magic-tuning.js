// 마구 밸런스: 그림이나 UI 대신 이 숫자만 수정하세요.
// 비용·공격·조건 보너스와 회복 제한은 카드 설명과 실제 전투 양쪽에서 이 값을 사용합니다.
const magicTuning = {
  "ghostSlider":   { "cost": 1, "damage": 4,  "pierce": 5 },
  "echoCurve":     { "cost": 1, "damage": 5,  "echoDamage": 4 },
  "meteorFast":    { "cost": 2, "damage": 11, "bonusDamage": 5 },
  "tideChange":    { "cost": 1, "damage": 4,  "multiBlock": 6 },
  "thunderSinker": { "cost": 1, "damage": 4,  "bonusDamage": 5 },
  "eclipseFork":   { "cost": 2, "damage": 8,  "hpPercent": 30, "healCap": 5 }
};
