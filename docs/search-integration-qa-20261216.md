# ESHSIRE 搜索获客整合验收 · 2026-12-16

整合分支 `codex/seo-integration-20261216`（Draft PR #20），基于 `26e2f6256`。预览用于验收，不视为发布授权。

| 审查对象 | 整合决策 |
| --- | --- |
| PR #5 · `e6fe5a0` | 对照当前主分支发现 28 个合并冲突，涉及运行时、旧路由签名、博客、首页和询盘。保留已经上线的主分支视觉、Next.js 16、联系方式与接收端；只移植兼容的俄语核心页面搜索摘要，未合并 Draft 或覆盖整个文件树。 |
| PR #12 · `b14a1dc` | 整合采购/OEM/经销商页面、现场照片、报价产品预选与内部链接；英文队列改写留待内容验收，不覆盖主分支文章，不修改发布时间。 |
| PR #19 · `b9d6c9f` | 整合俄语采购和应用摘要、页面级 Open Graph 图片及 30 篇配图。人工看图后更换不对应内容的住宅外景、风景等素材，修改与画面不符的 ALT；26 张不同图片，重复使用同主题图片优先于凑数。 |

## 技术与搜索意图

- 生产首页、俄语经销商页、sitemap 和 robots 返回 200。候选与生产的 sitemap 均为 469 个 URL；逐条比较 URL 与 lastmod，差异 0。候选 HTML 扫描 469 页、1,158 条 reciprocal hreflang 边，无 HTTP、Canonical、索引指令、JSON-LD 语法、重复标题或主要脚本语言规则失败。这是网站技术验证，不是搜索引擎后台验证，也不是对所有译文的人工审校。
- 俄语专项通过 44 个 Canonical 页面、63 条旧重定向和 Yandex 验证文件 HTTP 200。俄语原生日更不发布虚假的语言关联；确有已发布原生译文的工厂专题，按文章配置与 sitemap 精确校验关联，并核对互链。
- 本地 390 px 浏览器对 `/ru` 与 `/ru/contact` 拦截接口：模拟失败保留输入并显示销售邮箱，模拟确认收件后显示成功；无真实网络出站。Preview 模式隔离检查验证 noindex、第三方统计未加载、询盘请求在处理前返回 503。PGlite 隔离测试通过；真实投递、GA4 和 Metrica 后台不在本批实测范围。
- `/ru/spc-flooring`：制造商、锁扣结构和样品。 `/ru/spc-flooring/specs`：4/5/6 mm、耐磨层、IXPE 和规格复核；不把参考参数包装成整系列承诺。 `/ru/spc-flooring-for-distributors`：SPC 批发选品、复购、MOQ 与运输核算。 `/ru/spc-flooring-oem-manufacturer`：贴牌和包装审核。 `/ru/spc-flooring-container-loading`：箱、托盘和货柜装载约束。
- `/ru/wall-panels`：系列、样板与安装选型；`/ru/wall-panel-supplier-china`：WPC、竹木纤维、PVC 批发采购；酒店、办公室等应用分项目需求，不重复堆主产品词。俄语经销商页链接三个已上线采购指南。关键词优先级基于页面意图，并非后台搜索量或排名结论。
- `/ru/blog`：30 篇保持原正文、审核标志与 slots，681–745 个俄语词，并有采购表和询价入口。俄语是每天 1 篇、莫斯科 09:00；22 篇 SPC、8 篇墙板。英文库存另按每天 1 篇地板 + 1 篇墙板统计。英文成对库存到 12 月 31 日，但**发布冻结仍为 12 月 15 日（UTC+08）**。如果未来另批俄语双更，30 天按原库存至少再补 8 篇 SPC 和 22 篇墙板；可先审墙板的有效幅宽、拼缝、收边、批次色差、包装防护、混装、验收和补货。不能靠重排或提前发布填缺。

## 尚未完成与上线门禁

| 风险 | 待确认与建议 |
| --- | --- |
| 高 · Google 后台 | 当前只读连接未绑定 Search Console 站点。需要此站的授权或导出：按俄语目录查表现（展示、点击、CTR、排名和查询），对原三篇读取历史抓取、选择的 canonical 与索引判定。已确认提交过的不重复提交。 |
| 高 · Yandex 后台 | 没有有效站点会话。先查 sitemap，再按俄语 URL 分别记录发现、最近抓取、显示在搜索或排除、低价值/低需求及重定向。用户提到的五条中文/西语移除记录不算俄语排除；本次未重提、未推断后台数据。 |
| 高 · 转化与数据 | 保留俄语同意门禁、归因撤回和正式通道；不修改正式接收端，不开放真实数据。Metrica 等实际帐号需另行授权。等待确认真实 Counter ID 及启用批准后才考虑环境配置；本 PR 不修改环境变量。 |
| 中 · 素材 | 保留主分支已上线门头与工厂视觉、LVT 及其他产品图；30 张博客图片按画面逐张核对，图示不能当成工厂实拍。素材与具体型号/测试报告的对应关系不能仅凭文件名验证。真实线上 Preview 浏览器截图另需已授权浏览器环境；本地构建截图明确标注来源。 |

复核依据：[Google URL Inspection](https://support.google.com/webmasters/answer/9012289)，[Yandex Searchable pages](https://yandex.com/support/webmaster/en/service/searchable)。自动检查见 `scripts/audit-search-integration.mjs`、`scripts/sitewide-board-qa.mjs`、`scripts/check-russian-blog.mjs`。回滚点为主分支基准和原 PR，各来源未改动；本次不执行生产回滚或发布。
