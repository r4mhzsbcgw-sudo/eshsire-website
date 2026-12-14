# 俄语站 Preview 验收与生产门槛

本次只提交分支及 Preview。保留原三篇文章、30 篇已批准稿件、莫斯科时间排程，以及新加入的 Yandex Webmaster 验证文件。正式域名、广告账号、历史提交不在本次改动范围。

最终审核补充了接收端/追踪默认关闭门槛。本文件保留上一轮历史验收，若与 [最终审核](ru-growth-final-review.md) 不一致，以最终审核和当前分支行为为准。

## 关键词：按采购任务拆分

| URL | 核心意图与候选词 | 辅助词 / 交叉链接 |
| --- | --- | --- |
| /ru | 品牌和品类选择：ESHSIRE, производитель напольных покрытий из Китая | 直达 SPC、LVT、 стеновые панели |
| /ru/spc-flooring | 产品与构造：SPC пол из Китая, замковые SPC-покрытия от производителя | защитный слой, IXPE, тиснение EIR；链接批发与技术页 |
| /ru/spc-flooring-for-distributors | 批量采购：SPC ламинат оптом, SPC ламинат для дилеров, поставщик SPC покрытий | 批次、起订、控制样品、OEM |
| /ru/spc-flooring/specs | 技术选型：характеристики SPC, толщина SPC, защитный слой SPC | 尺寸、包装、实物样品 |
| /ru/lvt-flooring | 产品与批量采购：LVT плитка оптом, LVT напольное покрытие, LVT от производителя | клеевая LVT плитка, самоклеящаяся LVT плитка。未用 кварц-винил 泛指 LVT |
| /ru/contact | 品牌询盘：запросить оптовый расчёт ESHSIRE | каталог, образцы；产品通过产品键带入 |
| /ru/blog | 信息查询：как выбрать SPC, образец SPC, проверка SPC | 与产品页双向关联；不改既有文章 metadata |

以上为候选词而非搜索量结论。按 [Wordstat 地区报告](https://yandex.ru/support2/wordstat/ru/interface/new) 核对俄罗斯全国、莫斯科及莫斯科州、圣彼得堡及列宁格勒州、叶卡捷琳堡/斯维尔德洛夫斯克州、新西伯利亚州；记录过去 30 天查询量、占比、兴趣指数以及词组/精确模式。没有授权数据前不做地区排名或流量承诺。

## 数据流：先批准，再接收真实资料

1. 浏览器通过 HTTPS POST 向同站 `/api/ru-inquiries` 发送采购字段。姓名、联系方式、订单文本不进入 URL、推广参数或事件。来源字段限五个键和格式受限的推广码，保存在当前标签页的 sessionStorage，并仅交给询盘接收端。点击事件不带号码、邮箱、表单值、查询串或询盘 ID。
2. API 校验、限流及 honeypot 后，只发往专用接收端；不调用原 CRM/Google Sheets webhook、AI 或现有客户确认邮件。URL 不携带凭证，转发禁重定向。普通日志不输出俄语询盘内容。
3. 专用接收端须在单个事务中持久化记录及通知任务（outbox），以 `Idempotency-Key` 实现唯一约束；只有事务提交后才能应答 `{"stored":true,"notificationQueued":true,"submissionId":"<原值>","firstReceipt":true}`。重复键成功应答时必须使用原 ID 且 `firstReceipt:false`。响应丢失时允许同 ID 重试。前端只根据这一回执显示成功。
4. 通知工作进程重试，向授权销售发送订单记录编号，邮件不应包含真实客户个人数据；销售通过已审查的受控入口查阅。Preview 仅配置隔离测试接收端，接收端以服务端传入 `test:true` 标记 `[TEST]`，使用虚构数据并隔离保留期，不给顾客发信。不把通知已排队视为邮箱实收。
5. **法律与运营审查缺一不可**：确定数据控制方、指定销售权限、接收端和备份的物理位置、保留期、删除与访问权，以及 Vercel 请求处理、邮箱、日志和对中国销售访问等跨境环节。对照 [俄罗斯 152-FZ](https://mintrud.gov.ru/docs/laws/130) 第 12 条及 [第 18 条第 5 款适用说明](https://www.consultant.ru/document/cons_doc_LAW_511584/) 交专业法律人员核实。本分支的俄语说明是流程说明，不是对合规性或法律文案的批准。

不应把原 Vercel function 本地文件或邮件服务返回 2xx 当作持久化证明。没有批准接收端时接口返回 503，并在俄语表单保留已填内容，提示重试或联系销售。

| 环境 | 必需配置 | 安全核对 |
| --- | --- | --- |
| Preview | `RU_TEST_INQUIRY_RECEIVER_URL`、`RU_TEST_INQUIRY_RECEIVER_TOKEN` | 独立测试存储与通知通道。禁止真实客户数据。 |
| Production（待 Jason 审核） | `RU_INQUIRY_RECEIVER_URL`、`RU_INQUIRY_RECEIVER_TOKEN` | 对接经过审批的接收服务与销售访问，不复用 Preview 值。 |
| 可选 Metrica | `NEXT_PUBLIC_YANDEX_METRICA_ID` | 计数器按环境分开，仅俄语且明示同意后加载，关闭 Session Replay、自动链接跟踪和点击图。计数器侧也关闭自动目标；依据 [reachGoal](https://yandex.com/support/metrica/en/objects/reachgoal) 创建六个手动目标。 |

Metrica 目标：`lead_submit_success`、`whatsapp_click`、`email_click`、`phone_click`、`catalog_download`、`product_page_view`。只有持久化成功的非测试首次回执发送 `lead_submit_success` 和 GA4 的 `generate_lead`。目录下载仅绑定真实、经确认的站内下载链接（`data-catalog-download`），没有把「申请目录」当下载。对这批站点还需 Jason 提供授权可公开目录和 Metrica 账号，不用第三方素材冒充产品。正式数据验证时须检查实际 Collector/GA4 DebugView 和 Metrica 目标，不以 UI 提示代替。

## 实测记录：2026-12-10

| 范围 | 结果 |
| --- | --- |
| 构建 | `npm run build` 通过，包括 TypeScript、Lint、30 篇俄语稿件和排期检查。英文库存仍有既有提示，未调整英文计划。 |
| 本地 iPhone 13 模拟及桌面 1440×900 | LVT → 样品表单预填；SPC、批发、首页、LVT、询盘桌面检查无横向溢出。语言切换 LVT → 英文 SPC 产品页，不导向不存在的英文 LVT。手机主路径无 JS 页面异常。 |
| 本地表单/API/测试接收端 | 模拟接收端 202 但未保存时显示失败，保留字段；重试后记录落盘 1 条、带 [TEST]、通知任务为本地测试标记；同 ID 重放未新增记录，honeypot 被拒绝；5 个来源字段贯穿首页、产品、表单。没有向真实邮箱发送邮件。 |
| GA4 和 Metrica | 浏览器隔离测试：首次模拟正式保存回执 1 次 `generate_lead` / `lead_submit_success`；联系按钮、重复回执及 Preview 测试提交不触发转化。Metrica 无同意不加载，产品页浏览和邮件点击单独触发。未核实 GA4 或 Metrica 账户侧收件。 |
| SEO | [本地完整清单](ru-growth-seo-inventory.md) 37 个俄语地图 URL 为 200，H1 唯一，自指 canonical，俄语 `lang`。LVT 仅声明俄语 alternates；Preview 主要页面、LVT sitemap 条目及 Webmaster 验证文件返回 200，Preview 带平台 noindex。 |
| 日更保护 | Preview：首篇 `spc-5mm-price-comparison` 在 2026-12-02 08:59:59 MSK 为 404，且不在目录、sitemap 中。09:00:00 为 200，目录和 sitemap 同时有该链接。代码、稿件与原排期未修改。 |
| Wordstat | 请求转至 Yandex 登录，未获授权搜索量，地区词表为待验证。 |
| 未达到上线标准 | 销售实收和持久接收端生产验收、GA4/Metrica 实际后台收件、真实 LVT 型号参数/包装/照片/证书、授权俄语目录及可公开的生产视频。 |

复跑浏览器与接收端集成：先本地构建，再运行 `node scripts/check-ru-growth.mjs`。可通过 `PLAYWRIGHT_MODULE` 指向已有 Playwright 安装。测试脚本拦截第三方标签请求，严禁使用真实个人数据。
