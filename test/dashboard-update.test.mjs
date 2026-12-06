import assert from 'node:assert/strict'
import test from 'node:test'
import { dashboardUpdateUrl, isDashboardUpdateAvailable } from '../src/helper/dashboard-update.ts'

const current = 'a'.repeat(40)
const next = 'b'.repeat(40)

test('all seven variants use their own published manifest in the fork', () => {
  const variants = {
    all: 'gh-pages',
    cdn: 'gh-pages-cdn-fonts',
    firasans: 'gh-pages-firasans-only',
    misans: 'gh-pages-misans-only',
    pingfang: 'gh-pages-pingfang-only',
    sarasa: 'gh-pages-sarasa-only',
    none: 'gh-pages-no-fonts',
  }
  for (const [font, branch] of Object.entries(variants)) {
    assert.equal(dashboardUpdateUrl(font), `https://raw.githubusercontent.com/lylxoooooo/zashboard/${branch}/version.json`)
  }
  assert.throws(() => dashboardUpdateUrl('unknown'))
  assert.throws(() => dashboardUpdateUrl('constructor'))
})

test('only a valid different published build of the same variant triggers an update', () => {
  assert.equal(isDashboardUpdateAvailable({ commit: next, font: 'all' }, current, 'all'), true)
  assert.equal(isDashboardUpdateAvailable({ commit: current, font: 'all' }, current, 'all'), false)
  assert.equal(isDashboardUpdateAvailable({ commit: current.toUpperCase(), font: 'all' }, current, 'all'), false)
  assert.equal(isDashboardUpdateAvailable({ commit: next, font: 'cdn' }, current, 'all'), false)
  assert.equal(isDashboardUpdateAvailable({ commit: 'invalid', font: 'all' }, current, 'all'), false)
  assert.equal(isDashboardUpdateAvailable({ commit: next, font: 'all' }, '', 'all'), false)
  for (const bad of [null, undefined, {}, 'not-json', 0, []]) {
    assert.equal(isDashboardUpdateAvailable(bad, current, 'all'), false)
  }
})
