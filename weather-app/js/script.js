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
  document.getElementById("sicaklik").textContent = Math.round(veri.main.temp) + " °C";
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

if (aramaFormu) { /*enter a bastığımzda yapılan olaylar */
  aramaFormu.addEventListener("submit", async function (olay) {
    olay.preventDefault();/*sayfayı yenilemeyi engeller */

    const sehir = sehirInput.value.trim();/*trim baştaki sondaki boşlukları siler */

    if (sehir === "") {
      hataGoster("Lütfen bir şehir adı yazın.");
      return;
    }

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
  });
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
      Math.round(oge.main.temp) + " °C",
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

// Hafta 6: favori şehirler ekleme, listeleme, silme ve localStorage (favoriler.html)

const FAVORI_ANAHTARI = "favoriler";

const favoriFormu = document.getElementById("favori-formu");
const favoriListesi = document.getElementById("favori-listesi");
const favoriHata = document.getElementById("favori-hata");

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

    const silButonu = document.createElement("button");
    silButonu.type = "button";
    silButonu.className = "sil-butonu";
    silButonu.textContent = "Sil";
    silButonu.addEventListener("click", function () {
      favoriSil(favori.id);
    });

    oge.appendChild(bilgi);
    oge.appendChild(silButonu);
    favoriListesi.appendChild(oge);
  });
}

// Verilen id'ye sahip favoriyi siler
function favoriSil(id) {
  const yeniListe = favorileriOku().filter(function (favori) {
    return favori.id !== id;
  });
  favorileriKaydet(yeniListe);
  favorileriListele();
}

// Bu kod sadece favori formu olan sayfada (favoriler.html) çalışsın
if (favoriFormu) {
  favorileriListele();   // sayfa açılınca kayıtlı favorileri göster

  favoriFormu.addEventListener("submit", function (olay) {
    olay.preventDefault();

    const sehir = document.getElementById("favori-sehir").value.trim();
    const not = document.getElementById("favori-not").value.trim();

    if (sehir === "") {
      favoriHata.textContent = "Lütfen bir şehir adı yazın.";
      favoriHata.hidden = false;
      return;
    }

    const favoriler = favorileriOku();

    const varMi = favoriler.some(function (favori) {
      return favori.sehir.toLocaleLowerCase("tr-TR") === sehir.toLocaleLowerCase("tr-TR");
    });

    if (varMi) {
      favoriHata.textContent = "Bu şehir zaten favorilerde.";
      favoriHata.hidden = false;
      return;
    }

    favoriler.push({
      id: Date.now(),
      sehir: sehir,
      not: not,
      tarih: new Date().toLocaleDateString("tr-TR")
    });

    favorileriKaydet(favoriler);
    favoriHata.hidden = true;
    favoriFormu.reset();
    favorileriListele();
  });
}
