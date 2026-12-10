/* Copyright (c) 2026 azangoo.com. All rights reserved.
   Copying, reuse, modification or redistribution of this code, or of its calculations,
   is prohibited without written permission. See the Terms and conditions page. */
/* City pages: the times are written at build time, then recalculated here for the visitor's current day.
   Needs js/azangoo-prayer-times.js. The page still shows the built values if this script does not run. */
(function () {
  'use strict';
  var main = document.querySelector('[data-lat][data-lng][data-zone]');
  if (!main || !window.AzangooPrayerTimes) return;

  var lang = main.getAttribute('data-lang') || 'en';
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ur: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩', en: '0123456789' };
  function fmt(s) {
    var set = DIGITS[lang] || DIGITS.en;
    return String(s).replace(/\d/g, function (d) { return set[+d]; });
  }

  function update() {
    var t = window.AzangooPrayerTimes.calculateForNow({
      latitude: parseFloat(main.getAttribute('data-lat')),
      longitude: parseFloat(main.getAttribute('data-lng')),
      zoneName: main.getAttribute('data-zone'),
      now: Date.now()
    });
    document.querySelectorAll('td[data-t]').forEach(function (cell) {
      var key = cell.getAttribute('data-t');
      if (t[key]) cell.textContent = fmt(t[key]);
    });
  }

  /* the link back to the main page is named "main page" in every language */
  var MAIN_LABEL = { fa: 'باز کردن صفحه اصلی', en: 'Open the main page', ur: 'مرکزی صفحہ کھولیں', ar: 'افتح الصفحة الرئيسية' };
  var label = MAIN_LABEL[document.documentElement.lang] || MAIN_LABEL.en;
  document.querySelectorAll('a[href*="index.html?lat="]').forEach(function (a) { a.textContent = label; });

  update();
  /* recalculate after midnight and every few minutes, so a long-open page stays right */
  setInterval(update, 5 * 60 * 1000);
})();

/* City page heading: when the visitor moves the app to another place (GPS, search, map), the heading follows it instead of
   still naming the page's own city. Back at the page's own city it returns to the original text. */
(function () {
  var AP = window.AzanCity, h1 = document.querySelector('.city-h1');
  if (!AP || !h1) return;
  var orig = h1.textContent, origTitle = document.title;
  var cut = origTitle.lastIndexOf(' | '), suffix = cut > -1 ? origTitle.slice(cut) : '';
  function near(d) { return Math.abs(d.lat - AP.lat) < 0.05 && Math.abs(d.lng - AP.lng) < 0.05; }
  function show(txt) { h1.textContent = txt; h1.hidden = !txt; document.title = txt ? txt + suffix : origTitle; }
  window.addEventListener('azan:placechange', function (e) { show(near(e.detail) ? orig : ''); });
  window.addEventListener('azan:placename', function (e) {
    var d = e.detail;
    if (near(d)) show(orig);
    else if (d.name && AP.h1) show(AP.h1.replace('{c}', d.name));
  });
})();
