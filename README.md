# mcanoz.com.tr

Mehmet Can Öz (`www.mcanoz.com.tr`) kişisel web sitesi ve etkileşimli mühendislik laboratuvarı.  
**Sıfır harici kütüphane (`0 npm runtime deps`)**, saf HTML/CSS/Vanilla JS ve **Cloudflare Workers** üzerinde yüksek hızda çalışacak şekilde tasarlanmıştır.

## Öne Çıkan Özellikler

- **Donanım & Sinyal Estetiği:** Elektrik-Elektronik + Yazılım kimliğini yansıtan teknik antet, `1px` şematik çizgiler, mekanik anahtarlar ve açık/koyu tema geçişi.
- **Canlı Sinyal Osiloskopu (`CH1`):** Sinüs, Fourier harmonik toplamı, PWM (%65 duty) ve AM taşıyıcı dalga modlarında imleçle gerçek zamanlı etkileşim (`IntersectionObserver` ile görünmezken sıfır CPU tüketir).
- **X-Ray Mühendis Modu (`[X]` tuşu):** Tek tuşla tüm DOM katmanlarının piksel ölçülerini, düğüm sayısını ve blueprint ızgarasını gösteren canlı analiz katmanı.
- **Terminalden `curl` Kartviziti:**
  ```bash
  curl -sL https://www.mcanoz.com.tr
  curl -sL https://www.mcanoz.com.tr/vcard.vcf > Mehmet-Can-Oz.vcf
  ```
- **Saf Matematiksel SVG QR Kartvizit:** Harici kütüphane olmadan Reed-Solomon $GF(2^8)$ hata düzeltmesiyle istemcide üretilen ISO/IEC 18004 uyumlu Web & MECARD QR kodu.
- **3 Kanallı Mühendislik Laboratuvarı:**
  - `CH-A`: Tarayıcı içi canlı **Naif Kod vs. Optimal Kod** mikrosaniye benchmark motoru
  - `CH-B`: Sıfır kayıtlı (zero-log) **Tarayıcı Güvenlik & Gizlilik Aynası**
  - `CH-C`: Mühendislik sinyal notları & Türkçe Wikipedia rastgele madde keşfi
- **İronik "Şişkin Modern Web" Simülatörü:** Saf ve optimal kod felsefesini mizahi biçimde kanıtlayan interaktif deneyim.
- **Süper-Terminal (`mcanoz@web`) & Mini-CTF:** `Tab` tamamlama, komut geçmişi, `neofetch`, gerçek `ping` RTT kıvılcım grafiği, `curl` önizlemesi ve `ctf` / `xor` sinyal çözme bulmacası.

## Dosya Yapısı

- `public/index.html` — Semantik HTML5 iskeleti (JS kapalıyken bile kartvizit, `.vcf` ve tüm saha notları %100 çalışır)
- `public/styles.css` — Donanım-sinyal tasarım sistemi, koyu/açık tema ve X-Ray modu stilleri
- `public/app.js` — Sıfır bağımlılıklı istemci motoru (Osiloskop, QR üretici, Benchmark, Güvenlik Aynası, Terminal & CTF)
- `public/avatar.jpg` — Profil fotoğrafı ve site ikonu
- `public/robots.txt` & `public/sitemap.xml` — Arama motoru yapılandırması
- `src/worker.js` — Cloudflare Worker uç katmanı (`curl` ANSI kartviziti, `/api/edge` telemetrisi ve `/vcard.vcf`)
- `wrangler.jsonc` — Cloudflare Workers + Static Assets yapılandırması (`silent-snowflake-c8a0`)

## Yayınlama (Cloudflare Workers)

Cloudflare Dashboard üzerinden `silent-snowflake-c8a0` Worker'ının **Settings → Build** bağlantısı ile her `main` push'u otomatik olarak yayınlanır.
