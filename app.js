'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ico=(name,size=20,fill=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]||icons.star}</svg>`
const mascot=`<svg viewBox="0 0 62 57" aria-hidden="true" class="mascot"><path d="M7 48 12 38C-3 18 15 3 33 7C59 10 59 41 34 45Q25 47 20 44L8 51Z" stroke="#19214b" stroke-width="3" fill="#fff" stroke-linejoin="round"/><ellipse fill="#172148" cx="20" cy="24" rx="2.7" ry="4.2"/><ellipse fill="#172148" cx="35" cy="24" rx="2.7" ry="4.2"/><path d="M24 29Q28 37 32 29Z" stroke="#172148" stroke-width="2" fill="#ff7b83" stroke-linejoin="round"/><g fill="#ffaca5"><ellipse cx="15" cy="30" rx="4" ry="2.6"/><ellipse cx="40" cy="30" rx="4" ry="2.6"/></g><path d="M48 2l4 6 8 1-5 6 1 8-8-4-7 4 1-8-5-6 8-1Z" stroke="#19214b" stroke-width="2.3" stroke-linejoin="round" fill="#ffdd45"/></svg>`
const logo=`<a href="#intro" class="logo" aria-label="내일 네 컷 홈">${mascot}<b>내일 <em>네 컷</em></b></a>`
const num=i=>String(i+1).padStart(2,'0')
const btn=(id,icon,text='',cls='soft',label=text,extra='')=>`<button type="button" data-a="${id}" class="${cls}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''} ${extra}>${icon?ico(icon):''}${text?'<span>'+esc(text)+'</span>':''}</button>`
const a=(href,label,cl='')=>`<a href="#${href}" class="${cl}">${label}</a>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const tag=(text,icon='')=>`<span class="tag">${icon?ico(icon,16):''}${text}</span>`
const img=(n,cls='',src=art(n))=>`<img src="${src}" class="${cls}" alt="${esc(panels[n-1]?.[3]||vol.alt)}">`
// 예전 네 컷판에서 편집한 대사와 학생 만화는 같은 내용의 새 컷으로 옮긴다.
// 읽기 기록, 쪽수, 단서, 활동지와 책갈피는 차시 기준이므로 그대로 둔다.
function currentLayout(previous){
 if(!previous||previous.layout===3||!season)return previous
 const page={...previous.page}
 for(const [i,v]of Object.entries(page))if(Number.isInteger(v))page[i]=season.oldPages[i]?.[v]??0
 previous={...previous,page}
 if(!course||previous.layout===2)return {...previous,layout:3}
 const convert=n=>Number.isInteger(n)&&n>0&&n<=totalEpisodes*4?
  ep[Math.floor((n-1)/4)].originalIds[[0,2,3,5][(n-1)%4]]:null
 const rewrites={}
 for(const [n,v] of Object.entries(previous.rewrites||{})){
  const target=convert(Number(n))
  if(target)rewrites[target]=v
 }
 const work=Array.isArray(previous.work)?previous.work.map(w=>({n:convert(w?.n),t:w?.t})):undefined
 return {...previous,layout:3,rewrites,...(work?{work}:{})}
}
// 글자가 있는 수첩 이미지는 활동과 인쇄에만 쓴다. 만화에는 사건 장면을 보여 준다.
const evidence=x=>course?'<img alt="'+esc(x.fact)+'" src="'+art('n'+(x.i+1))+'">':img(x.clue)
function fresh(){return {layout:3,guesses:{},lastLine:'',last:null,page:{},read:{},done:{},book:{},clues:{},choices:{},revised:{},ox:{},sources:{},writing:{},rewrites:{},check:{},large:0,style:'auto',list:false,work:(course?[1,2,4,6]:third?[2,5,37,42]:second?[4,8,21,42]:[1,7,8,12]).map(n=>({n,t:''})),title:course?bookTitle:third?'내가 만드는 별빛 방송':second?'나의 별섬 여행':'내가 만드는 네 컷'}}
let state=fresh(),safe=true
try{Object.assign(state,currentLayout(JSON.parse(localStorage.getItem(key)||'{}')));localStorage.setItem(key,JSON.stringify(state))}catch{safe=false}
let demo=fresh(),route='',idx=0,step=0,project=false,hidden=false,revealed=new Set(),noteTab=0,activeCell=0,galleryPage=0,editId=0,flash,filter='all'
const mode=()=>project?demo:state
const save=()=>{if(!safe)return;try{localStorage.setItem(key,JSON.stringify(state))}catch{safe=false;tell('기기에 저장할 수 없어요. 닫기 전에 기록을 내려받으세요.')}}
const count=o=>Object.values(o).filter(Boolean).length
const tell=txt=>{clearTimeout(flash);$('#toast').textContent=txt;$('#toast').classList.add('on');flash=setTimeout(()=>$('#toast').classList.remove('on'),2600)}
const dlg=$('#modal')
function modal(name,html,cl=''){dlg.className=cl;dlg.innerHTML=`<div class="mhead"><h2 id="dlgname">${name}</h2>${btn('close','x','','icon','닫기')}</div>`+html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function go(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function header(sel){
 return `<header class="head"><div class="bound topbar">${logo}<nav aria-label="주 메뉴">${[['intro','house','홈'],['home','book-open','만화 책장'],['friends','users-round','등장인물'],['notes','notebook-pen','사건 수첩'],['studio','panels-top-left','네 컷 만들기']].map(([p,ic,t])=>a(p,ico(ic)+t,p===sel?'current':'')).join('')}</nav><div class="right">${a('teach/'+(sel==='friends'?1:idx+1),ico('graduation-cap',21)+'<span>선생님<span class="mode"> 모드</span></span>',sel==='teach'?'teachbtn picked':'teachbtn')}<button type="button" class="teachbtn ys" data-ys-install aria-label="앱 설치">${ico('download',16)}<span class="wide">앱 </span>설치</button><button type="button" class="teachbtn ys" data-qr aria-label="QR 코드로 접속"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 9v3h5v3h-2M10 14v2M14 8v2"/></svg>QR</button>${btn('settings','settings','','icon','설정')}</div></div></header>`
}
const page=(body,sel=route)=>header(sel)+`<main class="bound" id="main">${shelfNav(sel)}${safe?'':'<div class="alert">이 창에서만 기록돼요. 창을 닫기 전에 사건 수첩을 내려받으세요.</div>'}${body}</main><footer>내일 네 컷 <i></i> 초등 ${volumeName}　·　${label}　${vol.title} ${btn('about','info','작품 정보','linkbtn')}<p class="credit">© 2026 엽쌤. All rights reserved. · <a href="https://gmlduqzhd123-lab.github.io/YScode/">엽쌤의 다른 앱 보기 →</a></p></footer>`
function bmark(i){return btn('mark:'+i,'bookmark','',state.book[i]?'mark active':'mark',state.book[i]?'책갈피 해제':'책갈피 추가','aria-pressed="'+!!state.book[i]+'"')}
function home(){
 const resume=resumeAt(state,totalEpisodes)
 let shown=ep.filter(x=>filter==='all'||(filter==='book'?state.book[x.i]:!state.read[x.i]))
 return page(`<section class="hero">
 <picture>
  <source media="(max-width:720px) and (max-resolution:1dppx), (max-width:410px) and (max-resolution:1.5dppx)" srcset="${art('compact')}">
  <img class="heroart" src="${art('cover')}" alt="${esc(vol.alt)}" fetchpriority="high">
 </picture><div class="heroink"></div>
 <div class="covercopy"><div class="cap"><span>${ico('book-open',16)}${volumeName}</span><b></b>${label}　${vol.title}</div>
 <h1>${vol.intro}<br><em>${vol.ending}</em><svg viewBox="0 0 68 67" class="spark" aria-hidden="true"><g fill="#ffdc4d"><path d="M23 0Q24 23 44 23Q24 25 22 49Q20 26 1 25Q20 23 23 0"/><path d="M53 29Q55 42 67 43Q54 44 53 58Q51 45 40 44Q51 42 53 29"/></g></svg></h1>
 <p>${vol.teaser}</p>
 <div class="herobtn">${resume?a(resume.path,ico('play',19,true)+resume.text,'gold cta'):''}${a('read/1/0',ico(resume?'book-open':'play',19,!resume)+'첫 화부터',(resume?'glass':'gold')+' cta')}</div></div>
 </section>
 ${seasonBar()}
 <section class="episodes"><div class="heading"><h2>에피소드 <small>${totalEpisodes}</small></h2><div class="flex tools"><span class="counter"><b>${count(state.read)}</b> / ${totalEpisodes}화 읽음</span><div class="track"><b style="width:${count(state.read)*100/totalEpisodes}%"></b></div>
 ${btn('grid','layout-grid','','icon gridBtn '+(!state.list?'sel':''),'격자로 보기')}${btn('list','list','','icon gridBtn '+(state.list?'sel':''),'목록으로 보기')}</div></div>
 <div class="shelf ${state.list?'list':''}">${shown.map(x=>{
 let i=x.i;return `<div class="tile">${a('read/'+(i+1)+'/0',`<div class="thumb">${img(x.cover,'',imageSource(folder(unit)+'thumb'+(i+1)))}<b>${num(i)}화${season||course?' · '+x.ids.length+'컷':''}</b>${state.read[i]?'<span class="isRead">'+ico('check',15)+'읽음</span>':''}</div><div class="desc"><h3>${x.title}</h3><p>${stages[i]} <i></i> ${x.skill}</p></div>${ico('chevron-right')}`)}${bmark(i)}</div>`
 }).join('')}</div></section>`)}
// 책마다 인물이 등장하는 순서가 달라도 소개 그림은 이름에 맞춰 고정한다.
function settings(){
 modal('읽기 설정',`<div class="preferences"><h3>홈과 등장인물 배경</h3><div class="tabs">${[['light','밝게'],['dark','어둡게']].map(([v,t])=>btn('theme:'+v,null,t,portalTheme===v?'picked':'soft')).join('')}</div><h3>만화 읽는 방식</h3><div class="tabs">${[['auto','자동'],['pair','두 컷씩'],['scroll','이어 보기']].map(([v,t])=>btn('style:'+v,null,t,state.style===v?'picked':'soft')).join('')}</div><p>자동은 넓은 화면에서 두 컷씩, 좁은 화면에서 세로로 보여 줘요.</p><h3>말풍선 글자 크기</h3><div class="tabs">${['보통','크게','더 크게'].map((t,i)=>btn('font:'+i,null,t,state.large===i?'picked':'soft')).join('')}</div><p class="fontdemo">너의 이야기를 듣고 싶어.</p><hr><p>${label}의 진도와 글은 현재 브라우저에 따로 저장돼요. 저장·불러오기·지우기는 이 단원에만 적용돼요. 공용 기기에서는 이름과 개인적인 내용을 적지 마세요. 파일 위치를 바꾸거나 사이트 데이터를 지우면 기록이 사라질 수 있어요.</p>${btn('backup','download','기록 저장','soft')} ${btn('import','book-open','기록 불러오기','soft')}<input id="importFile" type="file" accept=".json" hidden><div>${btn('clearprompt','trash-2','이 단원 기록 지우기','linkbtn')}</div>${'serviceWorker'in navigator?`<hr><h3>인터넷 없이 보기</h3><p id="offlineNote">${offlineNote}</p>${btn('saveart:unit','download','이 단원 저장','soft','이 단원 그림 저장')} ${btn('saveart:all','download','전체 저장','soft','16개 단원 그림 모두 저장')}`:''}</div>`)
}
// 그림은 본 장면만 자동으로 저장하고, 단원 전체는 원할 때만 내려받는다.
let offlineNote='한 번 본 장면은 자동으로 저장돼요. 미리 받으려면 와이파이에서 눌러 주세요. 한 단원은 약 25~40MB, 전체는 약 516MB예요.',savingArt=false
const noteOffline=txt=>{offlineNote=txt;const el=$('#offlineNote');if(el)el.textContent=txt}
async function missingArt(only){
 const worker=(await navigator.serviceWorker.ready).active,ch=new MessageChannel()
 return new Promise((ok,no)=>{ch.port1.onmessage=ev=>ok(ev.data);setTimeout(()=>no(Error()),8000);worker.postMessage({type:'missing-art',unit:only},[ch.port2])})
}
async function saveArt(all){
 if(savingArt){tell('그림을 저장하고 있어요. 끝날 때까지 기다려 주세요.');return}
 const name=all?'전체 단원':unitName;savingArt=true
 try{
 const only=all?null:unit,list=await missingArt(only),queue=[...list];let done=0
 noteOffline(name+' 저장을 준비하고 있어요.')
 await Promise.all(Array.from({length:6},async()=>{for(let url;url=queue.shift();){try{const res=await fetch(url);await res.arrayBuffer()}catch{}noteOffline(name+' 저장 중 '+(++done)+' / '+list.length+' · 창을 닫지 마세요.')}}))
 await new Promise(ok=>setTimeout(ok,300))
 const left=(await missingArt(only)).length
 noteOffline(left?name+' 그림 '+left+'장을 받지 못했어요. 인터넷 연결과 저장 공간을 확인하고 다시 눌러 주세요.':name+' 그림을 모두 저장했어요. 이제 인터넷 없이도 볼 수 있어요.')
 }catch{noteOffline('저장을 시작하지 못했어요. 새로고침한 뒤 다시 눌러 주세요.')}
 savingArt=false;tell(offlineNote)
}
const scrollMode=()=>state.style==='scroll'||(state.style==='auto'&&matchMedia('(max-width:720px)').matches)
const rpath=(n=idx,p=0)=>`${project?'show':'read'}/${n+1}/${p}`
const tpath=()=>`${project?'practice':'task'}/${idx+1}`
const mapping=x=>`${volumeName} ${x.g[2]}쪽　·　지도서 ${x.g[3]}쪽`
function readerHead(x,task=false){
 const homeLink=project?'teach/'+(idx+1):'home'
 return `<header class="readerhead"><div class="bound"><div class="rgroup">${a(homeLink,ico('arrow-left',23)+'<span>'+(project?'수업안':'책장')+'</span>','back')}<span class="divide"></span>${btn('jump','list',num(idx)+'화　'+x.title,'jumper')}</div>
 <div class="rgroup">${!task?btn('speech','volume-2','읽어 주기','bare','읽어 주기')+btn('hide',hidden?'eye':'eye-off',hidden?'대사 보기':'대사 가리기','bare '+(hidden?'picked':''))+btn('bigger','type','','icon','글자 크기 바꾸기'):''}
 ${btn('full','maximize','','icon','전체 화면')}${project?btn('lesson','graduation-cap','','icon','수업 안내'):btn('settings','settings','','icon','읽기 설정')}</div></div></header>`
}
function frame(n,x){
 const [who,t,fx,alt]=panels[n-1],rewrite=mode().rewrites[n],mute=hidden&&!revealed.has(n), clue=n===x.clue
 return `<article class="frame ${seasonClass(n)}" data-n="${n}"><div class="artbox"><button class="panelpic" data-a="zoom:${n}" aria-label="${esc(alt)} 확대">${img(n)}${fx?`<em class="fx" aria-hidden="true">${fx}</em>`:''}</button>
 <div class="picturetools">${n===4||n===(course?(season?.original||panels.length):third?73:second?78:83)?btn('forecast','sparkles','네 컷 예고','findit'):''}${clue?btn('clue','search',mode().clues[idx]?'단서 확인':'단서 발견','findit'):''}${btn('zoom:'+n,'zoom-in','','zoom','그림 확대')}</div>${!t&&!rewrite?btn('edit:'+n,'pencil-line','','writeSilent','이 장면에 말풍선 넣기'):''}</div>
 <div class="bubble"><div class="say"><b>${rewrite?'내 대사 · ':''}${who}</b>${btn('edit:'+n,'pencil-line','','tiny','말풍선 고쳐 쓰기')}</div>
 ${mute?btn('reveal:'+n,'message-circle','눌러서 대사 보기','unmask'):`<p>${esc(rewrite||t)}</p>`}</div></article>`
}
function read(){
 const x=ep[idx],long=scrollMode(),pages=x.ids.length/2
 step=Math.min(step,pages-1);const st=mode();rememberPlace(st,step)
 const ids=long?x.ids:x.ids.slice(2*step,2*step+2)
 const finish=long||step===pages-1
 return readerHead(x)+`<main id="main" class="reader ${long?'long':''}">
 <div class="rtitle"><div class="skillhead"><small>${unitName}</small><div class="flex">${tag((idx+1)+'차시')}<b>${x.skill}</b></div></div>${btn('lesson','book-open','교과서 연결','linkbtn')}</div>
 <div class="frames">${ids.map(n=>frame(n,x)).join('')}</div>
 ${finish&&!hidden?seasonFoot(x):''}
 ${finish&&!hidden?`<aside class="trail">${mascot}<div><b>말랑의 질문</b><p>${esc(x.link.bridge)}</p></div></aside>`:''}
 <div class="pagebar">${btn('prev','chevron-left',long||!step?'목록':'이전','soft')}${long?`<span>${x.ids.length}컷</span>`:`<div class="pages">${repeat(pages,j=>btn('page:'+j,'',String(j+1),'dotpage '+(step===j?'sel':''),'만화 '+(j+1)+'쪽'))}</div>`}
 ${btn('next',finish?'sparkles':'chevron-right',finish?'탐정 활동':'다음','primary aftericon')}</div>
 ${project?'<p class="hint">수업 화면 · 학생 기록과 분리한 시연용 화면입니다.</p>':''}</main>`
}
function pov(j){
 const [a,first,b,second]=voices[idx]
 $('#voices').innerHTML='<strong>이 장면, 누구의 마음으로 볼까?</strong><div class="tabs">'+btn('pov:0','heart',a,j===0?'picked':'soft')+btn('pov:1','heart',b,j===1?'picked':'soft')+'</div><div aria-live="polite" class="thought">'+(j?second:first)+'</div>'
}
function timeCard(){
 const s=mode()
 modal('오후 3시 33분 · 내일의 네 컷',`<div class="forecast">${forecast.map(([label,n,line],j)=>{
 const req=(course?[0,picks[1],picks[2],0]:third?[0,7,12,0]:second?[0,6,11,0]:[0,5,10,0])[j],opened=!req||s.read[req-1]||project&&idx>=req
 return '<div><div class="secret">'+(opened?img(n):'<div>'+ico('lock-keyhole',28)+'<br>'+req+'화 읽고 열기</div>')+'</div><p><b>'+label+'</b> '+(opened?line:'아직 비밀이야!')+'</p></div>'
 }).join('')}</div><div class="assignment"><strong>어떤 일이 벌어질까?</strong><p>${third?'마이크가 조용해지는 동안 누가 무엇을 하고 있을까? 화면에서 본 단서와 내가 짐작한 일을 나눠 봐.':second?'엽서는 누구에게 보내는 걸까? 이야기를 읽으면서 엽서에 그림이 하나씩 생기는 까닭을 찾아봐.':'처음 본 장면과 마지막 화를 비교해 봐. 그림 속에서 본 사실은 그대로인데 우리가 생각한 까닭은 어떻게 달라졌을까?'}</p></div>`,'wide')
}
function clue(){
 const x=ep[idx],s=mode();s.clues[idx]=1;save()
 const b=$('[data-a="clue"] span');if(b)b.textContent='단서 확인'
 modal('단서 '+num(idx)+' · '+x.clueName,`<div class="cluepic">${evidence(x)}</div><p class="quote">${x.fact}</p><div id="voices"></div><div class="actions">${btn('close','check',project?'확인':'수첩에 기록했어요','primary')}</div>`);pov(0)
}
function lesson(){
 const x=ep[idx];modal((idx+1)+'차시 · '+x.skill,`<div class="padded"><p>${tag(x.g[0]===x.g[1]?'학습 목표':x.g[0]+'~'+x.g[1]+'차시 공통 목표')}</p><h3>${x.g[4]}</h3><p>${mapping(x)}</p><hr><h3>이번 화 · ${x.link.page}쪽</h3>${x.link.fiction?`<p>만화 속 창작 작품 · ${esc(x.link.fiction)}</p>`:''}<b>${esc(x.link.text)}</b><p>${esc(x.link.bridge)}</p><p>${esc(x.link.mission)}</p>${references(x)}${project?`<hr><h3>관찰할 점</h3><p>${x.check}</p>`:''}</div>`)
}
function edit(n){
 editId=n
 modal('말풍선 고쳐 쓰기',`<div class="padded"><div class="cluepic">${img(n)}</div><p>${panels[n-1][1]?esc(panels[n-1][0])+'의 원래 대사':'말없이 지나간 장면'}</p><strong>${esc(panels[n-1][1]||panels[n-1][3])}</strong><textarea id="custom" aria-label="바꿀 대사" maxlength="90" placeholder="이 장면에 어울리는 한마디를 써 보세요.">${esc(mode().rewrites[n]||'')}</textarea><div class="actions">${btn('original','undo-2','원래대로')}${btn('apply','check','내 대사 넣기','primary')}</div></div>`)
}
function jump(){
 modal(unitName+' · 에피소드 바로가기',`<div class="jumplist">${ep.map(x=>a(rpath(x.i),`<b>${num(x.i)}화</b> ${x.title}${ico('chevron-right',17)}`,idx===x.i?'selected':'')).join('')}</div>`)
}


const answerKey=i=>oldQuestions[unit+'.'+i]?'revised':'choices'
const oldAnswer=(st,i)=>{
 const prev=oldQuestions[unit+'.'+i],v=st.choices[i]
 return prev&&[0,1,2].includes(v)?'이전 문제 · '+prev[0]+' → '+prev[v+1]:''
}
function feedback(){
 const x=ep[idx],choice=mode()[answerKey(idx)][idx],ok=choice===x.right
 if(choice==null)return ''
 return `<div class="result ${ok?'ok':'again'}" role="status">${img(unit!==1?(ok?x.ids.at(-1):x.cover):(ok?[5,18,18,24,28,34,40,48,53,57,66,72,81]:[6,11,16,21,27,35,38,47,47,55,62,64,74])[idx])}<div><strong>${ok?'단서와 잘 맞아!':'잠깐, 다른 단서도 볼까?'}</strong><p>${x.answers[2*choice+1]}</p>${btn('retry','rotate-ccw','선택 다시 하기','linkbtn')}</div></div>`
}
function instant(x,st){
 const choice=st.ox[x.i]
 if(choice==null)return ''
 const ok=choice===x.link.truth
 return `<b>${ok?'맞았어!':'다시 생각해 봐.'}</b> ${esc(x.link.why)}`
}
function textbookTask(x,st){
 const l=x.link
 const prev=x.i>0&&x.g[0]===ep[x.i-1].g[0]&&st.sources[x.i-1]?.trim()
 return `<section class="assignment transfer">
 <h3>${ico('book-open')} 교과서로 이어 읽기 <small>${volumeName} · ${l.page}쪽</small></h3>
 <h4>${esc(l.text)}</h4>
 ${l.fiction?`<p class="fiction">창작 작품 · ${esc(l.fiction)} (만화 속 이야기)</p>`:''}<p>${esc(l.mission)}</p>
 ${references(x)}
 ${prev?`<details class="readrefs"><summary>지난 화에서 찾은 근거</summary><blockquote>${esc(prev)}</blockquote></details>`:''}
 <label for="sourceNote">책에서 찾은 근거와 활동 결과</label>
 <textarea id="sourceNote" rows="3" maxlength="2000" placeholder="낱말, 쪽수, 생각이나 모둠에서 나눈 말을 적어 봐. 이름은 쓰지 않아도 돼.">${esc(st.sources[idx])}</textarea>
 <small id="sourceSave">${project?'시연용 기록 · 학생 수첩과 분리돼요':safe?'이 브라우저에 자동 저장돼요':'현재 창에만 남아요'}</small>
 <div class="concept" role="group" aria-labelledby="oxQuestion"><b>핵심 확인 · OX</b>
 <p id="oxQuestion">${esc(l.statement)}</p><div class="flex">
 ${[true,false].map((v,i)=>btn('ox:'+Number(v),null,i?'X　아니야':'O　맞아',st.ox[idx]===v?'picked':'soft',i?'X 아니야':'O 맞아','aria-pressed="'+(st.ox[idx]===v)+'"')).join('')}</div>
 <p role="status" id="explainOx">${instant(x,st)}</p></div>
 </section>`
}
function detail(){
 const x=ep[idx],st=mode()
 rememberPlace(st,'task')
 return readerHead(x,true)+`<main id="main" class="quest"><div class="skillhead"><small>${unitName}</small></div><div class="flex wrap">${tag(num(idx)+'화 · 탐정 활동','search')}<b>${x.title}</b></div>${season?btn('playback','search','장면 탐정 · 그림 찾기와 말풍선 복원','soft s2detect'):''}${radioPanel()}<div class="quizcard">
 <div class="flex start"><div class="scene">${evidence(x)}${btn('clue','search','단서 살펴보기','soft')}</div><section class="questions"><h2>${x.q}</h2>
 ${repeat(3,j=>`<button class="answer ${st[answerKey(idx)][idx]===j?'chosen':''}" data-a="answer:${j}" aria-pressed="${st[answerKey(idx)][idx]===j}"><b>${j+1}</b>${x.answers[2*j]}</button>`)}</section></div>
 <div id="feedback">${feedback()}</div></div>
 ${textbookTask(x,st)}
 ${drillMarkup()}
 <section class="quizcard"><h3>${ico('pencil-line')} ${third && [3,4,5,10,11].includes(idx)?'발표 카드 만들기':second && idx===12?'안내장 만들기':second && [5,10].includes(idx)?'내 글 완성하기':'내 생각 남기기'}</h3><label for="writing">${x.task}</label>
 ${draftTools(st)}
 <textarea id="writing" placeholder="말로 나눠도 좋아요. 이름이나 개인 정보는 적지 마세요." maxlength="${writingMax}">${esc(st.writing[idx])}</textarea><div class="flex between"><small id="saved">${project?'시연 중 · 기기에 저장하지 않아요':safe?'이 브라우저에 자동 저장돼요':'현재 창에만 남아요'}</small>${btn('sample','lightbulb','예시 보기','linkbtn')}</div>
 ${idx===lastEpisode?'<hr><h3>스스로 확인해요</h3>'+checks.map((c,j)=>`<label class="checkrow"><input type="checkbox" data-self="${j}" ${st.check[j]?'checked':''}>${c}</label>`).join(''):''}
 </section><div class="actions between">${a(rpath(idx,x.ids.length/2-1),ico('arrow-left')+' 만화로','soft')}${btn('finish','check','활동 마치기','primary')}</div></main>`
}
function finish(){
 const x=ep[idx],st=mode()
 if(st[answerKey(idx)][idx]!==x.right){tell(st[answerKey(idx)][idx]==null?'먼저 탐정 질문에서 답을 골라 보세요.':'단서를 다시 읽고 다른 답을 골라 보세요.');$('.questions').scrollIntoView({block:'center'});return}
 st.done[idx]=1;st.read[idx]=1;save()
 let total=count(st.done), next=idx===lastEpisode?ep.find(y=>!st.done[y.i])?.i:idx+1
 modal(project?'수업 활동 완료':total===totalEpisodes?totalEpisodes+'화 모두 해결했어!':num(idx)+'화 활동 완료',`<div class="endcard">${img(idx===lastEpisode?(course?x.ids.at(-1):unit===1?82:83):x.clue)}<h2>${x.skill}</h2><p>${project?'시연 기록은 학생 수첩에 남지 않아요.':total===totalEpisodes?'이제 너만의 결말을 네 컷으로 만들어 볼까?':total+'개의 활동을 마쳤어. 다음 이야기도 만나 보자!'}</p><div class="actions">${a(project?'teach/'+(idx+1):'notes',project?'수업안으로':'사건 수첩','soft')}${!project&&total===totalEpisodes?a('studio','네 컷 만들기 '+ico('arrow-right'),'primary')+(unit<15?'<a class="soft" href="?unit='+(unit+1)+'#home">다음 단원 · 국어 '+volumeOf(unit+1)+' '+labelOf(unit+1)+' · '+series[unit+1].title+'</a>':''):next!=null?a(rpath(next),num(next)+'화 읽기 '+ico('arrow-right'),'primary'):''}</div></div>`)
}
function notes(){
 return page(`<div class="subhead"><div><h1>사건 수첩</h1><p>읽은 이야기와 내가 찾아낸 단서를 모았어.</p></div><div class="flex wrap">${btn('forecast','sparkles','네 컷 예고','primary')}${btn('journal','download','기록 내려받기','soft')}</div></div><div class="stats">${[['book-open','읽은 이야기',count(state.read),'화'],['search','발견한 단서',count(state.clues),'개'],['badge-check','마친 활동',count(state.done),'개']].map(([ic,t,c,u])=>`<div>${ico(ic,23)}<span>${t}</span><strong>${c}<small> / ${totalEpisodes}${u}</small></strong></div>`).join('')}</div>
 <div class="tabs filters">${['모든 기록','발견한 단서','책갈피','내가 쓴 글'].map((t,i)=>btn('tab:'+i,null,t,noteTab===i?'picked':'soft')).join('')}</div>
 <div class="records">${ep.filter(x=>[true,state.clues[x.i],state.book[x.i],state.sources[x.i]?.trim()||state.writing[x.i]?.trim()||state.guesses[x.i]?.trim()||x.ids.some(n=>state.rewrites[n])][noteTab]).map(x=>{
 const i=x.i,found=state.clues[i]
 return `<article class="record"><div class="recordpic">${img(found?x.clue:x.cover)}${bmark(i)}</div><div class="recordbody"><small>${num(i)}화　·　${state.done[i]?'활동 완료':state.read[i]?'읽음':'미완독'}</small><h3>${found?x.clueName:x.title}</h3><p>${found?x.fact:'만화 속 돋보기를 눌러 단서를 수집해 봐.'}</p>
 ${oldAnswer(state,i)?`<small>${esc(oldAnswer(state,i))}</small>`:''}
 ${state.sources[i]?.trim()?`<blockquote><b>${volumeName} ${x.link.page}쪽 · ${esc(x.link.text)}</b><br>${esc(state.sources[i])}</blockquote>`:''}
 ${state.ox[i]!=null?`<p>핵심 확인 · ${state.ox[i]===x.link.truth?'정답':'다시 살펴보기'} · ${esc(x.link.why)}</p>`:''}
 ${state.guesses[i]?`<blockquote>내가 복원한 말풍선 · ${esc(state.guesses[i])}</blockquote>`:''}
 ${state.writing[i]?.trim()?`<blockquote>${esc(state.writing[i])}</blockquote>`:''}${x.ids.filter(n=>state.rewrites[n]).map(n=>`<blockquote>내 말풍선 · ${esc(state.rewrites[n])}</blockquote>`).join('')}
 ${i===lastEpisode&&count(state.check)?'<p>스스로 확인한 내용 '+count(state.check)+' / 3</p>':''}
 <div class="flex">${a('read/'+(i+1)+'/0','만화 읽기','linkbtn')}${a('task/'+(i+1),'탐정 활동 '+ico('chevron-right',15),'linkbtn')}</div></div></article>`
 }).join('')||'<p class="empty">아직 이곳에 모은 기록이 없어요. '+a('home','책장으로 가기','linkbtn')+'</p>'}</div>`)
}
const timings=['5분','10분','15분','10분']
function stagesFor(x){
 if(course)return [['도입','제목을 보고 어떤 사건이 벌어질지 짝과 예상합니다. '+x.q],['만화 읽기',x.fact+' 이 단서를 읽은 뒤 두 친구의 대사를 비교하고 근거를 들어 답을 고릅니다.'],['교과서 활동',x.link.page+'쪽 · '+x.link.text+'　'+x.link.mission],['적용과 나눔',x.task+' 짝과 쓴 글을 바꾸어 읽고 새로 떠오른 생각을 나눕니다.']]
 if(third)return [['도입','이번 장면에서 내가 궁금한 점을 떠올립니다. '+x.q],['만화 읽기',x.clueName+' 장면을 보며 친구들이 서로 다른 생각을 한 까닭을 이야기합니다. '+x.fact],['교과서 활동',x.link.page+'쪽 · '+x.link.text+'　'+x.link.mission],['적용과 나눔',x.task+([5,11].includes(idx)?' 탐정 활동의 1분 타이머로 발표 시간을 가늠합니다.':idx===12?' 1분 관찰 후 말, 글, 그림 중 한 가지로 질문을 나눕니다.':' 짝과 서로의 말을 듣고 궁금한 점을 한 가지씩 묻습니다.')]]
 if(second)return [['도입','그림과 제목을 살펴보고 자기 경험을 떠올립니다. '+x.q],['만화 읽기',x.clueName+' 장면에서 멈추고 두 사람의 생각을 비교합니다. '+x.fact],['교과서 활동',x.link.page+'쪽 · '+x.link.text+'　'+x.link.mission],['쓰기와 나눔',x.task+' 서로의 글에서 가장 생생한 표현을 짚어 줍니다.']];return [['도입','말풍선을 가리고 그림에서 확인한 사실을 한 가지씩 말합니다. '+x.q],['만화 읽기',x.clueName+' 장면에서 멈추고 근거를 묻습니다. '+x.fact],['교과서 활동',x.link.page+'쪽 · '+x.link.text+'　'+x.link.mission],['짝 대화와 정리',x.task+' 서로 답을 듣고 생각이 달라진 부분을 나눕니다.']]}
function teach(){
 const x=ep[idx],g=x.g,minutes=third&&[4,5,9,10,11].includes(idx)?['4분','6분','18분','12분']:second&&[5,10,12].includes(idx)?['5분','5분','22분','8분']:timings
 return page(`<div class="subhead"><div><h1>선생님 모드</h1><p>${volumeName}　·　${label}　${vol.title}　·　${vol.standard}</p></div>${btn('printall','printer','활동지 '+totalEpisodes+'장 인쇄','soft')}</div>
 <div class="lessonnav">${ep.map(y=>a('teach/'+(y.i+1),(y.i+1)+'차시',idx===y.i?'picked':'soft')).join('')}</div>
 <section class="plan"><div class="planintro"><div>${tag((idx+1)+'차시　'+stages[idx])}<h2>${x.title}</h2><p>${mapping(x)}</p>
 <h4>${g[0]===g[1]?'지도서 목표':g[0]+'~'+g[1]+'차시 공통 목표'}</h4><b>${g[4]}</b><h4>이 차시의 활동 초점</h4><b>${x.skill}</b>
 <div class="actions">${a('show/'+(idx+1)+'/0',ico('monitor')+'수업 화면 열기','primary')}${btn('printone','printer','활동지 인쇄','soft')}</div></div>${img(x.cover)}</div>
 <div class="teachbody"><h3>만화에서 교과서로 · ${x.link.page}쪽</h3><p>${esc(x.link.bridge)}</p>${references(x)}<h3>40분 수업 예시</h3>${stagesFor(x).map(([s,v],j)=>`<div class="line"><b>${s}<small>${minutes[j]}</small></b><p>${v}</p></div>`).join('')}
 <details><summary>교사용 발문과 예시 답안</summary><p>${x.q}</p><strong>${x.answers[2*x.right]}</strong><p>${x.answers[x.right*2+1]}</p><hr><b>교과서 연계 발문</b><p>${x.book}</p><p>핵심 확인 · ${esc(x.link.statement)}</p><strong>${x.link.truth?'O':'X'}　${esc(x.link.why)}</strong><hr><p>${x.task}</p><strong>${x.example}</strong></details>
 <div class="assignment"><h3>관찰할 점</h3><p>${x.check}</p><p>지도서 ${vol.assessment}쪽의 단원 평가 예시와 연결할 수 있습니다.</p></div>
 <p class="muted">단원 목표와 차시 범위는 교과서·지도서를 따릅니다. 묶음 안에서의 차시별 역할, 만화, 시간 배분과 발문은 수업용으로 재구성했습니다. 수업 화면에서는 학생의 저장 내용이 표시되지 않습니다.</p></div></section>`)}
function printPages(sel){
 $('#paper').innerHTML=sel.map(x=>`<div class="worksheet"><div class="between flex"><b>내일 네 컷　·　${volumeName}　·　${label}　·　${x.i+1}차시</b>이름 __________________</div><h1>${x.title}</h1><p>${x.skill}　·　교과서 ${x.g[2]}쪽</p><hr>
 <div class="wpic">${evidence(x)}<div><h3>1. 장면을 보고 골라요</h3><p>${x.q}</p>${repeat(3,j=>'<p>○ '+x.answers[j*2]+'</p>')}</div></div>
 <h3>2. 어떤 단서가 있었나요?</h3><p>${unit!==1?'그림이나 대사에서 찾은 단서와 그 답을 고른 까닭을 적어 보세요.':'말, 표정, 행동과 상황 가운데 답을 고른 근거를 적어 보세요.'}</p><div class="ruled"><div></div><div></div></div>
 <h3>3. 교과서 ${x.link.page}쪽 · ${esc(x.link.text)}</h3><p>${esc(x.link.mission)}</p><p>○ / ×　${esc(x.link.statement)}</p><div class="ruled"><div></div><div></div></div>
 <h3>4. 내 생각을 쓰고 짝과 나눠요</h3><p>${x.task}</p><div class="ruled longline"><div></div><div></div><div></div></div>
 <p>${course?course.checks.map(v=>'□ '+v).join('　　'):third?'□ 자료 고른 까닭　　□ 듣는 사람 살피기　　□ 목적에 맞게 질문하기':second?'□ 때가 드러나는 표현　　□ 보고 들은 일과 내 생각　　□ 내 글 다시 읽기':'□ 끝까지 듣기　　□ 마음 헤아리기　　□ 근거를 들어 짐작하기'}</p></div>`).join('')
 Promise.all([document.fonts.ready,...all('#paper img').map(v=>v.decode())]).then(()=>window.print()).catch(()=>tell('인쇄용 그림을 준비하지 못했어요.'))
}
function studio(){
 return page(`<div class="subhead"><div><h1>네 컷 만들기</h1><p>그림을 바꾸고 직접 대사를 써서 또 다른 이야기를 만들어 봐.</p></div>${btn('export','download','PNG로 저장','primary')}</div>
 <div class="studio"><div class="board"><input type="text" maxlength="25" aria-label="작품 제목" id="comicTitle" value="${esc(state.title)}">
 <div class="cells">${state.work.map(({n,t},i)=>`<button class="cell ${i===activeCell?'selected':''}" data-a="cell:${i}" aria-label="${i+1}컷 편집">${img(n)}<b>${i+1}</b><span>${esc(t)||'대사를 넣어 봐!'}</span></button>`).join('')}</div></div>
 <div class="editbox"><h3>${activeCell+1}번째 컷 꾸미기</h3><textarea maxlength="52" id="editor" aria-label="대사" placeholder="이 컷에서 누가 무슨 말을 할까?">${esc(state.work[activeCell].t)}</textarea>
 <div class="between flex">${btn('useorig','message-circle','원래 대사','linkbtn')}${btn('swap','repeat-2','다음 컷과 교환','linkbtn')}</div><hr><div class="between flex"><b>장면 고르기</b><select aria-label="화 선택" id="gallery">${ep.map(x=>`<option value="${x.i}" ${x.i===galleryPage?'selected':''}>${num(x.i)}화 · ${x.title}</option>`).join('')}</select></div>
 <div class="picks">${ep[galleryPage].ids.map(n=>`<button data-a="pick:${n}" class="${state.work[activeCell].n===n?'selected':''}" aria-label="${esc(panels[n-1][3])}">${img(n)}</button>`).join('')}</div><p class="muted">그림을 고르면 선택한 컷만 바뀌어요. ${panels.length}개 장면을 자유롭게 섞어 보세요.</p></div></div>`)}
function download(name,blob){
 let url=URL.createObjectURL(blob),el=document.createElement('a');el.download=name;el.href=url;document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function exportComic(){
 const c=document.createElement('canvas');c.width=1200;c.height=1430;const ctx=c.getContext('2d')
 const ims=await Promise.all(state.work.map(async({n})=>{let el=new Image;el.src=art(n);await el.decode();return el}))
 await document.fonts.ready
 function rect(x,y,w,h,bg){ctx.fillStyle=bg;ctx.fillRect(x,y,w,h)}
 const ink='#141f43'
 rect(0,0,1200,1430,'#faf8ed');ctx.textAlign='center';ctx.fillStyle=ink;ctx.font='58px Jua, sans-serif';ctx.fillText(state.title||'내일 네 컷',600,92,1080)
 for(let i=0;i<4;i++){
  let x=46+(i%2)*565,y=143+Math.floor(i/2)*607
  rect(x-4,y-4,548,590,ink);rect(x,y,540,582,'#fff')
  ctx.drawImage(ims[i],x,y,540,405)
  const t=state.work[i].t;ctx.font='bold 29px Pre, sans-serif';ctx.fillStyle=ink
  let lines=[''];for(let k of t){if(k==='\n'||ctx.measureText(lines.at(-1)+k).width>485)lines.push('');if(k!=='\n')lines[lines.length-1]+=k}
  lines=lines.filter(l=>l.trim());let gap=Math.min(36,145/Math.max(1,lines.length));ctx.font='bold '+Math.min(29,gap*.85)+'px Pre, sans-serif'
  lines.forEach((s,j)=>ctx.fillText(s,x+270,y+502+(j-(lines.length-1)/2)*gap,495))
 }
 ctx.fillStyle=ink;ctx.font='24px Jua, sans-serif';ctx.fillText('내일 네 컷     ✦     '+unitName+' · '+vol.title,600,1391)
 c.toBlob(b=>b?download('내일네컷_'+unitName+'_나의만화.png',b):tell('다시 저장해 보세요.'),'image/png')
}


let speaking=false,speechToken=0
function speechIcon(on){const b=$('[data-a="speech"]');if(!b)return;b.innerHTML=ico(on?'square-stop':'volume-2')+'<span>'+(on?'멈추기':'읽어 주기')+'</span>';b.setAttribute('aria-label',on?'멈추기':'읽어 주기')}
function stopSpeech(){speechToken++;if(speaking)window.speechSynthesis?.cancel();speaking=false;speechIcon(false);all('.speaking').forEach(q=>q.classList.remove('speaking'))}
function speak(){
 if(speaking){stopSpeech();return}
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){tell('이 기기에서는 음성 읽기를 지원하지 않아요.');return}
 const seq=all('.frame, .trail').filter(el=>el.querySelector('.bubble p')||el.matches('.trail'))
 if(!seq.length){tell('대사를 먼저 열어 주세요.');return}
 const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ko')&&v.localService)
 if(!voice){tell('기기에 한국어 읽기 음성이 필요해요.');return}
 const token=++speechToken;let j=0;speaking=true;speechIcon(true)
 function one(){
 if(token!==speechToken)return
 if(j===seq.length){stopSpeech();return}
 let el=seq[j++],who=el.matches('.trail')?'말랑':panels[+el.dataset.n-1][0],u=new SpeechSynthesisUtterance(el.querySelector('.bubble p, .trail p').textContent||[panels[+el.dataset.n-1][2],panels[+el.dataset.n-1][3]].filter(Boolean).join('. '))
 u.lang='ko-KR';if(voice)u.voice=voice;u.rate=.96;u.pitch=({도윤:1.08,서아:1.18,말랑:1.42,하람:1,유나:1.22,하준:.93})[who]||1
 el.classList.add('speaking');if(scrollMode())el.scrollIntoView({block:'center',behavior:'smooth'})
 u.onend=()=>{el.classList.remove('speaking');one()}
 u.onerror=()=>{if(token===speechToken){stopSpeech();tell('한국어 음성을 재생할 수 없어요. 기기 음성 설정을 확인하세요.')}};speechSynthesis.speak(u)
 }
 one()
}
function changePage(next){
 let length=ep[idx].ids.length/2
 if(next&&(scrollMode()||step+1>=length)){mode().read[idx]=1;save();go(tpath());return}
 if(!next&&(scrollMode()||!step)){jump();return}
 go(rpath(idx,step+(next?1:-1)))
}
function refresh(preserve=true){
 let y=scrollY
 stopSpeech();document.documentElement.style.setProperty('--fs',[1,1.2,1.42][state.large])
 const rdr=['show','read'].includes(route),fn={intro:welcome,friends:friendsPage,home,read,show:read,task:detail,practice:detail,notes,teach,studio}[route]||home
 applyPageInfo()
 $('#app').innerHTML=fn()
 const current=$('nav .current')
 if(current)current.setAttribute('aria-current','page')
 document.body.classList.toggle('reading',rdr||project||route==='task')
 if(preserve)window.scrollTo(0,y)
}
function render(){
 if(dlg.open)dlg.close()
 let [where,j,k]=location.hash.slice(1).split('/')
 route=['intro','friends','home','read','task','notes','studio','teach','show','practice'].includes(where)?where:landingRoute()
 project=route==='show'||route==='practice'
 let nextId=Math.max(0,Math.min(lastEpisode,(parseInt(j)||1)-1))
 if(idx!==nextId||!['show','read'].includes(route)){hidden=false;revealed.clear()}
 idx=nextId;step=Math.max(0,parseInt(k)||0)
 refresh(false);window.scrollTo(0,0)
 if(['read','show'].includes(route)&&scrollMode()&&step>0){let target=all('.frame')[2*step];if(target)target.scrollIntoView({block:'start'})}
}
function restore(input){
 const st=fresh();if(!input||input.version!==1||(input.unit??1)!==unit||!input.data)throw Error()
 const d=currentLayout(input.data)
 for(let i=0;i<totalEpisodes;i++){
 for(let k of ['read','clues','book','done'])if(d[k]?.[i])st[k][i]=1
 const p=d.page?.[i],q=d.choices?.[i]
 if(p==='task'||Number.isInteger(p)&&p>=0&&p<ep[i].ids.length/2)st.page[i]=p
 if([0,1,2].includes(q))st.choices[i]=q
 if([0,1,2].includes(d.revised?.[i]))st.revised[i]=d.revised[i]
 if(typeof d.ox?.[i]==='boolean')st.ox[i]=d.ox[i]
 if(typeof d.guesses?.[i]==='string')st.guesses[i]=d.guesses[i].slice(0,90)
 if(typeof d.sources?.[i]==='string')st.sources[i]=d.sources[i].slice(0,2000)
 if(typeof d.writing?.[i]==='string')st.writing[i]=d.writing[i].slice(0,writingMax)
 }
 for(let n=1;n<=panels.length;n++)if(typeof d.rewrites?.[n]==='string')st.rewrites[n]=d.rewrites[n].slice(0,90)
 for(let j=0;j<3;j++)if(d.check?.[j])st.check[j]=1
 if(Number.isInteger(d.last)&&ep[d.last])st.last=d.last
 if(typeof d.lastLine==='string')st.lastLine=d.lastLine.slice(0,52)
 if(typeof d.title==='string')st.title=d.title.slice(0,25)
 if(Array.isArray(d.work)&&d.work.length===4&&d.work.every(w=>Number.isInteger(w.n)&&w.n>0&&w.n<=panels.length&&typeof w.t==='string'))st.work=d.work.map(w=>({n:w.n,t:w.t.slice(0,52)}))
 if(['auto','pair','scroll'].includes(d.style))st.style=d.style
 if([0,1,2].includes(d.large))st.large=d.large
 return st
}
let pending
document.addEventListener('input',ev=>{
 const t=ev.target
 if(t.id==='guess'){mode().guesses[idx]=t.value;if(!project)save()}
 if(t.id==='myLast'){mode().lastLine=t.value;if(!project)save()}
 if(t.id==='sourceNote'){
  mode().sources[idx]=t.value
  if(!project){save();$('#sourceSave').textContent=(safe?'저장됨':'현재 창에만 남아요')+' · '+t.value.length+' / 2000'}
 }
 if(t.id==='writing'){mode().writing[idx]=t.value;save();if(!project&&safe)$('#saved').textContent='저장됨 · '+t.value.length+' / '+writingMax}
 if(t.id==='comicTitle'){state.title=t.value;save()}
 if(t.id==='editor'){state.work[activeCell].t=t.value;$('.cell.selected span').textContent=t.value||'대사를 넣어 봐!';save()}
})
document.addEventListener('change',async ev=>{
 const t=ev.target
 if(t.dataset.self!=null){mode().check[t.dataset.self]=t.checked;save()}
 if(t.id==='gallery'){galleryPage=+t.value;refresh()}
 if(t.id==='importFile'&&t.files.length){
 try{if(t.files[0].size>1000000)throw Error();pending=restore(JSON.parse(await t.files[0].text()))
 modal('기록 불러오기','<p>이 단원의 현재 기록을 파일의 기록으로 바꿀까요?</p><div class="actions">'+btn('close',null,'취소')+btn('restore',null,'불러오기','primary')+'</div>')}
 catch{tell(unitName+'에서 저장한 기록 파일인지 확인하세요.')}
 }
})
document.addEventListener('click',async ev=>{
 const anchor=ev.target.closest('a');if(anchor){if(anchor.hasAttribute('download'))return;if(anchor.hash==='#main'){ev.preventDefault();$('#main')?.setAttribute('tabindex','-1');$('#main')?.focus();return;}if(dlg.open)dlg.close();if(anchor.search===location.search&&anchor.hash===location.hash&&anchor.hash!=='#main'){ev.preventDefault();render()}return}
 const el=ev.target.closest('[data-a]');if(!el)return
 const [act,arg]=el.dataset.a.split(':'),i=Number(arg),x=ep[idx],s=mode()
 if(act!=='speech')stopSpeech()
 switch(act){
 case 'writers':case 'offcut':sideRoom(act==='writers');break
 case 'fork':{
  const area=$('#otherPath');area.innerHTML='<strong>또 하나의 결말</strong><p>'+esc(i?season.other:season.then)+'</p>'
  all('.fork button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
  area.scrollIntoView({block:'nearest'});break
 }
 case 'playback':detective();break
 case 'spot':{
  const good=i===x.pick
  $('.detailSpot')?.remove();detailSpot(i,good)
  for(const b of all('[data-a^="spot:"]'))b.setAttribute('aria-pressed',String(b===el))
  $('#spotStatus').textContent=good?'찾았다! '+panels[i-1][3]+'. 앞뒤 컷에서는 무엇이 달라졌어?':'다시 살펴봐. 지금 고른 그림은 “'+panels[i-1][3]+'”이야.'
  break
 }
 case 'sortShot':{
  const items=all('.order .shot'),chosen=items.filter(b=>b.disabled).length
  el.disabled=true;el.dataset.where=x.ids.indexOf(i);el.dataset.turn=chosen+1;el.querySelector('b').textContent=(chosen+1)+'번째'
  const list=items.filter(b=>b.disabled).sort((a,b)=>a.dataset.turn-b.dataset.turn)
  const ok=list.every((b,k)=>!k||+b.dataset.where>+list[k-1].dataset.where)
  $('#sortStatus').textContent=chosen<2?(chosen+1)+'장 골랐어. 이어지는 장면을 찾아봐.':ok?'순서가 맞아! 그 사이에 무슨 일이 있었지?':'다시 놓기를 눌러 봐. 어떤 일이 먼저 일어났을까?'
  break
 }
 case 'sortReset':all('.order .shot').forEach((b,j)=>{b.disabled=false;b.querySelector('b').textContent=j+1});$('#sortStatus').textContent='';break
 case 'seeLine':$('#lineStatus').textContent=panels[x.line-1][0]+'의 말 “'+panels[x.line-1][1]+'”';break
 case 'lastPreview':case 'sendLast':{
  const line=s.lastLine.trim()
  if(!line){tell('마지막 말풍선에 네 말을 써 줘.');$('#myLast').focus();break}
  if(act==='lastPreview')modal('네가 그린 내일','<figure class="yourEnd">'+img(x.ids.at(-1))+'<figcaption>'+esc(line)+'</figcaption></figure>')
  else if(!project)modal('네 컷 만들기에 담기','<p>지금 만드는 만화 네 칸과 제목을 이번 결말로 바꿀까요? 기존 만화를 간직하려면 먼저 그림으로 저장하세요.</p><div class="actions">'+btn('export','download','기존 만화 저장')+btn('close',null,'취소')+btn('putLast','check','바꾸기','primary')+'</div>')
  break
 }
 case 'putLast':if(!project&&unit===15&&idx===lastEpisode&&s.lastLine.trim()){s.work=[x.originalIds[3],x.originalIds[7],x.originalIds[9],x.ids.at(-1)].map((n,j)=>({n,t:j===3?s.lastLine:panels[n-1][1].slice(0,52)}));s.title='내가 그리는 내일';activeCell=3;galleryPage=idx;save();dlg.close();go('studio')}break
 case 'about':modal('작품 정보',`<div class="padded"><h3>내일 네 컷 · ${bookTitle}</h3><p>2022 개정 초등 ${unitName}에 맞춘 창작 만화 ${totalEpisodes}화, ${panels.length}컷입니다. 표지와 삽화에는 이미지 생성 도구를 활용했습니다.</p><p>교육부 국정 『${volumeName}』 ${vol.source}을 참고했습니다. 교과서 지문과 듣기 원본은 수업용 도서에서 열어 주세요.</p><p>목소리는 기기의 한국어 음성 합성 기능을 사용합니다. 기기와 설치한 음성에 따라 발음이 다를 수 있습니다. ${course?'만화 속 작품과 사건, 수치, 안내문은 수업을 위해 지은 예시입니다. 한 차시마다 여섯 컷, 마지막 차시는 열두 컷입니다. 단서 수첩은 돋보기를 눌러 펼쳐 보세요.':third?'별빛반 설문 수치와 숲속 이야기는 창작 예시입니다. 발표와 관찰 타이머는 녹음하지 않습니다.':second?'별섬은 이야기 속 가상 장소입니다. 안내장 활동은 내가 다녀온 실제 장소로 해 보세요.':'소리의 길이는 69쪽 발음 기호와 선생님의 시범으로 확인하세요.'}</p><details><summary>글꼴 및 아이콘 이용 허락</summary><pre>${esc(licenses)}</pre></details></div>`);break
 case 'close':dlg.close();break
 case 'settings':settings();break
 case 'saveart':saveArt(arg==='all');break
 case 'mark':state.book[i]=!state.book[i];save();tell(state.book[i]?'사건 수첩에 책갈피를 꽂았어요.':'책갈피를 뺐어요.');refresh();break
 case 'grid':case 'list':state.list=act==='list';save();refresh();break
 case 'theme':setPortalTheme(arg);refresh();settings();break
 case 'style':state.style=arg;save();refresh();settings();break
 case 'font':state.large=i;save();refresh();settings();break
 case 'bigger':state.large=(state.large+1)%3;save();refresh();tell(['보통 글자','큰 글자','더 큰 글자'][state.large]);break
 case 'jump':jump();break
 case 'lesson':lesson();break
 case 'prev':case 'next':changePage(act==='next');break
 case 'page':go(rpath(idx,i));break
 case 'zoom':modal(panels[i-1][3],`<div class="bigpic">${img(i)}</div>`,'wide');break
 case 'clue':clue();break
 case 'pov':pov(i);break
 case 'forecast':timeCard();break
 case 'edit':edit(i);break
 case 'original':case 'apply':{const text=$('#custom').value.trim();if(act==='apply'&&!text){tell('새 대사를 먼저 적어 주세요.');return}if(act==='apply')s.rewrites[editId]=text;else delete s.rewrites[editId];revealed.add(editId);save();dlg.close();refresh();break}
 case 'hide':hidden=!hidden;revealed.clear();refresh();break
 case 'reveal':revealed.add(i);refresh();break
 case 'speech':speak();break
 case 'full':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('이 브라우저에서는 전체 화면을 지원하지 않아요.')}break
 case 'answer':case 'retry':if(act==='retry')delete s[answerKey(idx)][idx];else s[answerKey(idx)][idx]=i;save();refresh();if(act==='answer')$('#feedback').scrollIntoView({block:'nearest',behavior:'smooth'});else $('.questions').scrollIntoView({block:'nearest'});break
 case 'reuse':appendDraft(s.writing[i-1]||'');break
 case 'minute':openMinute();break
 case 'ox':
  s.ox[idx]=!!i
  if(!project)save()
  for(const b of all('.concept button')){
   b.className=b===el?'picked':'soft'
   b.setAttribute('aria-pressed',String(b===el))
  }
  $('#explainOx').innerHTML=instant(x,s)
  break
 case 'drill':answerDrill(i,el);break
 case 'outline':appendDraft(guideForms[idx]);break
 case 'manuscript':printDraft();break
 case 'sample':modal('생각을 여는 예시',`<div class="padded"><p>${x.task}</p><blockquote>${x.example}</blockquote><p>다른 생각도 좋아요. 그렇게 생각한 까닭을 함께 말해 보세요.</p></div>`);break
 case 'finish':finish();break
 case 'tab':noteTab=i;refresh();break
 case 'cell':activeCell=i;galleryPage=ep.findIndex(x=>x.ids.includes(state.work[i].n));refresh();if(innerWidth<721)$('.editbox').scrollIntoView({block:'center'});break
 case 'pick':state.work[activeCell].n=i;save();refresh();break
 case 'useorig':{let v=state.work[activeCell];v.t=(state.rewrites[v.n]||panels[v.n-1][1]).slice(0,52);save();refresh();break}
 case 'swap':{let k=(activeCell+1)%4;[state.work[k],state.work[activeCell]]=[state.work[activeCell],state.work[k]];activeCell=k;save();refresh();break}
 case 'export':exportComic().catch(()=>tell(location.protocol==='file:'?'PNG 저장에는 오프라인 통합본이나 공개 웹앱을 사용해 주세요.':'그림을 불러온 뒤 다시 시도하세요.'));break
 case 'printone':case 'printall':printPages(act==='printone'?[x]:ep);break
 case 'backup':download('내일네컷_'+unitName+'_기록.json',new Blob([JSON.stringify({version:1,unit,data:state})],{type:'application/json'}));break
 case 'import':$('#importFile').click();break
 case 'clearprompt':modal('기록 지우기',`<p>${label}의 활동 기록, 내가 쓴 글과 만든 만화가 이 브라우저에서 사라져요. 지우기 전에 파일로 저장할 수 있어요.</p><div class="actions">${btn('backup','download','기록 저장')}${btn('close',null,'취소')}${btn('delete',null,'모두 지우기','danger')}</div>`);break
 case 'restore':case 'delete':state=act==='restore'?pending:fresh();pending=null;save();dlg.close();noteTab=0;go('home');break
 case 'journal':{
 const notes=ep.map(y=>[num(y.i)+'화 '+y.title,state.clues[y.i]?y.fact:'',oldAnswer(state,y.i),
 volumeName+' '+y.link.page+'쪽 · '+y.link.text,y.link.mission,state.sources[y.i]||'',
 state.ox[y.i]!=null?'OX · '+y.link.statement+' → '+(state.ox[y.i]?'O':'X')+' ('+(state.ox[y.i]===y.link.truth?'정답':'다시 살펴보기')+') '+y.link.why:'',
 y.task,state.writing[y.i]||'',state.guesses[y.i]?'내가 복원한 말풍선 · '+state.guesses[y.i]:'',unit===15&&y.i===lastEpisode?state.lastLine:'',...y.ids.filter(n=>state.rewrites[n]).map(n=>(y.ids.indexOf(n)+1)+'컷 '+state.rewrites[n])].filter(Boolean).join('\n')).join('\n\n')
 download('내일네컷_'+unitName+'_사건수첩.txt',new Blob(['\ufeff'+notes],{type:'text/plain;charset=utf-8'}));break}
 }
})
dlg.addEventListener('click',e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom))dlg.close()})
document.addEventListener('keydown',e=>{
 if(dlg.open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!['read','show'].includes(route))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();changePage(e.key==='ArrowRight')}
})
matchMedia('(max-width:720px)').addEventListener('change',()=>{if(['read','show'].includes(route))refresh()})
if('speechSynthesis'in window)window.speechSynthesis.getVoices()
window.addEventListener('hashchange',render)
window.addEventListener('pagehide',stopSpeech)
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{})
window.addEventListener('afterprint',()=>$('#paper').replaceChildren())
render()
