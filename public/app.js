/* 小安宝 LgsPal · Lennox-Gastaut 综合征（LGS · 罕见病 #44）交互工作台
 * 一图秀采用全期独立归一化平滑曲线、顶部独立治疗泳道与 194px 3D 翻转指标卡；
 * 分类/主观自评（日间警觉性评级 ALERTNESS_SEVERITY_GRADE）在一图秀仅画离散节点不连线；
 * 私密记录（is_private=1）通过 filterPublicRecords 在看板摘要、导出、AI 上下文三出口代码级隔离。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }

  var PAGES = [
    ['dashboard', '看板', ['overview', 'alerts', 'summary']],
    ['curve', '一图秀', ['trend', 'swimlane', 'compare']],
    ['seizure', '发作日记', ['logs', 'fall_helmet', 'phenotypes']],
    ['eeg', '脑电监测', ['ssw', 'gpfa', 'reports']],
    ['treatment', '治疗管理', ['meds', 'vns_diet', 'history']],
    ['rescue', '急救防跌', ['action_plan', 'cluster_rules', 'emergency_contacts']],
    ['adaptive', '发育自理', ['vabs', 'dq', 'behavior']],
    ['trials', '临床研究', ['match', 'search', 'saved']],
    ['visits', '复诊心路', ['prep', 'feelings']]
  ]

  var SUB_LABELS = {
    overview: '总览与状态卡',
    alerts: '近期变动与急诊安全预警',
    summary: '三联征诊断与表型评估',
    trend: '多指标平滑一图秀',
    swimlane: '发作与用药治疗泳道',
    compare: '阶段发作前后多轨对照',
    logs: '每日发作明细日记',
    fall_helmet: '防跌倒与软盔佩戴',
    phenotypes: '难治性癫痫多发作表型',
    ssw: '慢棘慢复合波（SSW）放电指数',
    gpfa: '睡眠全导快活动阵发（GPFA）',
    reports: '视频脑电与结构影像报告',
    meds: '大麻二酚与氯巴占方案',
    vns_diet: '迷走神经刺激与生酮饮食',
    history: '联合用药与非药物历程',
    action_plan: '家庭急救与处置方案',
    cluster_rules: '成簇发作与持续状态规则',
    emergency_contacts: '绿色通道与就诊医院',
    vabs: 'Vineland-3 适应行为评估',
    dq: 'Gesell 发育商与认知追踪',
    behavior: '行为情绪与照护支持',
    match: '35号试验匹配与粗筛',
    search: '全库快照检索',
    saved: '关注与收藏试验',
    prep: '问医生清单与导出',
    feelings: '照护心路与反思日志'
  }

  /* 全量叶子路由清单（供 scripts/check-probe-coverage.mjs 校验） */
  var ROUTES = [
    'dashboard/overview',
    'dashboard/alerts',
    'dashboard/summary',
    'curve/trend',
    'curve/swimlane',
    'curve/compare',
    'seizure/logs',
    'seizure/fall_helmet',
    'seizure/phenotypes',
    'eeg/ssw',
    'eeg/gpfa',
    'eeg/reports',
    'treatment/meds',
    'treatment/vns_diet',
    'treatment/history',
    'rescue/action_plan',
    'rescue/cluster_rules',
    'rescue/emergency_contacts',
    'adaptive/vabs',
    'adaptive/dq',
    'adaptive/behavior',
    'trials/match',
    'trials/search',
    'trials/saved',
    'visits/prep',
    'visits/feelings'
  ];

  var state = {
    profileId: 'haohao',
    page: 'dashboard',
    sub: {},
    range: 'all',
    sel: ['DROP_ATTACK_FREQ', 'TOTAL_SEIZURE_FREQ', 'SSW_BURST_INDEX', 'CBD_DOSE_MG'],
    showEpisodes: true,
    flipped: {},
    trialKw: '',
    trialType: 'all',
    trialRegion: 'all',
    trialSubtype: 'all',
    trialRecords: null,
    trialSnapshotTotal: null,
    pin: null
  };

  function data() {
    return (typeof window !== 'undefined' && window.DEMO_DATA) || global.DEMO_DATA || {}
  }

  function profiles() {
    return (data().profiles || []).slice()
  }

  function curProfile() {
    var list = profiles()
    var p = list.find(function (x) { return x.id === state.profileId })
    return p || list[0] || null
  }

  function curSub(page) {
    if (state.sub[page]) return state.sub[page]
    var pair = PAGES.find(function (x) { return x[0] === page })
    return pair && pair[2] ? pair[2][0] : 'overview'
  }

  function metricDefs() {
    return data().METRIC_DEFS || []
  }

  function metricByKey(key) {
    return metricDefs().find(function (m) { return m.key === key }) || null
  }

  function filterPublicRecords(list) {
    if (!Array.isArray(list)) return []
    return list.filter(function (it) {
      return it && it.private !== true && it.is_private !== 1 && it.isPrivate !== 1
    })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var count = 0
    var check = function (arr) {
      if (!Array.isArray(arr)) return
      arr.forEach(function (it) {
        if (it && (it.private === true || it.is_private === 1 || it.isPrivate === 1)) count++
      })
    }
    check(prof.labs)
    check(prof.eegRecords)
    check(prof.seizureLogs)
    check(prof.vnsDietLogs)
    check(prof.devAdaptiveLogs)
    check(prof.visitPrep)
    check(prof.feelings)
    check(prof.reports)
    check(prof.docs)
    return count
  }

  function fmtNum(val, dec) {
    if (val == null || !isFinite(val)) return '—'
    return Number(val).toFixed(dec == null ? 0 : dec)
  }

  function dayDiff(d1, d2) {
    if (!d1 || !d2) return null
    var t1 = Date.parse(d1 + 'T00:00:00')
    var t2 = Date.parse(d2 + 'T00:00:00')
    if (!isFinite(t1) || !isFinite(t2)) return null
    return Math.round((t2 - t1) / 86400000)
  }

  function $(sel, root) {
    return (root || document).querySelector(sel)
  }

  function $$(sel, root) {
    return Array.from((root || document).querySelectorAll(sel))
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  function toast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('visible')
    setTimeout(function () { el.classList.remove('visible') }, 2600)
  }

  function draftVisitToAgent() {
    var prof = curProfile()
    if (!prof) return
    var today = data().TODAY || '2026-11-25'
    var prepList = filterPublicRecords(prof.visitPrep).map(function (v) { return '· ' + v.content }).join('\n')
    var lines = [
      '【就诊整理草稿 · 客观事实摘要（私密记录已排除）】',
      '患者：' + prof.name + '（' + (prof.ageYears || '—') + '岁 · ' + (prof.tag || 'LGS随访') + '）',
      '基线病程：' + (prof.headline || '典型 LGS 三联征随访'),
      '锚点事件：' + (prof.anchorLabel || '建档') + '（' + (prof.anchorDate || today) + '）',
      '门诊沟通提问要点：',
      prepList || '· 暂无公开待问条目',
      '（以上仅汇总个人客观记录，不作诊断结论；具体诊疗建议以门诊医生当面评估为准）'
    ]
    var inp = $('#agent-input')
    if (inp) {
      inp.value = lines.join('\n')
      var pane = $('#agent-pane')
      if (pane && pane.classList.contains('collapsed')) pane.classList.remove('collapsed')
      inp.focus()
    }
    toast('已填入 AI 对话草稿框（只填不自动发送，已剔除私密记录）')
  }

  function labsFor(prof, key, rangeKey) {
    var list = filterPublicRecords(prof && prof.labs).filter(function (l) {
      return l.metricKey === key && l.date
    }).sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date))
    })
    if (!rangeKey || rangeKey === 'all' || !list.length) return list
    var end = Date.parse((data().TODAY || '2026-11-25') + 'T00:00:00')
    var days = rangeKey === '3m' ? 92 : rangeKey === '6m' ? 185 : 366
    return list.filter(function (l) {
      var t = Date.parse(l.date + 'T00:00:00')
      return isFinite(t) && (end - t) / 86400000 <= days
    })
  }

  function smoothPath(pts) {
    if (!pts || !pts.length) return ''
    if (pts.length === 1) return ''
    if (pts.length === 2) return 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1) + ' L ' + pts[1].x.toFixed(1) + ' ' + pts[1].y.toFixed(1)
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i]
      var p1 = pts[i]
      var p2 = pts[i + 1]
      var p3 = pts[i + 2] || p2
      var cp1x = p1.x + (p2.x - p0.x) / 6
      var cp1y = p1.y + (p2.y - p0.y) / 6
      var cp2x = p2.x - (p3.x - p1.x) / 6
      var cp2y = p2.y - (p3.y - p1.y) / 6
      d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1)
    }
    return d
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    var meta = $('#profile-meta')
    if (!sel) return
    var list = profiles()
    var p = curProfile()
    if (!state.profileId && p) state.profileId = p.id
    sel.innerHTML = list.map(function (item) {
      var mark = item.isDemo ? '' : '（真实）'
      return '<option value="' + esc(item.id) + '"' + (item.id === state.profileId ? ' selected' : '') + '>' + esc(item.name) + mark + '</option>'
    }).join('')
    if (meta && p) {
      meta.textContent = (p.tag || 'LGS 随访档案') + (p.ageYears ? ' · ' + p.ageYears + '岁' : '')
    }
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = PAGES.map(function (p, idx) {
      var active = p[0] === state.page
      return '<button type="button" class="nav-item' + (active ? ' active' : '') + '" data-page="' + esc(p[0]) + '" aria-current="' + (active ? 'page' : 'false') + '">' +
        '<span class="nav-num">' + (idx + 1) + '</span>' +
        '<span>' + esc(p[1]) + '</span>' +
      '</button>'
    }).join('')
  }

  function renderTopAndSubtabs() {
    var p = PAGES.find(function (x) { return x[0] === state.page }) || PAGES[0]
    var sub = curSub(p[0])
    var t = $('#page-title')
    var s = $('#page-sub')
    if (t) t.textContent = p[1]
    if (s) s.textContent = SUB_LABELS[sub] || sub
    var bar = $('#subtabs')
    if (bar) {
      bar.innerHTML = p[2].map(function (sid) {
        var active = sid === sub
        return '<button type="button" role="tab" aria-selected="' + active + '" class="subtab' + (active ? ' active' : '') + '" data-sub="' + esc(sid) + '">' + esc(SUB_LABELS[sid] || sid) + '</button>'
      }).join('')
    }
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = latest.value - prev.value
      if (def.changeMode === 'pct' && prev.value !== 0) {
        var pct = (diff / Math.abs(prev.value)) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var badge = ''
    if (latest && def.key === 'DROP_ATTACK_FREQ') {
      badge = latest.value <= 2 ? '<span class="tag ok">跌倒控制良好</span>' : '<span class="tag warn">防跌倒防护重点</span>'
    } else if (latest && def.key === 'SSW_BURST_INDEX') {
      badge = latest.value <= 40 ? '<span class="tag ok">放电指数改善</span>' : '<span class="tag warn">放电负荷较高</span>'
    } else if (latest && def.key === 'CBD_DOSE_MG') {
      badge = latest.value > 0 ? '<span class="tag ok">CBD维持中</span>' : '<span class="tag">未用CBD</span>'
    } else if (def.chartMode === 'discrete_node') {
      badge = '<span class="tag">离散自评节点</span>'
    }

    var spark = ''
    if (rows.length >= 2 && def.chartMode !== 'discrete_node') {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals)
      var maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        var x = 8 + (i / (rows.length - 1)) * 164
        var y = 34 - ((Number(r.value) - minV) / span) * 26
        return { x: x, y: y }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 12 + (i / (rows.length - 1)) * 156
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var historyHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(def.shortTitle) + '</span>' + badge + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refNote) + (def.ctcaeTerm ? ' · ' + esc(def.ctcaeTerm) : '') + '</p>' +
          '<ul class="fc-hist">' + historyHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-25'
    var anchorDays = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var publicLabs = filterPublicRecords(prof.labs)
    var drop = labsFor(prof, 'DROP_ATTACK_FREQ', 'all').pop()
    var totalSeiz = labsFor(prof, 'TOTAL_SEIZURE_FREQ', 'all').pop()
    var ssw = labsFor(prof, 'SSW_BURST_INDEX', 'all').pop()
    var gpfa = labsFor(prof, 'GPFA_BURSTS_NIGHT', 'all').pop()
    var vabs = labsFor(prof, 'VABS_ADAPTIVE_SCORE', 'all').pop()
    var dq = labsFor(prof, 'BAYLEY_OR_DQ', 'all').pop()
    var ev = prof.lgsEvaluation || {}

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answered })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>近期变动与急诊安全预警</h2><p>仅汇总非私密客观记录，发作急救方案与门诊处置归主诊医生</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>跌倒发作频次</span><strong>' + (drop ? fmtNum(drop.value, 0) + ' 次/周' : '—') + '</strong><small>月累计全发作：' + (totalSeiz ? fmtNum(totalSeiz.value, 0) + ' 次/月' : '—') + '</small></div>' +
          '<div class="stat-box"><span>慢棘慢波 / 睡眠GPFA</span><strong>' + (ssw ? fmtNum(ssw.value, 1) + '%' : '—') + '</strong><small>夜间GPFA：' + (gpfa ? fmtNum(gpfa.value, 0) + ' 次/夜' : '—') + '</small></div>' +
          '<div class="stat-box"><span>适应行为 / 发育商</span><strong>' + (vabs ? fmtNum(vabs.value, 0) + ' 分' : '—') + '</strong><small>发育商 DQ：' + (dq ? fmtNum(dq.value, 0) + ' 分' : '—') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (v) {
          return '<li><div><strong>' + esc(v.content) + '</strong><small>' + esc(v.sourceRef || '') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'summary') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>LGS 三联征临床表型与脑电诊断评估</h2><p>原话摘录自儿童神经专科诊断评估病历，不作推断</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>多种发作表型</span><strong>' + esc(ev.seizurePhenotypesText || '失张力、强直、非典型失神') + '</strong><small>起病年龄：' + (ev.onsetAgeMonths ? ev.onsetAgeMonths + ' 个月' : '幼儿期') + '</small></div>' +
          '<div class="stat-box"><span>脑电特征</span><strong>慢棘慢复合波 &lt;2.5Hz</strong><small>睡眠期全导快节律阵发（GPFA）</small></div>' +
          '<div class="stat-box"><span>智力与神经发育</span><strong>' + esc(ev.cognitiveBehavioralText || '中重度发育迟缓') + '</strong><small>评估机构：' + esc(ev.evaluationOrg || '国家儿童医学中心') + '</small></div>' +
        '</div>' +
        '<div class="quote-box"><strong>病因与结构学：</strong>' + esc(ev.etiologyText || '隐源性/继发性评估中') + ' · MRI: ' + esc(ev.mriBrainText || '平扫未见明显局灶畸形') + '</div>' +
      '</section>'
    }

    var cards = ['DROP_ATTACK_FREQ', 'TOTAL_SEIZURE_FREQ', 'SSW_BURST_INDEX', 'GPFA_BURSTS_NIGHT'].map(function (k) {
      var def = metricByKey(k)
      return def ? metricCardHtml(prof, def) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<span class="pill-tag">Lennox-Gastaut 综合征 LGS</span>' +
          '<h2>' + esc(prof.name) + ' · ' + esc(prof.tag || '个人随访档案') + '</h2>' +
          '<p class="hero-lead">' + esc(prof.headline || '已建立本机随访档案，可录入失张力跌倒发作、慢棘慢波 SSW 指数、睡眠 GPFA、CBD 维持量及急救预案。') + '</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录发作/脑电指标</button>' +
          '<button type="button" class="btn-ghost" data-action="add-treatment">＋ 记录用药/VNS历程</button>' +
          '<button type="button" class="btn-ghost" data-action="go-page" data-to="curve">查看一图秀</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="stat-box"><span>距离' + esc(prof.anchorLabel || '建档锚点') + '</span><strong>' + (anchorDays != null ? anchorDays + ' 天' : '—') + '</strong><small>' + esc(prof.anchorDate || '未设锚点') + '</small></div>' +
        '<div class="stat-box"><span>公开监测条数</span><strong>' + publicLabs.length + ' 条</strong><small>私密记录已隔离（' + privCount + ' 条）</small></div>' +
        '<div class="stat-box"><span>跌倒发作 / 脑电SSW</span><strong>' + (drop ? fmtNum(drop.value, 0) + ' 次/周 · ' : '— · ') + (ssw ? fmtNum(ssw.value, 1) + '%' : '—') + '</strong><small>月发作 ' + (totalSeiz ? fmtNum(totalSeiz.value, 0) + ' 次/月' : '—') + '</small></div>' +
        '<div class="stat-box"><span>已关注试验</span><strong>' + (prof.savedTrials || []).length + ' 项</strong><small>登记状态未核实</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="card"><div class="card-head"><div><h2>核心 4 项快速状态卡（点击可 3D 翻转）</h2><p>完整 4 组 8 项指标卡请在一级菜单查看</p></div>' +
    '<button type="button" class="btn-ghost" data-action="go-page" data-to="dashboard" data-sub-target="alerts">查看预警清单 →</button></div>' +
    '<div class="cards-grid">' + cards + '</div></section>'
  }

  function swimColor(kind) {
    if (kind === 'device_vns') return '#4338ca'
    if (kind === 'dietary_ketogenic') return '#0f766e'
    if (kind === 'rescue') return '#b91c1c'
    return '#2a4365'
  }

  function renderOneChart(prof, sub) {
    var defs = metricDefs()
    var picked = state.sel.filter(function (k) { return metricByKey(k) })
    var series = picked.map(function (k) {
      var def = metricByKey(k)
      var rows = labsFor(prof, k, state.range)
      return { def: def, rows: rows }
    })

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-25']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 310
    var padL = 46, padR = 58, padT = 64, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 2) * 20
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="11" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(8, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#dbe5f0" stroke-dasharray="2,3"/>'
    }).join('')

    var curvesHtml = series.map(function (s) {
      var def = s.def
      var rows = s.rows
      if (!rows.length) return ''
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = def.chartMode === 'discrete_node' ? 0 : Math.min.apply(null, vals)
      var maxV = def.chartMode === 'discrete_node' ? 4 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return {
          x: xOf(r.date),
          y: padT + (1 - norm) * plotH,
          row: r
        }
      })
      var pathEl = ''
      if (def.chartMode !== 'discrete_node' && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = def.chartMode === 'discrete_node' ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(def.shortTitle + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      var endLbl = lastPt ? '<text x="' + (lastPt.x + 8).toFixed(1) + '" y="' + (lastPt.y + 3.5).toFixed(1) + '" font-size="11" font-weight="600" fill="' + esc(def.color) + '">' + esc(fmtNum(lastPt.row.value, def.decimals)) + '</text>' : ''
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + endLbl + '</g>'
    }).join('')

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#5b718e" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var latest = rs[rs.length - 1]
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(d.shortTitle) + '</b>最新：' + fmtNum(latest.value, d.decimals) + ' ' + esc(d.unit) + '（区间 ' + fmtNum(Math.min.apply(null, vs), d.decimals) + ' ~ ' + fmtNum(Math.max.apply(null, vs), d.decimals) + '）</span>'
    }).join('') + '</div>'

    var pinBox = ''
    if (state.pin) {
      var pDef = metricByKey(state.pin.metric)
      var pRow = state.pin.row
      if (pDef && pRow) {
        pinBox = '<div class="pin-box"><strong>已钉选节点：</strong><span>' + esc(pDef.title) + '</span> · 日期：<b>' + esc(pRow.date) + '</b> · 测量值：<b>' + fmtNum(pRow.value, pDef.decimals) + ' ' + esc(pDef.unit) + '</b> · 备注：<em>' + esc(pRow.note || '正常记录') + '</em><button type="button" class="btn-mini" data-action="clear-pin">清除钉选</button></div>'
      }
    }

    var pickerHtml = '<div class="metric-picker">' + defs.map(function (d) {
      var on = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (on ? ' on' : '') + '"><input type="checkbox" data-metric-pick="' + esc(d.key) + '" data-pick-metric="' + esc(d.key) + '"' + (on ? ' checked' : '') + '><span class="dot" style="background:' + esc(d.color) + '"></span><span>' + esc(d.shortTitle) + '</span></label>'
    }).join('') + '</div>'

    var swimLegendHtml = '<div class="swim-legend"><strong>治疗泳道图例：</strong>' +
      '<span><i style="background:#2a4365"></i>抗癫痫药物（CBD/氯巴占/丙戊酸）</span>' +
      '<span><i style="background:#4338ca"></i>迷走神经刺激术（VNS 参数）</span>' +
      '<span><i style="background:#0f766e"></i>生酮饮食疗法（KD 4:1）</span>' +
      '<span><i style="background:#b91c1c"></i>急救处置事件</span>' +
    '</div>'

    return '<section class="card">' +
      '<div class="card-head">' +
        '<div><h2>发作频次与脑电特征多轨一图秀</h2><p>支持 8 项核心指标按全期平滑曲线与离散节点叠加对照，顶部展示治疗与调参泳道</p></div>' +
        '<div class="actions">' +
          '<button type="button" class="pill-btn" id="toggle-episodes">' + (state.showEpisodes ? '隐藏治疗泳道' : '显示治疗泳道') + '</button>' +
          '<button type="button" class="pill-btn' + (state.range === 'all' ? ' accent' : '') + '" data-range="all">全周期</button>' +
          '<button type="button" class="pill-btn' + (state.range === '6m' ? ' accent' : '') + '" data-range="6m">近半年</button>' +
          '<button type="button" class="pill-btn' + (state.range === '3m' ? ' accent' : '') + '" data-range="3m">近 3 个月</button>' +
          '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button>' +
        '</div>' +
      '</div>' +
      pickerHtml +
      legendHtml +
      '<div class="chart-wrap">' +
        '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
          gridHtml +
          swimHtml +
          curvesHtml +
          axisHtml +
        '</svg>' +
      '</div>' +
      pinBox +
      swimLegendHtml +
      '<div class="chart-note">提示：日间警觉性评级为离散节点（0–4级）不连线；点击数据圆点可钉选查看单次测量与照护备注</div>' +
    '</section>'
  }

  function renderSeizure(prof, sub) {
    var logs = filterPublicRecords(prof.seizureLogs || [])
    return '<section class="card">' +
      '<div class="card-head"><div><h2>每日发作日记与防跌倒护具追踪</h2><p>记录失张力跌倒、强直、非典型失神及防跌倒头盔佩戴情况</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-seizure">＋ 记一条发作日志</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>记录日期</th><th>跌倒发作</th><th>总发作</th><th>发作表型</th><th>最长时程</th><th>外伤</th><th>佩戴头盔</th><th>急救药</th><th>警觉状态</th><th>备注</th></tr></thead><tbody>' +
      (logs.map(function (l) {
        return '<tr><td>' + esc(l.loggedOn) + '</td><td><b>' + esc(l.dropAttackCount || 0) + ' 次</b></td><td>' + esc(l.totalSeizureCount || 0) + ' 次</td><td>' + esc(l.seizureTypesObserved || '—') + '</td><td>' + (l.longestDurationSec ? l.longestDurationSec + 's' : '—') + '</td><td>' + (l.fallInjuryFlag ? '<span class="tag warn">有外伤</span>' : '<span class="tag ok">无外伤</span>') + '</td><td>' + (l.helmetWornFlag ? '<span class="tag ok">佩戴软盔</span>' : '<span class="tag">未戴</span>') + '</td><td>' + (l.rescueMedAdministered ? '<span class="tag warn">已给急救药</span>' : '无') + '</td><td>' + esc(l.alertnessLevel != null ? l.alertnessLevel + ' 级' : '—') + '</td><td>' + esc(l.note || '') + '</td></tr>'
      }).join('') || '<tr><td colspan="10" class="muted">暂无发作记录</td></tr>') +
      '</tbody></table></div></section>'
  }

  function renderEeg(prof, sub) {
    var eegs = filterPublicRecords(prof.eegRecords || [])
    return '<section class="card">' +
      '<div class="card-head"><div><h2>脑电慢棘慢波（SSW）与睡眠快活动阵发（GPFA）</h2><p>长程视频脑电记录与脑电间期癫痫样放电负荷监测</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-lab">＋ 录入脑电数据</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>记录日期</th><th>随访阶段</th><th>慢棘慢波 SSW 指数</th><th>睡眠快活动 GPFA</th><th>清醒背景</th><th>临床发作</th><th>监测时长</th><th>检查机构</th><th>脑电小结</th></tr></thead><tbody>' +
      (eegs.map(function (e) {
        return '<tr><td>' + esc(e.recordedOn) + '</td><td>' + esc(e.timepointLabel || '—') + '</td><td><b>' + fmtNum(e.sswDischargeIndex, 1) + ' %</b></td><td>' + fmtNum(e.gpfaEpisodesNight, 0) + ' 次/夜</td><td>' + esc(e.awakeBackgroundText || '—') + '</td><td>' + (e.clinicalSeizureObserved ? '<span class="tag warn">观察到发作</span>' : '<span class="tag ok">未见发作</span>') + '</td><td>' + (e.recordingHours ? e.recordingHours + 'h' : '—') + '</td><td>' + esc(e.eegOrg || '—') + '</td><td>' + esc(e.note || '') + '</td></tr>'
      }).join('') || '<tr><td colspan="9" class="muted">暂无脑电记录</td></tr>') +
      '</tbody></table></div></section>'
  }

  function renderTreatment(prof, sub) {
    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>联合用药与非药物调控历程</h2><p>涵盖大麻二酚、氯巴占、迷走神经刺激术（VNS）及生酮饮食管理</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 新增用药/调控历程</button></div>' +
      '<div class="trial-list">' +
      (trs.map(function (t) {
        return '<div class="card">' +
          '<div class="tc-head"><strong>' + esc(t.title) + '</strong><span class="pill-tag">' + esc(t.courseKind) + '</span><span class="tag ok">' + esc(t.statusText || '进行中') + '</span></div>' +
          '<p><strong>方案原话：</strong>' + esc(t.regimenText || '—') + '</p>' +
          '<div class="kv-grid">' +
            '<div><span>起止时间</span><strong>' + esc(t.startDate) + ' ~ ' + esc(t.endDate || '持续至今') + '</strong></div>' +
            '<div><span>当前剂量/参数</span><strong>' + esc(t.doseText || '—') + '</strong></div>' +
            '<div><span>滴定步长与耐受</span><strong>' + esc(t.titrateSpeedText || '—') + ' · ' + esc(t.toleranceNotes || '耐受良好') + '</strong></div>' +
          '</div>' +
          '<p class="small-note">' + esc(t.note || '') + ' · 随访机构：' + esc(t.org || '专科门诊') + '</p>' +
        '</div>'
      }).join('') || '<p class="muted">暂无治疗记录</p>') +
      '</div>' +
      '<div class="actions-row"><button type="button" class="btn-primary" data-action="add-treatment">＋ 新增用药/调控历程</button></div>' +
    '</section>'
  }

  function renderRescue(prof, sub) {
    var plans = prof.rescuePlans || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>家庭癫痫急救预案与防跌倒护具指引</h2><p>发作持续或成簇发作时的紧急用药规则与送医绿色通道</p></div>' +
      '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
      (plans.map(function (rp) {
        return '<div class="quote-box" style="margin-bottom:14px"><h3>' + esc(rp.planName) + '</h3>' +
          '<p><strong>首选急救药物：</strong><b style="color:#b91c1c">' + esc(rp.primaryRescueDrug) + '</b>（' + esc(rp.doseAndRoute) + '）</p>' +
          '<p><strong>成簇发作指征：</strong>' + esc(rp.clusterRuleText) + '</p>' +
          '<p><strong>长程发作处置：</strong>' + esc(rp.durationRuleText) + '</p>' +
          '<p><strong>第二剂重复给药规则：</strong>' + esc(rp.secondDoseRule || '需间隔 5 分钟且严格单次不可超量') + '</p>' +
          '<p><strong>紧急呼叫 120 指征：</strong>' + esc(rp.callEmergencyRule) + '</p>' +
          '<div class="pin-box"><strong>首选急救医院与电话：</strong>' + esc(rp.preferredHospital) + ' · 电话：<b>' + esc(rp.emergencyPhone) + '</b> · 专病医生：' + esc(rp.neurologistContact) + '</div>' +
        '</div>'
      }).join('') || '<p class="muted">暂未建立急救方案</p>') +
    '</section>'
  }

  function renderAdaptive(prof, sub) {
    var logs = filterPublicRecords(prof.devAdaptiveLogs || [])
    return '<section class="card">' +
      '<div class="card-head"><div><h2>Vineland 适应行为量表与神经发育商（DQ）追踪</h2><p>日常生活自理、语言沟通、大运动及个人社交能力发展记录</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录发育评估</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>评估日期</th><th>VABS-3 评分</th><th>发育商 DQ</th><th>日常生活自理</th><th>语言沟通</th><th>社交交往</th><th>运动能力</th><th>行为挑战</th><th>评估机构</th></tr></thead><tbody>' +
      (logs.map(function (d) {
        return '<tr><td>' + esc(d.assessedOn) + '</td><td><b>' + fmtNum(d.vabsScoreVal, 0) + ' 分</b></td><td><b>' + fmtNum(d.dqScoreVal, 0) + ' 分</b></td><td>' + esc(d.dailyLivingSkillsText || '—') + '</td><td>' + esc(d.communicationText || '—') + '</td><td>' + esc(d.socializationText || '—') + '</td><td>' + esc(d.motorSkillsText || '—') + '</td><td>' + esc(d.behaviorChallengesText || '—') + '</td><td>' + esc(d.assessedOrg || '—') + '</td></tr>'
      }).join('') || '<tr><td colspan="9" class="muted">暂无发育评估记录</td></tr>') +
      '</tbody></table></div></section>'
  }

  function renderTrials(prof, sub) {
    var matcher = (typeof window !== 'undefined' && window.LgsTrialMatch) || global.LgsTrialMatch
    var samples = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialKw || '').trim().toLowerCase()
    var savedIds = prof.savedTrials || []

    var filtered = samples.filter(function (t) {
      if (sub === 'saved') return savedIds.indexOf(t.nctId || t.recordId) >= 0
      if (kw) {
        var str = (t.title + ' ' + (t.conditions || '') + ' ' + (t.interventions || '')).toLowerCase()
        if (str.indexOf(kw) < 0) return false
      }
      return true
    })

    var cardsHtml = filtered.map(function (t) {
      var nct = t.nctId || t.recordId
      var isSaved = savedIds.indexOf(nct) >= 0
      var items = matcher ? matcher.items(t, { type: state.trialType, region: state.trialRegion, subtype: state.trialSubtype }) : []
      var score = matcher ? matcher.score(items) : { pct: 80, tier: '字段都对得上', m: 3, ok: 2, unknown: 1, reason: '' }
      var pctText = score.pct != null ? score.pct + '%' : '需补充'
      var pctClass = score.pct != null ? (score.pct >= 75 ? 'green' : score.pct >= 40 ? 'yellow' : 'rose') : 'yellow'

      var evHtml = items.map(function (i) {
        var icon = i.state === '✓' ? '<span style="color:#047857">✓</span>' : (i.state === '✕' ? '<span style="color:#b91c1c">✕</span>' : '<span style="color:#b45309">?</span>')
        return '<li>' + icon + ' <div><strong>' + esc(i.label) + '</strong><small>' + esc(i.got) + '（' + esc(i.req) + '）</small></div></li>'
      }).join('')

      return '<div class="trial-card card">' +
        '<div class="tc-main">' +
          '<div class="tc-head">' +
            '<span class="pill-tag">' + esc(t.rawStudyType || t.studyType || '干预研究') + '</span>' +
            '<span class="tag">' + esc(t.overallStatus || 'RECRUITING') + '</span>' +
            '<span class="band-pill ' + pctClass + '">' + esc(score.tier) + '</span>' +
            '<small class="muted">' + esc(nct) + '</small>' +
          '</div>' +
          '<h3>' + esc(t.title || t.briefTitle) + '</h3>' +
          '<p><strong>研究目的：</strong>' + esc(t.purposeSummary || '评估新型抗癫痫或非药物干预在 LGS 患儿中的发作控制与神经电生理特征改善。') + '</p>' +
          '<div class="trial-three-elements">' +
            '<div class="trial-elem-col"><h4><span>🎯</span> 适应症与疾病阶段</h4><p>LGS / 癫痫性脑病 / 难治性失张力发作</p></div>' +
            '<div class="trial-elem-col"><h4><span>💊</span> 干预方案与研究类型</h4><p>' + esc(t.rawStudyType || t.studyType || '干预性研究') + ' · 方案原文为准</p></div>' +
            '<div class="trial-elem-col"><h4><span>🏥</span> 中心区域与招募状态</h4><p>' + (t.hasChinaSite ? '含中国/亚洲中心' : '国际多中心') + ' · 登记未核实</p></div>' +
          '</div>' +
          '<ul class="ev-list">' + evHtml + '</ul>' +
          '<div class="actions-row">' +
            '<button type="button" class="btn-ghost" data-action="toggle-save-trial" data-nct="' + esc(nct) + '">' + (isSaved ? '★ 已收藏试验' : '☆ 收藏试验') + '</button>' +
            '<a href="' + esc(t.sourceUrl || ('https://clinicaltrials.gov/study/' + nct)) + '" target="_blank" rel="noreferrer" class="source-link">查看官方登记页 ↗</a>' +
          '</div>' +
        '</div>' +
        '<div class="tc-score ' + pctClass + '">' +
          '<b>' + esc(pctText) + '</b>' +
          '<small>登记字段符合度</small>' +
          '<span class="denom">' + (score.ok != null ? score.ok : 2) + ' / ' + (score.m != null ? score.m : 3) + ' 项对得上</span>' +
          '<span class="small-note" style="margin-top:6px;font-size:10px">待确认，需核方案原文 · 不是入组资格 · 未核实 · 快照 2026-11-25</span>' +
        '</div>' +
      '</div>'
    }).join('') || '<div class="empty"><h3>未找到匹配的试验登记</h3><p>可调整关键词或检索条件；待确认项需核方案原文 · 未核实 · 快照 2026-11-25</p></div>'

    return '<section class="card">' +
      '<div class="card-head"><div><h2>35 号 Lennox-Gastaut 综合征临床试验检索与粗筛</h2>' +
      '<p>档案字段网格对照 · 登记状态未核实以官方登记页为准 · 快照 2026-11-25 · 这不是入组资格也不代表效果</p></div></div>' +
      '<div class="toolbar">' +
        '<input type="search" id="trial-kw" placeholder="输入关键词（如 Cannabidiol、Clobazam、VNS、生酮）" value="' + esc(state.trialKw) + '">' +
        '<select id="trial-type">' +
          '<option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部研究类型</option>' +
          '<option value="interventional"' + (state.trialType === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialType === 'observational' ? ' selected' : '') + '>观察性研究</option>' +
        '</select>' +
        '<select id="trial-region">' +
          '<option value="all"' + (state.trialRegion === 'all' ? ' selected' : '') + '>全部国家/地区</option>' +
          '<option value="china"' + (state.trialRegion === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype">' +
          '<option value="all"' + (state.trialSubtype === 'all' ? ' selected' : '') + '>全部治疗情景偏好</option>' +
          '<option value="lgs_cbd_clobazam"' + (state.trialSubtype === 'lgs_cbd_clobazam' ? ' selected' : '') + '>大麻二酚 / 氯巴占方案</option>' +
          '<option value="lgs_vns_ketogenic"' + (state.trialSubtype === 'lgs_vns_ketogenic' ? ' selected' : '') + '>VNS 调控 / 生酮饮食</option>' +
          '<option value="lgs_rufinamide_fenfluramine"' + (state.trialSubtype === 'lgs_rufinamide_fenfluramine' ? ' selected' : '') + '>卢非酰胺 / 芬氟拉明等新药</option>' +
        '</select>' +
      '</div>' +
      '<div class="trial-list">' + cardsHtml + '</div>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var fls = filterPublicRecords(prof.feelings || [])
      return '<section class="card">' +
        '<div class="card-head"><div><h2>照护心路与反思日志</h2><p>记录患儿成长微光、防跌倒照护反思与家庭支持，私密记录已隔离</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一段心路笔记</button></div>' +
        '<div class="list">' +
        (fls.map(function (f) {
          return '<div class="quote-box" style="margin-bottom:12px">' +
            '<h3>' + esc(f.topic || '心路笔记') + '</h3>' +
            '<p>' + esc(f.body) + '</p>' +
            '<small class="muted">' + esc(f.author || '照护者') + ' · ' + esc(f.notedOn) + '</small>' +
          '</div>'
        }).join('') || '<p class="muted">暂无心路记录</p>') +
        '</div></section>'
    }

    var preps = filterPublicRecords(prof.visitPrep || [])
    return '<section class="card">' +
      '<div class="card-head"><div><h2>门诊复诊提问清单与导出</h2><p>将日常发作困扰与用药疑问整理成清单，就诊时高效与神经科主治沟通</p></div>' +
      '<div class="actions"><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button>' +
      '<button type="button" class="btn-ghost" data-action="add-prep">＋ 新增提问</button></div></div>' +
      '<ul class="list">' +
      (preps.map(function (p) {
        return '<li><div><strong>' + esc(p.content) + '</strong><small>' + esc(p.sourceRef || '门诊准备') + ' · ' + esc(p.addedOn) + '</small></div>' +
        '<span class="tag' + (p.answered ? ' ok' : '') + '">' + (p.answered ? '已解答' : '待确认') + '</span></li>'
      }).join('') || '<li class="muted">暂无准备条目</li>') +
      '</ul></section>'
  }

  function render() {
    renderProfileSelect()
    renderNav()
    renderTopAndSubtabs()
    var prof = curProfile()
    var main = $('#main')
    if (!main || !prof) return
    var p = state.page
    var sub = curSub(p)
    var html = ''
    if (p === 'dashboard') html = renderDashboard(prof, sub)
    else if (p === 'curve') html = renderOneChart(prof, sub)
    else if (p === 'seizure') html = renderSeizure(prof, sub)
    else if (p === 'eeg') html = renderEeg(prof, sub)
    else if (p === 'treatment') html = renderTreatment(prof, sub)
    else if (p === 'rescue') html = renderRescue(prof, sub)
    else if (p === 'adaptive') html = renderAdaptive(prof, sub)
    else if (p === 'trials') html = renderTrials(prof, sub)
    else if (p === 'visits') html = renderVisits(prof, sub)
    main.innerHTML = html
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-page]')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-page')
        render()
        return
      }

      var subBtn = e.target.closest('[data-sub]')
      if (subBtn) {
        var s = subBtn.getAttribute('data-sub')
        state.sub[state.page] = s
        render()
        return
      }

      var goBtn = e.target.closest('[data-action="go-page"]')
      if (goBtn) {
        var targetPage = goBtn.getAttribute('data-to')
        var subTarget = goBtn.getAttribute('data-sub-target')
        if (targetPage) {
          state.page = targetPage
          if (subTarget) state.sub[targetPage] = subTarget
          render()
        }
        return
      }

      var flipCard = e.target.closest('[data-flip]')
      if (flipCard) {
        var key = flipCard.getAttribute('data-flip')
        state.flipped[key] = !state.flipped[key]
        flipCard.classList.toggle('flipped')
        return
      }

      var actBtn = e.target.closest('[data-action]')
      if (actBtn) {
        var act = actBtn.getAttribute('data-action')
        if (act === 'create-subject') {
          openCreateSubjectDialog()
        } else if (act === 'add-treatment') {
          openAddTreatmentDialog()
        } else if (act === 'add-lab') {
          openAddLabDialog()
        } else if (act === 'add-seizure') {
          openAddSeizureDialog()
        } else if (act === 'add-prep') {
          openAddPrepDialog()
        } else if (act === 'add-feeling') {
          openAddFeelingDialog()
        } else if (act === 'draft-visit') {
          draftVisitToAgent()
        } else if (act === 'clear-pin') {
          state.pin = null
          render()
        } else if (act === 'toggle-save-trial') {
          var nct = actBtn.getAttribute('data-nct')
          var prof = curProfile()
          if (prof && nct) {
            prof.savedTrials = prof.savedTrials || []
            var idx = prof.savedTrials.indexOf(nct)
            if (idx >= 0) prof.savedTrials.splice(idx, 1)
            else prof.savedTrials.push(nct)
            render()
          }
        }
        return
      }

      var dot = e.target.closest('[data-pin-metric]')
      if (dot) {
        var mKey = dot.getAttribute('data-pin-metric')
        var idxNum = Number(dot.getAttribute('data-pin-idx'))
        var rows = labsFor(curProfile(), mKey, state.range)
        if (rows[idxNum]) {
          state.pin = { metric: mKey, row: rows[idxNum] }
          render()
        }
        return
      }

      var rangeBtn = e.target.closest('[data-range]')
      if (rangeBtn) {
        state.range = rangeBtn.getAttribute('data-range')
        render()
        return
      }

      var epBtn = e.target.closest('#toggle-episodes')
      if (epBtn) {
        state.showEpisodes = !state.showEpisodes
        render()
        return
      }

      var primerBtn = e.target.closest('#btn-primer')
      if (primerBtn && typeof window !== 'undefined' && window.DiseasePrimer) {
        window.DiseasePrimer.open()
        return
      }

      var themeBtn = e.target.closest('#btn-theme')
      if (themeBtn) {
        var themes = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']
        var cur = document.documentElement.getAttribute('data-theme') || 'healing-paper'
        var next = themes[(themes.indexOf(cur) + 1) % themes.length]
        document.documentElement.setAttribute('data-theme', next)
        toast('切换主题：' + next)
        return
      }

      var fontBtn = e.target.closest('#btn-font')
      if (fontBtn) {
        document.body.classList.toggle('large')
        toast(document.body.classList.contains('large') ? '大字模式已开启' : '大字模式已关闭')
        return
      }

      var agentToggle = e.target.closest('#agent-toggle')
      if (agentToggle) {
        var pane = $('#agent-pane')
        if (pane) pane.classList.toggle('collapsed')
        return
      }

      var agentClose = e.target.closest('#btn-agent-close')
      if (agentClose) {
        var pane2 = $('#agent-pane')
        if (pane2) pane2.classList.add('collapsed')
        return
      }

      var agentSend = e.target.closest('#btn-agent-send')
      if (agentSend) {
        var inp = $('#agent-input')
        var body = $('#agent-body')
        if (inp && body && inp.value.trim()) {
          var userDiv = document.createElement('div')
          userDiv.className = 'agent-msg'
          userDiv.textContent = inp.value.trim()
          body.appendChild(userDiv)
          inp.value = ''
          setTimeout(function () {
            var botDiv = document.createElement('div')
            botDiv.className = 'agent-msg bot'
            botDiv.textContent = '小安宝已记录该客观问题。宿主正式环境由专业 AI 面板承载深度对话与病历整理。'
            body.appendChild(botDiv)
            body.scrollTop = body.scrollHeight
          }, 400)
        }
        return
      }

      var menuBtn = e.target.closest('#btn-menu')
      if (menuBtn) {
        var sb = $('#sidebar')
        if (sb) sb.scrollIntoView({ behavior: 'smooth' })
        return
      }

      var dlgClose = e.target.closest('#dialog-close, #dialog-cancel')
      if (dlgClose) {
        var dlg = $('#dialog')
        if (dlg && dlg.close) dlg.close()
        return
      }
    })

    var sel = $('#profile-select')
    if (sel) {
      sel.addEventListener('change', function () {
        state.profileId = sel.value
        state.pin = null
        render()
      })
    }

    document.addEventListener('change', function (e) {
      var chk = e.target.closest('[data-metric-pick], [data-pick-metric]')
      if (chk) {
        var k = chk.getAttribute('data-metric-pick') || chk.getAttribute('data-pick-metric')
        if (chk.checked) {
          if (state.sel.length >= 4) {
            chk.checked = false
            toast('最多同时对比 4 项指标（第 5 项自动回弹）')
            return
          }
          if (state.sel.indexOf(k) < 0) state.sel.push(k)
        } else {
          state.sel = state.sel.filter(function (x) { return x !== k })
        }
        render()
        return
      }

      if (e.target.id === 'trial-type') {
        state.trialType = e.target.value
        render()
        return
      }
      if (e.target.id === 'trial-region') {
        state.trialRegion = e.target.value
        render()
        return
      }
      if (e.target.id === 'trial-subtype') {
        state.trialSubtype = e.target.value
        render()
        return
      }
    })

    document.addEventListener('input', function (e) {
      if (e.target.id === 'trial-kw') {
        state.trialKw = e.target.value
        render()
      }
    })
  }

  function openCreateSubjectDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 新建患者档案'
    body.innerHTML = '<div class="dialog-field"><span>患者姓名/称呼 *</span><input type="text" id="dlg-sub-name" placeholder="如 浩浩、欣欣" required></div>' +
      '<div class="dialog-field"><span>当前年龄（岁）</span><input type="number" id="dlg-sub-age" placeholder="7"></div>' +
      '<div class="dialog-field"><span>性别</span><select id="dlg-sub-gender"><option value="男">男</option><option value="女">女</option></select></div>' +
      '<div class="dialog-field"><span>病程与诊断概况</span><input type="text" id="dlg-sub-headline" placeholder="如 典型 LGS 三联征随访"></div>' +
      '<div class="dialog-field"><span>家庭行动/照护计划</span><textarea id="dlg-sub-plan" rows="2" placeholder="如 维持 CBD 添加治疗、日常佩戴防跌软盔"></textarea></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var name = ($('#dlg-sub-name').value || '').trim()
      if (!name) return
      var age = Number($('#dlg-sub-age').value) || 7
      var gender = $('#dlg-sub-gender').value
      var headline = ($('#dlg-sub-headline').value || '').trim()
      var plan = ($('#dlg-sub-plan').value || '').trim()
      var newId = 'sub_' + Date.now().toString(36)
      var newProfile = {
        id: newId,
        name: name,
        ageYears: age,
        gender: gender,
        tag: name + ' · ' + age + '岁 · LGS随访',
        headline: headline || 'Lennox-Gastaut 综合征随访档案',
        anchorDate: data().TODAY || '2026-11-25',
        anchorLabel: '初次建档',
        actionPlan: plan,
        isDemo: false,
        labs: [],
        eegRecords: [],
        treatments: [],
        seizureLogs: [],
        rescuePlans: [],
        vnsDietLogs: [],
        devAdaptiveLogs: [],
        visitPrep: [],
        feelings: [],
        reports: [],
        docs: [],
        hospitals: [],
        savedTrials: []
      }
      data().profiles = data().profiles || []
      data().profiles.push(newProfile)
      state.profileId = newId
      dlg.close()
      render()
      toast('已成功创建新档案：' + name)

      if (typeof window !== 'undefined' && window.LGS_LIVE_API && window.LGS_API_BASE) {
        fetch(window.LGS_API_BASE + '/api/subjects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profileKey: newId,
            name: name,
            ageYears: age,
            headline: headline,
            actionPlan: plan,
            isDemo: 0
          })
        }).catch(function (err) {
          console.warn('[lgspal] 同步创建到本机 SQLite 失败：', err)
        })
      }
    }
    dlg.showModal()
  }

  function openAddTreatmentDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 记录用药/VNS/生酮历程'
    body.innerHTML = '<div class="dialog-field"><span>治疗类型</span><select id="dlg-tr-kind">' +
        '<option value="medication">抗癫痫药物（CBD/氯巴占/丙戊酸等）</option>' +
        '<option value="device_vns">迷走神经刺激术（VNS 参数）</option>' +
        '<option value="dietary_ketogenic">生酮饮食疗法（KD）</option>' +
        '<option value="rescue">紧急急救用药</option>' +
      '</select></div>' +
      '<div class="dialog-field"><span>方案名称 *</span><input type="text" id="dlg-tr-title" placeholder="如 大麻二酚口服溶液添加治疗" required></div>' +
      '<div class="dialog-field"><span>具体方案原话</span><input type="text" id="dlg-tr-regimen" placeholder="如 150mg bid 联合氯巴占 10mg bid"></div>' +
      '<div class="dialog-field"><span>起始日期</span><input type="date" id="dlg-tr-start" value="' + (data().TODAY || '2026-11-25') + '"></div>' +
      '<div class="dialog-field"><span>剂量 / 参数说明</span><input type="text" id="dlg-tr-dose" placeholder="如 15mg/kg/d 或 1.75mA 30Hz"></div>' +
      '<div class="dialog-field"><span>滴定与耐受</span><input type="text" id="dlg-tr-tol" placeholder="如 耐受好无嗜睡，肝酶指标正常"></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var kind = $('#dlg-tr-kind').value
      var tTitle = ($('#dlg-tr-title').value || '').trim()
      if (!tTitle) return
      var regimen = ($('#dlg-tr-regimen').value || '').trim()
      var start = $('#dlg-tr-start').value || (data().TODAY || '2026-11-25')
      var dose = ($('#dlg-tr-dose').value || '').trim()
      var tol = ($('#dlg-tr-tol').value || '').trim()
      var prof = curProfile()
      if (prof) {
        prof.treatments = prof.treatments || []
        var trObj = {
          courseKind: kind,
          title: tTitle,
          regimenText: regimen,
          startDate: start,
          endDate: null,
          doseText: dose,
          toleranceNotes: tol,
          statusText: '维持中',
          org: '专科门诊',
          note: '照护者记录'
        }
        prof.treatments.unshift(trObj)
        dlg.close()
        render()
        toast('已成功记录治疗历程：' + tTitle)

        if (typeof window !== 'undefined' && window.LGS_LIVE_API && window.LGS_API_BASE) {
          fetch(window.LGS_API_BASE + '/api/treatments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.assign({ profileKey: prof.id }, trObj))
          }).catch(function (err) {
            console.warn('[lgspal] 同步治疗历程到 SQLite 失败：', err)
          })
        }
      }
    }
    dlg.showModal()
  }

  function openAddLabDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 记录脑电/发作指标'
    body.innerHTML = '<div class="dialog-field"><span>指标项</span><select id="dlg-lab-key">' +
      metricDefs().map(function (m) {
        return '<option value="' + esc(m.key) + '">' + esc(m.title) + ' (' + esc(m.unit) + ')</option>'
      }).join('') +
      '</select></div>' +
      '<div class="dialog-field"><span>测量数值 *</span><input type="number" step="any" id="dlg-lab-val" required></div>' +
      '<div class="dialog-field"><span>测量日期</span><input type="date" id="dlg-lab-date" value="' + (data().TODAY || '2026-11-25') + '"></div>' +
      '<div class="dialog-field"><span>随访阶段/方法</span><input type="text" id="dlg-lab-phase" placeholder="如 维持随访 · 长程脑电/发作日记"></div>' +
      '<div class="dialog-field"><span>备注说明</span><input type="text" id="dlg-lab-note" placeholder="如 日间发作减少"></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var key = $('#dlg-lab-key').value
      var val = Number($('#dlg-lab-val').value)
      var d = $('#dlg-lab-date').value || (data().TODAY || '2026-11-25')
      var ph = ($('#dlg-lab-phase').value || '').trim()
      var note = ($('#dlg-lab-note').value || '').trim()
      var def = metricByKey(key)
      var prof = curProfile()
      if (prof && def) {
        prof.labs = prof.labs || []
        prof.labs.push({
          metricKey: key,
          date: d,
          carePhase: ph || '日常监测',
          value: val,
          unit: def.unit,
          method: '照护者记录',
          org: '家庭',
          note: note,
          private: false
        })
        dlg.close()
        render()
        toast('已记录 ' + def.shortTitle + '：' + val + ' ' + def.unit)
      }
    }
    dlg.showModal()
  }

  function openAddSeizureDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 记一条发作日志'
    body.innerHTML = '<div class="dialog-field"><span>记录日期</span><input type="date" id="dlg-sz-date" value="' + (data().TODAY || '2026-11-25') + '"></div>' +
      '<div class="dialog-field"><span>跌倒发作次数（失张力/猝倒）</span><input type="number" id="dlg-sz-drop" value="0"></div>' +
      '<div class="dialog-field"><span>全类型总发作次数</span><input type="number" id="dlg-sz-total" value="1"></div>' +
      '<div class="dialog-field"><span>发作类型描述</span><input type="text" id="dlg-sz-types" placeholder="如 失张力跌倒、非典型失神、睡眠强直"></div>' +
      '<div class="dialog-field"><span>最长单次持续秒数</span><input type="number" id="dlg-sz-dur" placeholder="如 6"></div>' +
      '<div class="dialog-field"><span>护具与外伤</span><select id="dlg-sz-helm"><option value="1">已佩戴防护头盔（无外伤）</option><option value="0">未佩戴头盔</option></select></div>' +
      '<div class="dialog-field"><span>备注</span><textarea id="dlg-sz-note" rows="2" placeholder="发作诱因、环境与恢复情况"></textarea></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var d = $('#dlg-sz-date').value || (data().TODAY || '2026-11-25')
      var drop = Number($('#dlg-sz-drop').value) || 0
      var total = Number($('#dlg-sz-total').value) || 0
      var types = ($('#dlg-sz-types').value || '').trim()
      var dur = Number($('#dlg-sz-dur').value) || 0
      var helm = $('#dlg-sz-helm').value === '1'
      var note = ($('#dlg-sz-note').value || '').trim()
      var prof = curProfile()
      if (prof) {
        prof.seizureLogs = prof.seizureLogs || []
        prof.seizureLogs.unshift({
          loggedOn: d,
          dropAttackCount: drop,
          totalSeizureCount: total,
          seizureTypesObserved: types || '失张力发作',
          longestDurationSec: dur,
          fallInjuryFlag: false,
          helmetWornFlag: helm,
          rescueMedAdministered: false,
          rescueMedDetail: null,
          alertnessLevel: 0,
          note: note,
          private: false
        })
        dlg.close()
        render()
        toast('已保存发作日记')
      }
    }
    dlg.showModal()
  }

  function openAddPrepDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 新增门诊提问'
    body.innerHTML = '<div class="dialog-field"><span>提问内容 *</span><textarea id="dlg-prep-content" rows="3" placeholder="要咨询主治医生的具体问题…" required></textarea></div>' +
      '<div class="dialog-field"><span>分类/来源</span><input type="text" id="dlg-prep-ref" placeholder="如 用药咨询 / 脑电随访"></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var c = ($('#dlg-prep-content').value || '').trim()
      if (!c) return
      var ref = ($('#dlg-prep-ref').value || '').trim()
      var prof = curProfile()
      if (prof) {
        prof.visitPrep = prof.visitPrep || []
        prof.visitPrep.push({
          itemKind: 'question',
          content: c,
          sourceRef: ref || '门诊准备',
          selectedForExport: true,
          addedOn: data().TODAY || '2026-11-25',
          answered: false,
          private: false
        })
        dlg.close()
        render()
        toast('已添加提问条目')
      }
    }
    dlg.showModal()
  }

  function openAddFeelingDialog() {
    var dlg = $('#dialog')
    var title = $('#dialog-title')
    var body = $('#dialog-body')
    if (!dlg || !body) return
    title.textContent = '＋ 记一段心路笔记'
    body.innerHTML = '<div class="dialog-field"><span>主题/标题</span><input type="text" id="dlg-feel-topic" placeholder="如 今天的微光时刻"></div>' +
      '<div class="dialog-field"><span>内容 *</span><textarea id="dlg-feel-body" rows="4" placeholder="写下照护感受或患儿进步细节…" required></textarea></div>' +
      '<div class="dialog-field"><span>记录人</span><input type="text" id="dlg-feel-author" placeholder="如 妈妈、爸爸"></div>'

    var form = $('#dialog-form')
    form.onsubmit = function (e) {
      e.preventDefault()
      var topic = ($('#dlg-feel-topic').value || '').trim()
      var b = ($('#dlg-feel-body').value || '').trim()
      if (!b) return
      var author = ($('#dlg-feel-author').value || '').trim()
      var prof = curProfile()
      if (prof) {
        prof.feelings = prof.feelings || []
        prof.feelings.unshift({
          kind: 'caregiver',
          notedOn: data().TODAY || '2026-11-25',
          topic: topic || '心路笔记',
          body: b,
          author: author || '照护者',
          private: false
        })
        dlg.close()
        render()
        toast('已保存心路记录')
      }
    }
    dlg.showModal()
  }

  var app = {
    state: state,
    data: data,
    render: render,
    init: function () {
      bindEvents()
      render()
    }
  }

  global.LGS_APP = app

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', app.init)
    } else {
      app.init()
    }
  }
})(typeof window !== 'undefined' ? window : globalThis)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.LGS_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.LGS_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.LGS_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
    console.info('[lgspal] 已切换到本机数据库数据（' + b.profiles.length + ' 个档案）')
  }).catch(function (e) {
    console.warn('[lgspal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.LGS_APP) {
      window.LGS_APP.state.trialRecords = t.records
      if (t.total) window.LGS_APP.state.trialSnapshotTotal = t.total
      if (window.LGS_APP.state.page === 'trials') window.LGS_APP.render()
    }
  }).catch(function () {})
})()
