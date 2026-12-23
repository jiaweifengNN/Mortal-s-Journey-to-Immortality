/* 卷首 · 仙途目录：只读取轻量 SUMMARY_DATA，不加载各卷明细。 */
(function () {
  'use strict';
  var XX = window.XX;
  var S = window.SUMMARY_DATA || {};

  /* 兼容拆分前的旧锚点链接：index.html#log → logs.html 等 */
  var legacy = { '#log': 'logs.html', '#food': 'food.html', '#wander': 'wander.html', '#body': 'body.html', '#letter': 'letter.html' };
  if (legacy[location.hash]) {
    location.replace(legacy[location.hash]);
    return;
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value == null || value === '' ? '—' : String(value);
  }

  function setHTML(id, value) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = value;
  }

  setText('tocLogs', S.logs);
  setText('tocLogDays', S.logDays);
  setText('tocEaten', S.eaten);
  setText('tocBackup', S.backup);
  setText('tocWants', S.wants);
  setText('tocPlaces', S.places);
  setText('tocAttire', S.attire && S.attire.total);
  setText('tocLatest', S.latestLog);
  var body = S.body || {};
  setText('tocBodyMeasure', body.measurements);
  setText('tocBodyExercise', body.exercise);
  setText('tocBodyLatest', body.latest);

  var wc = S.wantCounts || {};
  setHTML('tocWantDetail', '欲购 <b>' + XX.esc(wc['欲购'] || 0) + '</b> · 观望 <b>' + XX.esc(wc['观望'] || 0) + '</b> · 已购 <b>' + XX.esc(wc['已购'] || 0) + '</b>');

  var ac = (S.attire && S.attire.counts) || {};
  setHTML('tocAttireDetail', '衣履入册 <b>' + XX.esc(S.attire && S.attire.total || 0) + '</b> · 待选 <b>' + XX.esc(ac.shortlist || 0) + '</b> · 已购 <b>' + XX.esc(ac.owned || 0) + '</b>');

  XX.initParticles('qi', 10);
  XX.observeReveals();
})();
