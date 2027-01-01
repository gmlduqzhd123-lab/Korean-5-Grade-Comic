// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 처음에는 필수 그림만 받는다. 한 번 본 장면과, 설정에서 저장한 단원만 보관한다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'four-panels-v11';
const CACHE_PREFIX = 'four-panels-v';
const newUnits=[0,4,5,6,7,8,9,10,11,12,13,14,15];
const covers=['./art/','./art/star/','./art/radio/',...newUnits.map(i=>'./art/v'+i+'/')]
  .flatMap(dir=>[dir+'cover.webp',dir+'compact.webp',dir+'preview.webp']);
const portalArt=['hero','book0','book1','book2','book3',...Array.from({length:6},(_,i)=>'friend'+i)].map(id=>'./art/portal/'+id+'.webp')
const portraits=Array.from({length:6},(_,i)=>[1,3,5,12].map(n=>'./art/cast/r'+i+'-'+n+'.webp')).flat()
const CORE = ['./portal.css?v=1','./portal.js?v=1','./qr-1.svg',...portalArt,...portraits,'./art/v0/c1.webp','./art/star/cover.webp',...covers.filter(url=>url.endsWith('preview.webp')),'./art/cover.webp','./art/compact.webp','./scenes.js?v=11','./year.js?v=11', ...newUnits.map(i=>'./qr-'+i+'.svg'),'./', './manifest.webmanifest', './style.css?v=11.1', './resources.js?v=12', './story.js?v=11',
  './star.js?v=11', './broadcast.js?v=11', './radio.js?v=11', './qr-radio.svg',
   './fieldbook.js?v=11', './units.js?v=14', './series-data.js?v=2', './series.js?v=2', './series.css?v=2', './app.js?v=14', './qr-star.svg',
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
// 추가 컷은 기존 그림과 별도 주소를 써서 저장한 단원을 이어서 받을 수 있게 한다.
const inserts=[64,84,94,82,64,88,88,94,64,88,88,76,64,82,88,100]
inserts.forEach((count,i)=>{ for(let n=1;n<=count;n++)SCENES.push(folders[i]+'c'+n+'.webp') })
// 여섯 얼굴은 등장인물 소개에서만 쓴다.
for(let i=0;i<6;i++)SCENES.push('./art/cast/r'+i+'-3.webp')

// 표지, 단서 카드, 인물은 기존 저장본을 활용하고 본문과 회차 미리보기만 갱신한다.
const artVersion=path=>path.includes('/portal/')?1:/\/(cover|compact|preview)\.webp$/.test(path)?10
  :/\/(?:n\d+|cast\/r\d+-3)\.webp$/.test(path)?7:12;

// 새 본문과 미리보기는 이전 파일과 구분한다. 이전 파일은 새 파일의 저장이 끝날 때까지 오프라인에서 볼 수 있다.
function artKey(url) {
  const key = new URL(url, self.registration.scope);
  if (artVersion(key.pathname) === 12) key.search = '?v=12';
  else key.search = '';
  return key.href;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.filter(url=>!url.endsWith('.webp')).map(url=>new Request(url,{cache:'reload'})));
    await Promise.all(CORE.filter(url=>url.endsWith('.webp')).map(async url=>{
      const key=artKey(url);
      if(await cache.match(key))return;
      const response=await fetch(url+'?v='+artVersion(url));
      if(response.ok)await cache.put(key,response);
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
      .filter(url=>!saved.has(artKey(url)));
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
      const key=artKey(request.url);
      const saved=await cache.match(key);
      if(saved)return saved;
      imageURL.search='';
      let res;
      try { res=await fetch(request); }
      catch { return (await cache.match(imageURL.href)) ?? Response.error(); }
      if(!res.ok)return (await cache.match(imageURL.href)) ?? res;
      try {
        await cache.put(key,res.clone());
        if(key!==imageURL.href)await cache.delete(imageURL.href);
      } catch { /* 저장 공간이 부족해도 온라인에서는 현재 장면을 보여 준다. */ }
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
        // 오프라인으로 단원을 바꾸어도 최근 설치된 화면과 같은 버전의 스크립트를 사용한다.
        if(request.mode==='navigate'){
          const shell=await cache.match('./');
          if(shell)return shell;
        }
        return (await cache.match(request)) ?? (await cache.match(request, { ignoreSearch: true }))
          ?? (request.mode === 'navigate' ? await cache.match('./') : undefined) ?? Response.error();
      }),
  );
});
