# PR #5 最终 QA 报告

基准：`515e9f8db56750617481e3c3531ab204923dbc06`。只更新 [PR #5 原分支](https://github.com/r4mhzsbcgw-sudo/eshsire-website/pull/5)，保留 Draft。未合并、未部署生产、未修改生产环境变量。测试仅使用虚构数据，不发送客户邮件。未修改原有博客排期、文章和 Yandex 验证文件。

## 已完成及证据

| 项目 | 实测结果 |
| --- | --- |
| RU GA4、Metrica 与归因 | 本地浏览器拦截全部外部请求。授权前无标签请求、不写归因；同意后两种标签才初始化，广告来源才写入当前会话；撤回后清除归因并重新加载无标签页面。无批准开关时不展示授权入口、不加载标签。不是正式账号到数证明。 |
| Preview | [整改代码提交 `c9bdcf0` 的受保护 Preview](https://eshsire-website-kfu7bm31e-eshsire.vercel.app/ru) 已 Ready。认证实测 16 个语言首页，以及俄语隐私页、LVT、robots.txt、sitemap.xml 和 404：均有 `X-Robots-Tag: noindex, nofollow`，返回内容没有 GA4 或 Metrica 标签。Vercel 项目设置确认 SSO 已启用、排除自定义域；本轮未调整保护。 |
| PGlite 与 HTTP | 单 WASM 引擎，覆盖关闭接收、数据库失败不返回成功、重复提交、隐私公告待审、队列失败/死信/受限恢复、清理过期桶并保留活跃桶。PGlite 的镜像恢复不是 PostgreSQL 备份。 |
| 真实 PostgreSQL | 本地原生 PostgreSQL 16.11，12 个真实 `pg.Pool` 连接并发：相同键只产生一个首收件、不同内容冲突；3 个 Worker 在一条记录被行锁锁定时处理其他任务，解锁后处理剩余任务，无重复。验证过期清理；通过 `pg_dump` + `pg_restore` 恢复 9 笔虚构数据及 9 个已发送状态。发送由函数替代，无实际 SMTP。 |
| PostgreSQL 16 Docker | 本机无 Docker；[GitHub Actions run 48611993320](https://github.com/r4mhzsbcgw-sudo/eshsire-website/actions/runs/48611993320) 实际通过独立 Docker 集成步骤。同一套多连接、锁、Worker、清理及备份恢复断言在 `postgres:16-alpine` 执行，只用虚构数据，无生产凭据或发布权。复跑：`node services/ru-leads/pg16.qa.mjs --docker`。 |
| Worker | 提供 RU 主机 systemd 调度模板；测试多任务连续处理、积压/死信计数、失败重试、仅经批准的管理员恢复和审计。实际主机定时、告警接收仍未验收。 |
| 数据保留 | 加入 `intake_quota` 维护任务；不配置或不批准时拒绝执行。按配置的分钟数与窗口起始时间判断，始终保留当前活跃桶；没有预填法律保留期限。 |
| 隐私 | `/ru/privacy` 与独立 `/privacy` 共用待审状态和版本。合法正式文本只由独立服务批准后的单一版本提供；站点在生产入口获批后链接该来源，不维护第二份公告。接收仍关闭；合成测试开关不等于正式上线。 |
| LVT | 公开页、表单、后端均隐藏/拒绝第四种未确认的安装方式。厚度、耐磨层、安装方式仍独立，没有新增未经核实的 SKU、尺寸、库存、认证或照片。 |
| 构建、视觉及 SEO | 本地 Next.js 构建通过。生成 33 张截图：1440×900、1366×768、768×1024、390×844；含首页、SPC、批发、LVT、联系入口、实际表单及失败/成功。浏览器断言无横向溢出、唯一 H1、`lang=ru`、无 JavaScript 页面异常。SEO 脚本本地检查 37 个俄语站点地图 URL、63 个旧跳转及 Yandex 验证文件，未报错。ZIP 内含截图与两份机器结果。 |

## RU 运维交接（未启用）

- 仅部署到获批准的俄罗斯境内主机；数据库、备份、SMTP、身份网关、日志和告警接收路径须在经书面批准的边界内。模板不包含凭据，也不启用生产任务。
- Worker 模板为 `services/ru-leads/deploy`；按批量连续处理，批量和积压告警阈值须提供。将 `ru_lead_queue_alert`、`ru_lead_worker_failure`、`ru_lead_quota_cleanup_failure` 和对应 systemd 单元失败接入俄境监控；计数和状态可记录，不转发询盘字段。每天检查死信，先排除故障再恢复。
- 恢复使用已有 MFA 网关，启用恢复审批且具有活跃 `manager` 角色后，以同源 `POST /admin/outbox/{uuid}/retry` 恢复未删除的死信。成功写同事务审计；非死信或重复恢复返回 409。通知采用重试和固定 Message-ID，不宣称外部 SMTP 严格恰好一次。
- 清理任务必须显式设置 `RU_LEAD_QUOTA_RETENTION_APPROVED` 和经批准的 `RU_LEAD_QUOTA_RETENTION_MINUTES`。独立告知须提供经律师批准的文件、版本及处理依据；没有批准不启用统计或真实接收。

## 外部阻塞

- **律师 / Jason**：批准 RU 统计处理依据、披露文案及归因存储策略，确认限流桶及其余个人数据的保留期限，提供独立隐私告知的正式文本、版本和启用批准。
- **俄罗斯基础设施**：提供已签约/获批的主机、托管 PostgreSQL、同区备份和恢复权限、MFA 网关、俄区告警渠道及公司 SMTP。需要实地核对连通性、恢复演练、角色和告警真实送达，不能以本地替代。
- **正式统计**：提供 GA4 及 Metrica 授权。在批准的环境核对六个 Metrica 目标与 GA4 `generate_lead`、重复与联系点击不计为成功；本次未向正式账号发数据，未验证外部到数。
- **LVT**：第四种安装方式须由 Jason 确认俄语名称；图片、规格和证书继续只用有依据的资料。
