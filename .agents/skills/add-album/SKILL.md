---
name: add-album
description: Research, verify, and add a new City Pop / AOR album (with artist check, liner credits, 1:1 cover artwork, direct streaming/Discogs links, and full gate verification) into the City Pop Lineage Atlas repository. Use when the user asks to add an album, expand the album catalog, or import a record into this project.
---

# 新增唱片入库工作流 (`add-album`)

为「City Pop 唱片档案」规范地调研、核对并入库一张（或一批）新专辑，确保史料口径、图谱关联、1:1 本地封面、精确渠道直达链接与全量门禁测试一次通过。

## 开始前必读

1. 先读取 `references/schema-guide.md`，核对字段约束、8 条泳道、15 种关系角色、封面规格与禁止搜索链接的硬性规则。
2. 全程坚持**宁缺毋滥**：无法核实的商业成绩、幕后署名或未上架的流媒体渠道必须留空或标为 `unknown`，严禁编造或拼接搜索链接。

## 标准步骤

### 第 1 步：查重与预检索（运行内置脚本）

先执行配套脚本查询仓库现状（是否已收录、艺人及常见幕后人物是否已建档）并拉取公开元数据、精确渠道链接与封面候选：

```sh
node .agents/skills/add-album/scripts/lookup-album.mjs --artist "<艺人名>" --album "<专辑名>" [--year <年份>]
```

脚本会返回：
- **仓库查重结果**：是否已有同名/近似专辑节点
- **已建档人物候选**：主艺人及可匹配的站内已有 `id`
- **候选发行元数据**：MusicBrainz Release-Group / Release 信息（首发年、曲目、幕后署名、厂牌目录）
- **精确渠道直达链接**：Apple Music（含是否仅日区）、YouTube Music（官方 `OLAK5uy_` 专辑播放列表）、Spotify（精确 `/album/`）、Discogs（优先 `/master/`，其次 `/release/`）
- **封面图源**：高分辨率封面下载 URL 与可核对的来源页

### 第 2 步：补充核验史料与幕后关联

结合脚本输出及联网检索（优先官网、厂牌目录页、`kiokunokiroku.jp`、MusicBrainz、Discogs 实体内页记录）核实：
1. **日本初版首发年份**（警惕 CD 再版 / Remaster 标出的晚近日期）。
2. **官方原题与多语字段**：按 `src/titles.ts` 规则确定 `zh` / `ja` / `en` / `aliases`。
3. **可关联的幕后制作班底**：对照仓库现有 139+ 位音乐人（`research/data/atlas-data.json` 中 `kind === 'artist'`），识别该专辑的制作、编曲、作曲、作词、贝斯、吉他、鼓手等确切署名及出处 URL。
4. **市场成绩与再发现依据**：有可核对文献则记录 `commercial` / `commercial_source` / `revival_basis` / `market_source` / `market_note`；无确切整碟记录则保持 `commercial: 'unknown'`、`market_note: missingMarketNote`；`revival` 固定为 `'unknown'`。

### 第 3 步：核对无误后写入仓库 4 处资产

1. **专辑与关系 (`src/data/expanded-catalog.ts`)**
   - 若主艺人尚未建档，先在 `newArtists` 中补充艺人节点（`year` 须 `<=` 专辑首发年）。
   - 在 `u` 对象中登记权威出处 URL，在 `newAlbums` 中写入专辑节点。
   - 在 `artistAlbumPairs` 中追加 `[artistId, albumId, albumYear, sourceUrl]`。
   - 在 `creditEdges` 中追加已核实的幕后署名与谱系关联边（署名边 `year` 必须严格等于 `album.year`，`influence` 边 `year <= target.year`）。
2. **本地 1:1 专辑封面 (`ui/album-art/<id>.jpg` + `ui/album-art/sources.json`)**
   - 下载原版封面并裁剪/缩放为 `350×350`–`360×360` JPG（体积控制在 15–50 KB），保存为 `ui/album-art/<id>.jpg`。
   - 按键名字母序在 `ui/album-art/sources.json` 中写入 `"<id>": "<可核对封面来源页URL>"`。
3. **精确渠道直达链接 (`src/data/listen-links.ts`)**
   - 按 `albumId` 写入已核实的 `youtubeMusic`、`spotify`、`apple`（及 `appleJpOnly`）、`discogs`、`note`。
   - 仅保留精确专辑页；未上架流媒体的渠道直接省略，**绝不填入任何 `/search` 或 `?q=` 链接**。

### 第 4 步：刷新快照与跑通全量门禁

按顺序执行：

```sh
npm run refresh:data
npm run verify:data
npm test
```

全部通过后，向用户汇报：
- 新增的专辑 `id`、首发年、泳道、关联了哪些已建档音乐人（或新建了哪些艺人）
- 已接入的精确渠道直达链接（哪些平台有、哪些平台未上架）
- 封面来源与测试门禁结果
