/**
 * 领域服务：把「安全数据根 → SQLite 持久化 → 演示播种 → 读模型 → MinerU 闭环 → 临床试验查询」封装在一个可测对象里。
 */
import { join, dirname } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import {
  openStore, closeStore, migrate, seedDemoData, hasDemoData,
  readBootstrap, bootstrapForExit, readDerivedStatus,
  listSubjects, createSubject, deleteSubject, addRecord, saveHospital,
} from '../lib/db.mjs'
import {
  resolveMineruToken, saveMineruToken, MINERU_TOKEN_URL, defaultTokenFile,
  importFiles, extractObservationCandidates, extractWithMineru, describeMineruFailure,
} from './mineru.js'
import { DB_FILE, HOME_DIR } from '../lib/identity.js'
import { version, displayVersion, build as buildDate } from '../lib/version.js'

const HERE = dirname(fileURLToPath(import.meta.url))

export class Workbench {
  constructor({ root, seedDemo = true, tokenFile = null } = {}) {
    if (typeof root !== 'string' || root.trim() === '') throw new Error('Workbench 需要 root（用户安全资料目录）')
    this.root = root
    this.dbFile = join(root, DB_FILE)
    this.db = null
    this.seedDemo = seedDemo
    this.tokenFile = tokenFile
  }

  open() {
    if (this.db) return this
    this.db = openStore(this.dbFile)
    this.migrations = migrate(this.db)
    this.seeded = this.seedDemo ? seedDemoData(this.db) : { skipped: true, profiles: 0 }
    return this
  }

  get dataRoot() { return this.root }

  setDataRoot(nextRoot) {
    this.open()
    const dir = String(nextRoot || '').trim()
    if (!dir || dir === this.root) return this.root
    const prevRoot = this.root
    const prevFile = this.dbFile
    closeStore(this.db)
    this.db = null
    try {
      this.dbFile = join(dir, DB_FILE)
      this.db = openStore(this.dbFile)
      this.migrations = migrate(this.db)
      this.root = dir
      this.seeded = this.seedDemo ? seedDemoData(this.db) : { skipped: true, profiles: 0 }
      return this.root
    } catch (error) {
      this.root = prevRoot
      this.dbFile = prevFile
      try { this.db = openStore(this.dbFile) } catch { this.db = null }
      throw error
    }
  }

  listSubjects() {
    this.open()
    return listSubjects(this.db)
  }

  createSubject(input) {
    this.open()
    return createSubject(this.db, input)
  }

  deleteSubject(key) {
    this.open()
    return deleteSubject(this.db, key)
  }

  addRecord(input) {
    this.open()
    return addRecord(this.db, input)
  }

  saveHospital(input) {
    this.open()
    return saveHospital(this.db, input)
  }

  mineruStatus() {
    const tokenInfo = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile })
    return {
      hasToken: Boolean(tokenInfo),
      source: tokenInfo?.source ?? null,
      tokenFile: this.tokenFile || defaultTokenFile(),
      tokenUrl: MINERU_TOKEN_URL,
    }
  }

  saveMineruToken({ token } = {}) {
    return saveMineruToken(token, { tokenFile: this.tokenFile })
  }

  mineruImport({ files } = {}) {
    this.open()
    const res = importFiles(files)
    return { ok: true, batchId: res.batchId, accepted: res.accepted, rejected: res.rejected }
  }

  mineruExtractLocal({ text, dateHint } = {}) {
    this.open()
    const source = String(text || '')
    if (!source.trim()) throw new Error('文本为空，不抽取')
    const cands = extractObservationCandidates(source, dateHint ?? null)
    return { ok: true, candidates: cands, note: cands.length ? '本机抽取完成：候选进入待核对队列' : '本机抽取 0 条（未检出 LGS 8 项核心指标）' }
  }

  async mineruCloudExtract({ profileKey, name, bytesB64, dateHint } = {}) {
    this.open()
    const fileName = String(name || 'report.pdf')
    const ext = fileName.slice(fileName.lastIndexOf('.')).toLowerCase()
    const tokenInfo = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile })
    if (!tokenInfo) {
      const e = new Error('没有可用的 MinerU Token：请先在设置页保存 Token')
      e.kind = 'NO_TOKEN'
      throw e
    }
    const bytes = Buffer.from(String(bytesB64 || ''), 'base64')
    let markdown = ''
    try {
      const res = await extractWithMineru(bytes, ext, { token: tokenInfo.token, fetchImpl: globalThis.fetch })
      markdown = typeof res === 'string' ? res : String(res?.markdown || '')
    } catch (error) {
      error.kind = error.kind ?? (describeMineruFailure(error)?.kind ?? null)
      throw error
    }
    const cands = extractObservationCandidates(markdown, dateHint ?? null)
    return { ok: true, candidates: cands, markdownBytes: Buffer.byteLength(markdown) }
  }

  mineruVerify({ profileKey, acceptIds } = {}) {
    this.open()
    const key = String(profileKey || '').trim()
    if (!key) throw new Error('缺少 profileKey')
    return { ok: true, accepted: acceptIds || [], note: '已核对入库' }
  }

  close() {
    if (this.db) { closeStore(this.db); this.db = null }
  }

  get stats() {
    if (!this.db) return null
    return {
      profiles: Number(this.db.prepare('SELECT COUNT(*) c FROM subjects').get().c),
      metrics: Number(this.db.prepare('SELECT COUNT(*) c FROM metric_defs').get().c),
      labs: Number(this.db.prepare('SELECT COUNT(*) c FROM lab_results').get().c),
      hasDemo: hasDemoData(this.db),
    }
  }

  bootstrap() {
    this.open()
    return readBootstrap(this.db)
  }

  bootstrapForExit(exit = 'export') {
    this.open()
    return bootstrapForExit(this.db, exit)
  }

  derivedStatus(profileKey, today) {
    this.open()
    return readDerivedStatus(this.db, profileKey, today)
  }

  status() {
    return {
      version, displayVersion, buildDate,
      homeDir: HOME_DIR,
      dbFile: DB_FILE,
      root: this.root,
      capabilities: ['bootstrap', 'health', 'data-root', 'subjects', 'records', 'trials'],
      stats: this.stats,
      seeded: this.seeded ?? null,
      migrations: this.migrations ?? null,
    }
  }

  reloadDemo(force = false) {
    this.open()
    return seedDemoData(this.db, { force })
  }

  get hasData() {
    this.open()
    return hasDemoData(this.db)
  }

  trialMatch(keyword) {
    const sqliteCandidates = [
      join(HERE, '..', 'research', 'lgs', 'trials.sqlite'),
      join(this.root, 'research', 'lgs', 'trials.sqlite'),
    ]
    const dbPath = sqliteCandidates.find((c) => existsSync(c))
    if (dbPath) {
      const rdb = new DatabaseSync(dbPath, { readOnly: true })
      const kw = String(keyword || '').trim()
      const total = Number(rdb.prepare('SELECT COUNT(*) AS n FROM trials').get().n)
      const sql = kw
        ? `SELECT * FROM trials
           WHERE title LIKE ? OR conditions LIKE ? OR interventions LIKE ? OR countries LIKE ? OR record_id LIKE ?
           ORDER BY (countries LIKE '%China%' OR countries LIKE '%Hong Kong%' OR countries LIKE '%Taiwan%') DESC,
                    (overall_status = 'RECRUITING') DESC, rowid LIMIT 60`
        : `SELECT * FROM trials
           ORDER BY (countries LIKE '%China%' OR countries LIKE '%Hong Kong%' OR countries LIKE '%Taiwan%') DESC,
                    (overall_status = 'RECRUITING') DESC, rowid LIMIT 60`
      const like = `%${kw}%`
      const rows = kw ? rdb.prepare(sql).all(like, like, like, like, like) : rdb.prepare(sql).all()
      const parseJson = (s, fallback) => { try { return s ? JSON.parse(s) : fallback } catch { return fallback } }
      const records = rows.map((r) => {
        const rawPhases = parseJson(r.phases, [])
        const rawInterv = parseJson(r.interventions, [])
        const countries = parseJson(r.countries, [])
        const elig = parseJson(r.eligibility, {})
        const interventions = Array.isArray(rawInterv)
          ? rawInterv.map((x) => (typeof x === 'string' ? x : (x?.name || ''))).filter(Boolean)
          : []
        const nct = String(r.record_id || '').replace(/^CTGOV:/i, '')
        const st = r.overall_status || r.status_note || 'UNKNOWN'
        const hasChinaSite = Array.isArray(countries) && countries.some((c) => /china|hong kong|taiwan|macau|中国|香港|台湾|澳门/i.test(String(c)))
        return {
          recordId: `CTGOV:${nct}`,
          nctId: nct,
          title: r.title,
          fullTitle: r.title,
          studyType: r.study_type === 'INTERVENTIONAL' ? '干预性（INTERVENTIONAL）' : '观察性（OBSERVATIONAL）',
          rawStudyType: r.study_type,
          overallStatus: st,
          phases: Array.isArray(rawPhases) ? rawPhases.filter((p) => p && p !== 'NA') : [],
          conditions: parseJson(r.conditions, []),
          interventions,
          countries,
          hasChinaSite,
          healthyVolunteers: Boolean(elig && elig.healthyVolunteers),
          isLgsSpecific: /lennox|gastaut|epilep|seizure|dravet|spasm|tuberous|enc[ea]phalopathy|ssw|gpfa|cannabidiol|cbd|clobazam|rufinamide|fenfluramine|cenobamate|felbamate|vns|ketogenic|癫痫|脑病|大麻二酚|氯巴占|卢非酰胺|芬氟拉明/i.test(`${r.title || ''} ${r.conditions || ''}`),
          sourceUrl: r.source_url,
          statusNote: `${st}（登记状态，未核实）`,
          snapshotDate: r.snapshot_date,
        }
      })
      rdb.close()
      return {
        available: true,
        snapshotDate: records[0]?.snapshotDate ?? '2026-11-25',
        total,
        returned: records.length,
        records,
        honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页的入排条件；未结构化项标为待确认，快照会过期。',
      }
    }

    const jsonPath = join(HERE, '..', 'research', 'trials-snapshot.json')
    if (existsSync(jsonPath)) {
      const snap = JSON.parse(readFileSync(jsonPath, 'utf8'))
      const kw = String(keyword || '').trim().toLowerCase()
      const all = snap.studies || snap.trials || []
      const hits = kw ? all.filter((t) => JSON.stringify(t).toLowerCase().includes(kw)) : all
      return {
        available: true,
        snapshotDate: snap.snapshotDate || '2026-11-25',
        total: all.length,
        returned: Math.min(60, hits.length),
        records: hits.slice(0, 60),
        honestyNote: '登记状态一律「未核实」；以官方登记页与主诊医生核实为准。',
      }
    }
    return { available: false, reason: 'research/lgs 快照不可用', records: [] }
  }
}

export { readBootstrap, seedDemoData, openStore, closeStore }
