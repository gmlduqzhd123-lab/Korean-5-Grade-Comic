// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 처음 열 때 두 학기 표지와 그림을 모두 저장해 인터넷 없이도 끝까지 읽을 수 있다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'four-panels-v4';
const CACHE_PREFIX = 'four-panels-v';
const newUnits=[0,4,5,6,7,8,9,10,11,12,13,14,15];
const CORE = ['./year.js?v=4', ...newUnits.flatMap(i=>['./qr-'+i+'.svg','./art/v'+i+'/cover.webp']),'./', './manifest.webmanifest', './style.css?v=4', './resources.js?v=4', './story.js?v=4',
  './star.js?v=4', './broadcast.js?v=4', './radio.js?v=4', './qr-radio.svg', './art/radio/cover.webp',
   './units.js?v=4', './app.js?v=4', './qr-star.svg', './art/star/cover.webp',
  './icons/apple-touch-icon.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './ys-install.js', './ys-qr.js', './qr.svg', './icons/icon-192.png', './icons/favicon-32.png',
  './fonts/body.woff2', './fonts/title.woff2', './art/cover.webp'];
const SCENES = ['./art/', './art/star/', './art/radio/'].flatMap(folder =>
  Array.from({ length: 84 }, (_, i) => folder + (i + 1) + '.webp'));

const lengths=[10,13,14,13,10,14,14,14,10,14,14,12,10,13,14,15]
for (const i of newUnits) {
 const prefix='./art/v'+i+'/'
 for(let n=1;n<=16;n++){
  if(n>1)SCENES.push(prefix+'a'+n+'.webp')
  SCENES.push(prefix+'b'+n+'.webp')
  if(n<=lengths[i])SCENES.push(prefix+'n'+n+'.webp')
 }
}
for(let i=0;i<6;i++)for(let j=1;j<=16;j++)SCENES.push('./art/cast/r'+i+'-'+j+'.webp')

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    // 그림 한 장을 못 받아도 설치는 끝낸다. 빠진 그림은 볼 때 저장된다.
    for (let start = 0; start < SCENES.length; start += 10) {
      await Promise.allSettled(SCENES.slice(start, start + 10).map(url => cache.add(url)));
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
