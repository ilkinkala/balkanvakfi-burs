# Kurulum ve Yayına Alma (Setup & Go-Live)

Bu site Balkan Vakfı burs başvurularını uçtan uca yürütür. Aşağıdaki adımlar sırayla yapılmalı.

## 0. Yerelde çalıştırma
```bash
npm install
npm run dev      # http://localhost:3000
```
`.env.local` zaten dolu (özel Supabase projesi `zvjutdflvaorbgfmkvwk`).

## 1. Yönetici / Kurul hesaplarını oluşturma
Roller elle atanır. Önce ilgili kişi siteden **Kayıt Ol** ile hesap açar, sonra Supabase
SQL Editor'de (proje: balkanvakfi-burs) şu komutu çalıştırın:
```sql
-- Yönetim (her şeyi yapar, kesin onay verir, dönem ayarlarını değiştirir)
update public.profiles set is_admin = true where email = 'yonetici@ornek.com';

-- Değerlendirme Kurulu (başvuruları ilk inceler, yönetime gönderir/düzeltme ister)
update public.profiles set is_council_member = true where email = 'kurul@ornek.com';
```
Bu kişiler artık `/panel` adresine erişebilir.

## 2. E-posta doğrulama (ÖNEMLİ — 300+ başvuru için)
Supabase'in yerleşik e-posta servisi **saatte sadece birkaç e-posta** gönderir; 300 başvuru
için yetersizdir. İki seçenek:

- **Önerilen:** Supabase → Authentication → **SMTP Settings** bölümünden kendi SMTP'nizi
  bağlayın (Resend / SendGrid / kurumsal e-posta). Böylece doğrulama e-postaları sorunsuz gider.
- **Alternatif (SMTP yoksa):** Supabase → Authentication → Providers → Email → **"Confirm email"**
  seçeneğini KAPATIN. O zaman kullanıcılar kayıt olur olmaz giriş yapabilir (site bunu otomatik
  destekler; e-posta doğrulaması istenmez). Kimlik doğrulaması zaten yüklenen belgelerle yapılır.

## 3. Yayına alma (Vercel)
```bash
npm i -g vercel      # bir kez
vercel               # ilk kurulum (proje adı: balkanvakfi-burs)
vercel --prod        # canlı yayın
```
Vercel proje ayarlarında iki ortam değişkenini ekleyin (Production + Preview):
```
NEXT_PUBLIC_SUPABASE_URL=https://zvjutdflvaorbgfmkvwk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<.env.local içindeki anon anahtar>
```

## 4. Supabase Auth URL ayarları
Supabase → Authentication → **URL Configuration**:
- **Site URL:** yayına aldığınız adres (örn. `https://burs.balkanvakfi.org.tr`).
- **Redirect URLs** listesine ekleyin: `https://burs.balkanvakfi.org.tr/auth/callback`
  (ve test için `http://localhost:3000/auth/callback`).

## 5. Alan adı + WordPress menüsü
Ayrı domaine gerek YOK. Mevcut alan adında **alt alan adı** kullanın:
1. Vercel → proje → Settings → Domains → `burs.balkanvakfi.org.tr` ekleyin.
2. Alan adı sağlayıcınızda (WordPress/hosting DNS) bir **CNAME** kaydı ekleyin:
   `burs` → `cname.vercel-dns.com` (Vercel size tam değeri gösterir).
3. WordPress yönetiminde: Görünüm → Menüler → "Özel Bağlantı" ile
   `https://burs.balkanvakfi.org.tr` adresini "Burs Başvurusu" adıyla menüye ekleyin.

Başvuran WordPress menüsünden "Burs Başvurusu"na tıklar → başvuru sistemine gelir. Aynı marka,
aynı alan adı ailesi; WordPress sitenize hiç dokunulmaz.

## 6. Başvuru dönemini açma/kapama
Yönetici olarak `/panel/ayarlar` sayfasından başvuruları açıp kapatabilir, açılış/kapanış
tarihi verebilirsiniz. (Veritabanında dönem şu an **açık** olarak ayarlı.)

## Notlar
- Belgeler özel (private) bir depoda tutulur; yalnızca başvuran ve kurul, süreli imzalı
  bağlantılarla erişir.
- PDF: kurul üyesi `/panel/[id]` sayfasında "Yazdır / PDF" ile başvurunun tam çıktısını alır.
