'use strict'
// 3단원에서 사용할 발표 준비 카드와 추가 연습
const broadcastForms={
 1:'발표 주제\n\n누구에게, 무엇을 알려 줄까?\n\n어디에서 무엇을 찾을까?\n',
 3:'발표 제목\n\n처음 · 어떤 질문으로 시작할까?\n\n가운데 · 설명할 내용과 자료, 조사 방법\n\n끝 · 꼭 기억할 한마디\n',
 4:'자료 이름\n\n출처와 확인한 날\n\n발표에 쓸 내용 한 문장\n\n강조할 부분과 이유\n',
 5:'발표 제목\n\n처음 · 듣는 사람과 눈 맞추기\n\n가운데 · 자료를 보여 줄 때 할 말\n\n끝 · 질문 받기\n\n짝의 의견과 고칠 점\n',
 6:'들은 의견\n\n의도를 알고 싶어서 묻는 말\n\n뜻을 확인하려고 묻는 말\n\n다른 방법이나 정보를 찾는 질문\n',
 7:'발표에서 들은 말\n\n궁금한 대상과 상황\n\n내 질문과 질문의 목적\n',
 8:'인물 이름\n\n글에서 찾은 행동\n\n앞으로 확인하고 싶은 질문\n',
 9:'사건 세 가지를 시간 순서대로\n\n인물에게 묻는 말\n\n내가 그 인물이라면 할 대답과 근거\n\n나의 소원\n',
 10:'조사할 질문\n\n발표를 들을 사람과 목적\n\n조사에 쓴 자료와 출처 두 곳\n\n선택한 자료와 이유\n\n조사 결과와 확인하지 못한 점\n',
 11:'발표 제목\n\n처음 · 들을 사람에게 던질 질문\n\n가운데 · 설명과 보여 줄 자료, 출처\n\n끝 · 조사 결과\n\n친구의 발표에서 들은 점\n\n나눈 질문과 답\n',
 12:'발표에 쓴 자료와 고른 까닭\n\n질문의 목적\n\n모두가 참여하도록 바꿀 말\n'
}
const radioDrills={
 3:['자료 감독의 선택','설명에 가장 잘 어울리는 자료를 골라 봐.',[
  ['풍경을 달아 둔 나무까지 가는 길',['약도','소리 녹음','투표 결과표'],0,'출발점과 가는 방향을 한눈에 보여 줄 수 있어.'],
  ['바람에 따라 움직이는 꼬리표',['시간표','영상','정지 사진 한 장'],1,'움직임이 어떻게 달라지는지 연속해서 볼 수 있어.'],
  ['각 소리를 고른 친구 수 비교',['나무 사진','인터뷰 녹음','막대그래프'],2,'막대의 길이를 보며 수의 크기를 비교할 수 있어.']
 ]],
 7:['질문에 이름표 붙이기','세 친구는 각각 무엇을 알고 싶을까?',[
  ['“왜 방송 시간을 더 늘리자고 했어?”',['뜻 확인','다른 방법','제안한 의도'],2,'그 의견을 낸 까닭을 물었어.'],
  ['“마지막이란 아침 방송이 끝나기 직전이라는 뜻인가요?”',['뜻 확인','새로운 정보','제안한 의도'],0,'상대가 한 말을 바르게 이해했는지 확인하고 있어.'],
  ['“쪽지 말고도 질문을 받을 방법이 있을까?”',['뜻 확인','다른 방법','제안한 의도'],1,'다른 방법, 곧 대안을 찾으려는 질문이야.']
 ]],
 10:['읽은 일과 짐작한 마음','다람쥐 이야기에서 근거를 찾아 봐.',[
  ['가장 먼저 일어난 일은?',['토끼를 만남','도토리에 소원을 빎','가족을 찾아 줌'],1,'처음에는 큰 목소리를 갖고 싶었어.'],
  ['다람쥐가 이야기를 들으려고 한 행동은?',['귀를 막았다','멀리 달렸다','입을 막고 기다렸다'],2,'자기가 말하던 것을 멈추었지.'],
  ['토끼의 입장에서 답한 문장은?',['어디서부터 세어야 할지 몰랐어요.','나는 길잡이였어요.','내 목도리를 잡아당겼어요.'],0,'토끼는 두 번째 나무가 어디 있는지도 몰랐어.']
 ]],
 13:['방송 원고 다시 읽기','상황을 살피고 상대를 존중하는 표현을 골라 봐.',[
  ['가족처럼 함께 지내는 고양이를 소개한다면?',['반려동물','장식품'],0,'함께 지내는 동무라는 뜻을 담았어.'],
  ['여러 회사가 서로 도와 방송 장비를 만들었다면?',['우리보다 아래인 회사','협력 업체'],1,'힘을 합쳐 도운 관계를 드러냈어.'],
  ['질문이 생각나지 않는 친구에게 할 말은?',['너만 늦잖아.','생각한 뒤에 써도 돼.'],1,'각자의 속도로 참여할 기회를 줘.']
 ]]
}
function radioPanel(){
 if(!third)return ''
 const chart=idx===11?`<figure class="poll"><figcaption><strong>어떤 소리가 궁금한가요?</strong><small>별빛반 20명 · 한 사람당 한 표</small></figcaption>
 ${[['풍경',9],['공',7],['연필깎이',4]].map(([name,n])=>`<div><b>${name}</b><span><i style="width:${n*10}%"></i></span><strong>${n}명</strong></div>`).join('')}
 <small>만화 속 별빛반의 가상 설문 결과입니다.</small></figure>`:''
 const invite=idx===12?'1분 동안 눈을 뜨고 주변의 소리와 움직임을 살펴봐. 무엇이 궁금해졌니?':idx===5||idx===11?'자료를 짚어 가며 1분 발표에 도전해 봐. 끝나면 듣는 친구의 질문을 받아 봐.':''
 return chart+ (invite?`<div class="minute"><p>${invite}</p>${btn('minute','play',idx===12?'1분 관찰하기':'1분 발표 연습','soft')}</div>`:'')
}
let radioClock
function stopTimer(){clearInterval(radioClock)}
function openMinute(){
 const listen=idx===12
 modal(listen?'모두의 1분':'1분 발표 연습',`<div class="countdown"><p>${listen?'가까이에서 보이거나 들리는 것을 하나 찾아 봐.':'듣는 사람을 바라보고, 자료를 보여 주며 말해 봐.'}</p>
 <div class="watch" role="timer">1:00</div>
 <p role="status">준비가 되면 시작하세요.</p><div class="actions">
 ${btn('watch','play','시작','primary')}${btn('resetwatch','rotate-ccw','처음으로','soft')}</div>
 <small>녹음하지 않아요. 창을 닫으면 연습이 끝나요.</small></div>`)
 const watch=$('.watch'),label=$('.countdown [role=status]'),toggle=$('[data-a="watch"]')
 let ms=60000,deadline=0,running=false
 function paint(){
  const secs=Math.ceil(ms/1000)
  watch.textContent=(secs===60?'1':'0')+':'+String(secs%60).padStart(2,'0')
  watch.style.setProperty('--time',ms/600+'%')
  toggle.querySelector('span').textContent=running?'잠깐 멈추기':!ms?'한 번 더':ms<60000?'이어 가기':'시작'
  const name=toggle.querySelector('span').textContent
  toggle.setAttribute('aria-label',name);toggle.title=name
  toggle.querySelector('svg').outerHTML=ico(running?'pause':'play')
 }
 function tick(){
  ms=Math.max(0,deadline-performance.now())
  if(!ms){stopTimer();running=false;label.textContent=listen?'1분이 지났어요. 어떤 질문이 떠올랐나요?':'발표가 끝났어요. 친구의 질문을 들어 보세요.'}
  paint()
 }
 toggle.onclick=()=>{
  if(running){
   tick();running=false;stopTimer()
   if(ms)label.textContent='잠깐 멈췄어요.'
  }else{
   if(!ms)ms=60000
   running=true;deadline=performance.now()+ms
   label.textContent=listen?'가만히 살펴보는 중이에요.':'발표하고 있어요.'
   radioClock=setInterval(tick,200)
  }
  paint()
 }
 $('[data-a="resetwatch"]').onclick=()=>{stopTimer();ms=60000;running=false;label.textContent='준비가 되면 시작하세요.';paint()}
 dlg.addEventListener('close',stopTimer,{once:true})
}
