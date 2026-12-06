# FM TOKYO · City Pop 黑胶档案与声音图谱

交互式日本 City Pop 与 AOR 音乐谱系档案，音乐与传播年表收录至 2025 年。纯原生 TypeScript + DOM / SVG 实现，零外部运行时依赖，支持离线单文件阅读与拆分资源静态托管。

## 快速开始

### 环境要求

- **Node.js 24+**、**npm** 与命令行可用的 **`tar`**（仓库内自带离线 TypeScript 5.9.3 编译器及校验值，无需联网安装 npm 包）。
- 运行完整浏览器端到端测试另需 Chrome、Chromium 或 Edge（Windows / macOS 自动探测，也可通过环境变量 `CHROMIUM` 指定路径）。

### 构建与本地预览

```sh
npm --offline run build
npm run preview -- --host 127.0.0.1 --port 3000
```

启动后访问 <http://127.0.0.1:3000/>（按 `Ctrl+C` 停止）。如果只是离线浏览，构建后直接用浏览器打开 `dist/index.html` 即可——该文件内嵌全部交互脚本、样式、离线字体、两张首页实景照片及 202 张专辑封面。

### 全量测试与数据校验

```sh
npm --offline test
npm run verify:data
```

修改 `src/data/` 下的图谱数据后，可运行 `npm run refresh:data` 同步更新 `research/data/atlas-data.json`。

## 静态托管部署

运行 `npm --offline run build` 会同时生成两种产物：

- **`dist/online/`（推荐用于静态托管）**：拆分 HTML、带内容哈希的 CSS / JS / 字体、响应式 WebP 首页照片与按需加载的 202 张专辑封面，并为 HTML / CSS / JS 预生成 `.br` 与 `.gz` 压缩文件。资源均使用相对路径（`assets/...`），将 `dist/online/` **目录内的内容**部署到网站根目录或任意子路径（如 GitHub Pages、Cloudflare Pages、Vercel、Netlify）均可直接运行。
- **`dist/index.html`（单文件离线版）**：独立可分发的完整单页 HTML，无需服务端配合。

## 目录索引

| 工作内容 | 对应位置 |
| --- | --- |
| 核查收录范围、已有更正、尚缺资料的唱片 | [研究核查记录](RESEARCH_AUDIT.md) |
| 了解历次视觉、交互与性能优化记录 | [迭代日志](ITERATION_LOG.md) · [网页设计参考](research/design-references/README.md) |
| 批量分析条目、关系、选集曲目或接入其他工具 | [数据字典](research/data/DATA_DICTIONARY.md) · [完整 JSON](research/data/atlas-data.json) |
| 回查研究底稿、图像原稿和核查线索 | [研究底稿索引](research/workpapers/README.md) · [图像原稿索引](research/artwork/README.md) |
| 修改唱片、人物、署名、选集和出处 | [图谱数据入口](src/data/catalog.ts) · [核心唱片库](src/data/citypop-core.ts) · [字段与关系定义](src/data/model.ts) · [选集目录](src/data/listening-index.ts) |
| 调整唱片库、杂志专题、档案抽屉与图谱交互 | [页面模板](ui/index.html) · [主样式](ui/style.css) · [档案样式](ui/detail.css) · [交互入口](src/app.ts) · [专题策划](src/trails.ts) |
| 更新封面、署名、摄影或离线字体 | [202 张封面](ui/album-art/) · [封面出处索引](ui/album-art/sources.json) · [在线版响应用图](ui/web-images/) · [字体与许可](ui/fonts/) |

## 数据规模与界面结构

- **当前规模**：202 张专辑、127 位艺人或团体、21 个流派参照、20 项传播事件和 640 条关系；10 张指定版本的选集合计 143 个曲目位置；5 篇杂志化专题策划（共 36 站导听）。
- **收录口径**：保留逐曲署名与出处，分别记录发行期商绩与跨世代传播回流；英文与日文专辑均保留官方原题，不作生硬中译。坐标、类型归属和关联权重包含编者判断，缺少证据的指标在图中标为「资料不足」。
- **四大主栏目**：
  - **唱片库**：支持「海岸日景 / 东京夜色」主题切换、经典封面墙与目录索引表视图、黄金核心 / 日间 / 夜间 / 曲风筛选，点击展开顶层黑胶档案抽屉并支持双唱片并排对照。
  - **专题策划**：5 篇带导读长文、引语、档案卡与代表曲目的杂志化导听专题，可一键联动跳转至完整黑胶档案或声音图谱。
  - **声音图谱**：提供「听感地图」「幕后关系」「音乐年表」「唱片流传」四重视角，支持导览样本与全库切换、圈选与 2000×1064 离线快照导出。
  - **精选合辑**：完整收录 10 张代表性实体合辑与选集曲目索引。

## 素材署名与版权说明

- **首页摄影**：宫古岛与那霸前滨摄影由 663highland 拍摄（CC BY 2.5）；东京日本桥昭和通夜景由 Insightwm 拍摄（CC BY-SA 4.0），两图经缩放与裁切，页脚保留完整署名与许可链接。
- **内置字体**：Plus Jakarta Sans、Newsreader、Shippori Mincho、Noto Serif SC、IBM Plex Mono 均采用 SIL Open Font License 1.1，许可全文存放在 [ui/fonts/](ui/fonts/)。
- **离线编译器**：TypeScript 5.9.3 许可位于 [vendor/TYPESCRIPT-LICENSE.txt](vendor/TYPESCRIPT-LICENSE.txt)。
- **唱片封面**：`ui/album-art/` 与 `research/artwork/album-covers/` 中的专辑封面图版著作权归属各自权利人，来源页见 [ui/album-art/sources.json](ui/album-art/sources.json)。如对外公开托管，请自行留意商业封面图版的使用边界。
