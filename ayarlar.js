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
  görüneceğini belirler (1, 2 veya 3). Boş bırakırsanız
  dosya sadece "Dosyalar" bölümünde görünür.

  Yeni dosya eklemek için { ... }, bloğunu kopyalayıp
  altına yapıştırmanız yeterli. Virgülleri unutmayın.
*/

const DOSYALAR = [
  {
    baslik: "Görev 1 – Özetlenecek ders metni",
    aciklama: "Gemini'ye yükleyip özetleteceğiniz örnek metin.",
    dosya: "dosyalar/gorev1-ders-metni.pdf",
    gorev: 1
  },
  {
    baslik: "Görev 2 – Soru yazdırılacak konu",
    aciklama: "Bu metinden yapay zekaya sınav sorusu yazdıracaksınız.",
    dosya: "dosyalar/gorev2-konu-metni.pdf",
    gorev: 2
  }
];
