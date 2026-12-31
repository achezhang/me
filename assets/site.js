/* 站点交互脚本：主题切换 / 分组展开 / 锚点深链与展开记忆 / 打印展开 / 波纹反馈 / 贷款计算器 */
(function () {
  'use strict';

  var REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
  var reduceMq = window.matchMedia(REDUCE_QUERY);
  function reduceMotion() { return reduceMq.matches; }

  /* ---------- 主题切换（自动 / 亮色 / 暗色） ---------- */
  (function () {
    var KEY = 'theme';
    var order = ['auto', 'light', 'dark'];
    var label = { auto: '跟随系统', light: '亮色', dark: '暗色' };
    var icon = { auto: '🖥', light: '☀️', dark: '🌙' };
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var btn = document.getElementById('themeToggle');
    var iconEl = document.getElementById('themeIcon');
    var metaColor = document.getElementById('metaThemeColor');
    if (!btn) return;

    function currentMode() {
      var saved = localStorage.getItem(KEY);
      return (saved === 'light' || saved === 'dark') ? saved : 'auto';
    }
    function apply() {
      var mode = currentMode();
      var theme = (mode === 'light' || mode === 'dark') ? mode : (mq.matches ? 'dark' : 'light');
      document.documentElement.dataset.theme = theme;
      if (iconEl) iconEl.textContent = icon[mode];
      btn.title = '外观主题：' + label[mode];
      btn.setAttribute('aria-label', '外观主题：' + label[mode] + '，点击切换');
      if (metaColor) metaColor.content = theme === 'dark' ? '#121815' : '#167951';
    }
    btn.addEventListener('click', function () {
      var next = order[(order.indexOf(currentMode()) + 1) % order.length];
      localStorage.setItem(KEY, next);
      apply();
    });
    if (mq.addEventListener) mq.addEventListener('change', apply);
    apply();
  })();

  /* ---------- 卡片展开状态、分组按钮、锚点深链、打印展开 ---------- */
  (function () {
    var STORE_KEY = 'openCards';
    var cards = Array.prototype.slice.call(document.querySelectorAll('main details'));
    var persisted = {};
    var storing = true;

    function readStore() {
      try {
        var arr = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
        if (Array.isArray(arr)) arr.forEach(function (id) { persisted[id] = true; });
      } catch (e) { /* 隐私模式或损坏数据：忽略 */ }
    }
    function saveStore() {
      if (!storing) return;
      var ids = [];
      cards.forEach(function (d) {
        if (d.id && d.open) ids.push(d.id);
      });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(ids)); } catch (e) { /* ignore */ }
    }

    // 读取上次展开记录（不带 id 的卡不记忆，保持默认收起）
    readStore();
    cards.forEach(function (d) {
      if (d.id && persisted[d.id] && !d.open) d.open = true;
      d.addEventListener('toggle', saveStore);
    });

    // 分组「全部展开 / 全部收起」：实时同步文案，不再依赖点击瞬间
    function bindToggle(btnId, scopeSel, flowId) {
      var btn = document.getElementById(btnId);
      if (!btn) return;
      var items = Array.prototype.slice.call(document.querySelectorAll(scopeSel));
      if (!items.length) return;
      function allOpen() {
        return items.every(function (d) { return d.open; });
      }
      function sync() {
        var open = allOpen();
        var text = open ? '全部收起' : '全部展开';
        if (btn.textContent !== text) btn.textContent = text;
        btn.setAttribute('data-state', open ? 'open' : 'closed');
      }
      btn.addEventListener('click', function () {
        var open = !allOpen();
        storing = false;
        items.forEach(function (d) { d.open = open; });
        storing = true;
        sync();
        saveStore();
      });
      items.forEach(function (d) { d.addEventListener('toggle', sync); });
      sync();
    }
    bindToggle('toggleAll', '#flow details');
    bindToggle('toggleLease', '#flow-lease details');

    // 锚点深链：/ #buy-5 自动展开所在卡片并滚动到位
    function openForHash(hash, smooth) {
      if (!hash || hash.length < 2) return false;
      var id;
      try { id = decodeURIComponent(hash.slice(1)); } catch (e) { return false; }
      var target = document.getElementById(id);
      if (!target) return false;
      var node = target;
      while (node && node !== document.body) {
        if (node.tagName === 'DETAILS' && !node.open) node.open = true;
        node = node.parentElement;
      }
      // 等浏览器完成展开布局后再滚动
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          target.scrollIntoView({
            behavior: (smooth && !reduceMotion()) ? 'smooth' : 'auto',
            block: 'start'
          });
          // 把焦点交给卡片标题，方便键盘 / 读屏继续操作
          if (target.tagName === 'DETAILS') {
            var summary = target.querySelector('summary');
            if (summary) {
              summary.setAttribute('tabindex', '-1');
              summary.focus({ preventScroll: true });
            }
          }
        });
      });
      return true;
    }
    window.addEventListener('hashchange', function () { openForHash(window.location.hash, true); });
    if (window.location.hash) openForHash(window.location.hash, false);

    // 打印前展开全部卡片，打印后恢复原状态
    var printState = null;
    function beforePrint() {
      printState = cards.map(function (d) { return d.open; });
      storing = false;
      cards.forEach(function (d) { d.open = true; });
    }
    function afterPrint() {
      if (!printState) return;
      cards.forEach(function (d, i) { d.open = printState[i]; });
      storing = true;
      printState = null;
    }
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
  })();

  /* ---------- 回到顶部 & Material 波纹 ---------- */
  (function () {
    var toTop = document.getElementById('toTop');
    if (toTop) {
      function onScroll() {
        if (window.scrollY > 300) toTop.classList.add('show');
        else toTop.classList.remove('show');
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
      });
    }

    function addRipple(el) {
      if (!el || el.classList.contains('ripple-host')) return;
      el.classList.add('ripple-host');
      el.addEventListener('pointerdown', function (e) {
        if (reduceMotion()) return;
        var rect = el.getBoundingClientRect();
        var d = Math.max(rect.width, rect.height);
        var r = document.createElement('span');
        r.className = 'ripple';
        var x = (e.clientX || rect.left + rect.width / 2) - rect.left - d / 2;
        var y = (e.clientY || rect.top + rect.height / 2) - rect.top - d / 2;
        r.style.width = r.style.height = d + 'px';
        r.style.left = x + 'px';
        r.style.top = y + 'px';
        el.appendChild(r);
        setTimeout(function () { r.remove(); }, 520);
      });
    }
    document.querySelectorAll('.toggle, .dl, summary, #toTop').forEach(addRipple);
  })();

  /* ---------- 贷款计算器 ---------- */
  (function () {
    var box = document.getElementById('loanCalc');
    if (!box) return;
    var el = {
      type: document.getElementById('lcType'),
      repay: document.getElementById('lcRepay'),
      principal: document.getElementById('lcPrincipal'),
      rate: document.getElementById('lcRate'),
      years: document.getElementById('lcYears'),
      age: document.getElementById('lcAge'),
      houseAge: document.getElementById('lcHouseAge'),
      out: document.getElementById('lcOut'),
      reset: document.getElementById('lcReset')
    };
    var defaultRate = { commercial: 3.05, fund: 2.6, combo: 3.05 };
    var defaults = {
      type: 'commercial', repay: 'annuity', principal: '100', rate: '3.05',
      years: '30', age: '30', houseAge: '10'
    };
    var prevType = el.type.value;

    function num(v) { var n = parseFloat(v); return isFinite(n) ? n : NaN; }
    function fmt(n) { return Math.round(n).toLocaleString('zh-CN'); }

    function maxYears(type, age, houseAge) {
      var cap = 30;
      var reasons = [];
      var ageCap = (type === 'fund') ? (65 - age) : (70 - age);
      if (ageCap < cap) { cap = Math.max(1, ageCap); reasons.push('年龄'); }
      var houseCap;
      if (type === 'fund') {
        if (houseAge < 20) houseCap = 30;
        else if (houseAge < 35) houseCap = 50 - houseAge;
        else houseCap = 15;
      } else {
        houseCap = Math.max(15, Math.min(30, 50 - houseAge));
      }
      if (houseCap < cap) { cap = Math.max(1, houseCap); reasons.push('房龄'); }
      return { limit: Math.max(1, Math.min(30, Math.round(cap))), reasons: reasons };
    }

    function validate(P, annual, years, age, houseAge) {
      var errs = [];
      if (!(P > 0)) errs.push('贷款总额需大于 0 万元');
      else if (P > 100000 * 10000) errs.push('贷款总额超出估算范围');
      if (!(annual >= 0) || annual > 20) errs.push('年利率需在 0%–20% 之间');
      if (!(years >= 1) || years > 40) errs.push('贷款年限需在 1–40 年之间');
      if (!(age >= 18) || age > 75) errs.push('借款人年龄需在 18–75 岁之间');
      if (!(houseAge >= 0) || houseAge > 100) errs.push('所购房龄需在 0–100 年之间');
      return errs;
    }

    function calc() {
      var P = num(el.principal.value) * 10000;
      var annual = num(el.rate.value);
      var years = num(el.years.value);
      var age = num(el.age.value);
      var houseAge = num(el.houseAge.value);
      var type = el.type.value;
      var repay = el.repay.value;
      var html = '';

      var errs = validate(P, annual, years, age, houseAge);
      if (errs.length) {
        el.out.innerHTML = '<div class="calc-err" role="alert">请检查：' + errs.join('；') + '。</div>';
        return;
      }

      var r = annual / 100 / 12;
      var n = Math.round(years * 12);
      var totalPay, totalInterest, monthly, firstM, lastM, decrement;

      if (repay === 'annuity') {
        if (r === 0) { monthly = P / n; }
        else {
          var f = Math.pow(1 + r, n);
          monthly = P * r * f / (f - 1);
        }
        totalPay = monthly * n;
        totalInterest = totalPay - P;
        html += '<div class="calc-main"><span class="cm-label">每月月供（固定）</span><span class="cm-value">' + fmt(monthly) + '<small>元 / 月</small></span></div>';
        html += '<div class="calc-sub">';
        html += '<div class="calc-row"><span class="cr-label">还款总额</span><span class="cr-value">' + fmt(totalPay) + ' 元</span></div>';
        html += '<div class="calc-row"><span class="cr-label">总利息</span><span class="cr-value">' + fmt(totalInterest) + ' 元</span></div>';
        html += '</div>';
      } else {
        var per = P / n;
        firstM = per + P * r;
        lastM = per + per * r;
        decrement = per * r;
        totalInterest = (n + 1) * P * r / 2;
        totalPay = P + totalInterest;
        html += '<div class="calc-main"><span class="cm-label">首月月供</span><span class="cm-value">' + fmt(firstM) + '<small>元 / 月</small></span></div>';
        html += '<div class="calc-sub">';
        html += '<div class="calc-row"><span class="cr-label">末月月供</span><span class="cr-value">' + fmt(lastM) + ' 元</span></div>';
        html += '<div class="calc-row"><span class="cr-label">每月递减</span><span class="cr-value">' + fmt(decrement) + ' 元</span></div>';
        html += '<div class="calc-row"><span class="cr-label">还款总额</span><span class="cr-value">' + fmt(totalPay) + ' 元</span></div>';
        html += '<div class="calc-row"><span class="cr-label">总利息</span><span class="cr-value">' + fmt(totalInterest) + ' 元</span></div>';
        html += '</div>';
      }

      var lim = maxYears(type, age, houseAge);
      if (years > lim.limit) {
        html += '<div class="calc-warn">按当前' + (lim.reasons.join('、') || '资质') + '，这类贷款年限一般不超过 ' + lim.limit + ' 年；你填写的 ' + Math.round(years) + ' 年可能无法全额获批，最终以银行 / 公积金中心核定为准。</div>';
      }

      el.out.innerHTML = html;
    }

    [el.type, el.repay, el.principal, el.rate, el.years, el.age, el.houseAge].forEach(function (node) {
      node.addEventListener('input', calc);
      node.addEventListener('change', calc);
    });
    el.type.addEventListener('change', function () {
      // 只有利率仍是上一类型的默认值时才跟随切换，保留用户手动输入的利率
      var cur = num(el.rate.value);
      var oldDefault = defaultRate[prevType];
      if (!isFinite(cur) || Math.abs(cur - oldDefault) < 0.0001) {
        el.rate.value = defaultRate[el.type.value];
      }
      prevType = el.type.value;
      calc();
    });
    if (el.reset) {
      el.reset.addEventListener('click', function () {
        el.type.value = defaults.type;
        el.repay.value = defaults.repay;
        el.principal.value = defaults.principal;
        el.rate.value = defaults.rate;
        el.years.value = defaults.years;
        el.age.value = defaults.age;
        el.houseAge.value = defaults.houseAge;
        prevType = defaults.type;
        calc();
        el.principal.focus();
      });
    }

    calc();
  })();
})();
