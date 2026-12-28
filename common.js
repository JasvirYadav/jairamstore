/* Har page par: menu, search, theme, footer, WhatsApp, popup */
(function () {
  var D = window.JR_DATA, page = document.body.getAttribute('data-page');
  var $ = function (id) { return document.getElementById(id); };
  var I = function (n) { return '<i class="fa-solid fa-' + n + '"></i>'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var safeUrl = function (u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : ''; };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var app = $('app');
  /* photo na mile to logo dikhe */
  document.addEventListener('error', function (e) { var t = e.target; if (t.tagName === 'IMG' && !t.getAttribute('data-f')) { t.setAttribute('data-f', '1'); t.src = 'images/logo.png'; } }, true);
  var onClick = function (el, fn) { el.addEventListener('click', fn); };

  /* ---------- popup aur message ---------- */
  var toastTimer;
  function toast(text) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text; clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 2600);
  }
  function closeDialog() { var o = document.querySelector('.ov'); if (o) o.remove(); }
  function dialog(title, html) {
    closeDialog();
    var o = document.createElement('div'); o.className = 'ov';
    o.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><h3>' + esc(title) + '</h3>' + html + '<button type="button" class="btn g" data-close>Band karein</button></div>';
    o.addEventListener('click', function (e) { if (e.target === o || e.target.hasAttribute('data-close')) closeDialog(); });
    document.body.appendChild(o);
    return o;
  }
  function waLink(text) {
    var n = String(D.settings.whatsapp || '').replace(/\D/g, '');
    if (n.length === 10) n = '91' + n;
    return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(text) : '';
  }
  function openLink(u) { window.open(u, '_blank', 'noopener'); }

  /* ---------- upar ka menu ---------- */
  var on = function (p) { return page === p ? ' class="on"' : ''; };
  var nav = function (p, go, html) { return '<span' + on(p) + ' role="button" tabindex="0" data-go="' + go + '">' + html + '</span>'; };
  $('top').innerHTML =
    '<header><div class="brand" role="button" tabindex="0" data-go="home"><img src="images/logo.png" alt="Jai Ram">Jairam.Store</div>' +
    nav('shop', 'home', I('cart-shopping') + 'SHOPPING') +
    nav('english', 'english', I('keyboard') + 'ENGLISH TYPING') +
    nav('hindi', 'hindi', 'अ HINDI TYPING') +
    nav('login', 'login', I('user') + 'LOG IN') +
    nav('c', 'contact', I('envelope') + 'CONTACT') +
    '<span class="si" role="button" tabindex="0" id="themeBtn" aria-label="Theme">' + I('palette') + '</span>' +
    '<span class="si" role="button" tabindex="0" id="searchBtn" aria-label="Search">' + I('magnifying-glass') + '</span></header>' +
    '<div class="big-s hidden" id="bigS">' + I('magnifying-glass') + '<input id="q" placeholder="Enter Your Search" aria-label="Search" enterkeyhint="search"><b role="button" tabindex="0" id="qx">✕</b></div>';

  /* ---------- neeche ka footer ---------- */
  var sp = function (go, icon, text) { return '<span role="button" tabindex="0" data-go="' + go + '" style="border:0;padding:0">' + I(icon) + ' ' + text + '</span>'; };
  var pol = function (key, text) { return '<a role="button" tabindex="0" data-policy="' + key + '" style="text-decoration:underline">' + text + '</a>'; };
  $('bottom').innerHTML =
    '<footer style="justify-content:space-evenly;white-space:nowrap">' + sp('home', 'house', 'Home') + sp('contact', 'envelope', 'Contact') +
    sp('about', 'circle-info', 'About Us') + sp('track', 'truck-fast', 'Track Order') + sp('email', 'at', 'Email: ' + esc(D.settings.email)) + '</footer>' +
    '<div class="pay"><img src="images/payment.png" alt="Secure checkout"></div>' +
    '<div style="background:#000;color:#fff;display:flex;justify-content:space-between;padding:6px 14px 10px;font-size:6.3px;white-space:nowrap">' +
    '<span>© 2026, <a style="text-decoration:underline" data-go="home">JaiRam.Store</a> Powered by Jasvir Yadav</span>' +
    pol('refund', 'Refund policy') + pol('privacy', 'Privacy policy') + pol('terms', 'Terms of service') +
    pol('shipping', 'Shipping policy') + pol('contact', 'Contact information') + pol('cancellation', 'Cancellation policy') + '</div>';

  var wa = document.createElement('div');
  wa.className = 'wa'; wa.setAttribute('role', 'button'); wa.tabIndex = 0; wa.setAttribute('aria-label', 'WhatsApp');
  wa.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
  document.body.appendChild(wa);
  onClick(wa, function () {
    var u = waLink('Namaste Jairam.Store');
    if (u) openLink(u); else toast('WhatsApp number jald joda jayega');
  });

  /* ---------- screen ke hisab se fit ---------- */
  function fit() {
    var w = document.documentElement.clientWidth;
    var sw = window.innerWidth;
    var mode = sw < 700 && !window.JR_DESK ? 'm' : (sw < 1024 && !window.JR_DESK ? 't' : 'd');
    document.body.classList.toggle('m', mode === 'm');
    document.body.classList.toggle('t', mode === 't');
    var z = w / (mode === 'm' ? 390 : 622);
    app.style.width = (mode === 'm' ? 390 : 622) + 'px';
    app.style.zoom = z;
    wa.style.zoom = mode === 'm' ? z : Math.min(z, 1.8);
    document.dispatchEvent(new Event('jr-fit'));
  }
  window.addEventListener('resize', fit);

  /* ---------- theme ---------- */
  var current = 0;
  function applyTheme(i) {
    var t = D.themes[i] || D.themes[0]; current = D.themes[i] ? i : 0;
    var r = document.documentElement.style;
    r.setProperty('--panel', t.panel); r.setProperty('--line', t.line); r.setProperty('--ink', t.ink);
    r.setProperty('--acc', t.acc); r.setProperty('--bg', t.bg || '#eef0ff');
    document.documentElement.style.backgroundImage = 'url("' + String(t.wall).replace(/"/g, '') + '")';
    document.body.classList.toggle('glass', !!t.glass);
  }
  var saved = store.get('jr-theme');
  var found = D.themes.map(function (t) { return t.name; }).indexOf(saved);
  applyTheme(found < 0 ? 0 : found);

  function closeThemes() { var p = document.querySelector('.tp'); if (p) p.remove(); }
  onClick($('themeBtn'), function (e) {
    e.stopPropagation();
    if (document.querySelector('.tp')) return closeThemes();
    var p = document.createElement('div'); p.className = 'tp';
    p.innerHTML = '<h5>Theme chunein</h5>' + D.themes.map(function (t, i) {
      return '<div role="button" tabindex="0" data-t="' + i + '"' + (i === current ? ' class="s"' : '') + '><i style="background:' + esc(t.dot) + '"></i>' + esc(t.name) + '<b>' + (i === current ? '✓' : '') + '</b></div>';
    }).join('');
    p.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var row = ev.target.closest('[data-t]'); if (!row) return;
      applyTheme(+row.getAttribute('data-t')); store.set('jr-theme', D.themes[current].name); closeThemes();
    });
    app.appendChild(p);
  });
  document.addEventListener('click', closeThemes);

  /* ---------- search ---------- */
  function toggleSearch(open) {
    $('bigS').classList.toggle('hidden', !open);
    $('searchBtn').classList.toggle('o', open);
    if (open) $('q').focus();
    else { $('q').value = ''; document.dispatchEvent(new CustomEvent('jr-search', { detail: '' })); }
  }
  onClick($('searchBtn'), function () { toggleSearch($('bigS').classList.contains('hidden')); });
  onClick($('qx'), function () { toggleSearch(false); });
  $('q').addEventListener('input', function () { document.dispatchEvent(new CustomEvent('jr-search', { detail: this.value })); });
  $('q').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (page === 'shop') { this.blur(); $('popular').scrollIntoView({ behavior: 'smooth' }); }
    else location.href = 'index.html?q=' + encodeURIComponent(this.value);
  });

  /* ---------- menu aur footer ke button ---------- */
  var go = {
    home: function () { if (page === 'shop') window.scrollTo({ top: 0, behavior: 'smooth' }); else location.href = 'index.html'; },
    english: function () { location.href = 'english-typing.html'; },
    hindi: function () { location.href = 'hindi-typing.html'; },
    login: function () { dialog('Log In', '<p>Login jald aa raha hai. Abhi sab kuch bina login ke free hai.</p>'); },
    contact: function () { if (page === 'shop') $('contact').scrollIntoView({ behavior: 'smooth' }); else location.href = 'index.html#contact'; },
    about: function () { dialog('About Us', '<p>' + esc(D.settings.about) + '</p>'); },
    email: function () { location.href = 'mailto:' + D.settings.email; },
    track: function () {
      var o = dialog('Track Order', '<p>Apna order number ya mobile number likhein.</p><input id="trk" placeholder="Order / Mobile number"><button type="button" class="btn" id="trkGo">Status poochhein</button>');
      onClick(o.querySelector('#trkGo'), function () {
        var v = o.querySelector('#trk').value.trim(); if (!v) return toast('Order number likhein');
        var text = 'Mera order track karein: ' + v, u = waLink(text);
        if (u) openLink(u); else location.href = 'mailto:' + D.settings.email + '?subject=Track%20Order&body=' + encodeURIComponent(text);
      });
    }
  };
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) return go[g.getAttribute('data-go')]();
    var l = e.target.closest('[data-link]');
    if (l) { var u = safeUrl(D.links[l.getAttribute('data-link')]); return u ? openLink(u) : toast('Link jald joda jayega'); }
    var p = e.target.closest('[data-policy]');
    if (p) {
      var url = safeUrl(D.links[p.getAttribute('data-policy')]);
      return url ? openLink(url) : dialog(p.textContent, '<p>Yeh jaankari jald jodi jayegi. Sawal ho to email karein: ' + esc(D.settings.email) + '</p>');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDialog(); closeThemes(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('role') === 'button') { e.preventDefault(); e.target.click(); }
  });

  window.JR = { $: $, I: I, esc: esc, safeUrl: safeUrl, toast: toast, dialog: dialog, waLink: waLink, openLink: openLink, toggleSearch: toggleSearch };
  fit();
  if (location.hash === '#contact' && $('contact')) window.addEventListener('load', function () { $('contact').scrollIntoView(); });
})();
