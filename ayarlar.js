/*
  =====================================================
  DOSYA AYARLARI — Siteye PDF eklemek için burayı düzenleyin
  =====================================================

  1) PDF dosyanızı "dosyalar" klasörüne yükleyin.
     Dosya adında Türkçe karakter ve boşluk KULLANMAYIN.
     İyi:  hucre-bolunmesi.pdf      Kötü: Hücre Bölünmesi.pdf

  2) Aşağıdaki listede ilgili satırın "dosya" kısmına
     dosyanın adını yazın.

  "gorev" alanı dosyanın hangi görevin içinde de
  görüneceğini belirler (1'den 7'ye kadar). Boş bırakırsanız
  dosya sadece "Dosyalar" bölümünde görünür.

  Yeni dosya eklemek için { ... }, bloğunu kopyalayıp
  altına yapıştırmanız yeterli. Virgülleri unutmayın.
*/

const DOSYALAR = [
  {
    baslik: "İşletme ders notu",
    aciklama: "GGY 107 İşletme, Doç. Dr. Erol Demir, Ankara Üniversitesi Açık Ders Malzemeleri. Görev 1-4'te bu dosyayı kullanacağız.",
    dosya: "dosyalar/isletme-ders-notu.pdf",
    gorev: 1
  },
  {
    baslik: "Örnek konut sigortası poliçesi",
    aciklama: "Görev 6 için hazırlanmış kurgusal poliçe. Şirket, kişiler ve rakamlar gerçek değildir.",
    dosya: "dosyalar/ornek-konut-sigortasi.pdf",
    gorev: 6
  }
];
