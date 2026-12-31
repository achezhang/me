#!/usr/bin/env node
/**
 * 站点静态检查 + 外链可用性检查
 * 用法：node scripts/check-links.mjs [--offline]
 *   --offline  只做本地检查（资源引用、锚点、JSON-LD、重复 id、外链属性），不发起网络请求
 * 退出码：本地检查失败，或外链返回 404/410 时为 1；其余网络异常仅告警。
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const offline = process.argv.includes('--offline');
const fails = [];
const warns = [];

/* ---------- 1. 本地资源引用 ---------- */
const localRefs = new Set();
for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  const ref = m[1];
  if (/^(https?:)?\/\//.test(ref) || ref.startsWith('#') || ref.startsWith('data:') || ref.startsWith('mailto:') || ref.startsWith('tel:')) continue;
  localRefs.add(ref.split('#')[0].split('?')[0]);
}
for (const ref of localRefs) {
  if (!existsSync(resolve(root, ref))) fails.push(`本地资源缺失: ${ref}`);
}

/* ---------- 2. 页内锚点 ---------- */
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
const idList = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const dupIds = [...new Set(idList.filter((id, i) => idList.indexOf(id) !== i))];
if (dupIds.length) fails.push(`重复 id: ${dupIds.join(', ')}`);
for (const m of html.matchAll(/href="#([^"]+)"/g)) {
  if (!ids.has(m[1])) fails.push(`锚点不存在: #${m[1]}`);
}

/* ---------- 3. JSON-LD / manifest ---------- */
for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  try { JSON.parse(m[1]); } catch (e) { fails.push(`JSON-LD 解析失败: ${e.message}`); }
}
try {
  const manifest = JSON.parse(readFileSync(resolve(root, 'site.webmanifest'), 'utf8'));
  for (const icon of manifest.icons || []) {
    if (!existsSync(resolve(root, icon.src))) fails.push(`manifest 图标缺失: ${icon.src}`);
  }
} catch (e) { fails.push(`site.webmanifest 解析失败: ${e.message}`); }

/* ---------- 4. 外链属性 ---------- */
for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
  if (!/\brel="[^"]*noopener/.test(m[0])) fails.push(`target=_blank 缺少 rel=noopener: ${m[0].slice(0, 80)}`);
}

/* ---------- 5. 外链可用性 ---------- */
const urls = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]))];
let okCount = 0;
if (offline) {
  console.log(`离线模式：跳过 ${urls.length} 个外链的可用性检查`);
} else {
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
  const results = [];
  let cursor = 0;
  async function worker() {
    while (cursor < urls.length) {
      const url = urls[cursor++];
      let status = 0, err = '';
      try {
        const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
        status = res.status;
      } catch (e) {
        err = e.name === 'TimeoutError' ? '请求超时' : (e.cause?.code || e.message);
      }
      results.push({ url, status, err });
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, urls.length) }, worker));
  for (const r of results.sort((a, b) => a.url.localeCompare(b.url))) {
    if (r.status >= 200 && r.status < 400) { okCount++; console.log(`  OK   ${r.status}  ${r.url}`); continue; }
    const tag = r.status === 404 || r.status === 410 ? 'FAIL' : 'WARN';
    const msg = `${tag} ${r.status || r.err}  ${r.url}`;
    (tag === 'FAIL' ? fails : warns).push(`外链异常 ${msg}`);
    console.log(`  ${msg}`);
  }
}

/* ---------- 6. 汇总 ---------- */
console.log(`\n本地资源 ${localRefs.size} 个 | 外链 ${urls.length} 个（正常 ${okCount}）| 失败 ${fails.length} | 告警 ${warns.length}`);
for (const f of fails) console.log(`  [FAIL] ${f}`);
for (const w of warns) console.log(`  [WARN] ${w}`);
if (fails.length) process.exitCode = 1;
