import { useEffect, useRef, useState } from 'react';

// Kartı parmakla (ya da fareyle) yana kaydırma: sağa kaydırınca "SEÇ", sola kaydırınca "GEÇ".
// Tanışma uygulamalarındaki gibi kart elin altında döner, eşiği geçince ekrandan uçar.
// Düğmeler ("Bunu seç", "İçerik") aynen çalışır; kaydırma yalnızca ek bir yol.
const ESIK = 90; // px: bundan fazla kaydırılırsa karar verilmiş sayılır
const UCUS = 220; // ms: kartın ekrandan çıkış süresi

function hareketsiz() {
  return !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Kaydirilabilir({ onSag, onSol, kilitli, children }) {
  const [dx, setDx] = useState(0);
  const [ucuyor, setUcuyor] = useState(false);
  const baslangic = useRef(null); // { x, y, id, yatay }
  const kaydi = useRef(false); // kaydırıldıysa ardından gelen tıklama yok sayılır
  const canli = useRef(true);
  useEffect(() => {
    // Geliştirme modunda (StrictMode) React bileşeni bir kez söküp yeniden takar; o yüzden burada yeniden "canlı" yapılır
    canli.current = true;
    return () => {
      canli.current = false;
    };
  }, []);

  function bas(e) {
    if (kilitli || ucuyor || (e.button != null && e.button !== 0)) return;
    baslangic.current = { x: e.clientX, y: e.clientY, id: e.pointerId, yatay: null };
    kaydi.current = false;
  }

  function surukle(e) {
    const b = baslangic.current;
    if (!b || e.pointerId !== b.id) return;
    const fx = e.clientX - b.x;
    const fy = e.clientY - b.y;
    if (b.yatay == null) {
      if (Math.abs(fx) < 8 && Math.abs(fy) < 8) return;
      b.yatay = Math.abs(fx) > Math.abs(fy); // dikey hareket sayfayı kaydırır, karta dokunmaz
      if (b.yatay) e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (!b.yatay) return;
    kaydi.current = true;
    setDx(fx);
  }

  async function birak(e) {
    const b = baslangic.current;
    if (!b || e.pointerId !== b.id) return;
    baslangic.current = null;
    if (!b.yatay) return;
    const son = e.clientX - b.x;
    if (Math.abs(son) < ESIK) {
      setDx(0);
      return;
    }
    const sag = son > 0;
    const yapilacak = sag ? onSag : onSol;
    if (!yapilacak) {
      // Bu yöne kaydırmanın bir karşılığı yok: kart yerine geri döner
      setDx(0);
      return;
    }
    setUcuyor(true);
    setDx(sag ? window.innerWidth : -window.innerWidth);
    if (!hareketsiz()) await new Promise((cozum) => setTimeout(cozum, UCUS));
    try {
      await yapilacak();
    } finally {
      // Kayıt başarısız olursa (ya da sayfa değişmediyse) kart yerine döner
      if (canli.current) {
        setUcuyor(false);
        setDx(0);
      }
    }
  }

  function iptal() {
    baslangic.current = null;
    if (!ucuyor) setDx(0);
  }

  const oran = Math.min(Math.abs(dx) / ESIK, 1);
  const surukleniyor = baslangic.current?.yatay && !ucuyor;
  return (
    <div
      className="kaydir"
      data-testid="kaydir"
      style={{
        transform: dx ? `translateX(${dx}px) rotate(${dx / 18}deg)` : undefined,
        transition: surukleniyor ? 'none' : `transform ${UCUS}ms ease-out`,
        zIndex: dx ? 5 : undefined, // sürüklenen kart öbür kartın üstünden geçsin
      }}
      onPointerDown={bas}
      onPointerMove={surukle}
      onPointerUp={birak}
      onPointerCancel={iptal}
      onClickCapture={(e) => {
        if (kaydi.current) {
          e.stopPropagation();
          e.preventDefault();
          kaydi.current = false;
        }
      }}
    >
      {children}
      <span className="damga sec" aria-hidden="true" style={{ opacity: dx > 0 ? oran : 0 }}>
        SEÇ
      </span>
      <span className="damga gec" aria-hidden="true" style={{ opacity: dx < 0 && onSol ? oran : 0 }}>
        GEÇ
      </span>
    </div>
  );
}
