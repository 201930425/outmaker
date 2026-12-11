function renderHome(saved){
 const root=document.getElementById('homeScreen');
 const state=saved?.s;
 root.setAttribute('aria-labelledby','homeTitle');
 root.innerHTML=`<img class="home-stadium" alt="" fetchpriority="high" draggable="false">
 <div class="home-shade" aria-hidden="true"></div>
 <header class="home-header">
   <span class="home-edition"><i aria-hidden="true"></i> DIAMOND CLUB</span>
   <span class="home-season">HIGH SCHOOL POSTSEASON</span>
 </header>
 <div class="home-content">
   <div class="home-kicker">고교 야구 덱빌딩</div>
   <h1 id="homeTitle">OUT<span>MAKER</span></h1>
   <p class="home-tagline">마운드 위의 마지막 한 명</p>
   <p class="home-description">구종 연계, 수비·역습, 마구·축적.<br>세 방향으로 덱을 짜고 포스트시즌을 돌파하세요.</p>
   <div class="home-menu" aria-label="메인 메뉴">
     <button type="button" class="home-main-action" id="homeNew"><span>새 도전</span><span class="home-chevron" aria-hidden="true">›</span></button>
     <button type="button" class="home-main-action home-continue" id="homeContinue" aria-describedby="homeSaveStatus"><span>이어하기</span><span class="home-chevron" aria-hidden="true">›</span></button>
     <p class="home-save" id="homeSaveStatus"></p>
     <button type="button" class="home-main-action home-practice" id="homeTutorial"><span>튜토리얼 <small>직접 던져보는 연습 경기</small></span><span class="home-chevron" aria-hidden="true">›</span></button>
     <div class="home-secondary">
       <button type="button" id="homeHelp">플레이 방법</button><button type="button" id="homeCatalog">카드·아이템 도감</button><button type="button" id="homeSound">소리 설정</button>
     </div>
   </div>
 </div>
 <footer class="home-footer"><span><b>3</b> 라운드</span><span><b>18</b> 타자</span><span>고교 포스트시즌</span></footer>`;
 root.querySelector('.home-stadium').src=assetSrc('stadium/diamond-club.webp');
 const continueButton=root.querySelector('#homeContinue');
 continueButton.disabled=!state;
 const status=root.querySelector('#homeSaveStatus');
 if(state){
   const school=saved.school;
   const round=typeof roundNames!=='undefined'?roundNames[state.school]:null;
   const batter=Number.isInteger(state.batter)?state.batter+1:null;
   const total=school?.batters?.length;
   const position=[round,school?.name,batter&&total?`타자 ${batter} / ${total}`:null].filter(Boolean);
   status.textContent=position.length?'저장됨 · '+position.join(' · '):'이 브라우저에 저장된 도전이 있어요.';
   status.dataset.saved='true';
 }else status.textContent='이 브라우저에 저장된 도전이 없어요.';
}
