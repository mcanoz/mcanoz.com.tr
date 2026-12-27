# mcanoz.com.tr

Mehmet Can Öz (`www.mcanoz.com.tr`) kişisel web sitesinin kaynak dosyaları.

## Yapı

- `public/index.html` — Ana sayfa (kişisel kartvizit ve notlar)
- `public/avatar.jpg` — Profil fotoğrafı ve site ikonu
- `public/robots.txt` — Arama motoru tarama kuralları
- `public/sitemap.xml` — Site haritası
- `wrangler.jsonc` — Cloudflare Workers Static Assets yapılandırması (`silent-snowflake-c8a0`)

## Yayınlama (Cloudflare Workers)

Bu repo Cloudflare Workers **Static Assets** ile yayınlanmak üzere yapılandırılmıştır. Cloudflare Dashboard üzerinden `silent-snowflake-c8a0` Worker'ının **Settings → Build** bölümünden bu repoya bağlandığında her `main` push'u otomatik olarak yayınlanır.
