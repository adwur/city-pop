# City Pop 唱片档案 · 专辑入库数据规范与落点速查

本文档是 `add-album` Skill 的精简速查手册。任何新专辑入库都必须同时满足本手册中的字段规范、史料口径与门禁断言。

---

## 1. 数据落点一览（共 5 处文件 + 1 次快照刷新）

| # | 文件路径 | 职责 | 关键约束 |
| --- | --- | --- | --- |
| 1 | `src/data/expanded-catalog.ts` | 新增专辑节点、缺失艺人节点、主艺人边与幕后关联边 | `id` 全局唯一且匹配 `^[a-z0-9-]+$`；每个专辑必须有主艺人 `artist` 边 |
| 2 | `ui/album-art/<id>.jpg` | 本地 1:1 专辑封面 | 推荐 `350×350`–`360×360` JPG，体积约 15–45 KB，避免过大拖慢离线单文件 |
| 3 | `ui/album-art/sources.json` | 封面来源页映射（按键名排序） | 键集必须与全部 `kind === 'album'` 节点 1:1 严格相等 |
| 4 | `src/data/listen-links.ts` | 精确渠道直达链接 | 仅允许 `youtubeMusic` / `spotify` / `apple` / `discogs` 精确直达页，**严禁搜索链**；未上架则省略该字段 |
| 5 | `research/data/atlas-data.json` | 正式数据快照 | 不要手改，统一通过 `npm run refresh:data` 重新生成 |

---

## 2. 专辑节点字段 (`AtlasNode`)

```ts
{
  id: 'album-slug',           // 唯一 kebab-case；与其他艺人同名时加艺人后缀（如 'moods-nakahara'）
  kind: 'album',
  zh: '...',                  // 中文显示名；纯英文/外语原题直接写官方原题，不硬翻中文
  ja: '...',                  // 日本发行目录标题（含汉字或平假名时页面主标题优先展示 ja，见 src/titles.ts）
  en: '...',                  // 官方英文 / 罗马音标题
  aliases: ['...'],           // 常见译名、别名、核心代表曲目名（便于检索）
  year: 1983,                 // 日本初版首发年份（非 CD 再版 / Remaster 年份！）
  branch: '都会与律动',        // 必须是下方 8 条泳道之一
  x: -35,                     // [-100, 100]：-100 欧美律动根源 ↔ +100 日本歌谣根源
  y: -40,                     // [-100, 100]：-100 都市楼群意象 ↔ +100 度假海滨意象
  confidence: 'verified',     // 'verified'（文献确证）| 'consensus'（通行判断）| 'debatable'（归类存疑）
  commercial: 'unknown',      // 'unknown' | 'limited' | 'medium' | 'high' | 'exceptional'
  revival: 'unknown',         // 必须固定为 'unknown'（tests/research.test.mjs 强制缺证分离）
  revival_basis: 'unknown',   // 'unknown' | 'reissue' | 'collecting' | 'reception' | 'tribute'
  market_note: missingMarketNote, // 有明确核查过的日本首发成绩或整碟再发现材料时写具体说明，否则用 missingMarketNote
  commercial_source?: 'https://...', // 可选，日本发行期商绩出处
  market_source?: 'https://...',     // 可选，海外再发现依据出处
  musicology_note: '...',     // 1–3 句简洁中文导读：点出风格肌理、代表曲目、录音班底或时代位置
  source: 'https://...',      // 必填，可核对发行资料页（优先艺人官网 / 厂牌页 / MusicBrainz / Apple Music）
}
```

### 8 条合法泳道 (`branches`)
- `民谣与新音乐`
- `海岸与度假`
- `都会与律动`
- `融合与器乐`
- `歌谣与主流`
- `涩谷与独立`
- `网络再发现`
- `海外创作与转译`

### 标题呈现规则 (`src/titles.ts`)
- 若 `ja` 包含**日文汉字或平假名**（如 `風街ろまん`、`虹伝説`、`気まぐれ`），页面主标题显示 `ja`，副标题显示 `en`（及不同的 `zh`）。
- 若 `ja` 仅含**片假名或拉丁字母**（如 `タイムリー`、`AFTER 5 CLASH`），页面主标题显示 `en`，不强行显示中文翻译或片假名噪音。

---

## 3. 艺人节点（仅当主艺人或重要幕后人物尚未建档时补录）

先运行 `lookup-album.mjs` 或检索 `research/data/atlas-data.json` 确认艺人是否已有 `id`（注意很多艺人 `id` 是简称，例如 `tatsuro`、`onuki`、`takeuchi`、`arai-yumi`、`ohtaki`、`hosono`、`kadomatsu`、`hayashi`、`miki`、`sakamoto`、`takahashi`、`suzuki`、`matsutoya`）。

若确需新建艺人节点：
- `kind: 'artist'`
- `year` 为有记录的出道、组团或早期活动锚点年（须 `<=` 其所关联专辑的首发年）
- 同样需要 `zh` / `ja` / `en` / `aliases` / `branch` / `x` / `y` / `confidence` / `musicology_note` / `source`

---

## 4. 关系边规范 (`Edge`)

在 `expanded-catalog.ts` 中：
1. **主艺人边（必填）**：向 `artistAlbumPairs` 追加 `[artistId, albumId, albumYear, sourceUrl]`。
2. **幕后署名与谱系边（推荐补充 1–5 条已核实关联）**：向 `creditEdges` 追加对象，仅连接**已建档节点**（优先关联站内核心枢纽人物：制作、编曲、作曲、作词、贝斯、吉他、鼓等）。

### 15 种合法角色 (`roles`)
- 署名类（测试强制要求 `edge.year === album.year`）：
  `artist`（主艺人）、`lyrics`（作词）、`composition`（作曲）、`arrangement`（编曲）、`production`（制作）、`bass`（贝斯）、`guitar`（吉他）、`drums`（鼓）
- 谱系与事件类：
  `member`（团员，个人→团体）、`influence`（影响，测试要求 `edge.year <= target.year`）、`style`（风格关联）、`revival`（再发现）、`curation`（编选）、`inclusion`（选曲收录）、`adaptation`（翻唱与改编）

### 去重键
`[from, to, role, year]` 组合必须全局唯一，不可重复。

---

## 5. 渠道直达链接规范 (`src/data/listen-links.ts`)

```ts
'album-slug': {
  youtubeMusic: 'https://music.youtube.com/playlist?list=OLAK5uy_...',
  spotify: 'https://open.spotify.com/album/...',
  apple: 'https://music.apple.com/jp/album/...',
  appleJpOnly: true, // 仅当确认 Apple Music 仅日区可访问时添加
  discogs: 'https://www.discogs.com/master/...',
  note: '...',       // 仅在未上架主流流媒体等特殊情况添加简短说明
},
```

- **禁止**任何包含 `/search`、`?q=`、`?term=` 的检索页 URL。
- **宁缺毋滥**：未上架流媒体（或无法高置信度核实原版专辑页）的渠道直接省略。
- Discogs 优先填 `master` 页，其次填原版 `release` 页。

---

## 6. 必跑验收命令

每次新增或修改专辑后，按顺序执行以下三条命令并确认全部通过：

```sh
npm run refresh:data
npm run verify:data
npm test
```

- `npm run refresh:data`：重新导出 `research/data/atlas-data.json` 并核对深度等值。
- `npm run verify:data`：校验 UTF-8、唯一键、边端点、封面文件存在性、渠道链接合法性。
- `npm test`（`scripts/gate.mjs`）：运行全部单元测试、搜索基准、对比度检查、TypeScript 类型检查、构建 `dist/index.html` 与 `dist/online/` 及端到端门禁。
