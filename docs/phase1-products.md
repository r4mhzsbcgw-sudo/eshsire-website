# Phase 1: product and landing-page intent

Use the locale-prefixed path for each row. These are editorial targets derived from the catalog and page content, not measured search volumes or ranking claims. Product pages answer "which specification?"; purchasing pages answer "how do I order?".

| Path after /en or /ru | EN target | RU target | Buyer action |
| --- | --- | --- | --- |
| /spc-flooring | wholesale click-lock SPC flooring | замковые SPC-покрытия: декоры и характеристики | Compare plank construction and samples |
| /lvt-flooring | wholesale dryback and self-adhesive LVT | клеевая и самоклеящаяся плитка LVT оптом | Confirm installation method, thickness and MOQ per SKU |
| /wall-panels | WPC and bamboo-wood fiber wall panels | стеновые панели из ДПК и бамбуково-древесного волокна | Compare panel profiles and finishes |
| /accessories | flooring and wall panel accessories | плинтусы и профили для SPC и стеновых панелей | Match thickness, profile and decor |
| /spc-flooring-for-distributors | SPC flooring for distributors | SPC-ламинат оптом для дистрибьюторов | Request a wholesale assortment quote |
| /spc-flooring-oem-manufacturer | private-label SPC flooring manufacturer | SPC под собственной торговой маркой | Submit packaging and sample brief |
| /wall-panel-supplier-china | wholesale wall panel supplier in China | поставщик стеновых панелей WPC из Китая | Request samples and panel quantities |
| /spc-flooring-container-loading | SPC pallet and container loading plan | план погрузки контейнера с SPC | Provide carton weights and pallet sizes |
| /mixed-container-spc-flooring-wall-panels | mixed container of SPC and wall panels | смешанная поставка SPC и стеновых панелей | Plan packaging across product lines |

LVT has reciprocal EN/RU equivalents only. The EN CTA opens general sales contact; RU keeps its product-specific inquiry. PVC ceiling panels appear in the English panel catalog and mixed-order material; do not describe them as WPC wall panels.

## Blog topic intent map

Proposed briefs, not new articles. Check the EN queue and RU inventory for an existing answer before commissioning. Link to the matching destination in the article language.

| Informational question (EN / RU) | Destination | Useful evidence in the article |
| --- | --- | --- |
| How do I read an SPC sample spec? / Как читать спецификацию SPC? | /spc-flooring | Annotated core, wear layer and backing fields |
| Which panel profile fits an interior corner? / Как подобрать профиль для внутреннего угла? | /wall-panels and /accessories | Profile cross-section and panel thickness |
| What belongs in a first distributor assortment? / Как собрать первую оптовую партию SPC? | /spc-flooring-for-distributors | Sample assortment worksheet |
| What should I check on a private-label carton? / Как проверить макет коробки под своей маркой? | /spc-flooring-oem-manufacturer | Artwork approval checklist |
| What should a panel sample request include? / Что указать в запросе образцов панелей? | /wall-panel-supplier-china | Decor, section and matching trim fields |
| What inputs determine pallet count? / Какие данные нужны для расчёта паллет? | /spc-flooring-container-loading | Worked example with explicit assumptions |
| How do I combine flooring and panels? / Как объединить полы и панели в одной поставке? | /mixed-container-spc-flooring-wall-panels | Packing list grouped by product family |
| Dryback or peel-and-stick LVT? / Чем клеевая LVT отличается от самоклеящейся? | /lvt-flooring | Compare adhesive method and substrate preparation |

Evidence: EN category metadata uses src/i18n/dictionaries/en.ts; EN purchasing pages and the RU distributor page use src/content/landing-pages.ts. Other RU pages use src/content/russian-products.ts. No new routes, delivery promises or location claims are required for this map.
