#!/usr/bin/env node
/**
 * Lennox-Gastaut 综合征（小安宝 LgsPal · 罕见病 #44）M2/M3 真机渲染全量探针
 * 覆盖：
 *   1. 全量 26 条叶子路由 × 档案 A（浩浩）/ 档案 B（欣欣）0 异常、0 垃圾值；
 *   2. 病情一图秀：数值平滑曲线（pathLength="1"）、治疗泳道（关闭开关时曲线 d 不变）、
 *      分类自评（ALERTNESS_SEVERITY_GRADE）仅画离散节点不连线、选第 5 项 checkbox 回弹、点选 Pin；
 *   3. 4 组 8 项 194px 3D 翻转指标卡；
 *   4. 治疗历程创建按钮 [data-action="add-treatment"] + <dialog id="dialog"> 表单；
 *   5. 临床研究三要素 + 35 号 .tc-score 评分方块 + 防挤压 180px；
 *   6. 私密记录三出口隔离（看板摘要 & 复诊导出绝不出现私密感受正文）；
 *   7. 390px 窄屏 0 横向溢出。
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const argOf = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null }
const PORT = Number(argOf('--port') || 0)

const LEAF_ROUTES = [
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
  'visits/feelings',
]

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

function serve() {
  return new Promise((res) => {
    const server = createServer(async (req, rsp) => {
      const path = decodeURIComponent((req.url || '/').split('?')[0])
      if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
      const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
      if (!file.startsWith(ROOT)) { rsp.writeHead(403).end(); return }
      try {
        const body = await readFile(file)
        rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body)
      } catch { rsp.writeHead(404).end('not found') }
    })
    server.listen(PORT, '127.0.0.1', () => res(server))
  })
}

function findChrome() {
  return [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean).find(existsSync) || null
}

const results = []
const check = (id, name, ok, detail = '') => {
  results.push({ id, name, ok: !!ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} [${id}] ${name}${detail ? ' — ' + detail : ''}`)
}

const chrome = findChrome()
if (!chrome) {
  console.error('未找到 Chrome/Chromium')
  process.exit(2)
}

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

const server = await serve()
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860 })
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e)))

const url = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
try {
  await page.goto(url, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')

  // 1. 26 条叶子路由 × A/B 档案遍历
  const routeRes = await page.evaluate((routes) => {
    const app = window.LGS_APP
    const bad = []
    for (const pid of ['haohao', 'xinxin']) {
      app.state.profileId = pid
      for (const r of routes) {
        const [p, s] = r.split('/')
        app.state.page = p
        app.state.sub[p] = s
        app.render()
        const txt = document.getElementById('main')?.innerText || ''
        if (!txt.trim() || /\bundefined\b|\bNaN\b/.test(txt)) bad.push(`${pid}:${r}`)
      }
    }
    return bad
  }, LEAF_ROUTES)
  check('P1', '26 条叶子路由 × A/B 档案全绿（0 空白 / 0 undefined / 0 NaN）', routeRes.length === 0, routeRes.join(', '))

  // 2. 4 组 8 项 194px 定高 3D 翻转指标卡
  const flipRes = await page.evaluate(() => {
    const app = window.LGS_APP
    app.state.profileId = 'haohao'
    app.state.page = 'dashboard'
    app.state.sub.dashboard = 'overview'
    app.render()
    const cards = Array.from(document.querySelectorAll('.flip-card'))
    const hOk = cards.every((c) => Math.round(c.getBoundingClientRect().height) === 194)
    cards[0]?.click()
    const flipped = cards[0]?.classList.contains('flipped')
    return { count: cards.length, hOk, flipped }
  })
  check('P2', '4 组 8 项 194px 定高 3D 翻转指标卡', flipRes.count >= 4 && flipRes.hOk && flipRes.flipped, JSON.stringify(flipRes))

  // 3. 病情一图秀：曲线、离散节点、泳道开关不变曲线、第 5 项回弹、Pin
  const chartRes = await page.evaluate(() => {
    const app = window.LGS_APP
    app.state.profileId = 'haohao'
    app.state.sel = ['DROP_ATTACK_FREQ', 'TOTAL_SEIZURE_FREQ', 'SSW_BURST_INDEX', 'ALERTNESS_SEVERITY_GRADE']
    app.state.showEpisodes = true
    app.state.page = 'curve'
    app.state.sub.curve = 'trend'
    app.render()
    const dropPathBefore = document.querySelector('path[data-metric="DROP_ATTACK_FREQ"]')?.getAttribute('d') || ''
    const hasPathLen = document.querySelector('path[data-metric="DROP_ATTACK_FREQ"]')?.getAttribute('pathLength') === '1'
    const discretePath = document.querySelector('path[data-metric="ALERTNESS_SEVERITY_GRADE"]')
    const discreteDots = document.querySelectorAll('[data-series="ALERTNESS_SEVERITY_GRADE"] .chart-dot').length

    // 关闭治疗泳道，曲线 d 不变
    const epToggle = document.getElementById('toggle-episodes')
    epToggle?.click()
    const dropPathAfter = document.querySelector('path[data-metric="DROP_ATTACK_FREQ"]')?.getAttribute('d') || ''

    // 选第 5 项回弹
    const cbdBox = document.querySelector('input[data-pick-metric="CBD_DOSE_MG"]')
    cbdBox?.click()
    const cbdBounced = !cbdBox?.checked && app.state.sel.length === 4

    // 点选圆点 Pin
    document.querySelector('[data-pin-metric="DROP_ATTACK_FREQ"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    const pinned = Boolean(document.querySelector('.pin-box'))
    return {
      hasCurve: dropPathBefore.length > 10,
      hasPathLen,
      noDiscreteLine: !discretePath && discreteDots >= 3,
      curveUnchanged: dropPathBefore === dropPathAfter,
      cbdBounced,
      pinned
    }
  })
  check('P3', '一图秀曲线/离散节点/泳道开关不变/5项回弹/Pin', Object.values(chartRes).every(Boolean), JSON.stringify(chartRes))

  // 4. 治疗历程页顶部与底部 data-action="add-treatment" + dialog 表单
  const treatRes = await page.evaluate(() => {
    const app = window.LGS_APP
    app.state.page = 'treatment'
    app.state.sub.treatment = 'history'
    app.render()
    const btns = document.querySelectorAll('[data-action="add-treatment"]')
    btns[0]?.click()
    const dlgOpen = document.getElementById('dialog')?.hasAttribute('open')
    document.getElementById('dialog-cancel')?.click()
    return { btnCount: btns.length, dlgOpen }
  })
  check('P4', '治疗历程顶底 add-treatment 按钮与专科 dialog 表单', treatRes.btnCount >= 2 && treatRes.dlgOpen, JSON.stringify(treatRes))

  // 5. 临床试验三要素 + 35 号 .tc-score 评分方块
  const trialRes = await page.evaluate(() => {
    const app = window.LGS_APP
    app.state.page = 'trials'
    app.state.sub.trials = 'match'
    app.render()
    const scores = document.querySelectorAll('.tc-score, .score').length
    const three = document.querySelectorAll('.trial-three-elements').length
    const selMinW = getComputedStyle(document.getElementById('trial-type')).minWidth
    return { scores, three, selMinW }
  })
  check('P5', '临床试验三要素 + .tc-score 评分方块 + 防挤压 minWidth', trialRes.scores >= 4 && trialRes.three >= 4 && trialRes.selMinW === '180px', JSON.stringify(trialRes))

  // 6. 私密三出口隔离
  const privRes = await page.evaluate(() => {
    const app = window.LGS_APP
    app.state.profileId = 'haohao'
    app.state.page = 'dashboard'
    app.state.sub.dashboard = 'overview'
    app.render()
    const dashTxt = document.getElementById('main').innerText
    app.state.page = 'visits'
    app.state.sub.visits = 'prep'
    app.render()
    const prepTxt = document.getElementById('main').innerText
    const leak = /浩浩今天在小区草地上跑了一圈|欣欣昨晚一觉睡到天亮/.test(dashTxt + prepTxt)
    return { isolated: !leak }
  })
  check('P6', '私密记录在看板摘要与复诊导出中零泄漏', privRes.isolated)

  // 7. 390px 窄屏 0 横向溢出
  await page.setViewport({ width: 390, height: 844 })
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'dashboard'
    window.LGS_APP.render()
  })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  check('P7', '390px 窄屏 0 横向溢出', !overflow)

  check('P8', '0 pageerror', pageErrors.length === 0, pageErrors.join('; '))
} finally {
  await browser.close()
  server.close()
}

const failed = results.filter((r) => !r.ok).length
console.log(`\n探针汇总：${results.length - failed}/${results.length} PASS`)
process.exit(failed ? 1 : 0)
