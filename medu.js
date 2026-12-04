document.addEventListener("DOMContentLoaded", () => {
  const aramaKutusu = document.getElementById("aramaKutusu");
  const kategoriFiltre = document.getElementById("kategoriFiltre");
  const siralamaSecimi = document.getElementById("siralamaSecimi");
  const filtreSifirlaBtn = document.getElementById("filtreSifirlaBtn");
  const filtreDurumMesaji = document.getElementById("filtreDurumMesaji");
  const listeKapsayici = document.querySelector(".book-grid") || document.body;
  const orijinalKartlar = Array.from(document.querySelectorAll(".book-card, .kitap-karti, article"));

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
    return (kart.dataset.durum || kart.textContent || "").toLowerCase();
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
      listeKapsayici.appendChild(kart);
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