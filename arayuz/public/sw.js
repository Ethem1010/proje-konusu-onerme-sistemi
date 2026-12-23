// Konu Kartları service worker'ı: uygulamayı telefona "yüklenebilir" yapar ve hızlı açar.
// Yeni sürümde eskiye takılmamak için:
// - Sayfanın kendisi (index.html) HER ZAMAN önce internetten alınır; önbellek sadece internet yoksa kullanılır.
// - /assets/ altındaki dosyaların adı her sürümde değişir (Vite ekler), o yüzden önbellekten verilmeleri güvenli.
// - Sunucu istekleri (/api, Render) hiç önbelleğe alınmaz.
const ONBELLEK = 'konu-kartlari-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (olay) => {
  olay.waitUntil(
    (async () => {
      const adlar = await caches.keys();
      await Promise.all(adlar.filter((ad) => ad !== ONBELLEK).map((ad) => caches.delete(ad)));
      await self.clients.claim();
    })(),
  );
});

function sakla(istek, cevap) {
  if (cevap.ok) {
    const kopya = cevap.clone();
    caches.open(ONBELLEK).then((onbellek) => onbellek.put(istek, kopya));
  }
  return cevap;
}

self.addEventListener('fetch', (olay) => {
  const istek = olay.request;
  if (istek.method !== 'GET') return;
  const adres = new URL(istek.url);
  if (adres.origin !== self.location.origin || adres.pathname.startsWith('/api')) return;

  if (istek.mode === 'navigate') {
    olay.respondWith(
      fetch(istek)
        .then((cevap) => sakla('/', cevap))
        .catch(async () => (await caches.match('/')) || Response.error()),
    );
    return;
  }
  if (adres.pathname.startsWith('/assets/')) {
    olay.respondWith(caches.match(istek).then((var_) => var_ || fetch(istek).then((cevap) => sakla(istek, cevap))));
    return;
  }
  olay.respondWith(
    fetch(istek)
      .then((cevap) => sakla(istek, cevap))
      .catch(async () => (await caches.match(istek)) || Response.error()),
  );
});
