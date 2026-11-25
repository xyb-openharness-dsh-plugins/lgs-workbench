# Lennox-Gastaut 综合征患者工作台开发计划与里程碑（DEV-PLAN）

> **当前版本**：`v0.1.0` ｜ **包名**：`@xyb-community/lgs-workbench` ｜ **品牌**：小安宝 LgsPal（罕见病 #44）
> **调研与审核状态**：`0 患者访谈 / 0 临床审核`（所有阈值、随访提醒与试验字段符合度仅作照护记录辅助，以专科医生面诊为准）。

---

## 一、里程碑总览（M0–M5）

| 里程碑 | 阶段目标 | 关键交付物 | 验收闸门 | 状态 |
|---|---|---|---|---|
| **M0 立项与边界** | 明确 LGS 三联征专科边界、安全红线、家族差异与强约束 | `docs/SPEC.md`、`docs/DEV-REQUIREMENTS.md`、`docs/DEV-REQUIREMENTS-2026-11-25.md`、`docs/DIFF-MATRIX.md` | `0` 他病种残留词；显式注明 `0 患者访谈 / 0 临床审核`；边界清单可执行检查 | 已完成 |
| **M1 场景与交互设计** | 梳理照护者研究、三条核心患者流、12 场景与 9×26 路由双向映射 | `docs/USER-RESEARCH.md`、`docs/SCENARIOS.md`、`docs/PATIENT-FLOW.md`、`docs/INTERACTION-DESIGN.md`、`docs/CLINICAL-DATA.md` | 9 一级 × 26 叶子路由孤儿页 = `0`；4 组 8 项指标与 A/B 档案冻结 | 已完成 |
| **M2 原型与视觉基线** | 宁静深靛蓝 `#2a4365` 无频闪主题、3D 翻转卡、一图秀、疾病概要 `?` 抽屉 | `prototypes/v0.2/`（含 `primer-data.js` 四段带 `sources`）及 `public/` 同源产物 | `check-frontend-syntax.mjs` 0 错、`check-css-classes.mjs` 未定义类 `≤ 2`、`probe-disease-primer.mjs` 通过 | 进行中（Builder） |
| **M3 全栈宿主与持久化** | DSH CustomFrame `0.65` + 原生 `conversation` 直渲 + SQLite CRUD | `src/client.js`、`lib/client.js`、`lib/layout.js`、`dsh/index.js`（`/api/lgs` + `/lgs` + `uiReady()`）、`dsh/workbench.js` | A/B 档案切换 + 新建档案、新增治疗 `<dialog>` 落库、一图秀 5 项回弹 + Pin、单元测试全绿 | 进行中（Builder） |
| **M4 真实临床试验库** | ClinicalTrials.gov API v2 实拉 LGS 及关联抗癫痫药研究快照并接入 35 号四段匹配 | `scripts/fetch-lgs-trials-2026.mjs`、`research/lgs/{manifest.json,trials.jsonl,trials.sqlite,SUMMARY.md}`、`research/trials-snapshot.json` | 实测 **211 条**去重快照（7 组检索状态 `ok`），`check-trial-snapshot.mjs .` PASS，健康受试者研究硬排 `pct: 0` | 已完成 |
| **M5 探针验收与发包** | 三套无头浏览器探针、10 张实渲截图墙、家族一致性审计与 `.tgz` 打包 | `scripts/probe-lgs-m2.mjs`、`docs/shots/v0.1/`、`xyb-community-lgs-workbench-0.1.0.tgz` | `npm run check`、`npm test`、`npm run audit` 0 失败，Auditor 独立视觉与门禁复核通过 | 待验收 |

---

## 二、分工边界与文件所有权

1. **Analyst（M0–M1 & M4）**：
   - 负责 `docs/{SPEC,DEV-REQUIREMENTS,DEV-REQUIREMENTS-2026-11-25,DIFF-MATRIX,PATIENT-FLOW,SCENARIOS,USER-RESEARCH,INTERACTION-DESIGN,CLINICAL-DATA,DEV-PLAN}.md`；
   - 负责 `scripts/fetch-lgs-trials-2026.mjs` 及 `research/lgs/` 四件套、`research/trials-snapshot.json`（实测 211 条，快照日 `2026-11-25`）。
2. **Builder（M2–M3 & M5 打包）**：
   - 负责 `prototypes/`、`public/`、`src/`、`lib/`、`dsh/`、`test/`、`README.md`、探针与截图采集脚本及 `.tgz` 产物。
3. **Auditor（只读验收）**：
   - 独立运行 `npm run check`、`npm run audit`、3 套真实浏览器探针，并用 `read_file` 肉眼审阅看板、3D 翻转卡、一图秀及临床试验匹配实渲截图。

---

## 三、已知范围边界与后续迭代（v0.2+ 展望，本期明确不做）

1. 本期不做智能穿戴手环/床垫跌倒传感器的蓝牙实时流接入，预留标准 CSV/JSON 周频导入扩展位。
2. 本期不做脑电 EDF 原始波形浏览器，聚焦于医院正式 VEEG 报告结构化指标（`SSW_BURST_INDEX`、`GPFA_BURSTS_NIGHT`）与文字结论核对归档。
3. 待完成首轮小儿神经内科专科医生临床审核与 5–8 户 LGS 家庭可用性访谈后，再校准各年龄段认知适应量表提示文案。
