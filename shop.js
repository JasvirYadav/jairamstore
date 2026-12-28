/* Home page: banner, category, products, Buy Now, contact form */
(function () {
  var D = window.JR_DATA, J = window.JR, $ = J.$, I = J.I, esc = J.esc;
  var PER = 15, pageNo = 1, query = '', cat = '';
  var rupee = function (n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); };

  /* ---------- banner ---------- */
  var slides = D.slides.filter(function (s) { return s.on !== false; }), at = 0, timer;
  var hero = $('hero');
  function slideHtml(s) {
    if (s.kind === 'photo') {
      var mob = document.body.classList.contains('m');
      return '<img class="full" src="' + esc((mob && s.imgM) || s.img || s.imgM) + '" alt="' + esc(s.t1) + '">';
    }
    return '<i class="fa-solid fa-cart-shopping big"></i><h1>' + esc(s.t1) + ' <em>' + esc(s.t2) + '</em></h1><h2>' + esc(s.sub) + '</h2><p class="s">' + esc(s.small) + '</p>' +
      '<div class="start" role="button" tabindex="0">' + I('bag-shopping') + esc(s.btn) + '</div>' +
      (s.art ? '<img class="art" src="' + esc(s.art) + '" alt="">' : '') +
      (s.sale ? '<div class="sale">' + esc(s.sale) + '</div>' : '') +
      (s.best ? '<div class="best">' + esc(s.best).replace(' ', '<br>') + '</div>' : '');
  }
  function show(i) {
    clearTimeout(timer);
    if (!slides.length) { hero.classList.add('hidden'); return; }
    at = (i + slides.length) % slides.length;
    var s = slides[at];
    hero.className = 'hero' + (s.kind === 'photo' ? ' photo' : '');
    hero.innerHTML = slideHtml(s);
    void hero.offsetWidth;
    if (s.anim && s.anim !== 'none') hero.classList.add('an-' + s.anim);
    $('dots').innerHTML = slides.map(function (_, k) { return '<span data-d="' + k + '"' + (k === at ? ' class="d"' : '') + '>●</span>'; }).join('');
    if (slides.length > 1) timer = setTimeout(function () { show(at + 1); }, Math.max(2, +s.sec || 10) * 1000);
  }
  $('dots').addEventListener('click', function (e) { var d = e.target.getAttribute('data-d'); if (d !== null) show(+d); });
  var startX = null, swiped = false;
  hero.addEventListener('pointerdown', function (e) { startX = e.clientX; swiped = false; });
  hero.addEventListener('pointerup', function (e) {
    if (startX !== null && Math.abs(e.clientX - startX) > 40) { swiped = true; show(at + (e.clientX < startX ? 1 : -1)); }
    startX = null;
  });
  hero.addEventListener('dragstart', function (e) { e.preventDefault(); });
  hero.addEventListener('click', function (e) {
    if (swiped) { swiped = false; return; }
    var s = slides[at], u = J.safeUrl(s.link);
    var hit = s.kind === 'photo' || e.target.closest('.start');
    if (!hit) return;
    if (u) J.openLink(u); else $('popular').scrollIntoView({ behavior: 'smooth' });
  });
  window.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  var wasMobile = null;
  document.addEventListener('jr-fit', function () {
    var m = document.body.classList.contains('m');
    if (m !== wasMobile) { wasMobile = m; show(at); }
  });

  /* ---------- category ---------- */
  $('cats').innerHTML = D.categories.map(function (c, i) {
    return '<div class="cat" role="button" tabindex="0" data-c="' + i + '" style="background:' + esc(c.color) + '"><img src="' + esc(c.img) + '" alt=""><b>' + esc(c.name) + '</b></div>';
  }).join('');
  $('cats').addEventListener('click', function (e) {
    var el = e.target.closest('[data-c]'); if (!el) return;
    cat = D.categories[+el.getAttribute('data-c')].name; pageNo = 1; draw();
    $('popular').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- products aur page number ---------- */
  function list() {
    var q = query.trim().toLowerCase();
    return D.products.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) {
      return (!cat || x.p.cat === cat) && (!q || (x.p.name + ' ' + x.p.cat).toLowerCase().indexOf(q) > -1);
    });
  }
  function draw() {
    var all = list(), total = Math.max(1, Math.ceil(all.length / PER));
    pageNo = Math.min(Math.max(1, pageNo), total);
    $('ptitle').textContent = cat || (query.trim() ? 'Search Results' : 'Popular Products');
    $('grid').innerHTML = all.slice((pageNo - 1) * PER, pageNo * PER).map(function (x) {
      return '<div class="prod"><img src="' + esc(x.p.img) + '" alt=""><b>' + esc(x.p.name) + '</b><span>' + rupee(x.p.price) + '</span><u role="button" tabindex="0" data-buy="' + x.i + '">' + I('bolt') + ' Buy Now</u></div>';
    }).join('') || '<div class="note">Koi product nahi mila.</div>';
    var h = '', first = Math.max(1, Math.min(pageNo - 1, total - 3));
    if (total > 1) {
      for (var n = first; n <= Math.min(total, first + 3); n++) h += '<div role="button" tabindex="0" data-p="' + n + '"' + (n === pageNo ? ' class="a"' : '') + '>' + n + '</div>';
      h += '<div class="n" role="button" tabindex="0" data-p="next">Next</div>';
    }
    $('pages').innerHTML = h;
  }
  $('pages').addEventListener('click', function (e) {
    var el = e.target.closest('[data-p]'); if (!el) return;
    var v = el.getAttribute('data-p'), total = Math.ceil(list().length / PER);
    pageNo = v === 'next' ? (pageNo % total) + 1 : +v;
    draw(); $('popular').scrollIntoView({ behavior: 'smooth' });
  });
  function reset() { cat = ''; pageNo = 1; if (query) J.toggleSearch(false); query = ''; draw(); }
  $('allCats').addEventListener('click', reset);
  $('allProds').addEventListener('click', reset);
  document.addEventListener('jr-search', function (e) { query = e.detail; if (query) cat = ''; pageNo = 1; draw(); });

  /* ---------- Buy Now ---------- */
  $('grid').addEventListener('click', function (e) {
    var el = e.target.closest('[data-buy]'); if (!el) return;
    var p = D.products[+el.getAttribute('data-buy')], u = J.safeUrl(p.link);
    if (u) return J.openLink(u);
    var o = J.dialog('Buy Now', '<p><b>' + esc(p.name) + '</b> — ' + rupee(p.price) + '<br><small>Yeh demo order form hai, abhi koi paisa nahi katega.</small></p>' +
      '<form id="of" novalidate><input name="n" placeholder="Naam *"><input name="m" placeholder="Mobile number (10 ank) *" inputmode="numeric" maxlength="10"><textarea name="a" rows="3" placeholder="Pata (address) *"></textarea><button class="btn">Order karein</button></form>');
    var f = o.querySelector('#of');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = f.elements.n.value.trim(), m = f.elements.m.value.trim(), a = f.elements.a.value.trim();
      if (!n || !a || !/^\d{10}$/.test(m)) return J.toast('Naam, 10 ank ka mobile aur pata likhein');
      var wl = J.waLink('Order: ' + p.name + ' ' + rupee(p.price) + '\nNaam: ' + n + '\nMobile: ' + m + '\nPata: ' + a);
      J.dialog(wl ? 'Order bhejein' : 'Demo order', wl
        ? '<p>Order bhejne ke liye neeche dabayein.</p><a class="btn w" target="_blank" rel="noopener" href="' + esc(wl) + '">WhatsApp par bhejein</a>'
        : '<p>Dhanyavaad ' + esc(n) + '! Yeh sirf demo hai, order abhi kahin bheja nahi gaya.</p>');
    });
  });

  /* ---------- contact form ---------- */
  $('cform').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this.elements, n = f.n.value.trim(), em = f.e.value.trim(), m = f.m.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return J.toast('Sahi email likhein');
    if (!m) return J.toast('Message likhein');
    var mail = 'mailto:' + D.settings.email + '?subject=' + encodeURIComponent('Jairam.Store message') + '&body=' + encodeURIComponent(m + '\n\n' + n + '\n' + em);
    J.dialog('Message bhejein', '<p>Apne email app se message bhejne ke liye neeche dabayein.</p><a class="btn" href="' + esc(mail) + '">Email se bhejein</a>');
  });

  var q0 = /[?&]q=([^&#]*)/.exec(location.search);
  if (q0) { J.toggleSearch(true); try { query = decodeURIComponent(q0[1]); } catch (err) { query = ''; } $('q').value = query; }
  draw();
  if (wasMobile === null) { wasMobile = document.body.classList.contains('m'); show(0); }
})();
