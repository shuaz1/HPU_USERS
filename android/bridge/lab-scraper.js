/* 实验课抓取脚本：在 sj.hpu.edu.cn 的实验课列表页里运行
   表格口径：「课程 / 项目 / 上课时间（第7周, 星期4, 6-7节）/ 上课地点 / 指导教师 / 类型 / 座位号」
   脚本自己翻页读到最后一页，再把整份结果交给原生桥 */
(function () {
  if (window.__hpuLabRunning) return;
  window.__hpuLabRunning = true;

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  var HEAD = ['课程', '项目', '上课时间', '上课地点', '指导教师', '类型', '座位号'];

  // 向上找带某个 class 的祖先（老 WebView 没有 closest，且必须精确匹配 class 词）
  function hasCls(el, cls) {
    return !!el && (' ' + ((el.className || '') + '') + ' ').indexOf(' ' + cls + ' ') >= 0;
  }
  function upTo(el, cls) {
    var n = el;
    for (var i = 0; i < 10 && n; i++) {
      n = n.parentElement;
      if (hasCls(n, cls)) return n;
    }
    return null;
  }

  // 找表体：优先在同一个 el-table 容器里找，退一步找页面上唯一的 el-table__body
  function bodyTable(box) {
    var b = box && box.querySelector('table.el-table__body');
    if (b) return b;
    var all = document.querySelectorAll('table.el-table__body');
    return all.length === 1 ? all[0] : null;
  }

  /* 找表：Element UI 的表格是「表头一张表 + 表体一张表」，必须分开取；
     普通网页则是表头和数据在同一张表里，两种都兼容。 */
  function findPair() {
    var ts = Array.prototype.slice.call(document.querySelectorAll('table'));
    var i, box;
    for (i = 0; i < ts.length; i++) {
      if (/el-table__header/.test((ts[i].className || '').toString()) && /上课时间/.test(ts[i].textContent || '')) {
        box = upTo(ts[i], 'el-table');
        return { header: ts[i], body: bodyTable(box) };
      }
    }
    for (i = 0; i < ts.length; i++) {
      var txt = ts[i].textContent || '';
      if (/上课时间/.test(txt) && /(上课地点|指导教师)/.test(txt)) {
        box = upTo(ts[i], 'el-table');
        return { header: ts[i], body: bodyTable(box) };
      }
    }
    return null;
  }

  function headerOf(t) {
    var r = t.rows[0];
    if (!r) return [];
    return Array.prototype.slice.call(r.cells).map(function (c) {
      return norm(c.textContent).replace(/[▲▼△▽↑↓]/g, '').trim();
    });
  }

  function extract() {
    var pair = findPair();
    if (!pair) {
      var body = (document.body.innerText || '').slice(0, 300);
      return {
        ok: false,
        reason: /登录|统一身份|学号|密码|安全/.test(body)
          ? '还没登录（请先在页面里完成统一认证，看到实验课列表后再点抓取）'
          : '没找到实验课列表（可能页面还没渲染出来，或改版了）'
      };
    }
    var heads = headerOf(pair.header);
    var trs = pair.body
      ? Array.prototype.slice.call(pair.body.querySelectorAll('tbody > tr'))
      : Array.prototype.slice.call(pair.header.rows).slice(1);
    var out = [];
    for (var i = 0; i < trs.length; i++) {
      var row = trs[i];
      var tds = Array.prototype.slice.call(row.cells || []);
      if (tds.length < 3) continue;
      if (/暂无数据|没有数据|无记录|暂无/.test(norm(row.textContent))) continue;
      var o = {};
      tds.forEach(function (c, idx) {
        var k = heads[idx] || HEAD[idx] || ('c' + idx);
        if (o[k] === undefined) o[k] = norm(c.textContent);
      });
      if (!o['课程'] && !o['项目']) continue;
      out.push(o);
    }
    var first = out.length ? out[0] : null;
    var last = out.length ? out[out.length - 1] : null;
    var f = first ? Object.keys(first).map(function (k) { return first[k]; }).join('/') : '';
    var l = last ? Object.keys(last).map(function (k) { return last[k]; }).join('/') : '';
    var pg = document.querySelector('.el-pagination, .ant-pagination, .pagination, .pagebox, .page-footer');
    return {
      ok: true,
      heads: heads,
      rows: out,
      count: out.length,
      sig: out.length + '#' + f.slice(0, 40) + '#' + l.slice(-40),
      pageInfo: norm(pg ? pg.textContent : '')
    };
  }

  function sigOf() {
    var r = extract();
    return r && r.ok ? r.sig : 'none';
  }

  function pagerRoot() {
    var sel = ['.el-pagination', '.ant-pagination', '.pagination', '.pagebox', '.paging', '.pager'];
    for (var i = 0; i < sel.length; i++) {
      var el = document.querySelector(sel[i]);
      if (el) return el;
    }
    // 兜底：包着「共 N 条」的那个小容器
    var all = Array.prototype.slice.call(document.querySelectorAll('div,ul'));
    for (var j = 0; j < all.length; j++) {
      var t = all[j].textContent || '';
      if (/共\s*\d+\s*条/.test(t) && t.length < 220) return all[j];
    }
    return null;
  }

  function activePage(root) {
    if (!root) return 0;
    var cands = Array.prototype.slice.call(root.querySelectorAll('li,a,button,span'));
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      var cls = (el.className || '').toString();
      if (/active|current|is-active|selected/i.test(cls)) {
        var n = parseInt(norm(el.textContent), 10);
        if (n) return n;
      }
    }
    return 0;
  }

  function goNext() {
    var root = pagerRoot();
    var cur = activePage(root);
    // A. 直接点下一页的页码（列表页最稳）
    if (root && cur) {
      var nums = Array.prototype.slice.call(root.querySelectorAll('li,a,button,span')).filter(function (el) {
        return norm(el.textContent) === String(cur + 1) &&
          !/disabled|is-disabled|off/i.test((el.className || '').toString()) &&
          el.offsetParent !== null;
      });
      if (nums.length) {
        nums[0].click();
        return { hit: true, how: 'page-' + (cur + 1) };
      }
    }
    // B. 翻页箭头
    var scope = root || document;
    var arrows = Array.prototype.slice.call(scope.querySelectorAll('button,a,li,i,span')).filter(function (el) {
      if (el.offsetParent === null) return false;
      var cls = (el.className || '').toString();
      if (/disabled|is-disabled/i.test(cls)) return false;
      var aria = (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '';
      return /next|下一页|›|»/i.test(cls + ' ' + aria + ' ' + norm(el.textContent));
    });
    if (arrows.length) {
      arrows[0].click();
      return { hit: true, how: 'arrow' };
    }
    // C. 页码输入框 + 回车
    var inp = document.querySelector('input[name*=page i], input[id*=page i], input[placeholder*=页]');
    if (inp && cur) {
      inp.value = String(cur + 1);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }));
      return { hit: true, how: 'input' };
    }
    return { hit: false, how: cur ? 'last' : 'none' };
  }

  function done(payload) {
    try { HpuPage.pageDone(JSON.stringify(payload)); } catch (e) {}
  }

  function keyOf(o) {
    return Object.keys(o).map(function (k) { return o[k]; }).join('|');
  }

  /* 把「每页条数」调到最大：Element UI 的分页选择器，失败就算了，靠翻页兜底 */
  async function bigPageSize() {
    try {
      var box = document.querySelector('.el-pagination__sizes');
      if (!box) return 'none';
      var inp = box.querySelector('input');
      if (!inp) return 'none';
      inp.click();
      await sleep(500);
      var items = Array.prototype.slice.call(box.querySelectorAll('.el-select-dropdown__item'));
      var max = 0, big = null;
      items.forEach(function (it) {
        var n = parseInt(norm(it.textContent), 10);
        if (n && n > max) { max = n; big = it; }
      });
      if (!big) return 'no-item';
      big.click();
      await sleep(1500);
      return 'size-' + max;
    } catch (e) { return 'err'; }
  }

  async function run() {
    // 先把「每页条数」调到最大（Element UI 有这个下拉），一次抓完，少翻页少出错
    var sizeHow = await bigPageSize();
    // 等表格渲染（SPA 首屏可能慢）
    var first = null;
    for (var i = 0; i < 8; i++) {
      var r = extract();
      if (r.ok && r.rows.length) { first = r; break; }
      if (r.ok === false && /还没登录/.test(r.reason) && i >= 3) {
        done({ ok: false, reason: r.reason });
        return;
      }
      await sleep(600);
    }
    if (!first) {
      done({ ok: false, reason: '实验课列表没读出来，确认已完成登录并停在列表页' });
      return;
    }

    var all = first.rows.slice();
    var seen = {};
    all.forEach(function (o) { seen[keyOf(o)] = 1; });
    var sig = first.sig;
    var pages = 1;
    var stop = '';

    for (var p = 2; p <= 30; p++) {
      var nx = goNext();
      if (!nx.hit) { stop = nx.how; break; }
      var changed = false;
      for (var w = 0; w < 8; w++) {
        await sleep(450);
        var sg = sigOf();
        if (sg !== 'none' && sg !== sig) { sig = sg; changed = true; break; }
      }
      if (!changed) { stop = 'no-change'; break; }
      var rr = extract();
      if (!rr.ok) { stop = 'no-rows'; break; }
      var fresh = rr.rows.filter(function (o) {
        var k = keyOf(o);
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      });
      if (!fresh.length) { stop = 'dup'; break; }
      all = all.concat(fresh);
      pages = p;
    }

    var m = norm(document.body.innerText).match(/共\s*(\d+)\s*条/);
    done({
      ok: true,
      rows: all,
      count: all.length,
      pages: pages,
      total: m ? parseInt(m[1], 10) : 0,
      stop: stop,
      size: sizeHow,
      url: location.href
    });
  }

  run();
})();
