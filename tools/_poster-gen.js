/**
 * 理工随身册 v1.1.2 宣传图生成器：产出 6 个 1080×1440 HTML 海报
 * 用法：node tools/_poster-gen.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '预览图', '宣传图', 'v1.1.2');
const ASSET = 'assets';
fs.mkdirSync(OUT, { recursive: true });

const posters = [
  {
    file: '01-封面.html',
    cover: true,
    shot: 'home.png',
    brand: '河南理工大学 · 随身工具',
    title: '理工随身册',
    sub: '校园日常，一册搞定',
    chips: ['课表', '成绩', '电费', '座位', '生活服务'],
    bullets: [],
    footer: '非官方 · 数据只存本机 · v1.1.2 测试版'
  },
  {
    file: '02-课表.html',
    shot: 'timetable.png',
    brand: '理工随身册 · 课表',
    title: '课表一目了然',
    sub: '周网格 / 日列表双视图',
    bullets: [
      '周网格、日列表两种视图随时切换',
      '冬令 · 夏令作息自动切换，手动加课',
      '支持 Word(.docx) / JSON 导入课表'
    ],
    footer: 'v1.1.2 测试版 · 数据只存本机'
  },
  {
    file: '03-成绩.html',
    shot: 'grades.png',
    brand: '理工随身册 · 成绩',
    title: '成绩速览与分析',
    sub: 'GPA · 学分 · 优良率一屏看清',
    bullets: [
      '学期、课程分类筛选，按学期 / 分数排序',
      '搜索课程名，可与筛选条件叠加',
      '成绩只存本机，不会上传到第三方'
    ],
    footer: 'v1.1.2 测试版 · 数据只存本机'
  },
  {
    file: '04-宿舍生活.html',
    shot: 'dorm.png',
    brand: '理工随身册 · 宿舍',
    title: '宿舍生活一站搞定',
    sub: '生活服务 + 用电查询',
    bullets: [
      '洗澡 · 饮水 · 洗衣 · 快递直达支付宝小程序',
      '快递 · 递管家直达「我的专属码」',
      '电费只读查询，不代收充值、不碰支付信息'
    ],
    footer: 'v1.1.2 测试版 · 数据只存本机'
  },
  {
    file: '05-图书馆座位.html',
    shot: 'library.png',
    brand: '理工随身册 · 图书馆',
    title: '座位预约随手记',
    sub: '应用内打开利昂座位预约系统',
    bullets: [
      '选馆区、选座位、选时段，在壳内完成预约',
      '座位与时段本机记录，自己核对不上传',
      '会话与教务共用一份，一般不用重复登录'
    ],
    footer: 'v1.1.2 测试版 · 数据只存本机'
  },
  {
    file: '06-主题与隐私.html',
    shot: 'campus.png',
    brand: '理工随身册 · 关于',
    title: '六套主题 · 数据不上传',
    sub: '外观随心换，账号不收集',
    bullets: [
      '墨绿铜 / 极光绿 / 冰川蓝等六套配色',
      '课表、成绩、电费、座位记录均存本机',
      '不收集账号密码，卸载后本机数据清空'
    ],
    footer: 'v1.1.2 测试版 · 非官方工具'
  }
];

const css = `
:root{--gold:#ffd97a;--dim:#9db8ad;--ink:#e9ede8}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1440px;background:#0b1c15;color:var(--ink);font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;overflow:hidden}
.poster{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;padding:66px 64px 44px;position:relative;
  background:radial-gradient(1200px 700px at 50% -10%,rgba(95,255,200,.10),transparent 60%),linear-gradient(180deg,#0c2119 0%,#081610 100%)}
.brand{font-size:26px;letter-spacing:8px;color:var(--gold)}
h1{font-size:60px;margin:20px 0 12px;color:#fff;letter-spacing:2px}
.sub{font-size:29px;color:var(--dim)}
.badge{margin-top:20px;padding:9px 24px;border:1px solid rgba(255,217,122,.5);border-radius:999px;font-size:24px;color:var(--gold)}
.chips{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:26px}
.chip{padding:10px 22px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-size:25px;color:var(--ink)}
.frame{margin:36px 0 28px;border-radius:36px;overflow:hidden;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.55)}
.frame img{height:700px;display:block}
.bullets{width:100%}
.bullet{display:flex;gap:16px;font-size:27px;line-height:1.6;margin:14px 0;color:var(--ink)}
.dot{width:11px;height:11px;border-radius:50%;background:var(--gold);margin-top:15px;flex:0 0 auto}
.footer{margin-top:auto;font-size:22px;color:var(--dim);letter-spacing:1px}
`;

posters.forEach(p => {
  const chips = p.chips ? `<div class="chips">${p.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>` : '';
  const bullets = p.bullets.length
    ? `<div class="bullets">${p.bullets.map(b => `<div class="bullet"><span class="dot"></span><span>${b}</span></div>`).join('')}</div>`
    : '';
  const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><style>${css}</style></head>
<body><div class="poster">
  <div class="brand">${p.brand}</div>
  <h1>${p.title}</h1>
  <div class="sub">${p.sub}</div>
  ${chips}
  <div class="frame"><img src="${ASSET}/${p.shot}" alt=""></div>
  ${bullets}
  <div class="footer">${p.footer}</div>
</div></body></html>`;
  fs.writeFileSync(path.join(OUT, p.file), html, 'utf8');
});

console.log('written', posters.length, 'posters ->', OUT);
