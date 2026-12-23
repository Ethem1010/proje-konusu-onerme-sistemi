# Konu Kartları

Öğrencilerin ilgi alanlarına göre proje konusu önerme sistemi.
Fırat Üniversitesi, Mühendislik Tasarımı dersi, 6. Grup.

## Ne yapar?

1. Öğrenci kayıt olur, bölümünü, proje türünü ve süresini seçer, kendini kendi cümleleriyle anlatır.
2. **Kendi eğittiğimiz model** yazıdan ilgi alanlarını (12 alan içinden), istemediği alanları ve
   becerilerini çıkarır. Öğrenci bu profili görür, düzeltir ve onaylar.
3. Sistem **325 projelik havuzdan** ve **Gemini'nin öğrenciye özel ürettiği 5 yeni fikirden**
   10 proje seçer. Her proje uyum, yapılabilirlik ve özgünlük açısından puanlanır:
   `Toplam = 0,50 × Uyum + 0,30 × Yapılabilirlik + 0,20 × Özgünlük`.
4. İlk 8 proje düelloya girer; öğrenci ikişer ikişer seçerek 7 maçta şampiyonu bulur.
5. Seçilen proje 12 adımlık **görev haritasına** dönüşür (sade / orta / efsane modu).
   Öğrenci adımları işaretler; geri geldiğinde kaldığı yerden devam eder.

Gemini cevap vermezse ya da öğrencinin günlük hakkı (10) dolarsa sistem durmaz:
öneriler sadece havuzdan gelir, görev haritası projenin kendi adımlarından üretilir.

## Ekip

| Kişi | Görev | Klasör |
|---|---|---|
| Ahmet Ethem Akyol | Öneri motoru, model eğitimi, proje havuzu, veritabanı | `oneri_motoru/`, `veritabani/`, `veri/` |
| Seyithan Yeşilkaya | Sunucu ve kimlik doğrulama | `sunucu/` |
| Yunus Emre Aydın | Arayüz | `arayuz/` |

## Klasörler

- `arayuz/`: React arayüzü (Vite)
- `sunucu/`: FastAPI sunucusu ([adresler](docs/anlasma.md#2-adresler-endpoint))
- `oneri_motoru/`: Profil modeli, puanlama, Gemini bağlantısı ([nasıl çalışır](oneri_motoru/README.md))
- `veritabani/`: Tablolar, bağlantı, havuz yükleme ([tablolar](veritabani/README.md))
- `veri/`: Proje havuzu ve eğitim metinleri ([veri](veri/README.md))
- `tests/`: Python testleri (öneri motoru ve sunucu)
- `docs/`: Anlaşma belgesi, [demo kurulum ve prova listesi](docs/demo.md)

## Teknolojiler

React 19 + Vite · FastAPI (Python) · PostgreSQL · scikit-learn · Google Gemini (flash-lite)

## Kurulum (Windows)

Gerekenler: Python 3.11 ya da üstü, Node.js 22 (LTS), PostgreSQL 16, Git.
Komutlar PowerShell'de, aksi yazmıyorsa **projenin ana klasöründe** çalıştırılır.

**1. Projeyi indir ve Python paketlerini kur**

```powershell
git clone https://github.com/Ethem1010/proje-konusu-onerme-sistemi.git
cd proje-konusu-onerme-sistemi
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

**2. Veritabanını kur** (şifre sorarsa PostgreSQL kurulurken verdiğin şifre)

```powershell
psql -U postgres -c "CREATE DATABASE konu_kartlari"
psql -U postgres -d konu_kartlari -f veritabani/tablolar.sql
psql -U postgres -d konu_kartlari -f veritabani/bolumler.sql
```

`tablolar.sql` tabloları silip yeniden kurar; içinde veri olan veritabanında çalıştırma.

`psql` komutu bulunamadı derse PostgreSQL'in `bin` klasörünü (ör. `C:\Program Files\PostgreSQL\16\bin`)
Windows'ta Path'e ekle ya da aynı SQL dosyalarını pgAdmin'de **Query Tool** ile çalıştır.

**3. Ayarlar:** `.env.example` dosyasını kopyalayıp adını `.env` yap ve içini doldur.

- `DATABASE_URL`: PostgreSQL şifreni yaz.
- `JWT_GIZLI_ANAHTAR`: `python -c "import secrets; print(secrets.token_hex(32))"` çıktısını yapıştır.
- `GEMINI_API_KEY`: [aistudio.google.com](https://aistudio.google.com) adresinden alınan anahtar.
  Anahtar olmasa da sistem çalışır, sadece Gemini'nin yeni fikirleri gelmez.

`.env` GitHub'a gönderilmez; anahtarını kimseyle paylaşma, ekran görüntüsünde gösterme.

**4. Proje havuzunu yükle ve modeli eğit**

```powershell
python -m veritabani.havuz_yukle      # "325 proje eklendi." yazmalı
python -m oneri_motoru.egitim         # modeli eğitir, sonuna "Model kaydedildi" yazar
```

**5. Çalıştır** (iki ayrı terminal)

```powershell
# 1. terminal: sunucu (ana klasörde, .venv açıkken)
uvicorn sunucu.main:app --reload
```

```powershell
# 2. terminal: arayüz
cd arayuz
npm install        # sadece ilk sefer
npm run dev
```

Tarayıcıda **http://localhost:5173** adresini aç. Sunucunun bütün adresleri http://127.0.0.1:8000/docs adresinde denenebilir.

Siteyi telefondan açmak için (aynı ağda): [docs/demo.md, 5. bölüm](docs/demo.md#5-telefondan-göstermek).

**6. Linkle herkese açmak** (isteğe bağlı: bilgisayar açık kaldıkça başka biri de bir linkten girer)

İlk sefer bir kez: `winget install --id Cloudflare.cloudflared` (sonra terminali kapatıp yeniden aç).

```powershell
# 1. terminal: sunucu (yukarıdaki gibi)
uvicorn sunucu.main:app --reload
# 2. terminal: arayüzün derlenmiş, hızlı sürümü (http://localhost:4173)
cd arayuz
npm run canli
# 3. terminal: herkese açık link
cloudflared tunnel --url http://localhost:4173
```

3. terminalde çıkan `https://….trycloudflare.com` linki paylaşılır. Site sunucuya aynı linkin `/api`
yolundan ulaşır (Vite, isteği bu bilgisayardaki 8000 portuna iletir). Link, cloudflared her açıldığında değişir.
Telefonda link açılıp **Ana ekrana ekle** denirse Konu Kartları ikonlu bir uygulama gibi açılır.

## İnternette yayınlama (ücretsiz)

| Parça | Nerede | Not |
|---|---|---|
| Arayüz | Cloudflare Workers (`konu-kartlari.….workers.dev`) | `arayuz/wrangler.jsonc` |
| Sunucu | Render ücretsiz web servisi | `render.yaml`; 15 dk kimse girmezse uyur, ilk açılış ~1 dk |
| Veritabanı | Neon ücretsiz PostgreSQL | kalıcı |

Cloudflare Workers'ın ücretsiz planında sunucu çalışmaz: istek başına 10 ms işlemci sınırı var
(bcrypt ve kendi modelimiz bunu aşar) ve Workers'taki Python, psycopg/SQLAlchemy ile PostgreSQL'e bağlanamaz.

1. **Neon:** yeni proje aç, bağlantı adresini kopyala. Boş veritabanını kur (kullanıcı varsa hiçbir şey silmez):
   ```powershell
   $env:DATABASE_URL = "Neon adresi"; python -m veritabani.kur; Remove-Item Env:DATABASE_URL
   ```
2. **Render:** New > Blueprint > bu depo. Sorduğu değerler: `DATABASE_URL` (Neon adresi), `GEMINI_API_KEY`,
   `EK_IZINLI_ADRESLER` (arayüzün workers.dev adresi). Şifreler koda yazılmaz.
3. **Arayüz:** `arayuz/.env.production` dosyasına `VITE_SUNUCU_ADRESI=https://RENDER-ADRESI` yaz, sonra:
   ```powershell
   cd arayuz
   npm run yayinla
   ```

Site telefona **uygulama olarak yüklenebilir** (PWA): Android'de "Uygulamayı yükle" düğmesi, iPhone'da
Paylaş > Ana Ekrana Ekle. Yeni sürüm yayınlanınca uygulama bir sonraki açılışta kendini günceller.

## Testler

```powershell
python -m unittest -v          # öneri motoru ve sunucu testleri
cd arayuz; npm test            # arayüz testleri
```

Sunucu testleri (`tests/test_sunucu.py`) bütün adresleri gerçek bir veritabanıyla dener.
Testler veritabanını silip kurduğu için **ayrı bir test veritabanı** ister; tanımlı değilse atlanır:

```powershell
psql -U postgres -c "CREATE DATABASE konu_kartlari_test"
```

`.env` dosyasına ekle: `TEST_DATABASE_URL=postgresql+psycopg://postgres:SIFREN@localhost:5432/konu_kartlari_test`

Güvenlik için testler sadece bu bilgisayardaki (localhost), adında `test` geçen ve
`DATABASE_URL`'den farklı bir veritabanında çalışır. Gemini'ye bağlanmaz, günlük hak harcamaz.

## Bilinen sınırlar ve gelecek çalışmalar

- **Benzer çalışma araması** (GitHub ve açık arşivlerde aynı projeyi bulma) ertelendi.
  `projeler` tablosundaki `benzer_baslik`, `benzer_link`, `benzerlik` sütunları bu yüzden şimdilik boş.
- `POST /secim` öğrencinin öneri listesindeki her projeyi kabul ediyor; sadece düello şampiyonu
  zorunlu değil. Arayüz zaten şampiyonu gönderiyor.
- Ücretsiz Gemini anahtarının günlük istek sınırı düşük. Sınır dolunca sistem havuz ve yedek haritayla devam eder.
- Karakter kartı, iki projeyi birleştirme, takım kimyası, yönetici ekranı ve hesap silme ileriye bırakıldı.
