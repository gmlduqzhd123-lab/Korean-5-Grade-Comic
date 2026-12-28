// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 처음 열 때 두 학기 표지와 그림을 모두 저장해 인터넷 없이도 끝까지 읽을 수 있다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'four-panels-v6';
const CACHE_PREFIX = 'four-panels-v';
const newUnits=[0,4,5,6,7,8,9,10,11,12,13,14,15];
const CORE = ['./scenes.js?v=5','./year.js?v=6', ...newUnits.flatMap(i=>['./qr-'+i+'.svg','./art/v'+i+'/cover.webp']),'./', './manifest.webmanifest', './style.css?v=5', './resources.js?v=5', './story.js?v=5',
  './star.js?v=5', './broadcast.js?v=5', './radio.js?v=5', './qr-radio.svg', './art/radio/cover.webp',
   './units.js?v=6', './app.js?v=5', './qr-star.svg', './art/star/cover.webp',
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
    const oldName=[5,4].map(n=>CACHE_PREFIX+n).find(name=>names.includes(name))
    const old=oldName?await caches.open(oldName):null
    async function saveArt(url){
      const fromOld=old&&await old.match(url)
      if(fromOld?.ok)return cache.put(url,fromOld)
      return cache.add(url)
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
