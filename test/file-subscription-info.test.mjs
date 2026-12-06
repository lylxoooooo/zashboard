import assert from 'node:assert/strict'
import test from 'node:test'
import { withFileSubscriptionInfo } from '../src/helper/file-subscription-info.ts'

const gib = 1024 ** 3
const provider = (names, extra = {}) => ({
  name: 'test-provider',
  vehicleType: 'File',
  proxies: names.map((name) => ({ name })),
  ...extra,
})
const flower = ['Traffic: 63.66 GB | 400 GB', 'Expire: 2026-12-27', 'Hong Kong 01']
const imm = ['当前流量：11.45G / 500.00G', '到期时间：2026-12-17', 'HKG 01']

test('both subscription formats work with and without provider prefixes', () => {
  for (const [names, prefix, used, total, day] of [
    [flower, 'F-', 63.66, 400, 27],
    [imm, 'I-', 11.45, 500, 17],
  ]) {
    for (const p of ['', prefix]) {
      const original = provider(names.map((name) => p + name))
      const result = withFileSubscriptionInfo(original)
      assert.equal(result.subscriptionInfo.Download, Math.round(used * gib))
      assert.equal(result.subscriptionInfo.Upload, 0)
      assert.equal(result.subscriptionInfo.Total, total * gib)
      assert.equal(result.subscriptionInfo.Expire, new Date(2026, 11, day).getTime() / 1000)
      assert.equal(result.proxies, original.proxies)
      assert.equal(original.subscriptionInfo, undefined)
    }
  }
})

test('native data and all other provider types are untouched', () => {
  for (const vehicleType of ['HTTP', 'Http', 'Inline', 'Compatible']) {
    const original = provider(flower, { vehicleType })
    assert.equal(withFileSubscriptionInfo(original), original)
  }
  const native = provider(flower, { subscriptionInfo: { Download: 12, Total: 100, Expire: 1 } })
  assert.equal(withFileSubscriptionInfo(native), native)
  assert.equal(withFileSubscriptionInfo(provider(flower, { subscriptionInfo: { Download: 0, Upload: 0, Total: 0, Expire: 0 } })).subscriptionInfo.Total, 400 * gib)
})

test('incomplete, ambiguous or invalid snapshots do not produce misleading information', () => {
  for (const names of [
    [],
    [flower[0]],
    [flower[1]],
    [...flower, 'Traffic: 1 GB | 2 GB'],
    [...flower, 'Expire: 2027-01-01'],
    [flower[0], 'Expire: 2026-02-30'],
    [flower[0], 'Expire: 2026-13-01'],
    [flower[0], imm[1]],
    ['Traffic: 1 GB | 0 GB', flower[1]],
    ['Traffic: 999999999999999999 TB | 400 GB', flower[1]],
    ['Ordinary Traffic: 63.66 GB | 400 GB', flower[1]],
    ['Traffic: 63.66 GB | 400 GB extra', flower[1]],
  ]) {
    const original = provider(names)
    assert.equal(withFileSubscriptionInfo(original), original)
  }
})

test('zero usage and exceeded quota preserve the original display calculations', () => {
  assert.equal(withFileSubscriptionInfo(provider(['Traffic: 0 GB | 1 TB', flower[1]])).subscriptionInfo.Download, 0)
  assert.equal(withFileSubscriptionInfo(provider(['Traffic: 2 GB | 1 GB', flower[1]])).subscriptionInfo.Download, 2 * gib)
})
