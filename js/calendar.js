/* Copyright (c) 2026 azangoo.com. All rights reserved.
   Copying, reuse, modification or redistribution of this code, or of its calculations,
   is prohibited without written permission. See the Terms and conditions page. */
/* Calendar card: month stepper (arrows for month and year, year can also be typed), "all months" box, and the PDF button.
   The Solar Hijri tab is shown only on the Persian page; other languages use the Gregorian calendar only. */
(function () {
  'use strict';
  var A = window.AzanLang;
  var LIMITS = { shamsi: [1300, 1500], greg: [1920, 2100] };   /* typed or stepped years stay inside these */
  var mode = 'shamsi';
  var faMode = 'shamsi';                   /* the tab last used on the Persian page */
  var state = { shamsi: [1405, 1], greg: [2026, 1] };          /* [year, month] of each calendar, set to today below */
  var allMonths = false;

  var yearEl = document.getElementById('calYear'),
      monthNameEl = document.getElementById('calMonthName'),
      allEl = document.getElementById('calAll'),
      msgEl = document.getElementById('calMsg'),
      form = document.getElementById('panel-cal'),
      tabsBox = document.querySelector('.calendar .tabs'),
      btn = {
        py: document.getElementById('calPrevYear'), pm: document.getElementById('calPrevMonth'),
        nm: document.getElementById('calNextMonth'), ny: document.getElementById('calNextYear')
      },
      tabs = { greg: document.getElementById('tab-greg'), shamsi: document.getElementById('tab-sol') };
  if (!yearEl || !monthNameEl || !btn.py) return;

  /* only the days (the grid of numbers) open and close; the tabs, the month and year selector and the PDF box stay. Closed at first; remembered in this browser. */
  var toggle = document.getElementById('calToggle'), body = document.getElementById('calBody'),
      toggleText = document.getElementById('calToggleText');
  function setOpen(o, save) {
    if (!toggle || !body) return;
    body.hidden = !o;
    toggle.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (toggleText) toggleText.textContent = A.t(o ? 'cal_hide' : 'cal_show');
    if (save) { try { localStorage.setItem('azangoo-cal-open', o ? '1' : '0'); } catch (e) { /* storage may be blocked */ } }
  }
  if (toggle && body) {
    toggle.addEventListener('click', function () { setOpen(body.hidden, true); });
    var wasOpen = false;
    try { wasOpen = localStorage.getItem('azangoo-cal-open') === '1'; } catch (e) { /* ignore */ }
    setOpen(wasOpen, false);
    window.addEventListener('azan:langchange', function () { setOpen(!body.hidden, false); });
  }

  /* today's month in both calendars (the browser's own calendar data, no conversion formulas) */
  (function today() {
    var now = new Date();
    state.greg = [now.getFullYear(), now.getMonth() + 1];
    try {
      var p = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric' }).formatToParts(now), y = 0, m = 0;
      p.forEach(function (x) { if (x.type === 'year') y = parseInt(x.value, 10); if (x.type === 'month') m = parseInt(x.value, 10); });
      if (y && m) state.shamsi = [y, m];
    } catch (e) { /* keep the default */ }
  })();

  function clampYear(y) { var r = LIMITS[mode]; return Math.max(r[0], Math.min(r[1], y)); }

  function render() {
    var s = state[mode], r = LIMITS[mode];
    yearEl.value = A.num(s[0]);
    monthNameEl.textContent = A.names(mode === 'greg' ? 'greg' : 'shamsi')[s[1] - 1];
    monthNameEl.classList.toggle('dim', allMonths);
    if (allEl) allEl.checked = allMonths;
    btn.py.disabled = s[0] <= r[0];
    btn.ny.disabled = s[0] >= r[1];
    btn.pm.disabled = allMonths || (s[0] <= r[0] && s[1] === 1);
    btn.nm.disabled = allMonths || (s[0] >= r[1] && s[1] === 12);
    btn.py.setAttribute('aria-label', A.t('cal_prev_y')); btn.py.title = A.t('cal_prev_y');
    btn.ny.setAttribute('aria-label', A.t('cal_next_y')); btn.ny.title = A.t('cal_next_y');
    btn.pm.setAttribute('aria-label', A.t('cal_prev_m')); btn.pm.title = A.t('cal_prev_m');
    btn.nm.setAttribute('aria-label', A.t('cal_next_m')); btn.nm.title = A.t('cal_next_m');
    yearEl.setAttribute('aria-label', A.t('cal_year'));
    var allText = document.getElementById('calAllText');
    if (allText) allText.textContent = A.t('cal_pdf_all');
    var el = document.getElementById('calLabel');            /* the label names the calendar in use */
    if (el) el.textContent = A.t(mode === 'greg' ? 'cal_pick_greg' : 'cal_pick_shamsi');
    renderGrid();
  }

  function stepMonth(d) {
    var s = state[mode], y = s[0], m = s[1] + d;
    if (m > 12) { m = 1; y++; } else if (m < 1) { m = 12; y--; }
    if (y < LIMITS[mode][0] || y > LIMITS[mode][1]) return;
    state[mode] = [y, m]; msgEl.textContent = ''; render();
  }
  function stepYear(d) {
    var y = state[mode][0] + d;
    if (y < LIMITS[mode][0] || y > LIMITS[mode][1]) return;
    state[mode][0] = y; msgEl.textContent = ''; render();
  }
  /* a typed year: digits of any language are accepted; anything else puts the old year back */
  function commitYear() {
    var v = parseInt(A.toAscii(yearEl.value).replace(/[^0-9]/g, ''), 10);
    if (!v) { msgEl.textContent = A.t('cal_pick_ym'); render(); return false; }
    state[mode][0] = clampYear(v); msgEl.textContent = ''; render();
    return true;
  }

  btn.py.addEventListener('click', function () { stepYear(-1); });
  btn.ny.addEventListener('click', function () { stepYear(1); });
  btn.pm.addEventListener('click', function () { stepMonth(-1); });
  btn.nm.addEventListener('click', function () { stepMonth(1); });
  yearEl.addEventListener('change', commitYear);
  yearEl.addEventListener('focus', function () { try { yearEl.select(); } catch (e) {} });
  if (allEl) allEl.addEventListener('change', function () { allMonths = allEl.checked; render(); });

  function setMode(m) {
    mode = m;
    Object.keys(tabs).forEach(function (k) {
      var on = k === m;
      tabs[k].classList.toggle('active', on);
      tabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
    });
    msgEl.textContent = '';
    render();
  }
  Object.keys(tabs).forEach(function (k) {
    tabs[k].addEventListener('click', function () { if (k === mode) return; faMode = k; setMode(k); });
  });

  /* Persian page: both tabs. Other languages: Gregorian only, tabs hidden */
  function syncLang() {
    var fa = A.current() === 'fa';
    if (tabsBox) tabsBox.hidden = !fa;
    setMode(fa ? faMode : 'greg');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!commitYear()) return;
    var place = window.AzanPlace;
    if (!place) { msgEl.textContent = A.t('cal_need_place'); return; }
    if (!window.AzanPdf) { msgEl.textContent = A.t('cal_no_pdf'); return; }
    var year = state[mode][0], month = allMonths ? 0 : state[mode][1];
    window.CalendarPick = { mode: mode, year: year, month: month };
    msgEl.textContent = A.t('cal_busy');
    var city = (document.getElementById('city') || {}).value || '';
    window.AzanPdf.generate({ mode: mode, year: year, month: month, place: place, city: city })
      .then(function () { msgEl.textContent = A.t('cal_done'); })
      .catch(function (err) { msgEl.textContent = A.t('cal_fail'); console.error(err); });
  });

  /* the month grid: the chosen calendar in big numbers, the other two as small numbers in each cell.
     Gregorian: Sunday first, Saturday and Sunday are the weekend. Solar Hijri: Saturday first, Friday is the weekend.
     All three dates come from the browser's own calendar data (Intl), the Hijri one the same way as the date tile on top. */
  var gridEl = document.getElementById('calGrid'), subEl = document.getElementById('calSub'), todayBtn = document.getElementById('calToday');
  var DAYMS = 86400000;
  var fPersian = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  var fHijri = new Intl.DateTimeFormat('en-US-u-ca-islamic-tbla-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  var SHORT = {
    fa: ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    ar: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ']
  };
  function parts(fmt, ms) {
    var o = {}; fmt.formatToParts(new Date(ms)).forEach(function (x) { if (x.type !== 'literal') o[x.type] = parseInt(x.value, 10); });
    return o;
  }
  /* a day at noon UTC from a Gregorian y-m-d */
  function utc(y, m, d) { var t = new Date(0); t.setUTCFullYear(y, m - 1, d); t.setUTCHours(12, 0, 0, 0); return t.getTime(); }
  /* the days of the shown month: [{ms, g:{y,m,d}, s:{y,m,d}, h:{y,m,d}, dow(0=Sunday)}] */
  function monthDays(md, y, m) {
    var start, out = [], ms;
    if (md === 'greg') start = utc(y, m, 1);
    else {                       /* Solar Hijri: Nowruz is about 21 March; walk from a little before the estimate to the 1st */
      start = utc(y + 621, 3, 21) + Math.round((m - 1) * 30.4) * DAYMS - 8 * DAYMS;
      for (var i = 0; i < 20; i++, start += DAYMS) { var p = parts(fPersian, start); if (p.year === y && p.month === m && p.day === 1) break; }
    }
    for (ms = start; ; ms += DAYMS) {
      var g = new Date(ms), sp = parts(fPersian, ms), hp = parts(fHijri, ms);
      var cur = md === 'greg' ? (g.getUTCFullYear() === y && g.getUTCMonth() + 1 === m) : (sp.year === y && sp.month === m);
      if (!cur || out.length > 31) break;
      out.push({ ms: ms, g: { y: g.getUTCFullYear(), m: g.getUTCMonth() + 1, d: g.getUTCDate() },
                 s: { y: sp.year, m: sp.month, d: sp.day }, h: { y: hp.year, m: hp.month, d: hp.day }, dow: g.getUTCDay() });
    }
    return out;
  }
  function rangeText(kind, list) {      /* "Dec 2026 - Jan 2027" style line for one calendar */
    var nm = A.names(kind), k = kind === 'greg' ? 'g' : (kind === 'shamsi' ? 's' : 'h'), seen = [], txt = [];
    list.forEach(function (d) { var key = d[k].y + '-' + d[k].m; if (seen.indexOf(key) < 0) { seen.push(key); txt.push(nm[d[k].m - 1] + ' ' + A.num(d[k].y)); } });
    return txt.join(' - ');
  }
  var shownDays = [];
  function renderGrid() {
    if (!gridEl) return;
    var s = state[mode], list = monthDays(mode, s[0], s[1]);
    if (!list.length) { gridEl.innerHTML = ''; return; }
    var first = mode === 'greg' ? 0 : 6;                          /* first column: Sunday or Saturday */
    var weekend = mode === 'greg' ? [0, 6] : [5];
    var lang = SHORT[A.current()] ? A.current() : 'en';
    var now = new Date(), todayMs = utc(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var html = '';
    for (var i = 0; i < 7; i++) {
      var dw = (first + i) % 7;
      html += '<div class="cal-dow' + (weekend.indexOf(dw) >= 0 ? ' we' : '') + '">' + SHORT[lang][dw] + '</div>';
    }
    var lead = (list[0].dow - first + 7) % 7, k;
    for (k = 0; k < lead; k++) html += '<div class="cal-cell empty" aria-hidden="true"></div>';
    var big = mode === 'greg' ? 'g' : 's';
    var o1 = mode === 'greg' ? 's' : 'g', o2 = 'h';               /* the two small dates */
    list.forEach(function (d, idx) {
      var cls = 'cal-cell' + (weekend.indexOf(d.dow) >= 0 ? ' we' : '') + (d.ms === todayMs ? ' today' : '');
      var kinds = { g: 'greg', s: 'shamsi', h: 'hijri' };
      var tip = A.num(d.g.d) + ' ' + A.names('greg')[d.g.m - 1] + ' ' + A.num(d.g.y) + ' · ' + A.num(d.s.d) + ' ' + A.names('shamsi')[d.s.m - 1] + ' ' + A.num(d.s.y) +
        ' · ' + A.num(d.h.d) + ' ' + A.names('hijri')[d.h.m - 1] + ' ' + A.num(d.h.y);
      function small(c) {                                          /* on the 1st of that calendar's month show a short month name */
        var v = d[c], t = A.num(v.d);
        if (v.d === 1 || idx === 0) t += '<i>' + A.names(kinds[c])[v.m - 1].slice(0, 3) + '</i>';
        return '<span class="sm sm-' + c + '">' + t + '</span>';
      }
      html += '<button type="button" class="' + cls + '" data-i="' + idx + '" title="' + tip + '"' + (d.ms === todayMs ? ' aria-current="date"' : '') + '>' +
        '<b>' + A.num(d[big].d) + '</b><span class="sub">' + small(o1) + small(o2) + '</span></button>';
    });
    gridEl.innerHTML = html;
    shownDays = list;
    gridEl.setAttribute('aria-label', A.names(mode === 'greg' ? 'greg' : 'shamsi')[s[1] - 1] + ' ' + A.num(s[0]));
    if (subEl) subEl.innerHTML = '<span>' + rangeText(o1 === 's' ? 'shamsi' : 'greg', list) + '</span><span>' + rangeText('hijri', list) + '</span>';
    if (todayBtn) todayBtn.textContent = A.t('cal_today');
  }
  if (todayBtn) todayBtn.addEventListener('click', function () {
    var now = new Date();
    if (mode === 'greg') state.greg = [now.getFullYear(), now.getMonth() + 1];
    else { var p = parts(fPersian, utc(now.getFullYear(), now.getMonth() + 1, now.getDate())); state.shamsi = [p.year, p.month]; }
    msgEl.textContent = ''; render();
  });
  /* swipe left / right on the grid moves a month (rtl pages: the same finger direction means the same arrow) */
  (function () {
    if (!gridEl) return;
    var x0 = null;
    gridEl.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    gridEl.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) < 50) return;
      var rtl = document.documentElement.dir === 'rtl';
      stepMonth((dx < 0) === rtl ? -1 : 1);                        /* the arrows point forward to the end side of the page */
    }, { passive: true });
  })();
  window.addEventListener('azan:langchange', renderGrid);

  /* a tap on a day opens a small card with that day's prayer times for the selected place (the same calculation as the PDF) */
  var dayDlg = null;
  function dayDialog() {
    if (dayDlg) return dayDlg;
    dayDlg = document.createElement('dialog');
    dayDlg.className = 'day-dlg';
    dayDlg.addEventListener('click', function (e) { if (e.target === dayDlg || e.target.closest('[data-close]')) dayDlg.close(); });
    document.body.appendChild(dayDlg);
    return dayDlg;
  }
  /* the city and country if the page has them, the coordinates only when there is no name */
  function placeName() {
    var box = document.getElementById('place'); if (!box) return '';
    var c = box.querySelector('.place-city'), k = box.querySelector('.place-coords');
    var t = c && c.textContent.trim() ? c.textContent : (k ? k.textContent : '');
    return t.replace(/</g, '&lt;');
  }
  function openDay(d) {
    var place = window.AzanPlace, P = window.AzangooPrayerTimes, dlg = dayDialog();
    var nm = function (k) { return A.names(k); };
    var fmt = function (c, k) { return A.num(d[c].d) + ' ' + nm(k)[d[c].m - 1] + ' ' + A.num(d[c].y); };
    var big = mode === 'greg' ? ['g', 'greg'] : ['s', 'shamsi'];                 /* the title follows the calendar being shown */
    var rest = (mode === 'greg' ? [['s', 'shamsi'], ['h', 'hijri']] : [['g', 'greg'], ['h', 'hijri']])
      .map(function (x) { return fmt(x[0], x[1]); }).join(' · ');
    var head = '<p class="dd-week">' + nm('weekdays')[d.dow] + '</p>' +
      '<p class="dd-main">' + fmt(big[0], big[1]) + '</p>' +
      '<p class="dd-other">' + rest + '</p>';
    var body;
    if (!place || !P) body = '<p class="msg">' + A.t('cal_need_place') + '</p>';
    else {
      var tz = place.zoneName ? P.offsetAt(place.zoneName, d.ms) : place.fallbackOffsetHours;
      var t = P.calculatePrayerTimes({ latitude: place.latitude, longitude: place.longitude, year: d.g.y, month: d.g.m, day: d.g.d, timeZoneOffsetHours: tz });
      var rows = [['fajr', 'fajr'], ['sunrise', 'sunrise'], ['dhuhr', 'dhuhr'], ['sunset', 'sunset'], ['maghrib', 'maghrib'], ['midnight', 'midnight']];
      body = '<p class="dd-place">' + A.t('cal_day_title') + (placeName() ? ' · ' + placeName() : '') + '</p><ul class="dd-times">' +
        rows.map(function (r) { return '<li class="dd-' + r[0] + '"><span>' + A.t(r[1]) + '</span><time>' + A.num(t[r[0]]) + '</time></li>'; }).join('') + '</ul>';
    }
    dlg.setAttribute('dir', document.documentElement.dir || 'ltr');
    dlg.innerHTML = '<div class="dd-card">' + head + body + '<button type="button" class="dd-close" data-close>' + A.t('cal_close') + '</button></div>';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  if (gridEl) gridEl.addEventListener('click', function (e) {
    var c = e.target.closest('.cal-cell[data-i]');
    if (c && shownDays[+c.getAttribute('data-i')]) openDay(shownDays[+c.getAttribute('data-i')]);
  });
  window.addEventListener('azan:langchange', syncLang);
  syncLang();
})();
