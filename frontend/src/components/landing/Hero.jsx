import { Link } from 'react-router-dom'
import RoomWireframe from '../RoomWireframe'
import { Corners } from '../ui'
import { useAuthStore } from '../../stores/authStore'
import { MiniPlan } from './Drawings'
import { COUNTS } from './data'
import { ScanLine, SignInCard } from './parts'

/* The first screen of the landing page: a ruled "control room" grid where every cell carries content. */

function Cell({ label, children, className = '' }) {
  return (
    <section className={`bg-sheet p-5 ${className}`}>
      {label && <p className="label mb-3 !text-flag-ink">{label}</p>}
      {children}
    </section>
  )
}

function Chat() {
  return (
    <div className="space-y-2.5 text-[13px]" role="img" aria-label="Sample conversation: how many people can sit here? About 7 seats. Where is the sofa? By the right-hand wall.">
      <div className="flex justify-end"><p className="rounded-[3px] bg-ink px-3 py-1.5 text-paper">How many people can sit here?</p></div>
      <div className="border-l-[3px] border-flag bg-white px-3 py-1.5 shadow-[0_1px_0_rgb(14_27_38/0.06)]">About 7 seats: 4 chairs and a 3-seat couch.</div>
      <div className="flex justify-end"><p className="rounded-[3px] bg-ink px-3 py-1.5 text-paper">Where is the sofa?</p></div>
      <div className="border-l-[3px] border-flag bg-white px-3 py-1.5 shadow-[0_1px_0_rgb(14_27_38/0.06)]">
        By the right-hand wall. <span className="font-semibold underline decoration-flag decoration-2 underline-offset-2">Show in 3D</span>
      </div>
    </div>
  )
}

function CountBars() {
  return (
    <ul className="space-y-3">
      {COUNTS.map(([name, n], i) => (
        <li key={name} className="flex items-center gap-3">
          <span className="label w-16 shrink-0 !text-[10px]">{name}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#dde4e9]" aria-hidden>
            <span className={`block h-full ${i === 0 ? 'bg-flag' : 'bg-ink'}`} style={{ width: `${(n / 4) * 100}%` }} />
          </span>
          <span className="figure w-4 text-right text-lg">{n}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Hero() {
  const token = useAuthStore((s) => s.token)
  return (
    <section aria-label="Introduction" className="mx-auto max-w-6xl px-3 py-5 sm:px-5 lg:py-8">
      <div className="grid gap-px border border-ink bg-ink lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-sheet p-7 sm:p-9 lg:col-span-7">
          <div className="rise">
            <p className="label flex items-center gap-3 !text-flag-ink"><span className="h-px w-8 bg-flag" aria-hidden />Digital twins from a phone video</p>
            <h1 className="mt-5 text-[46px] font-semibold leading-[0.97] sm:text-6xl lg:text-[58px]">
              Know your space{' '}
              <span className="relative isolate whitespace-nowrap">
                to the chair.
                <span className="absolute inset-x-[-4px] bottom-[0.08em] -z-10 h-[0.28em] bg-flag" aria-hidden />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-graphite">
              Film a room on your phone. Get a 3D model, a floor plan, a count of everything in it and an assistant that answers questions.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={token ? '/dashboard' : '/signup'} className="btn btn-flag px-6 py-3.5 text-[15px]">
                {token ? 'Open your scans' : 'Create your first scan'} <span aria-hidden>→</span>
              </Link>
              <a href="#how" className="btn btn-ghost px-6 py-3.5 text-[15px]">See how it works</a>
            </div>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-y-4 border-t border-dashed border-rule-strong pt-4 sm:grid-cols-4">
            {[['Film', '30 to 60 s'], ['Detection', 'Runs on CPU'], ['3D model', '10 to 20 min'], ['Output', 'Plan · 3D · PDF']].map(([k, v]) => (
              <div key={k}>
                <dt className="label !text-[10px]">{k}</dt>
                <dd className="figure mt-1 text-[13px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rise relative overflow-hidden bg-viewport p-5 text-paper lg:col-span-5" style={{ animationDelay: '120ms' }}>
          <Corners className="text-paper/30" />
          <div className="flex items-center justify-between">
            <span className="label !text-[#9db0be]">Sample scan · living room</span>
            <span className="label flex items-center gap-1.5 !text-flag"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flag" aria-hidden />Live</span>
          </div>
          <div className="relative mt-2"><RoomWireframe /><ScanLine /></div>
          <dl className="grid grid-cols-4 border-t border-viewport-line pt-3">
            {[['Objects', '6'], ['Zones', '1'], ['Seats', '7'], ['Size', '4.2×3.6 m']].map(([k, v]) => (
              <div key={k}>
                <dt className="label !text-[10px] !text-[#7e92a2]">{k}</dt>
                <dd className="figure mt-1 whitespace-nowrap text-sm">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <Cell label="Floor plan" className="lg:col-span-3"><div className="border border-rule bg-white p-2"><MiniPlan /></div></Cell>
        <Cell label="Counts" className="lg:col-span-3">
          <CountBars />
          <p className="mt-4 border-t border-dashed border-rule-strong pt-3 text-[13px] text-graphite">Each object is merged across frames: one chair seen twice is still one chair.</p>
        </Cell>
        <Cell label="Assistant" className="lg:col-span-3"><Chat /></Cell>
        <Cell className="lg:col-span-3">
          {token ? (
            <div className="flex h-full flex-col justify-center text-center">
              <p className="label !text-flag-ink">You are signed in</p>
              <Link to="/dashboard" className="btn btn-flag mt-4 py-3">Open your scans <span aria-hidden>→</span></Link>
            </div>
          ) : <SignInCard flat />}
        </Cell>
      </div>
      <p className="label mt-4 text-right !text-[10px]">Illustration. Your scan uses your own room.</p>
    </section>
  )
}
