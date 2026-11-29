const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const aramaFormu = document.getElementById("arama-formu");
const sehirInput = document.getElementById("sehir");
const hataMesaji = document.getElementById("hata-mesaji");

async function havaDurumuGetir(sehir) {
  const url = `${API_URL}?q=${encodeURIComponent(sehir)}&appid=${API_KEY}&units=metric&lang=tr`;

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
}


function kartiGuncelle(veri) {
  const aciklama = veri.weather[0].description;

  document.getElementById("sehir-adi").textContent = veri.name;
  document.getElementById("sicaklik").textContent = Math.round(veri.main.temp) + " °C";
  document.getElementById("aciklama").textContent =
    aciklama.charAt(0).toUpperCase() + aciklama.slice(1);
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

if (aramaFormu) {
  aramaFormu.addEventListener("submit", async function (olay) {
    olay.preventDefault();

    const sehir = sehirInput.value.trim();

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
      if (hata instanceof TypeError) {
        hataGoster("İnternet bağlantınızı kontrol edin.");
      } else {
        hataGoster(hata.message);
      }
      document.getElementById("aciklama").textContent = "--";
    }
  });
}

// tahmin.html nin 

const TAHMIN_URL = "https://api.openweathermap.org/data/2.5/forecast";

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
}

function tabloyuDoldur(liste) {
  const govde = tahminTablosu.querySelector("tbody");
  govde.innerHTML = "";   // eski satirları temizler

  // Apı 3 saatte bir veri veriyor
  const gunlukler = liste.filter(function (oge) {
    return oge.dt_txt.includes("12:00:00");
  });

  gunlukler.forEach(function (oge) {
    const satir = document.createElement("tr");

    const tarih = new Date(oge.dt * 1000).toLocaleDateString("tr-TR", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
    const aciklama = oge.weather[0].description;

    const degerler = [
      tarih,
      Math.round(oge.main.temp) + " °C",
      aciklama.charAt(0).toUpperCase() + aciklama.slice(1),
      "%" + oge.main.humidity
    ];

    degerler.forEach(function (metin) {
      const hucre = document.createElement("td");
      hucre.textContent = metin;
      satir.appendChild(hucre);
    });

    govde.appendChild(satir);
  });
}

if (tahminFormu) {
  tahminFormu.addEventListener("submit", async function (olay) {
    olay.preventDefault();

    const sehir = document.getElementById("tahmin-sehir").value.trim();

    if (sehir === "") {
      tahminHata.textContent = "Lütfen bir şehir adı yazın.";
      tahminHata.hidden = false;
      return;
    }

    tahminHata.hidden = true;

    try {
      const veri = await tahminGetir(sehir);
      tahminBaslik.textContent = veri.city.name + " için 5 günlük tahmin";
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
