'use strict'
// 주소가 있는 수업 링크는 그대로 열고, 앱의 기본 주소에서만 읽던 단원을 찾는다.
const bookLengths=[10,13,14,13,10,14,14,14,10,14,14,12,10,13,14,15]
const portalSrc=id=>'art/portal/'+id+'.webp?v=1'
const qrFile=name=>name
const portalTitle=document.title
icons.house='<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z"/>'
function unitRecord(id){
 if(id===unit)return state
 try{return JSON.parse(localStorage.getItem('fourpanels.v1.'+id))||{}}catch{return {}}
}
function resumeAt(record,length){
 const l=record.last
 if(!Number.isInteger(l)||l<0||l>=length)return null
 const page=record.page?.[l], task=page==='task'
 const step=Number.isInteger(page)&&page>0?page:0
 return {path:task?'task/'+(l+1):'read/'+(l+1)+'/'+step,text:(l+1)+'화 이어읽기',task}
}
function mostRecent(){
 let recent=null
 for(let i=0;i<16;i++){
  const record=unitRecord(i),time=Number(record?.readAt)||0
  if(record&&resumeAt(record,bookLengths[i])&&(!recent||time>recent.time))
    recent={id:i,time}
 }
 return recent?.id
}
function rememberPlace(st,page){
 st.last=idx;st.page[idx]=page
 if(project)return
 st.readAt=Date.now()
 save()
}
// 세로로 읽는 중에도 현재 두 컷 묶음을 보존한다.
function trackScroll(){
 if(route!=='read'||!scrollMode())return
 const frames=all('.frames .frame')
 if(!frames.length)return
 let page=0
 for(let i=2;i<frames.length;i+=2){
  if(frames[i].getBoundingClientRect().top>Math.min(innerHeight*.38,280))break
  page=i/2
 }
 if(state.page[idx]!==page){step=page;rememberPlace(state,page)}
}
let tracking=false
window.addEventListener('scroll',()=>{
 if(tracking||route!=='read')return
 tracking=true;requestAnimationFrame(()=>{tracking=false;trackScroll()})
},{passive:true})
window.addEventListener('pagehide',trackScroll)
function landingRoute(){
 if(location.hash||requestedUnit!==null)return 'home'
 const recent=mostRecent()
 if(recent===undefined)return 'intro'
 if(recent!==unit)location.replace('?unit='+recent+'#home')
 return 'home'
}
let portalTheme='light'
try{if(localStorage.getItem('fourpanels.theme')==='dark')portalTheme='dark'}catch{}
function setPortalTheme(value){
 portalTheme=value
 try{localStorage.setItem('fourpanels.theme',value)}catch{}
}
function applyPageInfo(){
 const home=route==='intro', friends=route==='friends', main=home||friends
 document.body.classList.toggle('dim',main&&portalTheme==='dark')
 document.body.classList.toggle('opening',home)
 document.body.classList.toggle('guide',friends)
 document.title=home?'내일 네 컷 · 우리가 그리는 내일':friends?'등장인물 · 내일 네 컷':portalTitle
 const data=document.documentElement.dataset
 data.qrName=main?'내일 네 컷 · 우리가 그리는 내일':'내일 네 컷 · '+unitName+' · '+vol.title
 data.qrUrl=publicRoot+(main?'':'?unit='+unit)
 data.qrSrc=qrFile(main?'qr.svg':unitQr)
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',home||friends&&portalTheme==='dark'?'#0c1234':'#faf9ff')
}
const portalStars=()=>`<div class="starlight" aria-hidden="true">${repeat(18,i=>`<span style="left:${(i*47+1)%98}%;top:${(i*31+6)%94}%;animation-delay:-${i*.57}s">✦</span>`)}</div>`
function faceRow(active=-1){
 return `<div class="faces">${friends.map(([name],i)=>`<a href="#friends/${i+1}" ${i===active?'aria-current="page"':''}><img loading="lazy" src="${art('cast/r'+i+'-3')}" alt=""><span>${name}</span></a>`).join('')}</div>`
}
function bookCards(){
 return repeat(4,n=>{
  const start=n*4,ids=[start,start+1,start+2,start+3]
  const length=ids.reduce((v,id)=>v+bookLengths[id],0)
  const read=ids.reduce((v,id)=>v+Object.values(unitRecord(id).read||{}).filter(Boolean).length,0)
  return `<article class="volume">
    <a href="?unit=${start}#home" class="bookcover" aria-label="국어 ${volumeOf(start)} 책장 열기"><img src="${portalSrc('book'+n)}" loading="lazy" alt=""><div><span>내일 네 컷</span><b>국어 ${volumeOf(start)}</b></div></a>
    <div class="bookmeta"><span>${n%2?'매체 · 4~6단원':'독서 · 1~3단원'}</span><span>${read} / ${length}화</span></div>
    <progress value="${read}" max="${length}" aria-label="국어 ${volumeOf(start)} 읽은 화"></progress>
    <details><summary>단원 고르기 ${ico('chevron-right',16)}</summary>${ids.map(id=>`<a href="?unit=${id}#home"><b>${labelOf(id)}</b>${series[id].title}</a>`).join('')}</details>
  </article>`
 })
}

function welcome(){
 const activities=[
  [0,'read/1/0','book-open','읽고','텅 빈 도서관 바닥에 금빛 발자국이 찍혔어. 어디로 이어질까?','황금 발자국 읽기'],
  [1,'task/1','search','추리하고','발표회 무대에서 하람이가 사라졌어. 친구들의 말과 표정에서 단서를 찾아봐.','탐정 활동 해 보기'],
  [unit,'studio','panels-top-left','만들어 봐','그림 네 장을 고르고 말풍선을 채워 봐. 네가 고른 한마디로 결말이 달라져.','내 네 컷 만들기']
 ]
 return header('intro')+`<main id="main">
 <section class="premiere">
  <img src="${portalSrc('hero')}" alt="도서관의 별표 태블릿에서 말랑이와 네 칸의 빛이 떠오르자 다섯 친구가 눈을 동그랗게 뜬다." class="keyart" fetchpriority="high">
  ${portalStars()}
  <div class="bound"><div class="pitch">
   <div class="eyebrow">${ico('book-open',17)} 초등 5학년 국어 <span>·</span> 2022 개정 교육과정</div>
   <h1>내일 <em>네 컷</em></h1><div class="subtitle">우리가 그리는 내일</div>
   <p>오후 <strong>3시 33분</strong>, 내일이 네 컷의 만화로 도착했다.<br>그런데 가운데 두 칸이 비어 있다.</p>
   <div class="openbuttons"><a href="?unit=0#read/1/0" class="gold cta">${ico('play',18,true)}첫 화부터 읽기</a>
   <button class="glass cta" data-shelf>${ico('library-big')}만화 책장 보기</button></div>
   <div class="figures"><span>16개 단원</span><i></i><span>204화</span><i></i><span>2,622컷</span></div>
  </div></div>
  <button data-story aria-label="이야기 소개로 내려가기">${ico('chevron-right',25)}</button>
 </section>
 <div class="bound chapters">
  <section id="synopsis" tabindex="-1">
   <div class="syntext"><div class="little-star">${ico('sparkles',26)}</div>
    <h2>이야기 속으로</h2>
    <p>별빛초등학교 도서관에서 발견한 수상한 태블릿. <br>그 안에는 내일을 보여 주는 말풍선 요정, <b>말랑이</b>가 살고 있다. <br>그런데 왜 가운데 두 칸은 언제나 비어 있을까?</p>
    <p>도윤, 서아, 하준, 유나, 하람과 함께 이야기 속 단서를 찾고, <br>친구의 마음을 읽고, 아직 그려지지 않은 내일을 완성해 보자.</p>
    <strong>마지막 한 칸의 주인공은 바로 너야.</strong>
   </div>
   <div class="showcase">${activities.map(([id,path,icon,word,desc,action],i)=>`<a href="?unit=${id}#${path}">
    <img loading="lazy" src="${imageSource(['v0/c1','cover','star/cover'][i])}" alt="">
    <h3>${ico(icon,23)}${word}</h3><p>${desc}</p><span>${action} ${ico('arrow-right',18)}</span>
   </a>`).join('')}</div>
  </section>
  <section class="meet"><div class="chapterTitle"><h2>별빛초의 친구들</h2>${a('friends','등장인물 도감 '+ico('arrow-right',18))}</div>${faceRow()}</section>
  <section id="volumes" tabindex="-1"><h2>모험을 시작할 순간</h2><div class="fourbooks">${bookCards()}</div></section>
  <section class="forTeachers"><div><h2>${ico('graduation-cap',27)}선생님을 위한 안내</h2><p>2022 개정 국어 5학년의 차시별 학습 목표와 활동을 확인하세요.<br>수업 화면에서는 학생 기록을 바꾸지 않고 만화와 탐정 활동을 시연할 수 있어요.</p>
  <p>활동지는 선생님 모드에서 인쇄하고, 오프라인 수업은 설정에서 미리 저장해 주세요.</p></div>
  <div>${a('teach/1','선생님 모드 '+ico('arrow-right',18),'primary')}${btn('settings','settings','저장 설정','soft')}</div></section>
  <footer>내일 네 컷　·　우리가 그리는 내일　<span>초등 5학년 국어 학습을 위한 창작 만화</span></footer>
 </div></main>`
}
document.addEventListener('click',e=>{
 const section=e.target.closest('[data-story]')?'synopsis':e.target.closest('[data-shelf]')?'volumes':''
 if(section){
  const dest=document.getElementById(section)
  dest.focus({preventScroll:true})
  dest.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
})

// 이름, 한마디, 성격, 좋아하는 것, 고민, 친구, 두 사람의 이야기, 대표 회차, 읽은 뒤의 이야기
const friends=[
 ['강도윤','생각보다 행동이 먼저!','공이 굴러가면 일단 뛰어. 모험도 대답도 마찬가지야.','축구, 친구들을 웃기는 엉뚱한 비유','내가 조용히 있으면 다들 심심해하지 않을까?',4,'하람이가 말을 꺼내면 뒷말을 맞히고 싶어서 입이 근질근질해.',
 [[1,2,'끝까지 듣기 전에'],[1,13,'그 달, 내가 띄웠어']],
 '발표회 날, 손이 떨리는 하람이에게 이번엔 “옆에 있어 주면 될까?”라고 물었어. 셋을 셀 때까지 같이 숨을 내쉬었지. 나도 기다리는 걸 꽤 잘하더라.'],
 ['한서아','네 표정에도 이야기가 있어.','친구의 눈길이 어디에 멈췄는지 잘 봐. 그래도 무슨 생각인지는 직접 물어보지.','작은 표정의 변화, 여럿이 읽는 책','친구들 이야기를 다 듣다가 내 이야기를 꺼낼 때를 놓쳐.',3,'유나가 찍은 사진을 보면 같이 찾아보고 싶어. 사진에 담기지 않은 것들까지.',
 [[2,10,'말랑이의 어제'],[9,6,'터널 밖 한 줄']],
 '“한 주가 우르르 올라탔다.” 그 줄을 읽자 밀려드는 할 일이 떠올랐어. 먼저 말해 봤더니 하람이는 고개를 끄덕이고 도윤이는 반가운 친구들이 보인대. 내 얘기를 꺼내니까 다른 풍경도 보였어.'],
 ['이하준','잠깐, 근거가 있어야지.','본 것과 짐작한 걸 나눠 적어. 공책이 세 권이라 가방이 꽤 무거워.','기록하기, 단서를 나란히 놓고 비교하기','공책에 답을 못 쓴 칸이 있으면 자꾸 손으로 가리게 돼.',0,'도윤이가 불쑥 던진 질문 때문에 내 공책을 처음부터 다시 읽을 때가 있어.',
 [[3,11,'분홍 쪽지를 펼치면'],[15,13,'누구의 빛일까']],
 '배를 구한 주인공을 하나만 고르려고 했어. 그런데 등불도, 날개도, 빛을 알아본 뱃사람도 빠뜨릴 수 없었지. 이번엔 물음표를 남겨 뒀어. 다음 사람의 답도 궁금하거든.'],
 ['최유나','이 순간을 놓칠 수 없어!','재미있는 장면이 보이면 어느새 카메라를 꺼내 들고 있어.','영상 찍기, 우리 반 소식을 가장 먼저 전하기','아무도 안 보면 어쩌지? 더 놀라운 장면만 남기고 싶을 때가 있어.',1,'서아는 내가 찍은 것 옆에 뭐가 있었는지 꼭 물어봐. 한 걸음 물러서서 다시 보게 돼.',
 [[12,5,'렌즈 밖의 비밀'],[12,7,'기자가 된 유나']],
 '초록빛 분수가 무섭게 보이는 순간만 찍으려 했어. 이번 뉴스에서는 조명을 켠 시각과 원래 영상을 맞춰 봤지. 우리 생각과 다른 제보를 적을 자리도 만들었어.'],
 ['하람','말로 못 하면 그림으로 할게.','마음속 그림을 먼저 종이에 옮겨. 떨릴 땐 하나, 둘, 셋, 숨을 나눠 쉬어.','달 그리기, 빛으로 풍경 만들기','친구들 앞에서 진짜 하고 싶은 일을 말할 수 있을까?',0,'도윤이는 나랑 속도가 달라. 내 그림을 제일 먼저 보고 싶어 하는 친구이기도 해.',
 [[1,10,'하람이가 고른 자리'],[1,13,'그 달, 내가 띄웠어']],
 '무대 뒤에서 내 손으로 달을 띄웠어. 친구들 얼굴도, 세 번째 줄에서 웃는 엄마도 보였어. 엄마에게 꼭 하고 싶던 말을 했지. “그 달…… 내가 띄웠어!”'],
 ['말랑이','내일을 살짝 보여 줄까?','별표 태블릿에 사는 말풍선 요정이야. 오후 3시 33분이면 네 컷을 들고 퐁!','별표, 친구들의 새로운 이야기','내일을 보여 줄 수 없는 날에도 다들 나를 찾아올까?',4,'하람이는 빈칸에 뭔가를 그리기 전, 내가 원하는 걸 먼저 물어봐.',
 [[2,10,'말랑이의 어제'],[2,14,'한 명 더 탈 수 있나요?']],
 '친구들이 별섬에서 보낸 어제를 나한테 선물했어. 다음엔 내 자리부터 챙기겠대. 그날 밤에는 내일을 넘겨 보는 대신 내게 온 엽서를 한 번 더 읽었어.']
]
function friendsPage(){
 const id=idx<friends.length?idx:0
 const [name,saying,bio,likes,worry,pal,bond,episodes,after]=friends[id]
 const [u,n,story]=episodes[1],unlocked=unitRecord(u).read?.[n-1]
 const href=(id,n)=>'?unit='+id+'#read/'+n+'/0'
 const link=(id,n,title)=>`<a href="${href(id,n)}"><span><small>${volumeOf(id)} · ${labelOf(id)} · ${n}화</small>${title}</span>${ico('chevron-right',18)}</a>`
 return header('friends')+`<main id="main" class="bound guidepage">
  <div class="chapterTitle"><h1>등장인물 도감</h1>${a('home',ico('book-open')+'만화 책장','soft')}</div>
  ${faceRow(id)}
  <article class="profile" data-person="${id}">
   <section class="standee">
    <div class="quote">“${saying}”</div>
    <img src="${portalSrc('friend'+id)}" alt="${name} 전신 그림">
   </section>
   <section class="profiletext">
    <span class="guideindex">별빛초의 친구들　${num(id)} / 06</span><h2>${name}</h2><p>${bio}</p>
    <dl><dt>좋아하는 것</dt><dd>${likes}</dd><dt>나의 고민</dt><dd>${worry}</dd>
    <dt><a href="#friends/${pal+1}">${friends[pal][0]} ${ico('arrow-up-right',15)}</a></dt><dd>${bond}</dd></dl>
    <h3>대표 에피소드</h3><div class="friendlinks">${episodes.map(e=>link(...e)).join('')}</div>
    <div class="afterword"><h3>${ico(unlocked?'sparkles':'lock-keyhole',19)} 성장 이야기</h3>
    ${unlocked?`<p>${after}</p>`:`<a href="${href(u,n)}">「${story}」 읽고 열기 ${ico('arrow-right',17)}</a>`}</div>
   </section>
  </article>
  <section class="expressions"><h2>${id===5?'말랑이와 친구들':name}의 표정 수첩</h2><div>${[1,3,5,12].map((r,k)=>`<img src="${art('cast/r'+id+'-'+r)}" loading="lazy" alt="${id===5?'말랑이와 친구들':name}의 표정 · ${['깜짝 놀람','신나는 발견','생각에 잠긴 순간','함께 추리하는 순간'][k]}">`).join('')}</div></section>
  <div class="friendnav">${[5,1].map((d,i)=>{const other=(id+d)%6;return a('friends/'+(other+1),(i?'':ico('chevron-left'))+friends[other][0]+(i?ico('chevron-right'):''),'soft')}).join('')}</div>
 </main>`
}
