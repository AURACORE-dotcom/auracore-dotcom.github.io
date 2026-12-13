// AURA site script: menu, launch badge, OS tabs, copy buttons, visitor counter.
(function () {
  'use strict';

  // ---- Visitor counter (GoatCounter: free, open source, no cookies) ----
  // Set this to the GoatCounter site code, e.g. "auracore" for auracore.goatcounter.com.
  // Left empty, the site counts nothing and the counter stays hidden.
  var GOATCOUNTER = '';

  // ---- Mobile menu ----
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // ---- Launch badge: countdown before, "live" after ----
  var LAUNCH = Date.UTC(2026, 11, 14, 13, 30, 0); // Mon 14 Dec 2026 13:30 UTC = 7:00 PM IST
  var badge = document.getElementById('launch');
  var badgeText = document.getElementById('launch-text');
  function tick() {
    if (!badge || !badgeText) return;
    var ms = LAUNCH - Date.now();
    if (ms <= 0) {
      badge.classList.add('live');
      badgeText.textContent = 'Mainnet is live: mining opened 14 December 2026';
      return;
    }
    var m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    var left = (d ? d + 'd ' : '') + h + 'h ' + mm + 'm';
    var local = new Date(LAUNCH).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    badgeText.textContent = 'Mainnet opens in ' + left + ' · ' + local + ' your time (13:30 UTC)';
    setTimeout(tick, 30000);
  }
  tick();

  // ---- Live network stats (stats.json refreshed every ~10 min by a GitHub Action) ----
  var STATS_URL = 'https://raw.githubusercontent.com/AURACORE-dotcom/auracore-dotcom.github.io/stats/stats.json';
  var live = document.getElementById('live');
  function fmt(n, d) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: d || 0 }); }
  function hashFmt(h) {
    if (!(h > 0)) return '-';
    var u = ['H/s', 'kH/s', 'MH/s', 'GH/s', 'TH/s'], i = 0;
    while (h >= 1000 && i < u.length - 1) { h /= 1000; i++; }
    return fmt(h, h < 10 ? 2 : 1) + ' ' + u[i];
  }
  function ago(sec) {
    var m = Math.max(0, Math.round((Date.now() / 1000 - sec) / 60));
    return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago';
  }
  function setText(id, t) { var el = document.getElementById(id); if (el) el.textContent = t; }
  function loadStats() {
    if (!live || !window.fetch) return;
    fetch(STATS_URL + '?t=' + Math.floor(Date.now() / 60000), { credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (s) {
        if (!s || typeof s.height !== 'number' || typeof s.issued !== 'number') return;
        // Before launch the explorer runs the testnet; after launch, mainnet.
        var test = s.chain !== 'main';
        if (test && Date.now() >= LAUNCH) return; // after launch only mainnet numbers are shown
        var unit = test ? ' tAURA' : ' AURA';
        live.classList.toggle('test', test);
        setText('live-net', test ? 'Live testnet (test coins, no value)' : 'Live network');
        setText('live-mined-label', (test ? 'Test AURA' : 'AURA') + ' mined so far');
        setText('live-mined', fmt(s.issued) + unit);
        var pct = s.issued / (s.max_supply || 70000000) * 100;
        var bar = document.getElementById('live-bar');
        if (bar) bar.style.width = Math.min(100, pct) + '%';
        var wrap = document.getElementById('live-bar-wrap');
        if (wrap) wrap.setAttribute('aria-valuenow', pct.toFixed(4));
        setText('live-pct', (pct < 0.01 ? '<0.01' : fmt(pct, 2)) + '% of the maximum supply' + (test ? ' (testnet)' : ''));
        setText('live-height', fmt(s.height));
        setText('live-avg', s.avg_block_seconds ? 'One every ' + fmt(s.avg_block_seconds / 60, 1) + ' min lately' : '');
        setText('live-hash', hashFmt(s.hashrate));
        setText('live-upd', 'Updated ' + ago(s.updated));
        live.hidden = false;
      })
      .catch(function () {});
  }
  loadStats();
  setInterval(loadStats, 5 * 60 * 1000);

  // ---- OS tabs ----
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(n); n.focus(); e.preventDefault();
      }
    });
  });
  if (tabs.length && /Mac/.test(navigator.platform || navigator.userAgent)) {
    var mac = document.getElementById('t-mac'); if (mac) select(mac);
  }

  // ---- Copy buttons ----
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.getAttribute('data-copy'));
      if (!el || !navigator.clipboard) return;
      navigator.clipboard.writeText(el.textContent.trim()).then(function () {
        var old = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = old; }, 1500);
      });
    });
  });

  // ---- Copy buttons on code blocks ----
  document.querySelectorAll('pre').forEach(function (pre) {
    if (!navigator.clipboard) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pre-copy'; b.textContent = 'Copy';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(pre.querySelector('code') ? pre.querySelector('code').textContent : pre.textContent).then(function () {
        b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500);
      });
    });
    pre.appendChild(b);
  });

  // ---- Reveal on scroll ----
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var targets = document.querySelectorAll('section:not(.hero) h2, section:not(.hero) .intro, .card, .bignums > div, .steps > li, details, .note, .specs, .stat');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  }

  // ---- Visitor counter ----
  if (GOATCOUNTER && /^[a-z0-9-]+$/.test(GOATCOUNTER)) {
    var base = 'https://' + GOATCOUNTER + '.goatcounter.com';
    // Count this page view (no cookies, no personal data stored).
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', base + '/count');
    document.head.appendChild(s);
    // Show the public total.
    var box = document.getElementById('visitors');
    var num = document.getElementById('visitors-count');
    if (box && num && window.fetch) {
      fetch(base + '/counter/TOTAL.json', { credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.count) return;
          num.textContent = String(j.count).replace(/ /g, ',');
          box.hidden = false;
        })
        .catch(function () {});
    }
  }
})();
