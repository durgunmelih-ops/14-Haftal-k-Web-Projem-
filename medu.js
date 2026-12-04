// Sayfa yüklendiğinde çalışacak ana JavaScript kodları
document.addEventListener('DOMContentLoaded', function () {
    
    // HTML'deki formu seçiyoruz
    const contactForm = document.querySelector('.contact-form');

    // Form gönderilmeye çalışıldığında çalışacak olay (Event Listener)
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            
            // Formdaki girdi alanlarını alıyoruz
            const nameInput = document.getElementById('name');
            const bookInput = document.getElementById('suggested-book');
            const feelingsInput = document.getElementById('feelings');

            // Değerlerin boşluklarını temizleyip kontrol ediyoruz
            if (nameInput.value.trim() === '' || bookInput.value.trim() === '' || feelingsInput.value.trim() === '') {
                e.preventDefault(); // Formun hatalı gönderilmesini engeller
                alert('Lütfen tüm alanları doldurunuz! ✨');
            } else {
                // Başarılı mesajı (Formspree'ye gitmeden hemen önce kullanıcıyı bilgilendirir)
                alert('Öneriniz için teşekkürler! Mesajınız iletiliyor... 📚');
            }
        });
    }
});
const aramaKutusu = document.getElementById("aramaKutusu");
const kitapKartlari = Array.from(document.querySelectorAll(".book-card"));

const kategoriFiltre = document.getElementById("kategoriFiltre");
const siralamaSecimi = document.getElementById("siralamaSecimi");
const kartKapsayici = kitapKartlari[0]?.parentElement;

function kartlariFiltreleVeSirala() {
  const aranan = aramaKutusu ? aramaKutusu.value.trim().toLowerCase() : "";
  const secilenDurum = kategoriFiltre ? kategoriFiltre.value : "all";
  const siralamaTuru = siralamaSecimi ? siralamaSecimi.value : "varsayilan";

  const siralanmisKartlar = [...kitapKartlari];

  if (siralamaTuru === "az" || siralamaTuru === "za") {
    siralanmisKartlar.sort((a, b) => {
      const baslikA = (a.querySelector("h2, h3")?.textContent || a.textContent).trim();
      const baslikB = (b.querySelector("h2, h3")?.textContent || b.textContent).trim();
      return siralamaTuru === "az"
        ? baslikA.localeCompare(baslikB, "tr")
        : baslikB.localeCompare(baslikA, "tr");
    });
  } else if (siralamaTuru === "puan-yuksek") {
    siralanmisKartlar.sort((a, b) => {
      const puanA = Number(a.dataset.puan || 0);
      const puanB = Number(b.dataset.puan || 0);
      return puanB - puanA;
    });
  }

  if (kartKapsayici) {
    siralanmisKartlar.forEach((kart) => kartKapsayici.appendChild(kart));
  }

  siralanmisKartlar.forEach((kart) => {
    const kartMetni = kart.textContent.toLowerCase();
    const kartDurum = kart.dataset.durum || "okundu";
    const aramaUygun = !aranan || kartMetni.includes(aranan);
    const durumUygun = secilenDurum === "all" || kartDurum === secilenDurum;

    kart.style.display = aramaUygun && durumUygun ? "" : "none";
  });
}

aramaKutusu?.addEventListener("input", kartlariFiltreleVeSirala);
kategoriFiltre?.addEventListener("change", kartlariFiltreleVeSirala);
siralamaSecimi?.addEventListener("change", kartlariFiltreleVeSirala);