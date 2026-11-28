# 待办总账 · astapb-nav

- 盘点时间：2026-11-28
- 方法：读代码 + `npm run build` / `npm run check` 实跑 + 产物逐字节统计 + 与前两份评审（`design-review.md` 2026-09-21、`content-review-2026-11-28.md`）逐条对账
- 现状：**构建通过**，`25 个分类 / 330 个站点（有图标 69，首字母兜底 261）`，图标库 header 28 · icon 71 · search 9

---

## 〇之前 · 第二批已落地（同日）

| 事项 | 结果 |
| --- | --- |
| 新建「AI」分类 | 16 条，门面 DeepSeek（官方 favicon 转 100×100），aliases 含 `ai/人工智能/大模型/llm` |
| 新建「电子」分类 | 11 条，门面嘉立创 EDA；立创商城、ST/TI 官方、RT-Thread、Zephyr、PlatformIO、乐鑫、alldatasheet、Klipper |
| 高频缺口 23 条 | 工具 10（draw.io、Excalidraw、草料、TinyPNG、Squoosh、regex101、JSON.cn、DeepL、ITDOG、SSL Labs）/ 知识 5（arXiv、Connected Papers、掘金、博客园、SegmentFault）/ 其他 4（天气、快递100、Boss直聘、12306）/ 网络 4（阿里云、腾讯云、DNSPod、ping.pe） |
| 搬迁二十余条 | 域名注册→网络、众筹→购物、Chiphell→数码、游戏 wiki 与 GTA 存档→游戏、财报查询→财经、书签→工具、产品发现→其他、软件资讯→软件 |
| 删重复/空壳 7 条 | 旅行格 Bilibili、社交格知乎、一号店、乐视视频、好玩游戏厅、硬核指南、SteamPY |
| 换门面 | 数码 果壳→IT之家、Git收藏 Cemu→VS Code（两个图标都是官方 favicon 转的） |
| 命名/协议 | `Github`→`GitHub`、`Bilibili`→`哔哩哔哩`、电子课本网与新华网改 https |
| 合规 | 游戏格 7 条 Switch 破解/资源站**不删，全部沉到列表末尾**，首屏 8 条变成 EPIC / 灵动 / PacoGames / 小霸王 / KBH / OldmanEmu / 三国杀 / IGN |
| 修掉拆列空卡 | 新增 `MIN_CONTINUATION = 4`：续列至少要 1 张头图 + 3 条列表才拆，否则留在单列。AI(16)、工具(17) 的空续列消失 |
| 工程卫生 | 移动端提示字号 0.7→0.75rem、`var(--visible, 6)`→`8`、3 处陈旧注释、`<search>` 地标 |
| 验证 | `build` 通过；25 项过滤断言全过；桌面 1280 与窄屏 500 均 `overflowX = 0`，卡片高度仍 459px，提示字号 10.5px |

**未做，需要你拍板**：页面标题还叫 `AnywhereAnything · 网站导航`，也没有 `og:image`（微信转发是空白色块）——改品牌名属于命名决策，我不擅自动。

---

## 〇、第一批已落地（2026-11-28 晚）

| 事项 | 结果 |
| --- | --- |
| 推荐位可搜 | `filter.ts` 的干草堆叠上 `category.recommend`（站名 + 主机名），命中放出整格；搜「淘宝 / taobao / taobao.com」均命中购物 |
| 回车直达推荐位 | 新增纯函数 `findExactTarget()`，站名或主机名完全相等才跳，推荐位一并参与；「设计」这类类别词仍返回 null |
| 门面高亮 | `.recommend p` 也走 `highlight()`，搜「淘宝」时大图下方那两个字同样被 `<mark>` 包住 |
| 换掉 5 个直连不通的门面 | 维基百科→知乎、Facebook→新浪微博、谷歌地图→高德、Z-library（图标还是淘宝）→微信读书、Google→必应；被提成门面的站按约定从 `sites` 移出，总数 293→288 |
| `theme-color` 联动 | 两个 media 版合成一个，首帧由内联脚本算、`applyTheme()` 与系统主题变化都同步 |
| 验证 | `npm run build` 通过；25 项断言全过（含「设计 字体」仍收窄、`github` 回车未回归）；Chrome 冒烟：搜「淘宝」→ 只剩购物一格 13 条、门面名字被 mark、`theme-color` 随切换 `#2b2b2b → #fbfaf6` |

未跟进的两件事：**图片（Pinterest）、数码（果壳）、Git收藏（Cemu）三个门面**还缺可用素材，等有图再换；**跨分类重复条目**（知乎还在社交格、Bilibili 还在旅行格）留到第二批与其他增删一起改，否则总数要改两遍。

---

## 一、已修，可以从待办里划掉

| 原问题 | 现状 | 证据 |
| --- | --- | --- |
| 图标 2.13 MB 占产物 96% | 现 622 KB / 85 张，占 91.7%，产物合计 678 KB | `dist/assets/*.png` 实测；图标已统一 100×100 |
| 折叠卡片键盘进不去（被裁 `<li>` 仍在 tab 序） | 已加 `.more` 按钮 + 折叠态 `inert`，点开 `pinned` 不随鼠标移开收起 | `src/lib/render.ts:152-201` |
| 多词搜索「筛得出结果却零高亮」 | `tokenize()` 共用，`highlight()` 按 token 找区间并合并重叠 | `src/lib/filter.ts:16`、`src/lib/dom.ts:56-102` |
| 提示文案 0.6rem（8.4px） | 桌面 `0.75rem` | `components.css:134` |
| Google 图片指向普通搜索 | `?tbm=isch&q=` | `src/data/engines.ts:15` |
| `20vh / 18vh` 魔法数 | 已随布局改造清除，`grep vh` 全空 | `src/styles/` |
| 文案/行为不一致（写 Google 实跳必应） | 提示由 `DEFAULT_ENGINE_ID` 推导 | `src/main.ts:22` |
| 引擎栏谷歌地图打不开 | 换高德，`search/amap.png` 已补 | `engines.ts:21` |

---

## 二、仍然要改（按影响排序）

### P0 · 推荐位对检索完全隐形（功能性缺陷，约 10 行）

`filterCategories()` 只遍历 `category.sites`，推荐位不在里面 ⇒ 23 个推荐位里 **19 个搜不到、回车也直达不了**：
淘宝、维基百科、吾爱破解、Steam、天眼查、iconfont、Cloudflare、豆瓣电影、App Store、Google…

实测搜「淘宝」→ 页面显示「没有匹配「淘宝」的站点」，而淘宝就是购物格的头图。

修法：`filter.ts` 的干草堆里叠上 `category.recommend`（命中时整格放出，推荐位标题高亮），不动布局。

### P0 · 内容缺口：AI 与嵌入式都是 0 条

- 全库无 `chatgpt / deepseek / kimi / claude / huggingface / midjourney`；搜 `ai` 全是 `baidu`、`airbnb`、`train` 的子串误命中。
- 搜 `芯片` / `单片机` / `datasheet` 零命中；`stm32` 只有论坛里 2 条老帖站。

草稿（AI 16 条、电子 12 条、工具/知识/生活 22 条）在 `content-review-2026-11-28.md` 第五节，可直接粘。

### P1 · 前 8 条排序不符合使用频率 → 2026-11-28 已落地，见第五节

折叠机制让「前 8 条」成为每格门面，但设计格前 8 是 Cargo/designboom/TheNounProject…，站酷、花瓣、稿定、字由在第 22–28 条；知识格前 8 占了 WorldCat、ICPSR、Howcast。纯数据调整，收益最大。

### P1 · 推荐位选品（5–6 个直连不通 + 2 个图标错）

| 分类 | 现在 | 问题 | 换 |
| --- | --- | --- | --- |
| 知识 | 维基百科 | 直连不通 | 知乎（`icon/knowledge/zhihu.png` 已有，需拷进 `header/`） |
| 社交 | Facebook | 直连不通 | 小红书 / 微博 |
| 旅行 | 谷歌地图 | 直连不通（引擎栏已换高德，这里是漏网之鱼） | 高德（`search/amap.png` → `header/`） |
| 搜索 | Google | 直连不通 | 必应（`search/bing.png` → `header/`） |
| 书籍 | Z-library（`zh.singlelogin.re`） | 域名轮换，连不上；**图标还是淘宝** | 微信读书（`icon/books/weread.png` → `header/`） |
| 图片 | Pinterest | 直连不通 + 与设计格条目重复 | 站酷 / 花瓣（需补图） |
| 数码 | 果壳 | 与知识格条目重复，气质也不对 | IT之家（需补图） |
| Git收藏 | Cemu | Wii U 模拟器当门面 | VS Code / nvim（需补图） |

> `header/` 与 `icon/`、`search/` 是三张表，跨表复用必须先拷文件，否则 `npm run check` 直接报错（这是好事）。

### P1 · 分类错配 17 条 + 重复收录 4 组

重复 URL：`bilibili`（视频/旅行）、`guokr`（知识 + 数码推荐位）、`pinterest`（设计 + 图片推荐位）、`zhihu`（知识/社交）。

最扎眼的几条：旅行格里的 Bilibili（删）、编程格里的 GoDaddy/Name.com（→网络）、其他格里的 3 条 GTA 存档（→游戏）、雪球/企查查/TradingEconomics（→财经）。完整表在内容评审 P1-3。

### P2 · 缺「需代理」标记

293 条里 60 条（20.5%）国内直连失败，全是境外站。页面没有任何提示，用户要挨个点 30 次空白页才知道。
建议 `Site` 加 `overseas?: true`，渲染成小角标（或按域名自动判定）。

### P2 · 冷门站没有说明

218 条无图标 + 纯英文名，`ICPSR`、`Niice`、`ArtStack`、`VGChartz`、`Ludwig`、`Forvo` 完全看不懂是什么。
建议 `Site` 加 `desc?: string`，**只进 `title` 与 `aria-label`，不参与布局**（`.item` 高度公式依赖一条一行，绝不能显示成第二行）。

### P2 · `theme-color` 不随手动主题切换（设计评审老账，未修）

`index.html:11-12` 还是两个 `prefers-color-scheme` 媒体查询版，`theme.ts` 的 `applyTheme()` 没有更新它。
系统深色 + 手动选浅色时，移动端地址栏仍是 `#2b2b2b`，和页面 `#fbfaf6` 撞色。改 3 行。

### P2 · 图标复用过多

`fire`×8（论坛整格，只有野火是本家）、`sinaweibo`×4（微博/小红书/贴吧/知乎）、`codepen`×4（CodePen/W3Schools/菜鸟/Android Dev）、`icon-icons`×4、`flickr`×3。
一格里 8 个相同图标等于没图标 —— 补真图，或**统一退回首字母色块**（8 个首字母起码能区分）。

### P2 · 移动端提示字号违反项目自己的约定

`responsive.css:54` `#searchHint { font-size: 0.7rem }` → 9.8px，低于 `MEMORY.md` 定的「辅助文字不低于 0.75rem」。

### P2 · 半失效链接

一号店 `yhd.com` 302 到 `yhd.jd.com`（已并入京东，站名不该留）、乐视视频 `le.com` 空壳、`coarcade.com` 建连超时、`yinghezhinan.com` 疑似停站、Z-library 域名轮换。

### P3 · 页面身份还挂着原站名

`<title>` / `og:title` 都是 `AnywhereAnything · 网站导航`，而原站已下线。分享出去别人以为是复刻页。

~~同时没有 `og:image`~~ → 2026-11-28 已补 `public/og.png` + `og:url` / `og:site_name` / `twitter:card`；
**标题还挂着旧名**，等 lodge 定名后一次改（`index.html` 的 `<title>`、`og:title`、`og:image:alt` 三处）。

### P3 · 合规风险（要 lodge 拍板）

游戏格 26 条里 7 条 Switch 破解/资源站（520switch、Switch520、Switch321、Tekqart、byrutor、资源避难所、游戏星辰），另有 `HEU_KMS_Activator` 挂在 Git收藏。公开索引里这属于最容易被投诉的部分，建议至少挪出前 8 条。

### P3 · 空转的续列

`COLUMN_SPLIT = 15`，`digital` 19 条 / `code` 20 条拆列后，续列只有 3–4 条列表 + 一个头图，看着像半空卡片。要么调 `COLUMN_SPLIT`，要么接受。

---

## 三、工程卫生（不改功能，但不该再拖）

1. **工作区有未提交改动**：`README.md`、`index.html`、`src/data/engines.ts`、`src/lib/render.ts`、`src/main.ts` 已修改，`search/amap.png` 新增、`search/googlemaps.png` 删除。这些就是「高德 + tbm=isch + more 按钮」那批修复，**还没进版本库**。
2. ~~**`.github/` 仍不存在**~~ → **查错了，已更正**：`publish.yml` 一直在**仓库根** `D:\Personal\Astapb\.github\workflows\publish.yml`，`git ls-files` 确认已入库（提交 `9a27e6b`）。之前只在 `WebSite/` 里找，所以报了个假警。`base: '/aa/'` 的依据就在那份 workflow 的 `Assemble site` 步骤里（`cp -r WebSite/dist/. _site/aa/`）。
3. **陈旧注释**：`main.ts:91`「渲染全部 17 个分类」、`render.ts:230`「259 个条目」、`layout.css:19`「17 个分类」—— 实际 23 分类 / 293 条。
4. **`--visible` 兜底值不一致**：`components.css:183` 写 `var(--visible, 6)`，数据全是 8。兜底值只在异常时生效，但会误导后来改样式的人。
5. **16 个图标无人引用**（`header/linux.png`、`icon/bing.png`、`icon/code/stackoverflow.png`、`icon/design/behance.png`、`icon/game/steam.png`…）：不进产物，只占仓库。
6. **`img/logo.png` 与 `public/favicon.png` 完全同一份文件**（MD5 相同），留一份即可。
7. **`<search>` 地标缺失**：`#searchBox` 只有 `aria-label`，读屏器无法用「跳到搜索」地标导航。零成本。
8. 图标仍可再压一轮：100×100 PNG（622 KB）→ 64×64 WebP 预计降到 150 KB 以内。上一轮已经从 2.1 MB 砍到 622 KB，剩下的属于可选项。

---

## 四、建议的执行顺序

| 批次 | 内容 | 风险 |
| --- | --- | --- |
| 第一批 | 推荐位可搜 + 5 个推荐位换掉 + 前 8 条重排 | 零风险，全在 `filter.ts` 与 `src/data/` |
| 第二批 | AI 分类 + 电子条目 + 17 条搬迁 + 删重复/死链 | 纯数据，`npm run build` 会兜住图标与计数 |
| 第三批 | `theme-color`、移动端字号、`<search>`、陈旧注释、`.github`、提交工作区 | 小改，逐条可验 |

第一批做完，「搜不到自己首页那张大图」这个最荒唐的问题就消失了。

---

## 五、D 批：两个最差分类的前 8 条重排（2026-11-28 已落地）

折叠机制让每格的**前 8 条 = 这一格的门面**。草稿给 lodge 看过，按草稿落地，两处偏离见下。

### 设计（28 条，落地后）

| 位 | 站点 | 说明 |
| --- | --- | --- |
| 1 | 站酷 | 补到首位 |
| 2 | 花瓣网 | 补到首位 |
| 3 | 稿定设计 | 补到首位 |
| 4 | 字由 | 新补官方 favicon |
| 5 | 中国色 | 新补官方 favicon |
| 6 | Dribbble | 原第 4 位，保留 |
| 7 | TheNounProject | 原第 3 位，保留 |
| 8 | Pixiv | 原第 8 位，保留 |

沉底：Cargo、designboom、Pinterest、iconmonstr、Tumblr（原位置顺序不动）。

**偏离草稿**：草稿第 6 位写「搜图导航」、第 7 位保留 Pinterest，落地时改成中国色 + 保留 TheNounProject ——
`pinterest.com` 国内直连不通，再放首屏等于白占一格；搜图导航是个聚合页，价值不如色卡。

### 知识（25 条，落地后）

| 位 | 站点 |
| --- | --- |
| 1 | 百度文库 |
| 2 | 掘金 |
| 3 | 博客园 |
| 4 | SegmentFault |
| 5 | 百度知道 |
| 6 | 果壳 |
| 7 | arXiv |
| 8 | TED |

原首屏的 Quora / Google 学术（直连不通）、WorldCat / wikihow（偶尔用一次）沉到后面。
其中 6 个站补了官方 favicon：掘金、博客园、百度文库、果壳、arXiv、字由、中国色（站酷 / 花瓣 / 稿定 / SegmentFault
的 favicon 路径全部 404 / 405 / 410，保持首字母兜底，不拿别家图凑）。

### 落地时顺手修的两件

1. **`og:image` 补齐**：`public/og.png`（1200×630，图源 `scripts/og-card.html`，无头 Chrome 渲染），
   同时补 `og:url`、`og:site_name`、`twitter:card`。没有这张图，微信 / Telegram 的链接卡片就是一格空白。
2. **`AnywhereAnything` 这个标题没动** —— 品牌名要 lodge 定，见下。

### 仍等 lodge 拍板

1. ~~**页面标题**~~ → 2026-11-28 lodge 决定**保持 `AnywhereAnything · 网站导航`**，不改名。
2. **续列头部用「第 16 条」当门面 —— 保持现状**（2026-11-28 定案）。
   我先试过方案②（续列只留 `h2` + 8rem 等高占位，列表从第 16 条铺起），lodge 看过实机后
   要求「还是加上头图」，于是**回滚到原样**：续列头图 = 本列第 1 条（即分类第 16 条，
   知识格是下厨房、设计格是 Artsy），该条不再进列表，列表从第 17 条起。
   **这条不用再提第二次**：空着一个 8rem 的洞比「凑数站当门面」更难看，这是 lodge 的原话判断。
   涉及 4 个拆列分类：knowledge 25、design 28、game 30、others 24。
