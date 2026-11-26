import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MiniOrbit } from '../components/landing/Drawings'
import Hero from '../components/landing/Hero'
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

/* -------------------------------------------------------------------------- content */

const NAV = [['how', 'How it works'], ['features', 'What you get'], ['limits', 'Honest limits']]

const AUDIENCES = [
  ['Restaurants', 'How many covers fit? Where is there room for another table?'],
  ['Property managers', 'Record what is in a unit, and its size, the day a tenant moves out.'],
  ['Agents', 'A floor plan and a 3D walkthrough from one phone video.'],
  ['Designers', 'Measure a space and try layouts before you carry any furniture.'],
]

const STEPS = [
  { n: '01', title: 'Film the room', text: 'Walk slowly around the edge with your phone, 30 to 60 seconds. No special app, no special camera. Photos of the place work too.' },
  { n: '02', title: 'Upload it', text: 'Drop the video in. The analysis runs in the background and you can watch each stage tick off.' },
  { n: '03', title: 'Explore the twin', text: 'Fly through a 3D model, read the floor plan, check the counts and ask the assistant questions in plain English.' },
]

const FEATURES = [
  { tab: 'Floor plan', title: 'A plan drawn from the real room', text: 'Furniture is placed on the floor in real-world units, grouped into zones of things that sit together, with the path you walked drawn as a dotted line.' },
  { tab: 'Objects', title: 'Every chair, accounted for', text: 'Each object is merged across video frames, so one chair seen from two angles is still one chair. Click any count to fly to it in 3D.' },
  { tab: 'Assistant', title: 'Ask it in plain English', text: 'Seats, free space, "where is the TV?", layout ideas. It works offline out of the box, or with Gemini, Claude or a free local model you choose.' },
  { tab: 'Analytics', title: 'Real sizes, then a PDF', text: 'Room size, ceiling height and free floor space are estimated for you. Enter one tape-measured side to correct them, then export the lot as a PDF.' },
]

const LIMITS = [
  ['No built-in scale', 'A video does not know how big the room is, so sizes assume the phone was held at about 1.4 m. Typical error is tens of percent until you enter a measurement.'],
  ['Two-frame rule', 'An object has to be seen in at least two frames to count. Hidden or look-alike pieces can still be missed or merged.'],
  ['3D takes a while', 'The photorealistic model trains on your graphics card and can take 10 to 20 minutes. Counts and the floor plan are ready first.'],
  ['Doors and windows are optional', 'They are only found if the optional open-vocabulary model is installed.'],
]

/* -------------------------------------------------------------------------- page */

export default function Landing() {
  const token = useAuthStore((s) => s.token)
  const primary = token ? '/dashboard' : '/signup'

  return (
    <div className="min-h-screen">
      {/* ------------------------------------------------------------ header */}
      <header className="sticky top-0 z-40 border-b border-rule-strong bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo to="/" />
          <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
            {NAV.map(([id, label]) => (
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
        <Hero />

        {/* ------------------------------------------------------------ audience strip */}
        <section aria-label="Who it is for" className="mt-6 border-y border-ink bg-ink text-paper">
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
              Five tabs, one scan. Counts, sizes, a plan and a model stay tied together.
            </SectionHead>
          </Reveal>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            <Reveal className="lg:row-span-2">
              <article className="relative flex h-full flex-col overflow-hidden rounded-[3px] border border-ink bg-viewport p-6 text-paper">
                <Corners className="text-paper/30" />
                <p className="label !text-flag">3D viewer</p>
                <h3 className="mt-2 text-3xl font-semibold">Walk through it again, from your browser</h3>
                <p className="mt-3 text-[#b8c7d3]">
                  A photorealistic model of the room. Orbit and zoom, measure between two points, and replay the path you filmed as a guided walkthrough.
                </p>
                <div className="mt-auto pt-8"><MiniOrbit /></div>
              </article>
            </Reveal>

            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 2) * 100}>
                <article className="sheet flex h-full flex-col p-6">
                  <p className="label !text-flag-ink">{f.tab}</p>
                  <h3 className="mt-2 text-2xl font-semibold">{f.title}</h3>
                  <p className="mt-2 text-graphite">{f.text}</p>
                  <p className="label mt-auto border-t border-dashed border-rule-strong pt-4 !text-[10px]">In the app · {f.tab} tab</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------ honesty */}
        <section id="limits" className="mx-auto max-w-6xl scroll-mt-14 px-4 pb-24 sm:px-6">
          <Reveal>
            <div className="sheet p-8 sm:p-10">
              <Corners className="text-ink/40" />
              <div className="grid gap-10 lg:grid-cols-[1fr_1.25fr]">
                <div className="flex flex-col justify-between gap-8">
                  <div>
                    <p className="label !text-flag-ink">Honest limits</p>
                    <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">Estimates, not a survey</h2>
                    <p className="mt-4 max-w-md text-lg text-graphite">
                      A phone video is a great way to get a quick read on a space, and an imperfect way to measure it. Here is what to expect.
                    </p>
                  </div>
                  <div className="border border-ink bg-white">
                    <p className="label border-b border-ink px-4 py-2.5 !text-flag-ink">Fix the scale in ten seconds · example</p>
                    <div className="grid grid-cols-2">
                      <div className="px-4 py-3.5">
                        <p className="label !text-[10px]">Before</p>
                        <p className="figure mt-1 text-xl">~ 4.2 × 3.6 m</p>
                        <p className="mt-1 text-[13px] text-graphite">Estimated from camera height</p>
                      </div>
                      <div className="border-l border-ink px-4 py-3.5">
                        <p className="label !text-[10px]">After one tape measurement</p>
                        <p className="figure mt-1 text-xl">4.6 × 3.9 m</p>
                        <p className="mt-1 text-[13px] text-graphite">Every size is scaled to match</p>
                      </div>
                    </div>
                  </div>
                </div>

                <ol className="divide-y divide-dashed divide-rule-strong border-y border-dashed border-rule-strong">
                  {LIMITS.map(([title, text], i) => (
                    <li key={title} className="flex gap-4 py-4">
                      <span className="figure flex h-7 w-7 shrink-0 items-center justify-center border border-ink bg-white text-[13px]">{i + 1}</span>
                      <div>
                        <h3 className="text-xl font-semibold">{title}</h3>
                        <p className="mt-1 text-[15px] text-graphite">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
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
                <Link to={primary} className="btn btn-flag px-6 py-3.5 text-[15px]">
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
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <Logo to="/" />
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="label transition hover:text-ink">{label}</a>
            ))}
            {token ? (
              <Link to="/dashboard" className="label !text-ink hover:!text-flag-ink">Your scans</Link>
            ) : (
              <>
                <Link to="/login" className="label !text-ink hover:!text-flag-ink">Sign in</Link>
                <Link to="/signup" className="label !text-ink hover:!text-flag-ink">Create account</Link>
              </>
            )}
          </nav>
        </div>
      </footer>
    </div>
  )
}
