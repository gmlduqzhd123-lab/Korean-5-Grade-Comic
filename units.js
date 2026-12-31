'use strict'
// 두 학기 책의 순서와 주소를 고정한다. 기존 주소와 저장 키도 유지한다.
const requestedUnit=new URLSearchParams(location.search).get('unit')
const unit=/^(?:[0-9]|1[0-5])$/.test(requestedUnit)?Number(requestedUnit):1
const third=unit===3,second=unit===2,course=yearCourses[unit]
const term=unit<8?1:2
const labelOf=i=>['독서','1단원','2단원','3단원','매체','4단원','5단원','6단원'][i%8]
// 각 학기 (가)는 독서와 1~3단원, (나)는 매체와 4~6단원이다.
// URL과 저장 기록은 계속 기존 단원 번호를 사용한다.
const volumeStart=i=>i-i%4
const partOf=i=>i%8<4?'가':'나'
const volumeOf=i=>'5-'+(i<8?1:2)+' ('+partOf(i)+')'
const printVolume=volumeOf(unit),volumeName='국어 '+printVolume
const label=labelOf(unit),unitName=volumeName+' '+label
const series={...yearMeta,1:{title:'대화를 나누어요',intro:'무대에서',ending:'사라진 친구',teaser:'내일의 발표회, 하람이가 사라졌다!<br>말풍선 속 단서를 따라 비밀을 밝혀 봐.',standard:'[6국01-03] [6국01-01]',source:'34~69쪽과 교사용 지도서 81~115쪽',assessment:'112~115',alt:'별표 태블릿을 둘러싼 친구들'},
 2:{title:'체험한 일을 글로 써요',intro:'별섬의',ending:'빈 엽서',teaser:'별섬에 다녀온 다음 날, 빈 엽서가 왔다!<br>우리의 어제를 써서 주인을 찾아 줘.',standard:'[6국04-05] [6국03-03]',source:'70~107쪽과 교사용 지도서 116~153쪽',assessment:'150~153',alt:'등대가 빛나는 섬 앞에서 별 우표가 붙은 엽서를 잡으려는 서아와 친구들'},
 3:{title:'발표하고 질문해요',intro:'방송실의',ending:'빈 1분',teaser:'내일 아침, 생방송 도중 소리가 사라진다!<br>모래시계 속 1분의 비밀을 찾아봐.',standard:'[6국06-01] [6국01-03]',source:'108~149쪽과 교사용 지도서 154~191쪽',assessment:'188~191',alt:'마이크를 든 유나와 초록 모래시계를 든 하준이, 친구들이 모인 별빛초 방송실'}}
const folder=i=>({1:'',2:'star/',3:'radio/'})[i]??('v'+i+'/')
const vol=series[unit],bookTitle=vol.intro+' '+vol.ending
const key='fourpanels.v1.'+unit
const writingMax=unit===1?600:2000
function expandCourse(data){
 const {lessons,groups,alts}=data,panels=[],voices=[],stages=[],images={}
 const ep=lessons.map(([gi,title,skill,first,note,reply,last,q,choices,right,task,example,opening,ending,book],i)=>{
  const g=groups[gi],ids=[]
  const [lead,replyAlt,action,lastAlt,...encore]=newScenes[unit][i]
  const add=(scene,file)=>{
   const id=panels.push(scene)
   ids.push(id)
   images[id]=folder(unit)+file
  }
  const spoken=s=>[s.slice(0,s.indexOf(' ')),s.slice(s.indexOf(' ')+1)]
  const [a,t]=spoken(first),[b,u]=spoken(reply),[d,w]=spoken(last)
  const base=i*4
  add([a,t,'',alts[i][0]],'a'+opening)
  add(lead,'s'+(base+1))
  add(['단서 수첩',note,'',alts[i][1]],'b'+ending)
  add([b,u,'',replyAlt],'s'+(base+2))
  add(action,'s'+(base+3))
  add([d,w,'',lastAlt],'s'+(base+4))
  encore.forEach((scene,j)=>add(scene,'s'+(base+5+j)))
  voices.push([a,t,b,u])
  stages.push(i===0?'도입':i===lessons.length-1?'마무리':gi===groups.length-2&&groups.length>3?'실천':i<g[1]-1?'탐색':'적용')
  const answers=choices.flatMap((s,j)=>[s,j===right?'“'+note+'” 이 단서와 연결해 보자. '+b+'도 이렇게 생각했어. “'+u+'”':
    j===(right+1)%3?'“'+s+'” — 이 선택을 뒷받침하는 말이 있는지 다시 찾아봐. '+b+'의 생각도 들어 볼까? “'+u+'”':
    '“'+note+'” 이 단서를 읽고 ‘'+s+'’ 쪽을 고른 까닭을 다시 생각해 봐.'])
  return {i,title,skill,g,cover:ids[0],clue:ids[2],ids,clueName:title,fact:note,book,material:g[5],q,answers,right,task,example,check:'‘'+skill+'’ 활동에서 답을 뒷받침하는 구체적인 말이나 행동을 짚는지 살펴보세요. “'+choices[right]+'” 외에 학생이 든 근거도 들어 보세요.'}
 })
 const picks=[0,Math.floor(ep.length*.35),Math.floor(ep.length*.7),ep.length-1]
 const forecast=picks.map((i,j)=>[['처음','발견','전환','내일'][j],j===3?ep[i].ids.at(-1):ep[i].cover,ep[i].title])
 const people=Object.fromEntries(Object.entries(book1.people).map(([name,[,full,quote,bio]],i)=>[name,['cast/r'+i+'-3',full,quote,name==='하람'?'그림과 이야기를 좋아해. 조용히 관찰하다가 새로운 방법을 떠올려.':bio]]))
 return {ep,panels,voices,stages,forecast,people,checks:data.checks.map(s=>'‘'+s+'’에서 내가 해 본 일을 예로 들어 말할 수 있다.'),images,picks}
}
const {ep,people,stages,checks,panels,voices,forecast,images,picks}=course?expandCourse(course):[book1,book2,book3][unit-1]
const totalEpisodes=ep.length,lastEpisode=totalEpisodes-1
const art=n=>imageSource(typeof n==='number'&&season?.frames[n]?folder(unit)+'c'+(n-season.original):typeof n==='string'&&n.startsWith('cast/')?n:images?.[n]||folder(unit)+n)
document.title='내일 네 컷 · '+unitName+' · '+bookTitle
document.documentElement.dataset.volume=partOf(unit)
document.documentElement.dataset.unit=unit
if(course)document.documentElement.dataset.year='full'
function shelfNav(sel){
 const dest=i=>(i===unit?'':'?unit='+i)+'#'+(sel==='teach'?'teach/'+(i===unit?idx+1:1):sel)
 const start=volumeStart(unit),first=(term-1)*8
 const terms=[1,2].map(t=>`<a ${term===t?'aria-current="true" ':''}href="${dest(t===term?unit:8*(t-1))}">${t}학기</a>`).join('')
 const books=[first,first+4].map(i=>{
  const current=start===i,range=i===first?'독서 · 1~3단원':'매체 · 4~6단원'
  return `<a ${current?'aria-current="true" ':''}href="${dest(current?unit:i)}" aria-label="국어 ${volumeOf(i)} · ${range}">${ico('book-open',18)}<strong>국어 (${partOf(i)})</strong><span>${range}</span></a>`
 }).join('')
 const row=Array.from({length:4},(_,j)=>{
  const i=start+j
  return `<a ${i===unit?'aria-current="page" ':''}aria-label="국어 ${volumeOf(i)} · ${labelOf(i)} ${series[i].title}" href="${dest(i)}"><img alt="" src="${imageSource(folder(i)+'preview')}"><div><b>${labelOf(i)}</b><span>${series[i].title}</span></div></a>`
 }).join('')
 const near=dir=>{
  const i=unit+dir
  if(!series[i])return ''
  const word=dir<0?'이전 단원':'다음 단원'
  const title=word+' · 국어 '+volumeOf(i)+' '+labelOf(i)+' '+series[i].title
  return `<a href="${dest(i)}" aria-label="${title}" title="${title}">${dir<0?ico('chevron-left',18):''}${word}${dir>0?ico('chevron-right',18):''}</a>`
 }
 return `<div class="library"><div class="libtop">
  <nav aria-label="학기 선택" class="semesters">${terms}</nav>
  <nav aria-label="${term}학기 교과서 선택" class="bookparts">${books}</nav>
  <div class="near">${near(-1)}${near(1)}</div></div>
  <nav class="volumes" aria-label="${volumeName} 단원 선택">${row}</nav></div>`
}

function draftTools(st){
 if(unit===1)return idx===11&&st.writing[10]?'<blockquote>지난번 고민　'+esc(st.writing[10])+'</blockquote>':''
 const before=course?{[idx+1]:Array.from({length:idx},(_,i)=>i+1)}:third?{3:[2],4:[2,3],5:[4],6:[4,5],8:[7],10:[9],11:[4,8],12:[11],13:[12]}:{5:[4],6:[5],8:[7],9:[7,8],10:[8,9],11:[10],12:[10,11,12],13:[11]}
 const earlier=before[idx+1]||[]
 const notes=earlier.map(n=>st.writing[n-1]?.trim()?'<details class="prevdraft"><summary>'+n+'화에서 쓴 글 · '+ep[n-1].skill+'</summary><p>'+esc(st.writing[n-1])+'</p>'+btn('reuse:'+n,'plus','내 글에 이어 붙이기','linkbtn')+'</details>':'').join('')
 return notes+(guideForms[idx] ? '<div class="draftbar">'+btn('outline','notebook-pen',third?'준비 카드 넣기':'글쓰기 틀 넣기','linkbtn')+((course|| (third?[3,4,5,6,7,8,9,10,11,12]:[5,10,12]).includes(idx))?btn('manuscript','printer',third?'발표 카드 인쇄':course?'내 글 인쇄':idx===12?'내 안내장 인쇄':'내 글 인쇄','linkbtn'):'')+'</div>':'')
}
const guideForms=course?ep.map(x=>x.skill+'\n\n'+course.outline.join('\n\n')+'\n'):third?broadcastForms:{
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
 $('#paper').innerHTML='<article class="worksheet manuscript"><b>내일 네 컷　·　'+unitName+'　·　'+(idx+1)+'차시</b><h1>'+esc(title)+'</h1><hr><p>'+esc(lines.join('\n'))+'</p></article>'
 document.fonts.ready.then(()=>window.print())
}

// 교과서의 묶음과 웹앱의 차시별 활동을 분리한다.
for(const x of ep){
 const extra=earlySources[unit+'.'+x.g[0]]
 if(extra){x.g[5]=extra[0];x.g[6]=extra[1];x.material=extra[0]}
 x.link=lessonLinks[unit][x.i]
 const feedbackByChoice=sceneFeedback[unit+'.'+x.i]
 if(feedbackByChoice)feedbackByChoice.forEach((text,j)=>{x.answers[2*j+1]=text})
}

// 교과서 활동에 앞서 스스로 풀어 보는 짧은 연습. 선택 결과는 이번 화면에서만 보인다.
const drills=course?{[totalEpisodes]:['단원 돌아보기','지난 사건에서 찾은 단서를 다시 떠올려 봐.',[0,Math.floor(totalEpisodes/2),totalEpisodes-2].map(i=>{
 const x=ep[i]
 return [x.title+' · '+x.fact+'　'+x.q,[x.answers[0],x.answers[2],x.answers[4]],x.right,panels[x.ids[3]-1][1]]
})]}:third?radioDrills:{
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

document.documentElement.dataset.qrName='내일 네 컷 · '+unitName+' · '+vol.title
if(unit!==1){
 document.documentElement.dataset.qrUrl='https://gmlduqzhd123-lab.github.io/Korean-5-Grade-Comic/?unit='+unit
 document.documentElement.dataset.qrSrc=course?'qr-'+unit+'.svg':third?'qr-radio.svg':'qr-star.svg'
}

function references(x){
 const span=x.g[0]===x.g[1]?x.g[0]:x.g[0]+'~'+x.g[1]
 return `<details class="readrefs"><summary>수록 자료와 활동 · ${span}차시</summary>
 <p>${volumeName} ${x.g[2]}쪽 · 지도서 ${x.g[3]}쪽</p>
 <p>${esc(x.material)}</p><p>${esc(x.g[6])}</p>
 ${x.link.tip?'<p>'+esc(x.link.tip)+'</p>':''}
 <small>만화는 창작 이야기입니다. 이번 화에서 볼 쪽과 질문은 수업 흐름에 맞춰 나누었습니다.</small></details>`
}
