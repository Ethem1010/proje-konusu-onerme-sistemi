import { useEffect, useRef } from 'react';
import { kullaniciAdi } from '../api.js';
import { alanBul } from '../secenekler.js';

// Şampiyon kart sağa kaydırılınca çıkan "Eşleştiniz!" ekranı (afişteki gibi).
// Konfeti parçaları: yeri, rengi ve hızı her parça için farklı (ama her açılışta aynı) olsun
const KONFETI = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: `hsl(${(i * 47) % 360} 85% 65%)`,
  animationDuration: `${1.8 + (i % 5) * 0.35}s`,
  animationDelay: `-${((i * 53) % 23) / 10}s`,
}));

export default function EslesmeEkrani({ proje, onBasla, onKapat }) {
  const baslaRef = useRef(null);
  const renk = alanBul(proje.alan)?.renk;
  const ad = kullaniciAdi() || 'Sen';
  const uyum = Math.round(proje.puan_toplam ?? 0); // kartın halkasındaki puanla aynı

  useEffect(() => {
    baslaRef.current?.focus();
    const tus = (e) => e.key === 'Escape' && onKapat();
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [onKapat]);

  return (
    <div className="eslesme-arka" onClick={(e) => e.target === e.currentTarget && onKapat()}>
      <div className="eslesme" role="dialog" aria-modal="true" aria-labelledby="eslesme-baslik">
        {KONFETI.map((stil, i) => (
          <i key={i} className="konfeti" style={stil} aria-hidden="true" />
        ))}
        <span className="eslesme-rozet">İlk görüşte proje</span>
        <h2 id="eslesme-baslik" className="eslesme-baslik">
          Eşleştiniz!
        </h2>
        <p className="eslesme-metin">
          Sen ve <b>{proje.baslik}</b> birbirinizi beğendiniz.
        </p>
        <div className="eslesme-avatarlar" aria-hidden="true">
          <span className="avatar">{ad.trim().charAt(0).toLocaleUpperCase('tr')}</span>
          <span className="avatar proje" style={renk ? { '--fc': `var(--c${renk})` } : undefined}>
            🃏
          </span>
        </div>
        <p className="eslesme-uyum">Uyum %{uyum}</p>
        <div className="eslesme-dugmeler">
          <button ref={baslaRef} type="button" className="eslesme-basla" onClick={onBasla}>
            Projeye başla
          </button>
          <button type="button" className="eslesme-geri" onClick={onKapat}>
            Biraz daha bakayım
          </button>
        </div>
      </div>
    </div>
  );
}
