# Petek Weather App

Şehir adına göre güncel hava durumunu ve 5 günlük tahmini gösteren, favori şehirlerin yönetilebildiği çok sayfalı hava durumu web sitesi.

**Canlı site:** https://onurpetek.github.io/weather-app/

## Özellikler
- Şehir arama, anlık sıcaklık / nem / rüzgar bilgisi
- 5 günlük tahmin tablosu
- Favori şehirler (ekle, listele, güncelle, sil)
- Sıcaklık birimi (°C/°F) ve varsayılan şehir ayarı
- Doğrulamalı geri bildirim formu
- Mobil uyumlu tasarım

## Sayfalar
| Dosya | İçerik |
|---|---|
| index.html | Şehir arama, anlık hava durumu |
| tahmin.html | 5 günlük tahmin |
| favoriler.html | Favori şehirler |
| ayarlar.html | Birim ve varsayılan şehir |
| hakkinda.html | Proje bilgisi, geri bildirim formu |

## Teknolojiler
HTML, CSS (Flexbox, Grid, medya sorguları), JavaScript (fetch, DOM, localStorage), OpenWeatherMap API, GitHub Pages

## Kurulum (yerelde çalıştırma)
1. Bu depoyu indir veya klonla.
2. Proje klasöründe `config.js` adında bir dosya oluştur ve içine kendi OpenWeatherMap API anahtarını yaz:
   `const API_KEY = "anahtarın";`
3. `index.html` dosyasını tarayıcıda aç.

> `config.js` dosyası `.gitignore` ile depoya gönderilmez. Yayındaki sitede bu dosya GitHub Actions ile otomatik oluşturulur.

## Geliştirme Durumu
9 haftalık plan tamamlandı.

## Ders
BLM2537 Ağ Tabanlı Programlamaya Giriş – Dönem Projesi (2026–2027 Güz)

Onur PETEK  25290241