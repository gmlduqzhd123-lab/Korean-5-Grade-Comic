// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 두 학기 그림은 모두 176MB라 처음에 받지 않는다. 한 번 본 장면과, 설정에서 저장한 단원만 보관한다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'four-panels-v11';
const CACHE_PREFIX = 'four-panels-v';
const newUnits=[0,4,5,6,7,8,9,10,11,12,13,14,15];
const covers=['./art/','./art/star/','./art/radio/',...newUnits.map(i=>'./art/v'+i+'/')]
  .flatMap(dir=>[dir+'cover.webp',dir+'compact.webp',dir+'preview.webp']);
const CORE = [...covers.filter(url=>url.endsWith('preview.webp')),'./art/cover.webp','./art/compact.webp','./scenes.js?v=11','./year.js?v=11', ...newUnits.map(i=>'./qr-'+i+'.svg'),'./', './manifest.webmanifest', './style.css?v=11.1', './resources.js?v=11', './story.js?v=11',
  './star.js?v=11', './broadcast.js?v=11', './radio.js?v=11', './qr-radio.svg',
   './fieldbook.js?v=11', './units.js?v=11', './app.js?v=11.2', './qr-star.svg',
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
    await Promise.all(CORE.filter(url=>url.endsWith('.webp')).map(async url=>{
      if(await cache.match(url))return;
      const response=await fetch(url+'?v='+artVersion(url));
      if(response.ok)await cache.put(url,response);
    }));
    await self.skipWaiting();
  })());
});

// 설정의 '이 단원 저장'과 '전체 저장'에서 아직 저장하지 않은 그림 목록을 묻는다.
// 화면이 이 목록을 차례로 불러오면 아래 fetch 처리에서 저장된다.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'missing-art') return;
  event.waitUntil((async () => {
    const pick=folders[event.data.unit];
    const inFolder=url=>!pick || url.slice(0,url.lastIndexOf('/')+1)===pick || url.startsWith('./art/cast/');
    const cache=await caches.open(CACHE);
    const saved=new Set((await cache.keys()).map(req=>req.url));
    const files=[...new Set([...covers,...SCENES])].filter(inFolder)
      .filter(url=>!saved.has(new URL(url,self.registration.scope).href));
    event.ports[0].postMessage(files.map(url=>url+'?v='+artVersion(url)));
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
        return (await cache.match(request)) ?? (await cache.match(request, { ignoreSearch: true }))
          ?? (request.mode === 'navigate' ? await cache.match('./') : undefined) ?? Response.error();
      }),
  );
});
