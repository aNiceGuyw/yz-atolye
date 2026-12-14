// Yapay Zeka Atölyesi — sayfa davranışları
(function () {
  "use strict";

  // ---------- Hafıza (tarayıcı izin vermezse sessizce geç) ----------
  const hafiza = {
    al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // ---------- Yazı boyutu ----------
  const boyutlar = [100, 112.5, 125, 137.5, 150];
  let boyutSira = Number(hafiza.al("yzBoyut"));
  if (!(boyutSira >= 0 && boyutSira < boyutlar.length)) boyutSira = 1;
  const boyutUygula = () => {
    document.documentElement.style.fontSize = boyutlar[boyutSira] + "%";
    hafiza.yaz("yzBoyut", boyutSira);
  };
  boyutUygula();
  document.querySelectorAll("[data-boyut]").forEach(b => {
    b.addEventListener("click", () => {
      boyutSira = Math.min(boyutlar.length - 1, Math.max(0, boyutSira + Number(b.dataset.boyut)));
      boyutUygula();
    });
  });

  // ---------- Dosyalar ----------
  const dosyalar = (typeof DOSYALAR !== "undefined" && Array.isArray(DOSYALAR)) ? DOSYALAR : [];
  const kacis = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const dosyaKarti = (d, not) => `
    <div class="dosya-kart">
      <span class="dosya-kart-ikon" aria-hidden="true">📄</span>
      <div class="dosya-kart-bilgi">
        <strong>${kacis(d.baslik)}</strong>
        <span>${kacis(not || d.aciklama)}</span>
      </div>
      <a class="dugme" href="${kacis(d.dosya)}" download>⬇ PDF'i indir</a>
    </div>`;

  document.querySelectorAll(".gorev-dosya").forEach(alan => {
    const d = dosyalar.find(x => String(x.gorev) === alan.dataset.gorev);
    if (d) alan.innerHTML = dosyaKarti(d, alan.dataset.not);
  });

  const liste = document.getElementById("dosya-listesi");
  if (liste) {
    liste.innerHTML = dosyalar.length
      ? dosyalar.map(d => `<li>${dosyaKarti(d)}</li>`).join("")
      : `<li class="dosya-yok">Henüz dosya eklenmedi.</li>`;
  }

  // ---------- Görev ilerlemesi ----------
  const kutular = [...document.querySelectorAll("[data-gorev-tamam]")];
  const dolu = document.getElementById("ilerleme-dolu");
  const ilerlemeMetin = document.getElementById("ilerleme-metin");
  const ilerlemeGuncelle = () => {
    const biten = kutular.filter(k => k.checked).length;
    dolu.style.width = (biten / kutular.length * 100) + "%";
    ilerlemeMetin.textContent = biten === kutular.length
      ? `Tebrikler! ${kutular.length} görevin hepsini tamamladınız 🎉`
      : `${kutular.length} görevden ${biten} tanesi tamamlandı`;
  };
  kutular.forEach(k => {
    const anahtar = "yzGorev" + k.dataset.gorevTamam;
    k.checked = hafiza.al(anahtar) === "1";
    k.closest(".gorev").classList.toggle("bitti", k.checked);
    k.addEventListener("change", () => {
      hafiza.yaz(anahtar, k.checked ? "1" : "0");
      k.closest(".gorev").classList.toggle("bitti", k.checked);
      ilerlemeGuncelle();
    });
  });
  ilerlemeGuncelle();

  // ---------- NotebookLM adım adım animasyon ----------
  const nlm = document.getElementById("nlm");
  if (!nlm) return;

  const adimlar = [
    { baslik: "Yeni bir not defteri açın",
      metin: "<strong>notebooklm.google.com</strong> adresine Google hesabınızla girin ve <strong>Yeni oluştur</strong> düğmesine tıklayın." },
    { baslik: "Kaynağınızı ekleyin",
      metin: "Soldaki <strong>Kaynaklar</strong> bölümünden <strong>Kaynak ekle</strong>'ye tıklayın ve PDF'inizi seçin. PDF dışında web sitesi, YouTube videosu ya da Google Dokümanı da ekleyebilirsiniz." },
    { baslik: "Sorunuzu sorun",
      metin: "Ortadaki <strong>Sohbet</strong> kutusuna sorunuzu yazın. NotebookLM yalnızca yüklediğiniz kaynaklara bakarak cevap verir." },
    { baslik: "Cevabı kaynağından kontrol edin",
      metin: "Cevaptaki <strong>küçük numaralara</strong> tıklayın. Solda, bilginin belgede geçtiği yer vurgulanır. Kontrol etmenin en kolay yolu budur." },
    { baslik: "Stüdyo'dan hazır çıktı alın",
      metin: "Sağdaki <strong>Stüdyo</strong>'da tek tıkla <strong>Sesli Özet</strong>, <strong>Zihin Haritası</strong>, <strong>Bilgi Kartları</strong> ya da <strong>Test</strong> oluşturabilirsiniz. Hazırlanması birkaç dakika sürebilir." }
  ];

  const sayac = document.getElementById("nlm-sayac");
  const baslik = document.getElementById("nlm-baslik");
  const metin = document.getElementById("nlm-metin");
  const noktalar = [...nlm.querySelectorAll("[data-adim]")].filter(el => el.tagName === "BUTTON");
  const oynatDugme = document.getElementById("nlm-oynat");
  const hareketAzalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let simdiki = 0;
  let oynuyor = !hareketAzalt;
  let zamanlayici = null;

  const goster = i => {
    simdiki = (i + adimlar.length) % adimlar.length;
    nlm.dataset.adim = simdiki;
    sayac.textContent = `Adım ${simdiki + 1} / ${adimlar.length}`;
    baslik.textContent = adimlar[simdiki].baslik;
    metin.innerHTML = adimlar[simdiki].metin;
    noktalar.forEach((n, j) => j === simdiki ? n.setAttribute("aria-current", "step") : n.removeAttribute("aria-current"));
  };

  const zamanla = () => {
    clearTimeout(zamanlayici);
    if (oynuyor) zamanlayici = setTimeout(() => { goster(simdiki + 1); zamanla(); }, 6500);
  };

  const oynatmaDurumu = durum => {
    oynuyor = durum;
    oynatDugme.textContent = oynuyor ? "⏸ Durdur" : "▶ Oynat";
    oynatDugme.setAttribute("aria-pressed", String(oynuyor));
    zamanla();
  };

  document.getElementById("nlm-ileri").addEventListener("click", () => { goster(simdiki + 1); oynatmaDurumu(false); });
  document.getElementById("nlm-geri").addEventListener("click", () => { goster(simdiki - 1); oynatmaDurumu(false); });
  oynatDugme.addEventListener("click", () => oynatmaDurumu(!oynuyor));
  noktalar.forEach((n, j) => n.addEventListener("click", () => { goster(j); oynatmaDurumu(false); }));

  // Ekranda görünmüyorsa animasyonu bekletme; görünür olunca baştan başlat
  let gorundu = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(girisler => {
      girisler.forEach(g => {
        if (g.isIntersecting && !gorundu) { gorundu = true; goster(0); zamanla(); }
      });
    }, { threshold: 0.4 }).observe(nlm);
  } else {
    zamanla();
  }

  goster(0);
  oynatmaDurumu(oynuyor);
})();
