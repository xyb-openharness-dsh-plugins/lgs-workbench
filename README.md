# 小安宝 LgsPal · Lennox-Gastaut 综合征工作台

> **定位声明**：面向 Lennox-Gastaut 综合征（LGS · 小安宝 LgsPal · 罕见病 #44 · ICD-11: 8A62.0）患儿家庭与照护者的本机优先病程整理与就诊准备工具。**仅做客观发作日记、脑电指标、用药/非药物调控与急救预案整理，绝不作诊断、不替代脑电图判读、不推荐处方用药；所有结论与方案调整归小儿神经科/癫痫专科主诊医生。**（当前文档与合成示例均为 `0 患者访谈 · 0 临床审核`。）

---

## 疾病概要

### 1. 定义
Lennox-Gastaut 综合征（LGS）是一种多起病于儿童期（通常 1–8 岁）的严重难治性发育性癫痫性脑病（DEE），临床以特征性三联征为核心：① 多种类型的频繁难治性发作（特别是失张力跌倒发作、强直发作与非典型失神）；② 特征性脑电图异常（清醒期广泛慢棘慢复合波 SSW `< 2.5 Hz` 及睡眠期全导阵发快活动 GPFA `10–20 Hz`）；③ 认知迟缓与发育适应障碍。本工作台仅客观照录发作日记、视频脑电报告原话与发育评估量表，绝不系统推算诊断或疗效。

### 2. 医学资料规范和指南情况
对齐国际抗癫痫联盟（ILAE）Lennox-Gastaut 综合征临床定义与诊断标准、中华医学会儿科学分会神经学组《儿童 Lennox-Gastaut 综合征诊治专家共识》、WHO ICD-11（`8A62.0`）条目及 NCI CTCAE v5.0 药物不良事件对照（嗜睡、共济失调、肝酶升高、胃肠反应等），所有数值解读与处方调整均归小儿神经科主诊医生。

### 3. 目前治疗全景概要
覆盖多药联合抗癫痫治疗（丙戊酸钠、氯巴占 Clobazam、纯化大麻二酚口服溶液 CBD、卢非酰胺、拉莫三嗪、托吡酯、芬氟拉明等）、生酮饮食疗法（KD 4:1 / 3:1，监测血酮与胃肠耐受）、神经调控与外科干预（迷走神经刺激术 VNS 参数滴定、胼胝体切开术）及院外丛集性发作急救预案（咪达唑仑鼻喷/颊黏膜给药、直肠地西泮与防跌倒软盔）。已通过 ClinicalTrials.gov API v2 实采去重 **211 条** Lennox-Gastaut 综合征及难治性癫痫相关活动登记研究（`research/lgs/`，快照日期 `2026-11-25`），粗筛严格排除健康人群与预防性疫苗试验（判「硬性条件不满足」`pct: 0`）。

### 4. 发展趋势
面向 4 组 8 项核心指标（`DROP_ATTACK_FREQ`、`TOTAL_SEIZURE_FREQ`、`SSW_BURST_INDEX`、`GPFA_BURSTS_NIGHT`、`VABS_ADAPTIVE_SCORE`、`BAYLEY_OR_DQ`、`CBD_DOSE_MG`、`ALERTNESS_SEVERITY_GRADE`［离散节点］）与跌倒防摔、脑电放电负荷、生酮/VNS 调控及发育适应行为的长期全周期管理，结合私密记录三出口隔离（看板摘要 / 复诊导出 / AI 对话草稿）保护家庭隐私。

---

## 界面实渲截图墙（v0.1.0 · 1280×860 @2x）

| 1. 档案 A 看板（浩浩 7 岁 · 大麻二酚+氯巴占添加治疗） | 2. 4 组 8 项 194px 定高 3D 翻转指标卡 |
| :---: | :---: |
| ![档案 A 看板](docs/shots/v0.1/01-dashboard-overview.png) | ![3D 翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |
| 3. 多指标一图秀（曲线 + 泳道 + 离散节点） | 4. 发作监测与跌倒防护头盔记录 |
| ![病情一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![发作与防跌倒](docs/shots/v0.1/04-seizure-logs.png) |
| 5. 脑电监测（慢棘慢波 SSW / 睡眠 GPFA） | 6. 治疗历程与新增用药/VNS/生酮事件弹窗 |
| ![脑电监测](docs/shots/v0.1/05-eeg-monitoring.png) | ![新增治疗事件](docs/shots/v0.1/06-treatment-dialog.png) |
| 7. 临床试验三要素与 35 号 `.tc-score` 方块 | 8. 院外急救预案与单页急诊响应卡 |
| ![临床试验对账](docs/shots/v0.1/07-trials-match.png) | ![院外急救预案](docs/shots/v0.1/08-rescue-plan.png) |
| 9. 发育自理（Vineland 适应行为与发育商） | 10. `? 疾病概要` 整页浮窗（36 号） |
| ![发育自理](docs/shots/v0.1/09-adaptive-development.png) | ![疾病概要浮窗](docs/shots/v0.1/10-disease-primer.png) |

---

## 开发顺序与架构

- **数据层（`schema/` & `lib/db.mjs`）**：20 张规范化 SQLite 表，0 判读列；`lib/privacy.mjs` 的 `filterPublicRecords()` 负责看板摘要 / 复诊导出 / AI 对话草稿三出口私密隔离；支持 A/B 演示档案（`is_demo=1`）与「＋ 新建档案」（`is_demo=0`）并存。
- **前端工作台（`prototypes/v0.1/` → `public/`）**：9 大一级菜单 × 26 条叶子路由、250px 侧边栏、宁静深靛蓝/晨光淡金主题（`#2a4365` / `#1a2c42` / `#f7f9fc`）、194px 3D 翻转指标卡、全期独立归一化一图秀、治疗事件 `<dialog id="dialog">` 表单真实 POST 落库。
- **DSH 宿主插件（`dsh/` & `src/client.js` → `lib/client.js`）**：`customFrame: true`（业务区 65% / 原生 AI 面板 35%），直接挂载宿主 `conversation` 元素（不使用 `h(conversation)`），`agent-draft` 草稿只填不自动发送；`dsh/index.js` 同时注册 `/api/lgs` 与 `/lgs` 并导出 `uiReady()`。

## 本地验证与打包

```bash
npm run build
npm test
npm run check
npm run audit
node scripts/probe-lgs-m2.mjs
npm pack
```

感谢小x宝社区与 DataElement 社区。
