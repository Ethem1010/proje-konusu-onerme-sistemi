// Uygulamayı telefona/bilgisayara yükleme (PWA) ile ilgili her şey.

// Android Chrome ve bilgisayardaki Chrome/Edge, "yüklenebilir" olunca bu olayı bir kez gönderir.
// Olay, yükleme kutusu ekrana gelmeden de gelebilir; o yüzden burada en baştan dinlenir.
let bekleyenYukleme = null;
const dinleyiciler = new Set();
function haberVer() {
  dinleyiciler.forEach((f) => f(bekleyenYukleme));
}
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (olay) => {
    olay.preventDefault(); // tarayıcının kendi küçük çubuğu yerine bizim kutumuz
    bekleyenYukleme = olay;
    haberVer();
  });
  window.addEventListener('appinstalled', () => {
    bekleyenYukleme = null;
    haberVer();
  });
}

export function yuklemeyiDinle(f) {
  dinleyiciler.add(f);
  f(bekleyenYukleme);
  return () => dinleyiciler.delete(f);
}

// Tarayıcının "Uygulamayı yükle" penceresini açar. Kabul edilirse true.
export async function yuklemeyiBaslat() {
  const olay = bekleyenYukleme;
  if (!olay) return false;
  bekleyenYukleme = null;
  haberVer();
  await olay.prompt();
  const { outcome } = await olay.userChoice;
  return outcome === 'accepted';
}

// Hangi cihaz/tarayıcı? Yükleme kutusu buna göre farklı şey gösterir.
export function cihazBilgisi(ua = globalThis.navigator?.userAgent ?? '', dokunmatikMac = false) {
  const ios = /iPhone|iPad|iPod/i.test(ua) || (dokunmatikMac && /Macintosh/i.test(ua));
  const android = /Android/i.test(ua);
  // WhatsApp, Instagram, Facebook, Telegram gibi uygulamaların içindeki tarayıcı yükleme yapamaz.
  const uygulamaIci = /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Telegram|Snapchat|TikTok|Line\//i.test(ua) || (android && /; wv\)/.test(ua));
  const safari = ios && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return { ios, android, uygulamaIci, safari };
}

// Uygulama ana ekrandan (yüklü hâliyle) mi açıldı?
export function yukluMu() {
  return Boolean(globalThis.matchMedia?.('(display-mode: standalone)').matches || globalThis.navigator?.standalone);
}

// Service worker'ı kaydeder (sadece derlenmiş sürümde). Yeni sürüm gelince sayfa bir kez yenilenir.
export function serviceWorkerKaydet() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const ilkKontrolVardi = Boolean(navigator.serviceWorker.controller);
  let yenilendi = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!ilkKontrolVardi || yenilendi) return; // ilk kurulumda yenilemeye gerek yok
    yenilendi = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((kayit) => {
        // Uygulamaya geri dönülünce yeni sürüm var mı diye bakılır
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') kayit.update().catch(() => {});
        });
      })
      .catch(() => {});
  });
}
