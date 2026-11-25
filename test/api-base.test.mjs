import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 契约：双形态路径拼接与非法前缀拦截', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/api/lgs/'), '/api/lgs')
  assert.equal(validateApiBase('/api/lgs').ok, true)
  assert.equal(validateApiBase('/api/lgs/api').ok, false)
  assert.equal(validateApiBase('https://example.com').ok, false)
  assert.equal(buildApiUrl('/api/lgs', '/api/bootstrap'), '/api/lgs/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/lgs'), 'hosted')
  assert.equal(guardStartupApiBase('/api/lgs').ok, true)
  assert.equal(guardStartupApiBase('/api').ok, false)
})
