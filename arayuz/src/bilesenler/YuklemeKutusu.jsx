import { useEffect, useState } from 'react';
import { cihazBilgisi, yukluMu, yuklemeyiBaslat, yuklemeyiDinle } from '../pwa.js';

// Ekranın altında "Uygulamayı yükle" kutusu.
// - Android / bilgisayarda Chrome-Edge: tek düğmeyle yükler.
// - iPhone: "Paylaş > Ana Ekrana Ekle" adımlarını gösterir.
// - WhatsApp/Instagram içinden açıldıysa: önce Chrome ya da Safari'de açmasını söyler.
// Uygulama zaten yüklüyse ya da kutu kapatıldıysa görünmez.
export const KAPATMA_ANAHTARI = 'konu_kartlari_yukle_kapat';

function kapatildiMi() {
  try {
    return localStorage.getItem(KAPATMA_ANAHTARI) === '1';
  } catch {
    return false;
  }
}

const PaylasIkonu = () => (
  <svg className="yk-ikon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default function YuklemeKutusu() {
  const [kapali, setKapali] = useState(() => yukluMu() || kapatildiMi());
  const [yuklenebilir, setYuklenebilir] = useState(false);
  const [kopyalandi, setKopyalandi] = useState(false);
  const cihaz = cihazBilgisi(
    globalThis.navigator?.userAgent ?? '',
    (globalThis.navigator?.maxTouchPoints ?? 0) > 1,
  );

  useEffect(() => yuklemeyiDinle((olay) => setYuklenebilir(Boolean(olay))), []);

  if (kapali) return null;

  function kapat() {
    try {
      localStorage.setItem(KAPATMA_ANAHTARI, '1');
    } catch {
      /* gizli sekme: sadece bu açılışta kapanır */
    }
    setKapali(true);
  }

  async function linkiKopyala() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setKopyalandi(true);
    } catch {
      setKopyalandi(false);
    }
  }

  let icerik = null;
  if (cihaz.uygulamaIci) {
    icerik = (
      <>
        <p className="yk-baslik">Uygulamayı yüklemek için tarayıcıda aç</p>
        <p className="yk-metin">
          {cihaz.ios
            ? 'Şu an WhatsApp gibi bir uygulamanın içindesin. Sağ üstteki ··· menüsünden "Safari\'de aç"ı seç.'
            : 'Şu an WhatsApp gibi bir uygulamanın içindesin. Sağ üstteki ⋮ menüsünden "Chrome\'da aç"ı seç.'}
        </p>
        <button type="button" className="yk-dugme ikincil" onClick={linkiKopyala}>
          {kopyalandi ? 'Link kopyalandı ✓' : 'Linki kopyala'}
        </button>
      </>
    );
  } else if (yuklenebilir) {
    icerik = (
      <>
        <p className="yk-baslik">Konu Kartları'nı uygulama olarak yükle</p>
        <p className="yk-metin">Ana ekranından tek dokunuşla açılır.</p>
        <button
          type="button"
          className="yk-dugme"
          onClick={async () => {
            if (await yuklemeyiBaslat()) setKapali(true);
          }}
        >
          Uygulamayı yükle
        </button>
      </>
    );
  } else if (cihaz.ios) {
    icerik = (
      <>
        <p className="yk-baslik">iPhone'a uygulama olarak ekle</p>
        <ol className="yk-adimlar">
          {!cihaz.safari && <li>Bu sayfayı <b>Safari</b>'de aç.</li>}
          <li>
            Alttaki <b>Paylaş</b> <PaylasIkonu /> düğmesine dokun.
          </li>
          <li>
            <b>Ana Ekrana Ekle</b>'yi seç.
          </li>
          <li>
            Sağ üstteki <b>Ekle</b>'ye dokun.
          </li>
        </ol>
      </>
    );
  } else if (cihaz.android) {
    icerik = (
      <>
        <p className="yk-baslik">Telefona uygulama olarak ekle</p>
        <p className="yk-metin">
          Chrome'da sağ üstteki <b>⋮</b> menüsünden <b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>'yi seç.
        </p>
      </>
    );
  }
  if (!icerik) return null;

  return (
    <aside className="yukleme-kutusu" aria-label="Uygulamayı yükle">
      <img className="yk-logo" src="/ikon-192.png" alt="" width="44" height="44" />
      <div className="yk-govde">{icerik}</div>
      <button type="button" className="yk-kapat" aria-label="Kapat" onClick={kapat}>
        ×
      </button>
    </aside>
  );
}
