# City Pop 唱片档案 · 1970–2024 日本都市流行唱片与幕后谱系

面向日本 City Pop 与西海岸 AOR 唱片的交互式档案库、杂志专题与经典合辑索引，时间跨度涵盖 1970 年代民谣与新音乐前史、1976—1988 年黄金期录音以及 1990 年代后的跨国再发现。纯原生 TypeScript + HTML / CSS / DOM 实现，零外部运行时依赖，支持单文件离线浏览与拆分资源静态部署。

## 快速开始

### 环境要求

- **Node.js 24+**、**npm** 与命令行可用的 **`tar`**（仓库内自带离线 TypeScript 5.9.3 编译器及 SHA-512 校验值，无需联网安装 npm 包）。
- 运行完整浏览器端到端测试另需 Chrome、Chromium 或 Edge（Windows / macOS 自动探测，也可通过环境变量 `CHROMIUM` 指定路径）。

### 构建与本地预览

```sh
npm --offline run build
npm run preview
```

启动后访问 <http://localhost:3000/>（按 `Ctrl+C` 停止；如需自定义监听地址或端口，可运行 `node scripts/serve.mjs --host 127.0.0.1 --port 3000`）。如果只是离线浏览，构建后直接用浏览器打开 `dist/index.html` 即可——该文件内嵌全部交互脚本、样式、本地 SIL OFL 子集字体、321 张专辑封面、4 张焦点大图、10 张合辑封面、15 张专题配图及 2 张日/夜实景底图。

### 全量测试与数据校验

```sh
npm --offline test
npm run verify:data
```

修改 `src/data/` 下的图谱数据后，可运行 `npm run refresh:data` 同步更新 `research/data/atlas-data.json`。若修改了界面标题、专题正文或目录中日文字形，应在 `npm run refresh:data` 后运行 `npm run build:fonts`（调用 `scripts/build-fonts.py`）更新 `ui/fonts/*.woff2` 与 `ui/fonts/title-fonts.css`，再执行 `npm --offline run build`。

专辑渠道维护见 `src/data/listen-links.ts`。`npm run refresh:links` 从在线目录补查缺失链接，保留现有链接和带备注的条目；核对新增链接的艺人与版本后运行 `npm run refresh:data`。

## 静态托管部署

运行 `npm --offline run build` 会同时生成两种产物：

- **`dist/online/`（推荐用于静态托管）**：拆分 HTML、带内容哈希的 CSS / JS / 字体、日/夜实景底图与按需加载的 321 张专辑封面、4 张焦点大图、10 张合辑封面及 15 张专题配图，并为 HTML / CSS / JS 预生成 `.br` 与 `.gz` 压缩文件。资源均使用相对路径（`assets/...`），将 `dist/online/` **目录内的内容**部署到网站根目录或任意子路径（如 GitHub Pages、Cloudflare Pages、Vercel、Netlify）均可直接运行。
- **`dist/index.html`（单文件离线版）**：独立可分发的完整单页 HTML，无需服务端配合。

## 目录索引

| 工作内容 | 对应位置 |
| --- | --- |
| 核查收录范围、已有更正、尚缺资料的唱片 | [研究核查记录](RESEARCH_AUDIT.md) |
| 了解历次视觉、交互与性能优化记录 | [迭代日志](ITERATION_LOG.md) |
| 批量分析条目、关系、选集曲目或接入其他工具 | [数据字典](research/data/DATA_DICTIONARY.md) · [完整 JSON](research/data/atlas-data.json) |
| 回查研究底稿、图像原稿和核查线索 | [研究底稿索引](research/workpapers/README.md) · [图像原稿索引](research/artwork/README.md) |
| 修改唱片、人物、署名、选集和出处 | [图谱数据入口](src/data/catalog.ts) · [核心唱片库](src/data/citypop-core.ts) · [扩展唱片库](src/data/expanded-catalog.ts) · [字段与关系定义](src/data/model.ts) · [选集目录](src/data/listening-index.ts) |
| 调整页面结构、专题导读与抽屉交互 | [页面模板](ui/index.html) · [主样式](ui/style.css) · [档案样式](ui/detail.css) · [交互入口](src/app.ts) · [页面视图模块](src/ui/) · [专题导读](src/trails.ts) |
| 更新封面、专题配图、实景底图或离线字体 | [专辑封面](ui/album-art/) · [焦点大图](ui/spotlight-art/) · [10 张合辑封面](ui/edition-art/) · [15 张专题配图](ui/editorial-art/) · [日/夜实景底图](ui/scene-art/) · [字体与许可](ui/fonts/) |

## 数据规模与界面结构

- **当前规模**：**321 张专辑**、**152 位音乐人或组合**、**21 种风格参照**、**20 项传播事件**和 **894 条谱系关系**；**10 张代表性实体合辑**合计 **143 个曲目位置**（其中 46 条可直达已建档艺人）；**7 篇杂志专题文章**（共 **45 张完全不重复的代表唱片**与 **11 张历史器物／影像配图**）。
- **收录体例**：保留逐曲署名与出处，分别记录日本初版发行期反响与跨世代传播回流；英文与日文专辑均保留官方原题，不作生硬中译；不采用晚近衍生的「日间派 / 夜间派」硬二分，而是回归 1970—80 年代真实的「西海岸 AOR」与「都会歌谣」音乐谱系。听感坐标与风格归属为编者判断，缺少可比记录的指标在档案中标为「资料不足」。
- **四大主频道**：
  - **精选**：4 张独立的 920px 高清焦点封面、代表唱片货架、[音乐人特写](src/ui/feature.ts)、`西海岸 AOR` 与 `都会歌谣` 双栏及专题导读。轮播间隔 10 秒，悬停时暂停，手选后停留，开启减少动态效果时默认停止。日本初版 LP 厂牌与编号可在档案内查看。
  - **唱片目录**：1:1 封面墙，支持画廊和紧凑唱片架两档密度、年代筛选与三种排序（精选顺序 / 发行年 · 从早到晚 / 发行年 · 从晚到早）。按年份排序显示分年索引，滚动后可查看当前位置并返回顶部。
  - **专题文章**（`#page=editorial`）：7 篇杂志排版长文、章节小标与 11 张历史器物配图。
  - **经典合辑**（`#page=editions`）：左侧 10 辑封面货架 + 右侧粘性曲目台，支持实时曲目与艺人检索。兼容原 `#page=editorial&etab=editions` 链接。
- **侧边档案抽屉与日/夜主题**：任意封面均支持对称缩放飞入／飞回侧边档案抽屉，提供已核实的流媒体与 Discogs 专辑直达链接、音乐人收录专辑封套墙、幕后署名台账、听感坐标（欧美律动 ↔ 日本歌谣 / 都市楼群意象 ↔ 度假海滨意象）与延伸聆听推荐。全站支持日间画廊棉石白与夜间东京湾深靛主题无闪平滑切换，配磨砂顶栏与双层预解码顶部实景淡出底图（日间逗子海滨／夜间东京湾彩虹大桥），所有配色组合满足 WCAG AA 对比度（最低 `5.22:1`）。

## 素材署名与版权说明

- **内置字体**：Plus Jakarta Sans、Newsreader、Shippori Mincho、Noto Serif SC、IBM Plex Mono 均采用 SIL Open Font License 1.1，许可全文存放在 [ui/fonts/](ui/fonts/)。
- **离线编译器**：TypeScript 5.9.3 许可位于 [vendor/TYPESCRIPT-LICENSE.txt](vendor/TYPESCRIPT-LICENSE.txt)。
- **唱片封面与配图**：`ui/album-art/`、`ui/edition-art/`、`ui/editorial-art/`、`ui/scene-art/` 与 `research/artwork/` 中的图版著作权归属各自权利人或原摄影作者，来源页见各自的 `sources.json` 及 [图像原稿索引](research/artwork/README.md)。如对外公开托管，请自行留意商业封面图版的使用边界。
