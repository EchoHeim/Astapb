#!/usr/bin/env node
/**
 * 站点探活：**删站前必须先跑这个，别凭印象。**
 *
 * 存在的理由：2026-11-28 一批里凭印象把一号店、乐视视频、SteamPY、硬核指南
 * 当成「空壳」删掉了，实测全是 200；换分类门面时还把原推荐位 Cemu 整条带走了
 * —— 因为推荐位不在 `sites` 里，换门面就等于删站。事后全得一条条补回来。
 *
 * 判据分五档，**只有 dns-fail 与「conn-fail 经二次确认」能作为删站依据**：
 *
 *   dns-fail      DNS 无解析          → 强证据，可以删（仍需对一眼 CC 快照）
 *   conn-fail     DNS 有但连不上      → 弱证据，必须交叉确认，别直接删
 *   https-broken  https 不通但 http 通 → 站活着，**数据里要写 http**，别统一协议
 *   blocked       401/403/405/429/503 → **反爬，不是死站**，绝不能当删站依据
 *   http-error    404/410 等          → 页面级错误，需要人眼确认是不是换了路径
 *
 * `blocked` 单独列出来的原因很实在：waitsun 对 Node 的 fetch 无限重定向，
 * 403/405 在国内站点上遍地都是，把这些当死站删就是重演 11-28 那次。
 *
 * 用法：
 *   npm run probe                      全量探活，只打印有问题的
 *   npm run probe -- --all             连正常的也列出来
 *   npm run probe -- --only=设计        只探名字/分类/域名含关键词的条目
 *   npm run probe -- --url=https://...  只探一个地址，不用等全量
 *   npm run probe -- --concurrency=16  并发数（默认 10，别开的太高，会把自己打限流）
 *   npm run probe -- --retries=3       失败重试次数（默认 2 = 首次 + 1 次重试）
 *   npm run probe -- --json            机器可读，方便重定向到文件比对
 *
 * **报告是线索，不是判决。** 单次运行会出现假阳性（TLS 握手抖动，2026-11-28 连跑三次
 * 分别误报 Pandora、forum.ubuntu.org.cn、iconmonstr），每条都要手工复核。
 *
 * 退出码恒为 0：这是报告工具，不是构建校验，别挂到 prebuild 上去卡构建。
 */

import { lookup } from 'node:dns/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// ---- 参数 ----
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const CONCURRENCY = Math.max(1, Number(flag('concurrency', 10)));
const TIMEOUT = Math.max(1000, Number(flag('timeout', 12000)));
const RETRIES = Math.max(1, Number(flag('retries', 2)));
const ONLY = flag('only', '');
const SINGLE = flag('url', '');
const SHOW_ALL = args.includes('--all');
const AS_JSON = args.includes('--json');

/** 这些状态码是反爬 / WAF / 防护页，**不代表站点挂了**。 */
const BLOCKED_CODES = new Set([401, 402, 403, 405, 406, 409, 418, 429, 503, 520, 521, 522, 525]);

// ---- 收集条目 ----
const { CATEGORIES } = await import(pathToFileURL(join(ROOT, 'src/data/categories.ts')).href);

const entries = [];
const seen = new Map(); // url -> 第一次出现的条目

for (const category of CATEGORIES) {
  for (const site of category.sites) {
    push(category.name, site.name, site.url, 'site');
  }
  // 推荐位单独标出来：它不在 sites 里，换门面时最容易连带丢掉
  push(category.name, category.recommend.name, category.recommend.url, 'recommend');
}

function push(category, name, url, role) {
  if (seen.has(url)) {
    seen.get(url).duplicates.push(`${category}·${name}`);
    return;
  }
  const entry = { category, name, url, role, duplicates: [] };
  seen.set(url, entry);
  entries.push(entry);
}

let targets = entries;
if (ONLY) {
  const q = ONLY.toLowerCase();
  targets = entries.filter((e) =>
    [e.name, e.category, e.url].some((v) => v.toLowerCase().includes(q)),
  );
}
if (SINGLE) {
  // 直接探一个地址，用来单独确认某个可疑站，不用等全量
  targets = [{ category: '手动', name: SINGLE, url: SINGLE, role: 'manual', duplicates: [] }];
}

if (!AS_JSON) {
  console.log(
    `探活 ${targets.length} 个地址（全站 ${entries.length} 个去重地址，并发 ${CONCURRENCY}，超时 ${TIMEOUT}ms）\n`,
  );
}

// ---- 探测 ----
async function fetchCode(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT),
    headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' },
  });
  // 只要响应头，正文丢掉，免得下载几百 KB 的首页
  await response.body?.cancel?.();
  return response.status;
}

/**
 * 失败重试。
 * 单次探测不够：`forum.ubuntu.org.cn` 有一次 TLS 握手超时，直接被判成
 * 「https 不可用」，而它其实是正常 https 站 —— 只探一次就把人往错的方向带。
 */
async function fetchCodeWithRetry(url) {
  let lastError;
  for (let attempt = 0; attempt < RETRIES; attempt++) {
    try {
      return { code: await fetchCode(url) };
    } catch (error) {
      lastError = error;
      if (attempt < RETRIES - 1) await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  return { error: lastError };
}

async function probe(entry) {
  let host;
  try {
    host = new URL(entry.url).hostname;
  } catch {
    return { ...entry, status: 'bad-url', detail: '地址格式不合法' };
  }

  try {
    await lookup(host);
  } catch (error) {
    return { ...entry, status: 'dns-fail', detail: error.code || error.message };
  }

  const primary = await fetchCodeWithRetry(entry.url);

  if (primary.code !== undefined) {
    const code = primary.code;
    if (code < 400) return { ...entry, status: 'ok', code };
    if (BLOCKED_CODES.has(code)) return { ...entry, status: 'blocked', code };
    return { ...entry, status: 'http-error', code };
  }

  const error = primary.error;
  const detail =
    error?.name === 'TimeoutError'
      ? `超时 ${TIMEOUT}ms`
      : (error?.cause?.code ?? error?.code ?? error?.message ?? '未知错误');

  // https 连不上时降级试 http。
  // 有些站（电子课本网就是）只跑 80 端口，443 直接拒绝连接 —— 这种不能算死站，
  // 也不能「为了统一」把它改写成 https，改了就是白屏。2026-11-28 真踩过。
  if (entry.url.startsWith('https://')) {
    const plain = `http://${entry.url.slice('https://'.length)}`;
    const fallback = await fetchCodeWithRetry(plain);
    if (fallback.code !== undefined && fallback.code < 400) {
      return {
        ...entry,
        status: 'https-broken',
        code: fallback.code,
        detail: `https 不可用（${detail}），但 http 返回 ${fallback.code}`,
      };
    }
  }

  return { ...entry, status: 'conn-fail', detail };
}

async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const index = cursor++;
      if (index >= items.length) return;
      results[index] = await worker(items[index]);
      if (!AS_JSON && !SHOW_ALL) {
        // 进度只打一行，别把终端刷满
        const done = results.filter(Boolean).length;
        process.stdout.write(`\r  已探 ${done}/${items.length}`);
      }
    }
  });
  await Promise.all(runners);
  if (!AS_JSON && !SHOW_ALL) process.stdout.write('\r'.padEnd(24) + '\r');
  return results;
}

const results = await pool(targets, CONCURRENCY, probe);

// ---- 输出 ----
if (AS_JSON) {
  console.log(JSON.stringify(results, null, 2));
} else {
  const groups = {
    'dns-fail': [],
    'conn-fail': [],
    'https-broken': [],
    'http-error': [],
    blocked: [],
    'bad-url': [],
    ok: [],
  };
  for (const result of results) groups[result.status]?.push(result);

  const line = (r) =>
    `  ${r.category}·${r.name}\n    ${r.url}\n    ${r.code ? `HTTP ${r.code}` : r.detail}` +
    (r.role === 'recommend' ? '\n    ↑ 分类门面（不在 sites 里，换门面时最容易连带丢掉）' : '');

  if (groups['dns-fail'].length) {
    console.log(`\n■ DNS 无解析 ${groups['dns-fail'].length} 个 —— 可以删，但仍要对一眼 CC 快照：`);
    groups['dns-fail'].forEach((r) => console.log(line(r)));
  }

  if (groups['conn-fail'].length) {
    console.log(
      `\n▲ DNS 有解析但连不上 ${groups['conn-fail'].length} 个 —— **不能直接删**：\n` +
        `  先用真浏览器打开确认，再查最新 Common Crawl 快照。\n` +
        `  代理/防火墙/地域限制都会造成这一档，11-28 的误删就出在这里。`,
    );
    groups['conn-fail'].forEach((r) => console.log(line(r)));
  }

  if (groups['https-broken'].length) {
    console.log(
      `\n■ https 连不上但 http 能通 ${groups['https-broken'].length} 个 —— 数据里必须写 http，别「统一协议」：`,
    );
    groups['https-broken'].forEach((r) => console.log(line(r)));
  }

  if (groups['http-error'].length) {
    console.log(`\n△ 页面级错误 ${groups['http-error'].length} 个 —— 先确认是不是换了路径，别急着删：`);
    groups['http-error'].forEach((r) => console.log(line(r)));
  }

  if (groups.blocked.length) {
    console.log(
      `\n· 反爬 ${groups.blocked.length} 个 —— **站还活着**，不要拿这个当删站依据：` +
        groups.blocked.map((r) => r.name).join('、'),
    );
  }

  if (groups['bad-url'].length) {
    console.log(`\n× 地址格式不合法 ${groups['bad-url'].length} 个（这是数据写错了，必须改）：`);
    groups['bad-url'].forEach((r) => console.log(line(r)));
  }

  if (SHOW_ALL) {
    console.log(`\n✓ 正常 ${groups.ok.length} 个：${groups.ok.map((r) => r.name).join('、')}`);
  }

  const dup = entries.filter((e) => e.duplicates.length);
  if (dup.length && !ONLY && !SINGLE) {
    console.log(`\n· 同一 URL 被多处收录 ${dup.length} 组（不算错，但记得只留一处）：`);
    dup.forEach((e) => console.log(`  ${e.url}\n    ${e.name} ← ${e.duplicates.join('、')}`));
  }

  console.log(
    `\n合计 ${results.length} 个：正常 ${groups.ok.length}、反爬 ${groups.blocked.length}、` +
      `https 不可用 ${groups['https-broken'].length}、DNS 失败 ${groups['dns-fail'].length}、` +
      `连不上 ${groups['conn-fail'].length}、页面错误 ${groups['http-error'].length}。`,
  );
  console.log('删站只认 dns-fail 与「conn-fail 经二次确认」这两类，其余一律保留。\n');
}
