# Lennox-Gastaut 综合征患者工作台开发强约束（DEV-REQUIREMENTS）

> **对应日期基线**：同步见 `docs/DEV-REQUIREMENTS-2026-11-25.md`（每条硬约束均绑定可执行命令、选择器断言或实渲截图验收）。
> **调研与审核状态**：`0 患者访谈 / 0 临床审核`。

---

## 一、专科医学与文案硬红线

1. **100% LGS 专科语义原创**：全局品牌统一为「**小安宝 LgsPal**」（包名 `@xyb-community/lgs-workbench`，前端全局对象 `window.LGS_APP`，日志前缀 `[lgspal]`），严禁出现任何他病种缩写、品牌名或病理分期残留词（`check-derivative-leftovers.mjs` 与全仓正则扫描 **0 命中**）。
2. **三联征与安全守护完整呈现**：
   - 准确呈现儿童难治性癫痫性脑病三联征：① 多发作类型（夜间强直、致残性失张力/强直跌倒发作、不典型失神等）；② 特征脑电图（`<2.5 Hz` 慢棘慢波 SSW 及睡眠期 `10–20 Hz` 阵发性快活动 GPFA）；③ 认知发育与行为共患病。
   - 独立提供**防跌倒头部护具核查**与**院外家庭急救行动卡（咪达唑仑鼻喷/颊黏膜液、直肠地西泮医嘱原文只读备查）**。
3. **患者可见文案禁词零容忍**：不诊断、不分型、不推荐加减药或停药、不估算发育商、不预测预后、不输出试验“匹配度/入选概率”（`node scripts/check-wording.mjs .` 必须 **0 命中**）。
4. **诚实标注调研状态**：文档与疾病概要如实声明 `0 患者访谈 / 0 临床审核`，临床参考值附权威来源或「【待临床审核】」。

---

## 二、4 组 8 项指标与一图秀硬约束

1. **8 项指标编码固定不变**：
   - 发作与跌倒：`DROP_ATTACK_FREQ`（次/周）、`TOTAL_SEIZURE_FREQ`（次/周）；
   - 脑电特征：`SSW_BURST_INDEX`（%）、`GPFA_BURSTS_NIGHT`（阵/夜）；
   - 发育适应：`VABS_ADAPTIVE_SCORE`（分）、`BAYLEY_OR_DQ`（分）；
   - 用药与耐受：`CBD_DOSE_MG`（mg/kg/d，底层 schema 同步支持 `CLOBAZAM_CONC`）、`ALERTNESS_SEVERITY_GRADE`（0–3 级，**离散节点**）。
2. **3D 翻转卡尺寸与防裁切**：8 张指标卡定高 `194px`，支持点击 3D 翻转；正面展示当前值、单位、近期趋势；背面 `.fc-ref` 行高与内边距充裕，文字不得溢出或被截断；看板 `.stat-box > strong` 长数值紧凑排版，严禁拆成单字竖排。
3. **一图秀（One-Chart）五要素**：连续指标平滑曲线 + `ALERTNESS_SEVERITY_GRADE` 离散等级圆点 + 顶部多模态治疗泳道（抗癫痫药 ASM / 生酮饮食 / VNS）+ 横向胶囊选择器 + **最多同屏 5 项（勾选第 6 项回弹并提示，Pin 锁定项不可被顶替）**。

---

## 三、临床试验快照与 35 号四段契约硬约束

1. **真实快照实测规模**：`scripts/fetch-lgs-trials-2026.mjs` 从 ClinicalTrials.gov API v2 实测拉取去重后 **211 条**真实研究（快照 `2026-11-25`，涵盖 Lennox-Gastaut Syndrome 70 条、DEE 54 条及 Cannabidiol / Fenfluramine / Clobazam / Rufinamide / Cenobamate 关联试验），`node scripts/check-trial-snapshot.mjs .` 必须 PASS。
2. **35 号四段链路齐备**：建档（仅已确认字段进匹配，待确认按 `0` 计）→ 检索（关键词/状态/分期/地区）→ 匹配（`.score`/`.tc-score` 展示「登记字段符合度」+ `.denom` 展示 `n/m 项对得上 · k 项待确认`）→ 呈现/收藏（右浮窗详情不改 hash + `saved_trials` 持久化）。
3. **健康志愿者与疫苗研究硬性排除**：快照中 `healthyVolunteers === true`（实测 11 条）或预防性疫苗类研究一律硬性排除，强制 `pct: 0`。

---

## 四、宿主集成、双门禁与视觉验收硬约束

1. **双门禁前置**：`package.json` 的 `scripts.check` 前两项必须为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 `≤ 2`），`scripts.build` 必须依次执行 `build-version.mjs`、`build-client.mjs`、`migrate-public.mjs`。
2. **L170 会话与双前缀路由**：`src/client.js` 直接渲染 `conversation`（禁 `h(conversation)`），`service` 解析兼容 `host?.desktopWorkbenches?.service || host?.desktopWorkbenches`，`paneVisible` 满足 `paneOpen && (hasConversation || connecting)`；`dsh/index.js` 同时注册 `/api/lgs` 与 `/lgs` 并导出 `uiReady()`。
3. **顶栏与图标细节**：顶栏 `#btn-primer` 带 `data-primer-open` 且无重复 `?` 字符；桌面端隐藏 `.mobile-only`；`index.html` 含 `<link rel="icon" href="data:,">`。
4. **治疗历程真实落库**：顶/底均具备 `data-action="add-treatment"` 按钮，唤起原生 `<dialog>` 提交写入 SQLite。
