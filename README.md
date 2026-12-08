# City Pop 唱片档案 · 1970–2024 日本都市流行唱片与幕后谱系

交互式日本 City Pop 与 AOR 唱片目录、专题导读及幕后谱系图谱，时间跨度涵盖 1970 年代民谣与新音乐前史、1976—1988 年黄金期录音以及 1990 年代后的再发现。纯原生 TypeScript + DOM / SVG 实现，零外部运行时依赖，支持单文件离线浏览与拆分资源静态部署。

## 快速开始

### 环境要求

- **Node.js 24+**、**npm** 与命令行可用的 **`tar`**（仓库内自带离线 TypeScript 5.9.3 编译器及校验值，无需联网安装 npm 包）。
- 运行完整浏览器端到端测试另需 Chrome、Chromium 或 Edge（Windows / macOS 自动探测，也可通过环境变量 `CHROMIUM` 指定路径）。

### 构建与本地预览

```sh
npm --offline run build
npm run preview -- --host 127.0.0.1 --port 3000
```

启动后访问 <http://127.0.0.1:3000/>（按 `Ctrl+C` 停止）。如果只是离线浏览，构建后直接用浏览器打开 `dist/index.html` 即可——该文件内嵌全部交互脚本、样式、本地 SIL OFL 子集字体及 202 张专辑封面。

### 全量测试与数据校验

```sh
npm --offline test
npm run verify:data
```

修改 `src/data/` 下的图谱数据后，可运行 `npm run refresh:data` 同步更新 `research/data/atlas-data.json`。若修改了界面标题、专题正文或目录中日文字形，应在 `npm run refresh:data` 后重新运行字体子集生成脚本更新 `ui/fonts/*.woff2` 与 `ui/fonts/title-fonts.css`，再执行 `npm --offline run build`。

## 静态托管部署

运行 `npm --offline run build` 会同时生成两种产物：

- **`dist/online/`（推荐用于静态托管）**：拆分 HTML、带内容哈希的 CSS / JS / 字体与按需加载的 202 张专辑封面，并为 HTML / CSS / JS 预生成 `.br` 与 `.gz` 压缩文件。资源均使用相对路径（`assets/...`），将 `dist/online/` **目录内的内容**部署到网站根目录或任意子路径（如 GitHub Pages、Cloudflare Pages、Vercel、Netlify）均可直接运行。
- **`dist/index.html`（单文件离线版）**：独立可分发的完整单页 HTML，无需服务端配合。

## 目录索引

| 工作内容 | 对应位置 |
| --- | --- |
| 核查收录范围、已有更正、尚缺资料的唱片 | [研究核查记录](RESEARCH_AUDIT.md) |
| 了解历次视觉、交互与性能优化记录 | [迭代日志](ITERATION_LOG.md) · [网页设计参考](research/design-references/README.md) |
| 批量分析条目、关系、选集曲目或接入其他工具 | [数据字典](research/data/DATA_DICTIONARY.md) · [完整 JSON](research/data/atlas-data.json) |
| 回查研究底稿、图像原稿和核查线索 | [研究底稿索引](research/workpapers/README.md) · [图像原稿索引](research/artwork/README.md) |
| 修改唱片、人物、署名、选集和出处 | [图谱数据入口](src/data/catalog.ts) · [核心唱片库](src/data/citypop-core.ts) · [字段与关系定义](src/data/model.ts) · [选集目录](src/data/listening-index.ts) |
| 调整唱片库、专题导读、档案抽屉与图谱交互 | [页面模板](ui/index.html) · [主样式](ui/style.css) · [档案样式](ui/detail.css) · [交互入口](src/app.ts) · [专题导读](src/trails.ts) |
| 更新封面或离线字体 | [202 张封面](ui/album-art/) · [封面出处索引](ui/album-art/sources.json) · [字体与许可](ui/fonts/) |

## 数据规模与界面结构

- **当前规模**：202 张专辑、127 位音乐人或组合、21 种风格参照、20 项传播事件和逾 600 条谱系关系；10 张代表性实体合辑合计 143 个曲目位置；5 篇专题导读（共 36 项选录）。
- **收录体例**：保留逐曲署名与出处，分别记录日本初版发行期反响与跨世代传播回流；英文与日文专辑均保留官方原题，不作生硬中译。听感坐标与风格归属为编者判断，缺少可比记录的指标在图中标为「资料不足」。
- **五大主频道**：
  - **精选**：焦点唱片大封套展陈、代表唱片货架、日间海岸（画廊白）与午夜都会（纯黑展带）双面切片，以及专题与馆藏入口。
  - **全部唱片**：202 张 1:1 专辑封面墙与目录表视图，支持按五个历史时期、日/夜氛围、六大曲风与八大脉络组合筛选。
  - **编年史**：1970—2025 年五阶段图文纵览，串联各时代封面货架、核心人物与 20 项跨国传播事件。
  - **风格与人物**：八大音乐脉络封面拼贴馆、21 种参考流派索引，以及 127 位音乐人与东京核心录音室幕后班底名录。
  - **专题与选集**：5 篇纵向深读专题与 10 辑海外／日本本土经典合辑曲目索引（支持实时曲目与艺人检索）。
- **侧边抽屉与双碟对照**：任意封面均支持对称缩放飞入／飞回侧边档案抽屉，内置流媒体检索、音乐人收录专辑封套墙、幕后署名台账、延伸聆听推荐与两份档案谱系对照。

## 素材署名与版权说明

- **内置字体**：Plus Jakarta Sans、Newsreader、Shippori Mincho、Noto Serif SC、IBM Plex Mono 均采用 SIL Open Font License 1.1，许可全文存放在 [ui/fonts/](ui/fonts/)。
- **离线编译器**：TypeScript 5.9.3 许可位于 [vendor/TYPESCRIPT-LICENSE.txt](vendor/TYPESCRIPT-LICENSE.txt)。
- **唱片封面**：`ui/album-art/` 与 `research/artwork/album-covers/` 中的专辑封面图版著作权归属各自权利人，来源页见 [ui/album-art/sources.json](ui/album-art/sources.json)。如对外公开托管，请自行留意商业封面图版的使用边界。
