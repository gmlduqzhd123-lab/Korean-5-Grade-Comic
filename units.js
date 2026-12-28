'use strict'
// 단원마다 주소와 읽기 기록을 분리한다. 기존 주소와 1단원 저장 키는 유지한다.
const requestedUnit=new URLSearchParams(location.search).get('unit')
const unit=['1','2','3'].includes(requestedUnit)?Number(requestedUnit):1
const third=unit===3
const second=unit===2
const {ep,people,stages,checks,panels,voices,forecast}=[book1,book2,book3][unit-1]
const totalEpisodes=ep.length,lastEpisode=totalEpisodes-1
const series=[
 {title:'대화를 나누어요',intro:'무대에서',ending:'사라진 친구',teaser:'내일의 발표회, 하람이가 사라졌다!<br>말풍선 속 단서를 따라 비밀을 밝혀 봐.',standard:'[6국01-03] [6국01-01]',source:'34~69쪽과 교사용 지도서 81~115쪽',assessment:'112~115',alt:'별표 태블릿을 둘러싼 친구들'},
 {title:'체험한 일을 글로 써요',intro:'별섬의',ending:'빈 엽서',teaser:'별섬에 다녀온 다음 날, 빈 엽서가 왔다!<br>우리의 어제를 써서 주인을 찾아 줘.',standard:'[6국04-05] [6국03-03]',source:'70~107쪽과 교사용 지도서 116~153쪽',assessment:'150~153',alt:'등대가 빛나는 섬 앞에서 별 우표가 붙은 엽서를 잡으려는 서아와 친구들'},
 {title:'발표하고 질문해요',intro:'방송실의',ending:'빈 1분',teaser:'내일 아침, 생방송 도중 소리가 사라진다!<br>모래시계 속 1분의 비밀을 찾아봐.',standard:'[6국06-01] [6국01-03]',source:'108~149쪽과 교사용 지도서 154~191쪽',assessment:'188~191',alt:'마이크를 든 유나와 초록 모래시계를 든 하준이, 친구들이 모인 별빛초 방송실'}
]
const folders=['','star/','radio/']
const vol=series[unit-1],bookTitle=vol.intro+' '+vol.ending
const key='fourpanels.v1.'+unit
const art=n=>imageSource(folders[unit-1]+n)
const writingMax=unit===1?600:2000
document.title='내일 네 컷 · '+bookTitle
document.documentElement.dataset.unit=unit
function shelfNav(sel){
 const suffix=sel==='teach'?'teach/1':sel
 return '<nav class="volumes" aria-label="국어 5학년 1학기 단원 선택">'+series.map((v,i)=>{
 const active=i+1===unit
 const dest=(active?'':'?unit='+(i+1))+'#'+(active&&sel==='teach'?'teach/'+(idx+1):suffix)
 return '<a '+(active?'aria-current="page" ':'')+'href="'+dest+'"><img alt="" src="'+imageSource(folders[i]+'cover')+'"><div><b>'+(i+1)+'단원</b><span>'+v.title+'</span></div>'+ico(active?'circle-check':'chevron-right',19)+'</a>'
 }).join('')+'</nav>'
}
function draftTools(st){
 if(unit===1)return idx===11&&st.writing[10]?'<blockquote>지난번 고민　'+esc(st.writing[10])+'</blockquote>':''
 const before=third?{3:[2],4:[2,3],5:[4],6:[4,5],8:[7],10:[9],11:[4,8],12:[11],13:[12]}:{5:[4],6:[5],8:[7],9:[7,8],10:[8,9],11:[10],12:[10,11,12],13:[11]}
 const earlier=before[idx+1]||[]
 const notes=earlier.map(n=>st.writing[n-1]?.trim()?'<details class="prevdraft"><summary>'+n+'화에서 쓴 글 · '+ep[n-1].skill+'</summary><p>'+esc(st.writing[n-1])+'</p>'+btn('reuse:'+n,'plus','내 글에 이어 붙이기','linkbtn')+'</details>':'').join('')
 return notes+(guideForms[idx] ? '<div class="draftbar">'+btn('outline','notebook-pen',third?'준비 카드 넣기':'글쓰기 틀 넣기','linkbtn')+((third?[3,4,5,6,7,8,9,10,11,12]:[5,10,12]).includes(idx)?btn('manuscript','printer',third?'발표 카드 인쇄':idx===12?'내 안내장 인쇄':'내 글 인쇄','linkbtn'):'')+'</div>':'')
}
const guideForms=third?broadcastForms:{
 4:'언제, 누구와\n\n가장 기억나는 순간\n\n그때 든 생각\n',
 5:'제목\n\n처음\n\n가운데\n\n끝\n',
 7:'여정\n\n견문\n\n감상\n',
 9:'읽을 사람과 여행을 떠난 까닭\n\n첫 장소 · 보고 들은 것과 느낌\n\n다음 장소 · 보고 들은 것과 느낌\n\n전체 느낌과 다짐\n',
 10:'제목\n\n처음 · 여행을 시작하며\n\n가운데 · 다닌 곳마다 무엇을 보고 느꼈나요?\n\n끝 · 여행을 돌아보며\n',
 11:'추천 장소와 독자\n\n안내장 형태\n\n확인한 정보\n\n기관과 자료 이름, 확인한 날\n',
 12:'여행지 안내장 제목\n\n이렇게 걸어 보세요\n\n제가 보고 들었어요\n\n이 순간을 추천해요\n\n방문 정보와 출처, 확인한 날\n'
}
function appendDraft(content){
 const box=$('#writing'),current=box.value
 const next=current+(current?'\n\n':'')+content
 if(next.length>writingMax){tell('더 붙일 공간이 부족해요. 필요한 문장만 골라 옮겨 보세요.');return}
 box.value=next;box.dispatchEvent(new Event('input',{bubbles:true}));box.focus()
 box.setSelectionRange(next.length,next.length);box.scrollTop=box.scrollHeight
}
function printDraft(){
 const text=$('#writing').value.trim()
 if(!text){tell('먼저 제목과 내용을 적어 보세요.');$('#writing').focus();return}
 const [title,...lines]=text.split('\n')
 $('#paper').innerHTML='<article class="worksheet manuscript"><b>내일 네 컷　·　'+unit+'단원　·　'+(idx+1)+'차시</b><h1>'+esc(title)+'</h1><hr><p>'+esc(lines.join('\n'))+'</p></article>'
 document.fonts.ready.then(()=>window.print())
}

// 교과서 활동에 앞서 스스로 풀어 보는 짧은 연습. 선택 결과는 이번 화면에서만 보인다.
const drills=third?radioDrills:{
 3:['며칠일까?','말하는 날을 오늘로 두고 골라 봐.',[
   ['어제보다 하루 더 앞선 날',['모레','그저께','글피'],1,'오늘에서 이틀을 거슬러 올라가.'],
   ['내일의 다음 날',['모레','글피','어제'],0,'오늘에서 이틀 뒤를 가리켜.'],
   ['내일부터 글피까지의 기간',['하루','이틀','사흘'],2,'내일, 모레, 글피를 하루씩 세어 봐.']
 ]],
 8:['별섬 기록 카드','문장마다 가장 어울리는 이름표를 달아 봐.',[
   ['우리는 해변을 지나 등대로 올라갔다.',['견문','여정','감상'],1,'어느 곳에서 어디로 이동했는지 살펴봐.'],
   ['등대가 커다란 생일 초 같아서 웃음이 났다.',['견문','여정','감상'],2,'등대를 본 뒤 자신에게 생긴 생각과 느낌이야.'],
   ['등대 앞에서 뱃고동 소리를 들었다.',['견문','여정','감상'],0,'그 장소에서 귀로 직접 확인한 일이야.']
 ]],
 14:['이일까, 히일까?','맞는 낱말을 골라 세 문장을 완성해 봐.',[
   ['여행 중에 (　) 메모를 했다.',['틈틈이','틈틈히'],0,'틈이 날 때마다 하는 일은 ‘틈틈이’라고 써.'],
   ['(　) 배를 놓치지 않았다.',['다행이','다행히'],1,'일이 잘 풀려 마음이 놓일 때는 ‘다행히’야.'],
   ['떠나기 전에 자리를 (　) 정리했다.',['깨끗히','깨끗이'],1,'‘깨끗이’로 써. 내 글에도 바르게 썼는지 확인해 봐.']
 ]]
}
function drillMarkup(){
 const d=unit!==1&&drills[idx+1]
 if(!d)return ''
 return '<details class="quizcard shortcheck"><summary>'+d[0]+' · 더 연습하기</summary><p>'+d[1]+'</p>'+d[2].map(([line,options],r)=>
 '<fieldset><legend>'+line+'</legend><div class="flex wrap">'+options.map((t,c)=>btn('drill:'+(r*3+c),null,t,'soft',t,'aria-pressed="false"')).join('')+'</div><p role="status"></p></fieldset>').join('')+'</details>'
}
function answerDrill(i,el){
 const row=el.closest('fieldset'),[,,answer,why]=drills[idx+1][2][Math.floor(i/3)]
 for(const b of row.querySelectorAll('button')){b.classList.toggle('picked',el===b);b.setAttribute('aria-pressed',String(el===b))}
 row.querySelector('p').textContent=(i%3===answer?'맞았어! ':'다시 골라 봐. ')+why
}

if(unit!==1){
 document.documentElement.dataset.qrUrl='https://gmlduqzhd123-lab.github.io/Korean-5-Grade-Comic/?unit='+unit
 document.documentElement.dataset.qrName='내일 네 컷 · '+bookTitle
 document.documentElement.dataset.qrSrc=third?'qr-radio.svg':'qr-star.svg'
}
