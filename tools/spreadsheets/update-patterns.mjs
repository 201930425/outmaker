import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../../docs/balance/', import.meta.url)));
import vm from 'node:vm';
import {FileBlob,SpreadsheetFile} from '@oai/artifact-tool';
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load('아웃메이커_카드_아이템.xlsx'));
if(process.argv.includes('--inspect')){
 console.log((await wb.inspect({kind:'sheet',include:'id,name'})).ndjson);
 const p=await wb.render({sheetName:'카드',range:'B15:K20',scale:1.5,format:'png'});await fs.writeFile('before-patterns.png',new Uint8Array(await p.arrayBuffer()));
 process.exit(0);
}
const ctx=vm.createContext({});vm.runInContext(await fs.readFile('../../dist/content.js','utf8')+';this.data={cards,items,schools,starterDeck}',ctx);
const {cards,schools}=ctx.data,c=wb.worksheets.getItem('카드');
c.getRange('G10').values=[[5]];c.getRange('I17').values=[[cards.organize.text]];c.getRange('I19:J19').values=[[cards.dive.text,'없음']];
c.getRange('I41').values=[['포심, 투심, 연속 직구, 몸쪽 사시미는 동일한 패스트볼 구종.']];
c.getRange('C49').values=[['카드 보상']];c.getRange('I49').values=[['타자 격파 후 카드 3장 중 1장 선택 또는 건너뛰기. 포심과 수비는 보상에서 제외. 시작 덱에는 유지.']];
c.getRange('C49:K49').format.font={name:'Helvetica Neue',size:10};c.getRange('I49').format.wrapText=true;c.getRange('C49:K49').format.autofitRows();
const it=wb.worksheets.getItem('아이템');it.getRange('B23').values=[['시작 아이템: 무작위 2개 중 1개 선택 후 대회 시작.']];it.getRange('B23:F23').format.font={name:'Helvetica Neue',size:10};
const sh=wb.worksheets.add('타자 패턴');sh.showGridLines=false;
const rows=[];for(let si=0;si<schools.length;si++)for(let bi=0;bi<schools[si].batters.length;bi++){const b=schools[si].batters[bi];b.pattern.forEach((a,ai)=>rows.push([schools[si].name,bi+1,b.name,b.hp,bi===8?'간판 타자':'일반 타자',ai+1,a.name,a.hit,a.hit===0?0:(a.count||1),null,ai===b.pattern.length-1?'다음 턴 1번 행동으로 반복':'다음 행동으로 진행']));}
const end=8+rows.length;
sh.getRange(`B2:L${end}`).format.font={name:'Helvetica Neue',size:10,color:'#182C42'};sh.getRange(`B2:L${end}`).format.verticalAlignment='center';
sh.getRange('B2').values=[['아웃메이커 타자 패턴']];sh.getRange('B2').format.font={size:14,bold:true};sh.getRange('B2:L2').format.borders={bottom:{style:'thin',color:'#B8C3CE'}};sh.getRange('B3').values=[['타자 패턴']];
sh.getRange('B5').values=[['학교별 9명, 총 27명. 플레이타임 검증용 초안으로 세 학교의 구성과 수치는 동일.']];
sh.getRange('B6').values=[['등장 순서는 실제 타순과 별개. 9번째 간판 타자 격파 후 다음 학교로 진행. 결승 학교 격파 시 우승.']];
sh.getRange('B7').values=[['행동 순서대로 매 턴 반복. 피해는 수비력 적용 전 수치. 준비 행동은 피해 0이며 추가 강화 효과 없음.']];
sh.getRange('B8').write([['학교','등장 순서','타자명','공략치','역할','행동 순서','행동명','1회 피해','타격 횟수','총 피해','다음 행동'],...rows]);
for(let r=9;r<=end;r++)sh.getRange(`K${r}`).formulas=[[`=I${r}*J${r}`]];
const widths=[17,11,26,10,13,11,25,11,11,11,30];widths.forEach((w,i)=>sh.getRangeByIndexes(0,i+1,end,1).format.columnWidth=w);sh.getRange(`A1:A${end}`).format.columnWidth=2.83203125;
sh.getRange(`B8:L${end}`).format.rowHeight=18;sh.getRange('B8:L8').format.fill='#F2F2F2';sh.getRange('B8:L8').format.font.bold=true;sh.getRange('B8:L8').format.horizontalAlignment='center';
for(const col of ['C','E','G','I','J','K'])sh.getRange(`${col}9:${col}${end}`).format.horizontalAlignment='right';
sh.getRange(`E9:E${end}`).setNumberFormat('0.0');sh.freezePanes.freezeRows(8);sh.freezePanes.freezeColumns(4);
sh.tables.add(`B8:L${end}`,true,'BatterPatterns').style='TableStyleLight1';
wb.recalculate();console.log((await wb.inspect({kind:'table',range:'타자 패턴!B8:L12',include:'values,formulas',tableMaxRows:5,tableMaxCols:11})).ndjson);
for(const [name,range,file] of [['카드','B15:K20','cards-updated.png'],['아이템','B20:F23','items-updated.png'],['타자 패턴','B2:L19','patterns.png']]){const p=await wb.render({sheetName:name,range,scale:1.5,format:'png'});await fs.writeFile(file,new Uint8Array(await p.arrayBuffer()));}
await (await SpreadsheetFile.exportXlsx(wb)).save('아웃메이커_카드_아이템_타자패턴.xlsx');console.log(JSON.stringify({batters:27,patternRows:rows.length}));
