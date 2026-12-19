/*
 * 衣履阁 · 页面渲染
 * 原生 JS，无依赖，可直接在 file:// 下运行。
 * 所有数据在加载前已由 attire-data.js 提供；本文件不读取任何私人文件。
 */
(function () {
  'use strict';

  var A = window.ATTIRE_DATA || {};
  var items = Array.isArray(A.items) ? A.items : [];
  var benchmark = A.benchmark || {};
  var garment = benchmark.garment || {};
  var pairData = A.pairing || {};

  var STATUS = {
    owned: { label: '已购 · 不退货', order: 0 },
    shortlist: { label: '待选', order: 1 },
    reject: { label: '× 不考虑', order: 2 }
  };

  var MEASURES = [
    { key: 'chest', label: '胸围' },
    { key: 'shoulder', label: '肩宽' },
    { key: 'length', label: '衣长' },
    { key: 'sleeve', label: '袖长' }
  ];

  var curFilter = 'all';
  var curQuery = '';
  var curView = 'cards';
  try {
    var savedView = window.localStorage && localStorage.getItem('attire_view');
    if (savedView === 'cards' || savedView === 'list') curView = savedView;
  } catch (_) { /* file:// or privacy mode: default to cards */ }

  function $(id) {
    return document.getElementById(id);
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeStatus(status) {
    return (status === 'owned' || status === 'shortlist' || status === 'reject') ? status : 'reject';
  }

  function safeClass(value) {
    return String(value == null ? '' : value).replace(/[^a-zA-Z0-9_-]/g, '');
  }

  function safeColor(value) {
    return /^#[0-9a-fA-F]{3,8}$/.test(String(value || '')) ? String(value) : '#8a7444';
  }

  function fmtScore(value) {
    return (typeof value === 'number' && isFinite(value)) ? value.toFixed(1) : '—';
  }

  function thumbSrc(item) {
    var src = String(item && item.thumb || '');
    return /^assets\/products\/[a-zA-Z0-9_-]+\.jpg$/.test(src) ? src : '';
  }

  function safePercent(value) {
    var n = Number(value);
    if (!isFinite(n) || n < 0) return 0;
    if (n > 100) return 100;
    return Math.round(n);
  }

  function statusOf(item) {
    return safeStatus(item && item.status);
  }

  function statusLabel(status) {
    var s = safeStatus(status);
    return STATUS[s].label;
  }

  function deltaText(key, value) {
    var base = Number(garment[key]);
    var val = Number(value);
    if (value == null || !isFinite(val) || !isFinite(base)) return '';
    var d = val - base;
    if (d === 0) return '锚点';
    return (d > 0 ? '+' : '−') + Math.abs(d);
  }

  function countByStatus() {
    var counts = { all: items.length, owned: 0, shortlist: 0, reject: 0 };
    items.forEach(function (item) {
      var s = statusOf(item);
      counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }

  /* ---------------- 首屏：简介与统计 ---------------- */
  function renderHero() {
    var intro = $('heroIntro');
    if (intro) intro.textContent = A.intro || '';

    var stamp = $('updatedStamp');
    if (stamp) stamp.textContent = '更新至 ' + (A.updated || '—');

    var box = $('jadeStats');
    if (!box) return;
    var c = countByStatus();
    var stats = [
      { num: c.all, unit: '件', label: '入册衣履', tip: '候选、参照与淘汰同录' },
      { num: c.shortlist, unit: '件', label: '待选', tip: '仍在比较的候补' },
      { num: c.owned, unit: '件', label: '已购', tip: 'D3303 主力 · 不退货' },
      { num: c.reject, unit: '件', label: '不考虑', tip: '已划去，不再纠结' }
    ];
    box.innerHTML = stats.map(function (s) {
      return '<div class="card card-' + (s.label === '已购' ? 'owned' : s.label === '不考虑' ? 'reject' : 'plain') + '">'
        + '<div class="num">' + esc(s.num) + '<small>' + esc(s.unit) + '</small></div>'
        + '<div class="lab">' + esc(s.label) + '</div>'
        + '<div class="tip">' + esc(s.tip) + '</div>'
        + '</div>';
    }).join('');
  }

  /* ---------------- 其一：量体尺 ---------------- */
  function renderBenchmark() {
    var name = $('anchorName');
    if (name) name.textContent = benchmark.name || '实穿锚点';
    var feel = $('anchorFeel');
    if (feel) feel.textContent = benchmark.feel || '';
    var note = $('anchorNote');
    if (note) note.textContent = benchmark.anchorNote || '';

    var grid = $('anchorMeasures');
    if (grid) {
      grid.innerHTML = MEASURES.map(function (m) {
        var v = garment[m.key];
        return '<div class="anchor-measure"><span>' + esc(m.label) + '</span><b>'
          + (v == null ? '—' : esc(v)) + '<small>cm</small></b></div>';
      }).join('');
    }
  }

  function renderFit() {
    var grid = $('fitGrid');
    if (grid) {
      grid.innerHTML = (A.fitRanges || []).map(function (f) {
        return '<article class="fit-card">'
          + '<div class="fit-top"><span class="fit-order">' + esc(f.order) + '</span><h3>' + esc(f.label) + '</h3>'
          + '<span class="fit-strict">' + esc(f.strict) + '</span></div>'
          + '<div class="fit-band">' + esc(f.band) + '<small>' + esc(f.unit) + '</small></div>'
          + '<div class="fit-sweet">' + esc(f.sweet) + '</div>'
          + '<p>' + esc(f.note) + '</p></article>';
      }).join('');
    }

    var bars = $('weightBars');
    if (bars) {
      bars.innerHTML = (A.weights || []).map(function (w) {
        var pct = safePercent(w.pct);
        return '<div class="wb-item"><div class="wb-top"><span>' + esc(w.label) + '</span><span>' + esc(w.text) + '</span></div>'
          + '<div class="wb-track" role="img" aria-label="' + esc(w.label) + '权重 ' + esc(w.text) + '">'
          + '<div class="wb-fill" style="width:' + pct + '%"></div></div></div>';
      }).join('');
    }

    var wn = $('weightNote');
    if (wn) wn.textContent = A.weightNote || '';

    var plist = $('principles');
    if (plist) {
      plist.innerHTML = (A.principles || []).map(function (p) {
        return '<li>' + esc(p) + '</li>';
      }).join('');
    }
  }

  /* ---------------- 其二：候选阁 ---------------- */
  function initFilters() {
    var bar = $('filterBar');
    if (!bar) return;
    var c = countByStatus();
    var defs = [
      ['all', '全部', c.all],
      ['shortlist', '待选', c.shortlist],
      ['owned', '已购', c.owned],
      ['reject', '不考虑', c.reject]
    ];
    bar.innerHTML = defs.map(function (d) {
      var on = d[0] === curFilter;
      return '<button type="button" class="filter-btn' + (on ? ' on' : '') + '" data-filter="' + d[0] + '" aria-pressed="' + on + '">'
        + esc(d[1]) + ' <b>' + esc(d[2]) + '</b></button>';
    }).join('');

    Array.prototype.forEach.call(bar.querySelectorAll('.filter-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        if (f !== 'all' && f !== 'shortlist' && f !== 'owned' && f !== 'reject') return;
        curFilter = f;
        Array.prototype.forEach.call(bar.querySelectorAll('.filter-btn'), function (b) {
          var isOn = b.getAttribute('data-filter') === curFilter;
          b.classList.toggle('on', isOn);
          b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        });
        renderCards();
      });
    });

    var search = $('attireSearch');
    if (search) {
      search.addEventListener('input', function () {
        curQuery = search.value || '';
        renderCards();
      });
    }
  }

  function haystack(item) {
    return [
      item.name, item.brand, item.code, item.size, item.type,
      item.price, item.priceNote, item.palette, item.finish,
      item.fitLabel, item.fitNote, (item.facts || []).join(' ')
    ].join(' ').toLowerCase();
  }

  function sortForDisplay(list) {
    return list.slice().sort(function (a, b) {
      var oa = STATUS[statusOf(a)].order;
      var ob = STATUS[statusOf(b)].order;
      if (oa !== ob) return oa - ob;
      return (Number(b.rec) || 0) - (Number(a.rec) || 0);
    });
  }

  function cardHtml(item) {
    var st = statusOf(item);
    var swatch = safeClass(item.swatch);
    var measures = MEASURES.map(function (m) {
      var val = item.measures ? item.measures[m.key] : null;
      var missing = val == null || val === '';
      var delta = deltaText(m.key, val);
      var deltaCls = delta === '锚点' ? ' anchor' : '';
      return '<div class="measure-chip' + (missing ? ' missing' : '') + '">'
        + '<small>' + esc(m.label) + '</small>'
        + '<b>' + (missing ? '—' : esc(val)) + '</b>'
        + (delta ? '<em class="' + deltaCls.trim() + '">' + esc(delta) + '</em>' : '')
        + '</div>';
    }).join('');

    var metaBits = [item.brand, item.code, item.size, item.type]
      .filter(function (v) { return v != null && v !== ''; })
      .map(esc).join(' · ');

    var facts = (Array.isArray(item.facts) ? item.facts : []).map(function (f) {
      return '<span class="fact">' + esc(f) + '</span>';
    }).join('');

    var pairingTitle = typeof item.pairing === 'number' ? '' : ' title="未测三色裤装"';

    return '<article class="cloth-card" data-status="' + st + '">'
      + '<div class="cloth-swatch ' + swatch + '" role="img" aria-label="配色小卡：' + esc(item.palette) + '">'
      + '<span class="swatch-kind">配色小卡</span>'
      + '<div class="swatch-cap"><b>' + esc(item.palette) + '</b><span>' + esc(item.finish) + '</span></div>'
      + '</div>'
      + '<div class="cloth-body">'
      + '<div class="cloth-top"><div class="cloth-heading">'
      + '<div class="badge-row"><span class="status-pill ' + st + '">' + esc(statusLabel(st)) + '</span>'
      + '<span class="cloth-brand">' + esc(metaBits) + '</span></div>'
      + '<h3 class="cloth-name">' + esc(item.name) + '</h3>'
      + '<div class="cloth-price"><b>' + esc(item.price) + '</b><span>' + esc(item.priceNote) + '</span></div>'
      + '</div>'
      + '<div class="score-box"><b>' + fmtScore(item.rec) + '</b><small>推荐值</small></div></div>'
      + '<div class="fit-verdict">' + esc(item.fitLabel) + '</div>'
      + '<div class="measure-grid">' + measures + '</div>'
      + '<p class="cloth-note">' + esc(item.fitNote) + '</p>'
      + (facts ? '<div class="facts">' + facts + '</div>' : '')
      + '<div class="score-strip">'
      + '<span class="score-chip"><small>审美</small><b>' + fmtScore(item.beauty) + '</b></span>'
      + '<span class="score-chip"><small>裤装搭配</small><b' + pairingTitle + '>' + fmtScore(item.pairing) + '</b></span>'
      + '<span class="score-chip rec"><small>推荐</small><b>' + fmtScore(item.rec) + '</b></span>'
      + '</div></div></article>';
  }

  function listRowHtml(item) {
    var st = statusOf(item);
    var thumb = thumbSrc(item);
    var img = thumb
      ? '<img src="' + esc(thumb) + '" alt="' + esc(item.name) + ' 商品实拍" width="48" height="62" loading="lazy">'
      : '<span class="al-noimg">无图</span>';

    var metaBits = [item.brand, item.code, item.size]
      .filter(function (v) { return v != null && v !== ''; })
      .map(esc).join(' · ');

    var measures = MEASURES.map(function (m) {
      var val = item.measures ? item.measures[m.key] : null;
      var missing = val == null || val === '';
      var delta = deltaText(m.key, val);
      var dcls = delta === '锚点' ? ' class="anchor"' : '';
      return '<td class="al-num" data-label="' + esc(m.label) + '"><b>' + (missing ? '—' : esc(val)) + '</b>'
        + (delta ? '<small' + dcls + '>' + esc(delta) + '</small>' : '') + '</td>';
    }).join('');

    var facts = (Array.isArray(item.facts) ? item.facts : []).length
      ? '<div class="al-facts">' + item.facts.map(function (f) { return '<span class="fact">' + esc(f) + '</span>'; }).join('') + '</div>'
      : '';

    return '<tr class="at-list-row" data-status="' + st + '">'
      + '<td class="al-status"><span class="status-pill ' + st + '">' + esc(statusLabel(st)) + '</span></td>'
      + '<td class="al-thumb">' + img + '</td>'
      + '<td class="al-item"><span class="al-name">' + esc(item.name) + '</span>'
      + '<span class="al-meta">' + esc(metaBits) + '</span>' + facts + '</td>'
      + '<td class="al-price"><b>' + esc(item.price) + '</b><span>' + esc(item.priceNote) + '</span></td>'
      + measures
      + '<td class="al-fit"><span class="al-fit-label">' + esc(item.fitLabel) + '</span>'
      + '<span class="al-fit-note">' + esc(item.fitNote) + '</span></td>'
      + '<td class="al-score"><b>' + fmtScore(item.beauty) + '</b></td>'
      + '<td class="al-score"><b>' + fmtScore(item.pairing) + '</b></td>'
      + '<td class="al-score rec"><b>' + fmtScore(item.rec) + '</b></td></tr>';
  }

  function renderCards() {
    var grid = $('cardGrid');
    if (!grid) return;
    var q = curQuery.trim().toLowerCase();
    var list = items.filter(function (item) {
      if (curFilter !== 'all' && statusOf(item) !== curFilter) return false;
      if (q && haystack(item).indexOf(q) < 0) return false;
      return true;
    });
    list = sortForDisplay(list);

    grid.innerHTML = list.map(cardHtml).join('');
    var listBody = $('attireListBody');
    if (listBody) listBody.innerHTML = list.map(listRowHtml).join('');
    var empty = $('emptyState');
    if (empty) empty.hidden = list.length !== 0;
    var count = $('attireCount');
    if (count) count.textContent = '示 ' + list.length + ' / ' + items.length + ' 件';
  }

  function applyView(view) {
    if (view !== 'cards' && view !== 'list') return;
    curView = view;
    var grid = $('cardGrid');
    var list = $('listWrap');
    if (grid) grid.hidden = curView !== 'cards';
    if (list) list.hidden = curView !== 'list';
    var bar = $('viewBar');
    if (bar) {
      Array.prototype.forEach.call(bar.querySelectorAll('.view-btn'), function (btn) {
        var on = btn.getAttribute('data-view') === curView;
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    try { window.localStorage && localStorage.setItem('attire_view', curView); } catch (_) { /* file:// */ }
  }

  function initViewSwitch() {
    var bar = $('viewBar');
    if (bar) {
      Array.prototype.forEach.call(bar.querySelectorAll('.view-btn'), function (btn) {
        btn.addEventListener('click', function () { applyView(btn.getAttribute('data-view')); });
      });
    }
    applyView(curView);
  }

  /* ---------------- 其三：搭配谱 ---------------- */
  function renderPairing() {
    var head = $('pairHead');
    var body = $('pairBody');
    if (!head || !body) return;

    var sub = $('pairSubtitle');
    if (sub) sub.textContent = pairData.subtitle || '';
    var cap = $('pairingCaption');
    if (cap) cap.textContent = pairData.caption || '';

    var pants = Array.isArray(pairData.pants) ? pairData.pants : [];
    var rows = Array.isArray(pairData.rows) ? pairData.rows : [];
    var byId = {};
    items.forEach(function (item) { byId[item.id] = item; });

    head.innerHTML = '<tr><th>搭配外套</th>' + pants.map(function (p) {
      return '<th><span class="pant-dot" style="background:' + safeColor(p.color) + '"></span>' + esc(p.label) + '</th>';
    }).join('') + '<th>搭配度（综合）</th></tr>';

    body.innerHTML = rows.map(function (row) {
      var item = byId[row.itemId] || {};
      var st = row.status ? safeStatus(row.status) : statusOf(item);
      var sw = safeClass(row.swatch || item.swatch);
      var rejected = st === 'reject';
      var cells = pants.map(function (p) {
        var c = (row.cells && row.cells[p.key]) || {};
        var grade = (c.grade === 'great' || c.grade === 'good' || c.grade === 'ok') ? c.grade : 'ok';
        return '<td><span class="grade-pill ' + grade + '">' + esc(c.label || '—') + '</span>'
          + '<span class="pair-note">' + esc(c.note || '') + '</span></td>';
      }).join('');
      return '<tr class="pair-row' + (rejected ? ' rejected' : '') + '">'
        + '<td><div class="pair-item"><span class="pair-swatch ' + sw + '"></span><div>'
        + '<span class="pair-name">' + esc(row.name || item.name) + '</span>'
        + '<span class="pair-meta">' + esc(row.meta || '') + '</span></div></div></td>'
        + cells
        + '<td><span class="pair-score">' + fmtScore(row.score) + '</span>'
        + '<span class="pair-verdict">' + esc(row.verdict || '') + '</span></td></tr>';
    }).join('');
  }

  function renderPrivacy() {
    var el = $('privacyText');
    if (el) el.textContent = A.privacy || '';
  }

  renderHero();
  renderBenchmark();
  renderFit();
  initFilters();
  initViewSwitch();
  renderCards();
  renderPairing();
  renderPrivacy();
})();
