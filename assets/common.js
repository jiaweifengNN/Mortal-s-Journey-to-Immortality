/* 凡人修仙传 · 全站公共工具（无依赖） */
(function () {
  'use strict';

  var WD = ['日', '一', '二', '三', '四', '五', '六'];
  var GANZHI = { '2023': '癸卯', '2024': '甲辰', '2025': '乙巳', '2026': '丙午' };

  function $(selector) {
    return document.querySelector(selector);
  }

  function $$(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function esc(text) {
    var d = document.createElement('div');
    d.textContent = text == null ? '' : String(text);
    return d.innerHTML;
  }

  function td(value, cls) {
    return '<td' + (cls ? ' class="' + cls + '"' : '') + '>'
      + ((value === '' || value == null) ? '<span class="na">—</span>' : esc(value)) + '</td>';
  }

  function fmtDate(d) {
    var p = String(d).split('-');
    return {
      y: p[0], m: +p[1], day: +p[2],
      text: p[0] + '年' + p[1] + '月' + p[2] + '日',
      wd: '星期' + WD[new Date(+p[0], +p[1] - 1, +p[2]).getDay()]
    };
  }

  function initParticles(id, count) {
    var box = document.getElementById(id || 'qi');
    if (!box) return;
    var n = count == null ? 14 : count;
    for (var i = 0; i < n; i++) {
      var span = document.createElement('span');
      var size = 1.5 + Math.random() * 3;
      span.style.width = span.style.height = size + 'px';
      span.style.left = (Math.random() * 100) + '%';
      span.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      span.style.setProperty('--o', (0.15 + Math.random() * 0.4).toFixed(2));
      span.style.animationDuration = (14 + Math.random() * 22) + 's';
      span.style.animationDelay = (-Math.random() * 30) + 's';
      box.appendChild(span);
    }
  }

  var io = null;

  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(function (el) { el.classList.add('on'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('on');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.01 });
    }
    $$('.reveal:not(.on)').forEach(function (el) { io.observe(el); });
  }

  window.XX = {
    $: $,
    $$: $$,
    esc: esc,
    td: td,
    GANZHI: GANZHI,
    fmtDate: fmtDate,
    initParticles: initParticles,
    observeReveals: observeReveals
  };
})();
