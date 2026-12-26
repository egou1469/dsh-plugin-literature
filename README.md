# 科研文献检索 1.5.1

在 DeepSeek Harness 卸载旧插件后，用「添加插件」选择解压得到的 dsh-plugin-literature-v151 文件夹（内有 package.json）或 .tgz。启用后从左侧栏打开。旧 PDF、Excel 和本地导入的 JIF 不会随卸载删除。

## 两栏互不覆盖
- 左栏「条件检索」只查数据库并用本地规则排序；关键词、中文描述、检索、分页、下载和 Excel 均不调用模型。左栏不再出现选模型按钮。
- 右栏「AI 独立检索」有自己的出版社范围。选模型后由模型制定查询，实际上游数据来自索引；可选择只制定策略，或再复核相关性最高的前 12 条题录。复核覆盖数明确显示，其他候选并未被自动删掉。
- 右栏「筛选左栏已加载结果」只审核左栏快照，按 12 条一批提交选中的模型；仍有来源没查完时会明确提示。默认只展示符合与待复核，可切换到排除和全部审核记录。原始条件清单不变。未选模型则用本地规则，证据不足时标为待复核，不猜测论文内容。
- 结果区有「条件检索结果 / AI 检索结果 / AI 筛选结果」三个独立标签页。每页 50 条，支持期刊筛选、JIF 排序和导出。AI 使用题名、截短摘要和题录，不能当作全文核验。

## 范围及完整性
全部出版方查询 Crossref 和 Europe PMC；配置后可加 OpenAlex 或第三方 Google Scholar。Europe PMC 是补充索引，优势在生物医学与生命科学，不保证化学全覆盖。出版社过滤用 Crossref 注册成员，目前包含 Springer Nature、ACS、RSC、Elsevier、AAAS 和 Wiley。独立查询可用同义检索式补查；列表按 DOI 合并。来源状态会明确写出已查、还有后续、被限流或失败。「加载至各来源末页」只表示选定索引与检索式被查完，不能保证涵盖所有已发表论文。失败来源可用「继续加载来源」重试；自动分页时其他可用来源可继续。

木质纤维素主题仍会区分反应底物和催化剂原料；严格模式会略过现有题录没法确认符合的条目。AI 检索保留待复核候选，不用模型排序来冒充完整性。模型请求和 DOI 都不能凭空补出不存在的论文。

## 指标、全文和接口
JIF 来自授权的 Clarivate Journals API 或用户导入的 JCR CSV，可用 CLARIVATE_JOURNALS_API_KEY 配置自动复查最新指标年份；无授权不会编数。机构订阅请通过论文链接在已登录的浏览器使用；插件自动下载只包括开放 PDF。可选 OPENALEX_API_KEY、SERPAPI_API_KEY、UNPAYWALL_EMAIL、CROSSREF_MAILTO 和 RESEARCH_OUTPUT_DIR 与前版相同。第三方 Google Scholar 可能消耗独立 API 额度。

## Google Scholar（谷歌学术）单独检索
左栏的「检索范围」和右栏的「AI 独立检索范围」都能选 Google Scholar（谷歌学术）。这会单独查询 Google Scholar，不混入 Crossref 等来源。选择「全部出版方」且已配置后，Google Scholar 也参与跨源检索。基础检索、翻页与导出不耗模型 Token，但可能消耗 SerpApi 的独立查询额度。

在运行 Harness 的 Windows 上，搜索并打开「编辑我的帐户的环境变量」，新建用户变量 SERPAPI_API_KEY，值填自己的 SerpApi API Key。彻底退出并重新打开 Harness。密钥是 SerpApi 的，不是 Google 密码。保存在你自己的电脑上，不用发到聊天。

没有密钥时，插件明确标记未连接并保留 Google Scholar 手动网页入口，不会假装拉取了结果。API 正常时每次请求最多取 20 条，按平台下一页继续。Google Scholar 可能只提供题名、简短搜索片段和原文链接；没有核实的 DOI 不会猜测。平台有分页范围和覆盖限制。
官方文档：https://serpapi.com/google-scholar-api

## 1.4.2：TiO₂ 条件检索
题名与摘要现在统一识别 TiO2、TiO₂、TiO<sub>2</sub>、titanium dioxide、titania 和明确的 titanium(IV) oxide。photocatalysis 的变体按同一概念核对。选 Wiley 等单个出版社时，TiO₂ 与光催化的普通关键词查询会额外做同义词和期刊题名两路补检，并继续保留出版社、年份等范围。条件检索仍不调用 AI。专门的精确题名模式和带引号的查询不做自动补检。

在来源状态中，“已查 x / y 原始候选”是索引进度，不是相关文献总数；“命中”是该检索式的累计本地筛选数、未跨式去重。总列表才是跨式去重后的严格命中数。把鼠标放在来源标签上可看使用的检索式。高相关候选不足 50 条时，页面不会填入不相关文献；仍可继续加载或改选相关性排序查看待核实候选。

## 1.4.2：TiO₂ 条件检索
题名与摘要现在统一识别 TiO2、TiO₂、TiO<sub>2</sub>、titanium dioxide、titania 和明确的 titanium(IV) oxide。photocatalysis 的变体按同一概念核对。选 Wiley 等单个出版社时，TiO₂ 与光催化的普通关键词查询会额外做同义词和期刊题名两路补检，并继续保留出版社、年份等范围。条件检索仍不调用 AI。专门的精确题名模式和带引号的查询不做自动补检。

在来源状态中，“已查 x / y 原始候选”是索引进度，不是相关文献总数；“命中”是该检索式的累计本地筛选数、未跨式去重。总列表才是跨式去重后的严格命中数。把鼠标放在来源标签上可看使用的检索式。高相关候选不足 50 条时，页面不会填入不相关文献；仍可继续加载或改选相关性排序查看待核实候选。

## 1.4.2：TiO₂ 条件检索
题名与摘要现在统一识别 TiO2、TiO₂、TiO<sub>2</sub>、titanium dioxide、titania 和明确的 titanium(IV) oxide。photocatalysis 的变体按同一概念核对。选 Wiley 等单个出版社时，TiO₂ 与光催化的普通关键词查询会额外做同义词和期刊题名两路补检，并继续保留出版社、年份等范围。条件检索仍不调用 AI。专门的精确题名模式和带引号的查询不做自动补检。

在来源状态中，“已查 x / y 原始候选”是索引进度，不是相关文献总数；“命中”是该检索式的累计本地筛选数、未跨式去重。总列表才是跨式去重后的严格命中数。把鼠标放在来源标签上可看使用的检索式。高相关候选不足 50 条时，页面不会填入不相关文献；仍可继续加载或改选相关性排序查看待核实候选。

## 1.4.3：AI 连续检索、前 50 篇和可选插件补查
安装时将旧插件卸载后，选择解压出的 dsh-plugin-literature-v151 文件夹（里面直接有 package.json）或对应 .tgz。

- AI 结果默认在已加载候选中按相关性显示前 50 篇，不等于整个数据库的全局排名。想看第 51 篇及以后的候选，点「查看全部已加载候选」并翻页。可选择额外用模型分批复核前 50 篇，默认不为排名额外调用模型。
- 「TiO2光催化文献，2026年出版的，Wiley出版社的」会识别成 Wiley / 2026；追问「直接在对应数据库里给出全部结果」会沿用主题、年份、出版社以及原有翻页进度。批量续查可能受限流及单轮时间影响；预算用尽会保留结果和游标，继续追问即可。右侧有「停止 AI 操作」；出错或超时后可重试，不用重开插件。
- 右侧展开「可选：调用 Harness 的其他检索插件」并刷新，手动选一个可用的搜索工具。默认不调用其他插件。需要会话的工具（如已配置的 Harness 网页检索）须先打开普通 Harness 会话，再从这里选择该会话、刷新工具列表。只列出兼容并已启用的只读检索工具；缺权限、工具不可用或被配置限制时不绕过审批。文件操作、执行命令等工具不支持。补查返回的题名和网页链接单独显示，不算经数据库核实的论文，不混入前 50 篇。

## 1.4.4：不限展示篇数，先显示文献再补查 JIF
- AI 结果默认按相关性排序，全部已加载候选可翻页，每页 50 篇，不设总上限。可选模型抽查仍最多 50 篇，以控制 Token；它不截断显示和导出。
- 先显示主检索式的文献，再查询补充检索式和其他数据库；同一来源的游标可继续使用。重复查询短期缓存。数据库超时或限流会明确显示，可手动继续；并非已经查完。
- JIF 独立加载，不阻塞文献首屏。优先按 ISSN 匹配，补查电子或纸版 ISSN 和准确刊名。导入授权 JCR CSV 时接受常见表头（如 Journal Name、eISSN、2025 Journal Impact Factor），支持 UTF-8 或带 BOM 的 UTF-16、逗号/分号/制表符。没有年份列且 JIF 表头不带年份时，先填指标年份，再导入。官方 API 仍需授权：<https://developer.clarivate.com/apis/wos-journal>。零值、未配置、未匹配、服务失败有不同含义。
- 若 Crossref 可用但较慢，可在 Windows 用户环境变量里配置有效联系邮箱 CROSSREF_MAILTO，再重启 Harness，启用 Crossref 的 polite pool。留空继续使用公共池，不影响检索覆盖。

## 1.4.5：接入核查、分页覆盖、相关性星图

- Springer Nature、ACS、RSC、Elsevier、AAAS 和 Wiley 均可用各自的 Crossref 会员范围查公开 DOI 题录，并已在公网实测返回论文。这些结果不是出版社全文库。转刊、子品牌独立登记和登记延迟均可能造成遗漏。
- 可选出版社直连：设置 Windows 用户环境变量 SPRINGER_NATURE_API_KEY（需有 Metadata API v2 与对应检索字段授权）或 ELSEVIER_API_KEY（需有 ScienceDirect Search API v2 权限，机构要求时另配置 ELSEVIER_INSTTOKEN），然后完全退出并重启 Harness。相关范围同时查直连和公开索引，再去重。密钥只在本地进程读，不出现在界面、导出或来源状态。接口文档及响应样例已核对；未测试用户机构授权。
- 参考：[Springer Nature Meta API](https://dev.springernature.com/docs/api-endpoints/meta-api/)、[Springer 字段权限](https://dev.springernature.com/docs/supported-query-params/)、[Elsevier ScienceDirect v2](https://dev.elsevier.com/tecdoc_sdsearch_migration.html)、[Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)、[Google Scholar via SerpApi](https://serpapi.com/google-scholar-api)。
- ACS、RSC、AAAS、Wiley 未接出版社搜索 API；界面的「数据库接入与出版社官网」给出官网补查入口。Google Scholar 自动接入仍需 SERPAPI_API_KEY；平台返回的估计数不代表能分页到那个数量。不抓取出版社网页，不绕过付费墙。直接按 DOI 查找是独立路径，不套用关键词检索的年份和出版社筛选。
- 点击「加载至各来源末页」可持续处理本轮可取分页，期间可停止，已得结果保留；重复页、限流、分页上限和与上游报数不符均在状态里标明。达到上限可缩短日期范围再查。分母是上游原始候选数，不是相关论文总数；严格模式会略过题录证据不足的记录。
- 结果工具栏「相关性星图」对当前标签页与筛选条件下的已加载文献作图，每图最多 120 篇，可切图页，不截断论文列表。深蓝背景，中央无飞船或黑洞。词语相似度用题名和摘要加权计算，不是引用关系或神经网络模型。点击星点或用下拉框选择可看题录、近邻和论文入口；不消耗模型 Token。

## 1.4.7：更完整的分页检查与检索排序

本版从 1.4.5 出发，没有 1.4.6 的「登录网页检索 / RIS 导入」。保留六家出版社的公开索引、已支持的可选 API 来源、条件/AI 检索、JCR/JIF 和相关性星图。

- 检索可将期刊全名与 ISSN 混填，按“任一符合”处理；避免只发 ISSN 筛选造成刊名记录漏掉。增加有意义的同义词与题名补检，重点出版社范围也会补检。题录的出版年份需符合选定范围；在线刊出与卷期年份不同且上游实际提供两个日期时，注明显示的日期依据。精确 DOI 仍是独立查询，并验证返回 DOI。
- 若短页仍有有效可继续游标且报数提示尚有候选，则继续读取。按上游原始记录数推进；最近页重复、循环页、末页与报数不符、平台分页上限分别标示，不计为完整。索引可能变化；实际可取记录并不等于已发表论文的全集。Google Scholar 总数是估计值。
- 按 DOI 跨页和跨源合并；缺 DOI 时只在题名、年份、首位作者、期刊同时一致且没有歧义时补合并。两个不同的 DOI 不混为一条，保留识别到的来源与 ISSN。
- 相关性按高相关、相关、待核实分层，再按题名命中、摘要中同句证据等排序。严格模式仍要求题录有足够证据，可能漏掉摘要没有入库的论文；如果想尽量查全，先用「相关性排序（保留全部候选）」，点「加载至各来源末页」，再用「只看高相关」。相关性排序可保留低相关候选供复核；不把木质纤维素仅用于制备催化剂的论文放进“木质纤维素作为底物”的高相关组。
- 依据：[Crossref API 过滤说明](https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-filters/) · [Crossref 分页与覆盖核对](https://community.crossref.org/t/changes-to-cursors-filtering-and-sorting-in-the-rest-api/16246) · [Europe PMC REST API](https://dev.europepmc.org/RestfulWebService)。

## 1.4.8：三维星图、命中依据与覆盖记录

- 「3D 相关性星图」使用有真实深度坐标的透视投影，拖动旋转、滚轮缩放；点击星点查看题录、来源、DOI 和相似论文。也可用方向键旋转、加减键缩放、Home 重置或使用按键。深色星网不放飞船、黑洞或中心物体。每图最多 120 篇，可切图页，列表不限总篇数。线是本地题名与摘要词语相似度，不是引用关系；绘图不调用模型。
- 「检索覆盖核查」记录各来源的检索式、上游报数、已查数量、命中数量、近页重复和覆盖状态。可导出 TSV（Excel 可打开）。上游报数可能是估计，各来源之间可能重度重叠；文件不等于系统综述的全量检索证明。
- 「查看命中依据」区分题名和摘要命中的概念，并保留期刊、年份及来源筛选。自然语言年份补齐单年、截至与起始年份解析，不把年代或跨年歧义当成单年。
- 参考了 [ResearchRabbit](https://www.researchrabbit.ai/articles/guide-to-using-researchrabbit) 和 [Litmaps](https://docs.litmaps.com/en/articles/17702023-map-views-semantic-map-co-citation-and-co-author-networks) 的交互文献图，以及 [Elicit](https://support.elicit.com/en/articles/14759154-systematic-reviews-in-elicit) 的证据可回查与筛选记录。它们没有作为数据源接入；本插件仍使用自身已配置的来源，不会自动安装或运行其他插件。
- 保留 1.4.7 的去重、来源和登录网页功能不纳入的选择。条件检索为 0 模型 Token；高相关筛选不会删除完整候选清单。

## 1.4.9：用引文扩展召回，不混入主搜索

参考 [PaperSeek](https://github.com/paperseek/paperseek) 的关键词到引文扩展、[OpenAlex 官方 MCP](https://github.com/ourresearch/openalex-mcp-server) 的参考文献/被引区分，以及 [ASReview](https://github.com/asreview/asreview) 的候选与筛选分离。实现是本插件自带的代码，不安装这些项目或调用其中的工具。

- 结果卡片「查引文」可按 DOI 补查，或选中论文后点「补查所选 DOI」处理最多两篇。右栏也可勾选「新检索后补查最多 2 篇高相关种子的引文」（默认关闭）。补查结果进入独立的「引文补查结果」标签，不改写条件/AI 检索清单；可看来源、种子 DOI、引文方向，按相同研究主题和年份标注相关性。引文补查允许跨出版商，不受主列表的出版社筛选限制。
- 后向参考：使用 [Crossref 公开题录 API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) 的出版社登记参考文献，优先核对有主题命中或年份适配的登记题录，每种子每批 18 条带 DOI 的记录，可点「继续读取参考文献」。Crossref 可能没有收录部分引文；未登记 DOI 的条目不纳入批量核验。能核验到的题录合并来源；只拿到引文登记的标为待核实，不冒充已核实论文。
- 前向被引：配置 OPENALEX_API_KEY 后，使用 [OpenAlex works/cites](https://github.com/ourresearch/openalex-docs/blob/main/api-entities/works/filter-works.md) 查所选年份的首批最多 18 篇（按被引次数取样，再用本地相关性排序）。显示上游报数；这是有限补查，不是完整被引清单。只有 Crossref 无法反查全部被引。
- 源内 DOI 批量取题录，常用请求短时缓存；补查不使用模型，不会后台递归爬取。两篇种子和多条引文跨源 DOI 去重，保留不同种子和方向的证据链接。
- AI 计划超时或输出无法解析，自动尝试本地规则检索（可能已经发生少量模型消耗）；检查模型是否漏掉输入中的化学式；显式 DOI 跳过模型。自然语言点名多家出版社时，只查指定范围，补检和缓存也按范围区分。沿用 1.4.8 的 3D 星图、检索覆盖审计及零 Token 条件检索；无网页登录功能。

## 1.5.0：AI 默认严格匹配、仅英文，修复 Springer Nature 范围

- AI 默认「仅英文」与「严格匹配全部主题概念」。追问「英文的、不要其他语言」沿用上一轮的主题、年份、出版社与期刊，不再把语言要求当关键词。没有上一轮主题时，不提交检索。各主要基础条件独立应用；零相关候选不拿来凑数。
- 仅英文优先使用题录语言标注及来源支持的语言过滤；没有标注时用英文题名、摘要线索推断。日文主标题附英文译名不作为英文文献纳入；语言证据不足不纳入。界面区分「题录标注」与「题录推断」，未核验全文。Crossref 不支持在精简 select 请求内选择 language，以题录语言或本地证据判断。
- 已选出版社在追问中不被上一轮范围悄悄覆盖。可在「AI 年份和期刊」指定刊名、ISSN、起止年；明确的刊名在结果中核对。Springer Nature 范围默认从 2015 年开始，仍可设置更早或更晚年份。
- Springer Nature 仍查 Crossref 会员 297，增加 Europe PMC 针对部分 Nature Portfolio 化学、能源和材料期刊的 ISSN 补检；两个公开索引均无需 Springer API Key。只查 Nature Energy、Nature Communications 等刊时可指定准确刊名；这不等于查遍出版社所有内容。来源链接：[Springer Nature 期刊列表](https://metadata.springernature.com/metadata/kbart/) · [Europe PMC](https://dev.europepmc.org/RestfulWebService) · [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)。
- 展开「数据库接入与出版社官网」，可点「测试公开索引连通性」检查两个关键来源，不耗模型 Token；限流、失败和没有符合条件的论文分开说明。
- 保留 3D 星图、独立引文补查、JIF 及覆盖记录。不启用网页登录功能。

## 1.5.1：让 AI 补检，不替换原条件

- 仅输入「2018年」「只要英文」「不要综述」会修改上一轮的对应条件。输入「继续查 metal organic frameworks」等明确的新主题会重新检索。只更换出版社时不把原出版商的期刊过滤带过去。
- 模型可提炼模糊需求、提供英文关键词和同义补检。能由本地规则稳定理解的主题保留为主检索式，模型建议用作补充查询，确实占用补检位。其中的论文仍需要通过同一套年份、出版社、期刊、语言与主题检查。模型故障或超时仍可用规则继续。明确要求排除综述时，排除题录中能识别到的综述。
- 若输入的日期、出版社或期刊与右栏已填条件冲突，先提示，不请求模型或数据库。已核对的 DOI 也不能越过 AI 明确指定的出版社、期刊、年份或语言。单独查 DOI 时，不会被未明确要求的默认年份拦截。
- 《Nature》主刊和子刊仍通过 Springer Nature 同一入口；支持在需求里写明确刊名或在 AI 期刊框填写刊名 / ISSN。默认仅英文、严格主题匹配；不复活登录网页功能。
