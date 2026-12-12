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
