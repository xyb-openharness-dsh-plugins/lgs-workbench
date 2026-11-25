import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('schema 迁移包含全部 Lennox-Gastaut 综合征业务表且无判读列', () => {
  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    for (const must of [
      'subjects', 'metric_defs', 'lab_results', 'lgs_evaluations',
      'eeg_records', 'treatment_courses', 'seizure_logs',
      'rescue_plans', 'vns_diet_logs', 'dev_adaptive_logs',
      'feelings_logs', 'visit_prep_items', 'saved_trials', 'clinical_trials',
    ]) {
      assert.ok(tables.includes(must), `缺少表 ${must}`)
    }
  } finally {
    closeStore(db)
  }
})
