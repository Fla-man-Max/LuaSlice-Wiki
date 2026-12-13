(function () {
  var W = window.WIKI;
  var $ = function (s) { return document.querySelector(s); };
  var doc = $('#doc'), nav = $('#nav'), pager = $('#pager'), toc = $('#toc');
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
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var good = false;
      try { good = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      good ? ok() : fail();
    });
  }

  var toast = $('#toast'), toastTimer = 0;
  function showToast(msg, action, onAction, sticky) {
    clearTimeout(toastTimer);
    toast.innerHTML = '<i class="dot"></i>';
    var span = document.createElement('span');
    span.textContent = msg;
    toast.appendChild(span);
    if (action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = action;
      b.addEventListener('click', function () { toast.hidden = true; onAction(); });
      toast.appendChild(b);
    }
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'x';
    x.setAttribute('aria-label', 'Close');
    x.textContent = '\u00d7';
    x.addEventListener('click', function () { toast.hidden = true; });
    toast.appendChild(x);
    toast.hidden = false;
    if (!sticky) toastTimer = setTimeout(function () { toast.hidden = true; }, 3500);
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href*="/releases/download/"]'))
      showToast('A little tutorial for Online mode:\n1. Don’t change the Server connection, it should be only Public.', null, null, true);
  });

  function buildNav() {
    var html = '';
    W.groups.forEach(function (g, gi) {
      html += '<div class="grp' + (gi === 0 ? ' open' : '') + '"><button type="button" class="grp-head" aria-expanded="' + (gi === 0) + '">' + esc(g.name) + '<i class="chev" aria-hidden="true"></i></button><div class="grp-body"><ul>';
      g.pages.forEach(function (id) {
        order.push(id);
        html += '<li><a href="#' + id + '" data-id="' + id + '">' + esc(W.pages[id].title) + '</a></li>';
      });
      html += '</ul></div></div>';
    });
    nav.innerHTML = html;
    nav.querySelectorAll('.grp-head').forEach(function (b) {
      b.addEventListener('click', function () { setGroup(b.parentNode, !b.parentNode.classList.contains('open')); movePill(); setTimeout(movePill, 520); });
    });
    pill = document.createElement('div');
    pill.className = 'lens glass off';
    pill.setAttribute('aria-hidden', 'true');
    nav.appendChild(pill);
  }

  function setGroup(g, open) {
    g.classList.toggle('open', open);
    g.querySelector('.grp-head').setAttribute('aria-expanded', String(open));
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
      btn.className = 'copy';
      btn.setAttribute('aria-label', 'Copy code');
      btn.innerHTML = '<svg class="i-copy" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="2" fill="none"/></svg><svg class="i-check" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      btn.addEventListener('click', function () {
        var text = code.textContent;
        copyText(text).then(function () {
          btn.classList.add('done');
          btn.setAttribute('aria-label', 'Copied');
          setTimeout(function () { btn.classList.remove('done'); btn.setAttribute('aria-label', 'Copy code'); }, 1500);
        }, function () { showToast('Could not copy. Select the code and copy it by hand.'); });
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
      (prev ? '<a class="prev glass prism" href="#' + prev + '"><small>Previous</small>' + esc(W.pages[prev].title) + '</a>' : '<span></span>') +
      (next ? '<a class="next glass prism" href="#' + next + '"><small>Next</small>' + esc(W.pages[next].title) + '</a>' : '<span></span>');
  }

  var spy = null;
  function buildToc() {
    if (spy) { spy.disconnect(); spy = null; }
    var heads = doc.querySelectorAll('h2');
    if (heads.length < 2) { toc.hidden = true; toc.innerHTML = ''; return; }
    var html = '<p>On this page</p><ul>';
    heads.forEach(function (h) {
      var label = h.textContent.replace(/#$/, '');
      html += '<li><a href="#' + current + '/' + h.id + '" data-sec="' + h.id + '">' + esc(label.trim()) + '</a></li>';
    });
    toc.innerHTML = html + '</ul>';
    toc.hidden = false;
    toc.querySelector('ul').style.position = 'relative';
    tocPill = document.createElement('div');
    tocPill.className = 'lens glass off';
    tocPill.setAttribute('aria-hidden', 'true');
    toc.querySelector('ul').appendChild(tocPill);
    glassLens(tocPill);
    if (lensWatch) lensWatch.observe(tocPill);
    if (!('IntersectionObserver' in window)) return;
    var links = toc.querySelectorAll('a');
    spy = new IntersectionObserver(function (entries) {
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) { onScroll(); return; }
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('on', a.dataset.sec === en.target.id); });
        moveTocPill();
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    heads.forEach(function (h) { spy.observe(h); });
  }

  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FRAME = 1000 / 60;
  function at60(cb) {
    var last = 0, queued = false, arg = null;
    return function (a) {
      arg = a;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function tick(t) {
        if (t - last < FRAME - 2) { requestAnimationFrame(tick); return; }
        last = t - Math.min(FRAME, (t - last) % FRAME);
        queued = false;
        cb(arg);
      });
    };
  }
  var revealTimer = 0, skeleton = document.querySelector('.skeleton');
  function splitWords(el) {
    if (calm || !el) return;
    var i = 0;
    el.childNodes.forEach(function (n) {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var outer = document.createElement('span');
        outer.className = 'word';
        var inner = document.createElement('span');
        inner.textContent = w;
        inner.style.animationDelay = (0.05 + i++ * 0.06) + 's';
        outer.appendChild(inner);
        frag.appendChild(outer);
      });
      n.replaceWith(frag);
    });
  }
  var seenFx = null;
  function effects() {
    if (seenFx) seenFx.disconnect();
    var targets = doc.querySelectorAll('.fade-up, .count, .blueprint');
    if (!('IntersectionObserver' in window) || calm) {
      targets.forEach(function (el) { el.classList.add('in'); if (el.classList.contains('count')) el.textContent = el.dataset.to + (el.dataset.suffix || ''); });
    } else {
      seenFx = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          seenFx.unobserve(el);
          el.classList.add('in');
          if (el.classList.contains('count')) countUp(el);
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      targets.forEach(function (el) { seenFx.observe(el); });
    }
    doc.querySelectorAll('.tilt').forEach(tilt);
    doc.querySelectorAll('.swapword').forEach(swapWords);
    doc.querySelectorAll('.stats, .steps').forEach(bubble);
  }
  function countUp(el) {
    var to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, start = performance.now(), dur = 1300;
    el.classList.add('pop-in');
    var step = at60(function () {
      var k = Math.min(1, (performance.now() - start) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toFixed(dec) + (el.dataset.suffix || '');
      if (k < 1) step();
    });
    step();
  }
  function tilt(card) {
    if (calm || !matchMedia('(hover: hover)').matches) return;
    var glare = document.createElement('i');
    glare.className = 'glare';
    card.appendChild(glare);
    card.addEventListener('pointermove', at60(function (e) {
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transition = 'transform 0.12s ease-out';
      card.style.transform = 'rotateX(' + ((0.5 - y) * 12) + 'deg) rotateY(' + ((x - 0.5) * 14) + 'deg) translateZ(6px)';
      card.style.setProperty('--gx', x * 100 + '%');
      card.style.setProperty('--gy', y * 100 + '%');
    }));
    card.addEventListener('pointerleave', function () { card.style.transition = ''; card.style.transform = ''; });
  }
  function swapWords(box) {
    var words = box.querySelectorAll('span');
    if (words.length < 2 || calm) return;
    var i = 0;
    var fit = function () { box.style.width = words[i].getBoundingClientRect().width + 'px'; };
    fit();
    var timer = setInterval(function () {
      if (!document.body.contains(box)) { clearInterval(timer); return; }
      var cur = words[i];
      cur.classList.remove('on');
      cur.classList.add('out');
      setTimeout(function () { cur.classList.remove('out'); }, 700);
      i = (i + 1) % words.length;
      words[i].classList.add('on');
      fit();
    }, 2300);
  }


  var chromium = document.documentElement.classList.contains('chromium');
  var NS = 'http://www.w3.org/2000/svg', lensDefs = null, lensId = 0;
  function lensMap(w, h, r, bez) {
    var k = w * h > 160000 ? 0.5 : 1, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
    r = Math.min(r, w / 2, h / 2);
    var hx = w / 2 - r, hy = h / 2 - r;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var px = (x + 0.5) / k - w / 2, py = (y + 0.5) / k - h / 2;
        var qx = Math.abs(px) - hx, qy = Math.abs(py) - hy;
        var mx = Math.max(qx, 0), my = Math.max(qy, 0), out = Math.hypot(mx, my);
        var inside = -(out + Math.min(Math.max(qx, qy), 0) - r);
        var i = (y * W + x) * 4, dx = 0, dy = 0;
        if (inside < bez) {
          var t = 1 - Math.max(0, inside) / bez, m = t * t;
          var nx, ny;
          if (qx > 0 && qy > 0 && out > 0) { nx = mx / out; ny = my / out; } else if (qx > qy) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
          dx = -nx * (px < 0 ? -1 : 1) * m;
          dy = -ny * (py < 0 ? -1 : 1) * m;
        }
        d[i] = 128 + dx * 127; d[i + 1] = 128 + dy * 127; d[i + 2] = 128; d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  }
  function fe(f, tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    f.appendChild(n);
  }
  function glassLens(el) {
    if (!chromium || calm) return;
    if (!lensDefs) {
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
      svg.style.position = 'absolute';
      lensDefs = document.createElementNS(NS, 'defs');
      svg.appendChild(lensDefs);
      document.body.appendChild(svg);
    }
    var id = el.dataset.lens || ('lens' + lensId++);
    el.dataset.lens = id;
    var w = el.offsetWidth, h = el.offsetHeight;
    if (w < 4 || h < 4) return;
    var key = w + 'x' + h;
    if (el.dataset.lensKey === key) return;
    el.dataset.lensKey = key;
    var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    var short = Math.min(w, h), bez = Math.min(64, short * 0.42), s = Math.round(bez * (short < 120 ? 0.7 : 1.5));
    var url = lensMap(w, h, r, bez), pre = new Image();
    pre.onload = function () {
      if (el.dataset.lensKey !== key) return;
      var old = document.getElementById(id);
      if (old) old.remove();
    var f = document.createElementNS(NS, 'filter');
    f.id = id;
    ['x', 'y'].forEach(function (a) { f.setAttribute(a, '0'); });
    f.setAttribute('width', w); f.setAttribute('height', h);
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    var fi = document.createElementNS(NS, 'feImage');
    fi.setAttribute('href', url);
    fi.setAttribute('x', '0'); fi.setAttribute('y', '0'); fi.setAttribute('width', w); fi.setAttribute('height', h);
    fi.setAttribute('preserveAspectRatio', 'none'); fi.setAttribute('result', 'raw');
    f.appendChild(fi);
    var sm = document.createElementNS(NS, 'feGaussianBlur');
    sm.setAttribute('in', 'raw'); sm.setAttribute('stdDeviation', '2'); sm.setAttribute('result', 'map');
    f.appendChild(sm);
    fe(f, 'feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: s, xChannelSelector: 'R', yChannelSelector: 'G', result: 'main' });
    fe(f, 'feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: s * 1.5, xChannelSelector: 'R', yChannelSelector: 'G', result: 'ghost' });
    fe(f, 'feColorMatrix', { in: 'ghost', type: 'matrix', values: '0 0 0 0 0  0.1 0.2 0.05 0 0  0.3 0.6 0.1 0 0  0 0 0 1 0', result: 'blue' });
    fe(f, 'feBlend', { in: 'main', in2: 'blue', mode: 'lighten' });
    lensDefs.appendChild(f);
      requestAnimationFrame(function () { el.style.backdropFilter = 'url(#' + id + ') blur(0.5px) saturate(170%) brightness(1.08)'; });
    };
    pre.src = url;
  }
  var lensWatch = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (en) { glassLens(en.target); });
  }) : null;
  function lensAll(root) {
    if (!chromium || calm) return;
    root.querySelectorAll('.glass').forEach(function (el) {
      if (el.classList.contains('sidebar') && innerWidth < 900) return;
      glassLens(el);
      if (lensWatch && !el.dataset.watched) { el.dataset.watched = '1'; lensWatch.observe(el); }
    });
  }
  var pill = null;
  function movePill() {
    if (!pill) return;
    var a = nav.querySelector('a.on');
    if (!a || !a.offsetHeight || !a.closest('.grp').classList.contains('open')) { pill.classList.add('off'); return; }
    pill.classList.remove('off');
    pill.style.height = a.offsetHeight + 'px';
    pill.style.transform = 'translateY(' + (a.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop) + 'px)';
  }
  var tocPill = null;
  function moveTocPill() {
    if (!tocPill || toc.hidden) return;
    var a = toc.querySelector('a.on');
    if (!a) { tocPill.classList.add('off'); return; }
    tocPill.classList.remove('off');
    tocPill.style.height = a.offsetHeight + 'px';
    tocPill.style.transform = 'translateY(' + a.offsetTop + 'px)';
  }
  function bubble(box) {
    if (!chromium || calm || !matchMedia('(hover: hover)').matches) return;
    var b = document.createElement('div');
    b.className = 'bubble glass';
    b.setAttribute('aria-hidden', 'true');
    box.appendChild(b);
    glassLens(b);
    var tx = 0, ty = 0, x = 0, y = 0, live = false;
    var follow = at60(function () {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      b.style.transform = 'translate(' + (x - 36) + 'px,' + (y - 36) + 'px)';
      if (live && (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3)) follow();
    });
    box.addEventListener('pointermove', function (e) {
      var r = box.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!live) { live = true; x = tx; y = ty; b.classList.add('on'); }
      follow();
    });
    box.addEventListener('pointerleave', function () { live = false; b.classList.remove('on'); });
  }

  function render(id) {
    current = id;
    if (lensDefs) Array.prototype.slice.call(lensDefs.children).forEach(function (f) {
      var el = document.querySelector('[data-lens="' + f.id + '"]');
      if (!el || !document.body.contains(el)) f.remove();
    });
    doc.innerHTML = marked.parse(W.pages[id].md, { gfm: true });
    decorate();
    buildPager();
    buildToc();
    splitWords(doc.querySelector('h1'));
    effects();
    clearTimeout(revealTimer);
    body.classList.remove('reveal');
    if (!calm) {
      doc.appendChild(skeleton);
      body.classList.add('loading');
      revealTimer = setTimeout(function () {
        body.classList.remove('loading');
        void doc.offsetWidth;
        body.classList.add('reveal');
      }, 260);
    }
    nav.querySelectorAll('a').forEach(function (a) {
      var on = a.dataset.id === id;
      a.classList.toggle('on', on);
      if (on) { a.setAttribute('aria-current', 'page'); setGroup(a.closest('.grp'), true); } else a.removeAttribute('aria-current');
    });
    lensAll(doc);
    lensAll(pager);
    setTimeout(movePill, 520);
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
  $('#search-btn').addEventListener('click', function () { openMenu(); q.focus(); });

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
        if (h) { flush(); head = h[1]; } else buf.push(line.replace(/<[^>]+>/g, ' '));
      });
      flush();
    });
  }

  function mark(text, words) {
    var parts = words.filter(Boolean).map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    if (!parts.length) return esc(text);
    return text.split(new RegExp('(' + parts.join('|') + ')', 'gi')).map(function (piece, i) {
      return i % 2 ? '<mark>' + esc(piece) + '</mark>' : esc(piece);
    }).join('');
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
      return '<li><a href="#' + e.id + sec + '"><b>' + mark(e.head, words) + '</b><small>' + esc(e.page) + '</small><span>' + mark(snip, words) + '</span></a></li>';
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
    themeBtn.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    var tc = document.documentElement.dataset.theme === 'dark' ? '#03060f' : '#eef4ff';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', tc); });
  }
  function flipTheme() {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store('luaslice-wiki-theme', next);
    syncTheme();
  }
  themeBtn.addEventListener('click', flipTheme);

  var fab = $('#fab'), fabMain = $('#fab-main');
  function setFab(open) {
    fab.classList.toggle('open', open);
    if (!open) fabLens.classList.remove('on');
    fabMain.setAttribute('aria-expanded', String(open));
    fab.querySelectorAll('.fab-items button').forEach(function (b) { b.tabIndex = open ? 0 : -1; });
  }
  fabMain.addEventListener('click', function () { setFab(!fab.classList.contains('open')); });
  var fabLens = document.createElement('div');
  fabLens.className = 'fab-lens glass';
  fabLens.setAttribute('aria-hidden', 'true');
  fab.appendChild(fabLens);
  fab.querySelectorAll('.fab-items button').forEach(function (btn) {
    var show = function () {
      var f = fab.getBoundingClientRect(), r = btn.getBoundingClientRect();
      fabLens.style.transform = 'translate(' + (r.left - f.left + r.width / 2 - 26) + 'px,' + (r.top - f.top + r.height / 2 - 26) + 'px)';
      fabLens.classList.add('on');
    };
    btn.addEventListener('pointerenter', show);
    btn.addEventListener('focus', show);
    btn.addEventListener('pointerleave', function () { fabLens.classList.remove('on'); });
  });
  $('#fab-search').addEventListener('click', function () { setFab(false); openMenu(); q.focus(); });
  $('#fab-theme').addEventListener('click', flipTheme);
  document.addEventListener('click', function (e) { if (!fab.contains(e.target)) setFab(false); });

  var toTop = $('#to-top');
  var onScroll = at60(function () {
    if (toc.hidden || scrollY + innerHeight < document.documentElement.scrollHeight - 4) return;
    var links = toc.querySelectorAll('a');
    if (!links.length) return;
    links.forEach(function (a, i) { a.classList.toggle('on', i === links.length - 1); });
    moveTocPill();
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  toTop.addEventListener('click', function () { setFab(false); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) document.documentElement.classList.add('standalone');

  var installBtn = $('#install-btn'), deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    installBtn.hidden = false;
  });
  installBtn.addEventListener('click', function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.finally(function () { deferred = null; installBtn.hidden = true; });
  });
  window.addEventListener('appinstalled', function () {
    installBtn.hidden = true;
    showToast('LuaSlice Wiki installed');
  });

  window.addEventListener('offline', function () { body.classList.add('offline'); showToast('You are offline. Cached pages still work.'); });
  window.addEventListener('online', function () { body.classList.remove('offline'); showToast('Back online'); });
  if (navigator.onLine === false) body.classList.add('offline');

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      reloading = true;
      location.reload();
    });
    var offerUpdate = function (worker) {
      showToast('A new version of the wiki is ready.', 'Update', function () { worker.postMessage('skipWaiting'); }, true);
    };
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed') {
              if (navigator.serviceWorker.controller) offerUpdate(nw);
              else showToast('Ready to work offline');
            }
          });
        });
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reg.update(); });
      }).catch(function () {});
    });
  }

  if (W.version) $('#ver').textContent = 'LuaSlice ' + W.version;

  buildNav();
  buildIndex();
  lensAll(document);
  syncTheme();
  onScroll();
  window.addEventListener('hashchange', route);
  route();
  var intro = $('#intro');
  try { sessionStorage.setItem('luaslice-wiki-intro', '1'); } catch (e) {}
  if (intro && document.documentElement.classList.contains('no-intro')) {
    intro.remove();
  } else if (intro) {
    intro.addEventListener('animationend', function (e) { if (e.animationName === 'introExit') intro.remove(); });
    var skipIntro = function () { intro.classList.add('leave'); };
    intro.addEventListener('click', skipIntro);
    document.addEventListener('keydown', skipIntro, { once: true });
  }
  document.addEventListener('dragstart', function (e) { e.preventDefault(); });
  document.addEventListener('pointerdown', function (e) {
    var p = document.createElement('span');
    p.className = 'pop';
    p.style.left = e.clientX + 'px';
    p.style.top = e.clientY + 'px';
    p.addEventListener('animationend', function () { p.remove(); });
    document.body.appendChild(p);
  });
})();
