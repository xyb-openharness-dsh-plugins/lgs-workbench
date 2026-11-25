# Lennox-Gastaut 综合征患者工作台强约束核验表（DEV-REQUIREMENTS-2026-11-25）

> **立项日期**：`2026-11-25` ｜ **版本**：`v0.1.0` ｜ **包名**：`@xyb-community/lgs-workbench`
> **调研与审核状态**：`0 患者访谈 / 0 临床审核`。
> **原则**：本文件每一条硬约束都必须能通过一条明确命令或一张实渲截图核验，拒绝口头宣称“已完成”。

---

## 一、可执行门禁矩阵（R01–R14）

| 编号 | 强约束内容 | 验证命令 / 截图证据路径 | 通过判据 |
|---|---|---|---|
| **R01** | **前端语法与 CSS 未定义类双门禁前置** | `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .` | 语法错误 = `0`；未定义 CSS 类 `≤ 2`；且位于 `package.json` `scripts.check` 首两项 |
| **R02** | **零底本/他病种残留词** | `node scripts/check-derivative-leftovers.mjs .` + 全仓跨病种词表正则扫描 | 0 命中任何他病种代码名、品牌名或肿瘤残留术语；全局名限定 `window.LGS_APP` 与 `[lgspal]` |
| **R03** | **患者可见面禁词红线与零占位符** | `node scripts/check-wording.mjs . && node scripts/check-placeholder-free.mjs .` | 断言诊断/用药建议/预后/匹配度等禁词 `0` 命中；未替换模板占位符 `0` 命中 |
| **R04** | **L170 原生会话挂载与双路由前缀** | `node scripts/check-agent-pane-contract.mjs . && node scripts/check-route-prefix.mjs && node scripts/smoke-activate.mjs` | `conversation` 直接渲染不包 `h()`；同时注册 `/api/lgs` 与 `/lgs` 并导出 `uiReady()` |
| **R05** | **9 大一级菜单 × 26 条叶子路由 + 250px 侧栏** | `node scripts/probe-page-view.mjs` + `node scripts/probe-lgs-m2.mjs` | 侧栏宽 `250px`，桌面端隐藏 `.mobile-only`，26 条叶子路由逐一点击无空白、无报错 |
| **R06** | **A/B 双专科模拟档案 + 新建档案落库** | `node scripts/check-patient-create.mjs .` + `probe-lgs-m2.mjs` | 默认含浩浩（7岁，典型三联征+跌倒+CBD/氯巴占）与欣欣（12岁，继发 LGS+生酮+VNS），「＋ 新建档案」真实写入 SQLite |
| **R07** | **4 组 8 项 194px 定高 3D 翻转卡防裁切** | `docs/shots/v0.1/01-dashboard-overview.png`、`02-metrics-cards-flip.png` + `probe-lgs-m2.mjs` | 精确对齐 `DROP_ATTACK_FREQ`, `TOTAL_SEIZURE_FREQ`, `SSW_BURST_INDEX`, `GPFA_BURSTS_NIGHT`, `VABS_ADAPTIVE_SCORE`, `BAYLEY_OR_DQ`, `CBD_DOSE_MG`, `ALERTNESS_SEVERITY_GRADE`；`.stat-box > strong` 不竖排拆字，背面 `.fc-ref` 不裁切 |
| **R08** | **一图秀平滑曲线 + 离散节点 + 治疗泳道 + 5 项回弹 + Pin** | `docs/shots/v0.1/03-timeline-chart.png` + `probe-lgs-m2.mjs` | 顶部显示 ASM/生酮/VNS 泳道，`ALERTNESS_SEVERITY_GRADE` 为离散等级圆点，横向胶囊第 6 项回弹且 Pin 生效 |
| **R09** | **治疗历程顶/底新增弹窗落库 SQLite** | `probe-lgs-m2.mjs`（点击 `data-action="add-treatment"` 提交并重载核验） | 列表顶部与底部均含 `data-action="add-treatment"`，`<dialog>` 表单 `≤ 6` 字段，提交后持久化至 SQLite |
| **R10** | **M4 临床试验快照三方计数一致（实测 211 条）** | `node scripts/check-trial-snapshot.mjs .` | 快照 `2026-11-25`：实测 **211 条**（7 组检索 `sourceStatuses = 7` 全部 `ok`），`manifest.json`、`trials.jsonl`、`trials.sqlite` SHA-256 与行数完全一致 |
| **R11** | **35 号临床试验四段匹配与健康受试者硬性排除** | `node scripts/check-trial-chain.mjs . && node scripts/check-trial-matching.mjs .` + `07-trials-match.png` | 具备 `.score`/`.tc-score` + `.denom` 分母行；待确认字段按 `0` 计；11 条健康志愿者研究及预防性疫苗硬置 `pct: 0` |
| **R12** | **36 号疾病概要四段齐全且链接有效** | `node scripts/check-primer-links.mjs && node scripts/probe-disease-primer.mjs` | 顶栏 `#btn-primer` 带 `data-primer-open` 无双问号；`primer-data.js` 与 `README.md` 四段齐全、附 `sources`、趋势段零夸大预测词 |
| **R13** | **LGS 安全守护三专章可核查** | `probe-lgs-m2.mjs` + 安全守护页实渲截图 | 家庭急救行动卡（咪达唑仑鼻喷/直肠地西泮医嘱只读原文）、防跌倒头部护具核查、CBD/FFA/丙戊酸安全监测日历完整渲染 |
| **R14** | **家族一致性审计与发包自检** | `npm run check && npm test && npm run audit && npm pack` | `check-conformance.mjs` 0 fail（至多 1 待人工），产出 `xyb-community-lgs-workbench-0.1.0.tgz` |

---

## 二、视觉与无频闪专项核对说明（供 Builder 与 Auditor 对照）

1. **配色令牌基线**：主色宁静深靛蓝 `#2a4365`、深色强调 `#1a2c42`、画布底色晨光柔白 `#f7f9fc`、暖光辅助点缀 `#d69e2e` / `#fefcbf`，保留 `UI-COMPAT-BEGIN...END` 兼容区块。
2. **光敏安全红线**：全站动画过渡仅允许平滑位移/透明度渐变（且尊重 `prefers-reduced-motion`），严禁 `> 3 Hz` 闪烁指示灯或黑白高反差条纹背景。
3. **肉眼审图必查四张核心图**：`01-dashboard-overview.png`（统计数字不拆字竖排、无双 `?`）、`02-metrics-cards-flip.png`（194px 翻转背面 `.fc-ref` 无截断）、`03-timeline-chart.png`（横向胶囊、泳道、曲线与离散点无重叠）、`07-trials-match.png`（符合度数值与 `n/m 项对得上` 分母行清晰可读）。
