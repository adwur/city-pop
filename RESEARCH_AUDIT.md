# City Pop 图谱的收录范围与核查记录

## 2026 年 12 月 9 日目录扩展说明

本版在 2026 年 12 月 3 日初版核查基线之上，先后通过核心唱片库（`src/data/citypop-core.ts`）与扩展唱片库（`src/data/expanded-catalog.ts`）扩充至 **286 张专辑、139 位艺人或团体、21 个流派参照、20 项传播事件、752 条关系**；其中 97 张专辑记录了日本发行期商绩量级与说明，91 张记录了整碟再发现依据类型，31 张保留 Last.fm 独立平台观察样表。十张代表性实体合辑维持 **143 条** 曲目分母，随着艺人库扩充，现已有 **46 条** 曲目可直接点击跳转至已建档演出者档案。

全库及封面共引用 **539 个**不重复出处 URL，可通过 `npm run verify:data` 验证结构完整性、深度等值与 286 张专辑封面文件存在性。此外，页面新增 7 篇杂志专题（共 45 张零重复唱片与 11 张历史器物／影像配图，出处见 `ui/editorial-art/sources.json`）以及 10 张实体合辑封面（出处见 `ui/edition-art/sources.json`）。类型分类撤销了晚近衍生的「日间派 / 夜间派」硬二分，首页与专题口径均以 1970—80 年代真实的「西海岸 AOR」与「都会歌谣」谱系为轴。

---

## 2026 年 12 月 3 日初版核查记录

初版核查日期为 2026 年 12 月 3 日。图谱的音乐与传播年表截至 2025 年。首发年、原版署名和有日期的发行事件可以查证。风格、曲目代表性和听感位置需要解释，尤其是回溯到七十年代的分类。加藤贤的类型史研究讨论了媒体用语、唱片指南和 DJ 如何先后改变 City Pop 的边界。[大阪大学学术库](https://ir.library.osaka-u.ac.jp/repo/ouka/all/98477/)

初版基线共 **136 张专辑、102 位艺人或团体、21 个流派参照、17 项传播事件、496 条关系**。136 张中，有 13 张找到日本发行期商绩依据，7 张找到能归类的整碟再发现材料，其中 2 张两项兼有。其余空白仍可点击查看。

## 可以核对到什么程度

- **原有的 49 张唱片**逐张核对了首发年、主艺人，以及原数据中 38 条附加署名涉及哪张唱片、哪一首曲子和哪个角色。重要案例用独立材料复核。部分乐手资料仍依赖唱片数据库转录，没有逐项核对原版内页。
- **新增档案**按艺人、唱片与事件分别给出出处。唱片目录优先用艺人或厂牌版本页，制作关系优先用具体曲目的原署名和当事人访谈。碰到同年不同日期的记载时仅保留年份。八条时间泳道既有前史、主流和相邻流派，也有海外创作与改编。
- **类型与听感**按编者选择的具体录音定位。资料卡引用一张专辑的封套或厂牌页面，可以证明发行和署名。地图上的坐标、风格关系和连线粗细则是解释，不能从封套读出。一个点也无法代表一位音乐人一生的作品。
- **商绩与再发现**按对象和时期分别记录。发行时榜位、首年销量和多年累计在档案内写明。矩阵纵向按海外再版、收藏记录、专辑评论与重听、整碟致敬等证据类型分行。再版可以证明发行行为，缺少销量时不能衡量多少听众买过或听过。31 个 Last.fm 专辑页面的累计独立听众另行展示。平台没有拆分听众国家及收听年份。问卷、单曲数据和拥有唱片的零售店数均不足以推断一整张专辑的全球听众量。[Sommet 与 Katō 的海外听众问卷报告](https://fredi.hepvs.ch/documents/309133/files/2021_sommet-kato_japanese_city_pop_abroad.pdf)

## 会改变读图结论的更正

| 作品或案例 | 核查结果 |
| --- | --- |
| 大贯妙子《Sunshower》 | 《都会》由细野晴臣弹贝斯，《Summer Connection》由后藤次利弹贝斯。官网逐曲列乐手，两人的名字不能互换。[逐曲署名](https://onukitaeko.jp/project/sunshower/) |
| 松原美纪《Pocket Park》 | 日本原版专辑为 1980 年，目录记载榜位第 13。2020 年末登上 Spotify 全球病毒传播榜的是 1979 年单曲《真夜中のドア／Stay With Me》。图谱将专辑回流量级列为资料不足。[唱片日目录](https://record-day.jp/item/pcja-00093/) · [厂牌对单曲榜单的回顾](https://news.ponycanyon.co.jp/2022/02/66359) |
| 寺尾聪《Reflections》 | 1981 年 6 月的行业刊日本 LP 榜列为第一。台东区档案记录百万级销量，未给出逐年拆分。海外问卷问受访者最喜爱的艺人，寺尾未获提名。图谱保留专辑海外热度未知。[Cash Box 同期榜单](https://www.worldradiohistory.com/Archive-All-Music/Cash-Box/80s/1981/CB-1981-06-06.pdf#page=29) · [台东区艺文档案](https://www.taitogeibun.net/wp-content/uploads/2025/01/04_terao.pdf) |
| 大泷咏一《A Long Vacation》 | Sony 的历史回顾给出 1981 年 3 月首发、8 月约 30 万张、9 月约 40 万张的销售进度，随后累计约 83 个上榜周。档案分别呈现首发期资料与长销。[Sony 系列史料](https://otonanoweb.jp/s/magazine/diary/detail/9629?cd=feature&ima=5802) |
| 山下达郎《For You》 | 1982 年日本 LP 年榜第 2，Oricon 记录年榜销量 43.9 万张。2023 年再版的日本周榜成绩另属一个观察窗口。[Oricon](https://www.oricon.co.jp/news/2278632/) |
| 杏里《Timely!!》 | 《悲しみがとまらない》由林哲司作曲，并由林哲司和角松敏生共同编曲。杏里首张榜首专辑这一说法可在 Sony 专题核查。[逐曲档案](https://www.kiokunokiroku.jp/artist/000190/archive/003345) · [Sony 专题](https://otonanoweb.jp/s/magazine/diary/detail/7206?cd=feature&ima=0914) |
| 《Niagara Calendar ’78》、尾崎亚美《PRISMY》 | 前者标题含 78，首发实际在 1977 年 12 月。后者艺人档案和环球唱片都记 1978 年 11 月，但日数不同，页面只取 1978 年。[日本音乐制作者联盟](https://www.kiokunokiroku.jp/artist/000178/archive/002319) · [尾崎亚美官网](https://www.amii-ozaki.com/amii-ozaki-50th-amii-versary-1) · [环球唱片](https://www.universal-music.co.jp/p/upcy-90055/) |

## 十个有曲目分母的版本

网页的「浏览选集曲目」保留每个指定版本的演出者、曲名、曲序和厂牌页面。按列出的十张选集，曲目合计 **143 条**。同一首歌出现在两辑时分别计数。具有可确认姓名匹配的艺人提供图谱按钮，实际有 39 条曲目可点击至少一位已建档的演出者，其余曲目仍可单独搜索和查阅出处。

| 选集 | 发行年 | 条数 | 核对版本 |
| --- | ---: | ---: | --- |
| Pacific Breeze | 2019 | 16 | [Light in the Attic，LITA 163](https://lightintheattic.net/products/pacific-breeze-japanese-city-pop-aor-boogie-1976-1986) |
| Pacific Breeze 2 | 2020 | 16 | [Light in the Attic，LITA 179](https://lightintheattic.net/products/pacific-breeze-2-japanese-city-pop-aor-boogie-1972-1986) |
| Pacific Breeze 3 | 2023 | 16 | [Light in the Attic，LITA 202](https://lightintheattic.net/products/pacific-breeze-volume-3-japanese-city-pop-aor-boogie-1975-1987) |
| CITY MUSIC TOKYO signal | 2023 | 17 | [Victor，VICL-65779](https://www.jvcmusic.co.jp/-/Discography/A010090/VICL-65779.html) |
| CITY MUSIC TOKYO corner | 2023 | 17 | [Universal Music Japan，UICZ-8216 成品曲序](https://www.universal-music.co.jp/p/uicz-8216/) |
| CITY MUSIC TOKYO multiple | 2023 | 16 | [Nippon Columbia，COCP-42054](https://shop.columbia.jp/shop/g/gS4902/) |
| CITY MUSIC TOKYO First Suspicion | 2025 | 14 | [Victor，VICL-66104](https://www.jvcmusic.co.jp/-/Discography/A010090/VICL-66104.html) |
| Tokyo Nights: Female J-Pop Boogie Funk | 2017 | 12 | [Cultures of Soul，COS021LP](https://culturesofsoul.com/products/tokyo-nights-female-j-pop-boogie-funk-1981-to-1988) |
| Tokyo Bliss | 2025 | 10 | [Wewantsounds，WWSCD98 / WWSLP98](https://wewantsounds.bandcamp.com/album/tokyo-bliss-japanese-funk-boogie-city-pop-from-king-records-1974-88) |
| Tanamur City | 2021 | 9 | 印尼本地录音。厂牌提供版本与编选说明，两个唱片店目录交叉核对 A 面四首、B 面五首。目录采用 White Noise Records 的姓名拼写。[发行方](https://culturesofsoul.bandcamp.com/album/tanamur-city-indonesian-aor-city-pop-and-boogie-1979-to-1991) · [White Noise Records 曲序](https://whitenoiserecords.org/products/various-tanamur-city-indonesian-aor-city-pop-and-boogie-1979-to-1991) · [Manhattan Records 曲序](https://www.manhattanrecords.jp/TANAMUR%2BCITY%EF%BC%9A%2BINDONESIAN%2BAOR%2C%2BCITY%2BPOP%2B%EF%BC%86%2BBOOGIE%2B1979-1991/product/0/2000001186886/) |

## 出处链接检查

对图谱与选集所引用的 264 个不同基础、关系、市场和曲目出处做了链接检查。另列的 Last.fm 观察页不在这个分母内。发现两项已撤下的资料和一处再版页面的循环跳转，已分别替换为杏里的 Sony 专题、Kraftwerk 当事人访谈及瑞士唱片店的再版资料。最终 252 个网址从本环境正常返回内容，另 12 个受到站点限制、临时服务错误或连接问题影响。页面可访问只能说明链接状态，不能证明文中所有论断。[杏里专题](https://otonanoweb.jp/s/magazine/diary/detail/7206?cd=feature&ima=0914) · [Kraftwerk 访谈](https://www.theguardian.com/music/australia-culture-blog/2013/jun/12/kraftwerk-new-album-catalogue-sydney) · [《Ocean Side》再版资料](https://shop.analogbar.ch/en/products/momoko-kikuchi-ocean-side)

## 还有哪些空白

- 日本区域厂牌、小规模独立发行、单曲 B 面及仅有实体内页的幕后人员，收录明显少于资料已数字化的大厂唱片。十张选集各有厂牌和编选人的偏好。
- 香港、台湾、韩国、印尼、北美和欧洲均有具名案例，分别涉及翻唱、采样、原创录音或再发行。譬如梅艳芳 1987 年唱过粤语版《寻爱》，晓霖 2024 年重录这个版本。两个事件只能说明这首作品的传播路径。[版本访谈](https://www.tatlerasia.com/lifestyle/entertainment/xiaolin-canto-pop-anita-mui-plastic-love)
- 资料库目前不能给出整个 City Pop 的收录百分比。只有指定版本的曲目有明确总数。不同国家的单曲榜、听众问卷和平台用户数没有统一的统计口径。
