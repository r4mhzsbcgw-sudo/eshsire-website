# ESHSIRE 俄罗斯询盘系统：Phase 1 架构与合规审计

基准日：2026-12-10。范围：SPC / LVT，`www.eshsire.com/ru`，PR #5 候选 `4f42c9f`，现网 `5352edf`。仅审计与设计。没有创建账户、数据库或密钥，没有发信、提交真实询盘、修改代码/生产配置、合并或发布。

证据标记：**VERIFIED**＝可由代码、只读配置、DNS 或文档验证；**INFERRED**＝推断或待验证设计；**UNKNOWN**＝未取得租户、合同或运行证据；**LEGAL REVIEW REQUIRED**＝须俄罗斯执业律师确认。本报告不是最终法律意见。

## A–B. 现状、数据流与缺口

**VERIFIED**：Next.js 14.2.35（锁文件），App Router，Git → Vercel。以下箭头区分现网与 Draft，虚线不表示已上线。

```mermaid
flowchart TD
  Browser["俄语访客浏览网页 / 填写草稿"]
  Browser --> CDN["Vercel CDN / Middleware：页面、IP、Cookie、来源"]
  Browser --> Legacy["现网表单：JSON POST /api/inquiries"]
  Legacy --> LegacyValidation["Vercel 验证 / 实例内限流与去重"]
  LegacyValidation --> Resend["旧链路：Resend 销售通知 / 客户确认"]
  LegacyValidation -. "配置时" .-> Hook["可选 webhook；实际目标 UNKNOWN"]
  Browser -. "PR #5，批准才可提交" .-> Candidate["JSON POST /api/ru-inquiries 经 Vercel"]
  Candidate -. "转发 JSON + 幂等键" .-> Receiver["独立接收端未验证 / 未启用"]
  Receiver -. "要求事务回执" .-> DB["独立数据库：未验证"]
  DB -. "同事务 outbox" .-> Worker["任务、重试、失败队列：未部署证据"]
  Worker -. "最小通知" .-> Mail["公司邮箱 → 销售"]
  DB -.-> Portal["销售门户访问：未发现已部署"]
  DB -.-> Backup["备份和灾备：UNKNOWN"]
  CDN --> Logs["请求元数据 / 应用日志"]
  Browser -. "取决于版本与配置" .-> Stats["GA4 / Yandex Metrica"]
```

| 环节 | 代码与只读证据 | 风险或未证实项 |
| --- | --- | --- |
| 前端 | **VERIFIED**：现网沿用 [报价组件](../src/components/forms/QuoteRequestForm.tsx) → JSON POST 到旧路由。Draft `/ru/contact` → [RussianInquiryForm](../src/components/forms/RussianInquiryForm.tsx) → [Route Handler](../src/app/api/ru-inquiries/route.ts)。非 Server Actions，未发现托管表单直投；关闭 JS 的原生表单为 POST，非 JSON 被拒。 | **UNKNOWN**：浏览器扩展、第三方代理行为。直接邮件、电话、WhatsApp 是独立渠道，不经过数据库。 |
| 旧后端 | **VERIFIED**：[旧路由](../src/app/api/inquiries/route.ts) / [处理器](../src/lib/inquiries/process.ts) 校验、honeypot、实例内限流和短期去重。开发时写 JSON 文件；生产成功条件是管理员邮件或 webhook 交付被接受，非事务落库。旧邮件链路可包含客户资料、客户回执；代码存在 IP、部分遮盖邮件和供应商错误日志。PR 新增拒绝标记为俄语的旧提交，但不能视为按国籍的边界。 | **UNKNOWN**：现网 webhook 目标、实际收件人副本、日志区域和留存；无商用数据库、持久通知队列、后台门户的已部署证据。不得用旧链路为新俄语系统兜底。 |
| Draft 后端 | **VERIFIED**：未批准或未配置时不给访客展示表单，API 返回 503。启用后校验 JSON、18 KB 上限、字段、联系值、来源、honeypot、UUID、每实例限流；独立 HTTPS 接收端，拒绝重定向，短超时。不在该路由应用日志输出正文。客户端可用同一幂等键重试；只承认匹配 ID 的 200/201、已保存且已入队的回执，拒绝 202、冲突和不可确认结果。 | **UNKNOWN**：外部接收端是否真做事务、唯一性、去重、回查、重试和真实 SMTP。合成测试只能验证协议，不能验证生产。实例级限流不能代替全局防刷。 |
| 部署 | **VERIFIED**：生产部署 API 返回 `regions:[iad1]`、`target:production`、commit `5352edf`，代表美国华盛顿都会区部署配置；代码无专用俄罗斯 region。Vercel CDN 在应用代码之前，TLS 由接入节点终止；Middleware 参与路由和 SEO。参考 [Vercel 区域](https://vercel.com/docs/regions)、[CDN](https://vercel.com/docs/how-vercel-cdn-works)、[运行日志](https://vercel.com/docs/logs/runtime)。 | **UNKNOWN**：单次俄境请求的 CDN/Middleware 节点、故障切换、日志/Drain 留存、WAF 或 APM 是否能记录/采样正文、供应商支持访问或副本国家。本轮不读取可能含客户资料的运行日志。代码不打正文不能证明基础设施不记录正文。 |

## C. 俄罗斯个人数据法律审查

依据：[152-ФЗ 现行汇编](https://www.consultant.ru/document/cons_doc_LAW_61801/)、[第12条](https://www.consultant.ru/document/cons_doc_LAW_61801/e4ebbe1780de623c7cf32a59ca82a7bb523a25dd/)、[23-ФЗ 适用的数字部说明](https://www.consultant.ru/document/cons_doc_LAW_511584/)、[265-ФЗ 正式刊号](https://publication.pravo.gov.ru/document/0001202607260024)及[可读全文](https://base.garant.ru/414652990/)、[第253号令官方刊号](https://publication.pravo.gov.ru/document/0001202610190001)及[名单全文](https://www.kontur-extern.ru/info/normativ/document/1/508842-prikaz-roskomnadzora-ot-16-09-2026-n-253)。官方门户正文直连未返回可读内容时以对应刊号的法规镜像交叉核验。**VERIFIED**：23-ФЗ 的本地化修订自 2025-07-01 实施；265-ФЗ 对第12条的修改自 2026-07-26 实施（不把该法所有其他条款视为同日生效）；第253号令于 2026-10-19 公布、10-30 生效并取代第128号令，列入中华人民共和国。见[生效日期和名单交叉核对](https://aibukva.ru/docs/prikaz-253-2026-roskomnadzor-federalnaya)。

| 问题/法律依据 | 条件、目前证据与待核事实 | 建议 |
| --- | --- | --- |
| 先入俄境数据库？第18(5)条、23-ФЗ | **LEGAL REVIEW REQUIRED**：收集俄公民资料时，录入、系统化、积累、存储、更新、提取不得使用境外数据库，除第6(1)条第2、3、4、8项例外。普通 B2B 询盘没有已证实例外，网站语言、国别字段或 IP 不等于国籍。不能把法规简化为“先写俄罗斯，随后同步任何地方”。 | 俄语入口一律按俄公民可能提交设计，不为分流收集护照；首次录入及后续主存放、更新、恢复全部在俄境。后续跨境单独审批。 |
| Vercel 境外首次接收？第18(5)、12、19条 | **VERIFIED**：现网 `iad1`，Draft 接收端在 Vercel 函数之后。**INFERRED**：保留 JSON 代理会让正文在入俄库前经过境外 CDN/TLS 或函数；仅反向代理/瞬时处理是否构成第18(5)条所指使用境外数据库须结合日志和缓存事实判断。 | 不批准该代理接真实俄语正文。浏览器直接连接俄境 TLS 终止的入口；不经 Vercel rewrite/CNAME 代理、外国 WAF、验证码或 APM 转发。 |
| 中国主体，第1(1.1)、6、9、18.1、19、22.1条 | **LEGAL REVIEW REQUIRED**：外国法人面向俄公民，以合同/其他协议或同意处理时须评估属地外适用。业务品牌不等于运营者；交易由谁决定目的/手段、联系人是否为合同当事人、受托还是独立接收者、当地责任人和制裁/供应商签约能力均 **UNKNOWN**。B2B 联系人姓名、个人工作邮箱/号码属可识别信息；公司主体名称本身通常不同。 | 逐目的选择第6条依据；企业合同不自动为每位员工提供合同依据。若用同意，按第9条单列、具体、知情、可证明/撤回，不与政策确认或营销捆绑；律师确认是否需特定形式。按第18.1、19条建立俄语政策、内部制度、安全措施，按第22.1条任命负责人。 |
| 第22条普通通知 | **LEGAL REVIEW REQUIRED**：一般在开始处理前通知，除适用的法定例外；自动化网站收件没有已证实例外。运营者是否已有登记及覆盖新目的、俄境库地址、处理方、措施/跨境字段 **UNKNOWN**。 | 核验 [RKN 运营者通知入口](https://pd.rkn.gov.ru/operators-registry/notification/form/)，由律师确认主体、备案/变更及证明。不把旧登记视为覆盖新签约主体。 |
| 第12条跨境通知及中国名单 | **VERIFIED**：中国在第253号令名单内；265-ФЗ 以有效名单为基准，不能仅凭加入某公约。**LEGAL REVIEW REQUIRED**：计划传输时，先获得第12(5)条适用的接收者、保护、终止及必要法域资料，提交与第22条分开的事前通知。按第12(9)–(11)条核对名单内/外启动条件：名单内一般可在通知后按规则开始并受限制决定约束；名单外原则上等审查期限，通常十个工作日并核对补件、暂停和禁令。任何国家都不是免通知或免本地化。 | 按每个实际收件主体、账号服务、访问地及再转交列清单；由律师核查适用程序、现有通知是否覆盖和限制决定。提交 [跨境表单](https://pd.rkn.gov.ru/cross-border-transmission/form2/) 不在本阶段。 |
| 中国销售远程看俄库 | **LEGAL REVIEW REQUIRED**：第3条的提供/访问、跨境定义和第12条。仅查看、远程桌面或 VPN 不证明没有跨境提供；集团员工身份、自有运营者还是外国接收者、终端地点/缓存/导出均 **UNKNOWN**。 | 先按跨境路径审查，不批准就不授境外可识别访问。批准后按需显示/脱敏、按案件授权，禁止本地下载；门户、MFA 与审计保留在俄境，独立核对身份厂商。 |
| 邮件、备份、日志、监控和技术支持 | **LEGAL REVIEW REQUIRED**：第6(3)、12、18(5)、19条。完整邮件给外国邮箱、远程运维查看、境外副本/日志平台可构成处理或跨境提供；以实际主体、字段和存取地而非商品品牌判断。随机编号若能关联个人仍是间接标识。 | 俄境备份/WAL、日志和灾备；默认阻断外国支援对正文/密钥的访问。外发通知最小化并先审邮件链。尚未批准时，仅做俄境门户提醒或不含单条关联标识的通用通知（仍核阅邮件元数据）。 |

## D. 三家俄境数据库候选与高风险选项

**LEGAL REVIEW REQUIRED**：另核 [2026-11-02 第802号总统令](https://base.garant.ru/415210945/)及后续实施规则是否影响所选俄境机房容量、故障恢复或俄方资源运营者。该令有特定主体和临时境外算力批准程序，不作为本项目自行绕过 152-ФЗ 的依据。

**VERIFIED** 仅指公开产品能力；所有租户的实际主/备/日志位置、合同主体、分包商、人员访问地、报价、时延仍 **UNKNOWN**。均需拿到俄境位置保证与处理协议，确认非俄灾备默认关闭、跨境远程支持是否能禁止。不得仅凭云区标签验收。

| 候选 | 地区、主库与备份 | 安全、可用性和扩容/迁移 | 成本、运营与优先级 |
| --- | --- | --- | --- |
| **Yandex Cloud Managed PostgreSQL** | **VERIFIED**：可选俄罗斯计价区；支持日常备份和 PITR。确认合同限定俄罗斯区的物理主/副本、备份/WAL 与控制平面日志；俄罗斯站点和其他国家产品不可混用。 | **VERIFIED**：[HA 产品](https://yandex.cloud/ru/services/managed-postgresql)公开写 99.95%、读 99.99%（对应 HA，非端到端 SLA）；[备份](https://yandex.cloud/ru/docs/managed-postgresql/concepts/backup)、可移植的 pg_dump/restore 或逻辑迁移。落实私网/TLS、角色、审计与加密证据；同区 API，容量可横向/纵向按适用配置调整。 | [价格](https://yandex.cloud/ru/docs/managed-postgresql/pricing)按节点计算、盘、超额备份、出流量。**INFERRED 首选**，以合同、跨境支持阻断及签约可行为前提。 |
| **Selectel Managed PostgreSQL** | **VERIFIED**：[莫斯科、圣彼得堡等俄境池](https://docs.selectel.ru/en/managed-databases/about/managed-databases-availability-by-location/)可用，亦有境外池，禁止把境外池当灾备。[托管备份和 WAL](https://docs.selectel.ru/managed-databases/postgresql/backups/)支持 PITR。 | **VERIFIED**：[SSL/私网及连接池](https://docs.selectel.ru/en/managed-databases/postgresql/connect-to-cluster/)，[副本集 SLA](https://docs.selectel.ru/en/managed-databases/postgresql/cluster-fault-tolerance/)写 99.95%、读 99.99%；可选节点配置，以标准 PostgreSQL 逻辑导出迁移。盘加密、查询审计、控制平面与供方支持需核合同。 | [按量与池价](https://docs.selectel.ru/en/managed-databases/about/payment/)；需并报节点、副本、备份、跨池恢复及支持费。**INFERRED 第二选择**，如可签更严格的地域/运维承诺，可升首选。 |
| **VK Cloud DBaaS PostgreSQL** | **VERIFIED**：[产品页](https://land.vkcloud-static.ru/databases/)列出 PostgreSQL 和集群模式；优先要求俄罗斯节点的书面清单，**UNKNOWN**：拟签规格能否覆盖俄境备份/PITR、日志区和灾备不跨境。 | **UNKNOWN**：所选版本的 SLA、故障域、静态加密、审计功能与导出权限，均需厂商方案佐证；要求私网连接办公 API，测恢复、读写延迟和 pg_dump 迁出。 | **UNKNOWN**：俄区节点/存储/备份/监控/支持单价及合同主体，向 Jason 提交询价项目，不代注册。**INFERRED 备选**，证据不足时不选。 |
| **俄境自管 PostgreSQL / 全球托管** | **INFERRED**：俄境自管可明确定址，但跨机房副本、备份和管理员全由团队配置；默认海外 Vercel + 海外 DBaaS 或全球自动复制会新增境外入口/主副本，不适合本需求。 | 自管要求当班 DBA、升级、WAL、密钥、两故障域、日常审计和恢复演练；普通 VPS 单点不等于 HA。 | 自管裸机报价不等于长期 TCO；含 DBA、告警、恢复值班。无俄罗斯专用边界和合同的全球方案为高风险，排除。 |

**INFERRED**：统一询价两档：隔离 QA 单节点（仅合成数据）及正式俄境双区/多节点 HA；分别列计算、盘、PITR、独立恢复副本、API/worker、日志、流量、支持、税费和运维。先测俄境端到端提交 p95、跨区恢复、上游邮箱失败下的队列堆积；没有实测不能给耗时或成本总额。销售只用门户，不连接数据库。

**VERIFIED / 成本量级示例**：[Yandex 英文价目](https://yandex.cloud/en/docs/managed-postgresql/pricing)公开示例为三个 2 vCPU / 8 GB 节点、计算资源 0.1921966908 美元/小时。按 720 小时，**INFERRED** 仅计算约 138.38 美元/月，未含盘、超额备份、独立 API/worker、监控、税及支持；不是中国主体可签价格或采购建议。Selectel 和 VK 同规格需按俄境区与合同币种比价，不捏造报价。

## E. 公司邮箱核查

| 项目 | 证据及处理 |
| --- | --- |
| 域与邮件路由 | **VERIFIED**：仓库公司地址域为 `eshsiregroup.com`。公开 MX 指向 `hzmx01.mxmail.netease.com` / `hzmx02.mxmail.netease.com`（优先级 5/10）；**INFERRED** 接收由网易企业邮承接。MX 不能证明出站提供方、实际机房或合同法人。旧网站发信代码为 Resend，不等于网易 SMTP。 |
| SMTP 与认证 | **VERIFIED**：[网易公开 SMTP 配置](https://www.mail163.com/help/wang-yi-qi-ye-you-xiang-qie-huan-gong-gong-zhang-hao-he-gong-gong-you-xiang-zhi-nan.html)列 SSL SMTP 465。DNS SPF 为 `include:spf.163.com -all`，DMARC 为 `p=quarantine`、报告指向网易域。**UNKNOWN**：本租户 SMTP/API、DKIM selector/签名、实际发送域 SPF/DKIM 对齐、授权码轮换及出站限制。不得猜 selector 或发送探测邮件。 |
| 送达与处理范围 | **UNKNOWN**：法人和合同、邮件传输/落盘/灾备及管理访问地、邮件日志留存、分包商、投递率、退信/限流/回执、自动归档和转发。需 Jason 提供管理员截图、经遮盖的发信头/域对齐和送达统计（无客户资料）、合同/数据处理协议，不提供密钥。SMTP 250 只代表交付给服务器，不等于销售收件。 |
| 通知内容 | **LEGAL REVIEW REQUIRED**：获批后允许最小通知：新询盘、随机编号、SPC/LVT、时间、门户通用入口。编号仍可能被关联，不放姓名、电话、邮箱、WhatsApp、正文、来源、销售链接中的凭证或编号；禁止回复带原始资料、自动转发和公开附件。未批准前只留俄境门户通知，不能把邮箱当主存储。 |

## F. 推荐架构（待审批）

```mermaid
flowchart LR
  Site["Vercel：公开内容 / SEO"] -->|普通导航，无字段| Form["俄境专用询盘表单与 TLS 入口"]
  Visitor["客户浏览器"] -->|直连 HTTPS POST| Form
  Form --> API["俄境 API：验证 + 全局防刷"]
  API --> Tx["俄境 PostgreSQL：同一事务 lead + outbox"]
  Tx -->|提交后返回匿名回执| Visitor
  Tx --> Backup["俄境加密副本 / PITR / 恢复"]
  Tx --> Worker["俄境 Worker：租约 / 重试 / 失败队列"]
  Worker -. "审批后，最小载荷" .-> Email["公司通知邮箱"]
  Tx --> Portal["俄境销售门户 / MFA / 审计"]
  Portal -. "审批后，仅授权字段" .-> Sales["中国销售"]
```

**INFERRED**：首选将含输入控件的页面本身放在俄境专用 origin（如待批准的询盘子域），不仅改 API 地址；现有 /ru 保持公开内容及只导航按钮。没有国外代理/TLS 终止、会话回放或跨域第三方脚本；俄境入口限域、可验证 TLS 和私网。优先同源 POST，不需要开放跨域 CORS；接收端独立于 Vercel 项目。出现故障显示未确认并允许同键重试，不回退到境外表格/邮件。选适用托管 PostgreSQL，俄境 Node/TypeScript API、worker 及自管或经审身份门户。俄区邮件投递不等于网易 SMTP 天然合规。

**INFERRED**：同一事务为 `leads` + 首事件 + 必要告知记录 + `notification_outbox` 写入，约束 `(environment, submission_key)` 唯一。存规范载荷的服务端 HMAC 比对同键修改，返回 409；妥善保存键直到重试窗口结束。仅 COMMIT 后返回原始 ID 和首次标记；失败返回通用错误。Worker 以行锁跳过已领任务、可过期租约、指数退避和抖动；只保存有限错误码，到达阈值送失败队列、告警并允许授权销售重发同一逻辑通知。SMTP 存在“已发未确认”，不能承诺精确一次投递；用供应商幂等、稳定 Message-ID、失败人工核查降重。

## G. 数据表（建议，不迁移）

| 表 | 字段与最小化 |
| --- | --- |
| `leads` | `inquiry_id UUID PK`、环境/幂等键/载荷摘要、`product_type` 枚举、`company_name`、可选 `customer_name`、首选联系渠道及 **只一个** 必要联系方式（email/phone/WhatsApp 分列可空且验证）、`country`/选填 city_or_port、数量和单位、结构化要求、限长可选留言、UTC created_at、status、到期规则。不要重复联系方式，不收护照/国籍、地址、出生信息；来源参数单列且可删减，不把完整 URL 或 IP 永久附到 lead。 |
| `lead_events` | ID、inquiry_id、event_type、UTC event_time、operator_id 或 service_id、from/to_status；不放客户资料或整行快照，追加权限，随合规保留期处理。 |
| `notification_outbox` | notification_id、inquiry_id、允许的 recipient_role 或 alias、channel、template_version、status、retry_count、next_retry_at、lease_until、last_error_code、provider_ref、sent_at；逻辑通知键唯一，不复制联系字段、正文、URL 凭证或原始供应商错误。 |
| `consent_records` | inquiry_id、privacy_policy_version、notice_shown_at、legal_basis_reference；只有实际同意才记录 consent_type、version、scope、consent_timestamp、withdrawn_at，标识独立可撤回营销同意；阅读确认不是同意。已确认版本正文另存受控文档；不默认留全 IP。 |
| `admin_access_logs` | operator_id、action、UTC timestamp、inquiry_id、result、purpose/ticket（必要时），涵盖读取/显示/导出/删除/通知重试；与普通访问日志隔离，防篡改和短留存，且关联 ID 仍按个人数据保护。 |

## H. 安全、权限与统计

- **INFERRED**：外部 HTTPS/HSTS、内部数据库 TLS 验证和私网；静态加密与俄境密钥/KMS，区分运行、迁移、恢复账户。API 只写、后台只按需读；MFA/SSO、短会话、撤权、人员地理范围和告警。销售限已分配案件，默认无批量导出；主管只可分配和重发最小通知；隐私管理员可执行更正删除但需审批留痕；开发只看合成/脱敏数据，无默认生产读取。紧急访问限时双人审批，有国家位置审计。
- **INFERRED**：俄境全局限流、IP 短时最小化/截断或带密钥匿名化（可关联仍按个人数据管）、体积限额、字段枚举、同源/CSRF、honeypot 和本地防刷。错误码与关联请求号，禁正文/查询串/密码/第三方原始错误进普通日志。俄境加密不可变备份、周期恢复演练；删除主库/UI/索引与队列的个人资料，按获批保留期老化备份，恢复须重放删除记录。异常隔离、保存审计证据、暂停外送、交隐私负责人评估第21条泄露通知时限（通常初报 24 小时、补报 72 小时，律师确认触发和计时）。
- **VERIFIED**：旧 GA4 目标不代表持久保存。Draft `generate_lead`、`lead_submit_success` 只在生产首次正回执触发，测试、失败、重复不计；新版俄语统计有审批开关，Preview 不加载，Metrica 需同意；Webvisor/自动链接关闭，表单有官方排除标记。[Metrica 标记](https://www.yandex.com/support/metrica/en/code/html-markup)、[GA4 增强测量](https://support.google.com/analytics/answer/9216061)。正式账户配置及自动采集仍 **UNKNOWN**。
- **INFERRED**：俄境表单和门户不加载外部统计。继续保留其他公开页面现有 GA4/Metrica 的能力，但俄语端按适用批准启用；手动白名单 `whatsapp_click`、`email_click`、`phone_click`、`product_page_view` 仅是点击/浏览，非线索。旧 `catalog_download` 不作为询盘。转化建议用受审的专用分析 outbox 和幂等账本，或仅发首次已确认浏览器事件（可能漏报，不用重放追补）。分析供应商无可靠幂等能力时不要宣称端到端严格一次。不得传客户信息、内部 ID、查询串或自由文本；UTM 来源白名单、yclid/设备标识可关联用户，隔离、短留存，禁止将 IP/Cookie 用作主存或任意跨境送出。

## I. 跨境数据清单（实际与目标分开）

| 环节 / 数据 | 现有服务与处理地 / 存储地 | 跨境及合同审查 |
| --- | --- | --- |
| 浏览、填表 | **VERIFIED** Vercel 公开页面；草稿在浏览器，非主库。浏览含 IP、UA、Cookie、来源码。边缘实际国家及访问日志存储 **UNKNOWN**。 | **LEGAL REVIEW REQUIRED**：浏览也是独立数据流。新表单页迁俄境并隔离第三方脚本；不能因 Vercel 只提供内容就假定没有 IP 等处理。 |
| HTTP POST / CDN / 验证 | **VERIFIED** 旧链路 Vercel，部署 `iad1`；Draft 候选同样先 Vercel 再向接收方。姓名、联系人、公司、邮件/号码、目的地、留言及请求 IP；请求日志正文及落盘 **UNKNOWN**。 | **INFERRED** 有境外接收风险。改俄境直连；供应商处理协议、无境外正文/日志记录证据。 |
| 库、任务、备份 | **UNKNOWN** 无获批已部署俄区独立库/队列或备份证据，旧开发 JSON 非生产存储。目标：俄区 DB、outbox、WAL、加密副本。 | **LEGAL REVIEW REQUIRED**：数据主副本全俄境；密钥、恢复操作和分包商也纳入合同。 |
| 邮件 | **VERIFIED** 旧码 Resend；入站 MX 网易。实际服务/副本/日志国家 **UNKNOWN**，旧邮件可含完整业务和个人资料。 | **LEGAL REVIEW REQUIRED**：明确发送器、中继、接收方、灾备及转发。审批后只发最小通知，非数据库。 |
| 销售/技术访问 | **UNKNOWN** 旧邮件访问地点、设备归档及供应商运维位置；未发现已部署俄语门户。 | **LEGAL REVIEW REQUIRED**：中国销售、外国运维和供应商支持都列为潜在跨境；访问本身审查，禁止导出不等于无跨境。 |
| 日志 / 错误监控 | **VERIFIED** 旧入口可打 IP 和错误，Draft 专用路由不主动打印正文。厂商日志、Drain、备份/告警目的地 **UNKNOWN**。 | **LEGAL REVIEW REQUIRED**：海外 IP、ID、错误回显、支持工单均可能涉及个人资料；俄境最小化日志、合同保障，禁止录屏和正文采样。 |
| GA4 / Metrica | **VERIFIED**：现有 Google 标签代码，Draft 有 Yandex 计数逻辑和开关；实际统计账号接收国、存储国、第三方 Cookie/标识符和留存 **UNKNOWN**。 | **LEGAL REVIEW REQUIRED**：IP、浏览器/广告标识、来源或路径可能识别用户。与询盘正文隔离，核对默认事件、合规依据、供应商及跨境程序。 |

## J–K. 待 Jason 和律师确认、俄语告知草稿

- **UNKNOWN / Jason**：注册名称/地址、哪一主体运营和签约、俄罗斯当地人员/代表与负责人的身份、既有 RKN 登记和通知；销售/支持访问国家、访问人员、终端及导出；公司邮箱合同、说明、授权 SMTP 模式、地域及邮件头/签名证据；各数据库厂商地域说明、DPA、分包商、密钥、留存与恢复、预算/许可。不要提供密钥或真实客户记录。
- **LEGAL REVIEW REQUIRED / 律师**：第1(1.1)条适用和身份、第6条逐目的合法依据与委托合同、第9条形式与撤回、第18(5)条在现网/新入口及初始数据库的适用、第18.1/19/22.1条制度/负责人、第22条备案及第12条分类审查和事前通知。明确销售远程阅读、邮件编号、运维、备份/日志、统计的允许边界、通知与留存。确认销售营销同意另行且默认不选中。上线日前重新核对法规和 RKN 个别限制。
- **VERIFIED**：[现有俄语告知](../src/app/[locale]/privacy/page.tsx)是简要说明，不覆盖运营者法定名称地址、字段/处理依据、实际处理商和国家、留存/删除、负责人、权利渠道和独立同意证据。现有勾选只是已阅读。不得发布下面的未审草案。

> **ПРОЕКТ. НЕ ПУБЛИКОВАТЬ ДО ЮРИДИЧЕСКОГО СОГЛАСОВАНИЯ.** Оператор: [полное наименование и адрес]. Ответственный: [контакт]. Мы используем сведения из формы, чтобы обработать запрос по SPC/LVT, подготовить предложение и ответить по выбранному каналу. Категории: [контакт, организация, параметры заказа и согласованные технические данные]. Основание: [подтверждённое основание по каждой цели]. Первичная база: [российская площадка]. Обработчики и получатели: [наименования, цели, страны]. Трансграничный доступ: [подтверждённые условия либо его отсутствие]. Срок хранения и порядок удаления: [сроки]. Для доступа, исправления, удаления или отзыва согласия (если оно было основанием): [канал и порядок]. Не включайте паспортные данные, платёжные реквизиты и данные третьих лиц без основания. Ознакомление с политикой не является согласием. Если требуется согласие, оно оформляется отдельно; маркетинговые рассылки не являются условием ответа.

## L–M. 下一阶段与上线判据

1. **INFERRED**：先审旧俄语生产入口仍可能走 Resend/webhook 的风险及合法暂行处理（不在本阶段变更）；Jason 与律师批准目标数据路径、供应商和地域后才进入 Phase 2。先确定哪些跨境可完全避免，其余由运营者办理第22条和第12条适用程序并保留凭据。
2. 建隔离的俄罗斯验证环境（只用虚构资料），做俄境 DNS/TLS 私网、Postgres 结构、事务回执、outbox、门户与角色。验证浏览器网络和供应商配置不存在境外正文，审查 TLS 终止、日志、队列、备份/恢复、身份服务、供应商支持和合同。故障恢复、拦截或回滚只切至俄境恢复方案或关闭表单。
3. **验收**：跨实例并发同键只写 1 条 lead 和 1 条逻辑通知；同键不同载荷 409；DB 失败无成功/无埋点；提交后响应丢失可用同键查回；SMTP 退信、超时和 worker 崩溃不丢询盘且可重试/人工处理；授权测试邮箱能看到合成通知、无个人数据。验收俄境恢复和再删、MFA/越权/导出限制、日志无正文、俄区 p95/RPO/RTO 经 Jason 签准；统计只在隔离账号验收，测试/失败/重复不计。
4. **放行**：经理签准需求和批准版本，律师书面确认真实数据、跨境流程/通知、发布版俄语告知与保留期；独立安全评审验证俄境备份、异常日志和应急演练。生产发布、启用渠道/统计、导入历史数据均需另外授权；现有博客、Yandex 文件和其他语言站不在变更范围。

## 结论

1. **INFERRED**：目标架构可以进入合成数据验证设计；当前架构不能批准真实俄语询盘。
2. **LEGAL REVIEW REQUIRED**：本业务无已证实例外，按俄公民数据设置俄罗斯境内独立主数据库、首次收集端和备份，避免先经境外 JSON 代理。
3. **INFERRED**：Vercel 继续承载公开内容、产品/博客/SEO 与无敏感资料的页面；访问元数据及可选统计仍单独审查。不要用它中转俄语真实表单正文或销售门户资料。
4. **INFERRED**：未批准前不要让姓名、可识别企业联系人、邮箱/电话/WhatsApp、完整留言、可关联标识、数据库/WAL/监控副本进入境外系统。
5. **LEGAL REVIEW REQUIRED**：公司邮箱可作获批后的最小通知渠道，不承载完整询盘或作为持久化依据。
6. **LEGAL REVIEW REQUIRED**：先确认运营者、依据与俄境落地，核实/完成第22条处理通知；计划跨境的逐条评估接收方及名单、合同、适用等待期与第12条事前通知。
7. **INFERRED**：实施优先选择签约及地域证据合格的俄罗斯 Yandex Managed PostgreSQL（Selectel 备选），配俄境直连 Node API、同事务 outbox、俄境 MFA 销售门户与俄罗斯备份，批准后再向公司邮箱发最小通知。
