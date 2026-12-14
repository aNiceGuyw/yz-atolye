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

  // ---------- Telefonda menü ----------
  const menuDugme = document.querySelector(".menu-dugme");
  if (menuDugme) menuDugme.addEventListener("click", () => {
    const acik = document.getElementById("izlence").classList.toggle("acik");
    menuDugme.setAttribute("aria-expanded", String(acik));
  });

  // ---------- Dosyalar ----------
  const dosyalar = (typeof DOSYALAR !== "undefined" && Array.isArray(DOSYALAR)) ? DOSYALAR : [];

  // Görev sayfasındaki "İndir" düğmesi
  document.querySelectorAll("[data-indir]").forEach(alan => {
    const d = dosyalar.find(x => String(x.gorev) === alan.dataset.indir);
    alan.innerHTML = d
      ? `<a class="dugme adim-dugme" href="${kacis(d.dosya)}" download><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg> PDF'i indir</a>`
      : `<span class="dosya-yok">Dosya henüz eklenmedi</span>`;
  });

  // Dosyalar sayfasındaki liste
  const liste = document.getElementById("dosya-listesi");
  if (liste) {
    liste.innerHTML = dosyalar.length
      ? dosyalar.map(d => `
        <li class="dosya-kart">
          <span class="dosya-kart-ikon nie-ikon"><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/></svg></span>
          <div class="dosya-kart-bilgi"><strong>${kacis(d.baslik)}</strong><span>${kacis(d.aciklama)}</span></div>
          <a class="dugme dugme-kucuk" href="${kacis(d.dosya)}" download><svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg> İndir</a>
        </li>`).join("")
      : `<li class="dosya-yok">Henüz dosya eklenmedi.</li>`;
  }

  const hareketAzalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Görev tamamlama ----------
  const TOPLAM_GOREV = 8;
  const bittiMi = n => hafiza.al("yzGorev" + n) === "1";
  const bitenSayisi = () => Array.from({ length: TOPLAM_GOREV }, (_, i) => i + 1).filter(bittiMi).length;

  // Kutlama: konfeti
  const konfeti = tuval => {
    const dpr = window.devicePixelRatio || 1, w = innerWidth, h = innerHeight;
    tuval.width = w * dpr; tuval.height = h * dpr;
    const c = tuval.getContext("2d"); c.scale(dpr, dpr);
    const renkler = ["#3B6B52", "#F6E27A", "#44689C", "#A2731D", "#85507E", "#8DB39E", "#F2C94C"];
    const parcalar = Array.from({ length: 170 }, (_, i) => {
      const soldan = i % 2 === 0;
      return {
        x: soldan ? -10 : w + 10, y: h * 0.75,
        vx: (soldan ? 1 : -1) * (6 + Math.random() * 11), vy: -(10 + Math.random() * 13),
        g: 0.32 + Math.random() * 0.12, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35,
        s: 7 + Math.random() * 7, renk: renkler[i % renkler.length]
      };
    });
    const bas = performance.now(), SURE = 2800;
    const kare = t => {
      const gecen = t - bas;
      c.clearRect(0, 0, w, h);
      for (const p of parcalar) {
        p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.globalAlpha = Math.max(0, 1 - Math.max(0, gecen - 1600) / 1200);
        c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.renk; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore();
      }
      if (gecen < SURE && !tuval.closest("[hidden]")) requestAnimationFrame(kare); else c.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(kare);
  };

  const tamamDugme = document.querySelector("[data-tamam]");
  const panel = document.getElementById("tamam-panel");
  if (tamamDugme && panel) {
    const no = Number(tamamDugme.dataset.tamam);
    const cubuk = document.getElementById("tamam-cubuk");
    const cubukBilgi = cubuk.querySelector(".tamam-cubuk-bilgi");
    const cubukBitti = cubuk.querySelector(".tamam-cubuk-bitti");

    const durumGuncelle = () => {
      const bitti = bittiMi(no);
      tamamDugme.hidden = bitti; cubukBilgi.hidden = bitti; cubukBitti.hidden = !bitti;
      cubuk.classList.toggle("bitti", bitti);
      document.querySelectorAll(`[data-gorev-kart="${no}"]`).forEach(k => k.classList.toggle("bitti", bitti));
    };
    const kutlamaAc = () => {
      const biten = bitenSayisi(), hepsi = biten === TOPLAM_GOREV;
      panel.querySelectorAll(".tamam-ilerleme span").forEach((s, i) => {
        s.classList.toggle("dolu", bittiMi(i + 1));
        s.classList.toggle("yeni", i + 1 === no);
      });
      panel.querySelector("#kutlama-baslik").textContent = hepsi ? "Hepsini bitirdiniz!" : "Tebrikler!";
      panel.querySelector(".tamam-metin").textContent = hepsi
        ? "Bu haftanın bütün görevlerini tamamladınız. Eline sağlık!"
        : `${TOPLAM_GOREV} görevden ${biten} tanesini bitirdiniz.`;
      panel.hidden = false;
      document.body.classList.add("kutlama-acik");
      (panel.querySelector(".dugmeler .dugme") || panel.querySelector(".geri-al")).focus();
      if (!hareketAzalt) konfeti(panel.querySelector(".konfeti"));
    };
    const kutlamaKapat = () => {
      panel.hidden = true;
      document.body.classList.remove("kutlama-acik");
    };

    durumGuncelle();
    tamamDugme.addEventListener("click", () => {
      hafiza.yaz("yzGorev" + no, "1");
      durumGuncelle();
      kutlamaAc();
    });
    panel.addEventListener("click", e => { if (e.target === panel) { kutlamaKapat(); cubukBitti.querySelector("a")?.focus(); } });
    document.addEventListener("keydown", e => {
      if (panel.hidden) return;
      if (e.key === "Escape") { kutlamaKapat(); cubukBitti.querySelector("a")?.focus(); }
      if (e.key === "Tab") {
        const odak = [...panel.querySelectorAll("a, button")];
        const ilk = odak[0], son = odak[odak.length - 1];
        if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
        else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
      }
    });
    panel.querySelector(".geri-al").addEventListener("click", () => {
      hafiza.yaz("yzGorev" + no, "0");
      kutlamaKapat();
      durumGuncelle();
      tamamDugme.focus();
    });
  }

  document.querySelectorAll("[data-gorev-kart]").forEach(kart => {
    if (bittiMi(kart.dataset.gorevKart)) {
      kart.classList.add("bitti");
      kart.querySelector(".gorev-kart-no")?.setAttribute("aria-label", "Tamamlandı");
      kart.setAttribute("title", "Tamamlandı");
    }
  });
  const hepsiBitti = document.getElementById("hepsi-bitti");
  if (hepsiBitti) hepsiBitti.hidden = bitenSayisi() !== TOPLAM_GOREV;

  // ---------- NotebookLM animasyonu ----------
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
      { baslik: "İsterseniz daha fazla kaynak ekleyin",
        metin: "Aynı not defterine birden fazla belge ekleyebilirsiniz. NotebookLM hepsini birlikte okur. Cevaptaki numaraların <strong>rengi</strong>, bilginin hangi belgeden geldiğini gösterir." },
      { baslik: "Stüdyo'dan hazır çıktı alın",
        metin: "Sağdaki <strong>Stüdyo</strong>'da tek tıkla <strong>Sesli Özet</strong>, <strong>Zihin Haritası</strong>, <strong>Bilgi Kartları</strong> ya da <strong>Test</strong> oluşturabilirsiniz." }
    ]
  };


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
      oynatDugme.textContent = oynuyor ? "Durdur" : "Oynat";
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

// ---------- E-posta kopyalama ----------
document.querySelectorAll("[data-kopyala]").forEach(dugme => {
  dugme.addEventListener("click", async () => {
    const metin = (dugme.dataset.konu ? "Konu: " + dugme.dataset.konu + "\n\n" : "") + document.getElementById(dugme.dataset.kopyala).innerText;
    try {
      await navigator.clipboard.writeText(metin);
    } catch {
      const alan = document.createElement("textarea");
      alan.value = metin; document.body.appendChild(alan); alan.select();
      document.execCommand("copy"); alan.remove();
    }
    const eski = dugme.textContent;
    dugme.textContent = "Kopyalandı, şimdi Gemini'ye yapıştırın";
    dugme.classList.add("kopyalandi");
    setTimeout(() => { dugme.textContent = eski; dugme.classList.remove("kopyalandi"); }, 3500);
  });
});
