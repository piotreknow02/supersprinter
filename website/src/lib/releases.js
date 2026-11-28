// GitHub Releases helpers for the download page.
// Network and platform work lives here so App.jsx stays presentational.

export const RELEASES_URL = 'https://github.com/piotreknow02/supersprinter/releases'

const RELEASES_API = 'https://api.github.com/repos/piotreknow02/supersprinter/releases?per_page=30'

export async function detectPlatform() {
  const uaData = navigator.userAgentData
  if (uaData) {
    const os = normalizeOs(uaData.platform)
    if (os) {
      let arch = os === 'macOS' ? 'arm64' : 'x64'
      try {
        const { architecture } = await uaData.getHighEntropyValues(['architecture'])
        arch = architecture === 'arm' ? 'arm64' : 'x64'
      } catch {
        // Unsupported — keep the default for this OS.
      }
      return { os, arch }
    }
  }

  const ua = navigator.userAgent || ''
  const os = /Macintosh|Mac OS X|MacIntel/.test(ua)
    ? 'macOS'
    : /Windows NT|Win64|Win32/.test(ua)
      ? 'Windows'
      : /Linux|X11/.test(ua)
        ? 'Linux'
        : null
  if (!os) return null
  return { os, arch: os === 'macOS' ? 'arm64' : 'x64' }
}

function normalizeOs(platform) {
  return platform === 'Windows' || platform === 'macOS' || platform === 'Linux' ? platform : null
}

export async function fetchReleases() {
  const res = await fetch(RELEASES_API)
  if (!res.ok) throw new Error(`GitHub API responded ${res.status}`)
  const body = await res.json()
  if (!Array.isArray(body)) throw new Error('malformed releases response')
  for (const release of body) {
    if (!Array.isArray(release.assets)) throw new Error('malformed release asset list')
  }
  return body
}

// Maps detected arch (x64/arm64) to the arch token used in release asset names.
function assetArch(platform) {
  if (platform.os === 'Windows') return platform.arch === 'arm64' ? 'arm64' : 'x64'
  if (platform.os === 'macOS') return platform.arch === 'arm64' ? 'arm64' : 'x86_64'
  return platform.arch === 'arm64' ? 'aarch64' : 'x86_64'
}

function primaryExt(os) {
  return os === 'Windows' ? 'msi' : os === 'macOS' ? 'dmg' : 'AppImage'
}

// Picks the primary (GUI) asset for the detected platform within a single release.
export function primaryAsset(release, platform) {
  if (!release || release.draft || !platform) return null
  const ext = primaryExt(platform.os)
  const arch = assetArch(platform)
  const osName = platform.os.toLowerCase()
  const exact = new RegExp(`^supersprinter-v[0-9].+-${osName}-${arch}\\.${ext}$`)

  const exactMatch = release.assets.find((a) => exact.test(a.name))
  if (exactMatch) return exactMatch

  // Fall back to any asset of the same OS (any arch, primary ext).
  const any = new RegExp(`^supersprinter-v[0-9].+-${osName}-[^.]+\\.${ext}$`)
  const candidates = release.assets.filter((a) => any.test(a.name))
  const preferred = candidates.find((a) => /x64|x86_64/.test(a.name)) ?? candidates[0]
  return preferred ?? null
}

// Formats an asset as e.g. "Windows · x64 · MSI installer" or "CLI · macOS · x86_64 · .zip".
export function assetLabel(asset) {
  const isCli = asset.name.startsWith('supersprinter-cli-v')
  const prefix = isCli ? 'supersprinter-cli-v' : 'supersprinter-v'
  const rest = asset.name.slice(prefix.length)

  let ext
  if (rest.endsWith('.tar.gz')) ext = '.tar.gz'
  else ext = rest.slice(rest.lastIndexOf('.'))
  const head = rest.slice(0, rest.length - ext.length)

  const match = head.match(/^([0-9].+?)-(linux|windows|macos)-(.+)$/)
  if (!match) return asset.name
  const [, , os, arch] = match

  const extLabel = {
    '.msi': 'MSI installer',
    '.dmg': 'DMG (macOS app)',
    '.AppImage': 'AppImage',
    '.deb': '.deb (Debian/Ubuntu)',
    '.rpm': '.rpm (Fedora/RHEL)',
    '.tar.gz': '.tar.gz',
    '.zip': '.zip',
  }[ext] ?? ext

  const osLabel = os === 'macos' ? 'macOS' : os === 'windows' ? 'Windows' : 'Linux'
  return `${isCli ? 'CLI · ' : ''}${osLabel} · ${arch} · ${extLabel}`
}

// Extension of a release asset name, e.g. "AppImage", "msi", "dmg", "tar.gz".
export function assetExt(name) {
  if (name.endsWith('.tar.gz')) return 'tar.gz'
  return name.slice(name.lastIndexOf('.') + 1)
}

export function releaseDate(release) {
  const d = new Date(release.published_at)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function platformLabel(platform) {
  return platform ? `${platform.os} ${platform.arch}` : null
}
