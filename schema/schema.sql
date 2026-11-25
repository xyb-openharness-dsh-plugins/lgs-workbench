/* Lennox-Gastaut 综合征（LGS · 小安宝 LgsPal · 罕见病 #44）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患儿家长/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分级推算类、预后类或入选资格类列名；
 *   B. 难治性癫痫性脑病三联征与视频脑电慢棘慢波 SSW / 睡眠快活动阵发 GPFA 结论仅在对应原文照录字段保存，工作台绝不推算；
 *   C. 跌倒发作频次、总发作频次、慢棘慢波放电指数、GPFA阵次、VABS适应评分、发育商DQ、大麻二酚剂量与警觉状态自评仅存客观数值与自带参考区间，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行说明
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊或关键治疗调整锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 锚点说明
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不推算
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- seizure_control / eeg_features / dev_adaptation / med_tolerability
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 0,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（频次/指数百分比） / abs（评分/剂量绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE / 专科术语
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 随访观察期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 检验单自带参考下限
  ref_high      REAL,            -- 检验单自带参考上限
  method        TEXT,            -- 评估方法/仪器/自评
  org           TEXT,            -- 评估机构或「家长自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、LGS 专属临床实体（7） ---------- */

/* 1. 儿童难治性癫痫性脑病与三联征综合评估原话照录 */
CREATE TABLE IF NOT EXISTS lgs_evaluations (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on               TEXT,
  onset_age_months          INTEGER,
  seizure_phenotypes_text   TEXT NOT NULL,   -- 发作类型原话（如 强直发作、失张力猝倒发作、非典型失神）
  etiology_text             TEXT,            -- 病因学原话（特发性/隐源性/继发性脑结构性改变）
  mri_brain_text            TEXT,            -- 头颅高分辨 MRI 报告原话照录
  genetic_findings_text     TEXT,            -- 癫痫基因检测原话照录（如 SCN1A/CDKL5/STXBP1/TSC 等）
  cognitive_behavioral_text TEXT,            -- 认知障碍与行为异常原话照录
  evaluation_org            TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 视频脑电图与长程监测原话记录 */
CREATE TABLE IF NOT EXISTS eeg_records (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  recorded_on               TEXT NOT NULL,
  timepoint_label           TEXT NOT NULL,
  ssw_discharge_index       REAL,            -- 慢棘慢波复合波放电指数（%）
  gpfa_episodes_night       INTEGER,         -- 睡眠期全脑阵发快活动（阵次/夜）
  awake_background_text     TEXT,            -- 清醒期脑电背景活动原话照录
  ssw_feature_text          TEXT,            -- 慢棘慢波复合波 (<2.5Hz) 原话照录
  gpfa_feature_text         TEXT,            -- 睡眠期全脑阵发快活动 (GPFA 10-20Hz) 原话照录
  clinical_seizure_observed INTEGER DEFAULT 0,
  recording_hours           REAL,            -- 监测时长（小时）
  eeg_org                   TEXT,
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 3. 药物、生酮饮食与神经调控治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- cbd_add / clobazam / rufinamide / fenfluramine / keto_diet / vns_therapy / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 方案原话照录
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  dose_text        TEXT,              -- 维持剂量与用法
  titrate_speed_text TEXT,            -- 加量梯度原话
  tolerance_notes  TEXT,              -- 耐受性与嗜睡/食欲备注
  status_text      TEXT,              -- 进行中 / 已稳定 / 计划调整 / 已停用
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 发作日记、跌倒监测与日间警觉自评日志 */
CREATE TABLE IF NOT EXISTS seizure_logs (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                 TEXT NOT NULL,
  drop_attack_count         INTEGER DEFAULT 0, -- 当日跌倒/失张力发作次数
  total_seizure_count       INTEGER DEFAULT 0, -- 当日总发作次数
  seizure_types_observed    TEXT,              -- 当日观察到的发作类型
  longest_duration_sec      INTEGER,           -- 最长单次持续秒数
  fall_injury_flag          INTEGER DEFAULT 0, -- 是否摔伤碰撞（0 否 / 1 是）
  helmet_worn_flag          INTEGER DEFAULT 1, -- 是否佩戴防跌倒头部护具（0 否 / 1 是）
  rescue_med_administered   INTEGER DEFAULT 0, -- 是否使用急救药物（0 否 / 1 是）
  rescue_med_detail         TEXT,              -- 急救药名称与剂量
  alertness_level           INTEGER,           -- 日间警觉与镇静状态自评（0-3 级，离散节点）
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER
);

/* 5. 急救预案与发作持续状态紧急处置 */
CREATE TABLE IF NOT EXISTS rescue_plans (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  plan_name            TEXT NOT NULL,
  cluster_rule_text    TEXT NOT NULL,   -- 聚集性发作指征原话
  duration_rule_text   TEXT NOT NULL,   -- 持续发作指征原话（如 单次发作 >3 分钟）
  primary_rescue_drug  TEXT NOT NULL,   -- 推荐急救药原话（如 咪达唑仑鼻喷剂 / 地西泮直肠凝胶）
  dose_and_route       TEXT NOT NULL,   -- 给药剂量与途径原话
  second_dose_rule     TEXT,            -- 第二次追加指征原话
  call_emergency_rule  TEXT NOT NULL,   -- 呼叫 120 / 送医指征原话
  emergency_phone      TEXT,            -- 紧急联络电话
  preferred_hospital   TEXT,            -- 首选急诊医院
  neurologist_contact  TEXT,            -- 专科随访医生联络
  update_date          TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. 生酮饮食与迷走神经刺激术 (VNS) 随访日志 */
CREATE TABLE IF NOT EXISTS vns_diet_logs (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on               TEXT NOT NULL,
  diet_ketogenic_ratio    TEXT,            -- 生酮比例原话（如 4:1 或 3:1）
  blood_ketone_val        REAL,            -- 指尖血酮测量值（mmol/L）
  urine_ketone_text       TEXT,            -- 尿酮定性
  vns_output_current_ma   REAL,            -- VNS 刺激输出电流（mA）
  vns_frequency_hz        REAL,            -- 刺激频率（Hz）
  vns_magnet_swipes       INTEGER DEFAULT 0, -- 手动磁铁触发次数
  gastro_tolerance_note   TEXT,            -- 胃肠道耐受与体重变化备注
  org                     TEXT,
  note                    TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER
);

/* 7. Vineland 适应行为与神经发育追踪日志 */
CREATE TABLE IF NOT EXISTS dev_adaptive_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on              TEXT NOT NULL,
  vabs_score_val           INTEGER,         -- Vineland 适应行为综合评分
  dq_score_val             INTEGER,         -- 发育商 / 认知能力 DQ
  daily_living_skills_text TEXT,            -- 日常生活自理能力原话
  communication_text       TEXT,            -- 言语理解与表达沟通原话
  socialization_text       TEXT,            -- 社交与人际互动原话
  motor_skills_text        TEXT,            -- 粗大与精细运动功能原话
  behavior_challenges_text TEXT,            -- 多动/攻击性/睡眠等行为特征
  assessed_org             TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / drop_anxiety / sleep_stress / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 照护心理与日常记录主题
  body          TEXT NOT NULL,
  author        TEXT,            -- 家长 / 照护者
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源提示
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS hospitals (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  hospital_name       TEXT NOT NULL,
  department          TEXT,
  primary_physician   TEXT,
  address_text        TEXT,
  emergency_dept_phone TEXT,
  last_visit_date     TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_date   TEXT,
  report_type   TEXT NOT NULL,   -- eeg_video / mri_brain / gene_panel / dev_scale / lab_blood
  org           TEXT,
  summary_text  TEXT,
  full_text     TEXT,
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS external_docs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  doc_title        TEXT NOT NULL,
  doc_type         TEXT,
  file_path        TEXT,
  file_size_bytes  INTEGER,
  sha256_hex       TEXT,
  parsed_content   TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  created_on       TEXT
);

CREATE TABLE IF NOT EXISTS mineru_candidates (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  candidate_kind   TEXT NOT NULL,   -- eeg_metric / seizure_record / med_dose / dev_score
  candidate_date   TEXT,
  raw_text         TEXT NOT NULL,
  extracted_key    TEXT,
  extracted_value  REAL,
  extracted_unit   TEXT,
  confidence_score REAL,
  status_val       TEXT NOT NULL DEFAULT 'pending', -- pending / accepted / dismissed
  review_comment   TEXT,
  created_on       TEXT
);

CREATE TABLE IF NOT EXISTS clinical_trials (
  nct_id               TEXT PRIMARY KEY,
  brief_title          TEXT NOT NULL,
  condition_text       TEXT NOT NULL,
  phase_text           TEXT,
  overall_status       TEXT,
  eligibility_criteria TEXT,
  interventions_text   TEXT,
  lead_sponsor         TEXT,
  matched_count        INTEGER DEFAULT 0,
  checked_count        INTEGER DEFAULT 0,
  unknown_count        INTEGER DEFAULT 0,
  raw_json             TEXT
);

CREATE TABLE IF NOT EXISTS saved_trials (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id      TEXT NOT NULL REFERENCES clinical_trials(nct_id),
  saved_on    TEXT NOT NULL,
  note        TEXT,
  UNIQUE (profile_key, nct_id)
);
