"""Boş bir veritabanını (ör. Neon'da yeni açılan) tek komutla kurar:
tablolar + bölümler + 325 projelik havuz.

Çalıştırma (PowerShell, ana klasörde):
    $env:DATABASE_URL = "Neon'dan kopyalanan adres"
    python -m veritabani.kur

Güvenlik: tablolar.sql tabloları silip yeniden kurar. Bu yüzden veritabanında
kayıtlı kullanıcı varsa DURUR ve hiçbir şeyi silmez (asıl veritabanı yanlışlıkla silinmesin).
"""
import sys
from pathlib import Path

from sqlalchemy import inspect, text

from .baglanti import motor

KLASOR = Path(__file__).parent


def _sql_calistir(dosya):
    with motor.begin() as baglanti:
        baglanti.exec_driver_sql((KLASOR / dosya).read_text(encoding="utf-8"))


def main():
    with motor.connect() as baglanti:
        tablolar = set(inspect(baglanti).get_table_names())
        if "kullanicilar" in tablolar:
            sayi = baglanti.execute(text("SELECT count(*) FROM kullanicilar")).scalar()
            if sayi:
                sys.exit(f"Bu veritabanında {sayi} kullanıcı var. Silmemek için durduruldu, hiçbir şey değişmedi.")
    print("Tablolar kuruluyor...")
    _sql_calistir("tablolar.sql")
    print("Bölümler ekleniyor...")
    _sql_calistir("bolumler.sql")
    print("Proje havuzu yükleniyor...")
    from .havuz_yukle import main as havuz_yukle

    havuz_yukle()
    print("Veritabanı hazır.")


if __name__ == "__main__":
    main()
