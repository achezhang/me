# 静安的阿朝爱找房 · 实话实说房

[![Website](https://img.shields.io/badge/website-zhangchao.zone-167951)](https://zhangchao.zone)
[![GitHub Pages](https://img.shields.io/badge/deploy-GitHub%20Pages-222222?logo=github)](https://pages.github.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

上海链家经纪人张朝（ache）的个人业务名片与上海买房 / 租房全流程指南静态站点，覆盖买卖、租赁、贷款、税费过户、合同签约、交易流程、AI 观点与业务工具，线上地址：[zhangchao.zone](https://zhangchao.zone/)。

- **线上地址**：<https://zhangchao.zone>
- **技术栈**：原生 HTML5 + CSS + JavaScript（无前端框架、无构建步骤、无第三方运行时依赖）
- **部署方式**：GitHub Pages 从 `main` 分支根目录自动发布

---

## 目录

- [功能特性](#功能特性)
- [项目结构](#项目结构)
- [本地运行](#本地运行)
- [内容维护](#内容维护)
- [样式与主题定制](#样式与主题定制)
- [部署上线](#部署上线)
- [数据、素材与版权声明](#数据素材与版权声明)
- [许可证](#许可证)

## 功能特性

- **Material Design 3 视觉体系**：链家淡绿主色（`#167951`）+ 卡片式布局，卡片带加深边框与悬浮阴影，呈现「纸牌浮在界面上」的层次感。
- **暗色模式**：默认跟随系统 / 浏览器 `prefers-color-scheme`，顶栏按钮支持「跟随系统 → 亮色 → 暗色」三态手动切换，选择保存在浏览器 `localStorage`，首屏内联脚本提前应用主题避免闪白。
- **站内关键词搜索**：顶部搜索框（Ctrl+F 式），输入关键词即全站高亮全部命中，显示「共 N 处 · 第 i 处」，回车 / ↑↓ 跳转并自动展开所在折叠步骤，Esc 或 ✕ 清空。
- **首页置顶 · 上海链家安心服务承诺**：金黄标题与折叠箭头，含 15 项承诺速览表与 10 页 A4 复刻 PDF 下载（照片 OCR 重排，非官方原始 PDF）。
- **上海房产 AI 观**：豆包、DeepSeek、混元、Gemini、ChatGPT、Grok 六家模型对上海楼市的本月观点（每月更新，仅供参考）。
- **找房 P2（内置「找房地图」）**：两条线找小区——
  ① 按地铁沿线（36 条线路：运营 21 + 在建 15 · 701 个站点条目 · 9,175 个直线 1 公里内小区，高德坐标与 POI + 挂牌样本补充；支持线路 / 价位段 / 面积段 / 户型 / 房龄 / 电梯多条件筛选，站点头部给参考挂牌单价区间）；
  ② 按学校（10 个区 152 所小学 · 区内相对梯队 · 板块 · 代表小区，支持行政区多选、区 × 梯队分布矩阵、跨区并排对比最多 4 所）。
- **买卖流程 P1–P9**：购房资质确认 → 找房 → 签定金合同 → 签正式买卖合同 → 办贷款 → 缴税过户 → 迁户口 → 物业交割 → 房产税缴纳。
- **租房流程 R1–R7**：找房看房（内含「按地铁沿线找房 · 租房版」）→ 核实出租方与房源 → 谈租金押金与费用 → 签租赁合同 → 租赁网签备案 → 入住交接 → 租期与退房。
- **常用工具 · 公共资料**：收款收据、《房屋交接书》、《上海市居住房屋租赁合同（示范文本）》、《租赁房屋交接书》下载，圣都整装介绍，常用政务电话。
- **个人名片**：页面内文字 + 图片（压缩版证件照与微信二维码），业务范围覆盖二手房、新房、租赁、装修、垫资过桥解抵押。
- **响应式与无障碍**：移动端无横向溢出，支持 `prefers-reduced-motion`、键盘焦点环与语义化标注；流程卡片支持锚点深链与展开状态记忆，买卖 / 租房两组「全部展开 / 收起」按钮独立控制。

## 项目结构

仓库根目录即静态站点源目录，`index.html` 为唯一页面：

```text
.
├── index.html                  # 单页站点主体（页面结构 + 全部文案）
├── assets/
│   ├── site.css                # 全站样式：亮/暗两套色板、卡片、折叠、响应式、打印
│   ├── site.js                 # 交互逻辑：主题切换、分组展开、深链、计算器、站内搜索、找房筛选
│   ├── find-metro.js           # 找房地图 · 地铁沿线数据（window.FIND_METRO，按需加载）
│   ├── find-school.js          # 找房地图 · 学校数据（window.FIND_SCHOOL，首屏加载）
│   ├── avatar.webp             # 名片证件照（压缩版，宽 320）
│   ├── wechat-qr.webp          # 名片微信二维码（宽 260，近无损保证可扫）
│   ├── og-cover.jpg            # 社交分享封面（1200×630）
│   ├── handover.pdf            # 房屋交接书
│   ├── lease-contract.pdf      # 上海市居住房屋租赁合同（示范文本）
│   ├── lease-handover.docx     # 租赁物业交接 · 家具家电清单（下载名：租赁房屋交接书）
│   ├── receipt.pdf             # 收款收据
│   ├── lianjia-anxin-2026.pdf  # 上海链家安心服务承诺（10 页 A4 复刻版）
│   └── icon-*.png / favicon* / apple-touch-icon.png   站点图标
├── scripts/check-links.mjs     # 本地 + 外链巡检脚本
├── .github/workflows/site-check.yml   # CI 巡检（push / 每周一）
├── site.webmanifest            # PWA 清单
├── robots.txt / sitemap.xml    # 搜索引擎配置
├── CNAME                       # 自定义域名绑定文件，内容：zhangchao.zone
├── work/                       # 本地生成 / 设计过程文件（已 gitignore，不部署）
├── README.md                   # 本说明文档
└── LICENSE                     # MIT 开源许可证全文
```

> `work/` 目录内的本地生成脚本与过程文件已被 `.gitignore` 忽略，请勿提交。

## 本地运行

### 1. 环境要求

纯静态站点，无需安装依赖，仅需：

- **Python**（用于本地预览静态服务）或任意 HTTP 静态服务器
- **Git**（用于克隆仓库与提交推送）
- **Node.js**（可选，仅运行 `scripts/check-links.mjs` 巡检脚本时用到）

### 2. 克隆与启动

```bash
git clone https://github.com/achezhang/me.git
cd me
```

直接双击 `index.html` 即可打开；建议起一个本地静态服务（避免个别浏览器对 `file://` 的限制）：

```bash
python -m http.server 8080 --bind 127.0.0.1
```

浏览器访问：

```text
http://127.0.0.1:8080/
```

**Windows 提示**：

- 若本机 `8080` 端口被占用，把 `--port` 换成 `8081` 等空闲端口即可。
- 预览时建议指定 `--bind 127.0.0.1`，避免绑定局域网地址带来的防火墙弹窗。

## 内容维护

### 1. 每月 AI 观点

搜索 `ai-slot`，逐个替换 `.ai-body` 正文和 `.ai-meta` 更新日期与模型名；各模型观点必须来自对应模型真实调用，未接入时保留占位、不代拟署名。

### 2. 政策 / 房价数据

各模块末尾 `<p class="src">` 注明了依据文件与整理时间；改动时同步更新页面头部 `.updated` 的最后更新日期和 `sitemap.xml` 的 `lastmod`。税费、落户等政策优先以政府官网和法规原文为准，行情优先公开挂牌平台，口径最终以窗口和税务机关核定为准。

### 3. 新增 / 修改流程步骤卡片

复制一个 `.step`（`num` 用 P / R 序号）→ `<details class="card" id="buy-N">`（或 `rent-N`）→ `<summary><h2>标题</h2><span class="arrow" aria-hidden="true">▾</span></summary>`。分组「全部展开」按 `#flow details` / `#flow-lease details` 自动纳入（新增分组要在 `site.js` 里加一行 `bindToggle`）。

- **卡片内的二级折叠**用 `<details class="subcard" id="..."><summary><h3>小标题</h3><span class="arrow" aria-hidden="true">▾</span></summary>…</details>`（样式见 `site.css` 尾部）。选房 P2 里的「① 按地铁沿线 `#find-metro` / ② 按学校 `#find-school`」就是 subcard；深链与「全部展开」都会自动识别。

### 4. 移动端表格

每个 `<td>` 需带 `data-l="列名"`，否则手机上不显示列标签；表头 `<th>` 用 `scope="col"`，行首 `<th>` 用 `scope="row"`。

### 5. 找房地图数据

- `assets/find-metro.js`（约 457KB / gzip 123KB，**按需加载**：打开 `#find-metro` / `#find-school` / `#rent-metro` 子卡时由 `site.js` 注入 `<script>`，不在首屏加载）。结构：
  `window.FIND_METRO = { asof, ps:{站名:[min,中位,max,样本数,10年内数,10-20年数,20年+数]}, pois:["名\u0001价\u0001龄码\u0001补充标记"], sets:[[poi索引…]], lines:[{n,s:0运营/1在建,o:"计划通车",st:[[站名,setId,0主线/1支线]]}], rent:{asof,src,area:50,k:0.35,base:{区:元/㎡/月},st:{站名:[lo,中位,hi]}} }`。
  生成脚本：`work/gen_metro.py`（输入 Moma 目录下 4 个文件 + `work/metro.json` 旧快照）、`work/gen_table.py`（重出「各线路一览」36 行，粘回 index.html）。
- `assets/find-school.js` 为 `{districts:[{n,sub,s:[[校名,梯队(1-3),民办(0/1),板块,备注,可选[小区,价位,升学参考]]}]}`，首屏同步加载。
- 换数据时同步改 `index.html` 里「各线路一览」静态表与导语里的数字（线路数 / 站点数 / 小区数 / 带参考价数）。

### 6. 图片资源

更换名片证件照 / 二维码后，重新压缩生成 `avatar.webp`（宽 320，quality 72）与 `wechat-qr.webp`（宽 260，近无损保证可扫）；社交分享封面 `og-cover.jpg`（1200×630）按需重出，并保持 `<img>` 宽高属性。名片不展示车牌号等非必要个人隐私。

## 样式与主题定制

- **改配色**：亮 / 暗两套变量都在 `assets/site.css` 顶部 `:root` 与 `:root[data-theme="dark"]`；半透明主色用 `rgba(var(--primary-rgb), a)`，不要再写死 `rgba(22,121,81,…)`，换肤需同步替换所有硬编码的同色系 hex 与 rgba，避免局部残留旧色。
- **改交互**：主题切换、分组展开、深链、计算器、站内搜索、找房筛选均在 `assets/site.js`。
- **防静态资源缓存**：修改 `site.css` / `site.js` 后，同步递增 `index.html` 中引用的版本号参数（如 `site.css?v=20270101a`），避免访客浏览器沿用旧缓存。

## 部署上线

本站使用 GitHub Pages **Deploy from a branch** 模式，无需 GitHub Actions 构建工作流：

1. 将改动提交并推送到 `main` 分支：
   ```bash
   git add index.html assets/site.css assets/site.js
   git commit -m "更新说明"
   git push origin main
   ```
2. 在仓库 **Settings → Pages** 中确认配置为：`Source: Deploy from a branch`，分支 `main` / 目录 `/(root)`。
3. 推送后 GitHub 会自动发布，通常 1～3 分钟内生效。
4. **自定义域名**：根目录 `CNAME` 内容为 `zhangchao.zone`；域名 DNS 托管在 Cloudflare，apex A 记录与 `www` CNAME（指向 `achezhang.github.io`）均已开启橙云代理（proxied），SSL 模式为 Full。免费版 Cloudflare 在大陆无专用节点，加速效果有限。
5. 本仓库无 `baseurl` 概念（纯静态直出），域名根路径访问即可。

## 数据、素材与版权声明

- **代码与样式**：以 [MIT License](./LICENSE) 开源，欢迎复用建站代码。
- **政策与税费口径**：内容整理自政府官网、法规原文与公开权威来源，具体个案以不动产登记、税务等窗口和官方核定为准。
- **行情与小区数据**：找房地图的小区坐标 / POI 来自高德地图公开数据，参考价与房龄来自公开挂牌样本（非成交备案价），以实时挂牌和内网核验为准。
- **图片素材**：名片证件照、二维码为本人提供；其余图标与素材为站内自绘或公开授权资源。

## 许可证

本项目代码基于 [MIT License](./LICENSE) 开源，© 2026 ache 张朝（zhangchao.zone）。
