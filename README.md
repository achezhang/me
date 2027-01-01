# 静安的阿朝爱找房 · 实话实说房

上海链家经纪人张朝（ache）的个人名片与上海买房 / 租房全流程指南静态站点，线上地址：[zhangchao.zone](https://zhangchao.zone/)。

## 站点内容

- **首页置顶 · 上海链家安心服务承诺**：位于「上海房产 AI 观」之上，金黄标题与折叠箭头；含 15 项承诺速览表与 10 页 A4 复刻 PDF 下载（照片 OCR 重排，非官方原始 PDF）。
- **上海房产 AI 观**：豆包、DeepSeek、混元、Gemini、ChatGPT、Grok 六家模型对上海楼市的本月观点（每月更新，仅供参考）。
- **找房 P2（内置「找房地图」）**：两条线找小区——① 按地铁沿线（36 条线路：运营 21 + 在建 15 · 701 个站点条目 · 9,175 个直线 1 公里内小区，高德 2026-12-31 坐标与 POI + 2026-11 挂牌样本补充；可按运营 / 在建线路、价位段（元/㎡，可多选）、面积段（30 平以下 … 150 平以上，可多选）、户型（一房 … 六房以上，可多选）、房龄、电梯（后三者与面积 / 户型均按房龄与样本估算并明示口径）筛选；同一行多选为「或」，跨行叠加为「且」，按小区 / 站点 / 线路名搜索，站点头部给参考挂牌单价区间，附 36 条线路一览、按预算找板块、运营线路起讫表）；② 按学校（10 个区 152 所小学 · 区内相对梯队 · 板块 · 代表小区；支持行政区多选、区 × 梯队分布矩阵（点数字直接筛）、跨区并排对比最多 4 所（含「结论先行」：买房对口只认公办、梯队同级打平、九年一贯 / 直升、对口样本、区域挂牌中位与参考分）；附梯队清单、对口学校表与转学政策）；另有看房与出价前 5 件事、总成本、产调 8 项、新房积分摇号。
- **买卖流程 P1–P9**：购房资质确认 → 找房 → 签定金合同 → 签正式买卖合同 → 办贷款 → 缴税过户 → 迁户口 → 物业交割 → 房产税缴纳。
- **租房流程 R1–R7**：找房看房（内含「按地铁沿线找房 · 租房版」`#rent-metro`，复用买房找房的站点 / 小区数据；用估算元/㎡/月 × 估算主力面积换算出估算月租，可按面积段 30–40 … 90–100、100 以上与租金段 3000 以下 … 12000 以上（元/月）双筛，也可按房龄、电梯筛选）→ 核实出租方与房源 → 谈租金押金与费用 → 签租赁合同 → 租赁网签备案 → 入住交接 → 租期与退房。
- **常用工具 · 公共资料**：收款收据、《房屋交接书》、《上海市居住房屋租赁合同（示范文本）》、《租赁房屋交接书》下载，圣都整装介绍，常用政务电话（安心服务承诺已置顶至首页第一张卡片）。
- 支持亮色 / 暗色 / 跟随系统三态外观切换；卡片支持锚点深链与展开状态记忆。
- **站内关键词搜索**：顶部搜索框（Ctrl+F 式），输入关键词即全站高亮全部命中，显示「共 N 处 · 第 i 处」，回车 / ↑↓ 跳转并自动展开所在折叠步骤，Esc 或 ✕ 清空。

## 目录结构

```
.
├── index.html                 页面结构（HTML）
├── assets/
│   ├── site.css               全部样式（含暗色主题、响应式、打印样式）
│   ├── site.js                交互脚本（主题切换、分组展开、深链、打印展开、计算器、找房筛选）
│   ├── find-metro.js          找房地图 · 地铁沿线数据（window.FIND_METRO）
│   ├── find-school.js         找房地图 · 学校数据（window.FIND_SCHOOL）
│   ├── avatar.webp             名片证件照（压缩版，宽 320）
│   ├── wechat-qr.webp          名片微信二维码（宽 260，近无损保证可扫）
│   ├── og-cover.jpg           社交分享封面（1200×630）
│   ├── handover.pdf           房屋交接书
│   ├── lease-contract.pdf     上海市居住房屋租赁合同（示范文本）
│   ├── lease-handover.docx    租赁物业交接 · 家具家电清单（下载名：租赁房屋交接书）
│   ├── receipt.pdf            收款收据
│   ├── lianjia-anxin-2026.pdf 上海链家安心服务承诺（10 页 A4 复刻版，下载名：上海链家安心服务承诺.pdf）
│   └── icon-*.png / favicon* / apple-touch-icon.png   站点图标
├── site.webmanifest           PWA 清单
├── robots.txt / sitemap.xml   搜索引擎配置
├── scripts/check-links.mjs    本地 + 外链巡检脚本
├── .github/workflows/site-check.yml   CI 巡检（push / 每周一）
├── CNAME                      zhangchao.zone
└── work/                      本地设计过程文件（已 gitignore，不部署）
```

## 本地预览

直接双击 `index.html` 即可；建议起一个本地静态服务（避免个别浏览器对 `file://` 的限制）：

```bash
python -m http.server 8080
# 打开 http://localhost:8080/
```

## 部署

推送到 GitHub `main` 分支后由 GitHub Pages 自动发布（自定义域名见 `CNAME`）。**不要直接提交 `work/`**（已被 `.gitignore` 忽略）。

## 更新指南

1. **每月 AI 观点**：搜索 `ai-slot`，逐个替换 `.ai-body` 正文和 `.ai-meta` 更新日期与模型名。
2. **政策 / 房价数据**：各模块末尾 `<p class="src">` 注明了依据文件与整理时间；改动时同步更新页面头部 `.updated` 的最后更新日期和 `sitemap.xml` 的 `lastmod`。
3. **新增步骤卡片**：复制一个 `.step`（`num` 用 P/R 序号）→ `<details class="card" id="buy-N">`（或 `rent-N`）→ `<summary><h2>标题</h2><span class="arrow" aria-hidden="true">▾</span></summary>`。分组「全部展开」按 `#flow details` / `#flow-lease details` 自动纳入（新增分组要在 `site.js` 里加一行 `bindToggle`）。
   - **卡片内的二级折叠**用 `<details class="subcard" id="..."><summary><h3>小标题</h3><span class="arrow" aria-hidden="true">▾</span></summary>…</details>`（样式见 `site.css` 尾部；子元素左右 15px 边距、手机 12px）。选房 P2 里的「① 按地铁沿线 `#find-metro` / ② 按学校 `#find-school`」就是 subcard；深链与「全部展开」都会自动识别。
4. **移动端表格**：每个 `<td>` 需带 `data-l="列名"`，否则手机上不显示列标签；表头 `<th>` 用 `scope="col"`，行首 `<th>` 用 `scope="row"`。
5. **配色**：亮/暗两套变量都在 `assets/site.css` 顶部 `:root` 与 `:root[data-theme="dark"]`；半透明主色用 `rgba(var(--primary-rgb), a)`，不要再写死 `rgba(22,121,81,…)`。
6. **外链**：统一 `target="_blank" rel="noopener"`，并在链接文字末尾加 `<span class="sr-only">（新窗口打开）</span>`。
7. **下载文件**：放到 `assets/`，`download` 属性写清晰文件名（不带版本年份，避免过期）。
8. **找房地图数据**：
   - `assets/find-metro.js`（约 457KB / gzip 123KB，**按需加载**：打开 `#find-metro` / `#find-school` / `#rent-metro` 子卡时由 `site.js` 注入 `<script>`，不在首屏加载）。结构：
     `window.FIND_METRO = { asof, ps:{站名:[min,中位,max,样本数,10年内数,10-20年数,20年+数]}, pois:["名\u0001价\u0001龄码\u0001补充标记"], sets:[[poi索引…]], lines:[{n,s:0运营/1在建,o:"计划通车",st:[[站名,setId,0主线/1支线]]}], rent:{asof,src,area:50,k:0.35,base:{区:元/㎡/月},st:{站名:[lo,中位,hi]}} }`。
     `pois` 由三部分组成：高德 1 公里住宅类 POI（typecode 120300/120301/120302）→ 按站名 / 小区名叠加 2026-11 挂牌快照的参考价与房龄（`p[1]/p[2]`）→ 挂牌快照里高德未列出的小区（`p[3]='1'`，界面标「补充」）。`ps` 用挂牌快照按站聚合，供价位段筛选与站点头部的参考价区间。`rent` 供租房 R1 租房版使用：`base` 为 2026-05 各区住宅挂牌租金（中国房价行情 / 禧泰，元/㎡/月），`st` 为各站估算租金区间——区基准 ×（站 / 小区售价比值）^0.35，浦东乡镇与临港、惠南用公开板块口径校正；小区估算主力面积（`areaOf`：房龄档 10 年内≈100 / 10–20 年≈75 / 20 年以上≈40㎡，无房龄按站内样本结构加权，再按售价比 -22%~+25% 微调）与估算月租（`itemRent × areaOf`）都在前端 `site.js` 计算，可按面积段 / 租金段在小区级筛选。
     生成脚本：`work/gen_metro.py`（输入 Moma 目录下 4 个文件 + `work/metro.json` 旧快照）、`work/gen_table.py`（重出「各线路一览」36 行，粘回 index.html）。
   - `assets/find-school.js` 为 `{districts:[{n,sub,s:[[校名,梯队(1-3),民办(0/1),板块,备注,可选[小区,价位,升学参考]]}]}`，首屏同步加载。
   - 换数据时同步改 `index.html` 里「各线路一览」静态表与导语里的数字（线路数 / 站点数 / 小区数 / 带参考价数）。
9. **图片**：更换名片证件照 / 二维码后，重新压缩生成 `avatar.webp`（宽 320，quality 72）与 `wechat-qr.webp`（宽 260，近无损保证可扫）；社交分享封面 `og-cover.jpg`（1200×630）按需重出，并保持 `<img>` 宽高属性。

## 检查脚本

```bash
node scripts/check-links.mjs --offline   # 本地资源 / 锚点 / JSON-LD / manifest / 外链属性
node scripts/check-links.mjs             # 追加外链实测（404、410 记为失败，其余网络异常告警）
```

## 许可

[MIT](LICENSE) © 2026 ache 张朝
