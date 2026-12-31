# 静安的阿朝爱找房 · 实话实说房

上海链家经纪人张朝（ache）的个人名片与上海买房 / 租房全流程指南静态站点，线上地址：[zhangchao.zone](https://zhangchao.zone/)。

## 站点内容

- **上海房产 AI 观**：豆包、DeepSeek、混元、Gemini、ChatGPT、Grok 六家模型对上海楼市的本月观点（每月更新，仅供参考）。
- **买卖流程 P1–P9**：购房资质确认 → 选房 → 签定金合同 → 签正式买卖合同 → 办贷款 → 缴税过户 → 迁户口 → 物业交割 → 房产税缴纳。
- **租房流程 R1–R7**：找房看房 → 核实出租方与房源 → 谈租金押金与费用 → 签租赁合同 → 租赁网签备案 → 入住交接 → 租期与退房。
- **常用工具 · 公共资料**：收款收据、《房屋交接书》、《上海市居住房屋租赁合同（示范文本）》、《租赁房屋交接书》下载，圣都整装介绍，常用政务电话。
- 支持亮色 / 暗色 / 跟随系统三态外观切换；卡片支持锚点深链与展开状态记忆。

## 目录结构

```
.
├── index.html                 页面结构（HTML）
├── assets/
│   ├── site.css               全部样式（含暗色主题、响应式、打印样式）
│   ├── site.js                交互脚本（主题切换、分组展开、深链、打印展开、计算器）
│   ├── card.webp / card-640.webp / card-960.webp   名片图及响应式尺寸
│   ├── og-cover.jpg           社交分享封面（1200×630）
│   ├── handover.pdf           房屋交接书
│   ├── lease-contract.pdf     上海市居住房屋租赁合同（示范文本）
│   ├── lease-handover.pdf     租赁房屋交接书
│   ├── receipt.pdf            收款收据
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
3. **新增步骤卡片**：复制一个 `.step`（`num` 用 P/R 序号）→ `<details class="card" id="buy-N">`（或 `rent-N`）→ `<summary><h2>标题</h2><span class="arrow" aria-hidden="true">▾</span></summary>`。分组「全部展开」按 `#flow details` / `#flow-lease details` 自动纳入。
4. **移动端表格**：每个 `<td>` 需带 `data-l="列名"`，否则手机上不显示列标签；表头 `<th>` 用 `scope="col"`，行首 `<th>` 用 `scope="row"`。
5. **配色**：亮/暗两套变量都在 `assets/site.css` 顶部 `:root` 与 `:root[data-theme="dark"]`；半透明主色用 `rgba(var(--primary-rgb), a)`，不要再写死 `rgba(22,121,81,…)`。
6. **外链**：统一 `target="_blank" rel="noopener"`，并在链接文字末尾加 `<span class="sr-only">（新窗口打开）</span>`。
7. **下载文件**：放到 `assets/`，`download` 属性写清晰文件名（不带版本年份，避免过期）。
8. **图片**：更换名片图后同步生成 `card-640.webp` / `card-960.webp` / `og-cover.jpg`（1200×630），并保持 `<img>` 的 `srcset` 与宽高属性。

## 检查脚本

```bash
node scripts/check-links.mjs --offline   # 本地资源 / 锚点 / JSON-LD / manifest / 外链属性
node scripts/check-links.mjs             # 追加外链实测（404、410 记为失败，其余网络异常告警）
```

## 许可

[MIT](LICENSE) © 2026 ache 张朝
