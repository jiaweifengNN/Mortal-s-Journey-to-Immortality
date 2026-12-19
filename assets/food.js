/* 卷二 · 灵膳录（含膳迹舆图） */
(function () {
  'use strict';
  var XX = window.XX;
  var $ = XX.$, $$ = XX.$$, esc = XX.esc, td = XX.td;
  var GANZHI = XX.GANZHI;
  var logs = (window.LOGS_DATA || {}).logs || [];
  var F = window.FOOD_DATA || {};
  var eaten = F.eaten || [], backup = F.backup || [];

  var regions = ['全部', '武昌', '汉口', '汉阳', '异地', '未详', '后备名单'];
  function regionOf(s) {
    if (s === '武昌' || s === '汉口' || s === '汉阳' || s === '异地') return s;
    return '未详';
  }

  var curReg = '全部', curFQ = '', curSrc = 'all';

  function badge(t) {
    if (t === '吃过多次') return '<span class="badge b-multi">吃过多次</span>';
    if (t === '吃过一次') return '<span class="badge b-once">吃过一次</span>';
    if (t === '计划去吃' || t === '还没吃但想吃') return '<span class="badge b-plan">' + esc(t) + '</span>';
    if (t && t.indexOf('避雷') >= 0) return '<span class="badge b-evil">避雷勿入</span>';
    return '<span class="badge b-once">' + esc(t || '—') + '</span>';
  }

  /* 自修行日志同步灵膳：同店同日已在探店录中的不再重复 */
  var eatenDateIdx = {};
  eaten.forEach(function (s) { if (s.date && s.n) eatenDateIdx[s.n + '|' + s.date] = 1; });
  function logFoodRows() {
    var out = [];
    logs.forEach(function (l) {
      if (!l.f || !l.f.length) return;
      var names = l.f.filter(function (f) { return !eatenDateIdx[f + '|' + l.d]; });
      if (names.length) out.push({ n: names.join('、'), ev: l.e, d: l.d });
    });
    return out;
  }
  var LOGFOOD = logFoodRows();

  function renderFood() {
    var qs = curFQ.trim().toLowerCase();
    var isBk = curReg === '后备名单';
    var head = $('#foodHead'), body = $('#foodGrid');
    if (!head || !body) return;
    var showMap = curSrc !== 'log';
    var showLog = !isBk && curReg === '全部' && curSrc !== 'map';
    head.innerHTML = '<tr><th class="rownum">#</th><th>店名 / 灵膳</th><th>类型</th><th>品阶</th><th>坊市</th><th>坐落</th><th>仙厨心得</th><th>亲临之日</th></tr>';
    function hit() {
      if (!qs) return true;
      return Array.prototype.slice.call(arguments).join(' ').toLowerCase().indexOf(qs) >= 0;
    }
    var dated = [], undated = [];
    function addMap(s) {
      if (s.date) dated.push({ k: 'm', date: s.date, s: s }); else undated.push({ k: 'm', s: s });
    }
    if (isBk) {
      if (showMap) backup.forEach(function (s) { if (hit(s.n, s.note, s.area, s.t, s.reg, s.s)) addMap(s); });
    } else {
      if (showMap) eaten.forEach(function (s) {
        if (curReg === '力荐' && !(s.rec === true)) return;
        if (curReg !== '全部' && curReg !== '力荐' && regionOf(s.reg) !== curReg) return;
        if (!hit(s.n, s.note, s.area, s.t, s.reg, s.s)) return;
        addMap(s);
      });
      if (showLog) LOGFOOD.forEach(function (g) {
        if (!hit(g.n, g.ev, g.d)) return;
        dated.push({ k: 'l', date: g.d, g: g });
      });
    }
    dated.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var html = '', lastYear = '', no = 0;

    function mapRow(s) {
      var multi = s.s === '吃过多次', evil = s.s && s.s.indexOf('避雷') >= 0;
      var rec = s.rec === true;
      var cls = multi ? ' class="multi rec-row"' : (evil ? ' class="evil"' : (rec ? ' class="rec-row"' : ''));
      var recBadge = rec ? '<span class="badge-rec" title="力荐">荐</span>' : '';
      return '<tr' + cls + '>'
        + '<td class="rownum">' + (++no) + '</td>'
        + '<td class="name">' + esc(s.n) + recBadge + (multi ? '<span class="star">★</span>' : '') + '</td>'
        + td(s.t)
        + '<td>' + badge(s.s) + '</td>'
        + td(isBk ? s.reg : regionOf(s.reg))
        + td(s.area) + td(s.note, 'note')
        + '<td class="date">' + (s.date || '<span class="na">—</span>') + '</td></tr>';
    }
    function logRow(g) {
      return '<tr class="fromlog">'
        + '<td class="rownum">' + (++no) + '</td>'
        + '<td class="name">' + esc(g.n) + '</td>'
        + '<td><span class="na">—</span></td>'
        + '<td><span class="badge b-log">日志灵膳</span></td>'
        + '<td><span class="na">—</span></td>'
        + '<td><span class="na">—</span></td>'
        + td(g.ev, 'note')
        + '<td class="date">' + g.d + '</td></tr>';
    }

    dated.forEach(function (it) {
      var y = it.date.slice(0, 4);
      if (y !== lastYear) {
        var cnt = dated.filter(function (x) { return x.date.slice(0, 4) === y; }).length;
        html += '<tr class="divider"><td colspan="8">' + (GANZHI[y] || '') + '年 · ' + y + ' <span style="opacity:.55;letter-spacing:1px;font-size:12px">（' + cnt + ' 席）</span></td></tr>';
        lastYear = y;
      }
      html += it.k === 'm' ? mapRow(it.s) : logRow(it.g);
    });
    if (undated.length) {
      html += '<tr class="divider"><td colspan="8">' + (isBk ? '后备名单 · 机缘与凶地' : '机缘未至 · 未定之日') + ' <span style="opacity:.55;letter-spacing:1px;font-size:12px">（' + undated.length + ' 家）</span></td></tr>';
      undated.forEach(function (it) { html += mapRow(it.s); });
    }
    body.innerHTML = html || '<tr><td colspan="8" class="food-empty">此坊市中 · 未见所寻仙府</td></tr>';
    var count = $('#foodCount');
    if (count) count.textContent = '示 ' + (dated.length + undated.length) + ' 席';
    XX.observeReveals();
  }

  (function () {
    var counts = {};
    var recCount = eaten.filter(function (s) { return s.rec === true; }).length;
    counts['力荐'] = recCount;
    counts['全部'] = eaten.length;
    eaten.forEach(function (s) { var r = regionOf(s.reg); counts[r] = (counts[r] || 0) + 1; });
    counts['后备名单'] = backup.length;
    var recTabs = ['力荐'].concat(regions);
    var recClass = ' style="border-color:var(--gold);color:var(--gold-hi)"';
    var tabs = $('#foodTabs');
    if (!tabs) return;
    tabs.innerHTML = recTabs.map(function (r) {
      var isRec = r === '力荐';
      var onClass = (r === '全部' ? ' on' : '');
      return '<div class="chip' + onClass + '" data-reg="' + r + '"' + (isRec ? recClass : '') + '>' + r + ' <span style="opacity:.6;font-size:11px">' + (counts[r] || 0) + '</span></div>';
    }).join('');
    $$('#foodTabs .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#foodTabs .chip').forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); curReg = c.getAttribute('data-reg'); renderFood();
      });
    });
  })();

  (function () {
    var srcs = [['all', '全部来源'], ['map', '探店录 · 美食地图'], ['log', '修行日志 · 灵膳']];
    var cnts = [eaten.length + LOGFOOD.length, eaten.length, LOGFOOD.length];
    var srcTabs = $('#srcTabs');
    if (!srcTabs) return;
    srcTabs.innerHTML = srcs.map(function (x, i) {
      return '<div class="chip' + (i === 0 ? ' on' : '') + '" data-src="' + x[0] + '">' + x[1] + ' <span style="opacity:.6;font-size:11px">' + cnts[i] + '</span></div>';
    }).join('');
    $$('#srcTabs .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#srcTabs .chip').forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); curSrc = c.getAttribute('data-src'); renderFood();
      });
    });
    var desc = $('#foodDescN');
    if (desc) desc.textContent = '探店仙府 ' + eaten.length + ' 家、修行日志灵膳 ' + LOGFOOD.length + ' 席';
  })();

  var debFood;
  var search = $('#foodSearch');
  if (search) {
    search.addEventListener('input', function (e) {
      curFQ = e.target.value;
      clearTimeout(debFood);
      debFood = setTimeout(renderFood, 160);
    });
  }

  /* ----- 膳迹舆图（高德地图） ----- */
  var fmapInstance = null, foodInfoWin = null;
  function renderFoodMap() {
    if (!window.AMap) { var fm0 = document.getElementById('foodMapFall'); if (fm0) fm0.style.display = 'flex'; return; }
    if (fmapInstance) return;
    try {
      fmapInstance = new AMap.Map('foodMap', { center: [114.3, 30.55], zoom: 11, viewMode: '2D' });
      foodInfoWin = new AMap.InfoWindow({ offset: new AMap.Pixel(0, -32), closeWhenClickMap: true });
      var allData = [];
      eaten.forEach(function (e) { if (e.ll) allData.push({ n: e.n || '', ll: e.ll, rec: !!e.rec, src: 'eaten' }); });
      backup.forEach(function (b) { if (b.ll) allData.push({ n: b.n || '', ll: b.ll, rec: false, src: 'backup' }); });
      allData.forEach(function (d) {
        var color = d.src === 'eaten' ? (d.rec ? '#c8a35f' : '#e8cd8f') : '#d9664f';
        var size = d.src === 'eaten' && d.rec ? 18 : 13;
        var mk = new AMap.Marker({
          position: [d.ll[0], d.ll[1]], title: d.n, map: fmapInstance,
          anchor: 'center', offset: new AMap.Pixel(0, 0),
          content: '<div style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + color + ';border:2px solid #fff;box-shadow:0 0 8px ' + color + ',0 1px 4px rgba(0,0,0,.45)"></div>'
        });
        mk.on('click', function () {
          foodInfoWin.setContent('<div style="font-family:STKaiti,KaiTi,楷体,serif;padding:4px 6px;min-width:120px"><b style="color:' + (d.rec ? '#e8cd8f' : color) + ';font-size:14px">' + d.n + '</b><div style="color:#8fa0a8;font-size:11px;margin-top:3px">' + (d.src === 'eaten' ? '已尝 · 灵膳录' : (d.rec ? '力荐 · 后备' : '后备名单')) + '</div></div>');
          foodInfoWin.open(fmapInstance, mk.getPosition());
          if (d.src === 'eaten') {
            curFQ = d.n; $('#foodSearch').value = d.n;
            $$('#foodTabs .chip').forEach(function (x) { x.classList.remove('on'); });
            $$('#foodTabs .chip')[0].classList.add('on'); curReg = '全部';
            renderFood();
            setTimeout(function () {
              var rows = document.querySelectorAll('#foodGrid tr');
              rows.forEach(function (r) { r.classList.remove('map-hl'); });
              for (var i = 0; i < rows.length; i++) {
                var tdEl = rows[i].querySelector('td');
                if (tdEl && tdEl.textContent.indexOf(d.n) >= 0) { rows[i].classList.add('map-hl'); rows[i].scrollIntoView({ block: 'center' }); break; }
              }
            }, 100);
          }
        });
      });
      var desc = $('#foodMapDescN');
      if (desc) desc.textContent = '· 共 ' + allData.length + ' 处 ·';
    } catch (e) {
      console.error('膳迹舆图初始化失败:', e);
      var fm = document.getElementById('foodMapFall'); if (fm) fm.style.display = 'flex';
    }
  }

  var __amapStarted = false, __amapTimer = null;
  function showFoodMapFallback() {
    if (!window.AMap) { var fm = document.getElementById('foodMapFall'); if (fm) fm.style.display = 'flex'; }
  }
  function initFoodAmap() {
    if (__amapStarted) return;
    __amapStarted = true;
    var s = document.createElement('script');
    s.src = 'https://webapi.amap.com/maps?v=2.0&key=577a95a597a1355b4099f2cfb488117d';
    s.async = true;
    s.onload = function () { try { renderFoodMap(); } catch (e) { console.error(e); } };
    s.onerror = showFoodMapFallback;
    document.head.appendChild(s);
    if (__amapTimer) clearTimeout(__amapTimer);
    __amapTimer = setTimeout(showFoodMapFallback, 8000);
  }
  (function () {
    var boxes = document.querySelectorAll('.map-wrap');
    if (!boxes.length) return;
    if (!('IntersectionObserver' in window) || !window.requestIdleCallback) {
      setTimeout(initFoodAmap, 1200);
      return;
    }
    var mIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { initFoodAmap(); mIo.disconnect(); } });
    }, { rootMargin: '400px' });
    boxes.forEach(function (b) { mIo.observe(b); });
    requestIdleCallback(function () { if (!__amapStarted) { initFoodAmap(); } });
  })();

  XX.initParticles('qi', 12);
  XX.observeReveals();
  window.requestAnimationFrame(renderFood);

})();
