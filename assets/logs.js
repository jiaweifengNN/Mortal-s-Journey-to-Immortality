/* 卷一 · 修行日志 */
(function () {
  'use strict';
  var XX = window.XX;
  var $ = XX.$, $$ = XX.$$, esc = XX.esc;
  var GANZHI = XX.GANZHI, fmtDate = XX.fmtDate;
  var logs = (window.LOGS_DATA || {}).logs || [];

  var curYear = 'all', curQ = '';
  var desc = $('#logDescN');
  if (desc) desc.textContent = '凡两载修行，共 ' + logs.length + ' 篇日志。';

  function renderLogs() {
    var head = $('#logHead'), body = $('#timeline');
    if (!head || !body) return;
    var qs = curQ.trim().toLowerCase();
    var list = [];
    logs.forEach(function (l) {
      if (curYear !== 'all' && l.d.slice(0, 4) !== curYear) return;
      var hay = (l.d + ' ' + (l.e || '') + ' ' + (l.f || []).join(' ') + ' ' + (l.r || '')).toLowerCase();
      if (qs && hay.indexOf(qs) < 0) return;
      list.push(l);
    });

    head.innerHTML = '<tr><th class="rownum">#</th><th>日期</th><th>事件</th><th>吃了什么</th><th>路线</th></tr>';
    var html = '', lastMonth = '', no = 0;
    var monthCnt = {};
    list.forEach(function (x) { var m = x.d.slice(0, 7); monthCnt[m] = (monthCnt[m] || 0) + 1; });

    list.forEach(function (l) {
      var month = l.d.slice(0, 7);
      if (month !== lastMonth) {
        var cnt = monthCnt[month] || 0;
        html += '<tr class="divider"><td colspan="5">' + (GANZHI[month.slice(0, 4)] || '') + '年 ' + month.slice(5, 7) + '月'
          + ' <span style="opacity:.55;letter-spacing:1px;font-size:12px">（录 ' + cnt + ' 篇）</span></td></tr>';
        lastMonth = month;
      }
      no++;
      var f = fmtDate(l.d);
      var hasEv = !!(l.e && l.e.trim());
      var hasF = l.f && l.f.length;
      var hasR = !!(l.r && l.r.trim());
      html += '<tr' + ((!hasEv && !hasF) ? ' class="emptylog"' : '') + '>'
        + '<td class="rownum">' + no + '</td>'
        + '<td class="date">' + l.d + '<span class="wd2">' + f.wd + '</span></td>'
        + '<td class="ev">' + (hasEv ? esc(l.e) : '<span class="na">此日闭关，未着一字</span>') + '</td>'
        + '<td class="foodcell">' + (hasF ? l.f.map(esc).join('<span class="fdot">、</span>') : '<span class="na">—</span>') + '</td>'
        + '<td class="routecell">' + (hasR ? esc(l.r) : '<span class="na">—</span>') + '</td></tr>';
    });

    body.innerHTML = html || '<tr><td colspan="5" class="food-empty">神识所及 · 未见此段因果</td></tr>';
    var count = $('#logCount');
    if (count) count.textContent = '示 ' + list.length + ' 篇';
    XX.observeReveals();
  }

  $$('.log-tools .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('.log-tools .chip').forEach(function (x) { x.classList.remove('on'); });
      chip.classList.add('on');
      curYear = chip.getAttribute('data-year');
      renderLogs();
    });
  });

  var deb;
  var search = $('#logSearch');
  if (search) {
    search.addEventListener('input', function (e) {
      curQ = e.target.value;
      clearTimeout(deb);
      deb = setTimeout(renderLogs, 160);
    });
  }

  XX.initParticles('qi', 12);
  XX.observeReveals();
  window.requestAnimationFrame(renderLogs);
})();
