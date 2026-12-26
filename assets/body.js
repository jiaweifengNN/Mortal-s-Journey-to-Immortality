/* 卷四 · 肉身境：身高体重称量、BMI 与每日锻体（只读 BODY_DATA） */
(function () {
  'use strict';
  var XX = window.XX;
  var B = window.BODY_DATA || {};
  var measurements = (Array.isArray(B.measurements) ? B.measurements : []).slice();
  var exercise = (Array.isArray(B.exercise) ? B.exercise : []).slice();

  function byId(id) { return document.getElementById(id); }

  function num(value) {
    if (value === null || value === '' || typeof value === 'undefined') return null;
    var n = typeof value === 'number' ? value : Number(value);
    return isFinite(n) ? n : null;
  }

  function positive(value) {
    var n = num(value);
    return n !== null && n > 0 ? n : null;
  }

  function fmt(value, decimals) {
    var n = num(value);
    if (n === null) return '';
    var places = typeof decimals === 'number' ? decimals : 1;
    var text = n.toFixed(places);
    if (text.indexOf('.') >= 0) text = text.replace(/0+$/, '').replace(/\.$/, '');
    return text;
  }

  function signed(value, decimals) {
    var n = num(value);
    if (n === null) return '';
    if (n > 0) return '+' + fmt(n, decimals);
    if (n < 0) return '−' + fmt(Math.abs(n), decimals);
    return '0';
  }

  function sortNewest(list) {
    return list.map(function (item, index) {
      return { item: item, index: index };
    }).sort(function (a, b) {
      var da = String(a.item.d || '');
      var db = String(b.item.d || '');
      if (da !== db) return da < db ? 1 : -1;
      return a.index - b.index;
    }).map(function (pair) { return pair.item; });
  }

  var measures = sortNewest(measurements);
  var exercises = sortNewest(exercise);

  function dateCell(date) {
    return '<td class="date">' + (date ? XX.esc(date) : '<span class="na">—</span>') + '</td>';
  }

  function numCell(text, unit) {
    if (text === null || text === '' || typeof text === 'undefined') {
      return '<td class="body-num"><span class="na">—</span></td>';
    }
    return '<td class="body-num"><span class="body-value">' + XX.esc(text) + '</span>'
      + (unit ? '<span class="unit"> ' + XX.esc(unit) + '</span>' : '') + '</td>';
  }

  function statCard(label, value, unit, sub) {
    var hasValue = value !== null && value !== '' && typeof value !== 'undefined';
    return '<div class="body-stat">'
      + '<div class="body-stat-label">' + XX.esc(label) + '</div>'
      + '<div class="body-stat-value">'
      + (hasValue ? XX.esc(value) + (unit ? '<span class="body-stat-unit">' + XX.esc(unit) + '</span>' : '')
        : '<span class="body-stat-dash">—</span>')
      + '</div>'
      + '<div class="body-stat-sub">' + XX.esc(sub || '尚未录入') + '</div>'
      + '</div>';
  }

  function bmiOf(weight, height) {
    if (weight === null || height === null) return null;
    return weight / ((height / 100) * (height / 100));
  }

  function previousWeight(rows, index) {
    for (var i = index + 1; i < rows.length; i++) {
      var w = positive(rows[i].weight);
      if (w !== null) return w;
    }
    return null;
  }

  /* ---------- 肉身箓：最新读数 ---------- */
  var latestHeight = null, latestHeightDate = '';
  var latestWeight = null, latestWeightDate = '';
  var prevWeight = null;
  for (var i = 0; i < measures.length; i++) {
    if (latestHeight === null) {
      var h = positive(measures[i].height);
      if (h !== null) { latestHeight = h; latestHeightDate = measures[i].d || ''; }
    }
    if (latestWeight === null) {
      var w = positive(measures[i].weight);
      if (w !== null) {
        latestWeight = w;
        latestWeightDate = measures[i].d || '';
        prevWeight = previousWeight(measures, i);
      }
    }
  }

  var latestRecord = measures.length ? measures[0] : null;
  var latestRecordedBmi = latestRecord ? positive(latestRecord.bmi) : null;
  var latestBmi = latestRecordedBmi !== null ? latestRecordedBmi : bmiOf(latestWeight, latestHeight);
  var latestBmiStatus = '';
  if (latestRecord && latestRecord.composition && latestRecord.composition.assessments) {
    latestBmiStatus = latestRecord.composition.assessments.bmi || '';
  }
  var latestBmiSub = latestBmi === null ? '待身高体重齐全'
    : (latestRecordedBmi !== null ? '体脂秤读数' + (latestBmiStatus ? ' · ' + latestBmiStatus : '') : '按最新读数');
  var weightSub = '尚未录入';
  if (latestWeight !== null) {
    weightSub = latestWeightDate || '最新一笔';
    if (prevWeight !== null) weightSub += ' · 较上次 ' + signed(latestWeight - prevWeight, 1) + ' kg';
    else weightSub += ' · 首次记录';
  }
  var statsHtml = ''
    + statCard('最新身高', latestHeight === null ? null : fmt(latestHeight), 'cm',
      latestHeight === null ? '尚未录入' : '录于 ' + (latestHeightDate || '—'))
    + statCard('最新体重', latestWeight === null ? null : fmt(latestWeight), 'kg', weightSub)
    + statCard('BMI', latestBmi === null ? null : latestBmi.toFixed(1), '', latestBmiSub)
    + statCard('称量记录', String(measurements.length), '笔',
      measures.length ? '最近 ' + (measures[0].d || '—') : '尚未录入');
  byId('bodyStats').innerHTML = statsHtml;

  /* 每日身高仅记一次也可以：当日没有写身高时，BMI 沿用此前最近的身高 */
  var heightsAsc = measures.map(function (m) {
    return { d: String(m.d || ''), height: positive(m.height) };
  }).filter(function (m) { return m.height !== null; }).sort(function (a, b) {
    return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0);
  });
  function heightAsOf(date) {
    if (!date) return latestHeight;
    var found = null;
    for (var j = 0; j < heightsAsc.length; j++) {
      if (heightsAsc[j].d <= date) found = heightsAsc[j].height;
      else break;
    }
    return found;
  }

  var measureHtml = '';
  if (!measures.length) {
    measureHtml = '<tr><td colspan="6" class="body-empty">此卷已启封 · 尚无称量记录，待落第一笔</td></tr>';
    byId('bodyMeasureRows').parentNode.classList.add('body-table-empty');
  } else {
    measures.forEach(function (m, index) {
      var mh = positive(m.height), mw = positive(m.weight);
      var bmiHeight = mh !== null ? mh : heightAsOf(m.d);
      var mBmi = positive(m.bmi);
      if (mBmi === null) mBmi = bmiOf(mw, bmiHeight);
      var olderWeight = previousWeight(measures, index);
      var delta = (mw !== null && olderWeight !== null) ? signed(mw - olderWeight, 1) : null;
      var changeCell = delta === null
        ? '<td class="body-num"><span class="na">—</span></td>'
        : '<td class="body-num"><span class="body-value">' + XX.esc(delta) + '</span><span class="unit"> kg</span></td>';
      measureHtml += '<tr>'
        + dateCell(m.d)
        + numCell(mh === null ? null : fmt(mh), 'cm')
        + numCell(mw === null ? null : fmt(mw), 'kg')
        + numCell(mBmi === null ? null : mBmi.toFixed(1), '')
        + changeCell
        + XX.td(m.note, 'note')
        + '</tr>';
    });
  }
  byId('bodyMeasureRows').innerHTML = measureHtml;
  byId('bodyMeasureCount').textContent = measures.length
    ? '共 ' + measures.length + ' 笔 · 最近 ' + (measures[0].d || '—')
    : '尚无记录';

  /* ---------- 体测录：最近一次带体成分的称量 ---------- */
  var latestCompRecord = null;
  for (var ci = 0; ci < measures.length; ci++) {
    if (measures[ci].composition && typeof measures[ci].composition === 'object') {
      latestCompRecord = measures[ci];
      break;
    }
  }
  var compEl = byId('bodyComposition');
  if (compEl && latestCompRecord) {
    var c = latestCompRecord.composition;
    var ca = c.assessments || {};
    function compTone(status) {
      if (status === '标准') return 'is-good';
      if (status === '优') return 'is-fine';
      return 'is-warn';
    }
    function compCard(label, value, unit, status, sub) {
      if (value === null || value === '' || typeof value === 'undefined') return '';
      var tag = status ? '<span class="body-comp-tag ' + compTone(status) + '">' + XX.esc(status) + '</span>' : '';
      return '<div class="body-comp-item">'
        + '<div class="body-comp-top"><span class="body-comp-label">' + XX.esc(label) + '</span>' + tag + '</div>'
        + '<div class="body-comp-value">' + XX.esc(String(value))
        + (unit ? '<span class="body-comp-unit">' + XX.esc(unit) + '</span>' : '') + '</div>'
        + (sub ? '<div class="body-comp-sub">' + XX.esc(sub) + '</div>' : '')
        + '</div>';
    }
    function compInt(value) {
      var n = num(value);
      if (n === null) return '';
      return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    var compCards = ''
      + compCard('体脂率', fmt(c.bodyFatPct, 1), '%', ca.bodyFat, '标准范围 17.0–22.0%')
      + compCard('肌肉', fmt(c.muscleKg, 1), 'kg', ca.muscle,
        num(c.muscleKg) === null ? '' : 'App 读数 ' + fmt(num(c.muscleKg) * 2, 1) + ' 斤')
      + compCard('水分', fmt(c.waterPct, 1), '%', ca.water, '标准范围 55.0–65.1%')
      + compCard('蛋白质', fmt(c.proteinPct, 1), '%', ca.protein, '')
      + compCard('骨量', fmt(c.boneKg, 2), 'kg', ca.bone,
        num(c.boneKg) === null ? '' : 'App 读数 ' + fmt(num(c.boneKg) * 2, 1) + ' 斤')
      + compCard('基础代谢', compInt(c.bmrKcal), '千卡', ca.bmr,
        num(c.bmrStandardKcal) === null ? '' : '标准 ' + compInt(c.bmrStandardKcal) + ' 千卡')
      + compCard('内脏脂肪', fmt(c.visceralFat, 0), '级', ca.visceralFat, 'App 提示需降至 9 级以内')
      + compCard('身体年龄', fmt(c.bodyAge, 0), '岁', '', '');
    var trend = c.trend || {};
    function trendBit(label, value) {
      var n = num(value);
      if (n === null) return '';
      var arrow = n < 0 ? '↓' : (n > 0 ? '↑' : '—');
      return '<span>' + XX.esc(label) + ' <b>' + arrow + fmt(Math.abs(n), 1) + ' 斤</b></span>';
    }
    var trendBits = trendBit('体重', trend.weightJin) + trendBit('体脂', trend.bodyFatJin) + trendBit('肌肉', trend.muscleJin);
    var compFooter = '';
    if (trendBits) {
      compFooter += '<div class="body-comp-trend"><span class="body-comp-foot-label">较 '
        + XX.esc(String(trend.compareDate || '上次').replace(/^\d{4}-/, '')) + '</span>' + trendBits + '</div>';
    }
    var metaBits = '';
    if (num(c.idealWeightKg) !== null) {
      metaBits += '<span>理想体重 <b>' + XX.esc(fmt(c.idealWeightKg, 1)) + ' kg</b>（'
        + XX.esc(fmt(num(c.idealWeightKg) * 2, 1)) + ' 斤）</span>';
    }
    if (c.bodyType) metaBits += '<span>体型 <b>' + XX.esc(c.bodyType) + '</b></span>';
    if (metaBits) compFooter += '<div class="body-comp-meta">' + metaBits + '</div>';

    var compMeta = [];
    if (latestCompRecord.d) {
      compMeta.push(XX.esc(latestCompRecord.d) + (latestCompRecord.time ? ' ' + XX.esc(latestCompRecord.time) : ''));
    }
    if (num(c.score) !== null) compMeta.push('身体得分 <strong>' + XX.esc(fmt(c.score, 0)) + '</strong>');
    var compHtml = ''
      + '<div class="body-panel-head"><span class="body-panel-title">体测录 · 最近一次</span>'
      + '<span class="body-count body-comp-head-meta">' + compMeta.join(' · ') + '</span></div>'
      + '<div class="body-comp-grid">' + compCards + '</div>'
      + (compFooter ? '<div class="body-comp-footer">' + compFooter + '</div>' : '')
      + (latestCompRecord.note ? '<div class="body-note">' + XX.esc(latestCompRecord.note) + '</div>' : '');
    compEl.innerHTML = compHtml;
    compEl.hidden = false;
  }

  /* ---------- 锻体志 ---------- */
  var exerciseDays = {};
  var minutesTotal = 0;
  var minutesKnown = 0;
  exercises.forEach(function (e) {
    if (e.d) exerciseDays[e.d] = true;
    var mins = num(e.minutes);
    if (mins !== null && mins >= 0) { minutesTotal += mins; minutesKnown++; }
  });
  var exerciseDayCount = Object.keys(exerciseDays).length;
  var exerciseStats = ''
    + statCard('锻体日数', String(exerciseDayCount), '日',
      exerciseDayCount ? '有锻炼的日子' : '尚未录入')
    + statCard('锻体次数', String(exercises.length), '次',
      exercises.length ? '最近 ' + (exercises[0].d || '—') : '尚未录入')
    + statCard('累计时长', minutesKnown ? fmt(minutesTotal, 1) : null, '分钟',
      minutesKnown ? '已记录时长的锻体' : '尚未记录时长');
  byId('exerciseStats').innerHTML = exerciseStats;

  var exerciseHtml = '';
  if (!exercises.length) {
    exerciseHtml = '<tr><td colspan="4" class="body-empty">尚无锻体记录 · 待落第一笔</td></tr>';
    byId('exerciseRows').parentNode.classList.add('body-table-empty');
  } else {
    exercises.forEach(function (e) {
      var mins = num(e.minutes);
      exerciseHtml += '<tr>'
        + dateCell(e.d)
        + XX.td(e.name, 'exercise-name')
        + numCell(mins === null || mins < 0 ? null : fmt(mins, 1), '分钟')
        + XX.td(e.note, 'note')
        + '</tr>';
    });
  }
  byId('exerciseRows').innerHTML = exerciseHtml;
  byId('exerciseCount').textContent = exercises.length
    ? '共 ' + exercises.length + ' 次 · ' + exerciseDayCount + ' 个锻体日'
    : '尚无记录';

  /* ---------- 卷首横幅的当前状态 ---------- */
  var allDays = {};
  measures.forEach(function (m) { if (m.d) allDays[m.d] = true; });
  exercises.forEach(function (e) { if (e.d) allDays[e.d] = true; });
  var dayCount = Object.keys(allDays).length;
  var status = byId('bodyHeroStatus');
  if (status) {
    status.textContent = dayCount
      ? '已录 ' + dayCount + ' 日 · 称量 ' + measurements.length + ' · 锻体 ' + exercises.length
      : '尚无记录 · 待落第一笔';
  }

  XX.initParticles('qi', 12);
  XX.observeReveals();
})();
