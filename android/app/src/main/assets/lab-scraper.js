function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var r, e, o = "function" == typeof Symbol ? Symbol : {}, n = o.iterator || "@@iterator", a = o.toStringTag || "@@toStringTag"; function i(o, n, a, i) { var u = n && n.prototype instanceof Generator ? n : Generator, f = Object.create(u.prototype); return _regeneratorDefine2(f, "_invoke", function (t, o, n) { var a, i, u, f = 0, p = n || [], y = !1, G = { p: 0, n: 0, v: r, a: l, f: l.bind(r, 4), d: function d(t, e) { return a = t, i = 0, u = r, G.n = e, c; } }; function l(t, o) { for (i = t, u = o, e = 0; !y && f && !n && e < p.length; e++) { var n, a = p[e], l = G.p, F = a[2]; t > 3 ? (n = F === o) && (u = a[(i = a[4]) ? 5 : (i = 3, 3)], a[4] = a[5] = r) : a[0] <= l && ((n = t < 2 && l < a[1]) ? (i = 0, G.v = o, G.n = a[1]) : l < F && (n = t < 3 || a[0] > o || o > F) && (a[4] = t, a[5] = o, G.n = F, i = 0)); } if (n || t > 1) return c; throw y = !0, o; } return function (n, p, F) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && l(p, F), i = p, u = F; (e = i < 2 ? r : u) || !y;) { a || (i ? (i > 1 && (G.n = i < 3 ? -1 : u), l(i, u)) : G.v = u); try { if (f = 2, a) { if (i || (n = "next"), e = a[n]) { if (!(e = e.call(a, u))) throw TypeError("iterator result is not an object"); if (!e.done) return e; u = e.value, i < 2 && (i = 0); } else 1 === i && (e = a.return) && e.call(a), i < 2 && (u = TypeError("The iterator does not provide a '" + n + "' method"), i = 1); a = r; } else if ((e = (y = G.n < 0) ? u : t.call(o, G)) !== c) break; } catch (t) { a = r, i = 1, u = t; } finally { f = 1; } } return { value: e, done: y }; }; }(o, a, i), !0), f; } var c = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} e = Object.getPrototypeOf; var u = [][n] ? e(e([][n]())) : (_regeneratorDefine2(e = {}, n, function () { return this; }), e), f = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(u); function p(r) { return Object.setPrototypeOf ? Object.setPrototypeOf(r, GeneratorFunctionPrototype) : (r.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(r, a, "GeneratorFunction")), r.prototype = Object.create(f), r; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(f, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, a, "GeneratorFunction"), _regeneratorDefine2(f), _regeneratorDefine2(f, a, "Generator"), _regeneratorDefine2(f, n, function () { return this; }), _regeneratorDefine2(f, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: p }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* 实验课抓取脚本：在 sj.hpu.edu.cn 的实验课列表页里运行
   表格口径：「课程 / 项目 / 上课时间（第7周, 星期4, 6-7节）/ 上课地点 / 指导教师 / 类型 / 座位号」
   脚本自己翻页读到最后一页，再把整份结果交给原生桥 */
(function () {
  if (window.__hpuLabRunning) return;
  window.__hpuLabRunning = true;
  function sleep(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }
  function norm(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }
  var HEAD = ['课程', '项目', '上课时间', '上课地点', '指导教师', '类型', '座位号'];
  function findTable() {
    var ts = Array.prototype.slice.call(document.querySelectorAll('table'));
    for (var i = 0; i < ts.length; i++) {
      var txt = ts[i].textContent || '';
      if (/上课时间/.test(txt) && /(上课地点|指导教师)/.test(txt)) return ts[i];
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
    var t = findTable();
    if (!t) {
      var body = (document.body.innerText || '').slice(0, 300);
      return {
        ok: false,
        reason: /登录|统一身份|学号|密码|安全/.test(body) ? '还没登录（请先在页面里完成统一认证，看到实验课列表后再点抓取）' : '没找到实验课列表（可能页面还没渲染出来，或改版了）'
      };
    }
    var heads = headerOf(t);
    var out = [];
    for (var i = 1; i < t.rows.length; i++) {
      var row = t.rows[i];
      var tds = Array.prototype.slice.call(row.cells);
      if (tds.length < 3) continue;
      if (/暂无数据|没有数据|无记录|暂无/.test(norm(row.textContent))) continue;
      var o = {};
      tds.forEach(function (c, idx) {
        var k = heads[idx] || HEAD[idx] || 'c' + idx;
        if (o[k] === undefined) o[k] = norm(c.textContent);
      });
      if (!o['课程'] && !o['项目']) continue;
      out.push(o);
    }
    var first = out.length ? out[0] : null;
    var last = out.length ? out[out.length - 1] : null;
    var f = first ? Object.keys(first).map(function (k) {
      return first[k];
    }).join('/') : '';
    var l = last ? Object.keys(last).map(function (k) {
      return last[k];
    }).join('/') : '';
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
        return norm(el.textContent) === String(cur + 1) && !/disabled|is-disabled|off/i.test((el.className || '').toString()) && el.offsetParent !== null;
      });
      if (nums.length) {
        nums[0].click();
        return {
          hit: true,
          how: 'page-' + (cur + 1)
        };
      }
    }
    // B. 翻页箭头
    var scope = root || document;
    var arrows = Array.prototype.slice.call(scope.querySelectorAll('button,a,li,i,span')).filter(function (el) {
      if (el.offsetParent === null) return false;
      var cls = (el.className || '').toString();
      if (/disabled|is-disabled/i.test(cls)) return false;
      var aria = el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title')) || '';
      return /next|下一页|›|»/i.test(cls + ' ' + aria + ' ' + norm(el.textContent));
    });
    if (arrows.length) {
      arrows[0].click();
      return {
        hit: true,
        how: 'arrow'
      };
    }
    // C. 页码输入框 + 回车
    var inp = document.querySelector('input[name*=page i], input[id*=page i], input[placeholder*=页]');
    if (inp && cur) {
      inp.value = String(cur + 1);
      inp.dispatchEvent(new Event('input', {
        bubbles: true
      }));
      inp.dispatchEvent(new Event('change', {
        bubbles: true
      }));
      inp.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        keyCode: 13,
        bubbles: true
      }));
      return {
        hit: true,
        how: 'input'
      };
    }
    return {
      hit: false,
      how: cur ? 'last' : 'none'
    };
  }
  function done(payload) {
    try {
      HpuPage.pageDone(JSON.stringify(payload));
    } catch (e) {}
  }
  function keyOf(o) {
    return Object.keys(o).map(function (k) {
      return o[k];
    }).join('|');
  }
  function run() {
    return _run.apply(this, arguments);
  }
  function _run() {
    _run = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var first, i, r, all, seen, sig, pages, stop, p, nx, changed, w, sg, rr, fresh, m;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.n) {
          case 0:
            // 等表格渲染（SPA 首屏可能慢）
            first = null;
            i = 0;
          case 1:
            if (!(i < 8)) {
              _context.n = 5;
              break;
            }
            r = extract();
            if (!(r.ok && r.rows.length)) {
              _context.n = 2;
              break;
            }
            first = r;
            return _context.a(3, 5);
          case 2:
            if (!(r.ok === false && /还没登录/.test(r.reason) && i >= 3)) {
              _context.n = 3;
              break;
            }
            done({
              ok: false,
              reason: r.reason
            });
            return _context.a(2);
          case 3:
            _context.n = 4;
            return sleep(600);
          case 4:
            i++;
            _context.n = 1;
            break;
          case 5:
            if (first) {
              _context.n = 6;
              break;
            }
            done({
              ok: false,
              reason: '实验课列表没读出来，确认已完成登录并停在列表页'
            });
            return _context.a(2);
          case 6:
            all = first.rows.slice();
            seen = {};
            all.forEach(function (o) {
              seen[keyOf(o)] = 1;
            });
            sig = first.sig;
            pages = 1;
            stop = '';
            p = 2;
          case 7:
            if (!(p <= 30)) {
              _context.n = 17;
              break;
            }
            nx = goNext();
            if (nx.hit) {
              _context.n = 8;
              break;
            }
            stop = nx.how;
            return _context.a(3, 17);
          case 8:
            changed = false;
            w = 0;
          case 9:
            if (!(w < 8)) {
              _context.n = 12;
              break;
            }
            _context.n = 10;
            return sleep(450);
          case 10:
            sg = sigOf();
            if (!(sg !== 'none' && sg !== sig)) {
              _context.n = 11;
              break;
            }
            sig = sg;
            changed = true;
            return _context.a(3, 12);
          case 11:
            w++;
            _context.n = 9;
            break;
          case 12:
            if (changed) {
              _context.n = 13;
              break;
            }
            stop = 'no-change';
            return _context.a(3, 17);
          case 13:
            rr = extract();
            if (rr.ok) {
              _context.n = 14;
              break;
            }
            stop = 'no-rows';
            return _context.a(3, 17);
          case 14:
            fresh = rr.rows.filter(function (o) {
              var k = keyOf(o);
              if (seen[k]) return false;
              seen[k] = 1;
              return true;
            });
            if (fresh.length) {
              _context.n = 15;
              break;
            }
            stop = 'dup';
            return _context.a(3, 17);
          case 15:
            all = all.concat(fresh);
            pages = p;
          case 16:
            p++;
            _context.n = 7;
            break;
          case 17:
            m = norm(document.body.innerText).match(/共\s*(\d+)\s*条/);
            done({
              ok: true,
              rows: all,
              count: all.length,
              pages: pages,
              total: m ? parseInt(m[1], 10) : 0,
              stop: stop,
              url: location.href
            });
          case 18:
            return _context.a(2);
        }
      }, _callee);
    }));
    return _run.apply(this, arguments);
  }
  run();
})();