# ESHSIRE 全站最终整改与视觉验收

## PR #5 最终整改（2026-12-11）

本次由当前 Codex 会话直接在 `codex/ru-growth-seo` 修改。开始时工作区干净、本地与远端均为 `3af128e1929f79861d79609742090446fd20508c`。沿用 [Draft PR #5](https://github.com/r4mhzsbcgw-sudo/eshsire-website/pull/5)，不创建 Board 任务、不合并、不部署生产或修改生产变量。候选 SHA、受保护 Preview、测试结果和下载链接记录在 PR 的最新验收说明。

### 品牌、产品和联系口径

- 在 `src/config/manufacturer.ts` 统一 16 语言的“中国自有工厂的地板制造商”和 **30 年制造经验**。首页 SEO、全站页脚和 Organization JSON-LD 使用同一份定位；修正 Factory 数字卡片的 `+`、各语言「30+／超过／至少」文案及语言选择器在非索引语言下显示错误语言的问题。可选语言扩展不改变 canonical、hreflang、robots 或 sitemap 的索引语言策略。
- 意大利语修正覆盖首页、页脚、主要页面标题与 SEO、About、Factory 及联系表单，以及含 `dallin Cina` 的历史意大利语博客文案和旧生成模板。原文章 slug、日期、排期和链接未变。不同于本轮在线内容，历史 SEO 批量生成器在修改前已存在编码和语法问题，不属于站点构建或既有发布校验，也未运行它去重写历史文章。
- 继续只公布 `jason@eshsiregroup.com`；检查页脚、产品 CTA、联系页、表单失败路径和结构化数据均不显示企业电话、WhatsApp、WeChat 或街道地址。移除缺乏资料的固定起订面积、全系列防火等级和冲突的固定交期，按型号和订单确认。博客中的采购示例不作为库存或型号承诺。继续保留 B2B 询价，不添加购物车、价格或结账。
- 俄语 LVT 产品页、表单和校验共用 `services/ru-leads/lvt-options.json`：总厚度 1.5、2、2.5、3、4、5、6 mm；干背胶粘、自粘、自沉式（Loose Lay）、锁扣式；可定制耐磨层示例 0.2、0.3、0.5 mm。三组选项独立，不能视为在售组合；尺寸、起订量、包装、认证和供应状态以经确认型号为准。校验分别测试 112 组独立询价选项，不表示可生产组合。

### 复测范围与可重复步骤

- `node scripts/public-claims-qa.mjs` 扫描公开源码、博客、媒体文本元数据和相关生成模板；`npm run build`、`npm run lint`、`npm run typecheck`；`node --test services/ru-leads/test.mjs` 和真实 PostgreSQL 16 Docker CI。构建警告与外部服务阻塞不计作生产验收。
- `node scripts/sitewide-board-qa.mjs`：16 个语言首页在桌面 1440、笔记本 1366、平板 768、手机 390 四档实际打开；英语、中文、意大利语、俄语重点页四档取图；其余 12 个语言重点页和一篇博客详情在手机打开。检查 SPC、规格、墙板、PVC、配件、OEM、About、Factory、Contact、页脚、博客、SEO 与结构化数据。俄语 LVT、隐私和独立表单的失败／成功，以及英语表单失败邮箱回退，也纳入四档。
- 浏览器自动核对页脚定位、30 年文案、首页描述、Organization、当前语言、销售邮箱、LVT 分组选项及主要公开文案；另核对已发现内部链接、sitemap、canonical、hreflang、63 条既有重定向和 Yandex 验证文件。看 [GitHub Actions 截图检查](https://github.com/r4mhzsbcgw-sudo/eshsire-website/pull/5/checks) 的 ZIP；其中 `INDEX.md` 是文件索引，`results.json` 是逐路径结果，`ru-seo.json` 是俄语检验明细。组合次数不等于独立 URL。浏览器只访问当前候选构建和隔离合成夹具，不向真实账户发送数据。
- 外部未验收：法律批准、俄境生产数据库及备份、MFA、SMTP 实收、告警送达和正式 GA4／Metrica 数据。仍保持门禁关闭；不得以 Docker、合成成功截图或 Preview 替代生产验收。

## 最终验收前修正（2026-12-11）

本轮从最初候选 `1a57abb67c55f0c6934a54931665199023a75816` 开始，本地与远端一致、工作区干净。只更新同一个 [Draft PR #5](https://github.com/r4mhzsbcgw-sudo/eshsire-website/pull/5)。本轮实际 SHA、受 SSO 保护的 Preview 和远端截图直链记录在 PR 说明及 Board 回执；以候选提交对应记录为准。

- 土耳其语站点描述及 About 摘要已经改为自然的「Çin’deki kendi fabrikamız / 自有工厂在中国」。同时扫描 16 语言公开正文、博客、SEO/结构化数据、图片 alt 与媒体元数据、生成模板。北京时区的内部调度注释和队列备注不是制造地点，保留；原地名轮播资产未恢复。
- 已确认公开销售邮箱 `jason@eshsiregroup.com` 保留。未找到独立、已批准的来源分别确认电话、WhatsApp 和 WeChat；README 和历史配置示例只说明曾经这么写，不是审批。三种对外入口、号码和结构化数据均移除，表单失败只给已确认邮箱。客户自行提供的联系字段不是公司公开号码。三种渠道待 Jason 分别确认。未发送实际邮件，不把销售邮箱保留等同于新系统 SMTP 实收。
- 未找到经批准的出口国家数量来源，「30+ 国家和地区」改为不含数字的国际出口支持；已确认的 30 年制造经验保留。联系方式与博客 CTA 中无依据的 24 小时回复承诺已删除；询盘和报价依原流程，不承诺固定回复时间。
- 统计口径：工作区曾显示 236 个文件、+690/−484，是单轮工作区的展示；Git 的 `1a57abb^` → `1a57abb` 是 238 个文件、同样 +690/−484（差额对应两个删除的二进制 WebP/PNG，只计文件，不计文本行）。整改前 GitHub PR 的 `main` → `1a57abb` 显示 296 个文件、+3027/−576，包含历次提交。最终 PR 按 GitHub 的完整分支比较统计：311 个文件、+3399/−934。

### 本轮视觉矩阵与截图下载

| 覆盖范围 | 桌面 1440×900、笔记本 1366×768、平板 768×1024、手机 390×844 | 仅手机额外打开 |
| --- | --- | --- |
| 16 个语言首页 | en、zh、ar、de、es、fr、he、id、it、ja、ko、pt、ru、th、tr、vi 均四档并截图 | — |
| 英文、中文重点页面 | 产品分类、SPC、SPC 规格、批发、墙板、PVC 锚点、About、Factory、联系、博客目录与一篇详情、资料页均四档并截图 | 英文移动端菜单点击验证 |
| 俄语重点页面 | SPC、SPC 规格、批发、LVT、墙板、PVC 锚点、About、Factory、联系、隐私、博客目录与一篇详情、资料页均四档并截图 | — |
| 其余 13 种语言 | 首页已计入第一行 | SPC、SPC 规格、墙板、PVC 锚点、About、Factory、联系、博客目录、资料页；执行浏览器检查，不逐页截图 |
| 表单状态 | 俄语独立表单、注入失败后重试、隔离夹具成功；英语公共表单失败后仅出现已确认邮箱 | — |

「检查次数」是页面或状态与分辨率的组合，不等于独立页面数量。截图包由 [PR 的 GitHub Actions 检查](https://github.com/r4mhzsbcgw-sudo/eshsire-website/pull/5/checks) 生成，名为 `eshsire-pr5-acceptance-screenshots`，根目录 `INDEX.md` 逐张列出截图，`results.json` 记录浏览器测试及未截图的页面，`ru-seo.json` 记录俄语专项。GitHub 下载需要登录且有仓库读取权限，保留 30 天；图片不进入 Git。流水线在同一候选 SHA 的本地服务上生成，既不是受保护 Vercel Preview 截图，也不调用真实数据端点。

### 证据分层

- 本地：`node scripts/public-claims-qa.mjs`、`npm run build`、`npm run lint`、`npm run typecheck`、`node --test services/ru-leads/test.mjs`、统计同意拦截测试和四档浏览器 QA，后两者只用合成数据。
- GitHub Actions：同一 PR HEAD 的截图 QA 独立构建执行并上传，具体跑次、状态和下载地址见 PR 说明。PostgreSQL 工作流为隔离测试，不代表俄境生产库验证。
- Vercel Preview：只测试候选提交的受保护 Preview，不访问或修改生产。验证目标为 noindex、未加载正式统计、俄语接收关闭，以及土耳其语元数据、联系邮箱和无未核实号码。
- 外部仍阻塞：律师批准的文本、处理依据、保留期限和第 22/12 条程序；实际俄罗斯数据库及备份地点、MFA 网关、SMTP 实收、生产告警和 GA4/Metrica 后台收数。无真实询盘、邮件或统计发送；门禁保持关闭。

## 上一轮记录（历史基线）

范围：Vercel Board「ESHSIRE 官网全站最终整改与视觉验收」与 [GitHub PR #5](https://github.com/r4mhzsbcgw-sudo/eshsire-website/pull/5)。开工时复核远端和本地均为 `3dd810941dd88790fa03acf12a9881eafcbf1de4`，目标仅为 `codex/ru-growth-seo`。本次不合并、不部署生产、不改生产变量，也不启用真实询盘或俄语统计。

## 本次更改与事实来源

- **品牌与地点**：按 Board 明确授权的“中国自有地板制造工厂”统一口径。覆盖首页、About、Factory、本地化文案、SEO、Organization 数据、博客正文和图片 alt。删除详细地址与未批准法人名称；原有北京发布时区不是地址披露，排期代码未改。首张宣传图把城市和省份写进图片像素，PNG/WebP 均已从公开资源移除；以 16 语言企业首屏替换，保留三个已提供的宣传版素材及轮播控制。未生成或采购替代实拍。
- **联系**：使用代码中现有销售邮箱与历史验收记录中的公司渠道；不添加新号码、不将地址作为工厂或销售门店，不复用截图的竞品号码。俄语候选联系页明确关闭在线接收，且不会提交到 Vercel 表单；普通询盘 API 在 Preview 拒绝写入。测试没有发送客户邮件。
- **产品**：LVT 厚度、耐磨层示例和四类安装方式来自 Board，不是任意组合的可售 SKU。采用 [Forbo 俄语的行业用法](https://www.forbo.com/flooring/ru-ru/produkty/dizaynerskaya-vinilovaya-plitka/allura-dryback-0-4-dr4/bgk5qg) «плитка свободной укладки (Loose Lay)»；该参考只用于术语，不作为 ESHSIRE 构造或检测证明。俄语公开页与独立表单支持该选项，安装指南、尺寸、包装、MOQ、兼容性及认证按型号确认。移除非 LVT 产品中没有型号依据的固定板长宽、墙板厚度市场模板及跨产品认证背书；无需密码的公共页不宣称具有某型号的证书或库存。
- **占位残留**：源码、公开可读文本与浏览器渲染数据复查地点、旧地址、未批准法人、Nordeco、陌生号码、3269 库存及 2750×1830 等样例；这些竞品样例未在起始仓库出现，不声称删过不存在的文件。已移除现行代码中的具体地址、误写工厂地名、无型号依据的营销值/背书和包含旧地名的媒体。历史博客中的采购方法和示例未当作 ESHSIRE SKU、库存或价格；仅修改涉及已知错误品牌口径的营销段落，保留原来的 URL、日期和发布判定。
- **视觉与导航**：统一高对比页头、保持语言选择可用；修复小屏 About 双栏及六列流程造成的横向溢出；将 PVC 吊顶放在墙板/吊顶入口的稳定锚点，去掉重复卡片。LVT 和俄语隐私保留原来的语言范围，不创建假翻译或虚假 hreflang。

## 复跑与视觉交付

- `npm run build`、`npm run lint`、`npm run typecheck`
- `node --test services/ru-leads/test.mjs`（PGlite 与隔离 HTTP）；`node services/ru-leads/pg16.qa.mjs`（原生 PG16，设置本机 `RU_PG16_BIN`）；同一集成脚本 `--docker` 由 PR 的 PostgreSQL QA 检查运行。
- `node scripts/ru-analytics-qa.mjs`：测试用 ID，全部对外流量由浏览器拦截，不向正式账户报数。
- `node scripts/sitewide-board-qa.mjs`：桌面 1440×900、笔记本 1366×768、平板 768×1024、手机 390×844。脚本用真实浏览器，覆盖 16 个语言首页的四档布局；中/英/俄的核心页四档逐页打开；其他语言的 SPC、规格、墙板、PVC、About、Factory、Contact、博客和资料页额外在手机浏览器打开。俄语 LVT、隐私与独立表单失败/重试/成功在四档验证。独立表单成功写入的是隔离合成夹具；并非正式库或邮箱验收。PVC 是页内锚点，不是新 URL。
- 浏览器截图与精确索引由脚本生成到 `artifacts/sitewide-board-qa/INDEX.md`，结构化测试结果在 `results.json`。交付 ZIP 含截图、索引与机器结果。未截图的网站链接和 sitemap 页面使用 HTTP/metadata 检查，不声称逐页人工视觉验收。脚本同时运行 `audit-ru-release.mjs` 与 `verify-sitemap.mjs`。

历史测试记录（2026-12-11）：PG 16.11 原生实测 12 条连接、3 个 Worker 和恢复 9 条合成数据。上一轮浏览器为 341 次页面/状态检查、224 张截图，不是独立 URL 的数量；此前 HTTP 检查 829 个链接目标，含 433 条 sitemap URL。报告顶部及 PR 说明记录最终验收前的候选和证据。

## 发布门槛与回滚预案（均未执行）

| 责任方 | 待批准或验证的事项 |
| --- | --- |
| Jason／律师 | 正式隐私告知及版本、处理依据和限流/个人数据保留期；第 22 条处理者通知和第 12 条跨境程序的适用性与完成证明。 |
| 俄境基础设施／安全负责人 | 已签约并核实的俄境主机、PostgreSQL 主库及备份/WAL、恢复权限、MFA 身份网关、角色审计、系统定时与告警渠道。隔离容器及本机结果不替代实际俄罗斯环境。 |
| 销售运维／分析负责人 | 公司 SMTP 实收、告警送达；GA4/Metrica 后台实际到数和排除重复/联系点击；本次未开放或实际发送。 |
| 产品负责人 | 型号表、样品、照片授权、对应报告和装箱数据。未核实组合及实拍不填。 |

先审批候选 Preview，再另行授权按原 Git→Vercel 流程发布，记录当前生产部署 ID 为回滚点。保留俄语入口、分析和通知门禁关闭，单独完成用户授权及外部验收。上线后先检查 canonical、hreflang、sitemap、核验文件及已有跳转；如需回滚，由获授权运维回到前一个生产部署并保持接收关闭。不要使用旧库快照覆盖活跃库。
