# 内容评审 · astapb-nav（网站导航）

- 评审时间：2026-11-28
- 范围：`src/data/categories.ts`（23 分类 / 293 条）、`src/data/engines.ts`（9 个引擎）、`index.html` 文案、`lib/filter.ts` 检索规则
- 方法：全量 URL 实测（312 个唯一地址，12 并发、12s 超时、真实浏览器 UA）+ 过滤函数实测（30 个查询词）+ 数据静态统计
- 不做的事：本次**只出结论不落改**，条目搬到哪个分类、加哪些站，都在文末给了可直接粘的草稿

---

## 一、结论

工程骨架没问题（上一轮评审已经打过分），**这一层的问题全在「数据」上**：

1. **缺口**：2026 年最常用的东西不在里面 —— AI 工具 0 条、嵌入式/硬件 0 条（`芯片`/`单片机` 搜索零命中）、网盘/天气/快递/招聘全零命中。
2. **排序**：折叠机制决定了「前 8 条」就是每格的黄金位，现在这 8 条大多被 2019 年 aa 快照里的低频老站占着，国内真正高频的站排在 22–28 条，翻不到。
3. **推荐位**：23 个推荐位里 **5 个（22%）国内直连打不开**，而且推荐位站点**搜不到** —— 搜「淘宝」「维基百科」「吾爱破解」「Steam」全部零命中。

这三条修完，导航站才真的可用；图标复用、命名规范那类是打磨，不影响可用性。

---

## 二、现状盘点

| 指标 | 数值 | 说明 |
| --- | --- | --- |
| 分类 / 条目 | 23 / 293 | 与 README 一致（`npm run check` 通过） |
| 推荐位 | 23 | 不计入 293 |
| **直连失败** | **60 条（20.5%）** | 建连超时/重置，全部是境外站，无代理打不开 |
| 有真实图标 | 75（25.6%） | 其余 218 条是首字母色块 |
| `tags` 覆盖 | 293 / 293 | 全覆盖，健康 |
| `http://` 明文 | 5 条 | 部分站点已支持 https |
| 重复收录 | 2 组 | 知乎（知识/社交）、Bilibili（视频/旅行） |
| 分类规模 | 3 ~ 28 条 | 网络 3 / 电影 3 / 财经 5 / 软件 5 / Git收藏 5 vs 设计 28 / 游戏 26 |

> 60 条直连失败不是「站挂了」——`wikipedia`、`youtube`、`pinterest`、`figma` 类站点在境外正常。这是**分类信息缺失**：页面没有任何标记告诉用户「这条要挂梯子」。建议在数据上加 `overseas?: true`，渲染成小角标（或按域名自动判定），比让用户点 30 次空白页强。

---

## 三、问题清单

### P0-1 · 内容缺口：AI 全空白

全库 grep：`chatgpt / claude / kimi / deepseek / 通义 / 豆包 / midjourney / huggingface` **命中 0**。

现在搜 `ai` 得到 12 条结果，全是 `b**ai**du`、`**ai**rbnb`、`tr**ai**n` 这类子串误命中 —— **有噪声、没内容**，比零命中更糟。

### P0-2 · 内容缺口：嵌入式/硬件零覆盖

搜 `芯片`、`单片机`、`datasheet` 全部零命中；`stm32` 只有论坛分类里 2 条老帖站，`qt` 只有 QTCN。

对一个嵌入式工程师来说，这一格才该是首页 —— 立创商城、嘉立创 EDA、ST/TI 官方社区、RT-Thread、PlatformIO、Zephyr、alldatasheet 一个都没有。

### P0-3 · 推荐位搜不到（功能性缺陷）

推荐位站点不在 `sites` 数组里，而 `filter.ts` 只扫 `sites` ⇒ 推荐位对检索完全隐形。实测：

| 查询 | 结果 |
| --- | --- |
| 淘宝 | **0 条** |
| 维基百科 / wikipedia | **0 条** |
| 吾爱破解 | **0 条** |
| steam | 1 条（只能是 SteamPY，真正的 Steam 是推荐位） |
| 天眼查 / iconfont / 天天基金 | **0 条** |

修法二选一：`filterCategories` 把 `category.recommend` 也塞进干草堆（推荐位命中时整格放出来 + 头部高亮），或在 `Site` 上加 `featured?: true` 让推荐位在数据层仍是同一条记录。**前者改动最小，且不动布局。**

### P1-1 · 前 8 条的排序不符合实际使用

折叠是「露 8 条 + 还有 N 条」，所以**每格前 8 条 = 这一格的门面**。现状：

- **设计（28 条）**：前 8 是 Cargo、designboom、TheNounProject、Dribbble、Pinterest、iconmonstr、Tumblr…；**站酷、花瓣、稿定、字由、中国色、搜图导航、致美化 全在第 22–28 条**，要展开两次才看得到。
- **知识（24 条）**：WorldCat、wikihow、ICPSR、Howcast 这类低频站占据了吴语（第 7、6、11、12 位）。
- **其他（23 条）**：第 2 条是 SteamPY（代购站），第 3–4 条是两个游戏 wiki，真正的高频站（雪球、企查查、金山词霸）在后面。
- **游戏（26 条）**：前 8 条全是国内资源站，IGN / GameSpot / Twitch / itch.io 全在折叠区。

建议给每个分类做一次**按使用频率重排**（推荐位除外），规则：国内可直连的高频站排前 8，需要代理的、冷门的沉底。这一次重排的收益比新增 50 条站点都大。

### P1-2 · 推荐位选品（23 个里 5 个打不开）

| 分类 | 现推荐位 | 问题 | 建议换成 |
| --- | --- | --- | --- |
| 知识 | 维基百科 | 直连不通 | 知乎（同时把它从「社交」删掉，见重复项） |
| 社交 | Facebook | 直连不通 + 国内无人用 | 小红书 |
| 旅行 | 谷歌地图 | 直连不通（引擎栏已换高德，这里是漏网之鱼） | 高德地图 / 马蜂窝 |
| 搜索 | Google | 直连不通 | 必应（引擎栏默认也是 bing，文案才对得上） |
| 书籍 | Z-library（`zh.singlelogin.re`） | 域名轮换，实测连不上；图标还是淘宝 | 微信读书 |
| 图片 | Pinterest | 直连不通，且与「设计」里的 Pinterest 条目重复 | 站酷 / 花瓣 |
| 数码 | 果壳 | 与「知识」里的果壳条目**重复收录**，且果壳偏科普不偏数码 | IT之家 |
| Git收藏 | Cemu | 一个 Wii U 模拟器当「Git 收藏」门面，与分类气质不符 | VS Code / nvim / ohmyzsh 任一 |

### P1-3 · 分类错配（17 条，按站点性质该搬）

| 站点 | 现分类 | 建议 | 理由 |
| --- | --- | --- | --- |
| Bilibili（第 309 行） | 旅行 | **删**（视频已有） | 旅行格里放 B 站，是原数据遗留，最扎眼的一处 |
| Delicious | 知识 | 工具 | 书签收藏服务 |
| ICPSR / Howcast | 知识 | 其他 | 社科数据集 / 英文 howto |
| Medium、简书、痞客邦 | 社交 | 知识（或新建「写作」） | 是博客平台，不是社交 |
| Kickstarter | 数码 | 购物 | 众筹 |
| 蓝点网、tlanyan、零度博客 | 数码 | 软件 / 知识 | 软件资讯站、个人博客 |
| Chiphell | 购物 | 数码（或论坛） | 硬件论坛 |
| GoDaddy、Name.com | 编程 | **网络** | 域名注册，网络分类现在只有 3 条 |
| Shodan | 编程 | 其他（安全） | 设备搜索引擎 |
| Product Hunt、BetaList、AlternativeTo | 应用 | 其他 | 产品发现，不是应用商店 |
| 雪球、TradingEconomics、企查查 | 其他 | 财经 | 财报/行情/工商查询 |
| GTAWeb.eu、Game-Zone Labs、HTML5 Savegame Editors | 其他 | 游戏 | 三条都是游戏地图/存档 |
| SteamPY | 其他 | 游戏 / 删 | 代购站，价值可疑 |

### P1-4 · 网络分类只剩 3 条，却排在第 15 位

`EU.ORG`、`goorm`、`硬核指南` —— 一个是免费域名、一个韩国云 IDE、一个 VPS 博客。锚点里有它，点进去是空卡片。补 8–10 条即可（阿里云/腾讯云/Vultr/DNSPod/Cloudflare 已作推荐位/ITDOG/ping.pe/SSL Labs），或者干脆合并进「工具」。

### P2-1 · 没有站点描述，冷门站等于没有信息

218 条无图标 + 纯英文站名，用户看到 `ICPSR`、`Niice`、`ArtStack`、`Tagboard`、`VGChartz`、`Ludwig`、`Forvo`、`Issuu`、`Phaidon`、`Howcast` 完全不知道是什么。

低成本方案：`Site` 加可选 `desc?: string`，**只写进 `<li title>` 和 `aria-label`，不参与布局**（`.item` 高度公式依赖「一条一行」，绝不能显示成第二行）。给 60–80 个冷门站补一句中文说明即可，不必全量。

### P2-2 · 半失效链接（不在 60 条里，但等于没用）

| 站点 | 实测 |
| --- | --- |
| 一号店 `yhd.com` | 302 → `yhd.jd.com/pcQuality`，早已并入京东，独立站名不该留 |
| 乐视视频 `le.com` | 200 但基本是空壳页，建议删 |
| 好玩游戏厅 `coarcade.com` | 建连超时（非反爬，多次复现） |
| Z-library `zh.singlelogin.re` | 建连超时，域名轮换中，宜改指官方入口页 |
| 致美化 `zhutix.com` | 403（反爬），能留但要人工确认 |
| 硬核指南 `yinghezhinan.com` | 建连失败，疑似已停 |

### P2-3 · 图标复用过多（README 已自陈，这里给数量）

| 图标 | 次数 | 站点 |
| --- | --- | --- |
| `fire` | **8** | 论坛整格 8 条（只有野火是本家） |
| `sinaweibo` | 4 | 新浪微博、小红书、百度贴吧、知乎 |
| `codepen` | 4 | CodePen、W3Schools、菜鸟教程、Android Dev |
| `icon-icons` | 4 | 工具整格 4 条 |
| `flickr` | 3 | wallhaven、flickr、彼岸图 |

一格里 8 个一模一样的图标，视觉上等于没有图标。修法二选一：补真图，或**统一退回首字母色块**（至少能靠首字母区分）。论坛那一格建议直接退色块 —— 8 个首字母比 8 只企鹅强。

### P2-4 · 命名与协议不统一

- 小写开头：`wikihow`、`designboom`、`iconmonstr`、`wallhaven`、`flickr`、`bandcamp`、`tlanyan`、`icons`、`goorm`、`byrutor`、`itch.io` —— 与 `Github`/`Bilibili` 混排，看着像手抖。
- `Github` → `GitHub`、`Bilibili` → `哔哩哔哩`（其余中文站都是中文名，只有它是英文）。
- 5 条 `http://`：电子课本网、新华网、Code4App、开源电子网、QTCN —— 前两个已支持 https。

### P2-5 · 页面身份还挂着原站名字

`<title>`、`og:title` 都是 `AnywhereAnything · 网站导航`，而原站已下线、这已是自建站。分享出去别人以为是复刻页。建议换成自己的品牌名，`description` 同时补一句「含站内搜索」的实际卖点。

### P3 · 合规风险（不是技术问题，得你拍板）

游戏分类 26 条里有 7 条是 Switch 破解/资源站（520switch、Switch520、Switch321、Tekqart、byrutor、资源避难所、游戏星辰），另有 HEU_KMS_Activator（Windows 激活）挂在 Git收藏。**作为公开可访问的站点索引，这一类是最容易被投诉/下架的部分。** 我不动，但建议至少从「首页默认可见的前 8 条」里挪走。

---

## 四、改动优先级

| 优先级 | 事项 | 收益 | 改动量 |
| --- | --- | --- | --- |
| 1 | 推荐位可被搜索（filter 纳入 recommend） | 修功能性缺陷，23 个入口从隐形变可用 | 1 个函数，约 10 行 |
| 2 | 每格前 8 条按频率重排 | 折叠的价值排序立刻正确 | 纯数据调整 |
| 3 | 新增「AI」分类（约 12 条） | 补最大内容缺口 | 新增 1 个分类 |
| 4 | 新增嵌入式/硬件条目（约 12 条，挂 数码 或新分类） | 对你的实际使用价值最高 | 新增条目 |
| 5 | 5 个打不开的推荐位换掉 | 首屏 5 个入口从空白变可用 | 改 5 行 |
| 6 | 17 条错配搬迁 + 删 Bilibili（旅行）/ 一号店 / 乐视 | 分类语义正确 | 纯数据移动 |
| 7 | 给 `Site` 加 `desc`，补 60–80 个冷门站 | 冷门站可理解 | 加字段 + 渲染 title |
| 8 | 图标复用退色块或补真图 | 辨识度 | 需要素材 |
| 9 | 网络分类补到 8–10 条 | 消掉空卡片 | 新增条目 |
| 10 | 命名/协议统一、页面标题改名 | 观感与分享 | 零散小改 |

---

## 五、可直接粘的草稿

### 5.1 新增分类「AI」（建议插在「搜索」之后）

```ts
  {
    id: 'ai',
    name: 'AI',
    aliases: ['人工智能', '大模型', 'llm', '对话', '绘画', 'aigc', 'agent'],
    visible: 8,
    recommend: { icon: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
    sites: [
      { name: 'DeepSeek', url: 'https://chat.deepseek.com/', tags: ['深度求索', '国产', '推理'] },
      { name: 'Kimi', url: 'https://kimi.moonshot.cn/', tags: ['月之暗面', '长文本'] },
      { name: '通义千问', url: 'https://tongyi.aliyun.com/qianwen/', tags: ['阿里', 'qwen'] },
      { name: '豆包', url: 'https://www.doubao.com/', tags: ['字节', '对话'] },
      { name: '元宝', url: 'https://yuanbao.tencent.com/', tags: ['腾讯', '混元'] },
      { name: 'Claude', url: 'https://claude.ai/', tags: ['anthropic', '写作', '编程'] },
      { name: 'Gemini', url: 'https://gemini.google.com/', tags: ['谷歌', '多模态'] },
      { name: 'Perplexity', url: 'https://www.perplexity.ai/', tags: ['搜索', '引用', '问答'] },
      { name: 'Poe', url: 'https://poe.com/', tags: ['聚合', 'bot'] },
      { name: 'Hugging Face', url: 'https://huggingface.co/', tags: ['开源模型', '数据集', 'hf'] },
      { name: '魔搭 ModelScope', url: 'https://modelscope.cn/', tags: ['阿里', '开源模型'] },
      { name: 'OpenRouter', url: 'https://openrouter.ai/', tags: ['api', '聚合', 'key'] },
      { name: 'Midjourney', url: 'https://www.midjourney.com/', tags: ['绘画', '出图'] },
      { name: '即梦', url: 'https://jimeng.jianying.com/', tags: ['字节', '绘画', '视频'] },
      { name: 'Suno', url: 'https://suno.com/', tags: ['音乐', '生成'] },
      { name: 'Papers With Code', url: 'https://paperswithcode.com/', tags: ['论文', '代码', 'sota'] },
    ],
  },
```

> 推荐位图标 `chatgpt` 需要补一张 `header/chatgpt.png`；没有就先复用一张现成的方形图，或改成 `deepseek`（国内直连更稳）。推荐位一旦换成境外站，又会踩 P1-2 同一个坑 —— **建议这里直接放 DeepSeek**。

### 5.2 嵌入式/硬件条目（建议新增分类「电子」，或先并入「数码」）

```ts
      // 立创商城（元器件/打样）、嘉立创 EDA、立创开源硬件平台
      { name: '立创商城', url: 'https://www.szlcsc.com/', tags: ['元器件', '采购', 'lcsc', '电子'] },
      { name: '嘉立创 EDA', url: 'https://lceda.cn/', tags: ['eda', '原理图', 'pcb', '打样'] },
      { name: '立创开源硬件平台', url: 'https://oshwhub.com/', tags: ['开源硬件', 'pcb', '工程'] },
      { name: 'ST 中文社区', url: 'https://shequ.stmicroelectronics.cn/', tags: ['stm32', 'st', '官方'] },
      { name: 'TI E2E', url: 'https://e2e.ti.com/', tags: ['ti', '官方', '电源'] },
      { name: 'RT-Thread', url: 'https://www.rt-thread.org/', tags: ['rtos', '国产', '官方'] },
      { name: 'Zephyr', url: 'https://zephyrproject.org/', tags: ['rtos', 'zephyr'] },
      { name: 'PlatformIO', url: 'https://platformio.org/', tags: ['platformio', '工具链', 'vscode'] },
      { name: 'Espressif', url: 'https://www.espressif.com/', tags: ['esp32', '乐鑫', '官方'] },
      { name: '树莓派论坛', url: 'https://forums.raspberrypi.com/', tags: ['raspberry', 'pi', '论坛'] },
      { name: 'alldatasheet', url: 'https://www.alldatasheet.com/', tags: ['datasheet', '手册', '芯片'] },
      { name: 'Klipper', url: 'https://www.klipper3d.org/', tags: ['3d打印', 'klipper', '固件'] },
```

### 5.3 顺手补的高频缺口（挂现有分类）

```ts
// 工具
{ name: 'draw.io', url: 'https://app.diagrams.net/', tags: ['流程图', '画图', 'diagram'] },
{ name: 'Excalidraw', url: 'https://excalidraw.com/', tags: ['手绘', '白板', '画图'] },
{ name: '草料二维码', url: 'https://cli.im/', tags: ['二维码', '生成'] },
{ name: 'TinyPNG', url: 'https://tinypng.com/', tags: ['压缩', '图片', 'png'] },
{ name: 'Squoosh', url: 'https://squoosh.app/', tags: ['压缩', 'webp', '图片'] },
{ name: 'regex101', url: 'https://regex101.com/', tags: ['正则', 'regex', '调试'] },
{ name: 'JSON.cn', url: 'https://www.json.cn/', tags: ['json', '格式化'] },
{ name: 'DeepL', url: 'https://www.deepl.com/translator', tags: ['翻译', 'deepl'] },
{ name: 'ITDOG', url: 'https://www.itdog.cn/', tags: ['ping', '测速', '网络'] },
{ name: 'SSL Labs', url: 'https://www.ssllabs.com/ssltest/', tags: ['证书', 'ssl', '检测'] },

// 知识
{ name: 'arXiv', url: 'https://arxiv.org/', tags: ['论文', '预印本', 'arxiv'] },
{ name: 'Connected Papers', url: 'https://www.connectedpapers.com/', tags: ['论文', '关系图'] },
{ name: '掘金', url: 'https://juejin.cn/', tags: ['技术', '博客', '前端'] },
{ name: '博客园', url: 'https://www.cnblogs.com/', tags: ['技术', '博客', '.net'] },
{ name: 'SegmentFault', url: 'https://segmentfault.com/', tags: ['问答', '技术', '思否'] },

// 其他（生活）
{ name: '中国天气', url: 'https://www.weather.com.cn/', tags: ['天气', '预报'] },
{ name: '快递100', url: 'https://www.kuaidi100.com/', tags: ['快递', '查询', '物流'] },
{ name: 'Boss直聘', url: 'https://www.zhipin.com/', tags: ['招聘', '求职', '简历'] },
{ name: '铁路12306', url: 'https://www.12306.cn/', tags: ['火车票', '出行', '高铁'] },

// 网络
{ name: '阿里云', url: 'https://www.aliyun.com/', tags: ['云服务器', 'ecs', '阿里'] },
{ name: '腾讯云', url: 'https://cloud.tencent.com/', tags: ['云服务器', 'cvm', '腾讯'] },
{ name: 'DNSPod', url: 'https://www.dnspod.cn/', tags: ['dns', '解析'] },
{ name: 'ping.pe', url: 'https://ping.pe/', tags: ['ping', '测速', '全球'] },
```

### 5.4 推荐位替换（改 8 行）

| 行号 | 现 | 改为 |
| --- | --- | --- |
| 57 | `wikipedia` 维基百科 | `zhihu` 知乎 |
| 92 | `facebook` Facebook | `sinaweibo` 小红书 |
| 187 | `Pinterest` Pinterest | `zcool` 站酷（需补 header 图） |
| 305 | `googlemaps` 谷歌地图 | `amap` 高德地图（search/ 已有 amap.png） |
| 330 | `taobao` Z-library | `weread` 微信读书（icon/ 已有 weread.png） |
| 536 | `google` Google | `bing` 必应（search/ 已有 bing.png） |
| 252 | `guokr` 果壳 | `ithome` IT之家（同时删掉「知识」里的果壳重复项） |
| 599 | `cemu` Cemu | 待定（建议 VS Code / nvim） |

> `header/` 与 `search/`、`icon/` 是两张表（`headerIcon()` 只读 header），跨表复用要先把图拷进 `header/`，否则构建期直接报错 —— 这是好事，不会静默留白。

---

## 六、建议的下一步

按优先级一次做完 1–6 项，改动全在 `src/data/` 加 `filter.ts` 一个函数里，不碰布局、不碰 CSS。做完跑 `npm run build`（会连带校验图标键与 README 计数）即可。

需要我直接动手的话，给个范围就行 —— 我倾向先做「推荐位可搜 + 前 8 条重排 + 换 5 个推荐位」，这三件是纯收益、零风险，AI/电子两个分类的素材你有偏好再定。
