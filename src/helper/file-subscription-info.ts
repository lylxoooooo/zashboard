import type { SubscriptionInfo } from '@/types'

type ProviderWithSubscription = {
  vehicleType: string
  proxies: readonly { name: string }[]
  subscriptionInfo?: SubscriptionInfo
}

// The existing display uses binary units. These two providers report combined usage,
// not separate upload/download counters. Require a complete, unambiguous snapshot.
const trafficPattern =
  /^(?:F-|I-)?(Traffic|当前流量|當前流量)\s*[:：]\s*(\d+(?:\.\d+)?)\s*(B|[KMGT]I?B|[KMGT])\s*([|/])\s*(\d+(?:\.\d+)?)\s*(B|[KMGT]I?B|[KMGT])$/i
const expiryPattern =
  /^(?:F-|I-)?(Expire|到期时间|到期時間)\s*[:：]\s*(\d{4})-(\d{2})-(\d{2})$/i

const toBytes = (amount: string, unit: string): number | undefined => {
  const power = 'BKMGT'.indexOf(unit.toUpperCase()[0] ?? '')
  const value = Math.round(Number(amount) * 1024 ** power)
  return power >= 0 && Number.isSafeInteger(value) && value >= 0 ? value : undefined
}

const toExpiry = (year: string, month: string, day: string): number | undefined => {
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  // Date-only snapshots are rendered in the browser's local calendar by the original UI.
  const date = new Date(y, m - 1, d)
  const seconds = date.getTime() / 1000
  return y >= 1970 &&
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d &&
    Number.isSafeInteger(seconds) &&
    seconds > 0
    ? seconds
    : undefined
}

export const withFileSubscriptionInfo = <T extends ProviderWithSubscription>(provider: T): T => {
  if (provider.vehicleType !== 'File') return provider

  const native = provider.subscriptionInfo
  if (native && [native.Download, native.Upload, native.Total, native.Expire].some((value) => Number.isFinite(value) && (value ?? 0) > 0)) {
    return provider
  }

  const names = provider.proxies.map(({ name }) => name.trim())
  const traffic = names.map((name) => trafficPattern.exec(name)).filter((match) => match !== null)
  const expiry = names.map((name) => expiryPattern.exec(name)).filter((match) => match !== null)
  if (traffic.length !== 1 || expiry.length !== 1) return provider

  const [, trafficLabel, usedAmount, usedUnit, separator, totalAmount, totalUnit] = traffic[0]!
  const [, expiryLabel, year, month, day] = expiry[0]!
  const english = trafficLabel.toLowerCase() === 'traffic'
  if (english !== (expiryLabel.toLowerCase() === 'expire') || separator !== (english ? '|' : '/')) return provider

  const used = toBytes(usedAmount, usedUnit)
  const total = toBytes(totalAmount, totalUnit)
  const expire = toExpiry(year, month, day)
  if (used === undefined || total === undefined || total === 0 || expire === undefined) return provider

  return {
    ...provider,
    subscriptionInfo: { Download: used, Upload: 0, Total: total, Expire: expire },
  }
}
