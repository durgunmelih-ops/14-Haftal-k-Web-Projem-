document.addEventListener("DOMContentLoaded", () => {
  const aramaKutusu = document.getElementById("aramaKutusu");
  const kategoriFiltre = document.getElementById("kategoriFiltre");
  const siralamaSecimi = document.getElementById("siralamaSecimi");
  const filtreSifirlaBtn = document.getElementById("filtreSifirlaBtn");
  const filtreDurumMesaji = document.getElementById("filtreDurumMesaji");
  const bookGrid = document.getElementById("bookGrid");

  const VARSAYILAN_KITAPLAR = [
    {
      id: 2,
      title: "Simyacı",
      author: "Paulo Coelho",
      genre: "Klasik",
      rating: 5,
      image: "wh_e7965a60c.jpg",
      summary: "İspanya'dan Mısır piramitlerine kendi kişisel menkıbesini aramaya giden Endülüslü çoban Santiago'nun masalsı yaşam yolu.",
      note: "Kendi yolunu çizmek isteyen herkesin okuması gereken ilham verici bir klasik."
    },
    {
      id: 1,
      title: "Müthiş Psikoloji Hayır Diyebilme Sanatı",
      author: "Destek Yayınları",
      genre: "Psikoloji",
      rating: 4.5,
      image: "Ekran görüntüsü 2026-10-29 214955.png",
      summary: "\"Başkalarının beklentilerini karşılamak için harcadığınız hayat, sizin kendi hayatınız olmaktan çıkar. Kendi sınırlarınızı çizmek sevgisizlik değil; hem kendinize hem de ilişkilerinize duyduğunuz dürüst ve derin saygının bir göstergesidir.\"",
      note: "Farkındalık kazanmanız açısından ve karakterinizi şekillendirmenize yardımcı olacak bir kitap."
    }
  ];

  function anaSayfaKitaplariniYukle() {
    if (!bookGrid) return;

    let kayitliVeri = localStorage.getItem("okudugum_kitaplar_db");
    let kitaplar;

    if (!kayitliVeri) {
      kitaplar = VARSAYILAN_KITAPLAR;
      localStorage.setItem("okudugum_kitaplar_db", JSON.stringify(kitaplar));
    } else {
      kitaplar = JSON.parse(kayitliVeri);
    }

    bookGrid.innerHTML = "";

    [...kitaplar].reverse().forEach((kitap) => {
      const article = document.createElement("article");
      article.className = "book-card";
      article.dataset.puan = kitap.rating;
      article.dataset.kategori = kitap.genre;

      article.innerHTML = `
        <div class="card-image">
          <img src="${kitap.image}" alt="${kitap.title}" onerror="this.src='https://via.placeholder.com/300x400?text=Kitap+Kapagi'">
          <span class="badge">${kitap.genre}</span>
        </div>
        <div class="card-content">
          <div class="card-header">
            <h2>${kitap.title}</h2>
            <span class="rating">⭐ ${kitap.rating}/5</span>
          </div>
          <h3 class="author">${kitap.author}</h3>
          <p class="summary">
            <strong>Özet:</strong> ${kitap.summary}
          </p>
          <p class="personal-note">
            <strong>Kişisel Notum:</strong> ${kitap.note}
          </p>
        </div>
      `;
      bookGrid.appendChild(article);
    });
  }

  anaSayfaKitaplariniYukle();

  const orijinalKartlar = Array.from(document.querySelectorAll(".book-card"));

  function puanOku(kart) {
    if (kart.dataset.puan) {
      return parseFloat(kart.dataset.puan) || 0;
    }
    const eslesme = kart.textContent.match(/(\d+(?:[.,]\d+)?)\s*\/\s*5/);
    return eslesme ? parseFloat(eslesme[1].replace(",", ".")) : 0;
  }

  function baslikOku(kart) {
    const baslikElemani = kart.querySelector("h2, h3, .kitap-adi, .book-title");
    return (baslikElemani ? baslikElemani.textContent : kart.textContent).trim();
  }

  function durumOku(kart) {
    return (kart.dataset.durum || kart.dataset.kategori || kart.textContent || "").toLowerCase();
  }

  function kartlariFiltreleVeSirala() {
    const aranan = (aramaKutusu ? aramaKutusu.value : "").trim().toLowerCase();
    const secilenKategori = kategoriFiltre ? kategoriFiltre.value : "all";
    const siralamaTipi = siralamaSecimi ? siralamaSecimi.value : "varsayilan";

    let siraliKartlar = [...orijinalKartlar];

    if (siralamaTipi === "az") {
      siraliKartlar.sort((a, b) => baslikOku(a).localeCompare(baslikOku(b), "tr"));
    } else if (siralamaTipi === "za") {
      siraliKartlar.sort((a, b) => baslikOku(b).localeCompare(baslikOku(a), "tr"));
    } else if (siralamaTipi === "puan-yuksek") {
      siraliKartlar.sort((a, b) => puanOku(b) - puanOku(a));
    }

    let gorunenSayisi = 0;

    siraliKartlar.forEach((kart) => {
      const kartMetni = kart.textContent.toLowerCase();
      const kartDurumu = durumOku(kart);

      const aramaUygun = !aranan || kartMetni.includes(aranan);
      const kategoriUygun =
        secilenKategori === "all" || kartDurumu.includes(secilenKategori.toLowerCase());

      if (aramaUygun && kategoriUygun) {
        kart.style.display = "";
        gorunenSayisi++;
      } else {
        kart.style.display = "none";
      }
      if (bookGrid) bookGrid.appendChild(kart);
    });

    if (filtreDurumMesaji) {
      filtreDurumMesaji.textContent = `Gösterilen kitap: ${gorunenSayisi} / ${orijinalKartlar.length}`;
    }
  }

  if (aramaKutusu) aramaKutusu.addEventListener("input", kartlariFiltreleVeSirala);
  if (kategoriFiltre) kategoriFiltre.addEventListener("change", kartlariFiltreleVeSirala);
  if (siralamaSecimi) siralamaSecimi.addEventListener("change", kartlariFiltreleVeSirala);

  if (filtreSifirlaBtn) {
    filtreSifirlaBtn.addEventListener("click", () => {
      if (aramaKutusu) aramaKutusu.value = "";
      if (kategoriFiltre) kategoriFiltre.value = "all";
      if (siralamaSecimi) siralamaSecimi.value = "varsayilan";
      kartlariFiltreleVeSirala();
      if (filtreDurumMesaji) {
        filtreDurumMesaji.textContent = `Filtreler sıfırlandı (${orijinalKartlar.length} kitap listeleniyor)`;
      }
    });
  }

  kartlariFiltreleVeSirala();
});
