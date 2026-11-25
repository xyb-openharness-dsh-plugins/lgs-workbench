#!/usr/bin/env node
/**
 * capture-shots.mjs — 生成小安宝 LgsPal 10 张 1280×860 2x 高清真实渲染截图墙
 * 输出目录：docs/shots/v0.1/*.png（供 README.md 截图墙与验收核查）
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT || 0)
const OUT_DIR = join(ROOT, 'docs', 'shots', 'v0.1')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

const server = createServer(async (req, rsp) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
  const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
  try {
    const b = await readFile(file)
    rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(b)
  } catch { rsp.writeHead(404).end() }
})

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean).find(existsSync)

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

await new Promise((r) => server.listen(PORT, '127.0.0.1', r))
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 })
const base = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })
const shot = async (name) => {
  await page.screenshot({ path: join(OUT_DIR, name) })
  console.log('saved docs/shots/v0.1/' + name)
}

try {
  await page.goto(base, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')
  await sleep(300)

  // 01: 看板总览（档案 A 浩浩 · 7岁 典型 LGS 三联征 大麻二酚联用氯巴占添加治疗）
  await shot('01-dashboard-overview.png')

  // 02: 4 组 8 项 194px 3D 翻转指标卡（点击卡片翻转展示历史与临床意义）
  await page.evaluate(() => {
    window.LGS_APP.state.profileId = 'xinxin'
    window.LGS_APP.state.page = 'dashboard'
    window.LGS_APP.state.sub.dashboard = 'overview'
    window.LGS_APP.render()
    document.querySelector('.flip-card')?.click()
  })
  await sleep(800)
  await shot('02-metrics-cards-flip.png')

  // 03: 多指标一图秀（曲线 + 离散节点 + 顶部治疗泳道 + 胶囊 + Pin）
  await page.evaluate(() => {
    window.LGS_APP.state.profileId = 'haohao'
    window.LGS_APP.state.sel = ['DROP_ATTACK_FREQ', 'TOTAL_SEIZURE_FREQ', 'SSW_BURST_INDEX', 'CBD_DOSE_MG']
    window.LGS_APP.state.page = 'curve'
    window.LGS_APP.state.sub.curve = 'trend'
    window.LGS_APP.render()
  })
  await sleep(300)
  await shot('03-timeline-chart.png')

  // 04: 发作监测与跌倒防护头盔（发作类型统计与急救响应）
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'seizure'
    window.LGS_APP.state.sub.seizure = 'fall_helmet'
    window.LGS_APP.render()
  })
  await sleep(250)
  await shot('04-seizure-logs.png')

  // 05: 脑电监测与慢棘慢复合波 / GPFA 睡眠期快活动
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'eeg'
    window.LGS_APP.state.sub.eeg = 'ssw'
    window.LGS_APP.render()
  })
  await sleep(250)
  await shot('05-eeg-monitoring.png')

  // 06: 治疗历程与新增抗癫痫/非药物治疗事件弹窗
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'treatment'
    window.LGS_APP.state.sub.treatment = 'meds'
    window.LGS_APP.render()
    document.querySelector('[data-action="add-treatment"]')?.click()
  })
  await sleep(250)
  await shot('06-treatment-dialog.png')
  await page.evaluate(() => document.getElementById('dialog-cancel')?.click())

  // 07: 35号临床试验匹配（三要素 + .tc-score 评分方块 + 分母行）
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'trials'
    window.LGS_APP.state.sub.trials = 'match'
    window.LGS_APP.render()
  })
  await sleep(250)
  await shot('07-trials-match.png')

  // 08: 院外急救预案与单页急救卡（咪达唑仑鼻喷/直肠给药与防窒息体位）
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'rescue'
    window.LGS_APP.state.sub.rescue = 'action_plan'
    window.LGS_APP.render()
  })
  await sleep(250)
  await shot('08-rescue-plan.png')

  // 09: 认知与适应行为随访（Vineland 适应评分与日间警觉状态）
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'adaptive'
    window.LGS_APP.state.sub.adaptive = 'vabs'
    window.LGS_APP.render()
  })
  await sleep(250)
  await shot('09-adaptive-development.png')

  // 10: 疾病概要抽屉（36号 疾病小初阶 · 四段专科来源定义）
  await page.evaluate(() => {
    window.LGS_APP.state.page = 'dashboard'
    window.LGS_APP.state.sub.dashboard = 'overview'
    window.LGS_APP.render()
    document.getElementById('btn-primer')?.click()
  })
  await sleep(300)
  await shot('10-disease-primer.png')
} finally {
  await browser.close()
  server.close()
}
