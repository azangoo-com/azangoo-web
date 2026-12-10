صفحه‌های شهر مثل صفحهٔ اصلی

۱) روی سایت: فایل‌های این زیپ را جایگزین کنید (index.html، js/، css/، tools/، چهار صفحهٔ fa/en/ur/ar ).
۲) برای همهٔ شهرها، روی کامپیوتر خودتان (با فایل کامل data/cities.json) این را اجرا کنید:

   PAGES_ONLY=1 node tools/build-pages.js

   فقط پوشه‌های prayer-times را دوباره می‌سازد. sitemap.xml، fa/app، app-privacy و صفحه‌های terms/privacy/widget را دست نمی‌زند.

۳) هرگز بدون PAGES_ONLY=1 اجرا نکنید: حالت کامل کل پوشه‌های fa/en/ur/ar را پاک می‌کند (از جمله fa/app).
