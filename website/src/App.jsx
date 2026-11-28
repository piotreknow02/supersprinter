import { useEffect, useState } from 'react'
import './App.css'
import {
  assetExt,
  assetLabel,
  detectPlatform,
  fetchReleases,
  primaryAsset,
  platformLabel,
  releaseDate,
  RELEASES_URL,
} from './lib/releases.js'

const REPO_URL = 'https://github.com/piotreknow02/supersprinter'

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="./">
        <img className="brand-icon" src="./favicon.svg" alt="" />
        <span className="brand-name">Supersprinter</span>
      </a>
      <nav className="site-nav">
        <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
        <span className="nav-sep" aria-hidden="true">·</span>
        <span className="nav-licence">GPL-3.0</span>
      </nav>
    </header>
  )
}

function Hero({ latest }) {
  return (
    <section className="hero">
      <h1>Speed-read your books with RSVP</h1>
      <p className="lede">
        Supersprinter is a cross-platform RSVP speed reader. It shows a plain-text book one word at a
        time, with the word's pivot letter always in place, so your eyes never have to jump around
        the page.
      </p>
      <a className="cta" href="#downloads">Download for your platform →</a>
      {latest && <p className="latest-line">Latest: <strong>{latest.tag_name}</strong></p>}
    </section>
  )
}

function Explain() {
  return (
    <section className="section" id="about">
      <h2>Why Supersprinter?</h2>
      <p>
        Reading by eye is slow. Your eye moves across each line, re-orients itself at the next, and
        the time and effort of that movement — not the actual reading — takes most of the time.
      </p>
      <p>
        RSVP — rapid serial visual presentation — removes the movement. The text is shown one word at
        a time at a fixed position, so your eye only ever has to absorb a single word at a time, at a
        fixed spot.
      </p>
      <p>
        Supersprinter does this for you, for any <code>.txt</code> book: a terminal reader and a
        desktop app (Linux, Windows, macOS), a fixed pivot (ORP) letter per word, natural-speed
        pacing that slows down at commas and sentence ends, a theme you can own, and an MP4 export for
        sharing a reading.
      </p>
      <div className="feature-row">
        <div className="feature">
          <h3>Terminal reader</h3>
          <p>
            <code>supersprinter-cli book.txt 300</code> — runs anywhere, no GUI.
          </p>
        </div>
        <div className="feature">
          <h3>Desktop app</h3>
          <p>Launcher + reader window, play/pause, slider, MP4 export.</p>
        </div>
        <div className="feature">
          <h3>MP4 renderer</h3>
          <p>1280×720, 24 fps, any ffmpeg encoder.</p>
        </div>
      </div>
    </section>
  )
}

const SLIDES = [
  {
    src: './screenshots/gui-launcher.png',
    alt: 'Supersprinter desktop launcher window',
    caption: 'Desktop launcher — pick a book, pick a speed, run.',
  },
  {
    src: './screenshots/gui-reader.png',
    alt: 'Supersprinter desktop reader window',
    caption: 'Desktop reader — one word at a time, pivot letter fixed.',
  },
  {
    src: './screenshots/cli.png',
    alt: 'Supersprinter terminal reader',
    caption: 'Terminal reader — same speed, zero GUI.',
  },
]

function Screenshots() {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]
  const go = (dir) => setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length)

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') go(-1)
    else if (e.key === 'ArrowRight') go(1)
  }

  return (
    <section className="section" id="screenshots">
      <h2>Screenshots &amp; features</h2>
      <div
        className="carousel"
        role="region"
        aria-label="Screenshots"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <div className="carousel-stage">
          <img
            key={slide.src}
            className="carousel-img"
            src={slide.src}
            alt={slide.alt}
          />
          <button
            type="button"
            className="carousel-btn carousel-btn-prev"
            aria-label="Previous screenshot"
            onClick={() => go(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="carousel-btn carousel-btn-next"
            aria-label="Next screenshot"
            onClick={() => go(1)}
          >
            ›
          </button>
        </div>
        <div className="carousel-bar">
          <p className="carousel-caption">{slide.caption}</p>
          <div className="carousel-dots" role="tablist" aria-label="Choose screenshot">
            {SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                className={`carousel-dot${i === index ? ' active' : ''}`}
                role="tab"
                aria-selected={i === index}
                aria-label={`Screenshot ${i + 1} of ${SLIDES.length}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>
      </div>
      <h3 className="how-to-title">How to use</h3>
      <ol className="how-to">
        <li>Install the latest build for your platform (see Downloads below).</li>
        <li>
          Point it at a plain-text book: in the desktop app, Browse… to your <code>.txt</code> file and
          pick a speed (10–600 wpm on the slider, or 1–4000 with the numeric input), then Run.
        </li>
        <li>Read: Space play/pause, ←/→ step word by word, +/− speed ±25 wpm, q quit.</li>
        <li>
          Or render an MP4: <code>supersprinter-cli render book.txt out.mp4 300</code> — or the{' '}
          <strong>export mp4</strong> button in the reader window.
        </li>
      </ol>
    </section>
  )
}

function Downloads({ status, platform, releases }) {
  if (status === 'loading') {
    return (
      <section className="section" id="downloads">
        <div className="downloads-card">
          <h2>Download</h2>
          <p className="muted">Detecting your platform…</p>
        </div>
      </section>
    )
  }

  if (status === 'error' || !releases) {
    return (
      <section className="section" id="downloads">
        <div className="downloads-card">
          <h2>Download</h2>
          <p className="muted">Latest release not available right now</p>
          <a className="cta cta-fallback" href={RELEASES_URL} target="_blank" rel="noreferrer">
            Browse all releases
          </a>
        </div>
      </section>
    )
  }

  const usable = releases.filter((r) => !r.draft)
  const latest = usable.find((r) => !r.prerelease) ?? usable[0] ?? null
  const platformName = platformLabel(platform)
  const asset = latest && platform ? primaryAsset(latest, platform) : null

  return (
    <section className="section" id="downloads">
      <div className="downloads-card">
        <h2>Download</h2>
        {latest && (
          <p className="latest-info">
            Latest release: <strong>{latest.tag_name}</strong>
            {releaseDate(latest) && <span className="muted"> · {releaseDate(latest)}</span>}
          </p>
        )}
        {asset ? (
          <>
            <a className="cta cta-download" href={asset.browser_download_url}>
              Download for {platformName} →
            </a>
            <p className="muted small">
              Showing the <code>.{assetExt(asset.name)}</code> for <code>{platform.arch}</code>
              {' '}· wrong architecture? Use “Other platforms and versions” below.
            </p>
            <p className="asset-name">{asset.name}</p>
          </>
        ) : (
          <>
            <p className="muted">
              {platform ? 'No matching asset found for your platform.' : 'Could not detect your platform.'}
            </p>
            <a className="cta cta-fallback" href={RELEASES_URL} target="_blank" rel="noreferrer">
              Browse all releases
            </a>
          </>
        )}
        <details className="other-platforms">
          <summary>Other platforms and versions</summary>
          <div className="release-list">
            {usable.map((release) => (
              <div className="release-group" key={release.id}>
                <p className="release-head">
                  <strong>{release.tag_name}</strong>
                  {releaseDate(release) && <span className="muted">{releaseDate(release)}</span>}
                </p>
                <ul className="asset-grid">
                  {release.assets
                    .filter((a) => !/-checksums\.(md5|sha256)$/.test(a.name))
                    .map((asset) => (
                      <li key={asset.id}>
                        <a href={asset.browser_download_url} target="_blank" rel="noreferrer">
                          {assetLabel(asset)}
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
            {usable.length === 0 && <p className="muted">No releases found.</p>}
            <p className="checksum-note">
              Checksums are in the{' '}
              <a href={RELEASES_URL} target="_blank" rel="noreferrer">
                release assets
              </a>{' '}
              (supersprinter-v&lt;V&gt;-checksums.sha256 / .md5).
            </p>
          </div>
        </details>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <span>Supersprinter</span>
      <span className="nav-sep" aria-hidden="true">·</span>
      <span>GPL-3.0</span>
      <span className="nav-sep" aria-hidden="true">·</span>
      <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub</a>
    </footer>
  )
}

export default function App() {
  const [state, setState] = useState({ status: 'loading', platform: null, releases: null })

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [platform, releases] = await Promise.all([detectPlatform(), fetchReleases()])
        if (!cancelled) setState({ status: 'ready', platform, releases })
      } catch (err) {
        console.error('Failed to load release info:', err)
        if (!cancelled) setState({ status: 'error', platform: null, releases: null })
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const usable = state.releases?.filter((r) => !r.draft) ?? []
  const latest = usable.find((r) => !r.prerelease) ?? usable[0] ?? null

  return (
    <>
      <Header />
      <Hero latest={latest} />
      <Explain />
      <Screenshots />
      <Downloads status={state.status} platform={state.platform} releases={state.releases} />
      <Footer />
    </>
  )
}
