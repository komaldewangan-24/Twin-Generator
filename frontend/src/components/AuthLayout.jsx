import { Link } from 'react-router-dom'
import { Corners, Logo } from './ui'
import RoomWireframe from './RoomWireframe'

const POINTS = [
  'Upload a walkthrough video from your phone',
  'See every chair, table and couch counted and placed on a plan',
  'Ask questions in plain English: capacity, free space, layout',
]

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-viewport p-10 text-paper lg:flex">
        <Corners className="text-paper/30" />
        <Logo to="/" dark />
        <div>
          <div className="relative">
            <RoomWireframe />
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
              <div className="h-full animate-scan border-t-2 border-flag/80 shadow-[0_-6px_14px_-4px_rgb(255_90_31/0.6)]" />
            </div>
          </div>
          <h2 className="mt-4 max-w-md text-4xl font-semibold leading-[1.05]">
            Scan a room.<br />Count what's in it.
          </h2>
          <ul className="mt-6 max-w-md space-y-2.5 text-[15px] text-[#b8c7d3]">
            {POINTS.map((p) => (
              <li key={p} className="flex gap-3">
                <span className="mt-[9px] h-px w-4 shrink-0 bg-flag" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="label !text-[#6f8394]">For restaurants, property managers, agents and designers</p>
      </aside>

      <main className="relative flex items-center justify-center px-5 py-12">
        <Link to="/" className="label absolute right-5 top-5 inline-flex items-center gap-1.5 transition hover:text-ink sm:right-8 sm:top-7">
          <span aria-hidden>←</span> Back to home
        </Link>
        <div className="rise w-full max-w-[400px]">
          <div className="mb-10 lg:hidden"><Logo to="/" /></div>
          <div className="sheet p-7 sm:p-8">
            <Corners className="text-ink/30" />
            <p className="label !text-flag-ink">Digital Twin Generator</p>
            <h1 className="mt-2 text-[34px] font-semibold">{title}</h1>
            <p className="mt-1.5 text-graphite">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
          <p className="mt-6 text-sm text-graphite">{footer}</p>
        </div>
      </main>
    </div>
  )
}
