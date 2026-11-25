import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 真实持久化 CRUD：新建档案、写入治疗事件与指标/化验、删除真实档案保护演示档案', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.profiles, 2)

    const created = createSubject(db, { name: '测试随访档案', ageYears: 8, meta: 'LGS 慢棘慢波伴跌倒发作随访' })
    assert.ok(created.profileKey.startsWith('local-'))
    assert.equal(created.isDemo, false)

    const labRes = addRecord(db, {
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'DROP_ATTACK_FREQ', date: '2026-11-22', value: 5, unit: '次/日', carePhase: 'CBD添加期', org: '小儿神经科' },
    })
    assert.equal(labRes.ok, true)

    const trRes = addRecord(db, {
      kind: 'treatment',
      profileKey: created.profileKey,
      payload: { courseKind: 'cbd_clobazam', title: '大麻二酚 10mg/kg/d 维持', startDate: '2026-11-23', regimenText: 'CBD 10mg/kg/d + 氯巴占 10mg bid', statusText: '进行中' },
    })
    assert.equal(trRes.ok, true)

    const hospRes = saveHospital(db, { profileKey: created.profileKey, name: '示例儿童神经医学中心', dept: '癫痫专病门诊', contact: '5楼' })
    assert.equal(hospRes.ok, true)

    const boot = readBootstrap(db)
    const subj = boot.profiles.find((p) => p.id === created.profileKey)
    assert.ok(subj)
    assert.equal(subj.labs.length, 1)
    assert.equal(subj.labs[0].value, 5)
    assert.equal(subj.treatments.length, 1)
    assert.equal(subj.treatments[0].title, '大麻二酚 10mg/kg/d 维持')
    assert.equal(subj.hospitals.length, 1)

    // 演示档案不可删除
    const denyDemo = deleteSubject(db, 'haohao')
    assert.equal(denyDemo.deleted, null)

    // 真实档案可删除
    const delReal = deleteSubject(db, created.profileKey)
    assert.equal(delReal.deleted, created.profileKey)
  } finally {
    closeStore(db)
  }
})
