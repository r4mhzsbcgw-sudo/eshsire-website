# PR #5 俄语站上线前最终审核

审核日期：2026-12-10（北京时间）。基线 PR：`16f935a`，分支 `codex/ru-growth-seo`。生产基线：`main` / `5352edf`。本轮只在原 Draft 分支整改，未合并、未部署生产、未修改生产环境变量、未向搜索引擎提交。

## 1. 必须修复或关闭的门槛

| 项目 | 整改及边界 |
| --- | --- |
| 无批准接收端却能采集/提交资料 | 已加生产显式门槛：服务端须具备 `RU_INQUIRY_RECEIVER_APPROVED=1`、合规 HTTPS 接收地址和专用密钥。仅 URL/密钥存在不算批准。未批准时表单不渲染输入，俄语界面只显示渠道未开通及联系方式，JSON API 返回 503，不读正文、不转发。Preview 使用独立测试通道，否则同样不收集。 |
| JS 加载失败时浏览器默认表单可走 GET | 已改成同站 POST；无 JS 时原生表单以 POST 发往 API，并被 JSON 校验拒绝而不是进入成功页。该场景用合成资料测试，不回显个人字段。俄语响应加 `Referrer-Policy: no-referrer`。 |
| 接收方只“接受任务”却被当成成交线索 | 只接受 200/201、JSON、匹配提交编号、`stored:true`、`notificationQueued:true` 及布尔 `firstReceipt`。拒绝 202、错误响应、超时、错误回执，允许原提交键重试，不把重试当新线索。409 有单独提示，要求销售核对而非盲目重发。 |
| 测试和自动测量混入生产数据 | 新版俄语 GA4/Metrica 默认不加载，待 `RU_ANALYTICS_APPROVED=1`，且 Preview 禁用。Metrica 还需计数器及访客许可，关闭 Webvisor、点击图、自动链接。自定义事件仅带事件名及限定路由、语言、CTA、产品键；俄语 GA 页面位置和来源显式去查询串。切换进出俄语时重新加载文档，避免其他语言的标签沿 SPA 路由继承。 |
| Preview 被误索引 | 保留 Vercel 访问保护，并给匹配的俄语路径与 sitemap 设 `X-Robots-Tag: noindex, nofollow`。生产域名 canonical 仍指向正式 HTTPS URL，不把 Preview 当作索引目标。 |
| 生产端持久化、通知、重试和去重验收 | **未通过，阻塞上线。** 分支只包含前端、代理 API 和合成接收端测试，不包含获批商用接收端和通知工作进程。不能把回执协议或 mock 文件写入当作生产事务、邮箱实收或数据库备份证明。 |
| LVT 上线内容真实性 | 已在俄语页面标明型号/库存、尺寸厚度、包装、产品与生产图、检测和证书尚未公布。只介绍 Dryback 与自粘的通用安装区别，不承诺型号、现货、适用场景、证书、样品或交期。不使用 SPC 图替代 LVT 图。 |

## 2. 需要 Jason 提供或批准

- **接收服务与授权证明**：服务归属、提交 URL 和负责人、授权销售通知目的地、最小权限角色和访问审计。密钥请通过受控配置交付，不发到对话、工单或仓库。提供事务/唯一键/通知重试及人工补发证据，授权隔离测试账号与通知验证渠道。
- **数据治理**：书面确认 Vercel 边缘/函数、接收服务、数据库和队列、通知、日志、备份/灾备的处理地、供应商与分包商；传输/存储加密、保留与删除周期、备份恢复演练、角色最小权限、跨境访问方与目的、合规审查及可发布俄语隐私告知。不能由站点改动推定合规。
- **统计授权**：GA4 合适的测试属性或隔离数据流访问、DebugView 与关键事件配置核对；Metrica 测试与生产计数器、目标权限和隐私配置；Yandex Webmaster 对 `https://www.eshsire.com/` 的权限。若仍沿用上轮关键词分析，请给 Wordstat 授权数据。无需提供邮箱密码。
- **LVT 按 SKU 的确认材料**：Dryback / 自粘实际在售型号、饰面和库存/样品可用性、材料构造和防护层/总厚度、尺寸公差、适用基层/胶/负载与说明、每箱数量/面积/净重毛重/尺寸及托盘/OEM 选项、对应真品和真实生产线照片（附出处及使用许可）、逐型号检测报告/证书（编号、机构、范围、有效期），及获批可发布的目录文件。未核实内容保持待补。

## 3. 已通过与范围

- **当前生产只读基线**：`http://www.eshsire.com/ru` 308 到 HTTPS。HTTPS robots 与 sitemap 为 200。sitemap 中 36 条俄语 URL 的 HTTP 200、唯一 H1、Title/Description、`lang=ru`、自指 canonical 与无禁止索引均通过。检查 168 条 hreflang 边及 63 条旧重定向。SPC 规格/目录页的旧询盘链接未直达 `#quote-form`，候选版已具备。LVT 当前 404、无 sitemap 入口，这是未上线状态。
- **验证文件**：正式域名 `/yandex_c5327cb1c1ee64c2.html` HTTP 200，包含原验证内容；去除换行差异与首尾空白后的 SHA-256 为 `829d949703ad8a01d431a2153e45b19b673d8599aaebea5a43162345bb9f622d`，与仓库内容匹配。后台所有权仍需在 Webmaster 中实查。
- **候选 SEO 范围**：见 [逐页清单](ru-growth-seo-inventory.md)。俄语自有博客正文没有虚构的翻译 alternate。LVT 只有俄语 alternate，未添加英文或其他语言伪等价页面。旧 /projects/*、旧案例别名与混装应用别名保留原状态及目标。隐私页、八个案例说明及两个内部图片检查页明确 noindex、不入 sitemap；后两个是非营销工具页，保留既有内部英文标签、无 canonical 的有意例外。
- **本地候选跑测**：37 个索引页面、169 条 hreflang 边（包含 LVT 俄语自指）、38 个俄语站内目标、63 条历史重定向，无失败。关闭审批配置的模拟生产实例返回 503 且无表单、无俄语追踪。iPhone 13 模拟和桌面通过；原生 POST、202 拒绝、失败后保留字段、1 条合成持久记录、重复/冲突区分和 6 个 Metrica 目标的本地模拟均通过。模拟正式首次转化各 1，重复不计。合成的查询标记和表单字段不在手动事件队列。
- **只读环境键清单**：Vercel 当前项目配置未列出俄语接收端、审批开关或 Metrica 计数器键；未解密、创建或更新任何生产环境变量。
- **排期不在整改范围**：保留现网三篇文章、30 篇批准稿和英文博客排期。正式 sitemap 运行时随已到期文章自然变动，不按某一天的固定总数判定发布失败。

## 4. 尚未通过：生产收件、账户和材料

**预期数据路径**：浏览器 HTTPS POST JSON → Vercel 俄语专用 API → 获批接收服务 → 同一数据库事务写入询盘和通知 outbox → 异步工作进程向授权销售发送受控访问提示。通知建议只带记录编号和受控入口，不复制客户姓名、电话、邮箱到普通通知；不调用旧 CRM、Sheets、AI 或主动客户确认邮件。客户字段不拼 URL、普通应用日志或自定义埋点。来源码按白名单键与有限字符过滤后进入接收端，不作为统计事件参数。供应商访问日志、追踪平台默认采集项和第三方直接联系方式（电子邮件/电话/WhatsApp）独立审查，不能仅凭站点代码证明跨端不含个人资料。

**接收端验收合同**：使用环境命名空间 `test:` / `live:` 加 UUID 唯一键（跨实例、并发和重启一致），比较同键的规范化请求体，内容不一致返回 409。提交前的错误可重试，提交后的超时/断线用同键回查并返回相同编号及 `firstReceipt:false`。必须在持久事务提交后才返回符合契约的 200/201。验证通知 outbox 的重试退避、最大次数、死信/告警、审计、幂等发送或收件人去重、备份恢复及邮箱真实收件。浏览器只在收到明确首次回执时计转化，若首次响应丢失，重放不补发浏览器转换，以免重复。需要保证不漏数时应另审服务端转化方案。当前防刷是进程内辅助限流，不等于分布式幂等或永久存储。

| 事件 | 代码/隔离 QA 口径 | 真实验收 |
| --- | --- | --- |
| GA4 `generate_lead` / Metrica `lead_submit_success` | 正式首次、成功回执才各 1；测试、重复、失败、单点联系方式均 0 | GA4 DebugView、关键事件与 Metrica 目标权限待开；禁止向正式统计属性抛合成转化 |
| Metrica `whatsapp_click`、`email_click`、`phone_click` | 各按对应链接点击，不改变询盘计数 | 账户侧收件待验 |
| Metrica `product_page_view` | 有同意且访问白名单产品页才发 | 目标状态及账户侧收件待验 |
| Metrica `catalog_download` | 仅绑定明确标记的同源下载链接；只可用合成标记验证监听器 | 正式站未接获批 LVT 目录下载，真实下载目标未通过 |

启用前需在 GA4 数据流核对自动表单互动、增强测量页面/链接采集、用户提供的数据及查询参数/邮件地址遮盖，确保不与手动转化重叠、不采实际表单字段。Metrica 核对关闭会话回放/表单分析、点击链接自动追踪、数据转发等；查看请求样本和后台结果须用合成资料、经批准的隔离环境。代码层不代替账户设置或最小化检查。

官方参考：[GA4 增强测量](https://support.google.com/analytics/answer/9216061)、[GA4 数据遮盖](https://support.google.com/analytics/answer/13544947)、[Metrica 表单与字段排除标记](https://www.yandex.com/support/metrica/en/code/html-markup)。

## 5. 正式发布前检查清单

- [ ] Jason 书面批准具体 PR commit 与发布窗口。此时仍是 Draft，不移动生产分支。
- [ ] 接收及通知链路完成数据治理审查。授权隔离接收服务通过事务/并发/重放/超时/失败告警/邮箱实收测试，只有获批渠道才允许启用接收开关。
- [ ] 核对发布目标的统计与隐私决定：保持未批准的俄语标签关闭，或在批准的 QA 数据流中完成六目标及 GA4 验证后再启用。不得用真实客户个人资料测试。
- [ ] Jason 接受 LVT 待补状态作为公开说明，或交齐证据后只补有证据的内容并重新验证。
- [ ] 仓库/CI 构建、端到端回归、Preview SSO/noindex、俄语三核心页、完整 sitemap、历史重定向和 Yandex 文件通过；按真实发布时间确认最近到期俄语日更。按文件差异确认英文博客、已发布俄语正文和排程未改。
- [ ] 明确生产回退负责人及条件：例如核心页面非 200、误禁索引、无持久回执显示成功或未批准来源上报。发布动作须另外授权。

## 6. 生产发布后的 Yandex 验收

发布并获得相应权限后执行，当前未提交或申请收录：

1. 检查正式 HTTPS、[robots.txt](https://www.eshsire.com/robots.txt)、[sitemap.xml](https://www.eshsire.com/sitemap.xml) 和 [原验证文件](https://www.eshsire.com/yandex_c5327cb1c1ee64c2.html)。运行 `node scripts/audit-ru-release.mjs https://www.eshsire.com`，**不加**基线参数，确认 LVT 从 404 变为 200，自指 canonical、唯一 H1、`lang=ru`、无 noindex、在首页导航及正式 sitemap 中。核对从产品进入询盘仍按已批准的渠道状态显示。
2. 在已验证的 HTTPS www 网域，先查正式 Sitemap 是否已接受、可读取；若未登记再提交一次，检查处理日期及错误。不要提交 Preview、隐私/内部审查页、旧重定向或未到期文章。[Yandex Sitemap 文档](https://yandex.com/support/webmaster/en/indexing-options/sitemap)
3. 优先提交以下正式网址重抓，不重复提交已在队列且无错误的条目：[LVT](https://www.eshsire.com/ru/lvt-flooring)、[SPC 产品](https://www.eshsire.com/ru/spc-flooring)、[SPC 批发](https://www.eshsire.com/ru/spc-flooring-for-distributors)、[俄语首页](https://www.eshsire.com/ru)、[询盘](https://www.eshsire.com/ru/contact)、[博客目录](https://www.eshsire.com/ru/blog)。其余当前俄语 URL 参见 [逐页清单](ru-growth-seo-inventory.md)，以发布日 sitemap 为准，再抽查当天到期文章。三篇定稿文章先查各自状态，只有未抓取、失败或确需更新时补提。[Reindex pages](https://yandex.com/support/webmaster/en/robot-workings/site-reindex)
4. 将核心页加入 Important page monitoring。发布当天记录 HTTP/robots/canonical/提交回执，建议第 2–3 天、第 7 天、第 14 天查看抓取与收录，有阻断则修复后再提交。逐 URL 留下提交时间及回执、最近抓取时间和 HTTP/排除原因、是否实际展示于索引与核对时间。三种状态分别记录：已提交、已抓取、已收录，互不替代。[监控说明](https://yandex.com/support/webmaster/en/robot-workings/control)

复跑：`node scripts/audit-ru-release.mjs https://www.eshsire.com --production-baseline` 用于未发布状态（会报告基线既有 CTA 缺口），本地构建后执行 `node scripts/check-ru-growth.mjs` 完整验证分支。审计脚本只读网站，不发送表单或向 Webmaster 提交。
