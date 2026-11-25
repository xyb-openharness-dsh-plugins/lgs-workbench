import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { parseLocalText, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本机抽取（8 项 LGS 核心指标）、候选队列核对与重复冲突分流', () => {
  const parsed = parseLocalText('2026-11-20\n跌倒发作频次: 6 次/日\n总发作频次: 22 次/周\n慢棘慢波放电指数: 70 %\n大麻二酚维持剂量: 12 mg/kg/d')
  assert.equal(parsed.length, 4)
  assert.equal(parsed[0].code, 'DROP_ATTACK_FREQ')
  assert.equal(parsed[3].code, 'CBD_DOSE_MG')

  const dir = mkdtempSync(join(tmpdir(), 'lgs-mineru-'))
  const tokenFile = join(dir, 'token')
  const wb = new Workbench({ root: dir, tokenFile })
  try {
    wb.open()
    const saved = wb.saveMineruToken({ token: 'sk-test-mineru-123456' })
    assert.equal(saved.saved, true)

    const resolved = resolveMineruToken({ tokenFile, env: { MINERU_TOKEN: 'env-fallback' } })
    assert.equal(resolved.source, 'file')

    const imp = wb.mineruImport({ files: [{ name: 'lab.txt', size: 120 }, { name: 'bad.exe', size: 10 }] })
    assert.equal(imp.accepted.length, 1)
    assert.equal(imp.rejected.length, 1)

    const ext = wb.mineruExtractLocal({ text: '2026-11-21\n跌倒发作频次: 4 次/日\n慢棘慢波放电指数: 65 %' })
    assert.equal(ext.candidates.length, 2)

    const ver = wb.mineruVerify({ profileKey: 'haohao', acceptIds: ext.candidates.map((c) => c.sourceLocator) })
    assert.equal(ver.accepted.length, 2)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
