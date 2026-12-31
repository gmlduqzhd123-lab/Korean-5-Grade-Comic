// 2.0 · 이전 대사와 학생 작품에 사용된 그림 번호는 그대로 두고 읽는 순서에만 새 컷을 끼운다.
const season=(()=>{
 const book=seasonBooks[unit],frames={},original=panels.length,oldPages=[],names={도:'도윤',서:'서아',람:'하람',유:'유나',준:'하준',말:'말랑',밖:'그때',친:'친구',선:'선생님',은:'은솔',사:'사서',동:'동생',할:'할머니',해:'해설',점:'상인',편:'편지',고:'고양이',기:'기록'}
 if(!book)return null
 const [title,extra,one,then,two,other,side,prose,note,ink,glow]=book.info
 document.documentElement.style.setProperty('--story',ink)
 document.documentElement.style.setProperty('--sun',glow)
 document.documentElement.classList.add('season')
 function rewrite(n,line){
  if(line&&n)panels[n-1]=[names[line[0]]||'그때',line.slice(1),...panels[n-1].slice(2)]
 }
 for(const x of ep){
  const old=x.ids.slice(),rows=book.new[x.i],ids=[]
  x.originalIds=old
  for(let j=0;j<=old.length;j++){
   if(j>0)ids.push(old[j-1])
   for(const [k,[at,who,t,fx,alt]]of rows.entries())if(at===j){
    const key=(x.i+1)+'-', layout=book.split.includes(key+(k+1))?'leftShot':book.split.includes(key+k)?'rightShot':book.tall.includes(key+(k+1))?'tallShot':''
    const n=panels.push([who,t,fx,alt]);frames[n]={silent:!t,alt,layout};ids.push(n)
   }
  }
  if(course)rewrite(x.clue,book.clues[x.i])
  for(const [at,line]of Object.entries(book.edits[x.i+1]||{}))rewrite(old[Number(at)-1],line)
  x.ids=ids
  oldPages.push(old.filter((n,j)=>j%2===0).map((n,k)=>k?Math.floor(ids.indexOf(n)/2):0))
  const challenge=book.seek?.[x.i]
  x.hint=challenge?.[1]
  x.pick=ids.filter(n=>frames[n])[challenge?.[0]-1]||ids.find(n=>frames[n]?.silent&&!panels[n-1][2])||ids.find(n=>frames[n]?.silent)||x.cover
  x.line=ids.filter(n=>frames[n])[book.respond[x.i]-1]
 }
 return {inside:book.inside,title,extra,one,then,two,other,side,prose,note,ink,glow,original,frames,oldPages}
})()
function seasonBar(){
 if(!season)return ''
 return `<nav class="s2band" aria-label="작품 더 보기"><div><small>내일 네 컷 2.0　·　우리가 그리는 내일</small><strong>${esc(season.title)}</strong></div><div>${btn("writers","book-open","작가의 방","soft")}${btn("offcut","sparkles","외전","soft")}</div></nav>`
}
function seasonClass(n){
 const f=season?.frames[n]
 if(!f)return ''
 const s=f.alt
 return ['added',f.layout,f.silent&&!mode().rewrites[n]?'quiet':'',/회상|기억 속|어릴 적|오래된 사진/.test(s)?'past':'',/익살|우스|우당탕|웃음|개그/.test(s)?'gag':'',/하늘|전경|바다|멀리|강물|강당|우주|위에서 내려다/.test(s)?'sweep':'',/창문|그림자|한 줄|빗줄기|계단|길게|길을 따라|빛줄기/.test(s)?'ribbon':''].join(' ')
}
function seasonFoot(x){
 if(!season)return ''
 const last=idx===lastEpisode
 return `<section class="s2foot"><div><small>${num(idx)}화　·　${esc(x.title)}</small><h3>${last?"이야기 너머":"장면 속으로"}</h3></div><div>${btn("playback","search","장면 탐정","soft")}${last?btn("offcut","sparkles","외전 읽기","soft"):a(rpath(idx+1),num(idx+1)+"화 계속 읽기 "+ico("chevron-right",16),"soft")}</div></section>`+
 (unit===15&&last?lastPanel():'')
}
function lastPanel(){
 return `<section class="lastPanel"><small>오후 3시 33분</small><h2>네 번째 칸의 주인</h2><p>말랑이가 별을 건넸어. 네가 들려줄 첫마디는 뭐야?</p><label for="myLast">내일의 마지막 말풍선</label><textarea id="myLast" rows="2" maxlength="52" placeholder="이름과 개인 정보는 적지 마세요.">${esc(mode().lastLine)}</textarea><div class="flex wrap">${btn("lastPreview","sparkles","결말 보기","gold")}${!project?btn("sendLast","panels-top-left","네 컷 만들기에 담기","soft"):""}</div></section>`
}
function sideRoom(writer){
 const x=ep.at(-1),s=season
 if(writer){
  modal('작가의 방',`<div class="sideStory"><small>그림과 이야기　·　${esc(bookTitle)}</small><h3>${esc(s.extra)}</h3><div class="pairart">${img(ep[0].pick)}${img(x.pick)}</div><p>${esc(s.note)}</p><p>대사를 가리고 표정이나 손이 향한 곳을 찾아봐. 처음 떠올린 이유가 마지막에도 같을까?</p><details><summary>다 읽은 뒤 펼치는 이야기</summary><p>${esc(s.inside)}</p></details><div class="actions">${btn("offcut","sparkles","외전과 다른 결말","primary")}</div></div>`,'wide')
 }else{
  modal('외전 · '+s.side,`<div class="sideStory"><small>본편을 읽고 난 뒤의 짧은 이야기</small>${img(x.ids.findLast(n=>season.frames[n]))}<p>${esc(s.prose)}</p><h3>네가 한 가지를 바꿀 수 있다면?</h3><div class="fork">${[s.one,s.two].map((v,j)=>btn("fork:"+j,"",v,"soft")).join("")}</div><div id="otherPath" aria-live="polite"></div></div>`,'wide')
 }
}
function detective(){
 const x=ep[idx],i=idx,st=mode(),a=x.ids.slice()
 const start=(i*2+unit+1)%3,indices=[x.pick,a.find(n=>n!==x.pick&&n!==x.line),a.findLast(n=>n!==x.pick&&n!==x.line)]
 const trio=[...indices.slice(start),...indices.slice(0,start)]
 const cards=(list,act)=>list.map((n,j)=>`<button class="shot" type="button" data-a="${act}:${n}" aria-label="${j+1}번 그림 · ${esc(panels[n-1][3])}">${img(n)}<b>${j+1}</b></button>`).join('')
 const options=a.filter(n=>n!==x.pick&&n!==x.line),sorted=[options[0],options[Math.floor(options.length/2)],options.at(-1)]
 const mix=i%2?[sorted[1],sorted[2],sorted[0]]:[sorted[2],sorted[0],sorted[1]]
 const shot=x.line,scene=panels[shot-1],prev=a[a.indexOf(shot)-1]
 modal('장면 탐정 · '+x.title,`<div class="playback"><h3>① 숨은 단서 찾기</h3><p>${esc(x.hint||panels[x.pick-1][3])}</p><div class="shots">${cards(trio,"spot")}</div><div class="pfeed" role="status" id="spotStatus"></div>
 <h3>② 사건 순서 맞추기</h3><p>만화에 나온 순서로 그림 세 장을 눌러 봐.</p><div class="shots order">${cards(mix,"sortShot")}</div><div class="pfeed" role="status" id="sortStatus"></div>${btn("sortReset","undo-2","다시 놓기","linkbtn")}
 <h3>③ 사라진 말풍선</h3><p><strong>결정의 순간</strong>　네가 이 장면의 주인공이라면 어떤 말을 꺼낼래? 이 말을 들은 사람의 표정도 상상해 봐.</p>${prev?'<details class="leadIn"><summary>바로 앞 장면 다시 보기</summary>'+img(prev)+'<p>'+esc(panels[prev-1][1]?[panels[prev-1][0],panels[prev-1][1]].join('　'):panels[prev-1][3])+'</p></details>':''}<div class="lineEdit">${img(shot)}<div><label for="guess">${esc(scene[0])}의 입장이 되어 말해 봐.</label><textarea id="guess" rows="2" maxlength="90" placeholder="내가 떠올린 한마디">${esc(st.guesses[i])}</textarea>${btn("seeLine","message-circle","원래 대사와 비교","soft")}</div></div><div id="lineStatus" role="status"></div>
 <div class="actions">${btn("offcut","sparkles","다른 결말 고르기","soft")}${btn("close","check","돌아가기","primary")}</div></div>`,'wide')
}

function detailSpot(n,correct){
 const status=$('#spotStatus')
 const area=document.createElement('div')
 area.className='detailSpot'
 area.innerHTML='<p id="markTip">'+(correct?'그림에서 단서를 짚고 친구에게 설명해 봐.':'큰 그림에서 확인하고 다시 골라 봐.')+'</p><button type="button" class="pinScene" aria-label="그림 위 단서 표시" aria-describedby="markTip">'+img(n)+'<span hidden></span></button>'
 status.after(area)
 const canvas=area.querySelector('button'),pin=area.querySelector('span')
 let left=50,top=50
 function mark(x,y){
  left=Math.min(98,Math.max(2,x));top=Math.min(98,Math.max(2,y))
  pin.hidden=false;pin.style.left=left+'%';pin.style.top=top+'%'
  canvas.setAttribute('aria-label','그림 위 표시 · 왼쪽에서 '+Math.round(left)+'%, 위에서 '+Math.round(top)+'%')
 }
 canvas.addEventListener('click',e=>{
  const r=canvas.getBoundingClientRect()
  if(!e.detail){if(pin.hidden)mark(left,top);else{pin.hidden=true;canvas.setAttribute('aria-label','그림 위 단서 표시')}return}
  mark((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)
 })
 canvas.addEventListener('keydown',e=>{
  const [x,y]=({ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]})[e.key]||[]
  if(x!=null){e.preventDefault();e.stopPropagation();mark(left+x,top+y)}
 })
 const keys=document.createElement('small')
 keys.textContent='그림을 누르거나 방향키로 표시를 옮겨 봐. 엔터 키를 누르면 표시가 생기거나 사라져.'
 area.append(keys)
}