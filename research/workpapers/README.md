# City Pop 图谱研究底稿

本目录保留 2026 年 12 月 3 日初版（136 张专辑基线）项目核查中，在当前应用之外仍有参考价值的工作记录。现行完整音乐数据（286 张专辑）以根目录的 `src/data/catalog.ts` 及它导入的目录为准，证据对象、收录规模和局限见 [RESEARCH_AUDIT.md](../../RESEARCH_AUDIT.md)。正文所说的工程路径均相对于仓库根目录。

## 唱片、传播与封套

| 工作记录 | 本次保留的增量材料 | 原底稿及使用方式 |
| --- | --- | --- |
| [49 张早期唱片工作表](music/early-49-release-worksheet.json) | 每张的首发年、日文或封面名、初始候选出处、现行节点出处，以及候选页是否留下可读文本。20 张的首选来源后来有调整。 | 据 `atlas-release-input.json`、`atlas-check-catalog.py`、`atlas-audit-cache/` 与现行节点逐项对照。43 张可对应保存过的原页面文本，其余 6 张在这批材料中没有对应文本。相同艺人目录可能覆盖多张唱片。`title_seen` 与 `year_seen_anywhere_on_page` 是字符串命中；最短行距用于定位。一页同时出现两者，也可能只是相邻作品的年份。工作表不包含网页正文。 |
| [Last.fm 观察底稿](music/lastfm-observations.json) | 34 项原始候选及当时页面显示的累计独立听众，附页面地址和本版是否采用。31 项进入独立的平台观察栏，3 项保留为未采用。 | 据 `lineage-lastfm-readings.json` 和 `lineage-lastfm.py`；收录与分档对照 `src/data/market-evidence.ts`。日期采用项目证据表登记的 2026-12-03。页面列出的轨数属于抓取当时的页面描述，空值表示没有读到轨数。 |
| [传播与选集页面索引](music/reception-capture-index.json) | 21 页当时保存的厂牌、编选人、采访、新闻稿和乐评的网页标题与 canonical URL，标明各页适合查什么。含印尼《Tanamur City》、Rainych 翻唱、The Weeknd 采样，以及欧美再版、选集。 | 据 `city-rx-*.html`。`same_url_in_current_source_fields` 只列当下使用相同地址的条目、关系或目录号；空列表可能表示版本页或网址不同。现行完整曲序在 `src/data/listening-index.ts`，事件语义在 `src/data/reception-catalog.ts` 等目录。 |
| [封套图源恢复索引](music/cover-recovery-index.json) | 在仓库已有的 136 个版本页以外，复原了 130 项当时工作记录中的图片地址或 Apple 版本查询入口。每项附原工作记录名和本地交付 JPEG 的 SHA-256。 | 据 `atlas-jackets/` 五组采集清单、选图脚本及逐产品元数据，另以 `lineage-for-you-edition/front.json` 和《Reflections》首版图辅助核对。图片 CDN 地址和页面版本均可变更。散列用于辨认交付文件；来源地址列出当时的取图线索。原始图片保存在工程 `ui/album-art/`，正式来源清单是该目录的 `sources.json`。 |

**平台数字的范围。** 统计对象是一张特定写法的 Last.fm 专辑页，页面可能自动归并别名，也可能为再版另设一页。原始数值没有按国家和听歌日期拆分。收录时分为不足 1 万、1 万至不足 10 万、至少 10 万。三项未采用的候选是 `hosono-house`、`another-summer`、`the-bay`。《The Bay》候选页当时只列一轨，Omega Tribe 候选没有报出轨数；未找到记录三项逐一裁决理由的独立备忘。若讨论销量或复兴年代，使用作品档案中的首发榜单、带日期的再版、评论或致敬发行。

**封套版本。** 《For You》恢复记录指向 1982 年原日本 LP，Air Records，RAL-8801。《Reflections》使用 1981 年 Toshiba EMI / Express 的 ETP-90058 原版无腰封正面，右上角可读盘号，并曾取带腰封的首版实物图比对；2018 年环球再版采用同一摄影。部分其余图版来自同专辑的数字或实体再版。原工作文件中有六项未能无歧义地重建最终取图地址，索引的 `release_page_only` 列出它们；其正式来源页和交付图片均随源码保存。[《For You》版次与图版](https://musicbrainz.org/release/a2f8424d-552b-4d0d-ba5a-aa43fac1fbc7/cover-art) · [《Reflections》原版](https://www.suruga-ya.jp/product/detail/252004010) · [带腰封的实物](https://lightnup-records.com/products/lnu0000002241) · [环球再版](https://www.universal-music.co.jp/terao-akira/products/upcy-40029/)

## 视觉研究

[摄影候选表](design/commons-candidates.json) 汇集湘南海岸、东京夜景和海岸公路三次 Wikimedia Commons 搜索。原底稿分别是 `atlas-coast-search-data.json`、`lineage-night-candidates.json` 和 `coast-road-research/api.json`。按文件描述页去重后共 104 项，每项保留文件题名、描述页、原尺寸和当时列出的摄影者与许可。作者或许可缺失时保留空值。这里登记的是筛选过程；将候选实际用于新设计前，应回到指定文件页确认该文件的授权与署名。

另外两份是当时保留下来的候选署名原稿。一份记录镰仓稻村崎的海岸照片，另一份记录三张角岛大桥公路照片。[稻村崎备选摄影说明](design/kamakura-alternative-credit.txt) · [角岛大桥备选摄影说明](design/tsunoshima-bridge-credit.txt)

**初版首页摄影（历史记录）。** 2026 年 12 月 3 日初版首页的海岸入口曾使用 663highland 的宫古岛与那霸前滨照片（`ui/daylight-coast.jpg`，CC BY 2.5），夜色入口曾使用 Insightwm 的东京日本桥照片（`ui/tokyo-night.jpg`，CC BY-SA 4.0）；更早期也曾采用镰仓夕照或两张原版唱片封面作为双入口。现行版本（2026-12-09）已改用 `ui/scene-art/day-coast.jpg`（逗子海滨）与 `ui/scene-art/night-tokyo.jpg`（东京湾彩虹大桥）作为日/夜主题顶部淡出实景底图，历次变更详见 [ITERATION_LOG.md](../../ITERATION_LOG.md) 与 [图像原稿索引](../artwork/README.md)。[宫古岛原图](https://commons.wikimedia.org/wiki/File:Yonahamaehama_Miyakojima_Okinawa_Japan02bs3s4592.jpg) · [日本桥原图](https://commons.wikimedia.org/wiki/File:Traffic_in_Nihonbashi_at_Night.jpg)

**编辑设计参考。** 《POPEYE》第 914 期用于研究双页插画的左右呼应，Art Platform Japan 藏品页用于研究题名、时间和作者的层次，Light in the Attic 的唱片页用于研究选曲列表。Smithsonian Folkways 是曲序与延伸说明的参考，W3C 提供对话框交互依据。相应设计决定和网页链接已写入 [ITERATION_LOG.md](../../ITERATION_LOG.md)（早期参考站点截图已清理，保留原链接供回查）。[POPEYE](https://popeyemagazine.jp/post-161614/) · [Art Platform Japan](https://artplatform.go.jp/ja/collections/W762914) · [Pacific Breeze](https://lightintheattic.net/products/pacific-breeze-japanese-city-pop-aor-boogie-1976-1986) · [Smithsonian Folkways](https://folkways.si.edu/classic-folk-music-from-folkways-recordings/american-folk/music/album/smithsonian) · [W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

## 记录边界说明

- 历史核查过程中的临时抓取缓存和一次性修正脚本未随本仓库保存；可复核的字段、URL 与原工作文件名均已归档在本目录表格中。
- 应用的构建、测试与数据更新以仓库根目录自身的脚本为准，详见 [README.md](../../README.md) 与 [DATA_DICTIONARY.md](../data/DATA_DICTIONARY.md)。
