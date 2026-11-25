/* Lennox-Gastaut 综合征（LGS · 小安宝 LgsPal · 罕见病 #44）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（浩浩）：7岁，典型 LGS 三联征，伴每日多次失张力跌倒发作，大麻二酚联用氯巴占添加治疗随访；
 * 档案 B（欣欣）：12岁，继发性 LGS，生酮饮食联合迷走神经刺激术（VNS）术后发作与睡眠脑电监测。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
    { key: 'seizure_burden', title: '跌倒发作与总发作频次' },
    { key: 'eeg_features', title: '脑电慢棘慢波与睡眠快节律阵发' },
    { key: 'neuro_adaptive', title: '适应行为与神经发育商' },
    { key: 'med_safety', title: '抗癫痫药物剂量与日间警觉性' }
  ]

  var METRIC_DEFS = [
    {
      key: 'DROP_ATTACK_FREQ',
      title: '跌倒发作频次（失张力/强直跌倒）',
      shortTitle: '跌倒发作频次',
      category: 'seizure_burden',
      catTitle: '跌倒发作与总发作频次',
      unit: '次/周',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#b91c1c',
      ctcaeTerm: null,
      refNote: '失张力发作、强直发作或肌阵挛跌倒发作；跌倒易致头面部外伤，需坚持佩戴防护头盔'
    },
    {
      key: 'TOTAL_SEIZURE_FREQ',
      title: '全类型发作总数（月累计频次）',
      shortTitle: '总发作频次',
      category: 'seizure_burden',
      catTitle: '跌倒发作与总发作频次',
      unit: '次/月',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#c2410c',
      ctcaeTerm: null,
      refNote: '包括非典型失神、强直、失张力及局灶发作；照护者每日日志记录，复诊评估控制率'
    },
    {
      key: 'SSW_BURST_INDEX',
      title: '慢棘慢复合波放电指数（SSW 占比）',
      shortTitle: '慢棘慢波指数',
      category: 'eeg_features',
      catTitle: '脑电慢棘慢波与睡眠快节律阵发',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1d4ed8',
      ctcaeTerm: null,
      refNote: '慢棘慢复合波（<2.5 Hz）弥漫性或双侧前头部为主阵发发放；发作间期持续时间占比反映癫痫性脑病负荷'
    },
    {
      key: 'GPFA_BURSTS_NIGHT',
      title: '睡眠全导快活动阵发（GPFA 频次）',
      shortTitle: '睡眠快活动 GPFA',
      category: 'eeg_features',
      catTitle: '脑电慢棘慢波与睡眠快节律阵发',
      unit: '次/夜',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4338ca',
      ctcaeTerm: null,
      refNote: '非快动眼睡眠（NREM）期 10–20 Hz 弥漫性全导快活动阵发（GPFA）；LGS 强直发作的典型电生理特征'
    },
    {
      key: 'VABS_ADAPTIVE_SCORE',
      title: 'Vineland 适应行为量表评分（VABS-3）',
      shortTitle: 'VABS 适应行为',
      category: 'neuro_adaptive',
      catTitle: '适应行为与神经发育商',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#047857',
      ctcaeTerm: null,
      refNote: 'Vineland 适应行为评定量表（VABS-3）；评估日常生活自理、社交交往与沟通能力，标准分均值 100±15'
    },
    {
      key: 'BAYLEY_OR_DQ',
      title: '发育商与认知功能评分（DQ / Gesell）',
      shortTitle: '发育商 DQ',
      category: 'neuro_adaptive',
      catTitle: '适应行为与神经发育商',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: null,
      refNote: '盖泽尔 Gesell 或 Bayley 神经发育评估发育商（DQ）；评估认知、大运动、精细动作及个人社交'
    },
    {
      key: 'CBD_DOSE_MG',
      title: '大麻二酚每日维持剂量（CBD）',
      shortTitle: 'CBD 每日剂量',
      category: 'med_safety',
      catTitle: '抗癫痫药物剂量与日间警觉性',
      unit: 'mg/d',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d97706',
      ctcaeTerm: 'ALT/AST 升高 / 嗜睡',
      refNote: '纯化大麻二酚口服溶液维持剂量（按 10–20 mg/kg/d 滴定分次服用）；需监测嗜睡及与氯巴占、丙戊酸联用时的肝酶与血小板'
    },
    {
      key: 'ALERTNESS_SEVERITY_GRADE',
      title: '日间警觉性与嗜睡程度评级',
      shortTitle: '日间警觉性评级',
      category: 'med_safety',
      catTitle: '抗癫痫药物剂量与日间警觉性',
      unit: '级',
      decimals: 0,
      chartMode: 'discrete_node',
      changeMode: 'abs',
      color: '#b45309',
      ctcaeTerm: '嗜睡 / 镇静状态',
      refNote: '0 警觉良好可互动 · 1 偶有嗜睡但能唤醒 · 2 明显困倦/互动迟钝 · 3 深度嗜睡/进食困难 · 4 昏睡或意识模糊（仅画离散节点）'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-25',
    source: 'ClinicalTrials.gov API v2',
    total: 211,
    recruiting: 6,
    chinaCount: 2,
    honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页与主诊医生核实；健康人群/预防性疫苗试验已做硬性排除。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT05066217',
      nctId: 'NCT05066217',
      title: '氯米唑（Clemizole HCl）用于 Lennox-Gastaut 综合征辅助治疗的 III 期随机双盲对照研究',
      fullTitle: 'An Efficacy and Safety Study of Clemizole HCl in Patients With Lennox-Gastaut Syndrome',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Lennox Gastaut Syndrome'],
      interventions: ['Clemizole HCl', 'Placebo'],
      countries: ['United States', 'China', 'Hungary', 'India', 'Italy', 'Poland', 'Spain'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isLgsSpecific: true,
      purposeSummary: '评估 Clemizole HCl 作为附加疗法在 Lennox-Gastaut 综合征患儿及成人跌倒发作控制中的疗效与安全性。',
      routeSummary: '口服溶液/片剂（每日分次给药）',
      regimenSummary: '基线期发作日记核实、稳定抗癫痫药物联合背景；中国多中心开组招募中。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05066217',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT05219617',
      nctId: 'NCT05219617',
      title: '卡立氨酯（Carisbamate）作为 LGS 癫痫发作附加治疗在儿童和成人中的有效性与安全性研究',
      fullTitle: 'Investigate Efficacy and Safety of Carisbamate as Adjunctive Treatment for Seizures Associated With LGS in Children and Adults',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE3'],
      conditions: ['Seizures', 'Lennox Gastaut Syndrome'],
      interventions: ['Carisbamate'],
      countries: ['United States', 'Germany', 'Italy', 'South Korea', 'Spain', 'Taiwan'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isLgsSpecific: true,
      purposeSummary: '多中心随机双盲安慰剂对照试验，评价卡立氨酯改善 LGS 失张力及强直等跌倒发作频次。',
      routeSummary: '口服片剂',
      regimenSummary: '需确诊 LGS 且基线期至少存在 4 次/月跌倒发作；亚洲中心含台湾及韩国。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05219617',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT04289467',
      nctId: 'NCT04289467',
      title: '低剂量芬氟拉明（Fenfluramine）治疗婴儿痉挛及难治性癫痫性脑病的探索性研究',
      fullTitle: 'Treatment of Refractory Infantile Spasms With Fenfluramine',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Infantile Spasm', 'Developmental and Epileptic Encephalopathy'],
      interventions: ['Fenfluramine'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isLgsSpecific: true,
      purposeSummary: '评估 5-HT 调控药物芬氟拉明对演进为 LGS 或伴难治性发作患儿的脑电与发作改善。',
      routeSummary: '口服溶液',
      regimenSummary: '需规律心脏超声监测瓣膜安全性；适用于多重耐药性发育性癫痫性脑病。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04289467',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT00004729',
      nctId: 'NCT00004729',
      title: '经典生酮饮食（4:1）用于儿童难治性癫痫与 LGS 惊厥控制的临床随访研究',
      fullTitle: 'Ketogenic Diet for Child Epilepsy and Seizure Control',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'COMPLETED',
      phases: ['NA'],
      conditions: ['Epilepsy', 'Seizures', 'Lennox-Gastaut Syndrome'],
      interventions: ['Ketogenic diet'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isLgsSpecific: true,
      purposeSummary: '评估严格比例生酮饮食在难治性肌阵挛与失张力发作患儿中的血酮与脑电改善结局。',
      routeSummary: '医用配方生酮餐饮',
      regimenSummary: '严格监测尿酮、血 β-羟丁酸水平及生长发育骨代谢。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT00004729',
      statusNote: 'COMPLETED（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT00004776',
      nctId: 'NCT00004776',
      title: '口服托吡酯（Topiramate）治疗 Lennox-Gastaut 综合征的多中心双盲安慰剂对照 III 期研究',
      fullTitle: 'Phase III Randomized, Double-Blind, Placebo-Controlled Study of Oral Topiramate for Lennox-Gastaut Syndrome',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'COMPLETED',
      phases: ['PHASE3'],
      conditions: ['Lennox-Gastaut Syndrome'],
      interventions: ['topiramate'],
      countries: ['United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isLgsSpecific: true,
      purposeSummary: '早期经典关键注册研究，确立托吡酯在减少 LGS 跌倒发作及非典型失神中的地位。',
      routeSummary: '口服片剂/胶囊',
      regimenSummary: '需脑电图呈现典型慢棘慢波放电与多种难治性发作表型。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT00004776',
      statusNote: 'COMPLETED（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    }
  ]

  var profiles = [
    {
      id: 'haohao',
      name: '浩浩',
      ageYears: 7,
      gender: '男',
      tag: '浩浩 · 7岁 · 典型 LGS 三联征 · 大麻二酚+氯巴占添加治疗随访',
      headline: '儿童期起病典型 LGS 三联征，伴每日多次失张力跌倒发作与非典型失神，大麻二酚联用氯巴占维持随访',
      anchorDate: '2026-03-15',
      anchorLabel: '启动大麻二酚添加治疗',
      actionPlan: '维持 CBD 150mg bid + 氯巴占 10mg bid；坚持日间佩戴防护软盔；备齐咪达唑仑鼻喷急救预案',
      isDemo: true,
      lgsEvaluation: {
        assessedOn: '2026-03-10',
        onsetAgeMonths: 32,
        seizurePhenotypesText: '失张力跌倒发作（猝倒）、非典型失神发作、强直发作（夜间睡眠多发）',
        etiologyText: '不明原因/隐源性（未检出致病性微缺失或单基因变异，头颅 MRI 灰白质对比良好）',
        mriBrainText: '3.0T MRI 平扫海马及大脑皮层未见结构性畸形，无局灶性皮质发育不良证据',
        geneticFindingsText: '全外显子测序（WES）及 CNV-seq 未见已知致病性癫痫相关致病突变',
        cognitiveBehavioralText: '中重度神经发育迟缓，语言表达明显滞后（仅双字词），伴多动与易激惹倾向',
        evaluationOrg: '国家儿童医学中心 · 复旦大学附属儿科医院神经科',
        reportRef: 'EEG-2026-03-10-H01'
      },
      eegRecords: [
        {
          recordedOn: '2026-03-10',
          timepointLabel: 'CBD 加用前基线脑电',
          sswDischargeIndex: 68.5,
          gpfaEpisodesNight: 32,
          awakeBackgroundText: '清醒背景活动弥漫性减慢，节律紊乱，缺乏正常枕区 α 节律',
          sswFeatureText: '双侧额前区及全导广泛 1.5–2.0 Hz 慢棘慢复合波弥漫阵发，清醒期放电指数约 68.5%',
          gpfaFeatureText: '夜间 NREM 睡眠期频繁记录到全导 10–18 Hz 广泛性快活动阵发（GPFA），成簇发放',
          clinicalSeizureObserved: true,
          recordingHours: 24,
          eegOrg: '复旦大学附属儿科医院脑电监测中心',
          note: '监测期间记录到失张力猝倒发作 6 次，夜间睡眠强直发作 8 次'
        },
        {
          recordedOn: '2026-05-12',
          timepointLabel: 'CBD 滴定至 10mg/kg/d 评估',
          sswDischargeIndex: 54.0,
          gpfaEpisodesNight: 22,
          awakeBackgroundText: '清醒背景慢波活动稍有改善，额区慢棘慢放电频率有所降低',
          sswFeatureText: '弥漫性慢棘慢复合波阵发间期延长，持续时间缩短',
          gpfaFeatureText: '睡眠期快节律阵发降至 22 次/夜',
          clinicalSeizureObserved: true,
          recordingHours: 16,
          eegOrg: '复旦大学附属儿科医院脑电监测中心',
          note: '日间跌倒发作减少至每日 1–2 次，未观察到惊厥持续状态'
        },
        {
          recordedOn: '2026-08-15',
          timepointLabel: 'CBD 联合氯巴占 5 个月随访',
          sswDischargeIndex: 42.0,
          gpfaEpisodesNight: 14,
          awakeBackgroundText: '清醒期双侧对称性慢波减慢，阵发性棘波波幅降低',
          sswFeatureText: 'SSW 阵发指数降至 42.0%，主要于困倦期及浅睡眠期出现',
          gpfaFeatureText: '夜间 GPFA 阵发持续时间缩短至 2–4 秒/阵',
          clinicalSeizureObserved: false,
          recordingHours: 18,
          eegOrg: '复旦大学附属儿科医院脑电监测中心',
          note: '家长反映白天警觉性良好，能简单互动，步态稳健'
        },
        {
          recordedOn: '2026-11-15',
          timepointLabel: '8 个月系统复查长程视频脑电',
          sswDischargeIndex: 35.5,
          gpfaEpisodesNight: 9,
          awakeBackgroundText: '清醒背景仍慢，但阵发性抑制明显减少',
          sswFeatureText: '前头部 1.8–2.2 Hz 慢棘慢波稀疏发放，未见长程持续状态',
          gpfaFeatureText: '夜间快活动阵发平稳，偶有微小肌阵挛',
          clinicalSeizureObserved: false,
          recordingHours: 24,
          eegOrg: '复旦大学附属儿科医院脑电监测中心',
          note: '近 4 周失张力跌倒发作降至 1–2 次/周，跌倒外伤风险显著受控'
        }
      ],
      treatments: [
        {
          courseKind: 'medication',
          title: '大麻二酚口服溶液（纯化 CBD）',
          regimenText: '初始 5 mg/kg/d，每 2 周阶梯滴定至 15 mg/kg/d，分早晚两次餐后口服',
          startDate: '2026-03-15',
          endDate: null,
          doseText: '150 mg bid（维持剂量）',
          titrateSpeedText: '按 5 -> 10 -> 15 mg/kg/d 缓慢滴定',
          toleranceNotes: '耐受良好，初期偶有日间困倦，进食正常，肝酶指标平稳',
          statusText: '维持中',
          org: '复旦大学附属儿科医院神经科',
          note: '与氯巴占具有协同抗癫痫作用，需监测去甲基氯巴占代谢及肝功能'
        },
        {
          courseKind: 'medication',
          title: '氯巴占片（Clobazam）',
          regimenText: '10 mg 口服 bid，维持抗发作背景',
          startDate: '2025-08-10',
          endDate: null,
          doseText: '10 mg bid',
          titrateSpeedText: '既往已稳定服药',
          toleranceNotes: '轻度流涎与肌张力减退，加用 CBD 后未见嗜睡急剧加重',
          statusText: '维持中',
          org: '上海儿童医学中心',
          note: '失张力及强直发作的一线添加治疗'
        },
        {
          courseKind: 'medication',
          title: '丙戊酸钠缓释片（德巴金）',
          regimenText: '0.25 g bid 口服维持',
          startDate: '2024-11-01',
          endDate: null,
          doseText: '250 mg bid',
          titrateSpeedText: '长期维持',
          toleranceNotes: '血小板及肝功正常，无震颤',
          statusText: '维持中',
          org: '上海儿童医学中心',
          note: '基础广谱抗癫痫用药'
        }
      ],
      labs: [
        /* 2026-03-10 基线 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-03-10', carePhase: '基线', value: 28, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '平均每日失张力跌倒 4 次' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-03-10', carePhase: '基线', value: 180, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '包含非典型失神及夜间强直' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-03-10', carePhase: '基线', value: 68.5, unit: '%', refLow: 0, refHigh: 20, method: '24h视频脑电', org: '复旦儿科', private: false, note: '清醒期慢棘慢波高放电' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-03-10', carePhase: '基线', value: 32, unit: '次/夜', refLow: 0, refHigh: 5, method: '24h视频脑电', org: '复旦儿科', private: false, note: '睡眠快节律阵发频繁' },
        { metricKey: 'VABS_ADAPTIVE_SCORE', date: '2026-03-10', carePhase: '基线', value: 48, unit: '分', refLow: 85, refHigh: 115, method: 'VABS-3评估', org: '复旦儿科', private: false, note: '重度落后' },
        { metricKey: 'BAYLEY_OR_DQ', date: '2026-03-10', carePhase: '基线', value: 45, unit: '分', refLow: 85, refHigh: 115, method: 'Gesell发育诊断', org: '复旦儿科', private: false, note: '认知与精细动作明显滞后' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-03-10', carePhase: '基线', value: 0, unit: 'mg/d', refLow: null, refHigh: null, method: '处方记录', org: '复旦儿科', private: false, note: '尚未启动 CBD' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-03-10', carePhase: '基线', value: 1, unit: '级', refLow: 0, refHigh: 0, method: '临床自评', org: '复旦儿科', private: false, note: '偶有困倦，白昼易激惹' },

        /* 2026-05-12 滴定至 10mg/kg */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-05-12', carePhase: '滴定随访', value: 14, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '跌倒发作减半' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-05-12', carePhase: '滴定随访', value: 110, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '月发作控制率约 39%' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-05-12', carePhase: '滴定随访', value: 54.0, unit: '%', refLow: 0, refHigh: 20, method: '视频脑电', org: '复旦儿科', private: false, note: '放电指数下降' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-05-12', carePhase: '滴定随访', value: 22, unit: '次/夜', refLow: 0, refHigh: 5, method: '视频脑电', org: '复旦儿科', private: false, note: '快活动有所减少' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-05-12', carePhase: '滴定随访', value: 200, unit: 'mg/d', refLow: null, refHigh: null, method: '处方记录', org: '复旦儿科', private: false, note: '达到 10mg/kg/d' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-05-12', carePhase: '滴定随访', value: 2, unit: '级', refLow: 0, refHigh: 0, method: '临床自评', org: '复旦儿科', private: false, note: '加量期轻微嗜睡' },

        /* 2026-08-15 联合维持 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-08-15', carePhase: '维持随访', value: 6, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '跌倒发作降至不足 1 次/日' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-08-15', carePhase: '维持随访', value: 55, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '月发作显著控制' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-08-15', carePhase: '维持随访', value: 42.0, unit: '%', refLow: 0, refHigh: 20, method: '视频脑电', org: '复旦儿科', private: false, note: '慢棘慢波间歇变长' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-08-15', carePhase: '维持随访', value: 14, unit: '次/夜', refLow: 0, refHigh: 5, method: '视频脑电', org: '复旦儿科', private: false, note: '睡眠质量改善' },
        { metricKey: 'VABS_ADAPTIVE_SCORE', date: '2026-08-15', carePhase: '维持随访', value: 52, unit: '分', refLow: 85, refHigh: 115, method: 'VABS-3评估', org: '复旦儿科', private: false, note: '日常生活能力微升' },
        { metricKey: 'BAYLEY_OR_DQ', date: '2026-08-15', carePhase: '维持随访', value: 49, unit: '分', refLow: 85, refHigh: 115, method: 'Gesell发育诊断', org: '复旦儿科', private: false, note: '互动配合度提高' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-08-15', carePhase: '维持随访', value: 300, unit: 'mg/d', refLow: null, refHigh: null, method: '处方记录', org: '复旦儿科', private: false, note: '150mg bid 目标维持量' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-08-15', carePhase: '维持随访', value: 1, unit: '级', refLow: 0, refHigh: 0, method: '临床自评', org: '复旦儿科', private: false, note: '适应良好，白天精神好转' },

        /* 2026-11-15 稳定期 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-11-15', carePhase: '长期监测', value: 2, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '仅偶有轻微失张力' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-11-15', carePhase: '长期监测', value: 28, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '复旦儿科', private: false, note: '发作频次减少超 84%' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-11-15', carePhase: '长期监测', value: 35.5, unit: '%', refLow: 0, refHigh: 20, method: '24h视频脑电', org: '复旦儿科', private: false, note: '脑电棘慢波放电大幅减轻' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-11-15', carePhase: '长期监测', value: 9, unit: '次/夜', refLow: 0, refHigh: 5, method: '24h视频脑电', org: '复旦儿科', private: false, note: '夜间快活动单发短暂' },
        { metricKey: 'VABS_ADAPTIVE_SCORE', date: '2026-11-15', carePhase: '长期监测', value: 55, unit: '分', refLow: 85, refHigh: 115, method: 'VABS-3评估', org: '复旦儿科', private: false, note: '自理及社交行为提升' },
        { metricKey: 'BAYLEY_OR_DQ', date: '2026-11-15', carePhase: '长期监测', value: 52, unit: '分', refLow: 85, refHigh: 115, method: 'Gesell发育诊断', org: '复旦儿科', private: false, note: '发育商稳步改善' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-11-15', carePhase: '长期监测', value: 300, unit: 'mg/d', refLow: null, refHigh: null, method: '处方记录', org: '复旦儿科', private: false, note: '维持 150mg bid' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-11-15', carePhase: '长期监测', value: 0, unit: '级', refLow: 0, refHigh: 0, method: '临床自评', org: '复旦儿科', private: false, note: '警觉良好可积极互动' }
      ],
      seizureLogs: [
        { loggedOn: '2026-11-20', dropAttackCount: 0, totalSeizureCount: 1, seizureTypesObserved: '短暂非典型失神', longestDurationSec: 5, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '早饭后发呆约 5 秒，呼之有应，未跌倒' },
        { loggedOn: '2026-11-18', dropAttackCount: 1, totalSeizureCount: 2, seizureTypesObserved: '失张力跌倒、强直', longestDurationSec: 8, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 1, note: '午后客厅走动时突发下肢脱力跌坐，头盔防护良好无外伤' },
        { loggedOn: '2026-11-12', dropAttackCount: 0, totalSeizureCount: 1, seizureTypesObserved: '夜间睡眠强直', longestDurationSec: 10, fallInjuryFlag: false, helmetWornFlag: false, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '睡眠监护仪警报，肢体僵硬约 10 秒后恢复' },
        { loggedOn: '2026-11-05', dropAttackCount: 1, totalSeizureCount: 2, seizureTypesObserved: '失张力发作', longestDurationSec: 6, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 1, note: '玩具角玩耍时突发点头与跌倒，立即被抱住' },
        { loggedOn: '2026-10-25', dropAttackCount: 0, totalSeizureCount: 0, seizureTypesObserved: '无发作日', longestDurationSec: 0, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '全天平稳，户外活动 1 小时，配合度高' },
        { loggedOn: '2026-10-15', dropAttackCount: 1, totalSeizureCount: 3, seizureTypesObserved: '跌倒发作、非典型失神', longestDurationSec: 12, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 1, note: '傍晚疲劳时发作两次，及时休息后好转' }
      ],
      rescuePlans: [
        {
          planName: '浩浩家庭癫痫发作急救与防跌倒预案（2026秋季版）',
          clusterRuleText: '1 小时内连续发作 ≥3 次，或单次强直/失张力发作间期意识未完全恢复',
          durationRuleText: '单次发作持续超过 3 分钟，或跌倒后伴明显呼吸暂停/面色青紫',
          primaryRescueDrug: '咪达唑仑鼻腔喷雾剂（Midazolam nasal spray）',
          doseAndRoute: '2.5 mg 单侧鼻孔喷入（如无鼻喷备用水合氯醛灌肠 5ml）',
          secondDoseRule: '首剂给药后满 5 分钟若发作仍未停止，可重复给予 2.5 mg 对侧鼻孔一次；单次发作全程严禁使用超过 2 剂',
          callEmergencyRule: '第二剂给药后发作仍持续、发作超过 5 分钟、呼吸困难/发绀或跌倒造成明显头面部出血/骨折疑虑时立即拨打 120 急救',
          emergencyPhone: '120 / 021-64931990',
          preferredHospital: '复旦大学附属儿科医院急诊中心（闵行区万源路399号）',
          neurologistContact: '王主任神经专病门诊（周二上午）',
          updateDate: '2026-10-01'
        }
      ],
      vnsDietLogs: [],
      devAdaptiveLogs: [
        {
          assessedOn: '2026-03-10',
          vabsScoreVal: 48,
          dqScoreVal: 45,
          dailyLivingSkillsText: '如厕及进食需成人全过程照护协助，穿衣无法自行完成',
          communicationText: '能发出单音节，可听懂简单日常指令（如拿、给），无自主长句',
          socializationText: '眼神对视尚可，但同龄儿互动意愿低，易发脾气',
          motorSkillsText: '大运动平衡较弱，跑步易摔跤，精细动作抓握无力',
          behaviorChallengesText: '日间多动、冲动，注意力集中时间极短',
          assessedOrg: '复旦大学附属儿科医院发育行为科',
          note: '确诊期基线发育评估'
        },
        {
          assessedOn: '2026-08-15',
          vabsScoreVal: 52,
          dqScoreVal: 49,
          dailyLivingSkillsText: '进食可用勺子自行送入口中部分食物，配合脱外套',
          communicationText: '可使用「要、不要、妈妈」等双字词表达需求',
          socializationText: '能参与简单拍手互动游戏，情绪暴躁发作频率降低',
          motorSkillsText: '步态稳定性较前增强，跌倒次数显著下降',
          behaviorChallengesText: '多动仍存在，但在安抚下能安静 5–10 分钟',
          assessedOrg: '复旦大学附属儿科医院发育行为科',
          note: '发作控制 5 个月后发育随访'
        },
        {
          assessedOn: '2026-11-15',
          vabsScoreVal: 55,
          dqScoreVal: 52,
          dailyLivingSkillsText: '如厕前有明显示意动作，能自己握杯喝水',
          communicationText: '双字词汇量增加，能指认 10 种以上常见卡片物品',
          socializationText: '主动寻求父母拥抱，对音乐旋律表现出明显兴趣',
          motorSkillsText: '双脚离地跳跃尝试，双手交替抓握改善',
          behaviorChallengesText: '情绪稳定性进一步提高，抗挫折反应温和',
          assessedOrg: '复旦大学附属儿科医院发育行为科',
          note: '发作控制 8 个月后发育随访'
        }
      ],
      visitPrep: [
        { itemKind: 'question', content: '浩浩目前 CBD 维持剂量 150mg bid 下发作已显著减少，后续血药浓度与肝酶复查周期建议多久一次？', sourceRef: '诊室提问单', selectedForExport: true, addedOn: '2026-11-20', answered: false, private: false },
        { itemKind: 'question', content: '冬天给孩子换戴加厚防护头盔后，在学校室内需要全天佩戴还是重点在课间活动时佩戴？', sourceRef: '照护咨询', selectedForExport: true, addedOn: '2026-11-18', answered: false, private: false },
        { itemKind: 'symptom', content: '最近偶有晨起轻微干咳，是否需要排查 CBD 口服溶液辅料刺激或与食物同服建议？', sourceRef: '随访备忘', selectedForExport: false, addedOn: '2026-11-10', answered: true, private: false }
      ],
      feelings: [
        { kind: 'caregiver', notedOn: '2026-11-20', topic: '戴头盔的浩浩笑了', body: '浩浩今天在小区草地上跑了一圈没有摔倒，回头冲我傻笑。换了深蓝色的防护软盔，邻居奶奶夸他像个小飞行员。这八个月从每天心惊肉跳的跌倒到现在能睡整觉，我们全家终于看到了希望。', author: '浩浩妈妈', private: false },
        { kind: 'reflection', notedOn: '2026-08-20', topic: '急救箱换药备忘', body: '检查了随身包里的咪达唑仑鼻喷剂效期，把急救卡片重新塑封了一张放在头盔内衬夹层里。希望永远用不上它，但必须时刻准备好。', author: '浩浩爸爸', private: false },
        { kind: 'milestone', notedOn: '2026-05-15', topic: 'CBD 调整后的第一个无跌倒周', body: '整整七天没有一次失张力摔倒！膝盖上的淤青终于开始消退了，老师也说浩浩在特教班听话了很多。', author: '浩浩妈妈', private: false }
      ],
      reports: [
        { reportDate: '2026-11-15', reportType: 'video_eeg', org: '复旦大学附属儿科医院', summaryText: '24小时长程视频脑电：慢棘慢波放电指数降至 35.5%，夜间快活动阵发 9 次，未见持续状态', fullText: '临床诊断：Lennox-Gastaut 综合征。脑电图呈现典型间歇性慢棘慢复合波，背景活动减慢，睡眠期快活动较基线显著改善。', filePath: 'docs/eeg_20261115_haohao.pdf', private: false },
        { reportDate: '2026-03-10', reportType: 'mri_brain', org: '复旦大学附属儿科医院', summaryText: '3.0T 颅脑高分辨率平扫：脑实质结构对称，海马结构未见萎缩硬化', fullText: '颅脑磁共振高分辨薄层扫描：皮层厚度均匀，脑沟脑裂无异常加深，弥散加权未见急性缺血灶。', filePath: 'docs/mri_20260310_haohao.pdf', private: false }
      ],
      docs: [
        { title: '浩浩脑电图及出院评估小结', docType: 'discharge_summary', filePath: 'docs/summary_haohao.pdf', fileSizeBytes: 245000, sha256Hex: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', parsedContent: 'LGS三联征：难治性发作、智力发育迟缓、脑电慢棘慢复合波。建议大麻二酚与氯巴占长期联合维持。', private: false },
        { title: '学校与特教班个性化防护照护建议书', docType: 'care_protocol', filePath: 'docs/school_protocol_haohao.pdf', fileSizeBytes: 182000, sha256Hex: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb', parsedContent: '防跌倒警示：患儿易发突发失张力猝倒，需活动时佩戴防护头盔；发作持续超 3 分钟立即联系家长或校医。', private: false }
      ],
      hospitals: [
        { hospitalName: '复旦大学附属儿科医院', department: '小儿神经内科', primaryPhysician: '王副主任医师', addressText: '上海市闵行区万源路399号', emergencyDeptPhone: '021-64931990', lastVisitDate: '2026-11-15' },
        { hospitalName: '上海市儿童医院', department: '神经外科与癫痫中心', primaryPhysician: '李副主任医师', addressText: '上海市普陀区泸定路355号', emergencyDeptPhone: '021-52976500', lastVisitDate: '2026-03-05' }
      ],
      savedTrials: ['NCT05066217', 'NCT05219617']
    },
    {
      id: 'xinxin',
      name: '欣欣',
      ageYears: 12,
      gender: '女',
      tag: '欣欣 · 12岁 · 继发性 LGS · 生酮饮食联合 VNS 术后随访',
      headline: '继发性儿童癫痫性脑病，生酮饮食 4:1 联合迷走神经刺激术（VNS）术后发作控制与睡眠脑电监测',
      anchorDate: '2026-04-20',
      anchorLabel: 'VNS 植入术后参数调控',
      actionPlan: '生酮饮食 4:1 维持；VNS 输出电流 1.75mA；照护者随身备磁控棒防长程发作；每晚睡眠脑电监测',
      isDemo: true,
      lgsEvaluation: {
        assessedOn: '2026-04-15',
        onsetAgeMonths: 48,
        seizurePhenotypesText: '继发性强直-阵挛发作、非典型失神、跌倒发作及丛集性夜间强直发作',
        etiologyText: '继发性（婴儿期脑炎后遗症并伴局灶性皮质发育不良结构性改变）',
        mriBrainText: '左侧额顶叶皮层局灶性增厚伴局部灰白质界限不清，符合 FCD II 型改变',
        geneticFindingsText: '基因检测阴性，未检出结节性硬化 TSC1/TSC2 变异',
        cognitiveBehavioralText: '轻中度智力功能障碍，自理能力部分受损，日常可完成简单洗漱与指令',
        evaluationOrg: '首都医科大学宣武医院癫痫中心',
        reportRef: 'XW-EEG-2026-04-15-X02'
      },
      eegRecords: [
        {
          recordedOn: '2026-04-15',
          timepointLabel: 'VNS 开机调参前基线评估',
          sswDischargeIndex: 62.0,
          gpfaEpisodesNight: 28,
          awakeBackgroundText: '左侧额颞区慢波活动突出，广泛弥漫性背景慢化',
          sswFeatureText: '双侧不对称慢棘慢波放电，左侧头部波幅较高，放电指数 62.0%',
          gpfaFeatureText: '夜间睡眠多导快活动阵发 28 次/夜，常伴肢体抽动',
          clinicalSeizureObserved: true,
          recordingHours: 24,
          eegOrg: '首都医科大学宣武医院癫痫监测室',
          note: '多药耐药，评估联合迷走神经刺激（VNS）及生酮饮食可行性'
        },
        {
          recordedOn: '2026-06-20',
          timepointLabel: 'VNS 调至 1.25mA 联合生酮 2 个月',
          sswDischargeIndex: 50.0,
          gpfaEpisodesNight: 19,
          awakeBackgroundText: '广泛背景慢活动稍有减少，左额局灶棘慢波依然可辨',
          sswFeatureText: '慢棘慢波阵发间歇拓宽，指数降至 50.0%',
          gpfaFeatureText: '夜间 GPFA 频次减少至 19 次/夜',
          clinicalSeizureObserved: true,
          recordingHours: 16,
          eegOrg: '宣武医院癫痫中心',
          note: '血酮维持 3.2 mmol/L，发作持续时间明显缩短'
        },
        {
          recordedOn: '2026-09-10',
          timepointLabel: 'VNS 调至 1.75mA 联合生酮 5 个月',
          sswDischargeIndex: 38.0,
          gpfaEpisodesNight: 11,
          awakeBackgroundText: '双侧对称性清醒节律部分恢复，慢波发放趋于稀疏',
          sswFeatureText: '慢棘慢波指数显著下降至 38.0%，未见放电持续',
          gpfaFeatureText: '夜间快活动减至 11 次/夜，磁控棒扫击有效终止发作',
          clinicalSeizureObserved: false,
          recordingHours: 18,
          eegOrg: '宣武医院癫痫中心',
          note: '欣欣夜间睡眠质量大幅提高，清晨醒来精神佳'
        },
        {
          recordedOn: '2026-11-18',
          timepointLabel: '半年度系统随访长程视频脑电',
          sswDischargeIndex: 31.0,
          gpfaEpisodesNight: 7,
          awakeBackgroundText: '清醒背景活动稳步改善，额区阵发性高波幅慢波减少',
          sswFeatureText: 'SSW 指数降至 31.0%，以浅睡期零散发放为主',
          gpfaFeatureText: '睡眠期快节律阵发仅 7 次/夜，波幅及持续时间缩短',
          clinicalSeizureObserved: false,
          recordingHours: 24,
          eegOrg: '宣武医院癫痫中心',
          note: '月总发作频次较治疗前下降超 75%，跌倒猝倒发作近于平息'
        }
      ],
      treatments: [
        {
          courseKind: 'device_vns',
          title: '迷走神经刺激术（VNS 植入）',
          regimenText: '输出电流 1.75 mA，频率 30 Hz，脉宽 250 μs，开 30 秒/关 5 分钟；随身磁控棒手动扫击',
          startDate: '2026-04-20',
          endDate: null,
          doseText: '1.75 mA（刺激强度）',
          titrateSpeedText: '从 0.5mA 起步，每月递增 0.25mA 至 1.75mA',
          toleranceNotes: '开机初期偶有刺激时轻度声嘶或呛咳，1 周后适应，无心动过缓',
          statusText: '开机刺激中',
          org: '首都医科大学宣武医院功能神经外科',
          note: '左侧迷走神经螺旋电极植入，磁铁扫击可额外释放 60 秒即刻刺激'
        },
        {
          courseKind: 'dietary_ketogenic',
          title: '经典 4:1 生酮饮食疗法（KD）',
          regimenText: '脂肪与非脂肪重量比 4:1，能量密度约 75 kcal/kg/d，严格称重控糖',
          startDate: '2026-05-01',
          endDate: null,
          doseText: '4:1 严格比例',
          titrateSpeedText: '由 2:1、3:1 逐步过渡至 4:1 稳态',
          toleranceNotes: '血 β-羟丁酸稳定在 2.8–3.8 mmol/L，尿酮 3+ 至 4+，胃肠耐受好',
          statusText: '维持中',
          org: '宣武医院临床营养科',
          note: '补充肉碱、复合维生素及钙剂，定期筛查泌尿系结石与血脂'
        },
        {
          courseKind: 'medication',
          title: '拉莫三嗪片（Lamotrigine）',
          regimenText: '50 mg 口服 bid，维持广谱抗癫痫背景',
          startDate: '2025-03-10',
          endDate: null,
          doseText: '50 mg bid',
          titrateSpeedText: '极慢速滴定未出皮疹',
          toleranceNotes: '皮肤黏膜未见皮疹，耐受稳定',
          statusText: '维持中',
          org: '宣武医院神经内科',
          note: '作为非药物治疗的基础联合用药'
        }
      ],
      labs: [
        /* 2026-04-15 基线 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-04-15', carePhase: '基线', value: 22, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '失张力及强直跌倒频繁' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-04-15', carePhase: '基线', value: 145, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '月累计发作 145 次' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-04-15', carePhase: '基线', value: 62.0, unit: '%', refLow: 0, refHigh: 20, method: '视频脑电', org: '宣武医院', private: false, note: '慢棘慢波高放电' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-04-15', carePhase: '基线', value: 28, unit: '次/夜', refLow: 0, refHigh: 5, method: '视频脑电', org: '宣武医院', private: false, note: '睡眠快节律阵发多发' },
        { metricKey: 'VABS_ADAPTIVE_SCORE', date: '2026-04-15', carePhase: '基线', value: 58, unit: '分', refLow: 85, refHigh: 115, method: 'VABS-3', org: '宣武医院', private: false, note: '中度发育迟缓' },
        { metricKey: 'BAYLEY_OR_DQ', date: '2026-04-15', carePhase: '基线', value: 55, unit: '分', refLow: 85, refHigh: 115, method: '发育评估', org: '宣武医院', private: false, note: '认知与精细动作受累' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-04-15', carePhase: '基线', value: 0, unit: 'mg/d', refLow: null, refHigh: null, method: '用药记录', org: '宣武医院', private: false, note: '未用 CBD，采用 VNS+KD' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-04-15', carePhase: '基线', value: 1, unit: '级', refLow: 0, refHigh: 0, method: '自评', org: '宣武医院', private: false, note: '偶有困倦迟缓' },

        /* 2026-06-20 调参中 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-06-20', carePhase: '调参随访', value: 12, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '跌倒次数显著下降' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-06-20', carePhase: '调参随访', value: 85, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '发作控制超 40%' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-06-20', carePhase: '调参随访', value: 50.0, unit: '%', refLow: 0, refHigh: 20, method: '视频脑电', org: '宣武医院', private: false, note: '慢棘慢波减少' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-06-20', carePhase: '调参随访', value: 19, unit: '次/夜', refLow: 0, refHigh: 5, method: '视频脑电', org: '宣武医院', private: false, note: '睡眠快活动减少' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-06-20', carePhase: '调参随访', value: 0, unit: 'mg/d', refLow: null, refHigh: null, method: '记录', org: '宣武医院', private: false, note: '未用 CBD' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-06-20', carePhase: '调参随访', value: 1, unit: '级', refLow: 0, refHigh: 0, method: '自评', org: '宣武医院', private: false, note: '日间适应良好' },

        /* 2026-09-10 联合见效 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-09-10', carePhase: '调参维持', value: 5, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '跌倒发作降至偶发' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-09-10', carePhase: '调参维持', value: 45, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '控制率超 68%' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-09-10', carePhase: '调参维持', value: 38.0, unit: '%', refLow: 0, refHigh: 20, method: '视频脑电', org: '宣武医院', private: false, note: '脑电棘慢波减弱' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-09-10', carePhase: '调参维持', value: 11, unit: '次/夜', refLow: 0, refHigh: 5, method: '视频脑电', org: '宣武医院', private: false, note: '夜间睡眠平稳' },
        { metricKey: 'VABS_ADAPTIVE_SCORE', date: '2026-09-10', carePhase: '调参维持', value: 63, unit: '分', refLow: 85, refHigh: 115, method: 'VABS-3', org: '宣武医院', private: false, note: '生活自理积分进步' },
        { metricKey: 'BAYLEY_OR_DQ', date: '2026-09-10', carePhase: '调参维持', value: 60, unit: '分', refLow: 85, refHigh: 115, method: '发育评估', org: '宣武医院', private: false, note: '注意力集中时间延长' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-09-10', carePhase: '调参维持', value: 0, unit: 'mg/d', refLow: null, refHigh: null, method: '记录', org: '宣武医院', private: false, note: '未用 CBD' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-09-10', carePhase: '调参维持', value: 0, unit: '级', refLow: 0, refHigh: 0, method: '自评', org: '宣武医院', private: false, note: '精神振奋无明显嗜睡' },

        /* 2026-11-18 稳定期 */
        { metricKey: 'DROP_ATTACK_FREQ', date: '2026-11-18', carePhase: '长期监测', value: 1, unit: '次/周', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '近一个月仅跌倒 1 次' },
        { metricKey: 'TOTAL_SEIZURE_FREQ', date: '2026-11-18', carePhase: '长期监测', value: 24, unit: '次/月', refLow: 0, refHigh: 0, method: '发作日记', org: '宣武医院', private: false, note: '较基线控制率 83%' },
        { metricKey: 'SSW_BURST_INDEX', date: '2026-11-18', carePhase: '长期监测', value: 31.0, unit: '%', refLow: 0, refHigh: 20, method: '24h视频脑电', org: '宣武医院', private: false, note: '放电指数显著降低' },
        { metricKey: 'GPFA_BURSTS_NIGHT', date: '2026-11-18', carePhase: '长期监测', value: 7, unit: '次/夜', refLow: 0, refHigh: 5, method: '24h视频脑电', org: '宣武医院', private: false, note: '睡眠快节律阵发降至低水平' },
        { metricKey: 'VABS_ADAPTIVE_SCORE', date: '2026-11-18', carePhase: '长期监测', value: 66, unit: '分', refLow: 85, refHigh: 115, method: 'VABS-3', org: '宣武医院', private: false, note: '适应行为稳健成长' },
        { metricKey: 'BAYLEY_OR_DQ', date: '2026-11-18', carePhase: '长期监测', value: 63, unit: '分', refLow: 85, refHigh: 115, method: '发育评估', org: '宣武医院', private: false, note: '语言与精细动作进阶' },
        { metricKey: 'CBD_DOSE_MG', date: '2026-11-18', carePhase: '长期监测', value: 0, unit: 'mg/d', refLow: null, refHigh: null, method: '记录', org: '宣武医院', private: false, note: '未用 CBD' },
        { metricKey: 'ALERTNESS_SEVERITY_GRADE', date: '2026-11-18', carePhase: '长期监测', value: 0, unit: '级', refLow: 0, refHigh: 0, method: '自评', org: '宣武医院', private: false, note: '日间警觉好，可参与特奥运动' }
      ],
      seizureLogs: [
        { loggedOn: '2026-11-22', dropAttackCount: 0, totalSeizureCount: 1, seizureTypesObserved: '夜间短促肢体强直', longestDurationSec: 6, fallInjuryFlag: false, helmetWornFlag: false, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '磁控棒快速扫击一次，发作即刻终止，未醒' },
        { loggedOn: '2026-11-16', dropAttackCount: 0, totalSeizureCount: 1, seizureTypesObserved: '非典型失神', longestDurationSec: 4, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '画画期间停笔发呆 4 秒，随后继续完成图画' },
        { loggedOn: '2026-11-09', dropAttackCount: 1, totalSeizureCount: 2, seizureTypesObserved: '失张力跌坐、强直', longestDurationSec: 8, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '下楼梯前突发失张力，有扶手和家长防护无摔伤' },
        { loggedOn: '2026-10-28', dropAttackCount: 0, totalSeizureCount: 0, seizureTypesObserved: '无发作', longestDurationSec: 0, fallInjuryFlag: false, helmetWornFlag: true, rescueMedAdministered: false, rescueMedDetail: null, alertnessLevel: 0, note: '全天平稳，血酮 3.4 mmol/L' }
      ],
      rescuePlans: [
        {
          planName: '欣欣 VNS 磁控与癫痫发作家庭应急预案',
          clusterRuleText: '夜间睡眠中连续强直发作 ≥2 次，或磁铁扫击后发作未能在 60 秒内终止',
          durationRuleText: '全身强直阵挛发作持续 >3 分钟，或发作后意识浑浊伴发绀',
          primaryRescueDrug: '地西泮直肠凝胶 / 咪达唑仑鼻喷',
          doseAndRoute: '咪达唑仑鼻喷 5 mg（单侧鼻孔一次）',
          secondDoseRule: '若 5 分钟后发作持续，追加 2.5 mg 对侧鼻孔，严禁短时间内连续过量给药',
          callEmergencyRule: '第二剂后仍不缓解、单次发作超 5 分钟或呼吸抑制发绀立刻呼叫 120',
          emergencyPhone: '120 / 010-83198899',
          preferredHospital: '首都医科大学宣武医院急诊中心（西城区长椿街45号）',
          neurologistContact: '任主任神经癫痫门诊',
          updateDate: '2026-09-01'
        }
      ],
      vnsDietLogs: [
        { loggedOn: '2026-11-20', dietKetogenicRatio: 4.0, bloodKetoneVal: 3.4, urineKetoneText: '3+', vnsOutputCurrentMa: 1.75, vnsFrequencyHz: 30, vnsMagnetSwipes: 1, gastroToleranceNote: '饮食耐受好，无便秘，大便每日一次', org: '宣武医院', note: '夜间扫击一次', private: false },
        { loggedOn: '2026-11-10', dietKetogenicRatio: 4.0, bloodKetoneVal: 3.2, urineKetoneText: '3+', vnsOutputCurrentMa: 1.75, vnsFrequencyHz: 30, vnsMagnetSwipes: 0, gastroToleranceNote: '生酮油及奶昔接受好', org: '宣武医院', note: '平稳', private: false },
        { loggedOn: '2026-10-20', dietKetogenicRatio: 4.0, bloodKetoneVal: 3.1, urineKetoneText: '4+', vnsOutputCurrentMa: 1.75, vnsFrequencyHz: 30, vnsMagnetSwipes: 2, gastroToleranceNote: '食欲良好，体重稳定于 36kg', org: '宣武医院', note: '复查尿常规无结石', private: false },
        { loggedOn: '2026-09-05', dietKetogenicRatio: 4.0, bloodKetoneVal: 2.9, urineKetoneText: '3+', vnsOutputCurrentMa: 1.5, vnsFrequencyHz: 30, vnsMagnetSwipes: 1, gastroToleranceNote: '轻度便秘，加用乳果糖改善', org: '宣武医院', note: '调参前随访', private: false }
      ],
      devAdaptiveLogs: [
        {
          assessedOn: '2026-04-15',
          vabsScoreVal: 58,
          dqScoreVal: 55,
          dailyLivingSkillsText: '能完成刷牙洗脸，需要言语提示穿脱复杂衣服',
          communicationText: '能用完整短句表达需求，阅读简单图画绘本',
          socializationText: '喜欢参与家庭活动，但遇挫易哭闹退缩',
          motorSkillsText: '手眼协调一般，运笔画圆尚可，跑跳稍迟缓',
          behaviorChallengesText: '夜间频繁发作导致白昼疲乏、注意力分散',
          assessedOrg: '首都医科大学宣武医院儿童神经发育门诊',
          note: '术前基线评估'
        },
        {
          assessedOn: '2026-11-18',
          vabsScoreVal: 66,
          dqScoreVal: 63,
          dailyLivingSkillsText: '可独立整理书包、穿戴衣物及洗漱，自理意识明显提高',
          communicationText: '能进行日常对话交流，词汇丰富度与逻辑明显进阶',
          socializationText: '主动与特教老师互动，能与同龄孩子轮流玩拼图',
          motorSkillsText: '平衡能力改善，可在平衡木上独立行走数步',
          behaviorChallengesText: '睡眠发作控制后白昼精神焕发，情绪显著平稳',
          assessedOrg: '首都医科大学宣武医院儿童神经发育门诊',
          note: '治疗半年后评估'
        }
      ],
      visitPrep: [
        { itemKind: 'question', content: '欣欣目前 VNS 参数 1.75mA 稳定，后续每半年随访时是否需要测定电池电量与阻抗？', sourceRef: '门诊复查提问', selectedForExport: true, addedOn: '2026-11-20', answered: false, private: false },
        { itemKind: 'question', content: '生酮饮食 4:1 已维持半年，是否需要补充肉碱或复查腹部超声排查泌尿系小结石？', sourceRef: '营养科咨询', selectedForExport: true, addedOn: '2026-11-18', answered: false, private: false }
      ],
      feelings: [
        { kind: 'caregiver', notedOn: '2026-11-18', topic: '欣欣能睡一个安稳觉了', body: '以前每晚都要被欣欣突然的抽动吓醒四五次，整夜不敢合眼。VNS 和生酮坚持了半年多，欣欣昨晚一觉睡到天亮，醒来还对我说了声早上好。做妈妈的眼泪止不住掉下来。', author: '欣欣妈妈', private: false },
        { kind: 'milestone', notedOn: '2026-09-15', topic: '磁控棒成功终止长程发作', body: '今天在公园欣欣突发肢体僵硬，我立刻拿出随身磁控棒在胸前扫了一下，不到 20 秒孩子眼神就恢复了聚焦。感谢现代医学给我们家庭带来的安全感。', author: '欣欣爸爸', private: false }
      ],
      reports: [
        { reportDate: '2026-11-18', reportType: 'video_eeg', org: '首都医科大学宣武医院', summaryText: '长程视频脑电监测：慢棘慢波放电指数降至 31.0%，夜间快活动 7 次，未见抽搐持续', fullText: '继发性 LGS 随访：脑电图显示前头部棘慢波放电显著减少，慢波阵发波幅下降，VNS 脉冲刺激间期电位稳定。', filePath: 'docs/eeg_20261118_xinxin.pdf', private: false },
        { reportDate: '2026-04-15', reportType: 'mri_brain', org: '首都医科大学宣武医院', summaryText: '3.0T MRI：左额顶皮质局灶增厚，FCD II 型改变', fullText: '头颅高分辨 MRI 提示左侧额顶叶局灶性皮质发育不良结构性改变，边缘清晰，无占位效应。', filePath: 'docs/mri_20260415_xinxin.pdf', private: false }
      ],
      docs: [
        { title: '欣欣迷走神经刺激器（VNS）参数卡', docType: 'device_card', filePath: 'docs/vns_card_xinxin.pdf', fileSizeBytes: 154000, sha256Hex: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', parsedContent: 'VNS型号：Demipulse 103；输出电流 1.75mA；频率 30Hz；脉宽 250μs；磁铁电流 2.0mA。', private: false }
      ],
      hospitals: [
        { hospitalName: '首都医科大学宣武医院', department: '神经外科/神经内科癫痫中心', primaryPhysician: '任主任医师', addressText: '北京市西城区长椿街45号', emergencyDeptPhone: '010-83198899', lastVisitDate: '2026-11-18' }
      ],
      savedTrials: ['NCT05066217', 'NCT00004729']
    }
  ]

  var DEMO_DATA = {
    TODAY: '2026-11-25',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }

  global.DEMO_DATA = DEMO_DATA
})(typeof window !== 'undefined' ? window : globalThis)
