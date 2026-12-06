const branches: Record<string, string> = {
  all: 'gh-pages',
  cdn: 'gh-pages-cdn-fonts',
  firasans: 'gh-pages-firasans-only',
  misans: 'gh-pages-misans-only',
  pingfang: 'gh-pages-pingfang-only',
  sarasa: 'gh-pages-sarasa-only',
  none: 'gh-pages-no-fonts',
}

export const dashboardUpdateUrl = (font: string): string => {
  const branch = Object.hasOwn(branches, font) ? branches[font] : undefined
  if (!branch) throw new Error('Unknown dashboard font variant')
  return `https://raw.githubusercontent.com/lylxoooooo/zashboard/${branch}/version.json`
}

const validCommit = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{40}$/i.test(value)

export const isDashboardUpdateAvailable = (
  manifest: unknown,
  currentCommit: string,
  font: string,
): boolean => {
  if (!validCommit(currentCommit) || !manifest || typeof manifest !== 'object') return false
  const { commit, font: publishedFont } = manifest as { commit?: unknown; font?: unknown }
  return (
    publishedFont === font &&
    validCommit(commit) &&
    commit.toLowerCase() !== currentCommit.toLowerCase()
  )
}
