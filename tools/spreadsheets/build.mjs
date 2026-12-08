import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../../docs/balance/', import.meta.url)));
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
const cards=[
['C01','포심','구종','패스트볼',1,6,null,'피해 6.','없음',4],
['C02','투심','구종','패스트볼',2,14,null,'피해 14.','없음',0],
['C03','연속 직구','구종','패스트볼',1,4,null,'피해 4. 직전 구종이 패스트볼이면 추가 피해 5.','없음',0],
['C04','슬라이더','구종','슬라이더',1,7,null,'피해 7. 구종 연계 시 추가 피해 5.','없음',1],
['C05','체인지업','구종','체인지업',1,5,null,'피해 5. 구종 연계 시 수비력 5.','없음',0],
['C06','커브','구종','커브',1,6,null,'피해 6. 구종 연계 시 카드 1장 뽑기.','없음',0],
['C07','싱커','구종','싱커',1,4,4,'피해 4, 수비력 4.','없음',0],
['C08','스플리터','구종','스플리터',2,12,null,'피해 12. 이번 턴 수비 카드를 사용했다면 추가 피해 6.','없음',0],
['C09','수비 시프트','수비','해당 없음',1,null,5,'수비력 5.','없음',4],
['C10','견고한 수비','수비','해당 없음',1,null,8,'수비력 8.','없음',0],
['C11','수비 조직력','수비','해당 없음',1,null,5,'수비력 5. 이번 턴 남은 수비력 중 최대 5를 다음 턴까지 유지.','없음',0],
['C12','6-4-3','수비','해당 없음',2,null,8,'수비력 8. 다음 내 턴까지 상대의 피해를 주는 행동을 완전히 막으면 다음 턴 모든 구종 카드의 피해 2배.','없음',0],
['C13','몸을 날린 수비','수비','해당 없음',2,null,15,'수비력 15. 사용 후 이번 전투에서 제외.','소멸',0],
['C14','고개 젓기','전술','해당 없음',0,null,null,'카드 2장 뽑고 손패 1장 버리기. 사용 후 이번 전투에서 제외.','소멸',1],
['C15','전력투구','전술','해당 없음',1,null,null,'이번 턴 모든 패스트볼 구종 카드의 피해 +4.','없음',0],
['C16','공격적인 피칭','전술','해당 없음',0,null,null,'이번 턴 다음 패스트볼 구종 카드 피해 2배. 다음 내 턴 시작까지 받는 피해 50% 증가. 수비로 막고 남은 피해에 적용.','소멸',0],
['C17','완급 조절','전술','해당 없음',2,null,null,'이번 턴 구종 연계가 발동하는 카드의 행동력 비용 -1. 최소 비용 0.','없음',0],
['C18','그립 조정','전술','해당 없음',1,null,null,'손패의 구종을 선택. 이번 전투 동안 해당 구종의 모든 카드 피해 +3. 중첩 가능.','없음',0],
['C19','집중 훈련','전술','해당 없음',2,null,null,'손패의 구종을 선택. 이번 전투 동안 해당 구종의 모든 카드 피해 +6.','소멸',0],
['C20','위기관리','전술','해당 없음',1,null,3,'수비력 3. 다음 내 턴까지 상대의 피해를 주는 행동을 완전히 막으면 다음 턴 행동력 +1.','없음',0],
['C21','호흡 조절','전술','해당 없음',0,null,null,'손패 1장을 버리고 행동력 1 획득. 버릴 카드가 있어야 사용 가능.','소멸',0],
['C22','승부처','전술','해당 없음',1,null,null,'이번 턴 다음 구종에 현재 수비력만큼 추가 피해. 적용 후 수비력은 0이 된다.','없음',0]
];
const items=[
['I01','웨이트 볼','강속구','모든 패스트볼 구종 카드의 피해 +2.','보유 중 상시'],
['I02','로진백','강속구','매 턴 처음 사용하는 패스트볼 구종 카드의 비용 -1.','턴당 1회'],
['I03','스피드건','강속구','한 턴에 패스트볼 구종 카드 3장을 사용하면 세 번째 카드의 피해 +8.','턴당 1회'],
['I04','전력분석 노트','연계','매 턴 첫 구종 연계 시 카드 1장 뽑기.','턴당 1회'],
['I05','포수의 사인표','연계','구종 연계로 주는 공격의 피해 +2.','연계 발동 시'],
['I06','배합 수첩','연계','한 턴에 서로 다른 구종 3종을 사용하면 행동력 1 획득.','턴당 1회'],
['I07','골든 글러브','수비','매 턴 처음 사용하는 수비 카드의 수비력 +2.','턴당 1회'],
['I08','수비 교본','수비','상대의 피해를 주는 행동을 완전히 막으면 다음 턴 수비력 3 획득.','완전 방어 시'],
['I09','낡은 연습공','구종 강화','전술 카드로 특정 구종의 피해를 강화할 때 강화량 +1.','구종 강화 시'],
['I10','트레이닝 밴드','생존','최대 스태미나 +10. 현재 스태미나도 10 회복.','획득 시'],
['I11','보온 재킷','생존','타자를 아웃시킬 때 스태미나 3 회복.','타자 격파 시'],
['I12','주장의 손목밴드','위기 대응','전투당 최초로 스태미나가 최대치의 30% 이하가 되면 수비력 10 획득. 스태미나가 0이면 발동하지 않음.','전투당 1회']
];
const wb=Workbook.create();
function build(name,headers,data,widths,last){const sh=wb.worksheets.add(name);sh.showGridLines=false;const end=6+data.length;sh.getRange(`B2:${last}${end}`).format.font={name:'Helvetica Neue',size:10,color:'#182C42'};sh.getRange(`B2:${last}${end}`).format.verticalAlignment='center';sh.getRange('B2').values=[['아웃메이커 '+name+' 목록']];sh.getRange('B2').format.font.size=14;sh.getRange('B2').format.font.bold=true;sh.getRange(`B2:${last}2`).format.borders={bottom:{style:'thin',color:'#B8C3CE'}};sh.getRange('B3').values=[[name]];sh.getRange('B5').values=[['출처: 대화 기획 최신 수정본 (2026-12-08). 수치는 테스트용 초안.']];sh.getRange('B6').write([headers,...data]);let table=sh.tables.add(`B6:${last}${end}`,true,name==='카드'?'CardsTable':'ItemsTable');table.showFilterButton=true;table.style='TableStyleLight1';sh.getRange(`B6:${last}6`).format.fill='#F2F2F2';sh.getRange(`B6:${last}6`).format.font.bold=true;sh.getRange(`B6:${last}6`).format.horizontalAlignment='center';sh.getRange(`B6:${last}${end}`).format.wrapText=true;sh.getRange(`B6:${last}${end}`).format.rowHeight=14;widths.forEach((w,i)=>sh.getRangeByIndexes(0,i+1,end,1).format.columnWidth=w);sh.getRange(`A1:A${end+12}`).format.columnWidth=2.83203125;sh.freezePanes.freezeRows(6);sh.freezePanes.freezeColumns(3);sh.getRange(`B7:${last}${end}`).format.autofitRows();return sh;}
const c=build('카드',['ID','카드명','종류','구종 분류','행동력 비용','기본 피해','기본 수비력','효과 및 조건','소멸','시작 덱 장수'],cards,[9,22,10,16,13,12,13,88,10,15],'K');c.getRange('F7:H28').setNumberFormat('0');c.getRange('K7:K28').setNumberFormat('0');c.getRange('F7:H28').format.horizontalAlignment='right';c.getRange('K7:K28').format.horizontalAlignment='right';
const rules=[['구종 연계','직전 구종과 현재 구종이 다르면 발동. 턴을 넘어 유지하며 수비·전술 카드로 기록이 바뀌지 않는다. 첫 구종에는 미발동.'],['패스트볼 분류','포심, 투심, 연속 직구는 동일 구종. 패스트볼 강화는 세 카드에 모두 적용.'],['소멸','사용 후 이번 전투에서 제외되며 다음 타자와의 전투에 복귀.'],['강화 지속','전투 중 구종 강화는 해당 타자와의 승부가 끝나면 초기화.'],['완전 방어','피해를 주는 상대 행동을 수비로 모두 막아야 한다. 준비만 하는 행동에는 발동하지 않음.'],['수비력','상대 피해를 막고 남은 수치는 다음 내 턴 시작 시 초기화. 수비 조직력은 예외.'],['기본 턴','행동력 3, 카드 5장. 시작 덱은 총 10장.'],['숫자 열','기본 피해와 기본 수비력의 빈칸은 고정 기본값이 없음을 의미. 조건부 수치는 효과 및 조건 참조.']];
c.getRange('B30').values=[['공통 규칙']];c.getRange('B30:K38').format.font={name:'Helvetica Neue',size:10,color:'#182C42'};c.getRange('B30').format.font.bold=true;rules.forEach(([a,b],i)=>{c.getRange(`C${31+i}`).values=[[a]];c.getRange(`I${31+i}`).values=[[b]];c.getRange(`I${31+i}`).format.wrapText=true;c.getRange(`C${31+i}:K${31+i}`).format.autofitRows()});
const it=build('아이템',['ID','아이템명','빌드 방향','효과','발동 및 제한'],items,[9,23,17,100,25],'F');it.getRange('B20').values=[['아이템 공통 규칙']];it.getRange('B21').values=[['획득 즉시 적용. 행동력 소비 없음. 첫 버전에서는 같은 아이템 중복 획득 불가.']];it.getRange('B20:F21').format.font={name:'Helvetica Neue',size:10,color:'#182C42'};it.getRange('B20').format.font.bold=true;
wb.recalculate();
const out=await SpreadsheetFile.exportXlsx(wb);await out.save('아웃메이커_카드_아이템.xlsx');
for(const name of ['카드','아이템']){const p=await wb.render({sheetName:name,range:name==='카드'?'B2:K15':'B2:F18',scale:1.5,format:'png'});await fs.writeFile(name+'.png',new Uint8Array(await p.arrayBuffer()));}
console.log(JSON.stringify({cards:cards.length,items:items.length,startDeck:cards.reduce((n,r)=>n+r[9],0),file:'아웃메이커_카드_아이템.xlsx'}));
