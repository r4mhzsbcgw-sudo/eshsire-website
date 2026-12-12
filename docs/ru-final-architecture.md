# ESHSIRE 俄语询盘最终候选架构

承接 [Phase 1 数据流与合规审计](ru-lead-data-architecture-review.md)。Vercel 提供公开页面；`/ru/contact` 在明确批准后只导航到固定的 `https://lead-api.eshsire.com/`，查询串仅为产品键。独立表单和后端计划在同一俄境 origin。Vercel 候选版旧俄语代理路由已删除，不接表单正文，不回退至旧 CRM。英文及其他语言现有链路不改。

## 地域与备选

首选 Yandex Cloud Managed PostgreSQL 俄罗斯区，备选 Selectel 俄境池。VK Cloud 保留第三候选，不另增供应商。Phase 1 已核实公开 HA、备份/PITR 及价格结构；真正的机房地址、账号主库/备份/WAL、日志及灾备区、密钥管理、支持人员国别、合同/DPA/分包商和租户报价仍待合同证明。不能把公开 HA SLA 或区域名当作合规承诺。网易 MX/SPF/DMARC 证据保留在 Phase 1；出站 SMTP、DKIM 对齐、实际邮箱地区及送达仍待确认。

## 服务与配置

- `services/ru-leads` 独立 Node 进程。俄境 TLS 入口转发至同机 loopback，不得经过 Vercel、海外 CDN 或可见正文的境外 APM。生产 PostgreSQL 校验 CA，拒绝 URL 查询覆盖 TLS。管理入口由获批 OIDC 网关在俄境注入签名访问令牌，覆盖客户端 Authorization；验证 issuer、audience、exp、MFA claim、短有效期，角色从本地库读取。必须验证所选身份供应商的 `amr` 语义、私有入口和令牌类型，未经批准不部署网关。客户端不保存管理令牌。
- API 严格同源 CORS、体积/字段/格式校验、honeypot、数据库共享限流。私有 TLS 入口必须覆盖 `x-internal-client-ip`，正文和请求标识不写日志；速率桶为短时 HMAC 而非原 IP，按批准策略清理。幂等键为 UUID，HMAC 校验相同载荷。事务同时提交主记录、历史、告知记录与 outbox，随后才返回 201（重试同键 200、改变 409）。
- SQL migration 建 `leads`、`lead_events`、`notification_outbox`、`consent_records`、`admin_users`、`admin_access_logs` 及限流表。按 UTC、外键与索引。匿名化删除正文/备注与同意记录、取消通知、保留最小审计和不可重用键；备份老化和删除重放必须另行配置并验证。没有默认的法律保留期限。
- 后台支持筛选、详情、状态、备注、访问审计及隐私角色清除。完整资料需环境开关与指定用户权限同时允许。导出默认始终拒绝；正式角色按案件授权/地理限制由获批网关策略补齐。现有代码不能自行判断访问人的合规国别。
- Worker 从 outbox 加租约，失败按退避重试，超限记 dead 和无资料的错误告警。公司 SMTP 只在批准后配置，邮件不带联系方式、姓名、留言。SMTP 最后确认丢失时稳定 Message-ID 有助去重，但不能保证严格一次；请配套投递监控与人工复核。调度器应在俄境以短间隔运行 `worker` 命令。

| 开关/参数 | 用途 |
| --- | --- |
| `RU_LEAD_ENTRY_APPROVED` | Vercel 只控制正式入口链接，Preview 始终关闭。 |
| `RU_LEAD_LEGAL_APPROVED` / `RU_LEAD_RESIDENCY_APPROVED` | 独立服务真实收件双审批。还必须提供 `RU_LEAD_NOTICE_FILE`、`RU_LEAD_NOTICE_VERSION`、`RU_LEAD_BASIS`，同意模式单独配置。 |
| `RU_LEAD_MAIL_APPROVED` | 独立 SMTP 审批，另需 `SMTP_HOST/USER/PASSWORD/FROM/TO`，不得共享给前端或 Vercel。 |
| `RU_LEAD_ADMIN_APPROVED` / `RU_LEAD_DETAILS_APPROVED` | 后台、完整资料两个独立门槛。需 `OIDC_ISSUER/JWKS_URL/AUDIENCE` 和审查后的本地账户记录。 |
| `DATABASE_URL` / `PG_CA_FILE` / `RU_LEAD_DIGEST_KEY` / `RU_LEAD_RATE_KEY` | 俄境连接、CA及不同用途的服务端密钥。禁止写进仓库。 |
| `RU_LEAD_MODE=synthetic` | 只允许本地 DB，禁止真实 SMTP。仓库的 Compose 提供本地容器流程。 |

运行：`node services/ru-leads/run.mjs migrate`、`serve` 或 `worker`。所有生产开关默认关闭。

## 统计边界

独立表单/后台没有 GA4、Metrica、Webvisor 或第三方代码；不跨域传回联系人、正文、号码、询盘 UUID 或带参 URL。公开站保留原获批后加载的产品浏览、联系点击和真实目录下载钩子。仅在审批并启用 `RU_LEAD_MEASUREMENT_APPROVED=1` 后，非测试首次事务可写入本地 `generate_lead` / `lead_submit_success` 事件意图，两项各一次。**尚未实现外部成功事件转发**：须批准只传允许的信号、能消费一次的方案，并验证供应商去重与测试账号，不能在俄境表单里直接加载跟踪。

## 俄语告知（草案，不发布）

> ПРОЕКТ. НЕ ПУБЛИКОВАТЬ ДО СОГЛАСОВАНИЯ. Оператор: [название, адрес и контакты]. Мы обрабатываем сведения из запроса по SPC или LVT, чтобы подготовить предложение и ответить по выбранному каналу. Категории данных: [перечень]; основания и сроки хранения: [подтверждённые сведения]. Первичная обработка и хранение: [площадка в РФ]. Получатели и условия доступа: [согласованный перечень]. Трансграничная передача: [утверждённое описание]. Запросы на доступ, исправление, удаление или отзыв согласия направляйте [контакт ответственного]. Согласие на маркетинг не входит в условия рассмотрения заявки.

运营者、合法依据、留存、用户权利、处理商与跨境路径由俄律师核对。技术实现不等于合规批准。
