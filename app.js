(function () {
  'use strict';

  var data = window.SALE_DATA;
  var items = data.items;
  // 汽车单独成区；筛选、排序、chip 计数只针对其他闲置
  var cars = items.filter(function (it) { return it.cat === '汽车'; });
  var others = items.filter(function (it) { return it.cat !== '汽车'; });

  // ---------- 工具 ----------

  // 用 DOM API 建节点（textContent 赋值，避免名称里的 " < & 破坏结构）
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'text') node.textContent = v;
        else if (k === 'className') node.className = v;
        else node.setAttribute(k, v === true ? '' : v);
      });
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  function money(n) {
    return '$' + n.toLocaleString('en-US');
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function photoSrc(file) {
    return 'photos/' + file;
  }

  function altText(item, i) {
    return item.name_zh + ' 第 ' + (i + 1) + ' 张';
  }

  // ---------- 页头 / 页脚 ----------

  var s = data.summary;
  document.getElementById('site-title').textContent = data.title;
  document.getElementById('site-sub').textContent =
    data.location + ' · ' + data.pickup + ' · 更新于 ' + data.updated;
  // summary 是其他闲置（不含汽车）的合计
  document.getElementById('stat-count').textContent = s.count + ' 件';
  document.getElementById('stat-price').textContent = money(s.total_price);
  document.getElementById('stat-orig').textContent = '约 ' + money(Math.round(s.total_orig));
  var noteEl = document.getElementById('site-note');
  if (data.note) {
    noteEl.textContent = data.note;
  } else {
    noteEl.hidden = true;
    document.querySelector('.site-footer').hidden = true;
  }

  // ---------- 分类 chip ----------

  var cats = [];
  var catCount = {};
  others.forEach(function (it) {
    if (!(it.cat in catCount)) {
      cats.push(it.cat);
      catCount[it.cat] = 0;
    }
    catCount[it.cat] += 1;
  });

  var chipsBox = document.getElementById('chips');
  var chips = [];

  function addChip(label, count, value) {
    var b = el('button', { type: 'button', className: 'chip', 'aria-pressed': 'false', 'data-cat': value }, [
      el('span', { text: label }),
      el('span', { className: 'chip-count', text: String(count) })
    ]);
    chips.push(b);
    chipsBox.appendChild(b);
  }

  addChip('全部', others.length, '');
  cats.forEach(function (c) { addChip(c, catCount[c], c); });

  // ---------- 商品卡片 ----------

  var grid = document.getElementById('grid');
  var cards = []; // 只含其他闲置（参与筛选/排序）

  // 汽车卡片加 card--car：桌面左图右信息
  function buildCard(item, eager, isCar) {
    var n = item.photos.length;
    var num = '#' + pad2(item.id);

    var img = el('img', {
      className: 'stage-img',
      src: photoSrc(item.photos[0]),
      alt: altText(item, 0),
      loading: eager ? 'eager' : 'lazy',
      decoding: 'async'
    });
    var stageBtn = el('button', { type: 'button', className: 'stage-btn' }, [img]);
    var count = n > 1 ? el('span', { className: 'stage-count', 'aria-hidden': 'true', text: '1/' + n }) : null;
    var sold = item.sold === true;
    var soldBadge = sold ? el('span', { className: 'sold-badge', text: '已售出' }) : null;
    var stage = el('div', { className: 'stage' }, [soldBadge, stageBtn, count]);

    var thumbs = null;
    var thumbBtns = [];
    if (n > 1) {
      thumbs = el('div', { className: 'thumbs', role: 'group', 'aria-label': '选择图片' });
      item.photos.forEach(function (file, i) {
        var t = el('button', {
          type: 'button',
          className: 'thumb',
          'aria-pressed': i === 0 ? 'true' : 'false',
          'aria-label': '显示第 ' + (i + 1) + ' 张'
        }, [el('img', { src: photoSrc(file), alt: '', loading: 'lazy', decoding: 'async' })]);
        thumbBtns.push(t);
        thumbs.appendChild(t);
      });
    }

    // 视频缩略图：只显示 poster，mp4 只在灯箱里加载
    var videos = item.videos || [];
    var vthumbs = null;
    var videoBtns = [];
    if (videos.length) {
      vthumbs = el('div', { className: 'vthumbs', role: 'group', 'aria-label': '视频' });
      videos.forEach(function (v, i) {
        var b = el('button', {
          type: 'button',
          className: 'vthumb',
          'aria-label': '播放视频：' + item.short + '，' + v.label + '（视频 ' + (i + 1) + '/' + videos.length + '）'
        }, [
          el('span', { className: 'vthumb-poster' }, [
            el('img', { src: v.poster, alt: '', loading: 'lazy', decoding: 'async' })
          ]),
          el('span', { className: 'vthumb-label', text: v.label })
        ]);
        videoBtns.push(b);
        vthumbs.appendChild(b);
      });
    }

    var facts = el('dl', { className: 'card-facts' }, [
      el('dt', { text: '成色' }),
      el('dd', { text: item.condition })
    ]);
    if (item.usage) {
      facts.appendChild(el('dt', { text: '使用时长' }));
      facts.appendChild(el('dd', { text: item.usage }));
    }

    var article = el('article', { className: (isCar ? 'card card--car' : 'card') + (sold ? ' is-sold' : ''), id: 'item-' + item.id, 'data-cat': item.cat }, [
      el('div', { className: 'card-media' }, [stage, thumbs, vthumbs]),
      el('div', { className: 'card-body' }, [
        el('p', { className: 'card-meta' }, [
          el('a', { href: '#item-' + item.id, text: num }),
          document.createTextNode(' · ' + item.cat)
        ]),
        el('h3', { className: 'card-title', text: item.name_zh }),
        el('p', { className: 'card-price' }, [
          el('span', { className: 'price-now', text: money(item.price) }),
          el('span', { className: 'price-orig', text: '参考原价 ' + item.orig_display })
        ]),
        facts,
        item.desc ? el('p', { className: 'card-desc', text: item.desc }) : null
      ])
    ]);

    var card = {
      item: item,
      el: article,
      img: img,
      stageBtn: stageBtn,
      count: count,
      thumbBtns: thumbBtns,
      index: 0
    };

    function show(i) {
      card.index = i;
      img.src = photoSrc(item.photos[i]);
      img.alt = altText(item, i);
      if (count) count.textContent = (i + 1) + '/' + n;
      thumbBtns.forEach(function (t, j) {
        t.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
      stageBtn.setAttribute('aria-label', '查看大图：' + item.short + '，第 ' + (i + 1) + ' 张，共 ' + n + ' 张');
    }

    show(0);
    thumbBtns.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
    });
    stageBtn.addEventListener('click', function () { openLightbox(card, card.index, stageBtn); });
    // 媒体列表 = 先照片再视频，视频 i 的位置是 n + i
    videoBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { openLightbox(card, n + i, b); });
    });

    return card;
  }

  var carList = document.getElementById('car-list');
  cars.forEach(function (item) {
    carList.appendChild(buildCard(item, true, true).el);
  });
  if (!cars.length) document.getElementById('car-section').hidden = true;

  others.forEach(function (item, idx) {
    var card = buildCard(item, idx < 2, false);
    cards.push(card);
    grid.appendChild(card.el);
  });

  // ---------- 筛选 ----------

  function setFilter(value) {
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-cat') === value ? 'true' : 'false');
    });
    cards.forEach(function (c) {
      c.el.hidden = !!value && c.item.cat !== value;
    });
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      setFilter(c.getAttribute('data-cat'));
      // 当前锚点指向的商品被筛掉时，清除失效 hash
      var m = /^#item-(\d+)$/.exec(location.hash);
      var target = m && document.getElementById('item-' + m[1]);
      if (target && target.hidden) history.replaceState(null, '', location.pathname + location.search);
    });
  });
  setFilter('');

  // ---------- 排序 ----------

  // 只调整卡片在网格中的 DOM 顺序；隐藏状态与 id 不变，筛选和锚点照常工作。
  // 同价按编号升序，保证顺序稳定。
  var sorters = {
    'price-desc': function (a, b) { return b.item.price - a.item.price || a.item.id - b.item.id; },
    'price-asc': function (a, b) { return a.item.price - b.item.price || a.item.id - b.item.id; },
    'id': function (a, b) { return a.item.id - b.item.id; }
  };

  // 已售出始终排在未售出之后，组内沿用所选规则
  function setSort(value) {
    cards.slice().sort(function (a, b) {
      return (a.item.sold === true) - (b.item.sold === true) || sorters[value](a, b);
    }).forEach(function (c) {
      grid.appendChild(c.el);
    });
  }

  var sortSelect = document.getElementById('sort');
  sortSelect.addEventListener('change', function () { setSort(sortSelect.value); });
  // 用控件当前值（浏览器回退时可能恢复为上次的选择）
  setSort(sortSelect.value);

  // 锚点 #item-N：目标被筛选隐藏时先回到"全部"再定位（汽车卡片不参与筛选，不会被隐藏）
  function revealHash() {
    var m = /^#item-(\d+)$/.exec(location.hash);
    if (!m) return;
    var target = document.getElementById('item-' + m[1]);
    if (!target) return;
    if (target.hidden) setFilter('');
    target.scrollIntoView();
  }

  window.addEventListener('hashchange', revealHash);
  revealHash();

  // ---------- 灯箱 ----------

  var page = document.getElementById('page');
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  var lbClose = document.getElementById('lb-close');

  var current = null; // { card, index, opener }；index 是媒体序号：先照片再视频
  var lbVideo = null; // 只在显示视频时存在

  function mediaCount(item) {
    return item.photos.length + (item.videos ? item.videos.length : 0);
  }

  // 暂停并清空 src，确保声音和下载都停止
  function removeVideo() {
    if (!lbVideo) return;
    lbVideo.pause();
    lbVideo.removeAttribute('src');
    lbVideo.load();
    lbVideo.remove();
    lbVideo = null;
  }

  function renderLightbox() {
    var item = current.card.item;
    var n = item.photos.length;
    var i = current.index;
    var head = '#' + pad2(item.id) + ' ' + item.short + ' · ';
    removeVideo();
    if (i < n) {
      lbImg.hidden = false;
      lbImg.src = photoSrc(item.photos[i]);
      lbImg.alt = altText(item, i);
      lbCap.textContent = head + (i + 1) + '/' + n;
      return;
    }
    var vi = i - n;
    var v = item.videos[vi];
    var label = '视频 ' + (vi + 1) + '/' + item.videos.length + ' · ' + v.label;
    lbImg.hidden = true;
    lbImg.removeAttribute('src');
    lbVideo = el('video', {
      className: 'lb-video',
      controls: true,
      playsinline: true,
      preload: 'metadata',
      poster: v.poster,
      'aria-label': item.short + ' ' + label
    });
    lbVideo.src = v.file;
    lbImg.parentNode.insertBefore(lbVideo, lbCap);
    lbCap.textContent = head + label;
    // 由用户点击/按键触发，允许有声播放；被拒绝时保留控件供手动播放
    var p = lbVideo.play();
    if (p && p.catch) p.catch(function () {});
  }

  function step(delta) {
    var n = mediaCount(current.card.item);
    if (n < 2) return;
    current.index = (current.index + delta + n) % n;
    renderLightbox();
  }

  function openLightbox(card, index, opener) {
    current = { card: card, index: index, opener: opener };
    var multi = mediaCount(card.item) > 1;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
    lb.setAttribute('aria-label', card.item.videos && card.item.videos.length ? '图片与视频查看' : '图片查看');
    lb.hidden = false;
    renderLightbox();
    document.documentElement.classList.add('is-locked');
    page.inert = true;
    lbClose.focus();
  }

  function closeLightbox() {
    if (!current) return;
    var opener = current.opener;
    current = null;
    removeVideo();
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.documentElement.classList.remove('is-locked');
    page.inert = false;
    opener.focus();
  }

  lbPrev.addEventListener('click', function () { step(-1); });
  lbNext.addEventListener('click', function () { step(1); });
  lbClose.addEventListener('click', closeLightbox);

  // 点背景（图片、视频与按钮以外的区域）关闭
  lb.addEventListener('click', function (e) {
    if (e.target === lbImg || e.target === lbCap || (lbVideo && e.target === lbVideo) || e.target.closest('button')) return;
    closeLightbox();
  });

  document.addEventListener('keydown', function (e) {
    if (!current) return;
    // 带 Alt/Ctrl/Meta 的方向键留给浏览器（如 Alt+← 后退）
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (e.altKey || e.ctrlKey || e.metaKey)) return;
    // 焦点在视频上时 ←/→ 交给原生控件（快进/快退）
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && lbVideo && document.activeElement === lbVideo) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'Tab') {
      // 焦点困在灯箱内的视频与可见按钮之间
      var focusables = [lbVideo, lbPrev, lbNext, lbClose].filter(function (b) { return b && !b.hidden; });
      var pos = focusables.indexOf(document.activeElement);
      var next = e.shiftKey
        ? (pos <= 0 ? focusables.length - 1 : pos - 1)
        : (pos === -1 || pos === focusables.length - 1 ? 0 : pos + 1);
      e.preventDefault();
      focusables[next].focus();
    }
  });

  // 横滑 ≥40px 切换
  var touchX = null;
  var touchY = null;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { touchX = null; return; }
    // 从视频底部控件条开始的拖动（拖进度条）不算横滑
    if (lbVideo && e.target === lbVideo && e.touches[0].clientY > lbVideo.getBoundingClientRect().bottom - 64) {
      touchX = null;
      return;
    }
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null || !current) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    touchX = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
})();
