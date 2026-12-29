// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 처음 열 때 두 학기 표지와 그림을 모두 저장해 인터넷 없이도 끝까지 읽을 수 있다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'four-panels-v11';
const CACHE_PREFIX = 'four-panels-v';
const newUnits=[0,4,5,6,7,8,9,10,11,12,13,14,15];
const covers=['./art/','./art/star/','./art/radio/',...newUnits.map(i=>'./art/v'+i+'/')]
  .flatMap(dir=>[dir+'cover.webp',dir+'compact.webp',dir+'preview.webp']);
const CORE = [...covers,'./scenes.js?v=11','./year.js?v=11', ...newUnits.map(i=>'./qr-'+i+'.svg'),'./', './manifest.webmanifest', './style.css?v=11.1', './resources.js?v=11', './story.js?v=11',
  './star.js?v=11', './broadcast.js?v=11', './radio.js?v=11', './qr-radio.svg',
   './fieldbook.js?v=11', './units.js?v=11', './app.js?v=11', './qr-star.svg',
  './icons/apple-touch-icon.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './ys-install.js', './ys-qr.js', './qr.svg', './icons/icon-192.png', './icons/favicon-32.png',
  './fonts/body.woff2', './fonts/title.woff2'];
const SCENES = ['./art/', './art/star/', './art/radio/'].flatMap(folder =>
  Array.from({ length: 84 }, (_, i) => folder + (i + 1) + '.webp'));

const folders=Array.from({length:16},(_,i)=>['./art/v0/','./art/','./art/star/','./art/radio/'][i]||'./art/v'+i+'/')
const lengths=[10,13,14,13,10,14,14,14,10,14,14,12,10,13,14,15]
// 책장용 작은 그림은 본문용 큰 그림과 분리한다.
lengths.forEach((count,i)=>{
 for(let j=1;j<=count;j++)SCENES.push(folders[i]+'thumb'+j+'.webp')
})
for (const i of newUnits) {
 const prefix='./art/v'+i+'/'
 const count=lengths[i]
 for(let n=1;n<=count;n++){
  SCENES.push(prefix+'a'+(n+1)+'.webp',prefix+'n'+n+'.webp')
  const closeup=n===count?16:(i===11&&n===11?13:n+1)
  SCENES.push(prefix+'b'+closeup+'.webp')
 }
 for(let n=1;n<=4*count+6;n++)SCENES.push(prefix+'s'+n+'.webp')
}
// 여섯 얼굴은 등장인물 소개에서만 쓴다.
for(let i=0;i<6;i++)SCENES.push('./art/cast/r'+i+'-3.webp')

// 기존 표지, 단서 카드, 인물은 그대로 두고 모든 본문 컷은 새로 받는다.
const artVersion=path=>/\/(cover|compact|preview)\.webp$/.test(path)?10
  :/\/(?:n\d+|cast\/r\d+-3)\.webp$/.test(path)?7:11;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.filter(url=>!url.endsWith('.webp')).map(url=>new Request(url,{cache:'reload'})));
    const names=await caches.keys();
    const previous=names.includes(CACHE_PREFIX+'10') ? await caches.open(CACHE_PREFIX+'10') : null;
    async function saveArt(url){
      // 같은 그림 버전에서 화면 스타일만 갱신할 때는 저장된 파일을 재사용한다.
      if((await cache.match(url))?.ok)return;
      const version=artVersion(url);
      if(previous && version!==11){
        const saved=await previous.match(url);
        if(saved?.ok)return cache.put(url,saved);
      }
      const response=await fetch(url+'?v='+version);
      if(!response.ok)throw new Error(url);
      await cache.put(url,response);
    }
    // 오프라인용 표지부터 저장하고 본문은 여러 묶음으로 나누어 받는다.
    for(let i=0;i<covers.length;i+=8){
      await Promise.all(covers.slice(i,i+8).map(saveArt));
    }
    const missing=[];
    for(let i=0;i<SCENES.length;i+=10){
      await Promise.all(SCENES.slice(i,i+10).map(url=>saveArt(url).catch(()=>missing.push(url))));
    }
    // 일시적인 통신 실패로 본문을 잃지 않도록 한 번 더 받은 뒤 전환한다.
    for(let i=0;i<missing.length;i+=5){
      await Promise.all(missing.slice(i,i+5).map(saveArt));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  // 표지와 본문 그림의 현재 버전만 경로별로 한 번 저장한다.
  const imageURL=new URL(request.url);
  if(imageURL.pathname.endsWith('.webp') && imageURL.search==='?v='+artVersion(imageURL.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      imageURL.search='';
      const saved=await cache.match(imageURL.href);
      if(saved)return saved;
      const res=await fetch(request);
      if(res.ok)await cache.put(imageURL.href,res.clone());
      return res;
    })());
    return;
  }
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.status === 200) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match(request, { ignoreSearch: true }))
          ?? (request.mode === 'navigate' ? await cache.match('./') : undefined) ?? Response.error();
      }),
  );
});
