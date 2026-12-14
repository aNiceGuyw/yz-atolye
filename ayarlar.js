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
  görüneceğini belirler (1, 2, 3 veya 4). Boş bırakırsanız
  dosya sadece "Dosyalar" bölümünde görünür.

  Yeni dosya eklemek için { ... }, bloğunu kopyalayıp
  altına yapıştırmanız yeterli. Virgülleri unutmayın.
*/

const DOSYALAR = [
  {
    baslik: "İşletme ders notu",
    aciklama: "GGY 107 İşletme, Doç. Dr. Erol Demir, Ankara Üniversitesi Açık Ders Malzemeleri. Bütün görevlerde bu dosyayı kullanacağız.",
    dosya: "dosyalar/isletme-ders-notu.pdf",
    gorev: 1
  }
];
