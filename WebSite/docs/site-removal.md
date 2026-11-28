# 删站标准：先探活，再动手

2026-11-28 有一批「清理空壳」把四个活站删掉了（一号店、乐视视频、SteamPY、硬核指南，实测全是 200），
换分类门面时还把原推荐位 Cemu 整条带走 —— 推荐位不在 `sites` 里，换门面等于删站。
事后一条条补回来。这份文档就是为了不再重演。

判据写成可执行的东西：`npm run probe`。

---

## 五档判据

| 输出档位 | 含义 | 能不能删 |
| --- | --- | --- |
| `dns-fail` | 域名无解析 | **可以删**，顺手对一眼最新 CC 快照 |
| `conn-fail` | DNS 能解析但连不上 | **不能直接删**，必须二次确认 |
| `https-broken` | https 不通但 http 能通 | 站活着，**数据里写 `http://`** |
| `blocked` | 401 / 403 / 405 / 429 / 503 / 521 / 522 | **站还活着**，反爬而已 |
| `http-error` | 404 / 410 等 | 先确认是不是换了路径 |
| `ok` | 2xx / 3xx | 保留 |

`conn-fail` 之所以不能直接删：代理、防火墙、地域限制、对特定 UA 无限重定向都会落在这一档。
`waitsun` 就是典型 —— 对 Node / urllib 无限重定向，真 Chrome 打开完全正常。
GitHub 在本机 `curl github.com` 返 000，但 `api.github.com` 返 200，站好好的。

`https-broken` 是踩过坑才加的：电子课本网只跑 80 端口，443 直接拒绝连接。
当时一批「顺手把 http 统一成 https」，把它改坏了，页面白屏。脚本现在会自动降级试 http，
并明确指出「数据里必须写 http」。

## 标准流程

```bash
# 1. 先全量探活。只看有问题的，正常的不用管
npm run probe

# 2. 单独确认某个可疑站
npm run probe -- --only=某某站 --all
npm run probe -- --url=https://某个地址/

# 3. 对 conn-fail 的条目做二次确认：
#    真浏览器打开 + 查最新 Common Crawl 快照，两样都对不上才算死

# 4. 改完数据，跑构建兜底
npm run build
```

## 删完必须做的两步

**一、`dns-fail` 也别全靠脚本。** 脚本只证明「此刻解析不到」，域名过期 7 天内可能被原主赎回来。
真要删的，翻一眼最新 CC 快照里有没有内容 —— 快照也对不上才是真死（`coarcade.com` 就是这样）。

**二、改完对一次 URL 差集。** 这是 11-28 之后加的复核手段，能一次抓出「你以为在搬家，其实是删站」：

```bash
# 改动前先存一份
git show HEAD:WebSite/src/data/categories.ts | grep -oh "url: '[^']*'" \
  | sed "s/url: '//;s/'$//" | sort -u > /tmp/before.txt

# 改完再比
grep -oh "url: '[^']*'" src/data/categories.ts | sed "s/url: '//;s/'$//" | sort -u > /tmp/now.txt
comm -23 /tmp/before.txt /tmp/now.txt   # 只出现在旧版的地址 = 可能被删了
```

差集里每一条都要能说出理由。合法的理由只有三种：真死站、`http→https` 改写、同站重复收录（原条目在别的分类还在）。

## 两个特别容易踩的坑

**门面（推荐位）不在 `sites` 里。** 按项目约定，站点提成推荐位后要从 `sites` 移除，避免重复。
所以「换个门面」实际上是**删掉一个站点**。换之前先想清楚原门面要不要留 —— 要留就放回 `sites` 末尾。

**别用「名字眼熟但没点过」当依据。** 一号店、乐视视频这类站给人的印象停在「早就死了」，
实际都还在跑（一号店 301 到京东落地页）。印象不可靠，`npm run probe` 可靠。

## 脚本给的是线索，不是判决

脚本已经带失败重试（默认失败后再试 1 次），但**单次运行仍会出现假阳性**。
2026-11-28 连跑三次，`https-broken` 档分别报出 Pandora、`forum.ubuntu.org.cn`、iconmonstr，
手工用 curl 复核全都是正常站 —— 都是 TLS 握手抖动。

所以：

- `dns-fail` 与 `conn-fail` 的每一条，都要手工复核一次再决定
- 报告的结论只有「哪些值得看一眼」，没有「哪些可以删」
- 宁可多留一个死链，也不能再删掉一个活站

## 2026-11-28 基线

359 个去重地址（335 条站点 + 24 个分类门面）：

```
正常 249、反爬 39、https 不可用 1、DNS 失败 0、连不上 69、页面错误 1
```

- **DNS 失败 0** —— 说明当前数据里没有确认已死的站（`coarcade` 已在上一批删掉）
- **连不上 69** 几乎全是海外站（Quora、Google 学术、Twitter、Reddit、BBC、Pinterest、Pixiv…），
  属于本机直连限制，不是站的问题
- **反爬 39** 里有一堆明显活着的站：Stack Overflow、eBay、Kickstarter、树莓派 —— 全是 403/429
- **页面错误 1**：下厨房所有路径都返 nginx 404（连 `/category/` 也是），但 nginx 在响应，
  说明域名和服务都活着，更像 TLS 指纹拦截。**先别删，观察。**

## 相关文件

- `scripts/probe-sites.mjs` —— 探活脚本本体，四档判据的实现
- `docs/aa-import.md` —— 当年 aa 补录的取证与跳过清单
- `docs/remaining-work-2026-11-28.md` —— 待办总账
