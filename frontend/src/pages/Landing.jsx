import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import RoomWireframe from '../components/RoomWireframe'
import { Corners, Logo } from '../components/ui'
import { useAuthStore } from '../stores/authStore'

/* -------------------------------------------------------------------------- helpers */

/** Fades a block in the first time it scrolls into view. Visible by default if IntersectionObserver is missing. */
function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (seen || !ref.current) return undefined
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [seen])
  return (
    <div
      ref={ref}
      className={`transition duration-700 ease-out ${seen ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function SectionHead({ label, title, children }) {
  return (
    <div className="max-w-2xl">
      <p className="label !text-flag-ink">{label}</p>
      <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-lg text-graphite">{children}</p>}
    </div>
  )
}

/* -------------------------------------------------------------------------- small drawings */

function MiniPlan() {
  return (
    <svg viewBox="0 0 320 210" role="img" aria-label="Floor plan with a table, four chairs, a sofa and the path the phone walked" className="w-full">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* grid */}
        <g stroke="#dde4e9" strokeWidth="1">
          {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={20 + i * 35} y1="16" x2={20 + i * 35} y2="176" />)}
          {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1="20" y1={16 + i * 40} x2="300" y2={16 + i * 40} />)}
        </g>
        {/* walls, with a gap for the window and the door */}
        <path d="M20 176V16H110M170 16H300V176H72M32 176H20" stroke="#0e1b26" strokeWidth="3" />
        <path d="M110 16H170" stroke="#1d55b8" strokeWidth="3" strokeDasharray="2 4" />
        <path d="M32 176A40 40 0 0 1 72 136" stroke="#a3afb9" strokeWidth="1.2" />
        {/* zone */}
        <rect x="86" y="62" width="128" height="90" rx="2" stroke="#1d55b8" strokeWidth="1.2" strokeDasharray="5 4" />
        {/* table + chairs */}
        <rect x="118" y="90" width="66" height="34" fill="#fff" stroke="#0e1b26" strokeWidth="1.6" />
        {[[126, 72], [160, 72], [126, 130], [160, 130]].map(([x, y]) => (
          <rect key={`${x}${y}`} x={x} y={y} width="18" height="14" fill="#fff" stroke="#0e1b26" strokeWidth="1.4" />
        ))}
        {/* sofa */}
        <rect x="248" y="38" width="42" height="92" fill="#fff" stroke="#0e1b26" strokeWidth="1.6" />
        <rect x="248" y="38" width="10" height="92" fill="#0e1b26" opacity="0.1" />
        {/* the path the phone walked */}
        <path d="M44 150C60 120 70 60 100 52S214 54 232 100 214 160 150 164 70 168 44 150Z" stroke="#ff5a1f" strokeWidth="1.6" strokeDasharray="1 5" />
        <circle cx="44" cy="150" r="4" fill="#ff5a1f" stroke="#0e1b26" strokeWidth="1.2" />
        {/* dimension */}
        <g stroke="#4a5966" strokeWidth="1">
          <path d="M20 192H300M20 187V197M300 187V197" />
        </g>
      </g>
      <text x="160" y="206" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#4a5966">≈ 6.2 m</text>
    </svg>
  )
}

function MiniOrbit() {
  return (
    <svg viewBox="0 0 260 150" role="img" aria-label="A camera orbiting a 3D room" className="w-full">
      <g fill="none" stroke="#2c4152" strokeWidth="1">
        <ellipse cx="130" cy="86" rx="112" ry="34" />
        <ellipse cx="130" cy="86" rx="76" ry="22" />
        <ellipse cx="130" cy="86" rx="40" ry="11" />
      </g>
      <g fill="none" stroke="#e9eef1" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M130 30 190 62v40l-60 24-60-24V62l60-32Z" />
        <path d="M70 62l60 24 60-24M130 86v40" />
      </g>
      <circle cx="130" cy="86" r="4" fill="#ff5a1f" stroke="#0b141c" strokeWidth="1.5" />
      <circle cx="218" cy="70" r="6" fill="#0b141c" stroke="#ff5a1f" strokeWidth="1.6" />
      <path d="M212 72 188 80" stroke="#ff5a1f" strokeWidth="1.2" strokeDasharray="3 3" />
    </svg>
  )
}

const SAMPLE_COUNTS = [
  ['Chairs', 4],
  ['Tables', 1],
  ['Couches', 1],
]

/* -------------------------------------------------------------------------- page */

const STEPS = [
  { n: '01', title: 'Film the room', text: 'Walk slowly around the edge with your phone, 30 to 60 seconds. No special app, no special camera. Photos of the place work too.' },
  { n: '02', title: 'Upload it', text: 'Drop the video in. The analysis runs in the background and you can watch each stage tick off.' },
  { n: '03', title: 'Explore the twin', text: 'Fly through a 3D model, read the floor plan, check the counts and ask the assistant questions in plain English.' },
]

const AUDIENCES = [
  ['Restaurants', 'How many covers fit? Where is there room for another table?'],
  ['Property managers', 'Record what is in a unit, and its size, the day a tenant moves out.'],
  ['Agents', 'A floor plan and a 3D walkthrough from one phone video.'],
  ['Designers', 'Measure a space and try layouts before you carry any furniture.'],
]

export default function Landing() {
  const token = useAuthStore((s) => s.token)

  return (
    <div className="min-h-screen">
      {/* ------------------------------------------------------------ header */}
      <header className="sticky top-0 z-40 border-b border-rule-strong bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo to="/" />
          <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
            {[['how', 'How it works'], ['features', 'What you get'], ['limits', 'Honest limits']].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="label transition hover:text-ink">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {token ? (
              <Link to="/dashboard" className="btn btn-flag py-2">Open your scans</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost py-2">Sign in</Link>
                <Link to="/signup" className="btn btn-flag hidden py-2 sm:inline-flex">Start scanning</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* ------------------------------------------------------------ hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-20">
          <div className="rise">
            <p className="label inline-flex items-center gap-2 rounded-full border border-rule-strong bg-white px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-flag" aria-hidden />
              Phone video in · digital twin out
            </p>
            <h1 className="mt-6 text-[52px] font-semibold leading-[0.95] sm:text-7xl lg:text-[84px]">
              Scan a room.
              <br />
              <span className="relative isolate whitespace-nowrap">
                Count
                <span className="absolute inset-x-[-4px] bottom-[0.08em] -z-10 h-[0.28em] bg-flag" aria-hidden />
              </span>{' '}
              what&rsquo;s in it.
            </h1>
            <p className="mt-7 max-w-xl text-lg text-graphite sm:text-xl">
              Turn a short walkthrough video into a 3D model, a floor plan, a count of every chair, table and couch, and
              an assistant that answers questions about the space.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to={token ? '/dashboard' : '/signup'} className="btn btn-flag px-6 py-3.5 text-[15px]">
                {token ? 'Open your scans' : 'Create your first scan'} <span aria-hidden>→</span>
              </Link>
              {!token && <Link to="/login" className="btn btn-ghost px-6 py-3.5 text-[15px]">Sign in</Link>}
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-3 border-y border-dashed border-rule-strong py-4">
              {[['Input', 'Phone video'], ['Detection', 'Runs on CPU'], ['Output', 'Plan, 3D, PDF']].map(([k, v]) => (
                <div key={k}>
                  <dt className="label !text-[10px]">{k}</dt>
                  <dd className="figure mt-1 text-[13px] sm:text-sm">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* instrument panel */}
          <div className="rise relative" style={{ animationDelay: '120ms' }}>
            <div className="relative overflow-hidden rounded-[3px] border border-ink bg-viewport p-5 shadow-[10px_10px_0_var(--color-ink)] sm:p-7">
              <Corners className="text-paper/40" />
              <div className="flex items-center justify-between">
                <span className="label !text-[#9db0be]">Sample scan · living room</span>
                <span className="label flex items-center gap-1.5 !text-flag">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flag" aria-hidden />
                  Live
                </span>
              </div>
              <div className="relative mt-3">
                <RoomWireframe />
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
                  <div className="h-full animate-scan border-t-2 border-flag/80 shadow-[0_-6px_14px_-4px_rgb(255_90_31/0.6)]" />
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-4 border-t border-viewport-line pt-4">
                {[['Objects', '6'], ['Zones', '1'], ['Seats', '7'], ['Size', '4.2×3.6 m']].map(([k, v]) => (
                  <div key={k}>
                    <dt className="label !text-[10px] !text-[#7e92a2]">{k}</dt>
                    <dd className="figure mt-1 whitespace-nowrap text-sm text-paper sm:text-base">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="label mt-5 text-right !text-[10px]">Illustration. Your scan uses your own room.</p>
          </div>
        </section>

        {/* ------------------------------------------------------------ audience strip */}
        <section aria-label="Who it is for" className="border-y border-ink bg-ink text-paper">
          <div className="mx-auto grid max-w-6xl gap-px px-4 sm:px-6 md:grid-cols-4">
            {AUDIENCES.map(([who, line], i) => (
              <div key={who} className={`py-7 md:px-6 ${i === 0 ? 'md:pl-0' : 'md:border-l md:border-viewport-line'} ${i ? 'border-t border-viewport-line md:border-t-0' : ''}`}>
                <p className="label !text-flag">{who}</p>
                <p className="mt-2 text-[15px] text-[#b8c7d3]">{line}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------ how it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-14 px-4 py-24 sm:px-6">
          <Reveal>
            <SectionHead label="How it works" title="From a walk-through to a working model in three steps">
              You do the filming. The app does the surveying.
            </SectionHead>
          </Reveal>
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 120} className="h-full">
                  <div className="sheet flex h-full flex-col p-6">
                    <Corners className="text-ink/30" />
                    <span className="figure text-5xl text-flag">{s.n}</span>
                    <h3 className="mt-5 text-2xl font-semibold">{s.title}</h3>
                    <p className="mt-2 text-graphite">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {/* ------------------------------------------------------------ features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-14 px-4 pb-24 sm:px-6">
          <Reveal>
            <SectionHead label="What you get" title="Everything the video can tell you, on one sheet">
              Counts, sizes, a plan and a model, kept together and tied to the same scan.
            </SectionHead>
          </Reveal>

          <div className="mt-14 grid gap-5 lg:grid-cols-6">
            {/* 3D */}
            <Reveal className="lg:col-span-3">
              <article className="relative h-full overflow-hidden rounded-[3px] border border-ink bg-viewport p-6 text-paper">
                <Corners className="text-paper/30" />
                <p className="label !text-flag">3D twin</p>
                <h3 className="mt-2 text-3xl font-semibold">Walk through it again, from your browser</h3>
                <p className="mt-3 max-w-md text-[#b8c7d3]">
                  A photorealistic model of the room. Orbit, zoom, replay the path you filmed, and jump straight to any
                  object that was found.
                </p>
                <div className="mx-auto mt-4 max-w-xs"><MiniOrbit /></div>
              </article>
            </Reveal>

            {/* floor plan */}
            <Reveal delay={100} className="lg:col-span-3">
              <article className="sheet h-full p-6">
                <p className="label !text-flag-ink">Floor plan</p>
                <h3 className="mt-2 text-3xl font-semibold">A plan drawn from the real room</h3>
                <p className="mt-3 max-w-md text-graphite">
                  Furniture placed on the floor, zones of things that sit together, and the dotted line where you walked.
                </p>
                <div className="mt-4 rounded-[3px] border border-rule bg-white p-3"><MiniPlan /></div>
              </article>
            </Reveal>

            {/* counts */}
            <Reveal className="lg:col-span-2">
              <article className="sheet h-full p-6">
                <p className="label !text-flag-ink">Counts</p>
                <h3 className="mt-2 text-2xl font-semibold">Every chair, accounted for</h3>
                <p className="mt-2 text-graphite">Each object is merged across frames, so one chair seen twice is still one chair.</p>
                <ul className="mt-5 space-y-3">
                  {SAMPLE_COUNTS.map(([name, n], i) => (
                    <li key={name} className="flex items-center gap-3">
                      <span className="label w-16 shrink-0 !text-[10px]">{name}</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#dde4e9]" aria-hidden>
                        <span className={`block h-full ${i === 0 ? 'bg-flag' : 'bg-ink'}`} style={{ width: `${(n / 4) * 100}%` }} />
                      </span>
                      <span className="figure w-4 text-right text-lg">{n}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>

            {/* assistant */}
            <Reveal delay={100} className="lg:col-span-2">
              <article className="sheet h-full p-6">
                <p className="label !text-flag-ink">Assistant</p>
                <h3 className="mt-2 text-2xl font-semibold">Ask it, in plain English</h3>
                <div className="mt-5 space-y-3 text-[14px]">
                  <div className="flex justify-end"><p className="rounded-[3px] bg-ink px-3.5 py-2 text-paper">How many people can sit here?</p></div>
                  <div className="border-l-[3px] border-flag bg-white px-3.5 py-2 shadow-[0_1px_0_rgb(14_27_38/0.06)]">
                    About 7 seats: 4 chairs at the table and a 3-seat couch. Counts are estimates.
                  </div>
                  <div className="flex justify-end"><p className="rounded-[3px] bg-ink px-3.5 py-2 text-paper">Where is the sofa?</p></div>
                  <div className="border-l-[3px] border-flag bg-white px-3.5 py-2 shadow-[0_1px_0_rgb(14_27_38/0.06)]">
                    By the right-hand wall. I&rsquo;ve marked it in the 3D view.
                    <span className="mt-2 block"><span className="btn btn-ink !px-3 !py-1.5 !text-[12px]">Show in 3D</span></span>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* measure + report */}
            <Reveal delay={200} className="lg:col-span-2">
              <div className="flex h-full flex-col gap-5">
                <article className="sheet flex-1 p-6">
                  <p className="label !text-flag-ink">Real sizes</p>
                  <h3 className="mt-2 text-2xl font-semibold">Room size, ceiling, free floor</h3>
                  <p className="mt-2 text-graphite">Estimated from the video. Enter one tape-measured side to make every size exact.</p>
                </article>
                <article className="sheet flex-1 p-6">
                  <p className="label !text-flag-ink">Report</p>
                  <h3 className="mt-2 text-2xl font-semibold">One-click PDF</h3>
                  <p className="mt-2 text-graphite">Counts, seating and the floor plan, ready to send to a client or a landlord.</p>
                </article>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ------------------------------------------------------------ honesty */}
        <section id="limits" className="mx-auto max-w-6xl scroll-mt-14 px-4 pb-24 sm:px-6">
          <Reveal>
            <div className="sheet grid gap-8 p-8 sm:p-10 lg:grid-cols-[1fr_1.2fr]">
              <Corners className="text-ink/40" />
              <div>
                <p className="label !text-flag-ink">Honest limits</p>
                <h2 className="mt-2 text-4xl font-semibold">Estimates, not a survey</h2>
              </div>
              <ul className="space-y-4 text-[15px]">
                {[
                  'A video has no built-in scale, so sizes assume the phone was held at about 1.4 m. Typical error is tens of percent until you enter a measurement.',
                  'An object has to be seen in at least two frames to count, and hidden or look-alike pieces can still be missed or merged.',
                  'The photorealistic 3D model trains on your graphics card and can take 10 to 20 minutes. Counts and the floor plan are ready first.',
                  'Doors, windows and lights are only found if the optional open-vocabulary model is installed.',
                ].map((t) => (
                  <li key={t} className="flex gap-3 border-l-2 border-rule-strong pl-4 text-graphite">{t}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        {/* ------------------------------------------------------------ call to action */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[3px] border border-ink bg-viewport px-6 py-16 text-center text-paper sm:py-20">
              <Corners className="text-paper/30" />
              <p className="label !text-flag">Ready when you are</p>
              <h2 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold sm:text-6xl">Your first scan is one video away.</h2>
              <p className="mx-auto mt-4 max-w-lg text-[#b8c7d3]">Name a space, upload a walkthrough, and have the answers before the kettle boils twice.</p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link to={token ? '/dashboard' : '/signup'} className="btn btn-flag px-6 py-3.5 text-[15px]">
                  {token ? 'Open your scans' : 'Create an account'} <span aria-hidden>→</span>
                </Link>
                {!token && <Link to="/login" className="btn btn-ghost-dark px-6 py-3.5 text-[15px]">Sign in</Link>}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* ------------------------------------------------------------ footer */}
      <footer className="border-t border-rule-strong">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <Logo to="/" />
          <p className="label !text-[10px]">An MCA major project · Counts and sizes are estimates</p>
        </div>
      </footer>
    </div>
  )
}
