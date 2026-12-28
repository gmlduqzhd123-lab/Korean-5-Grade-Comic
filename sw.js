// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 처음 열 때 두 학기 표지와 그림을 모두 저장해 인터넷 없이도 끝까지 읽을 수 있다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'four-panels-v9';
const CACHE_PREFIX = 'four-panels-v';
const newUnits=[0,4,5,6,7,8,9,10,11,12,13,14,15];
const CORE = ['./scenes.js?v=9','./year.js?v=9', ...newUnits.flatMap(i=>['./qr-'+i+'.svg','./art/v'+i+'/cover.webp']),'./', './manifest.webmanifest', './style.css?v=9', './resources.js?v=9', './story.js?v=9',
  './star.js?v=9', './broadcast.js?v=9', './radio.js?v=9', './qr-radio.svg', './art/radio/cover.webp',
   './fieldbook.js?v=9', './units.js?v=9', './app.js?v=9', './qr-star.svg', './art/star/cover.webp',
  './icons/apple-touch-icon.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './ys-install.js', './ys-qr.js', './qr.svg', './icons/icon-192.png', './icons/favicon-32.png',
  './fonts/body.woff2', './fonts/title.woff2', './art/cover.webp'];
const SCENES = ['./art/', './art/star/', './art/radio/'].flatMap(folder =>
  Array.from({ length: 84 }, (_, i) => folder + (i + 1) + '.webp'));

const lengths=[10,13,14,13,10,14,14,14,10,14,14,12,10,13,14,15]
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

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    // 이전 판에서 변경되지 않은 그림을 먼저 사용해 다시 내려받는 양을 줄인다.
    const names=await caches.keys()
    const oldName=[8,7,6,5,4].map(n=>CACHE_PREFIX+n).find(name=>names.includes(name))
    const old=oldName?await caches.open(oldName):null
    // 같은 파일명으로 새로 그린 삽화는 이전 판에서 복사하지 않는다.
    const redrawn=new Set([
      './art/29.webp',
      './art/5.webp',
      './art/cast/r5-3.webp',
      './art/radio/19.webp',
      './art/radio/56.webp',
      './art/radio/66.webp',
      './art/star/18.webp',
      './art/star/33.webp',
      './art/v0/a2.webp',
      './art/v0/a3.webp',
      './art/v0/b10.webp',
      './art/v0/s17.webp',
      './art/v0/s19.webp',
      './art/v0/s30.webp',
      './art/v0/s31.webp',
      './art/v0/s34.webp',
      './art/v0/s38.webp',
      './art/v0/s41.webp',
      './art/v0/s42.webp',
      './art/v10/a12.webp',
      './art/v10/a5.webp',
      './art/v10/b12.webp',
      './art/v10/b5.webp',
      './art/v10/s23.webp',
      './art/v10/s61.webp',
      './art/v10/s62.webp',
      './art/v11/a4.webp',
      './art/v11/b9.webp',
      './art/v11/s31.webp',
      './art/v11/s33.webp',
      './art/v11/s43.webp',
      './art/v11/s50.webp',
      './art/v12/a2.webp',
      './art/v12/a7.webp',
      './art/v12/s1.webp',
      './art/v12/s23.webp',
      './art/v12/s3.webp',
      './art/v12/s44.webp',
      './art/v12/s45.webp',
      './art/v13/a10.webp',
      './art/v13/a11.webp',
      './art/v13/a12.webp',
      './art/v13/a2.webp',
      './art/v13/a4.webp',
      './art/v13/a5.webp',
      './art/v13/a6.webp',
      './art/v13/a7.webp',
      './art/v13/a8.webp',
      './art/v13/a9.webp',
      './art/v13/s25.webp',
      './art/v13/s45.webp',
      './art/v13/s51.webp',
      './art/v14/a12.webp',
      './art/v14/a14.webp',
      './art/v14/a2.webp',
      './art/v14/a3.webp',
      './art/v14/a4.webp',
      './art/v14/a5.webp',
      './art/v14/a6.webp',
      './art/v14/a7.webp',
      './art/v14/a8.webp',
      './art/v14/a9.webp',
      './art/v14/b12.webp',
      './art/v14/b14.webp',
      './art/v14/s21.webp',
      './art/v14/s23.webp',
      './art/v14/s30.webp',
      './art/v14/s45.webp',
      './art/v15/a13.webp',
      './art/v15/a4.webp',
      './art/v15/b13.webp',
      './art/v15/b4.webp',
      './art/v15/s17.webp',
      './art/v15/s25.webp',
      './art/v15/s29.webp',
      './art/v15/s37.webp',
      './art/v15/s62.webp',
      './art/v15/s63.webp',
      './art/v15/s64.webp',
      './art/v4/a7.webp',
      './art/v4/b7.webp',
      './art/v4/s40.webp',
      './art/v5/a3.webp',
      './art/v5/a4.webp',
      './art/v5/b14.webp',
      './art/v5/s25.webp',
      './art/v5/s41.webp',
      './art/v5/s45.webp',
      './art/v6/s1.webp',
      './art/v6/s28.webp',
      './art/v6/s29.webp',
      './art/v6/s45.webp',
      './art/v6/s7.webp',
      './art/v7/a12.webp',
      './art/v7/b12.webp',
      './art/v7/s17.webp',
      './art/v7/s49.webp',
      './art/v7/s51.webp',
      './art/v7/s53.webp',
      './art/v7/s59.webp',
      './art/v8/s13.webp',
      './art/v8/s17.webp',
      './art/v8/s37.webp',
      './art/v8/s39.webp',
      './art/v9/b10.webp',
      './art/v9/b9.webp',
      './art/v9/s11.webp',
      './art/v9/s17.webp',
      './art/v9/s41.webp',
      './art/v9/s49.webp',
      './art/v9/s59.webp'
    ])
    async function saveArt(url){
      const fromOld=old&&(oldName===CACHE_PREFIX+'8'||oldName===CACHE_PREFIX+'7'||!redrawn.has(url))&&await old.match(url,{ignoreSearch:true})
      if(fromOld?.ok)return cache.put(url,fromOld)
      const response=await fetch(url+'?v=7')
      if(response.ok)await cache.put(url,response)
    }
    // 그림 한 장을 못 받아도 설치는 끝낸다. 빠진 그림은 볼 때 저장된다.
    for (let start = 0; start < SCENES.length; start += 10) {
      await Promise.allSettled(SCENES.slice(start, start + 10).map(saveArt));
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
  // 7판 그림은 버전이 고정돼 있어 같은 파일을 두 번 저장할 필요가 없다.
  const imageURL=new URL(request.url);
  if(imageURL.pathname.endsWith('.webp') && imageURL.search==='?v=7'){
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
