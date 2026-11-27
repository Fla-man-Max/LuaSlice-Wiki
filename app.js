(function () {
  var W = window.WIKI;
  var $ = function (s) { return document.querySelector(s); };
  var doc = $('#doc'), nav = $('#nav'), pager = $('#pager');
  var results = $('#results'), q = $('#q'), body = document.body;
  var order = [];
  var current = null;

  function slug(s) {
    return s.toLowerCase().replace(/`/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function buildNav() {
    var html = '';
    W.groups.forEach(function (g) {
      html += '<div class="grp"><p>' + esc(g.name) + '</p><ul>';
      g.pages.forEach(function (id) {
        order.push(id);
        html += '<li><a href="#' + id + '" data-id="' + id + '">' + esc(W.pages[id].title) + '</a></li>';
      });
      html += '</ul></div>';
    });
    nav.innerHTML = html;
  }

  function parseHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    var i = h.indexOf('/');
    var id = i < 0 ? h : h.slice(0, i);
    return { id: W.pages[id] ? id : 'home', sec: i < 0 ? '' : h.slice(i + 1) };
  }

  function decorate() {
    var seen = {};
    doc.querySelectorAll('h2, h3, h4').forEach(function (h) {
      var base = slug(h.textContent), id = base, n = 2;
      while (seen[id]) id = base + '-' + n++;
      seen[id] = 1;
      h.id = id;
      var a = document.createElement('a');
      a.className = 'anchor';
      a.href = '#' + current + '/' + id;
      a.setAttribute('aria-label', 'Link to ' + h.textContent);
      a.textContent = '#';
      h.appendChild(a);
    });

    doc.querySelectorAll('a[href^="http"]').forEach(function (a) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });

    doc.querySelectorAll('table').forEach(function (t) {
      var w = document.createElement('div');
      w.className = 'tbl';
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });

    doc.querySelectorAll('ul').forEach(function (ul) {
      var items = ul.children;
      if (!items.length) return;
      var pure = Array.prototype.every.call(items, function (li) {
        var c = li.firstElementChild;
        return li.children.length === 1 && c.tagName === 'CODE' && c.textContent === li.textContent.trim();
      });
      if (pure) ul.classList.add('chips');
    });

    doc.querySelectorAll('pre').forEach(function (pre) {
      var code = pre.querySelector('code');
      var m = code && code.className.match(/language-(\w+)/);
      var lang = m ? m[1] : '';
      var map = { haxe: 'javascript', nx: 'javascript' };
      if (code && window.hljs) {
        if (lang && !map[lang] && !hljs.getLanguage(lang)) code.className = '';
        if (map[lang]) code.className = 'language-' + map[lang];
        try { hljs.highlightElement(code); } catch (e) {}
      }
      var bar = document.createElement('div');
      bar.className = 'codebar';
      var label = document.createElement('span');
      label.textContent = lang || 'text';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code');
      btn.addEventListener('click', function () {
        var text = code.textContent;
        var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1400); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      });
      bar.appendChild(label);
      bar.appendChild(btn);
      var wrap = document.createElement('div');
      wrap.className = 'code';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(bar);
      wrap.appendChild(pre);
    });
  }

  function buildPager() {
    var i = order.indexOf(current);
    var prev = order[i - 1], next = order[i + 1];
    pager.innerHTML =
      (prev ? '<a class="prev" href="#' + prev + '"><small>Previous</small>' + esc(W.pages[prev].title) + '</a>' : '<span></span>') +
      (next ? '<a class="next" href="#' + next + '"><small>Next</small>' + esc(W.pages[next].title) + '</a>' : '<span></span>');
  }

  function render(id) {
    current = id;
    doc.innerHTML = marked.parse(W.pages[id].md, { gfm: true });
    decorate();
    buildPager();
    nav.querySelectorAll('a').forEach(function (a) {
      var on = a.dataset.id === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = (id === 'home' ? '' : W.pages[id].title + ' · ') + 'LuaSlice Wiki';
  }

  function route() {
    var r = parseHash();
    if (r.id !== current) render(r.id);
    var target = r.sec && document.getElementById(r.sec);
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    if (r.id !== current || !r.sec) $('#content').focus({ preventScroll: true });
    closeMenu();
  }

  function openMenu() {
    body.classList.add('menu-open');
    $('#menu-btn').setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    body.classList.remove('menu-open');
    $('#menu-btn').setAttribute('aria-expanded', 'false');
  }
  $('#menu-btn').addEventListener('click', function () { body.classList.contains('menu-open') ? closeMenu() : openMenu(); });
  $('#scrim').addEventListener('click', closeMenu);

  var index = [];
  function buildIndex() {
    order.forEach(function (id) {
      var page = W.pages[id], head = page.title, buf = [];
      var flush = function () {
        if (buf.length) index.push({ id: id, page: page.title, head: head, text: buf.join(' '), sec: slug(head) });
        buf = [];
      };
      var fence = false;
      page.md.split('\n').forEach(function (line) {
        if (/^```/.test(line)) fence = !fence;
        var h = !fence && line.match(/^#{2,3} (.+)$/);
        if (h) { flush(); head = h[1]; } else buf.push(line);
      });
      flush();
    });
  }

  function search(term) {
    term = term.trim().toLowerCase();
    if (!term) { results.hidden = true; nav.hidden = false; return; }
    var words = term.split(/\s+/);
    var hits = [];
    index.forEach(function (e) {
      var hay = (e.head + ' ' + e.text).toLowerCase(), score = 0;
      for (var i = 0; i < words.length; i++) {
        if (hay.indexOf(words[i]) < 0) return;
        if (e.head.toLowerCase().indexOf(words[i]) >= 0) score += 5;
      }
      hits.push({ e: e, score: score + (e.head.toLowerCase() === term ? 10 : 0) });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    hits = hits.slice(0, 30);
    nav.hidden = true;
    results.hidden = false;
    if (!hits.length) { results.innerHTML = '<p class="none">No matches for “' + esc(term) + '”.</p>'; return; }
    results.innerHTML = '<ul>' + hits.map(function (h) {
      var e = h.e, t = e.text, at = t.toLowerCase().indexOf(words[0]);
      var snip = at < 0 ? '' : (at > 30 ? '…' : '') + t.slice(Math.max(0, at - 30), at + 70).replace(/[`#*|]/g, '');
      var sec = e.head === e.page ? '' : '/' + slug(e.head);
      return '<li><a href="#' + e.id + sec + '"><b>' + esc(e.head) + '</b><small>' + esc(e.page) + '</small><span>' + esc(snip) + '</span></a></li>';
    }).join('') + '</ul>';
  }

  q.addEventListener('input', function () { search(q.value); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { q.value = ''; search(''); q.blur(); }
    if (e.key === 'Enter') { var a = results.querySelector('a'); if (a) { location.hash = a.getAttribute('href'); } }
  });
  results.addEventListener('click', function () { setTimeout(function () { q.value = ''; search(''); }, 0); });
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement || {}).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      openMenu();
      q.focus();
    }
    if (e.key === 'Escape') closeMenu();
  });

  var themeBtn = $('#theme-btn');
  function syncTheme() {
    themeBtn.textContent = document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode';
  }
  themeBtn.addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store('luaslice-wiki-theme', next);
    syncTheme();
  });

  buildNav();
  buildIndex();
  syncTheme();
  window.addEventListener('hashchange', route);
  route();
  var intro = $('#intro');
  if (intro) {
    intro.addEventListener('animationend', function (e) { if (e.animationName === 'introExit') intro.remove(); });
    var skipIntro = function () { intro.classList.add('leave'); };
    intro.addEventListener('click', skipIntro);
    document.addEventListener('keydown', skipIntro, { once: true });
  }
  document.addEventListener('pointerdown', function (e) {
    var p = document.createElement('span');
    p.className = 'pop';
    p.style.left = e.clientX + 'px';
    p.style.top = e.clientY + 'px';
    p.addEventListener('animationend', function () { p.remove(); });
    document.body.appendChild(p);
  });
  var lastX = -99, lastY = -99;
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    if (Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY) < 14) return;
    lastX = e.clientX;
    lastY = e.clientY;
    var d = document.createElement('span');
    d.className = 'trail';
    d.style.left = lastX + 'px';
    d.style.top = lastY + 'px';
    d.addEventListener('animationend', function () { d.remove(); });
    document.body.appendChild(d);
  });
})();
