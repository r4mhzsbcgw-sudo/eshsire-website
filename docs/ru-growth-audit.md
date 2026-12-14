# ESHSIRE 俄语站审计与 Preview 验收

基线：2026-12-10，生产域名 www.eshsire.com，仓库 `main` 基线 `4574ee0`。以生产 HTML、robots 和 sitemap 为准。无生产发布授权。

本文件记录首次改版基线。后续 PR #5 的分支整改、发布拦截事项和 Yandex 操作清单见 [最终审核](ru-growth-final-review.md)。2026-12-10 复核时现网已为 `5352edf`（仅新增 Webmaster 验证文件），LVT 仍未上线。

| 页面 URL | 生产问题 | SEO 影响 | 转化影响 | 修改方案 | 验收结果 |
| --- | --- | --- | --- | --- | --- |
| /ru | HTTP 200，俄语首屏后仍展示含英文及地名的轮播，描述列出具体产地 | 语言与市场不一致 | 俄语访客无法快速选择 SPC/LVT | 俄语专用首屏和选品入口，保留其他语言轮播 | 首页、LVT 入口与正式 canonical：Preview HTTP 200。 |
| /ru/spc-flooring、/ru/spc-flooring/specs、/ru/spc-flooring-for-distributors | HTTP 200，自指 canonical，型号条件、包装与采购入口需核对，批发页描述含具体地名 | 产品与批发意图需分开 | 询盘未自动带入产品 | 规格、批发意图拆分，统一链接 | 两条产品路径 Preview HTTP 200；规格页和 SPC 语言标记通过本地构建检查。 |
| /ru/lvt-flooring | HTTP 404，仓库与地图无该路由 | 无独立 LVT 搜索入口 | 无 LVT 路径 | 俄语独立产品页，胶粘式与自粘式分开，未核实规格不填 | Preview HTTP 200，自指 canonical，已进入 sitemap，其他语言未生成 LVT 页面。 |
| /ru/contact | HTTP 200，标题只写 SPC，公司/数量/城市未必填，后端接受邮件或 webhook 成功 | 产品覆盖不足 | 邮件成功不等于持久化保存 | 移动表单、独立保存回执与通知，俄语数据不走原 CRM | 本地隔离收件、失败重试和去重通过；Preview 真实接收端未配置。 |
| /ru/factory、/ru/about | HTTP 200，具体工厂省份与北京公司名称出现在营销信息 | 品牌口径不一致 | 容易混淆生产与销售 | 仅对俄语营销页使用中国厂家口径与真实生产图片 | 本地产品站点检查通过，俄语页脚不显示具体地址。 |
| /ru/accessories、/ru/wall-panels、/ru/oem-service、/ru/certifications、/ru/faq | HTTP 200，英文 H1 或元数据，认证基线含未经逐型号核对的范围 | 俄语相关性、可信度下降 | 难以理解规格与条件 | 本地化正文及元数据，认证只谈逐型号资料核对 | 本地构建：俄语 H1、元数据、自指 canonical 均通过。 |
| /ru/applications/*、/ru/spc-flooring-oem-manufacturer、/ru/spc-flooring-container-loading、/ru/wall-panel-supplier-china、/ru/mixed-container-spc-flooring-wall-panels | HTTP 200，页面主题/正文或元数据为英文 | 语言标注与实际内容不匹配 | 项目采购信息难读 | 在原 URL 增补俄语正文、采购问题与入口 | 本地构建：俄语 H1、元数据、自指 canonical 均通过。 |
| /ru/blog、/ru/blog/* | 目录与地图中的文章 HTTP 200，已批准文章和排期需要保留 | 无需改现有 canonical 或日期 | 可加入产品入口 | 只改模板导航，不改文章正文、日期、排程和 URL | Preview 首篇到点前 404、到点后 200；本地已到期文章检查通过。 |
| /ru/cases/*、/ru/projects/*、两个图片审查页 | 案例刻意 noindex，旧项目路径按仓库规则重定向。两个内部审查页仍英文且 noindex | 应保持不进 sitemap | 防止把示意图当成实际案例 | 保留重定向与 noindex，区分内部页和客户内容 | 本地旧项目重定向 308；内部审图页维持 noindex。 |
| 全站俄语 Header、Footer、隐私、追踪 | 通用品牌副标和 Language 可见，脚注含地址；已有 GA4，未见 Metrica 接入 | 新俄语专页需限定 alternates | 手机导航与数据说明不足 | 俄语移动导航、隐私说明、Metrica 默认关闭，保持现有 GA4 | 本地手机与桌面布局检查通过。Preview Metrica 尚未启用。 |

现网 sitemap 实测快照含 36 个俄语 URL，均返回 200。新文章随现行排期出现，数量会随时间变化。生产 `robots.txt` 允许抓取；内部审查页不入地图。
