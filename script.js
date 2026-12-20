// Hafta 8: ayarlar (sıcaklık birimi ve varsayılan şehir) localStorage da saklanır

const AYAR_ANAHTARI = "ayarlar";
const VARSAYILAN_AYAR = { birim: "metric", sehir: "" };

// Kayıtlı ayarları okur, kayıt yoksa varsayılan ayarları döndürür
function ayarlariOku() {
  try {
    const kayit = JSON.parse(localStorage.getItem(AYAR_ANAHTARI));
    return Object.assign({}, VARSAYILAN_AYAR, kayit);
  } catch (hata) {
    return Object.assign({}, VARSAYILAN_AYAR);
  }
}

// Ayarları localStorage a yazar
function ayarlariKaydet(ayar) {
  localStorage.setItem(AYAR_ANAHTARI, JSON.stringify(ayar));
}

// API den hep Celsius gelir, seçili birime göre °C ya da °F yazısına çevirir
function sicaklikYaz(celsius) {
  if (ayarlariOku().birim === "imperial") {
    return Math.round(celsius * 9 / 5 + 32) + " °F";
  }
  return Math.round(celsius) + " °C";
}

const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const aramaFormu = document.getElementById("arama-formu");
const sehirInput = document.getElementById("sehir");
const hataMesaji = document.getElementById("hata-mesaji");

async function havaDurumuGetir(sehir) { /* zamanlı*/ 
  const url = `${API_URL}?q=${encodeURIComponent(sehir)}&appid=${API_KEY}&units=metric&lang=tr`;
  /* stringleri birleştirmek zorunda kalmazsın q=aranacak şehir,component:güvenle bozulmadan iletilir*/
  const cevap = await fetch(url);
  /*fecth(url) veri getirir */
  if (!cevap.ok) {
    if (cevap.status === 404) {
      throw new Error("Şehir bulunamadı. Adı doğru yazdığınızdan emin olun.");
    }
    if (cevap.status === 401) {
      throw new Error("API anahtarı geçersiz ya da henüz aktif değil.");
    }
    throw new Error("Veri alınamadı. Lütfen daha sonra tekrar deneyin.");
  }

  return await cevap.json();/* verileri metin olarak düzenli bir şekilde saklamak ve göndermek için kullanılır json*/
}
/*fetch(url) ile sunucuya istek gönderiyoruz
Sunucu cevap olarak bir JSON metni yolluyor
cevap.json() bu metni JavaScript nesnesine çeviriyor ve bu nesne veri oluyor
weather o nesnenin içindeki alanlardan biri adını OpenWeatherMap belirlemiştir. */

function kartiGuncelle(veri) {
  const aciklama = veri.weather[0].description; 

  document.getElementById("sehir-adi").textContent = veri.name;
  document.getElementById("sicaklik").textContent = sicaklikYaz(veri.main.temp);
  document.getElementById("aciklama").textContent =
    aciklama.charAt(0).toUpperCase() + aciklama.slice(1);/*slice :ilk harften sonrası olduğu gibi yazılır */
  document.getElementById("nem").textContent = "Nem: " + veri.main.humidity + "%";
  document.getElementById("ruzgar").textContent = "Rüzgar: " + veri.wind.speed + " m/s";
}

function hataGoster(mesaj) {
  hataMesaji.textContent = mesaj;
  hataMesaji.hidden = false;
}

function hataTemizle() {
  hataMesaji.textContent = "";
  hataMesaji.hidden = true;
}

// Hafta 8: arama işini ayrı fonksiyona aldım, hem form hem varsayılan şehir bunu kullanır
async function sehirAra(sehir) {
  hataTemizle();
  document.getElementById("aciklama").textContent = "Yükleniyor...";

  try {
    const veri = await havaDurumuGetir(sehir);
    kartiGuncelle(veri);
  } catch (hata) {
    if (hata instanceof TypeError) {/*instanceof TypeError: fetch, internet yoksa ya da sunucuya hiç ulaşılamıyorsa TypeError fırlatır. Bu yüzden bu tür hata gelirse "İnternet bağlantınızı kontrol edin." yazılır. */
      hataGoster("İnternet bağlantınızı kontrol edin.");
    } else {
      hataGoster(hata.message);
    }
    document.getElementById("aciklama").textContent = "--";
  }
}

if (aramaFormu) { /*enter a bastığımzda yapılan olaylar */
  aramaFormu.addEventListener("submit", function (olay) {
    olay.preventDefault();/*sayfayı yenilemeyi engeller */

    const sehir = sehirInput.value.trim();/*trim baştaki sondaki boşlukları siler */

    if (sehir === "") {
      hataGoster("Lütfen bir şehir adı yazın.");
      return;
    }

    sehirAra(sehir);
  });

  // Hafta 8: ayarlarda varsayılan şehir varsa sayfa açılınca otomatik gösterilir
  const ayar = ayarlariOku();
  if (ayar.sehir !== "") {
    sehirInput.value = ayar.sehir;
    sehirAra(ayar.sehir);
  }
}

// tahmin.html nin 

const TAHMIN_URL = "https://api.openweathermap.org/data/2.5/forecast";/*forecast tahmini hava durumu 3 saatte bir yenilenir */

const tahminFormu = document.getElementById("tahmin-formu");
const tahminTablosu = document.getElementById("tahmin-tablosu");
const tahminHata = document.getElementById("tahmin-hata");
const tahminBaslik = document.getElementById("tahmin-baslik");

async function tahminGetir(sehir) {
  const url = `${TAHMIN_URL}?q=${encodeURIComponent(sehir)}&appid=${API_KEY}&units=metric&lang=tr`;

  const cevap = await fetch(url);

  if (!cevap.ok) {
    if (cevap.status === 404) {
      throw new Error("Şehir bulunamadı. Adı doğru yazdığınızdan emin olun.");
    }
    if (cevap.status === 401) {
      throw new Error("API anahtarı geçersiz ya da henüz aktif değil.");
    }
    throw new Error("Veri alınamadı. Lütfen daha sonra tekrar deneyin.");
  }

  return await cevap.json();
  /*Hata yoksa gelen JSON'u JavaScript nesnesine çevirir ve fonksiyonu çağırana geri veriyor */
}

function tabloyuDoldur(liste) { /*liste tahmin JSON undaki veri.list dizisidir */
  const govde = tahminTablosu.querySelector("tbody");
  govde.innerHTML = "";   // eski satirları temizler temizlenmezse önceki şehrin verilerini gösteriri

  // Apı 3 saatte bir veri veriyor
  const gunlukler = liste.filter(function (oge) {
    return oge.dt_txt.includes("12:00:00");//tabloda günde tek satır istedğim için sadece 12 dekini alıyorum
  });

  gunlukler.forEach(function (oge) { //forEach listedeki her eleman için kodu bir kez çalıştırır createElement("tr"):boş bir tablo satırı oluşturur.
    const satir = document.createElement("tr");

    const tarih = new Date(oge.dt * 1000).toLocaleDateString("tr-TR", {
      weekday: "long",
      day: "numeric", //oge.dt unix zamanı damgasıdır date milisanşye beklediği için *1000 yapılır
      month: "long"
    });
    const aciklama = oge.weather[0].description;

    const degerler = [
      tarih,
      sicaklikYaz(oge.main.temp),
      aciklama.charAt(0).toUpperCase() + aciklama.slice(1),
      "%" + oge.main.humidity
    ];

    degerler.forEach(function (metin) { //hücreleri satıra ekleme
      const hucre = document.createElement("td");
      hucre.textContent = metin;
      satir.appendChild(hucre);
    });

    govde.appendChild(satir); //satırı tabloya ekleme
  });
}

if (tahminFormu) {
  // Hafta 8: ayarlarda varsayılan şehir varsa şehir kutusuna yazılır
  const tahminAyar = ayarlariOku();
  if (tahminAyar.sehir !== "") {
    document.getElementById("tahmin-sehir").value = tahminAyar.sehir;
  }

  tahminFormu.addEventListener("submit", async function (olay) {
    olay.preventDefault(); //sayfanın yeniden yüklenmesini engeller

    const sehir = document.getElementById("tahmin-sehir").value.trim();

    if (sehir === "") {
      tahminHata.textContent = "Lütfen bir şehir adı yazın.";
      tahminHata.hidden = false;
      return;
    }

    tahminHata.hidden = true;

    try {
      const veri = await tahminGetir(sehir);
      tahminBaslik.textContent = veri.city.name + " için 5 günlük tahmin";//veri.city.name JSONdaki city nesnesinin içindeki şehir adıdır
      tabloyuDoldur(veri.list);
    } catch (hata) {
      if (hata instanceof TypeError) {
        tahminHata.textContent = "İnternet bağlantınızı kontrol edin.";
      } else {
        tahminHata.textContent = hata.message;
      }
      tahminHata.hidden = false;
    }
  });
}

// Hafta 6-7: favori şehirler ekleme, listeleme, güncelleme, silme ve localStorage favoriler.html icin

const FAVORI_ANAHTARI = "favoriler";
const SEHIR_DESENI = /^[A-Za-zÇĞİÖŞÜçğıöşü\s'-]{2,50}$/;

const favoriFormu = document.getElementById("favori-formu");
const favoriListesi = document.getElementById("favori-listesi");
const favoriHata = document.getElementById("favori-hata");
const favoriSehirInput = document.getElementById("favori-sehir");
const favoriNotInput = document.getElementById("favori-not");
const favoriButon = document.getElementById("favori-buton");
const favoriIptal = document.getElementById("favori-iptal");

let duzenlenenId = null;   // null ise ekleme modu, doluysa güncelleme modu

// localStorage'dan favori listesini okur (yoksa boş liste döner)
function favorileriOku() {
  try {
    return JSON.parse(localStorage.getItem(FAVORI_ANAHTARI)) || [];
  } catch (hata) {
    return [];
  }
}

// Favori listesini localStorage'a yazar
function favorileriKaydet(liste) {
  localStorage.setItem(FAVORI_ANAHTARI, JSON.stringify(liste));
}

// Form girişlerini kontrol eder, hata varsa mesajı döndürür (yoksa boş metin)
function favoriDogrula(sehir, not) {
  if (sehir === "") {
    return "Lütfen bir şehir adı yazın.";
  }
  if (!SEHIR_DESENI.test(sehir)) {
    return "Şehir adı 2-50 karakter olmalı ve sadece harf içermelidir.";
  }
  if (not.length > 100) {
    return "Not en fazla 100 karakter olabilir.";
  }
  return "";
}

// Formu güncelleme moduna alır
function duzenlemeyiBaslat(favori) {
  duzenlenenId = favori.id;
  favoriSehirInput.value = favori.sehir;
  favoriNotInput.value = favori.not;
  favoriButon.textContent = "Güncelle";
  favoriIptal.hidden = false;
  favoriHata.hidden = true;
  favoriSehirInput.focus();
}

// Formu tekrar ekleme moduna alır
function duzenlemeyiBitir() {
  duzenlenenId = null;
  favoriFormu.reset();
  favoriButon.textContent = "Ekle";
  favoriIptal.hidden = true;
}

// Listeyi ekrana çizer (DOM ile)
function favorileriListele() {
  const favoriler = favorileriOku();
  favoriListesi.innerHTML = "";

  if (favoriler.length === 0) {
    const bos = document.createElement("li");
    bos.className = "bos-liste";
    bos.textContent = "Henüz favori şehir eklemediniz.";
    favoriListesi.appendChild(bos);
    return;
  }

  favoriler.forEach(function (favori) {
    const oge = document.createElement("li");

    const bilgi = document.createElement("div");
    bilgi.className = "favori-bilgi";

    const baslik = document.createElement("strong");
    baslik.textContent = favori.sehir;

    const not = document.createElement("span");
    not.textContent = favori.not ? favori.not : "Not yok";

    const tarih = document.createElement("small");
    tarih.textContent = "Eklenme: " + favori.tarih;

    bilgi.appendChild(baslik);
    bilgi.appendChild(not);
    bilgi.appendChild(tarih);

    const butonlar = document.createElement("div");
    butonlar.className = "butonlar";

    const duzenleButonu = document.createElement("button");
    duzenleButonu.type = "button";
    duzenleButonu.className = "duzenle-butonu";
    duzenleButonu.textContent = "Düzenle";
    duzenleButonu.addEventListener("click", function () {
      duzenlemeyiBaslat(favori);
    });

    const silButonu = document.createElement("button");
    silButonu.type = "button";
    silButonu.className = "sil-butonu";
    silButonu.textContent = "Sil";
    silButonu.addEventListener("click", function () {
      favoriSil(favori.id);
    });

    butonlar.appendChild(duzenleButonu);
    butonlar.appendChild(silButonu);

    oge.appendChild(bilgi);
    oge.appendChild(butonlar);
    favoriListesi.appendChild(oge);
  });
}

// Verilen id'ye sahip favoriyi siler
function favoriSil(id) {
  const yeniListe = favorileriOku().filter(function (favori) {
    return favori.id !== id;
  });
  favorileriKaydet(yeniListe);

  if (duzenlenenId === id) {   // silinen favori düzenleniyorsa formu sıfırla
    duzenlemeyiBitir();
  }
  favorileriListele();
}

// Bu kod sadece favori formu olan sayfada (favoriler.html) çalışsın
if (favoriFormu) {
  favorileriListele();   // sayfa açılınca kayıtlı favorileri göster

  favoriIptal.addEventListener("click", function () {
    duzenlemeyiBitir();
    favoriHata.hidden = true;
  });

  favoriFormu.addEventListener("submit", function (olay) {
    olay.preventDefault();

    const sehir = favoriSehirInput.value.trim();
    const not = favoriNotInput.value.trim();

    const hataMetni = favoriDogrula(sehir, not);
    if (hataMetni !== "") {
      favoriHata.textContent = hataMetni;
      favoriHata.hidden = false;
      return;
    }

    const favoriler = favorileriOku();

    // Aynı şehir var mı? (düzenlenen kayıt kendisiyle karşılaştırılmaz)
    const varMi = favoriler.some(function (favori) {
      return favori.id !== duzenlenenId &&
        favori.sehir.toLocaleLowerCase("tr-TR") === sehir.toLocaleLowerCase("tr-TR");
    });

    if (varMi) {
      favoriHata.textContent = "Bu şehir zaten favorilerde.";
      favoriHata.hidden = false;
      return;
    }

    if (duzenlenenId !== null) {
      // GÜNCELLEME
      const hedef = favoriler.find(function (favori) {
        return favori.id === duzenlenenId;
      });
      if (hedef) {
        hedef.sehir = sehir;
        hedef.not = not;
      }
      duzenlemeyiBitir();
    } else {
      // EKLEME
      favoriler.push({
        id: Date.now(),
        sehir: sehir,
        not: not,
        tarih: new Date().toLocaleDateString("tr-TR")
      });
      favoriFormu.reset();
    }

    favorileriKaydet(favoriler);
    favoriHata.hidden = true;
    favorileriListele();
  });
}

// Hafta 7:geri bildirim formu doğrulaması hakkinda icin 

const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const geriBildirimFormu = document.getElementById("geri-bildirim-formu");
const geriBildirimHata = document.getElementById("geri-bildirim-hata");
const geriBildirimBasari = document.getElementById("geri-bildirim-basari");

// Bu kod sadece geri bildirim formu olan sayfada hakkinda.html icin çalışsın
if (geriBildirimFormu) {
  geriBildirimFormu.addEventListener("submit", function (olay) {
    olay.preventDefault();

    const ad = document.getElementById("ad").value.trim();
    const eposta = document.getElementById("eposta").value.trim();
    const mesaj = document.getElementById("mesaj").value.trim();

    geriBildirimBasari.hidden = true;

    let hataMetni = "";
    if (ad.length < 2) {
      hataMetni = "Ad en az 2 karakter olmalı.";
    } else if (!EPOSTA_DESENI.test(eposta)) {
      hataMetni = "Geçerli bir e-posta adresi yazın.";
    } else if (mesaj.length < 10) {
      hataMetni = "Mesaj en az 10 karakter olmalı.";
    } else if (mesaj.length > 500) {
      hataMetni = "Mesaj en fazla 500 karakter olabilir.";
    }

    if (hataMetni !== "") {
      geriBildirimHata.textContent = hataMetni;
      geriBildirimHata.hidden = false;
      return;
    }

    geriBildirimHata.hidden = true;
    geriBildirimBasari.textContent = "Teşekkürler " + ad + ", geri bildiriminiz alındı.";
    geriBildirimBasari.hidden = false;
    geriBildirimFormu.reset();
  });
}

// Hafta 8: ayarlar sayfası ayarlar.html icin

const AYAR_SEHIR_DESENI = /^[A-Za-zÇĞİÖŞÜçğıöşü\s'-]{2,50}$/;

const ayarFormu = document.getElementById("ayar-formu");
const ayarHata = document.getElementById("ayar-hata");
const ayarBasari = document.getElementById("ayar-basari");

// Bu kod sadece ayar formu olan sayfada ayarlar.html icin çalışsın
if (ayarFormu) {
  // Sayfa açılınca kayıtlı ayarları forma yaz
  const kayitli = ayarlariOku();
  const secili = ayarFormu.querySelector('input[name="birim"][value="' + kayitli.birim + '"]');
  if (secili) {
    secili.checked = true;
  }
  document.getElementById("varsayilan-sehir").value = kayitli.sehir;

  ayarFormu.addEventListener("submit", function (olay) {
    olay.preventDefault();

    const birim = ayarFormu.querySelector('input[name="birim"]:checked').value;
    const sehir = document.getElementById("varsayilan-sehir").value.trim();

    ayarBasari.hidden = true;

    // Varsayılan şehir isteğe bağlı, ama yazıldıysa geçerli olmalı
    if (sehir !== "" && !AYAR_SEHIR_DESENI.test(sehir)) {
      ayarHata.textContent = "Şehir adı 2-50 karakter olmalı ve sadece harf içermelidir.";
      ayarHata.hidden = false;
      return;
    }

    ayarlariKaydet({ birim: birim, sehir: sehir });

    ayarHata.hidden = true;
    ayarBasari.textContent = "Ayarlar kaydedildi.";
    ayarBasari.hidden = false;
  });
}