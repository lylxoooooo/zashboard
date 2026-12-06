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
const englishExample = ['Traffic: 12.5 GB | 100 GB', 'Expire: 2030-12-15', 'Example node 01']
const chineseExample = ['当前流量：25.75G / 200.00G', '到期时间：2030-12-20', 'Example node 02']

test('both subscription formats work with and without provider prefixes', () => {
  for (const [names, prefix, used, total, day] of [
    [englishExample, 'F-', 12.5, 100, 15],
    [chineseExample, 'I-', 25.75, 200, 20],
  ]) {
    for (const p of ['', prefix]) {
      const original = provider(names.map((name) => p + name))
      const result = withFileSubscriptionInfo(original)
      assert.equal(result.subscriptionInfo.Download, Math.round(used * gib))
      assert.equal(result.subscriptionInfo.Upload, 0)
      assert.equal(result.subscriptionInfo.Total, total * gib)
      assert.equal(result.subscriptionInfo.Expire, new Date(2030, 11, day).getTime() / 1000)
      assert.equal(result.proxies, original.proxies)
      assert.equal(original.subscriptionInfo, undefined)
    }
  }
})

test('native data and all other provider types are untouched', () => {
  for (const vehicleType of ['HTTP', 'Http', 'Inline', 'Compatible']) {
    const original = provider(englishExample, { vehicleType })
    assert.equal(withFileSubscriptionInfo(original), original)
  }
  const native = provider(englishExample, { subscriptionInfo: { Download: 12, Total: 100, Expire: 1 } })
  assert.equal(withFileSubscriptionInfo(native), native)
  assert.equal(withFileSubscriptionInfo(provider(englishExample, { subscriptionInfo: { Download: 0, Upload: 0, Total: 0, Expire: 0 } })).subscriptionInfo.Total, 100 * gib)
})

test('incomplete, ambiguous or invalid snapshots do not produce misleading information', () => {
  for (const names of [
    [],
    [englishExample[0]],
    [englishExample[1]],
    [...englishExample, 'Traffic: 1 GB | 2 GB'],
    [...englishExample, 'Expire: 2031-01-01'],
    [englishExample[0], 'Expire: 2030-02-30'],
    [englishExample[0], 'Expire: 2030-13-01'],
    [englishExample[0], chineseExample[1]],
    ['Traffic: 1 GB | 0 GB', englishExample[1]],
    ['Traffic: 999999999999999999 TB | 100 GB', englishExample[1]],
    ['Ordinary Traffic: 12.5 GB | 100 GB', englishExample[1]],
    ['Traffic: 12.5 GB | 100 GB extra', englishExample[1]],
  ]) {
    const original = provider(names)
    assert.equal(withFileSubscriptionInfo(original), original)
  }
})

test('zero usage and exceeded quota preserve the original display calculations', () => {
  assert.equal(withFileSubscriptionInfo(provider(['Traffic: 0 GB | 1 TB', englishExample[1]])).subscriptionInfo.Download, 0)
  assert.equal(withFileSubscriptionInfo(provider(['Traffic: 2 GB | 1 GB', englishExample[1]])).subscriptionInfo.Download, 2 * gib)
})
