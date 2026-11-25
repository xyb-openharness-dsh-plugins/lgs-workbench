# Lennox-Gastaut 综合征临床指标体系与试验快照说明（CLINICAL-DATA）

> **调研与审核状态**：`0 患者访谈 / 0 临床审核`。
> 本文档定义小安宝 LgsPal（`@xyb-community/lgs-workbench`）的 **4 组 8 项专科核心指标字典**、**A/B 双模拟档案临床基线**以及 **M4 真实临床试验快照（2026-11-25 实测 211 条）** 的采集口径、通道终态与已知局限。所有参考区间均标注医学依据或「【待临床审核】」，仅供记录整理与复诊沟通，不构成诊断或调药依据。

---

## 一、4 组 8 项核心指标字典（对齐 194px 3D 翻转卡与一图秀）

| 组别 | 指标键名（Code） | 中文名称 | 单位 | 图表形态 | 参考基线与临床观察说明（正面/背面 `.fc-ref`） |
|---|---|---|---|---|---|
| **1. 发作与跌倒负荷** | `DROP_ATTACK_FREQ` | 跌倒发作次数 | `次/周` | 连续平滑曲线（越低越优） | 理想目标趋近 `0 次/周`（国际试验以较基线下降 `≥50%` 为常用观察节点）。涵盖失张力猝倒、轴性强直致跌倒或剧烈点头砸桌，直接关联头面部外伤风险 |
| **1. 发作与跌倒负荷** | `TOTAL_SEIZURE_FREQ` | 总发作次数 | `次/周` | 连续平滑曲线（越低越优） | 个体基线对照（含睡眠强直、失张力、不典型失神、肌阵挛及全面强直-阵挛发作总和），用于评估整体发作负荷与丛集波动 |
| **2. 脑电图特征负荷** | `SSW_BURST_INDEX` | 慢棘慢波放电指数 | `%` | 连续平滑曲线（越低越优） | 正常 `0%`；LGS 特征为发作间期弥漫性 `<2.5 Hz`（常 `1.5–2.5 Hz`）慢棘慢波复合波（SSW）占记录时长比例【待临床审核各中心量化口径】 |
| **2. 脑电图特征负荷** | `GPFA_BURSTS_NIGHT` | 睡眠阵发快活动阵次 | `阵/夜` | 连续平滑曲线（越低越优） | 正常 `0 阵/夜`；NREM 睡眠期爆发的 `10–20 Hz` 全面性阵发性快活动（GPFA）是 LGS 最具特征性的睡眠期电生理标志（ILAE 2022），成年期仍常持续存在 |
| **3. 神经发育与适应** | `VABS_ADAPTIVE_SCORE` | Vineland 适应行为评分 | `分` | 连续平滑曲线（越高越优） | 群体常模均值 `100±15 分`（`<70 分` 提示适应行为显著受限）；综合沟通、日常生活技能、社交互动与运动能力，由发育行为专科正式施测抄录 |
| **3. 神经发育与适应** | `BAYLEY_OR_DQ` | 发育商/认知评分 | `分` | 连续平滑曲线（越高越优） | 群体常模 `≥85 分`（`<70 分` 提示发育迟缓/智力障碍）；抄录医院 Gesell 发育商（DQ）、Bayley 婴幼儿发育量表或韦氏儿童智力量表正式报告结果 |
| **4. 精准用药与耐受** | `CBD_DOSE_MG` | 大麻二酚维持剂量 | `mg/kg/d` | 连续平滑曲线（医嘱区间） | LGS 说明书常用起始 `5 mg/kg/d`，目标维持 `10–20 mg/kg/d`（分两次口服，严格遵医嘱滴定）。*扩展字典同步支持实验室归档 `CLOBAZAM_CONC`（氯巴占血药浓度，常见治疗参考 `30–300 ng/mL`；联用 CBD 时需警惕活性代谢物去甲氯巴占升高）* |
| **4. 精准用药与耐受** | `ALERTNESS_SEVERITY_GRADE` | 日间警觉与镇静状态自评 | `级 (0-3)` | **离散等级节点**（不连折线） | `0 级`=清醒互动如常；`1 级`=轻度困倦但易唤醒；`2 级`=明显嗜睡影响进食/康复训练；`3 级`=重度镇静伴流涎呛咳或反应极度迟钝（需及时联系医生鉴别多药镇静与非惊厥性持续状态 NCSE） |

---

## 二、A/B 双模拟档案临床设定（仅供功能演示，已显式标注模拟属性）

1. **模拟档案 A — 浩浩（7 岁，男，体重 23 kg）**
   - **临床画像**：典型演进型 LGS（10 月龄起病婴儿癫痫性痉挛综合征 IESS，4 岁演进为典型 LGS 三联征），病因学为未知/基因阴性。
   - **核心痛点与随访线**：既往每日多次失张力与轴性强直跌倒发作（基线 `DROP_ATTACK_FREQ` 26 次/周），外出及居家全天佩戴全包覆定制防摔护头盔；院外备咪达唑仑鼻喷剂急救预案。近期在丙戊酸钠 + 氯巴占背景方案上添加**大麻二酚口服溶液（CBD）**从 `5` 滴定至 `12 mg/kg/d`，跌倒周频逐步降至 `9 次/周`，期间曾因联用氯巴占出现短暂 `ALERTNESS_SEVERITY_GRADE = 2 级`（日间嗜睡流涎），经门诊医生微调氯巴占晚间剂量后恢复至 `0–1 级`。
2. **模拟档案 B — 欣欣（12 岁，女，体重 36 kg）**
   - **临床画像**：结构性继发 LGS（围产期缺氧缺血性脑病继发双侧额顶皮层发育不良），既往已尝试丙戊酸钠、拉莫三嗪、托吡酯、卢非酰胺等 5 种抗癫痫发作药物（曾外院短期试用奥卡西平后失张力跌倒明显增多而停用，已载入既往防重台账）。
   - **核心痛点与随访线**：当前采用 **3:1 经典生酮饮食 + 迷走神经刺激术（VNS 植入术后 14 个月，输出电流由 `1.25 mA` 逐步程控至 `1.75 mA`）** 联合氯巴占与低剂量 CBD 维持，追踪长程 VEEG 中 `SSW_BURST_INDEX`（由 `48%` 降至 `31%`）与夜间 `GPFA_BURSTS_NIGHT`（由 `42 阵/夜` 降至 `24 阵/夜`），并关注适龄新药（芬氟拉明、塞诺氨酯等）临床研究进展。

---

## 三、M4 临床试验快照实测报告（快照日期：`2026-11-25`）

### 1. 采集脚本与数据产物
- **拉取脚本**：`scripts/fetch-lgs-trials-2026.mjs`
- **数据源**：ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）
- **快照日期 / UTC 时间**：`2026-11-25`（`2026-11-25T10:13:35.376Z`）
- **实测总条数**：**去重后共 `211` 条真实临床研究**（其中直接标注 Lennox-Gastaut 综合征 **70 条**，发育性癫痫性脑病 DEE **54 条**，以及围绕 LGS 核心关联抗癫痫药 Cannabidiol / Fenfluramine / Clobazam / Rufinamide / Cenobamate 检索去重合并的研究）。
- **四件套与前端快照校验**：
  - `research/lgs/trials.jsonl`（211 条，`sha256: be29ec9ded767a0d7f4f3ef13781c966298d56c2af7c868c462f87ff80b1f04e`）
  - `research/lgs/trials.sqlite`（`trials` 表 211 行，`source_statuses` 表 7 行，`sha256: 66b65db6ff9550516901f61877f4cc885b93ab2843c397f1858b630fa572329b`）
  - `research/lgs/manifest.json`（三方计数 `211 / 211 / 7` 严格一致，已通过 `node scripts/check-trial-snapshot.mjs .` 校验）
  - `research/lgs/SUMMARY.md` 及 `research/trials-snapshot.json`

### 2. 七组检索式与通道终态明细

| `source_id` | 检索条件（`query.cond` + `query.intr`） | API `totalCount` | 实拉条数 | 通道状态 |
|---|---|---:|---:|---|
| `ctgov-lgs` | `cond = "Lennox-Gastaut Syndrome"` | 70 | 70 | `ok` |
| `ctgov-dee` | `cond = "Developmental and Epileptic Encephalopathy"` | 54 | 54 | `ok` |
| `ctgov-cbd` | `cond = "Epilepsy"` + `intr = "Cannabidiol"` | 61 | 61 | `ok` |
| `ctgov-ffa` | `cond = "Epilepsy"` + `intr = "Fenfluramine"` | 22 | 22 | `ok` |
| `ctgov-clb` | `cond = "Epilepsy"` + `intr = "Clobazam"` | 20 | 20 | `ok` |
| `ctgov-ruf` | `cond = "Epilepsy"` + `intr = "Rufinamide"` | 12 | 12 | `ok` |
| `ctgov-cnb` | `cond = "Epilepsy"` + `intr = "Cenobamate"` | 21 | 21 | `ok` |

### 3. 结构分布与 35 号匹配红线映射
- **研究类型分布**：干预性试验（`INTERVENTIONAL`）**157 条**、观察性登记研究（`OBSERVATIONAL`）**41 条**、同情用药/扩展可及（`EXPANDED_ACCESS`）**13 条**。
- **招募状态分布**：正在招募（`RECRUITING`）**28 条**、尚未开始招募（`NOT_YET_RECRUITING`）**9 条**、邀请招募（`ENROLLING_BY_INVITATION`）**5 条**、进行中不再招募（`ACTIVE_NOT_RECRUITING`）**16 条**、已完成（`COMPLETED`）**86 条**、其他终态 **67 条**。
- **地域覆盖**：明确包含中国（`China`）研究中心的多中心或本土研究 **12 条**。
- **健康受试者硬性排除（红线核验）**：快照中共有 **11 条**研究标记 `eligibility.healthyVolunteers === true`（多为抗癫痫新药在健康成人中的 I 期药代动力学、生物利用度或食物效应试验）。根据 35 号契约，工作台匹配引擎对健康志愿者研究及预防性疫苗研究执行**硬性排除（强制 `pct: 0` 并下沉至不适用分组）**，绝不向 LGS 患儿家庭推荐。
- **外部通道覆盖局限声明**：本期仅实测拉取 ClinicalTrials.gov API v2 单一权威公开通道（状态 `ok`）；中国临床试验注册中心（ChiCTR）与国家药监局药物临床试验登记与信息公示平台（CDE）未配置自动抓取接口，在本仓记为「未接入通道（非 0 条结果）」，照护者咨询国内中心入组前须结合主治医生及医院临床试验机构最新公告核实。

---

## 四、权威医学参考来源（供 `primer-data.js` 与文档核查）

1. **ILAE 2022 诊断与分类标准**：Specchio N, Wirrell EC, Scheffer IE, 等. *International League Against Epilepsy classification and definition of epilepsy syndromes with onset in childhood: Position paper by the ILAE Task Force on Nosology and Definitions*. Epilepsia. 2022;63(6):1398-1442. (`https://pubmed.ncbi.nlm.nih.gov/35503717/`)
2. **Orphanet 罕见病知识库**：Lennox-Gastaut syndrome (`ORPHA:2382`, `https://www.orpha.net/en/disease/detail/2382`)
3. **LGS 专家治疗管理国际共识**：Cross JH, Auvin S, Falip M, 等. *Expert opinion on the management of Lennox-Gastaut syndrome: treatment efficacy and practical considerations*. Frontiers in Neurology. 2017 / 更新综述 (`https://pubmed.ncbi.nlm.nih.gov/29033886/`)
4. **大麻二酚与芬氟拉明治疗 LGS 随机对照试验**：Devinsky O 等 (*NEJM* 2018, `https://pubmed.ncbi.nlm.nih.gov/29768152/`)；Knupp KG 等 (*JAMA Neurology* 2022, `https://pubmed.ncbi.nlm.nih.gov/35499850/`)
5. **临床试验注册主源**：ClinicalTrials.gov Lennox-Gastaut Syndrome 检索页 (`https://clinicaltrials.gov/search?cond=Lennox-Gastaut%20Syndrome`)
