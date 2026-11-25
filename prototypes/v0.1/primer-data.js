/* 36 号 · 疾病概要（Lennox-Gastaut 综合征 LGS · 小安宝 LgsPal · 罕见病 #44）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: 'Lennox-Gastaut 综合征（Lennox-Gastaut Syndrome · ICD-11: 8A62.0 · 罕见病 #44）',
  brand: '小安宝 LgsPal',
  updated: '2026-11-25',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义与临床特征',
      intro: 'Lennox-Gastaut 综合征（LGS）是一种多发于儿童期的严重难治性癫痫性脑病，临床以特征性三联征为核心：① 多种类型的频繁难治性发作（特别是失张力跌倒发作、强直发作与非典型失神）；② 特征性脑电图异常（清醒期广泛慢棘慢波复合波 SSW < 2.5 Hz 及睡眠期全脑阵发快活动 GPFA 10–20 Hz）；③ 认知迟缓与发育适应障碍。',
      points: [
        '儿童难治性癫痫三联征与发作日记：多种发作形式共存，其中失张力发作导致患儿瞬间失去肌张力发生“猝倒”（Drop Attacks），极易造成头面部及躯体创伤；每日详细记录发作日记并佩戴定制头部防摔护具是日常安全的关键。',
        '慢棘慢波与睡眠快活动脑电特征：长程视频脑电图是诊断与评估的核心依据，主要表现为清醒期广泛性双侧同步慢棘慢波复合波（< 2.5 Hz 放电指数），以及非快速眼动睡眠期（NREM）全脑阵发性快活动（GPFA 10–20 Hz）；本工作台仅照录脑电报告原话与放电指数，绝不自动推算疗效。',
        '神经发育保护与急救预案：长期频繁放电常伴随发育商（DQ）与适应行为（VABS）倒退，日常需制定明确的院外止惊急救预案（如咪达唑仑鼻喷剂或直肠地西泮），防范癫痫持续状态。'
      ],
      sources: [
        {
          org: 'International League Against Epilepsy (ILAE)',
          doc: 'ILAE Definition and Diagnostic Criteria for Lennox-Gastaut Syndrome',
          version: '国际抗癫痫联盟临床定义',
          original: false,
          secondaryUrl: 'https://www.ilae.org/guidelines/definition-and-classification',
          note: 'ILAE 官方癫痫综合征分类与诊断标准入口'
        },
        {
          org: 'World Health Organization (WHO)',
          doc: 'International Classification of Diseases 11th Revision (ICD-11: 8A62.0)',
          version: '2024–2026',
          original: false,
          secondaryUrl: 'https://icd.who.int/browse/2024-01/mms/en#8A62.0',
          note: 'WHO 疾病分类中 Lennox-Gastaut 综合征条目'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有发作分类、脑电判读与药物剂量调整均归小儿神经科/癫痫专科主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['ILAE', 'Guidelines for Diagnosis and Treatment of Lennox-Gastaut Syndrome', '公开指南条目', { url: 'https://www.ilae.org/guidelines/definition-and-classification', kind: 'hub', text: '官方入口 ↗', note: 'ILAE 癫痫指南官方目录入口，本台未随包分发原件' }, '对齐难治性癫痫性脑病三联征诊断要素、脑电特征与药物治疗阶梯'],
          ['中华医学会儿科学分会神经学组', '儿童 Lennox-Gastaut 综合征诊治专家共识', '专家共识口径已核', { nolink: true, text: '公开文献口径已核', note: '对齐慢棘慢波复合波、睡眠 GPFA、大麻二酚与氯巴占添加治疗规范' }, '明确发作频次、跌倒防护、生酮饮食与 VNS 随访记录字段，仅照录医生原话'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '抗癫痫药物相关嗜睡、共济失调、胃肠反应与不良事件对照'],
          ['ClinicalTrials.gov', 'API v2 离线快照（211 条）', '2026-11-25', { url: 'https://clinicaltrials.gov/search?cond=Lennox-Gastaut+Syndrome', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'ILAE',
          doc: 'ILAE Guidelines for Diagnosis and Management of LGS',
          version: '公开入口',
          entry: true,
          url: 'https://www.ilae.org/guidelines/definition-and-classification',
          note: 'ILAE 官网指南入口（需访问官网）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.ilae.org/guidelines/definition-and-classification',
        rationale: '严格按照国际抗癫痫联盟与儿童癫痫诊疗规范分类，依次呈现一线添加药物治疗（大麻二酚 CBD、氯巴占、卢非酰胺、芬氟拉明等）、生酮饮食、迷走神经刺激术 (VNS)、急救预案与居家防跌倒护具支持，不作个体排序推荐。'
      },
      intro: 'LGS 的综合管理强调早期诊断与多手段序贯联合：以控制跌倒发作、防范发作持续状态、改善脑电放电负荷与维护日间认知适应功能为核心目标。',
      points: [
        '专科添加药物治疗：国内与国际公认的添加药物包括大麻二酚（CBD 口服溶液，维持 10–20 mg/kg/d，需监测嗜睡与肝酶）、氯巴占、卢非酰胺、芬氟拉明、托吡酯、拉莫三嗪及丙戊酸钠等，注意多药联合时的相互作用与镇静耐受性。',
        '非药物与神经调控疗法：药物难治性患儿常联合经典 4:1 生酮饮食（需监测血酮与胃肠耐受）或植入迷走神经刺激器（VNS，程控刺激输出并备用磁铁止痫）；部分严重跌倒患者可经多学科评估考虑胼胝体切开术。',
        '4 组 8 项核心监测：发作控制（DROP_ATTACK_FREQ 跌倒发作频次、TOTAL_SEIZURE_FREQ 总发作频次）、脑电生理（SSW_BURST_INDEX 慢棘慢波放电指数、GPFA_BURSTS_NIGHT 睡眠快活动阵发）、发育适应（VABS_ADAPTIVE_SCORE 适应评分、BAYLEY_OR_DQ 发育商）及用药耐受（CBD_DOSE_MG 剂量、ALERTNESS_SEVERITY_GRADE 警觉镇静自评离散节点）。',
        '以上仅为公开指南中的常见诊疗路径与监测框架，不代表任何一项适合你；具体方案与急救预案需要问你的医生。'
      ],
      sources: [
        {
          org: 'International League Against Epilepsy (ILAE)',
          doc: 'Management of Lennox-Gastaut Syndrome: Evidence-Based Pathways',
          version: '2024–2026',
          original: false,
          url: 'https://www.ilae.org/guidelines/definition-and-classification',
          secondaryUrl: 'https://www.ilae.org/guidelines/definition-and-classification',
          note: '儿童难治性癫痫多药联合、神经调控与急救管理循证规范'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期专科照护',
      intro: '近年 LGS 临床研究聚焦新型离子通道调节剂（如 Cenobamate）、靶向神经受体激动剂、精准脑电生物标志物与无创神经调控技术，同时高度重视患儿家庭照护者负担与生活质量。',
      points: [
        '新型抗发作药物多中心试验：针对 LGS 强直与失张力跌倒发作的全球多中心试验持续推进，重点评估长期发作降幅（≥50% 响应率）与长期神经发育安全性。',
        '居家安全与长期专护：坚持佩戴防护头盔防摔伤碰撞、床边及地面软包防护、随身携带急救药与急救卡（咪达唑仑鼻喷/直肠地西泮）、严格记录每日发作日记，是防范意外与与医生精准调药的基石。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Lennox-Gastaut Syndrome Clinical Studies Snapshot (211 Studies)',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Lennox-Gastaut+Syndrome',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
