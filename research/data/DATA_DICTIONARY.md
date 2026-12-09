# City Pop 与 AOR 图谱数据字典

`atlas-data.json` 是当前应用正式目录的 UTF-8 快照（对应提交 `c2018f4`，最近核对日期 2026-12-09）。研究年表止于 2025 年，Last.fm 专辑页观察日期为 2026-12-03。跨环境编辑请从项目的 `src/data/` TypeScript 原件入手，再运行 `npm run refresh:data` 生成 JSON。历史候选底稿用于追查线索，采纳状态以正式目录和核查记录 `RESEARCH_AUDIT.md` 为准。

## 数据入口

| JSON 字段 | 内容 | 项目内编辑源或依据 |
| --- | --- | --- |
| `nodes` | 466 个节点，含 139 个艺人、团体与幕后人物，286 张专辑，21 个流派参照，20 项传播事件 | `src/data/catalog.ts` 汇集的 12 组领域模块（含 `citypop-core.ts` 与 `expanded-catalog.ts`） |
| `edges` | 752 条有方向、年份、角色及权重的关系 | 同上 |
| `editions` | 10 个具体选集版本、143 条按曲序排列的录音署名；同曲在不同版本出现时各占一个位置 | `src/data/listening-index.ts` |
| `editionLinks` | 以厂牌目录号索引选集对应的图谱事件与逐曲艺人档案链接 | `src/directory.ts` 的逐曲艺人匹配结果与 `research/data/verify.mjs` 的事件来源关联 |
| `audienceEvidence` | 31 条有观测日期的专辑平台样本，同时出现在对应节点的 `platform_audience` | `src/data/market-evidence.ts` |
| `albumArt` | 286 张专辑的封面项目相对路径与图源页 | `ui/album-art/sources.json` 与同目录 JPG |
| `guides` | 四种分析视图的精选节点、默认选择、标题 | `src/guide.ts` |
| `vocabulary` | 8 条泳道、15 种关系角色、市场分档、传播证据标签、缺测说明 | `src/data/model.ts` |
| `serialization` | 快照版本以及原对象显式含有 `undefined` 的 88 个 JSON Pointer 路径 | 可用随附脚本恢复 JavaScript 对象 |

除上述快照字段外，应用界面另在构建期读取三组独立图像资源清单：10 张实体合辑封面（`ui/edition-art/sources.json`）、11 张专题历史器物配图（`ui/editorial-art/sources.json`）及 2 张日/夜实景底图（`ui/scene-art/`）。

## 节点、关系与证据

- `id` 是稳定标识。关系、封面和精选引用都按它连接。`kind` 取 `artist`、`album`、`genre` 或 `event`。`zh`、`ja`、`en` 及 `aliases` 保存多语名称和检索词。别名有时收录关联曲目，合并同一人物时须另查身份。
- `year` 对专辑是发行年，对事件是发生年，对艺人和流派是入谱锚点，可能指组团、首项活动、参照录音或一个历史时期。细节见 `musicology_note`。本版专辑覆盖 1971–2024，事件覆盖 1987–2025，最早的流派参照年份为 1930。
- `branch` 是时间轴泳道。`x` 从 −100 的欧美律动根源到 +100 的日本本土歌谣根源，`y` 从 −100 的都市楼群意象到 +100 的度假海滨意象。坐标表达编者对具体录音或阶段的听感，可结合 `musicology_note` 理解。`event` 的零坐标是数据占位，绘制听感图时排除事件。`hub` 表示录入的幕后枢纽标记。
- `edges[].from` 和 `to` 给出有向端点。同一对节点可以通过不同角色或年份相连，保留 `from`、`to`、`role`、`year` 四项才能区分这些关系。成员边由个人指向团体，主艺人边由音乐人指向唱片，风格边通常由参照风格指向个案。风格相近仅说明可以比较，具体师承、改编或合作要读对应角色和依据。
- 节点与关系均有 `confidence`、`musicology_note` 和 `source`。`verified` 对应有文献支持的具体事实，`consensus` 表示通行判断，`debatable` 保留争议。关系 `weight` 取 (0, 1]，描述解释力度。日期、曲目署名、发行记录可以查证，坐标及权重属于编辑判断。资料页和单条关系可分别引用不同来源。

## 发行成绩与传播

| 字段 | 如何使用 |
| --- | --- |
| `commercial`、`commercial_source` | 日本发行期成绩的量级及其出处；当前 97 张专辑有可分档记录。榜位、首发销量与多年累计的时间窗口写在 `market_note` 中。 |
| `revival` | 专辑全球回流热度量级。当前 286 张均为 `unknown`，分析时作缺证处理。 |
| `revival_basis`、`market_source` | 当前 91 张有整碟再发行、收藏、评论重听或致敬的可归类材料。传播规模须有另行计量的支持。 |
| `market_note` | 保存对应专辑可查到的对象、时期、证据局限和缺测原因。单曲、艺人和整张唱片分别核对。 |
| `platform_audience` | 指定 Last.fm 专辑页在 `observed_on` 当日的累计独立听众。分档 `limited` 为不足 1 万，`medium` 为 1 万至不足 10 万，`high` 为至少 10 万。各国、各年份与同名不同版本的统计口径需另行核对。 |

## 版本、曲序和封面

`editions[].catalog` 保存厂牌原目录号，包括空格和复合编号。`name`、`year`、`label`、`source` 标定具体版本；另有 `trackSource` 时，它提供补核曲序的材料。`tracks` 每项严格保留为 `[发行目录上的艺人署名, 曲名]`；数组下标加一即该版本曲序。`editionLinks[catalog].eventId` 指向该选集的事件，`performerIds` 与曲序一一对齐，保留联名。当前 46 个曲位有至少一个可点击艺人档案；空数组表示此次应用匹配未建立链接，原始署名仍在 `tracks` 中。

`albumArt[albumId].image` 从项目根目录定位 `ui/album-art/<id>.jpg`，`source` 为可核对的封面页面。有些图片来自同专辑再版。图像二进制随项目资源保存。节点、关系、版本、平台记录与封面中的 `source` 等出处字段共涉及 539 个不同 URL。此次导出核对引用结构并保留原链接；各站点的内容核查范围详见 `RESEARCH_AUDIT.md`。

## 校验与再生成

用 Node.js 24 或更新版本，在仓库根目录可直接执行：

```sh
npm run verify:data
npm run refresh:data
```

或在本目录执行：

```sh
node verify.mjs
node verify.mjs ../..
```

第一条检查 UTF-8、唯一标识、关系端点、版本和逐曲链接、封面映射及精选引用。第二条另从实际应用加载同一批模块，恢复显式缺省字段并作深度等值比较，同时核对所有封面文件存在。需要用修改后的项目刷新快照时运行 `npm run refresh:data`（或在本目录运行 `node verify.mjs ../.. --refresh`），它会替换同目录的 `atlas-data.json`。从其他语言读取时，可将可选属性的缺省视为未填写。精确重建 JavaScript 对象时可依照 `serialization.undefinedPaths` 恢复原先显式定义的缺省属性。
