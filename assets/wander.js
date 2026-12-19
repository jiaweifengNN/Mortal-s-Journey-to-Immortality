/* 卷三 · 云游录（蓄宝阁总账 + 云游图 + 衣履阁入口） */
(function () {
  'use strict';
  var XX = window.XX;
  var $ = XX.$, $$ = XX.$$, esc = XX.esc, td = XX.td;
  var W = window.WANDER_DATA || {};
  var wants = W.wants || [], places = W.places || [];

  var curWant = '全部', curWQ = '', curPlace = '全部', curPQ = '';

  /* ----- 其一 · 蓄宝阁（欲购清单） ----- */
  function wantBadge(s) {
    if (s === '欲购') return '<span class="badge b-buy">欲购</span>';
    if (s === '观望') return '<span class="badge b-plan">观望</span>';
    if (s === '已购') return '<span class="badge b-multi">已购</span>';
    return '<span class="badge b-once">' + esc(s || '—') + '</span>';
  }
  var WORDER = { '欲购': 0, '观望': 1, '已购': 2 };
  var WBLIND_KEY = '盲盒·手办';
  function isBlindToy(w) {
    var t = w.t || '';
    return t.indexOf('盲盒') >= 0 || t.indexOf('手办') >= 0 || t.indexOf('模型') >= 0 || t.indexOf('拼装') >= 0;
  }

  function renderWants() {
    var qs = curWQ.trim().toLowerCase();
    var list = wants.filter(function (w) {
      if (curWant !== '全部') {
        if (curWant === WBLIND_KEY) { if (!isBlindToy(w)) return false; }
        else if (w.s !== curWant) return false;
      }
      var hay = ((w.n || '') + ' ' + (w.t || '') + ' ' + (w.s || '') + ' ' + (w.note || '') + ' ' + (w.date || '')).toLowerCase();
      return !(qs && hay.indexOf(qs) < 0);
    });
    list.sort(function (a, b) { return (WORDER[a.s] || 9) - (WORDER[b.s] || 9); });
    var head = $('#wantHead'), grid = $('#wantGrid');
    if (!head || !grid) return;
    head.innerHTML = '<tr><th class="rownum">#</th><th>宝物</th><th>类别</th><th>状态</th><th>备注</th><th>记录之日</th></tr>';
    var html = '', no = 0;
    list.forEach(function (w) {
      no++;
      html += '<tr>'
        + '<td class="rownum">' + no + '</td>'
        + '<td class="name">' + esc(w.n) + '</td>'
        + td(w.t)
        + '<td>' + wantBadge(w.s) + '</td>'
        + td(w.note, 'note')
        + '<td class="date">' + (w.date || '<span class="na">—</span>') + '</td></tr>';
    });
    grid.innerHTML = html || '<tr><td colspan="6" class="food-empty">阁中暂空 · 待添法器</td></tr>';
    var count = $('#wantCount');
    if (count) count.textContent = '示 ' + list.length + ' 件';
    XX.observeReveals();
  }

  (function () {
    var ws = ['全部', '欲购', '观望', '已购'], cnt = {};
    wants.forEach(function (w) { cnt[w.s] = (cnt[w.s] || 0) + 1; });
    var blindN = wants.filter(isBlindToy).length;
    var tabs = $('#wantTabs');
    if (!tabs) return;
    tabs.innerHTML = ws.map(function (s) {
      return '<div class="chip' + (s === '全部' ? ' on' : '') + '" data-want="' + s + '">' + s
        + ' <span style="opacity:.6;font-size:11px">' + (s === '全部' ? wants.length : (cnt[s] || 0)) + '</span></div>';
    }).join('') + (blindN ? ('<div class="chip" data-want="' + WBLIND_KEY + '" style="border-color:var(--cinnabar);color:var(--cinnabar-hi)">' + WBLIND_KEY
      + ' <span style="opacity:.6;font-size:11px">' + blindN + '</span></div>') : '');
    $$('#wantTabs .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#wantTabs .chip').forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); curWant = c.getAttribute('data-want'); renderWants();
      });
    });
  })();

  var debWant;
  var wantSearch = $('#wantSearch');
  if (wantSearch) {
    wantSearch.addEventListener('input', function (e) {
      curWQ = e.target.value;
      clearTimeout(debWant);
      debWant = setTimeout(renderWants, 160);
    });
  }

  /* ----- 衣履阁入口统计（与衣履阁共用公开数据） ----- */
  (function () {
    var A = window.ATTIRE_DATA || {};
    var box = $('#attireGateStats');
    if (!box || !Array.isArray(A.items)) return;
    var c = { owned: 0, shortlist: 0, reject: 0 };
    A.items.forEach(function (it) {
      if (Object.prototype.hasOwnProperty.call(c, it.status)) c[it.status]++;
    });
    box.innerHTML = '<span class="gs-own">已购 ' + c.owned + '</span>'
      + '<span class="gs-pick">待选 ' + c.shortlist + '</span>'
      + '<span class="gs-rej">不考虑 ' + c.reject + '</span>';
  })();

  /* ----- 其二 · 云游图（高德地图 · 可缩放） ----- */
  var amapInstance = null;
  function renderMap() {
    if (!window.AMap) { var fallback0 = document.getElementById('tmapFall'); if (fallback0) fallback0.style.display = 'flex'; return; }
    if (amapInstance) return;
    try {
      amapInstance = new AMap.Map('tmap', { center: [104, 35], zoom: 4, viewMode: '2D' });
      places.forEach(function (p) {
        if (!p.ll) return;
        var isHome = !!p.home, isWant = (p.s === '心向往之');
        var color = isHome ? '#c8a35f' : (isWant ? '#d9664f' : '#e8cd8f');
        var size = isHome ? 18 : 13;
        var m = new AMap.Marker({
          position: [p.ll[0], p.ll[1]], title: p.n + (p.note ? ' · ' + p.note : ''), map: amapInstance,
          anchor: 'center', offset: new AMap.Pixel(0, 0),
          content: '<div style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + color + ';border:2px solid #fff;box-shadow:0 0 8px ' + color + ',0 1px 4px rgba(0,0,0,.45)"></div>'
        });
        m.on('click', function () {
          curPQ = p.n; $('#placeSearch').value = p.n;
          $$('#placeTabs .chip').forEach(function (x) { x.classList.remove('on'); });
          $$('#placeTabs .chip')[0].classList.add('on'); curPlace = '全部';
          renderPlaces();
        });
        new AMap.Text({
          text: p.n, position: [p.ll[0], p.ll[1]], offset: new AMap.Pixel(14, -10),
          style: {
            'background-color': 'transparent', 'border': 'none',
            'color': (isHome ? '#8a6a2f' : (isWant ? '#b5442f' : '#6b5a2a')),
            'font-size': '13px', 'font-weight': 'bold', 'font-family': 'STKaiti,KaiTi,楷体,serif',
            'text-shadow': '0 0 2px #fff,0 0 2px #fff,0 0 3px #fff'
          },
          map: amapInstance
        });
      });
    } catch (e) {
      console.error('地图初始化失败:', e);
      var fallback = document.getElementById('tmapFall'); if (fallback) fallback.style.display = 'flex';
    }
  }

  /* ----- 云游台账（已至 / 心向往之） ----- */
  function placeBadge(s) {
    if (s === '心向往之') return '<span class="badge b-plan">心向往之</span>';
    return '<span class="badge b-once">已至</span>';
  }
  function renderPlaces() {
    var qs = curPQ.trim().toLowerCase();
    var went = [], wish = [];
    places.forEach(function (p) {
      if (curPlace !== '全部' && p.s !== curPlace) return;
      var hay = ((p.n || '') + ' ' + (p.reg || '') + ' ' + (p.s || '') + ' ' + (p.note || '') + ' ' + (p.date || '')).toLowerCase();
      if (qs && hay.indexOf(qs) < 0) return;
      (p.s === '心向往之' ? wish : went).push(p);
    });
    went.sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : (a.date || '') > (b.date || '') ? -1 : 0; });
    wish.sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : (a.date || '') > (b.date || '') ? -1 : 0; });
    var head = $('#placeHead'), grid = $('#placeGrid');
    if (!head || !grid) return;
    head.innerHTML = '<tr><th class="rownum">#</th><th>去处</th><th>所在</th><th>状态</th><th>游历之日</th><th>仙途见闻</th></tr>';
    var html = '', no = 0;
    if (went.length) {
      html += '<tr class="divider"><td colspan="6">已至 · 足迹 <span style="opacity:.55;letter-spacing:1px;font-size:12px">（录 ' + went.length + ' 处）</span></td></tr>';
      went.forEach(function (p) {
        no++;
        html += '<tr>'
          + '<td class="rownum">' + no + '</td>'
          + '<td class="name">' + esc(p.n) + (p.home ? '<span class="star">◈</span>' : '') + '</td>'
          + td(p.reg)
          + '<td>' + placeBadge(p.s) + '</td>'
          + '<td class="date">' + (p.date || '<span class="na">—</span>') + '</td>'
          + td(p.note, 'note') + '</tr>';
      });
    }
    if (wish.length) {
      html += '<tr class="divider"><td colspan="6">心向往之 · 愿往 <span style="opacity:.55;letter-spacing:1px;font-size:12px">（录 ' + wish.length + ' 处）</span></td></tr>';
      wish.forEach(function (p) {
        no++;
        html += '<tr' + (p.s === '心向往之' ? ' class="fromlog"' : '') + '>'
          + '<td class="rownum">' + no + '</td>'
          + '<td class="name">' + esc(p.n) + '</td>'
          + td(p.reg)
          + '<td>' + placeBadge(p.s) + '</td>'
          + '<td class="date">' + (p.date || '<span class="na">—</span>') + '</td>'
          + td(p.note, 'note') + '</tr>';
      });
    }
    grid.innerHTML = html || '<tr><td colspan="6" class="food-empty">神识所及 · 未见此段云游</td></tr>';
    var count = $('#placeCount');
    if (count) count.textContent = '示 ' + (went.length + wish.length) + ' 处';
    XX.observeReveals();
  }

  (function () {
    var ps = ['全部', '已至', '心向往之'], cnt = {};
    places.forEach(function (p) { cnt[p.s] = (cnt[p.s] || 0) + 1; });
    var tabs = $('#placeTabs');
    if (!tabs) return;
    tabs.innerHTML = ps.map(function (s) {
      return '<div class="chip' + (s === '全部' ? ' on' : '') + '" data-place="' + s + '">' + s
        + ' <span style="opacity:.6;font-size:11px">' + (s === '全部' ? places.length : (cnt[s] || 0)) + '</span></div>';
    }).join('');
    $$('#placeTabs .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#placeTabs .chip').forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); curPlace = c.getAttribute('data-place'); renderPlaces();
      });
    });
  })();

  var debPlace;
  var placeSearch = $('#placeSearch');
  if (placeSearch) {
    placeSearch.addEventListener('input', function (e) {
      curPQ = e.target.value;
      clearTimeout(debPlace);
      debPlace = setTimeout(renderPlaces, 160);
    });
  }

  (function () {
    var nWent = 0, nWish = 0;
    places.forEach(function (p) { if (p.s === '心向往之') nWish++; else nWent++; });
    var wanderDesc = $('#wanderDescN');
    if (wanderDesc) wanderDesc.textContent = '欲购法器 ' + wants.length + ' 件，云游足迹 ' + nWent + ' 处。';
    var mapDesc = $('#mapDescN');
    if (mapDesc) mapDesc.textContent = '舆图之上，凡足至者 ' + nWent + ' 处，心向往者 ' + nWish + ' 处。';
  })();

  /* ----- 高德地图懒加载：靠近舆图或空闲时才加载 ----- */
  var __amapStarted = false, __amapTimer = null;
  function showMapFallback() {
    if (!window.AMap) { var fm = document.getElementById('tmapFall'); if (fm) fm.style.display = 'flex'; }
  }
  function initAmap() {
    if (__amapStarted) return;
    __amapStarted = true;
    var script = document.createElement('script');
    script.src = 'https://webapi.amap.com/maps?v=2.0&key=577a95a597a1355b4099f2cfb488117d';
    script.async = true;
    script.onload = function () { try { renderMap(); } catch (e) { console.error(e); } };
    script.onerror = showMapFallback;
    document.head.appendChild(script);
    if (__amapTimer) clearTimeout(__amapTimer);
    __amapTimer = setTimeout(showMapFallback, 8000);
  }
  (function () {
    var boxes = document.querySelectorAll('.map-wrap');
    if (!boxes.length) return;
    if (!('IntersectionObserver' in window) || !window.requestIdleCallback) {
      setTimeout(initAmap, 1200);
      return;
    }
    var mIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { initAmap(); mIo.disconnect(); } });
    }, { rootMargin: '400px' });
    boxes.forEach(function (b) { mIo.observe(b); });
    requestIdleCallback(function () { if (!__amapStarted) { initAmap(); } });
  })();

  XX.initParticles('qi', 12);
  XX.observeReveals();
  window.requestAnimationFrame(function () {
    renderWants();
    renderPlaces();
  });
})();
