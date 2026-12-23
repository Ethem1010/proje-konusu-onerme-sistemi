import { alanBul, ZORLUKLAR } from '../secenekler.js';
import Dugme from './Dugme.jsx';
import Etiket from './Etiket.jsx';
import ProjeAyrintisi from './ProjeAyrintisi.jsx';
import PuanHalkasi from './PuanHalkasi.jsx';

// Düellonun sonunda şampiyon proje: ortada, dik duran büyük bir kart (afiş gibi).
// Alt kısımda projenin kısa özeti; "İçerik" ile tüm ayrıntı açılır.
export default function SampiyonKarti({ proje, icerik, onIcerik }) {
  const renk = alanBul(proje.alan)?.renk;
  const icerikId = `proje-icerik-${proje.id}`;
  const ust = [ZORLUKLAR[proje.zorluk], proje.hafta && `${proje.hafta} hafta`].filter(Boolean).join(' · ');

  return (
    <article className="sampiyon" style={renk ? { '--fc': `var(--c${renk})` } : undefined}>
      <span className="oneri-etiketler">
        <Etiket renk={renk}>{proje.alan_adi}</Etiket>
        <span className="crown">Şampiyon</span>
      </span>
      <div className="sampiyon-orta">
        <span className="sampiyon-kupa" aria-hidden="true">🏆</span>
        <h2 className="sampiyon-ad">{proje.baslik}</h2>
        {ust && <p className="sampiyon-ust">{ust}</p>}
        <PuanHalkasi puan={proje.puan_toplam ?? 0} />
      </div>
      {(proje.ne || proje.cikti) && (
        <div className="sampiyon-ozet">
          {proje.ne && (
            <p>
              <b>Ne yapılacak:</b> {proje.ne}
            </p>
          )}
          {proje.cikti && (
            <p>
              <b>Sonunda:</b> {proje.cikti}
            </p>
          )}
        </div>
      )}
      <Dugme tur="ghost" kucuk aria-expanded={icerik} aria-controls={icerikId} onClick={onIcerik}>
        {icerik ? 'İçeriği gizle' : 'İçerik'}
      </Dugme>
      {icerik && <ProjeAyrintisi proje={proje} id={icerikId} />}
    </article>
  );
}
