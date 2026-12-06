import assert from 'node:assert/strict'
import test from 'node:test'
import { createI18n } from 'vue-i18n'

// GHSA-mp7h-j8pr-w35w: upstream fixed reserved locale keys in 11.4.14.
// Verify the installed version rather than relying solely on advisory metadata.
test('locale message and format setters reject inherited object keys', () => {
  const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: { hello: 'Hello' } } })
  const c = i18n.global
  const marker = 'zashboardLocaleSecurityCheck'
  const originalPrototype = Object.getPrototypeOf({})
  for (const locale of ['__proto__', 'constructor', 'toString']) {
    for (const method of [
      'mergeLocaleMessage', 'setLocaleMessage',
      'mergeDateTimeFormat', 'setDateTimeFormat',
      'mergeNumberFormat', 'setNumberFormat',
    ]) {
      c[method](locale, { [marker]: 'test' })
      assert.equal(Object.hasOwn(Object.prototype, marker), false)
      assert.equal(Object.hasOwn(Object, marker), false)
      assert.equal(Object.hasOwn(Object.prototype.toString, marker), false)
      assert.equal(Object.getPrototypeOf({}), originalPrototype)
      assert.equal(c.availableLocales.includes(locale), false)
      assert.equal(Object.hasOwn(c.messages.value, locale), false)
      assert.equal(Object.hasOwn(c.datetimeFormats.value, locale), false)
      assert.equal(Object.hasOwn(c.numberFormats.value, locale), false)
    }
  }
  c.mergeLocaleMessage('en', { normal: 'Works' })
  assert.equal(c.t('hello'), 'Hello')
  assert.equal(c.t('normal'), 'Works')
})
