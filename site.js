// Yapay Zeka Atölyesi — tüm sayfalarda ortak davranışlar
(function () {
  "use strict";

  const hafiza = {
    al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const kacis = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Yazı boyutu (sayfalar arasında hatırlanır) ----------
  const boyutlar = [100, 112.5, 125, 137.5, 150];
  let boyutSira = Number(hafiza.al("yzBoyut"));
  if (!(boyutSira >= 0 && boyutSira < boyutlar.length)) boyutSira = 1;
  const boyutUygula = () => {
    document.documentElement.style.fontSize = boyutlar[boyutSira] + "%";
    hafiza.yaz("yzBoyut", boyutSira);
  };
  boyutUygula();
  document.querySelectorAll("[data-boyut]").forEach(b => b.addEventListener("click", () => {
    boyutSira = Math.min(boyutlar.length - 1, Math.max(0, boyutSira + Number(b.dataset.boyut)));
    boyutUygula();
  }));

  // ---------- Dosyalar ----------
  const dosyalar = (typeof DOSYALAR !== "undefined" && Array.isArray(DOSYALAR)) ? DOSYALAR : [];

  // Görev sayfasındaki "İndir" düğmesi
  document.querySelectorAll("[data-indir]").forEach(alan => {
    const d = dosyalar.find(x => String(x.gorev) === alan.dataset.indir);
    alan.innerHTML = d
      ? `<a class="dugme adim-dugme" href="${kacis(d.dosya)}" download>⬇ PDF'i indir</a>`
      : `<span class="dosya-yok">Dosya henüz eklenmedi</span>`;
  });

  // Dosyalar sayfasındaki liste
  const liste = document.getElementById("dosya-listesi");
  if (liste) {
    liste.innerHTML = dosyalar.length
      ? dosyalar.map(d => `
        <li class="dosya-kart">
          <span class="dosya-kart-ikon" aria-hidden="true">📄</span>
          <div class="dosya-kart-bilgi"><strong>${kacis(d.baslik)}</strong><span>${kacis(d.aciklama)}</span></div>
          <a class="dugme dugme-kucuk" href="${kacis(d.dosya)}" download>⬇ İndir</a>
        </li>`).join("")
      : `<li class="dosya-yok">Henüz dosya eklenmedi.</li>`;
  }

  // ---------- Görev tamamlama ----------
  const tamamDugme = document.querySelector("[data-tamam]");
  if (tamamDugme) {
    const anahtar = "yzGorev" + tamamDugme.dataset.tamam;
    const goster = bitti => {
      tamamDugme.setAttribute("aria-pressed", String(bitti));
      tamamDugme.textContent = bitti ? "✓ Tamamlandı" : "Tamamladım";
    };
    goster(hafiza.al(anahtar) === "1");
    tamamDugme.addEventListener("click", () => {
      const bitti = tamamDugme.getAttribute("aria-pressed") !== "true";
      hafiza.yaz(anahtar, bitti ? "1" : "0");
      goster(bitti);
    });
  }
  document.querySelectorAll("[data-gorev-kart]").forEach(kart => {
    if (hafiza.al("yzGorev" + kart.dataset.gorevKart) === "1") {
      kart.classList.add("bitti");
      kart.querySelector(".gorev-kart-no").setAttribute("aria-label", "Tamamlandı");
    }
  });

  // ---------- NotebookLM animasyonları ----------
  const ANIMASYONLAR = {
    temel: [
      { baslik: "Yeni bir not defteri açın",
        metin: "<strong>notebooklm.google.com</strong> adresine Google hesabınızla girin ve <strong>Yeni oluştur</strong> düğmesine tıklayın." },
      { baslik: "Kaynağınızı ekleyin",
        metin: "Soldaki <strong>Kaynaklar</strong> bölümünden <strong>Kaynak ekle</strong>'ye tıklayın ve PDF'inizi seçin." },
      { baslik: "Sorunuzu sorun",
        metin: "Ortadaki <strong>Sohbet</strong> kutusuna sorunuzu yazın. NotebookLM yalnızca yüklediğiniz kaynaklara bakarak cevap verir." },
      { baslik: "Cevabı kaynağından kontrol edin",
        metin: "Cevaptaki <strong>küçük numaralara</strong> tıklayın. Solda, bilginin belgede geçtiği yer vurgulanır." },
      { baslik: "Stüdyo'dan hazır çıktı alın",
        metin: "Sağdaki <strong>Stüdyo</strong>'da tek tıkla <strong>Sesli Özet</strong>, <strong>Zihin Haritası</strong>, <strong>Bilgi Kartları</strong> ya da <strong>Test</strong> oluşturabilirsiniz." }
    ],
    coklu: [
      { baslik: "Birkaç kaynak ekleyin",
        metin: "Aynı not defterine istediğiniz kadar belge ekleyebilirsiniz: makaleler, ders notları, web siteleri, YouTube videoları. Hepsi solda <strong>alt alta</strong> listelenir." },
      { baslik: "Kaynakları karşılaştırın",
        metin: "\"Bu kaynaklar X konusunda nerede ayrışıyor?\" gibi sorular sorun. Cevaptaki <strong>numaraların rengi</strong>, bilginin hangi belgeden geldiğini gösterir." },
      { baslik: "Hangi kaynakların kullanılacağını seçin",
        metin: "Her kaynağın yanında bir <strong>işaret kutusu</strong> var. İşareti kaldırdığınız belge cevaplarda <strong>kullanılmaz</strong>. Sadece belli belgelerle çalışmak için idealdir." },
      { baslik: "Her kaynağın kendi özetine bakın",
        metin: "Soldaki bir belgenin adına tıklayın. O belgenin <strong>kısa özeti</strong> ve <strong>ana konuları</strong> açılır. Hangi belgede ne olduğunu hızlıca hatırlarsınız." }
    ]
  };

  const hareketAzalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".nlm[data-animasyon]").forEach(nlm => {
    const adimlar = ANIMASYONLAR[nlm.dataset.animasyon];
    if (!adimlar) return;
    const sayac = nlm.querySelector(".nlm-sayac");
    const baslik = nlm.querySelector(".nlm-anlatim h3");
    const metin = nlm.querySelector(".nlm-metin");
    const noktaKap = nlm.querySelector(".nlm-noktalar");
    const oynatDugme = nlm.querySelector(".nlm-oynat");

    noktaKap.innerHTML = adimlar.map((_, i) => `<button type="button" aria-label="Adım ${i + 1}">${i + 1}</button>`).join("");
    const noktalar = [...noktaKap.children];

    let simdiki = 0, oynuyor = !hareketAzalt, zamanlayici = null;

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
      if (oynuyor) zamanlayici = setTimeout(() => { goster(simdiki + 1); zamanla(); }, 7000);
    };
    let gorundu = false;
    const oynatma = durum => {
      if (!durum) gorundu = true; // kullanıcı müdahale ettiyse başa sarma
      oynuyor = durum;
      oynatDugme.textContent = oynuyor ? "⏸ Durdur" : "▶ Oynat";
      oynatDugme.setAttribute("aria-pressed", String(oynuyor));
      zamanla();
    };

    nlm.querySelector(".nlm-ileri").addEventListener("click", () => { goster(simdiki + 1); oynatma(false); });
    nlm.querySelector(".nlm-geri").addEventListener("click", () => { goster(simdiki - 1); oynatma(false); });
    oynatDugme.addEventListener("click", () => oynatma(!oynuyor));
    noktalar.forEach((n, j) => n.addEventListener("click", () => { goster(j); oynatma(false); }));

    // Ekrana gelince baştan başlasın
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(g => {
        if (g[0].isIntersecting && !gorundu) { gorundu = true; goster(0); zamanla(); }
      }, { threshold: 0.4 }).observe(nlm);
    }
    goster(0);
    oynatma(oynuyor);
  });
})();
