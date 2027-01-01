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
    bindToggle('toggleRelocation', '#flow-relocation details');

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

  /* ---------- 站内关键词搜索：Ctrl+F 式高亮全部命中并跳转 ---------- */
  (function () {
    var form = document.getElementById('siteSearch');
    if (!form) return;
    var input = document.getElementById('ssInput');
    var clearBtn = document.getElementById('ssClear');
    var bar = document.getElementById('ssBar');
    var countEl = document.getElementById('ssCount');
    var prevBtn = document.getElementById('ssPrev');
    var nextBtn = document.getElementById('ssNext');
    var root = document.querySelector('main');
    if (!input || !root) return;

    var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, BUTTON: 1 };
    var MAX_MARKS = 500;
    var marks = [];
    var current = -1;
    var query = '';
    var timer = null;
    var capped = false;

    function clearMarks() {
      var parents = [];
      for (var i = 0; i < marks.length; i++) {
        var m = marks[i];
        var p = m.parentNode;
        if (!p) continue;
        p.replaceChild(document.createTextNode(m.textContent), m);
        if (parents.indexOf(p) === -1) parents.push(p);
      }
      for (var j = 0; j < parents.length; j++) {
        try { parents[j].normalize(); } catch (e) { /* ignore */ }
      }
      marks = [];
      current = -1;
    }

    function collectTextNodes() {
      var out = [];
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          if (!node.nodeValue || !/\S/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
          var p = node.parentElement;
          if (!p || SKIP_TAGS[p.tagName]) return NodeFilter.FILTER_REJECT;
          if (p.closest('.sr-only, .ss-bar, .ss-hint, .ss-count, .ss-input')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var n;
      while ((n = walker.nextNode())) out.push(n);
      return out;
    }

    function setCount(text, empty) {
      countEl.textContent = text;
      countEl.className = empty ? 'ss-count ss-empty' : 'ss-count';
    }

    function go(i) {
      if (!marks.length) return;
      if (current >= 0 && marks[current]) marks[current].classList.remove('ss-hit--on');
      current = ((i % marks.length) + marks.length) % marks.length;
      var m = marks[current];
      m.classList.add('ss-hit--on');
      // 展开命中所在的折叠卡片
      var node = m.parentElement;
      while (node && node !== document.body) {
        if (node.tagName === 'DETAILS' && !node.open) node.open = true;
        node = node.parentElement;
      }
      setCount('共 ' + marks.length + ' 处命中，第 ' + (current + 1) + ' / ' + marks.length + ' 处' + (capped ? '（仅显示前 ' + MAX_MARKS + ' 处，可换个更具体的词）' : ''), false);
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          m.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
        });
      });
    }

    function runSearch(raw) {
      clearMarks();
      query = raw || '';
      var t = query.trim();
      if (!t) {
        bar.hidden = true;
        clearBtn.hidden = true;
        setCount('', false);
        return;
      }
      clearBtn.hidden = false;
      bar.hidden = false;
      capped = false;
      var ql = t.toLowerCase();
      var qlen = ql.length;
      var nodes = collectTextNodes();
      for (var i = 0; i < nodes.length; i++) {
        if (marks.length >= MAX_MARKS) { capped = true; break; }
        var node = nodes[i];
        var text = node.nodeValue;
        var lower = text.toLowerCase();
        var idx = lower.indexOf(ql);
        if (idx === -1) continue;
        var frag = document.createDocumentFragment();
        var last = 0;
        while (idx !== -1) {
          if (idx > last) frag.appendChild(document.createTextNode(text.slice(last, idx)));
          var m = document.createElement('mark');
          m.className = 'ss-hit';
          m.textContent = text.slice(idx, idx + qlen);
          frag.appendChild(m);
          marks.push(m);
          last = idx + qlen;
          idx = lower.indexOf(ql, last);
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      }
      if (!marks.length) {
        setCount('未找到「' + t + '」，换个词试试（如：增值税、维修资金、迁户口）', true);
        prevBtn.disabled = nextBtn.disabled = true;
        return;
      }
      prevBtn.disabled = nextBtn.disabled = false;
      go(0);
    }

    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { runSearch(input.value); }, 180);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(timer);
        if (query !== input.value) runSearch(input.value);
        if (marks.length) go(e.shiftKey ? current - 1 : current + 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        clearTimeout(timer);
        input.value = '';
        runSearch('');
      }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    if (clearBtn) clearBtn.addEventListener('click', function () {
      clearTimeout(timer);
      input.value = '';
      runSearch('');
      input.focus();
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { go(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(current + 1); });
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

  /* ---------- 找房地图：按地铁沿线找房 / 按学校找房 ---------- */
  (function () {
    var S = window.FIND_SCHOOL;
    var AGE_TXT = ['10年内', '10–20年', '20年+'];
    var AGE_CLS = ['f-age--0', 'f-age--1', 'f-age--2'];
    var ITEM_CAP = 800;

    var BANDS = [
      ['all', '不限'], ['b2', '2 万以下'], ['b23', '2–3 万'], ['b34', '3–4 万'], ['b45', '4–5 万'],
      ['b56', '5–6 万'], ['b68', '6–8 万'], ['b810', '8–10 万'], ['b10', '10 万以上']
    ];
    var AGES = [['all', '不限'], ['0', '10 年以内'], ['1', '10–20 年'], ['2', '20 年以上']];
    /* 电梯：源数据没有电梯字段，按房龄估算——10 年内 / 10–20 年按有电梯，20 年以上按无电梯，无房龄样本不参与筛选 */
    var LIFTS = [['all', '不限'], ['1', '有电梯'], ['2', '无电梯']];
    function liftHit(sel, a) {
      if (sel === '1') return a === 0 || a === 1;
      if (sel === '2') return a === 2;
      return true;
    }

    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }
    function wan(n) { return (n / 10000).toFixed(1).replace(/\.0$/, '') + ' 万'; }
    function bandHit(band, price) {
      switch (band) {
        case 'b2': return price < 20000;
        case 'b23': return price >= 20000 && price < 30000;
        case 'b34': return price >= 30000 && price < 40000;
        case 'b45': return price >= 40000 && price < 50000;
        case 'b56': return price >= 50000 && price < 60000;
        case 'b68': return price >= 60000 && price < 80000;
        case 'b810': return price >= 80000 && price < 100000;
        case 'b10': return price >= 100000;
        default: return true;
      }
    }
    var nameIndex = null;
    function hasMetro(kw) {
      var M = window.FIND_METRO;
      if (!M) return false;
      if (!nameIndex) {
        var arr = [];
        M.lines.forEach(function (l) {
          arr.push(l.n);
          l.st.forEach(function (st) { arr.push(st[0]); });
        });
        for (var i = 0; i < M.pois.length; i++) arr.push(M.pois[i].split('\u0001')[0]);
        nameIndex = arr.join('\n');
      }
      return nameIndex.indexOf(kw) !== -1;
    }
    function chip(label, val, on, extra, title) {
      return '<button class="chip' + (extra || '') + '" type="button" data-v="' + esc(val) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' +
        (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(label) + '</button>';
    }

    /* ===== 按地铁沿线：买房看参考挂牌单价 / 租房看估算租金，共用一套站点与小区数据 ===== */
    var metroLoading = false, metroWaits = [], metroWanted = false;
    var setCache = {}, metaCache = null;
    var ST_CAP = 600;

    function metroData() { return window.FIND_METRO || null; }

    /* 数据按需载入：打开子卡 / 点「看地铁房」时再拉数据文件（约 123KB gzip） */
    function ensureMetro(cb) {
      if (metroData()) { if (cb) cb(); return; }
      if (cb && metroWaits.indexOf(cb) === -1) metroWaits.push(cb);
      if (metroLoading) return;
      metroLoading = true;
      var s = document.createElement('script');
      s.src = 'assets/find-metro.js';
      s.async = true;
      s.onload = function () {
        metroLoading = false;
        var ws = metroWaits; metroWaits = [];
        ws.forEach(function (f) { f(); });
      };
      s.onerror = function () {
        metroLoading = false; metroWaits = [];
        ['fmMeta', 'rmMeta'].forEach(function (id) {
          var m = document.getElementById(id);
          if (m) m.textContent = '线路数据加载失败，请检查网络连接后刷新重试。';
        });
      };
      document.head.appendChild(s);
    }

    function shortLine(n) { var m = /^(\d+)号线$/.exec(n); return m ? m[1] : n.replace(/（.*?）/g, ''); }

    function metroMeta() {
      if (metaCache) return metaCache;
      var M = metroData(), run = 0, wip = 0, stEnt = 0, stMap = {}, priced = 0;
      M.lines.forEach(function (l) {
        if (l.s === 0) run++; else wip++;
        stEnt += l.st.length;
        l.st.forEach(function (st) {
          var rec = stMap[st[0]] || (stMap[st[0]] = { op: [], wip: [] });
          var bucket = l.s === 0 ? rec.op : rec.wip;
          if (bucket.indexOf(l.n) === -1) bucket.push(l.n);
        });
      });
      for (var i = 0; i < M.pois.length; i++) if (M.pois[i].split('\u0001')[1] !== '') priced++;
      metaCache = { run: run, wip: wip, stEnt: stEnt, stMap: stMap, priced: priced };
      return metaCache;
    }
    function hubText(name, selfLine) {
      var rec = metroMeta().stMap[name];
      if (!rec) return '';
      var others = rec.op.filter(function (x) { return x !== selfLine; });
      if (!others.length) return '';
      var allNum = others.every(function (x) { return /^\d+号线$/.test(x); });
      if (allNum) return '换乘 ' + others.map(shortLine).join(' / ') + ' 号线';
      return '换乘 ' + others.map(function (x) { return /^\d+号线$/.test(x) ? shortLine(x) + '号线' : x; }).join(' / ');
    }
    function statOf(name) { var M = metroData(); return (M.ps && M.ps[name]) || null; }
    function itemsOf(setId) {
      if (setCache[setId]) return setCache[setId];
      var arr = metroData().sets[setId].map(function (i) {
        var p = metroData().pois[i].split('\u0001');
        return { n: p[0], p: p[1] === '' ? 0 : +p[1], a: p[2] === '' ? -1 : +p[2], s: p[3] === '1' };
      });
      setCache[setId] = arr;
      return arr;
    }
    /* 租房：面积段（估算主力面积 ㎡）与租金段（估算月租 元/月） */
    var AREA_BANDS = [
      ['all', '不限'], ['40', '30–40'], ['50', '40–50'], ['60', '50–60'], ['70', '60–70'],
      ['80', '70–80'], ['90', '80–90'], ['100', '90–100'], ['100p', '100 以上']
    ];
    var RENT_BANDS = [
      ['all', '不限'], ['3000', '3000 以下'], ['4000', '3000–4000'], ['5000', '4000–5000'],
      ['6000', '5000–6000'], ['7000', '6000–7000'], ['8000', '7000–8000'], ['9000', '8000–9000'],
      ['10000', '9000–10000'], ['11000', '10000–11000'], ['12000', '11000–12000'], ['12000p', '12000 以上']
    ];
    function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function labelOf(list, v) { for (var i = 0; i < list.length; i++) if (list[i][0] === v) return list[i][1]; return ''; }
    function hasBand(fn, arr, v) { for (var i = 0; i < arr.length; i++) if (fn(arr[i], v)) return true; return false; }
    function labelsOf(list, arr) { return arr.map(function (v) { return labelOf(list, v); }).join(' / '); }
    function areaHit(band, v) {
      switch (band) {
        case '40': return v < 40;
        case '50': return v >= 40 && v < 50;
        case '60': return v >= 50 && v < 60;
        case '70': return v >= 60 && v < 70;
        case '80': return v >= 70 && v < 80;
        case '90': return v >= 80 && v < 90;
        case '100': return v >= 90 && v < 100;
        case '100p': return v >= 100;
        default: return true;
      }
    }
    function rentHit(band, v) {
      switch (band) {
        case '3000': return v < 3000;
        case '4000': return v >= 3000 && v < 4000;
        case '5000': return v >= 4000 && v < 5000;
        case '6000': return v >= 5000 && v < 6000;
        case '7000': return v >= 6000 && v < 7000;
        case '8000': return v >= 7000 && v < 8000;
        case '9000': return v >= 8000 && v < 9000;
        case '10000': return v >= 9000 && v < 10000;
        case '11000': return v >= 10000 && v < 11000;
        case '12000': return v >= 11000 && v < 12000;
        case '12000p': return v >= 12000;
        default: return true;
      }
    }
    function rentOf(name) {
      var M = metroData();
      return (M && M.rent && M.rent.st && M.rent.st[name]) || null;
    }
    /* 小区估算租金单价（元/㎡/月）= 站级中位 × (小区售价 / 站级中位售价)^k，缺价退回站级中位 */
    function itemRent(it, rs, ps) {
      var mid = rs[1], k = (window.FIND_METRO && window.FIND_METRO.rent && window.FIND_METRO.rent.k) || 0.35;
      if (it.p && ps && ps[1]) {
        var f = Math.pow(it.p / ps[1], k);
        if (f < 0.5) f = 0.5;
        if (f > 2.2) f = 2.2;
        return mid * f;
      }
      return mid;
    }
    /* 买房：面积段（估算面积 ㎡）与户型（按估算面积折算的居室数） */
    var AREA_BANDS_SALE = [
      ['all', '不限'], ['30', '30 平以下'], ['40', '30–40'], ['50', '40–50'], ['60', '50–60'],
      ['70', '60–70'], ['80', '70–80'], ['90', '80–90'], ['100', '90–100'], ['110', '100–110'],
      ['120', '110–120'], ['130', '120–130'], ['140', '130–140'], ['150', '140–150'], ['150p', '150 平以上']
    ];
    var ROOMS = [['all', '不限'], ['1', '一房'], ['2', '两房'], ['3', '三房'], ['4', '四房'], ['5', '五房'], ['6', '六房'], ['7', '六房以上']];
    function areaHitSale(band, v) {
      switch (band) {
        case '30': return v < 30;
        case '40': return v >= 30 && v < 40;
        case '50': return v >= 40 && v < 50;
        case '60': return v >= 50 && v < 60;
        case '70': return v >= 60 && v < 70;
        case '80': return v >= 70 && v < 80;
        case '90': return v >= 80 && v < 90;
        case '100': return v >= 90 && v < 100;
        case '110': return v >= 100 && v < 110;
        case '120': return v >= 110 && v < 120;
        case '130': return v >= 120 && v < 130;
        case '140': return v >= 130 && v < 140;
        case '150': return v >= 140 && v < 150;
        case '150p': return v >= 150;
        default: return true;
      }
    }
    /* 居室数：源数据没有户型字段，按估算面积折算——<40 一房、<62 两房、<86 三房、<112 四房、<140 五房、<170 六房、≥170 六房以上 */
    function roomsOf(area) {
      if (area < 40) return 1;
      if (area < 62) return 2;
      if (area < 86) return 3;
      if (area < 112) return 4;
      if (area < 140) return 5;
      if (area < 170) return 6;
      return 7;
    }
    function roomsHit(sel, r) {
      if (sel === 'all') return true;
      if (sel === '7') return r >= 7;
      return r === +sel;
    }
    /* 小区估算面积（㎡）：源数据没有面积字段。按房龄档给出区间——10 年内 78–175、10–20 年 55–117、20 年以上 29–69；
       无房龄样本按该站挂牌样本的房龄结构加权出区间（无站级样本 42–128）；小区在区间内按名称取一个固定位置，再按站内售价比 ±10% 微调。
       只用于筛选与月租 / 户型换算，不是该小区真实面积 */
    function h01(str) {
      var h = 2166136261;
      for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0) / 4294967295;
    }
    function areaOf(it, ps) {
      var lo, hi;
      if (it.a === 0) { lo = 78; hi = 175; }
      else if (it.a === 1) { lo = 55; hi = 117; }
      else if (it.a === 2) { lo = 29; hi = 69; }
      else if (ps && (ps[4] + ps[5] + ps[6]) > 0) {
        var t = ps[4] + ps[5] + ps[6];
        lo = (ps[4] * 78 + ps[5] * 55 + ps[6] * 29) / t;
        hi = (ps[4] * 175 + ps[5] * 117 + ps[6] * 69) / t;
      } else { lo = 42; hi = 128; }
      var a = lo + (hi - lo) * h01(it.n);
      if (it.p && ps && ps[1]) {
        var f = Math.pow(ps[1] / it.p, 0.08);
        if (f < 0.90) f = 0.90;
        if (f > 1.10) f = 1.10;
        a *= f;
      }
      return Math.round(a);
    }
    function med(arr) {
      var s = arr.slice().sort(function (a, b) { return a - b; });
      var n = s.length;
      if (!n) return 0;
      return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    }
    function quant(arr, f) {
      var s = arr.slice().sort(function (a, b) { return a - b; });
      return s[Math.min(s.length - 1, Math.max(0, Math.round(f * (s.length - 1))))];
    }
    var rentStCache = {};
    /* 站级估算统计（按该站全部 1 公里小区，不受筛选影响）：月租 lo/中位/hi + 主力面积 lo/中位/hi */
    function rentStatOf(sName, items, ps, rs) {
      if (!rs) return null;
      if (rentStCache[sName]) return rentStCache[sName];
      if (!items.length) return null;
      var ms = [], as = [];
      for (var i = 0; i < items.length; i++) {
        var a = areaOf(items[i], ps);
        as.push(a);
        ms.push(itemRent(items[i], rs, ps) * a);
      }
      var st = { lo: quant(ms, 0.2), med: med(ms), hi: quant(ms, 0.8), alo: quant(as, 0.2), amed: med(as), ahi: quant(as, 0.8) };
      rentStCache[sName] = st;
      return st;
    }

    function makeMetroFinder(cfg) {
      var box = document.getElementById(cfg.box);
      var pre = cfg.pre;
      var rent = cfg.mode === 'rent';
      var state = { line: 'all', band: [], age: 'all', lift: 'all', q: '', area: [], rmonth: [], rooms: [] };
      var ARR_KEYS = { band: 1, area: 1, rooms: 1, rmonth: 1 };
      var dom = null;

      function chips() {
        var M = metroData();
        if (!dom || !M) return;
        var act = function (arr, v) { return v === 'all' ? !arr.length : arr.indexOf(v) !== -1; };
        if (rent) {
          if (dom.area) dom.area.innerHTML = AREA_BANDS.map(function (b) { return chip(b[1], b[0], act(state.area, b[0])); }).join('');
          if (dom.month) dom.month.innerHTML = RENT_BANDS.map(function (b) { return chip(b[1], b[0], act(state.rmonth, b[0])); }).join('');
        } else {
          if (dom.price) dom.price.innerHTML = BANDS.map(function (b) { return chip(b[1], b[0], act(state.band, b[0])); }).join('');
          if (dom.area) dom.area.innerHTML = AREA_BANDS_SALE.map(function (b) { return chip(b[1], b[0], act(state.area, b[0])); }).join('');
          if (dom.rooms) dom.rooms.innerHTML = ROOMS.map(function (b) { return chip(b[1], b[0], act(state.rooms, b[0])); }).join('');
        }
        dom.age.innerHTML = AGES.map(function (a) { return chip(a[1], a[0], state.age === a[0]); }).join('');
        if (dom.lift) dom.lift.innerHTML = LIFTS.map(function (x) { return chip(x[1], x[0], state.lift === x[0]); }).join('');
        var html = chip('全部线路', 'all', state.line === 'all'), wip = chip('不限', 'all', state.line === 'all');
        M.lines.forEach(function (l) {
          if (l.s === 0) html += chip(l.n, l.n, state.line === l.n);
          else wip += chip(l.n, l.n, state.line === l.n, ' chip--wip', l.o ? l.n + '：' + l.o : l.n);
        });
        dom.line.innerHTML = html;
        if (dom.wip) dom.wip.innerHTML = wip;
      }

      function pickLine(name) {
        state.line = name;
        chips();
        render();
      }

      function render() {
        if (!box) return;
        if (!dom) {
          dom = {
            q: document.getElementById(pre + 'Q'),
            price: document.getElementById(pre + 'Price'),
            area: document.getElementById(pre + 'Area'),
            rooms: document.getElementById(pre + 'Rooms'),
            month: document.getElementById(pre + 'Month'),
            age: document.getElementById(pre + 'Age'),
            lift: document.getElementById(pre + 'Lift'),
            line: document.getElementById(pre + 'Line'),
            wip: document.getElementById(pre + 'LineWip'),
            meta: document.getElementById(pre + 'Meta'),
            res: document.getElementById(pre + 'Res')
          };
          dom.q.addEventListener('input', function () {
            state.q = dom.q.value;
            // 搜索是「全站找」，自动回到全部线路，避免选了 1 号线后搜不到 6 号线的小区
            if (state.q.trim() && state.line !== 'all') state.line = 'all';
            render();
          });
          [['price', 'band'], ['area', 'area'], ['month', 'rmonth'], ['rooms', 'rooms'], ['age', 'age'], ['lift', 'lift'], ['line', 'line'], ['wip', 'line']].forEach(function (pair) {
            var boxEl = dom[pair[0]];
            if (!boxEl) return;
            boxEl.addEventListener('click', function (e) {
              var b = e.target.closest('.chip');
              if (!b) return;
              var v = b.getAttribute('data-v'), k = pair[1];
              if (ARR_KEYS[k]) {
                if (v === 'all') state[k] = [];
                else {
                  var idx = state[k].indexOf(v);
                  if (idx === -1) state[k].push(v); else state[k].splice(idx, 1);
                }
              } else state[k] = v;
              chips();
              render();
            });
          });
          dom.res.addEventListener('click', function (e) {
            var b = e.target.closest('[data-pickline]');
            if (b) { pickLine(b.getAttribute('data-pickline')); return; }
            var mb = e.target.closest('[data-morebtn]');
            if (mb) {
              var stn = mb.closest('.f-station');
              var ul = stn && stn.querySelector('.f-items');
              if (!ul) return;
              var opened = ul.classList.toggle('is-open');
              mb.textContent = opened ? '收起' : '展开全部 ' + mb.getAttribute('data-n') + ' 个小区 ›';
            }
          });
        }
        var M = metroData();
        if (!M) {
          dom.meta.textContent = '正在载入线路数据…';
          if (metroWanted) ensureMetro(refreshFinders);
          return;
        }
        chips();

        var mm = metroMeta();
        var q = state.q.trim().toLowerCase();
        var bandOn = !rent && state.band.length > 0;
        var areaOn = rent && state.area.length > 0;
        var monthOn = rent && state.rmonth.length > 0;
        var saleAreaOn = !rent && state.area.length > 0;
        var roomsOn = !rent && state.rooms.length > 0;
        var ageOn = state.age !== 'all';
        var liftOn = state.lift !== 'all';
        var ageWant = ageOn ? +state.age : -1;
        var cross = state.line === 'all';
        if (cross && !bandOn && !areaOn && !monthOn && !saleAreaOn && !roomsOn && !ageOn && !liftOn && !q) {
          if (rent) {
            dom.meta.textContent = '共 ' + M.lines.length + ' 条线路（运营 ' + mm.run + ' · 在建 ' + mm.wip + '）· ' + mm.stEnt + ' 个站点条目 · ' + M.pois.length + ' 个 1 公里内小区；面积与月租均为估算参考，非真实房源。';
            dom.res.innerHTML = '<p class="f-hint">先在上面<strong>选一条线路</strong>（如 2 号线），或<strong>输入小区 / 站点名</strong>（如 张江高科、静安寺、九亭），或用<strong>面积段</strong> + <strong>租金段</strong> + <strong>电梯</strong>跨线路筛小区。每个小区按「估算主力面积（㎡）」和「估算月租（元/月）= 元/㎡/月 × 面积」标出，站点头部给该站月租区间与主力面积区间。<br>例：点「面积 50–60」+「租金 4000–5000」→ 看 4,000–5,000 元能租到 50–60㎡ 的站点；选「9 号线」→ 看松江九亭 → 徐家汇 → 浦东曹路一路的租金与面积梯度。</p>';
            return;
          }
          dom.meta.textContent = '共 ' + M.lines.length + ' 条线路（运营 ' + mm.run + ' · 在建 ' + mm.wip + '）· ' + mm.stEnt + ' 个站点条目 · ' + M.pois.length + ' 个 1 公里内小区；其中 ' + mm.priced + ' 个带参考挂牌单价。';
          dom.res.innerHTML = '<p class="f-hint">先在上面<strong>选一条线路</strong>（如 1 号线），或<strong>输入小区 / 站点名</strong>（如 张江、静安晶华园），或点<strong>价位段（元/㎡）</strong>、<strong>面积段</strong>、<strong>户型</strong>、<strong>房龄</strong>或<strong>电梯</strong>跨线路筛小区。选线路后按站点列出<strong>直线 1 公里内的小区</strong>（高德 POI，2026-12-31），有参考挂牌单价的小区会标在名字后面；不选线路时只列站点摘要，点「看全部站点」再展开。<br>例：点「3–4 万」→ 看全市参考价中位落在这个区间的站点；选「11 号线」→ 看嘉定 → 徐汇 → 浦东一路各站周边的小区。</p>';
          return;
        }

        var total = 0, priced = 0, stCount = 0, lineCount = 0, truncated = false, html = '';
        for (var i = 0; i < M.lines.length && !truncated; i++) {
          var l = M.lines[i];
          if (!cross && l.n !== state.line) continue;
          var lineHit = !!q && l.n.toLowerCase().indexOf(q) !== -1;
          var lineHtml = '', lineItems = 0, lineStations = 0, lineLo = Infinity, lineHi = -1, rLo = Infinity, rHi = -1;
          for (var j = 0; j < l.st.length; j++) {
            var st = l.st[j], sName = st[0], items = itemsOf(st[1]), ps = statOf(sName), rs = rent ? rentOf(sName) : null;
            var sNameHit = !!q && sName.toLowerCase().indexOf(q) !== -1;
            if (bandOn) {
              // 买房：价位段按站筛（站内小区照常全列）
              var ok = false;
              if (ps) ok = hasBand(bandHit, state.band, ps[1]);
              else {
                for (var t = 0; t < items.length; t++) if (items[t].p && hasBand(bandHit, state.band, items[t].p)) { ok = true; break; }
              }
              if (!ok) continue;
            }
            var matched = [];
            for (var k = 0; k < items.length; k++) {
              var it = items[k];
              if (ageOn && it.a !== ageWant) continue;
              if (liftOn && !liftHit(state.lift, it.a)) continue;
              if (q && !lineHit && !sNameHit && it.n.toLowerCase().indexOf(q) === -1) continue;
              if (rent && (areaOn || monthOn)) {
                // 租房：面积段 / 租金段按小区（估算主力面积 / 估算月租）筛
                var ia = areaOf(it, ps);
                if (areaOn && !hasBand(areaHit, state.area, ia)) continue;
                if (monthOn) {
                  if (!rs) continue;
                  if (!hasBand(rentHit, state.rmonth, itemRent(it, rs, ps) * ia)) continue;
                }
              }
              if (!rent && (saleAreaOn || roomsOn)) {
                // 买房：面积段 / 户型按小区（估算主力面积及其折算居室数）筛
                var ia2 = areaOf(it, ps);
                if (saleAreaOn && !hasBand(areaHitSale, state.area, ia2)) continue;
                if (roomsOn && !hasBand(roomsHit, state.rooms, roomsOf(ia2))) continue;
              }
              matched.push(it);
            }
            if ((ageOn || liftOn || areaOn || monthOn || saleAreaOn || roomsOn) && !matched.length) continue;
            if (q && !lineHit && !sNameHit && !matched.length) continue;
            if (stCount >= ST_CAP) { truncated = true; break; }

            stCount++; lineStations++;
            total += matched.length;
            if (!rent) for (var t2 = 0; t2 < matched.length; t2++) if (matched[t2].p) priced++;
            if (ps) {
              if (ps[0] < lineLo) lineLo = ps[0];
              if (ps[2] > lineHi) lineHi = ps[2];
            }
            var stR = rent ? rentStatOf(sName, items, ps, rs) : null;
            if (stR) {
              if (stR.lo < rLo) rLo = stR.lo;
              if (stR.hi > rHi) rHi = stR.hi;
            }
            var sub;
            if (rent) {
              if (stR) {
                var sameR = Math.round(stR.hi) === Math.round(stR.lo);
                var sameA = stR.ahi === stR.alo;
                sub = items.length + ' 个小区 · ' + (sameR
                  ? '月租约 ' + money(stR.med) + ' 元/月'
                  : '月租 ' + money(stR.lo) + '–' + money(stR.hi) + ' 元/月（中位 ' + money(stR.med) + '）') +
                  (sameA ? ' · 主力约 ' + stR.amed + '㎡' : ' · 主力 ' + stR.alo + '–' + stR.ahi + '㎡');
              } else sub = items.length + ' 个小区 · 暂无租金估算';
            } else {
              sub = (items.length ? items.length + ' 个小区' : '暂无 1 公里小区数据') +
                (ps ? ' · 参考价 ' + wan(ps[0]) + '–' + wan(ps[2]) + '（中位 ' + wan(ps[1]) + ' · n=' + ps[3] + '）' : ' · 无参考价样本');
            }
            var head = '<div class="f-station-h"><b>' + esc(sName) +
              (hubText(sName, l.n) ? '<em class="f-hub">' + esc(hubText(sName, l.n)) + '</em>' : '') +
              '</b><small>' + sub + '</small></div>';

            if (cross) {
              // 跨线路：只列站点摘要（命中筛选时把命中的小区名列出来）
              var names = '';
              if (q || areaOn || monthOn || ageOn || liftOn || saleAreaOn || roomsOn) {
                var show = matched.slice(0, 8).map(function (x) {
                  if (rent && rs) return esc(x.n) + '（约 ' + money(itemRent(x, rs, ps) * areaOf(x, ps)) + ' 元/月）';
                  return esc(x.n) + (!rent && x.p ? '（' + wan(x.p) + '）' : '');
                });
                names = '<p class="f-mini-names">命中 ' + matched.length + ' 个：' + show.join('、') + (matched.length > 8 ? ' 等' : '') + '</p>';
              }
              lineHtml += '<div class="f-station f-station--mini">' + head + names + '</div>';
              continue;
            }

            // 线路视图：展开站点下的 1 公里小区
            var li = '', cut = false;
            var remaining = ITEM_CAP - (total - matched.length);
            var list = matched;
            if (list.length > remaining) {
              truncated = true; cut = true;
              list = list.slice(0, Math.max(0, remaining));
              total = total - matched.length + list.length;
            }
            var showAll = !!(q || areaOn || monthOn || ageOn || liftOn || saleAreaOn || roomsOn);
            for (var x = 0; x < list.length; x++) {
              var c = list[x], priceHtml;
              if (rent) {
                var ca = areaOf(c, ps);
                if (rs) {
                  var cm = itemRent(c, rs, ps) * ca;
                  priceHtml = '<span class="f-price f-rent" title="估算 ' + Math.round(cm / ca) + ' 元/㎡/月 × 估算主力面积 ' + ca + '㎡"><b>约 ' + money(cm) + ' 元/月</b><em>' + ca + '㎡</em></span>';
                } else priceHtml = '';
              } else {
                priceHtml = c.p ? '<span class="f-price"><b>' + wan(c.p) + '</b>/㎡</span>' : '';
              }
              li += '<li class="f-item' + (!showAll && x >= 6 ? ' f-hide' : '') + '"><span class="f-item-name">' + esc(c.n) +
                (c.s ? '<i class="f-sup" title="高德 1 公里 POI 未列出，来自 2026-11 挂牌样本">补充</i>' : '') +
                (c.a >= 0 ? '<i class="f-age ' + AGE_CLS[c.a] + '">' + AGE_TXT[c.a] + '</i>' : '') + '</span>' +
                priceHtml + '</li>';
            }
            lineItems += list.length;
            lineHtml += '<div class="f-station">' + head +
              (li ? '<ul class="f-items">' + li + '</ul>' : '<p class="f-empty">该站 1 公里内暂无小区数据（高德 POI 未收录），站名与坐标仍可参考。</p>') +
              (li && list.length > 6 && !showAll ? '<button class="linkbtn f-morebtn" type="button" data-morebtn="1" data-n="' + list.length + '">展开全部 ' + list.length + ' 个小区 ›</button>' : '') +
              '</div>';
            if (cut) break;
          }
          if (lineStations) {
            lineCount++;
            var lineMeta = lineStations + ' 站' + (cross ? '' : ' · ' + lineItems + ' 个小区');
            if (!cross) {
              if (rent) { if (rHi >= 0) lineMeta += (Math.round(rHi) === Math.round(rLo) ? ' · 月租约 ' + money(rLo) + ' 元' : ' · 月租 ' + money(rLo) + '–' + money(rHi) + ' 元'); }
              else if (lineHi >= 0) lineMeta += ' · 参考价 ' + wan(lineLo) + '–' + wan(lineHi);
            }
            html += '<section class="f-group"><h3 class="f-group-h">' + esc(l.n) + (l.s === 1 ? ' <span class="f-wip">在建</span>' : '') +
              '　<small>' + lineMeta + '</small>' +
              (cross ? ' <button class="linkbtn" type="button" data-pickline="' + esc(l.n) + '">看全部站点 ›</button>' : '') + '</h3>' +
              (l.s === 1 && l.o ? '<p class="f-plan">在建线路 · ' + esc(l.o) + '；站名为暂用名，以官方公示为准。</p>' : '') +
              lineHtml + '</section>';
          }
          if (truncated && !cross) break;
        }

        if (!stCount) {
          dom.meta.textContent = '没有匹配的站点 / 小区。';
          dom.res.innerHTML = '<p class="f-hint">' + (bandOn || areaOn || monthOn || ageOn || liftOn || saleAreaOn || roomsOn
            ? (rent ? '面积段 / 租金段 / 房龄 / 电梯只筛<strong>有估算样本</strong>的 1 公里小区；' : '价位段 / 房龄 / 电梯 / 面积段 / 户型只筛<strong>有样本</strong>的站点与小区；')
            : '') + '换个关键词，或把' + (rent ? '面积段 / 租金段' : '价位段、面积段、户型') + '、房龄、电梯改回「不限」，也可以只选一条线路浏览。</p>';
          return;
        }
        var onTxt = [];
        if (bandOn) onTxt.push('价位 ' + labelsOf(BANDS, state.band) + '（按站点参考价中位 · 元/㎡）');
        if (saleAreaOn) onTxt.push('面积 ' + labelsOf(AREA_BANDS_SALE, state.area) + '（按估算主力面积）');
        if (roomsOn) onTxt.push('户型 ' + labelsOf(ROOMS, state.rooms) + '（按估算面积折算）');
        if (areaOn) onTxt.push('面积 ' + labelsOf(AREA_BANDS, state.area));
        if (monthOn) onTxt.push('月租 ' + labelsOf(RENT_BANDS, state.rmonth));
        if (ageOn) onTxt.push('房龄只筛有样本的小区');
        if (liftOn) onTxt.push(state.lift === '1' ? '有电梯（按房龄估算）' : '无电梯（按房龄估算）');
        var filterTxt = onTxt.length ? ' · 已筛：' + onTxt.join(' / ') : '';
        if (cross) {
          dom.meta.innerHTML = '匹配 <b>' + stCount + '</b> 个站点 · ' + total + ' 个小区' + (rent ? '' : '（带参考价 ' + priced + ' 个）') + ' · ' + lineCount + ' 条线路' +
            filterTxt + ' · 点线路右侧「看全部站点」展开该线各站小区';
          dom.res.innerHTML = html + (truncated ? '<p class="f-more">站点过多，只显示了前 ' + ST_CAP + ' 个；收窄筛选条件或选一条线路可以看全。</p>' : '');
          return;
        }
        dom.meta.innerHTML = rent
          ? '匹配 <b>' + total + '</b> 个 1 公里小区 · ' + stCount + ' 个站点' + filterTxt +
            (truncated ? ' · 已显示前 ' + ITEM_CAP + ' 条' : '') + ' · 面积 = 估算主力面积，月租 = 估算元/㎡/月 × 面积'
          : '匹配 <b>' + total + '</b> 个 1 公里小区（其中带参考价 ' + priced + ' 个）· ' + stCount + ' 个站点' +
            filterTxt + (truncated ? ' · 已显示前 ' + ITEM_CAP + ' 条' : '');
        dom.res.innerHTML = html + (truncated ? '<p class="f-more">结果较多，只显示了前 ' + ITEM_CAP + ' 条；收窄' + (rent ? '面积 / 租金 / 房龄' : '价位 / 房龄') + '或换个关键词可以看全。</p>' : '');
      }

      return {
        state: state,
        render: render,
        dom: function () { return dom; }
      };
    }

    var buyFinder = makeMetroFinder({ box: 'findMetro', pre: 'fm', mode: 'sale' });
    var rentFinder = makeMetroFinder({ box: 'rentMetro', pre: 'rm', mode: 'rent' });
    function refreshFinders() {
      buyFinder.render();
      rentFinder.render();
      if (sDom) renderSchool();
    }

    /* ===== 按学校（多选区 · 区 × 梯队矩阵 · 跨区对比） ===== */
    var schoolBox = document.getElementById('findSchool');
    var sState = { dist: [], tier: 'all', type: 'all', q: '', cmp: [] };
    var sDom = null;
    var TIER_TXT = { '1': '一梯队', '2': '二梯队', '3': '三梯队' };
    var CMP_MAX = 4;

    function findSchool(key) {
      var parts = key.split('\u0001');
      for (var i = 0; i < S.districts.length; i++) {
        var d = S.districts[i];
        if (d.n !== parts[0]) continue;
        for (var j = 0; j < d.s.length; j++) if (d.s[j][0] === parts[1]) return { d: d, sc: d.s[j] };
      }
      return null;
    }

    function renderSchoolChips() {
      if (!sDom) return;
      var dh = chip('全部区', 'all', !sState.dist.length);
      S.districts.forEach(function (d) { dh += chip(d.n, d.n, sState.dist.indexOf(d.n) !== -1); });
      sDom.dist.innerHTML = dh;
      sDom.tier.innerHTML = [['all', '不限'], ['1', '一梯队'], ['2', '二梯队'], ['3', '三梯队']].map(function (t) { return chip(t[1], t[0], sState.tier === t[0]); }).join('');
      sDom.type.innerHTML = [['all', '不限'], ['0', '公办'], ['1', '民办']].map(function (t) { return chip(t[1], t[0], sState.type === t[0]); }).join('');
    }

    /* 区 × 梯队 分布矩阵：点区名多选、点数字直接筛「该区 × 该梯队」 */
    function renderSchoolMatrix() {
      if (!sDom || !sDom.mx) return;
      var rows = '';
      S.districts.forEach(function (d) {
        var c = [0, 0, 0, 0];
        d.s.forEach(function (sc) { c[sc[1] - 1]++; if (sc[2]) c[3]++; });
        var sel = sState.dist.indexOf(d.n) !== -1;
        rows += '<tr><th scope="row"><button class="linkbtn fs-mx-n' + (sel ? ' is-on' : '') + '" type="button" data-mxd="' + esc(d.n) + '" aria-pressed="' + (sel ? 'true' : 'false') + '">' + esc(d.n) + '</button></th>' +
          [1, 2, 3].map(function (t) {
            var act = sel && sState.tier === String(t) && sState.type === 'all';
            return '<td data-l="' + TIER_TXT[t] + '">' + (c[t - 1]
              ? '<button class="linkbtn fs-mx-c' + (act ? ' is-on' : '') + '" type="button" data-mxd="' + esc(d.n) + '" data-mxt="' + t + '">' + c[t - 1] + '</button>'
              : '—') + '</td>';
          }).join('') +
          '<td data-l="民办">' + (c[3] ? c[3] : '—') + '</td></tr>';
      });
      sDom.mx.innerHTML = '<table class="tbl fs-mx-tbl"><thead><tr><th scope="col">行政区</th><th scope="col">一梯队</th><th scope="col">二梯队</th><th scope="col">三梯队</th><th scope="col">民办</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    /* 跨区对比：结论先行 + 并排表（最多 CMP_MAX 所） */
    function schoolFacts(it) {
      var sc = it.sc, ex = sc[5] || null;
      var note = sc[4] || '';
      var pub = !sc[2];
      var jiu = /九年一贯|直升/.test(note + ' ' + (ex && ex[2] || ''));
      var score = ({ 1: 3, 2: 2, 3: 1 })[sc[1]] + (pub ? 2 : 0) + (jiu ? 1 : 0) + (ex ? 0.5 : 0);
      return { it: it, d: it.d, sc: sc, ex: ex, pub: pub, jiu: !!jiu, score: score };
    }
    function fmtScore(n) { return (Math.round(n * 10) / 10).toFixed(1); }
    function describeScore(x) {
      var parts = ['区内' + TIER_TXT[String(x.sc[1])] + '（+' + ({ 1: 3, 2: 2, 3: 1 })[x.sc[1]] + '）'];
      parts.push(x.pub ? '公办可对口（+2）' : '民办摇号不对口（+0）');
      if (x.jiu) parts.push('九年一贯 / 直升（+1）');
      if (x.ex) parts.push('有公开对口样本（+0.5）');
      return parts.join('、');
    }

    function renderSchoolCmp() {
      if (!sDom || !sDom.cmp) return;
      var items = sState.cmp.map(findSchool).filter(Boolean);
      if (!items.length) { sDom.cmp.hidden = true; sDom.cmp.innerHTML = ''; return; }
      sDom.cmp.hidden = false;
      var info = items.map(schoolFacts);
      var nm = function (x) { return '<b>' + esc(x.sc[0]) + '</b>（' + esc(x.d.n) + '区）'; };
      var namesOf = function (arr) { return arr.map(nm).join('、'); };

      /* ---- 结论先行 ---- */
      var vd = [];
      var pubs = info.filter(function (x) { return x.pub; }), priv = info.filter(function (x) { return !x.pub; });
      if (pubs.length && priv.length) {
        vd.push('<strong>买房对口只认公办</strong>：' + namesOf(pubs) + ' 按当年对口居委入学，买房才能锁定学位；' + namesOf(priv) + ' 是民办，全市招生、摇号录取，<strong>买房不对口</strong>。');
      } else if (priv.length) {
        vd.push('<strong>都是民办</strong>：全市招生、摇号录取，买房不绑定对口，比的是学费、通勤与摇中概率，不是学区房。');
      } else {
        vd.push('<strong>都是公办</strong>：按当年对口居委入学；热门校还要比人户一致、入户年限与「五年一户」。');
      }
      var minT = Math.min.apply(null, info.map(function (x) { return x.sc[1]; }));
      var top = info.filter(function (x) { return x.sc[1] === minT; });
      if (top.length === info.length) {
        vd.push('梯队：' + info.map(function (x) { return x.sc[0]; }).join('、') + ' 同为' + TIER_TXT[String(minT)] + '（区内口径）→ <strong>打平</strong>；一梯队 ≠ 全市同档，含金量看下面几项。');
      } else {
        vd.push('梯队：' + namesOf(top) + ' 为' + TIER_TXT[String(minT)] + '，高于另外几所（注意梯队只是区内排序）。');
      }
      var jiu = info.filter(function (x) { return x.jiu; });
      if (jiu.length) vd.push('确定性加分：' + namesOf(jiu) + ' 有九年一贯 / 直升，小升初少一次择校折腾。');
      var exs = info.filter(function (x) { return x.ex; });
      if (exs.length) {
        vd.push('有公开对口样本：' + exs.map(function (x) { return esc(x.sc[0]) + ' → <b>' + esc(x.ex[0]) + '</b>（' + esc(x.ex[1]) + '）'; }).join('；') + '。');
      } else {
        vd.push('这批学校暂无公开对口小区 / 价位样本：买房前先查<strong>当年对口居委</strong>，再按居委在链家 / 贝壳找在售房源。');
      }
      var dm = (window.FIND_METRO && window.FIND_METRO.dm) || null;
      if (dm) {
        var seenD = {}, dmTxt = [];
        info.forEach(function (x) { var d = x.d.n; if (!seenD[d] && dm[d]) { seenD[d] = 1; dmTxt.push(d + ' ' + wan(dm[d])); } });
        if (dmTxt.length > 1) vd.push('所在区地铁路段挂牌参考中位（2026-11 样本）：' + dmTxt.join(' · ') + ' —— 同等预算，房价低的区通常能买更大或更近的房子。');
      }
      var best = info.slice().sort(function (a, b) { return b.score - a.score; });
      if (best.length > 1 && best[0].score > best[1].score) {
        vd.push('<strong>按「买房对口」参考分：' + esc(best[0].sc[0]) + ' 占优（' + fmtScore(best[0].score) + ' vs ' + fmtScore(best[1].score) + '）</strong>——得分项：' + describeScore(best[0]) + '。');
      } else {
        vd.push('<strong>参考分打平（' + fmtScore(best[0].score) + '）</strong>：现有公开数据分不出高下，决定项在线下——对口初中、入户年限、对口小区实际挂牌价与通勤，查完这三项再定。');
      }

      /* ---- 并排表 ---- */
      var head = '<tr><th scope="col">对比项</th>' + info.map(function (x) {
        return '<th scope="col">' + esc(x.sc[0]) + '<i>' + esc(x.d.n) + '区 · ' + TIER_TXT[String(x.sc[1])] + ' · ' + (x.pub ? '公办' : '民办') + '</i></th>';
      }).join('') + '</tr>';
      var adv = '<span class="fs-adv">占优</span>';
      var onlyTopTier = top.length === 1;
      var scoreWin = best.length > 1 && best[0].score > best[1].score;
      var rowsDef = [
        ['所属区 / 参考价', function (x) { return esc(x.d.n) + '区' + (x.d.sub ? '（' + esc(x.d.sub) + '）' : '') + (dm && dm[x.d.n] ? '<small>区内地铁路段中位 ' + wan(dm[x.d.n]) + '</small>' : ''); }],
        ['梯队（区内）', function (x) { return TIER_TXT[String(x.sc[1])] + (onlyTopTier && x.sc[1] === minT ? adv : ''); }],
        ['办学性质', function (x) { return (x.pub ? '公办 · 按当年对口居委' : '民办 · 全市招生 / 摇号') + (x.pub && priv.length ? adv : ''); }],
        ['大致板块', function (x) { return x.sc[3] ? esc(x.sc[3]) : '—'; }],
        ['九年一贯 / 直升', function (x) { return x.jiu ? '有' + (jiu.length < info.length ? adv : '') : '—'; }],
        ['特色 / 备注', function (x) { var n = x.sc[4] || ''; return (!n || n === '民办') ? '—' : esc(n); }],
        ['代表小区', function (x) {
          if (!x.ex) return '—';
          var cell = x.ex[0];
          var toks = cell.split(/[、,，\/]/), hit = '';
          for (var i = 0; i < toks.length; i++) if (hasMetro(toks[i].trim())) { hit = toks[i].trim(); break; }
          return esc(cell) + (hit ? ' <button class="linkbtn" type="button" data-jump="' + esc(hit) + '">看地铁房</button>' : '');
        }],
        ['参考单价', function (x) { return x.ex ? esc(x.ex[1]) : '—'; }],
        ['升学 / 对口参考', function (x) { return x.ex && x.ex[2] ? esc(x.ex[2]) : '—'; }],
        ['参考分（买房口径）', function (x) { return '<b>' + fmtScore(x.score) + '</b>' + (scoreWin && x === best[0] ? adv : ''); }]
      ];
      var body = rowsDef.map(function (r) {
        return '<tr><th scope="row">' + r[0] + '</th>' + info.map(function (x) { return '<td data-l="' + r[0] + '">' + r[1](x) + '</td>'; }).join('') + '</tr>';
      }).join('');
      sDom.cmp.innerHTML = '<div class="fs-cmp-h"><b>跨区对比（' + info.length + ' / ' + CMP_MAX + '）</b><button class="linkbtn" type="button" data-cmpclear="1">清空对比</button></div>' +
        '<div class="fs-vd"><p class="fs-vd-t">结论先行 · 买房对口怎么看</p><ul>' + vd.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>' +
        '<div class="tbl-wrap"><table class="tbl fs-cmp-tbl"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' +
        '<p class="guide-note">参考分口径（只用于本次对比排序，非官方）：区内梯队 一 / 二 / 三 = 3 / 2 / 1 分 + 公办可对口 +2 + 九年一贯 / 直升 +1 + 有公开对口样本 +0.5；<strong>不含</strong>区级资源、师资与升学率。梯队是各区区内相对排序，不是全市榜单；民办不绑定对口；「—」= 暂无公开样本，需查当年对口公告。</p>';
    }

    function renderSchool() {
      if (!schoolBox || !S) return;
      if (!sDom) {
        sDom = {
          q: document.getElementById('fsQ'),
          dist: document.getElementById('fsDist'),
          tier: document.getElementById('fsTier'),
          type: document.getElementById('fsType'),
          mx: document.getElementById('fsMx'),
          cmp: document.getElementById('fsCmp'),
          cmpMsg: document.getElementById('fsCmpMsg'),
          meta: document.getElementById('fsMeta'),
          res: document.getElementById('fsRes')
        };
        sDom.q.addEventListener('input', function () { sState.q = sDom.q.value; renderSchool(); });
        sDom.dist.addEventListener('click', function (e) {
          var b = e.target.closest('.chip');
          if (!b) return;
          var v = b.getAttribute('data-v');
          if (v === 'all') sState.dist = [];
          else {
            var i = sState.dist.indexOf(v);
            if (i !== -1) sState.dist.splice(i, 1); else sState.dist.push(v);
          }
          renderSchoolChips();
          renderSchool();
        });
        [['tier', 'tier'], ['type', 'type']].forEach(function (pair) {
          sDom[pair[0]].addEventListener('click', function (e) {
            var b = e.target.closest('.chip');
            if (!b) return;
            sState[pair[1]] = b.getAttribute('data-v');
            renderSchoolChips();
            renderSchool();
          });
        });
        if (sDom.mx) sDom.mx.addEventListener('click', function (e) {
          var cell = e.target.closest('[data-mxt]');
          if (cell) {
            sState.dist = [cell.getAttribute('data-mxd')];
            sState.tier = cell.getAttribute('data-mxt');
            sState.type = 'all';
            sState.q = '';
            sDom.q.value = '';
            renderSchoolChips();
            renderSchool();
            return;
          }
          var nm = e.target.closest('[data-mxd]');
          if (nm) {
            var dn = nm.getAttribute('data-mxd'), k = sState.dist.indexOf(dn);
            if (k !== -1) sState.dist.splice(k, 1); else sState.dist.push(dn);
            renderSchoolChips();
            renderSchool();
          }
        });
        if (sDom.cmp) sDom.cmp.addEventListener('click', function (e) {
          if (e.target.closest('[data-cmpclear]')) { sState.cmp = []; renderSchool(); }
        });
        sDom.res.addEventListener('click', function (e) {
          var b = e.target.closest('[data-cmp]');
          if (!b) return;
          var key = b.getAttribute('data-cmp'), idx = sState.cmp.indexOf(key);
          if (idx !== -1) sState.cmp.splice(idx, 1);
          else if (sState.cmp.length >= CMP_MAX) {
            if (sDom.cmpMsg) sDom.cmpMsg.textContent = '最多同时对比 ' + CMP_MAX + ' 所，先移除一所再加。';
            return;
          } else sState.cmp.push(key);
          if (sDom.cmpMsg) sDom.cmpMsg.textContent = '';
          renderSchool();
        });
        renderSchoolChips();
        renderSchoolMatrix();
      }

      var q = sState.q.trim().toLowerCase();
      var total = 0, n1 = 0, n2 = 0, n3 = 0, html = '';
      S.districts.forEach(function (d) {
        if (sState.dist.length && sState.dist.indexOf(d.n) === -1) return;
        var cards = '';
        d.s.forEach(function (sc) {
          if (sState.tier !== 'all' && String(sc[1]) !== sState.tier) return;
          if (sState.type !== 'all' && String(sc[2]) !== sState.type) return;
          if (q && sc[0].toLowerCase().indexOf(q) === -1 && String(sc[3]).toLowerCase().indexOf(q) === -1) return;
          total++;
          if (sc[1] === 1) n1++; else if (sc[1] === 2) n2++; else n3++;
          var ck = d.n + '\u0001' + sc[0], on = sState.cmp.indexOf(ck) !== -1;
          var h = '<div class="sc' + (on ? ' sc--on' : '') + '"><div class="sc-h"><span class="sc-n">' + esc(sc[0]) + '</span><span class="badge badge--t' + sc[1] + '">' + TIER_TXT[String(sc[1])] + '</span>' + (sc[2] ? '<span class="badge badge--pri">民办</span>' : '') + '</div>';
          if (sc[3]) {
            h += '<p class="sc-area">' + esc(d.n) + '区 · 大致板块：' + esc(sc[3]);
            if (hasMetro(sc[3])) h += ' <button class="linkbtn" type="button" data-jump="' + esc(sc[3]) + '">看地铁房</button>';
            h += '</p>';
          } else {
            h += '<p class="sc-area">' + esc(d.n) + '区</p>';
          }
          h += '<p class="sc-path">' + (sc[2] ? '入学路径：民办 · 全市招生摇号，买房不绑定对口' : '入学路径：公办 · 按当年对口居委（买房可对口）') + '</p>';
          if (sc[4]) h += '<p class="sc-note">' + esc(sc[4]) + '</p>';
          if (sc[5]) h += '<div class="sc-ex">代表小区：<b>' + esc(sc[5][0]) + '</b> · ' + esc(sc[5][1]) + (sc[5][2] ? '<br>升学参考：' + esc(sc[5][2]) : '') + '</div>';
          h += '<div class="sc-f"><button class="linkbtn sc-cmp' + (on ? ' is-on' : '') + '" type="button" data-cmp="' + esc(ck) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '✓ 已加入对比 · 点击移除' : '＋ 加入对比') + '</button></div>';
          h += '</div>';
          cards += h;
        });
        if (cards) {
          html += '<section class="f-group"><h3 class="f-group-h">' + esc(d.n) + '区' + (d.sub ? '　<small>' + esc(d.sub) + '</small>' : '') + '</h3><div class="sc-grid">' + cards + '</div></section>';
        }
      });

      renderSchoolMatrix();
      renderSchoolCmp();

      if (!total) {
        sDom.meta.textContent = '没有匹配的学校。';
        sDom.res.innerHTML = '<p class="f-hint">换个关键词，或把区 / 梯队 / 性质改回「不限」（已选 ' + sState.dist.length + ' 个区时可点「全部区」清空）。</p>';
        return;
      }
      var distTxt = sState.dist.length ? '已选 ' + sState.dist.map(esc).join(' + ') + ' 区 · ' : '';
      sDom.meta.innerHTML = distTxt + '共 <b>' + total + '</b> 所：一梯队 ' + n1 + ' · 二梯队 ' + n2 + ' · 三梯队 ' + n3 + '。梯队为区内相对口碑，非官方排名；点卡片底部「加入对比」可跨区并排看（最多 ' + CMP_MAX + ' 所）。';
      sDom.res.innerHTML = html;
    }

    /* 学校卡片上的「看地铁房」：把板块名带进地铁搜索并滚动到位 */
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-jump]');
      if (!btn) return;
      var kw = btn.getAttribute('data-jump');
      var card = document.getElementById('find-metro');
      if (card) {
        var up = card;
        while (up && up !== document.body) {
          if (up.tagName === 'DETAILS' && !up.open) up.open = true;
          up = up.parentElement;
        }
      }
      buyFinder.state.line = 'all'; buyFinder.state.band = 'all'; buyFinder.state.age = 'all'; buyFinder.state.q = kw;
      metroWanted = true;
      var bd = buyFinder.dom();
      if (bd && bd.q) bd.q.value = kw;
      buyFinder.render();
      ensureMetro(refreshFinders);
      if (card) card.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    });

    function onFinderOpen() {
      metroWanted = true;
      ensureMetro(refreshFinders);
    }
    ['find-metro', 'find-school', 'rent-metro'].forEach(function (id) {
      var c = document.getElementById(id);
      if (!c) return;
      c.addEventListener('toggle', function () { if (c.open) onFinderOpen(); });
      if (c.open) onFinderOpen();
    });
    buyFinder.render();
    rentFinder.render();
    if (S && schoolBox) renderSchool();
    else if (schoolBox) document.getElementById('fsMeta').textContent = '学校数据未加载，请刷新重试。';
  })();
})();
