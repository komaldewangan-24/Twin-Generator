import { Link } from 'react-router-dom'
import RoomWireframe from '../RoomWireframe'
import { Corners } from '../ui'
import { useAuthStore } from '../../stores/authStore'
import { InlineSignIn, ScanLine } from './parts'

/* The first screen of the landing page: the pitch and sign-in on the left, the 3D room on the right. */

export default function Hero() {
  const token = useAuthStore((s) => s.token)
  return (
    <section aria-label="Introduction" className="mx-auto max-w-6xl px-3 py-5 sm:px-5 lg:py-8">
      <div className="grid gap-px border border-ink bg-ink lg:grid-cols-12">
        <div className="rise flex flex-col justify-between bg-sheet p-7 sm:p-10 lg:col-span-7">
          <div>
            <p className="label flex items-center gap-3 !text-flag-ink"><span className="h-px w-8 bg-flag" aria-hidden />Digital twins from a phone video</p>
            <h1 className="mt-5 text-[46px] font-semibold leading-[0.97] sm:text-6xl lg:text-[60px]">
              Know your space{' '}
              <span className="relative isolate whitespace-nowrap">
                to the chair.
                <span className="absolute inset-x-[-4px] bottom-[0.08em] -z-10 h-[0.28em] bg-flag" aria-hidden />
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-graphite">
              Film a room on your phone. Get a 3D model, a floor plan, a count of everything in it and an assistant that answers questions.
            </p>

            <div className="mt-8">
              {token ? (
                <div className="flex flex-wrap gap-3">
                  <Link to="/dashboard" className="btn btn-flag px-6 py-3.5 text-[15px]">Open your scans <span aria-hidden>→</span></Link>
                  <a href="#how" className="btn btn-ghost px-6 py-3.5 text-[15px]">See how it works</a>
                </div>
              ) : (
                <InlineSignIn />
              )}
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-y-4 border-t border-dashed border-rule-strong pt-4 sm:grid-cols-4">
            {[['Film', '30 to 60 s'], ['Detection', 'Runs on CPU'], ['3D model', '10 to 20 min'], ['Output', 'Plan · 3D · PDF']].map(([k, v]) => (
              <div key={k}>
                <dt className="label !text-[10px]">{k}</dt>
                <dd className="figure mt-1 text-[13px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rise relative flex flex-col overflow-hidden bg-viewport p-5 text-paper lg:col-span-5" style={{ animationDelay: '120ms' }}>
          <Corners className="text-paper/30" />
          <div className="flex items-center justify-between">
            <span className="label !text-[#9db0be]">Sample scan · living room</span>
            <span className="label flex items-center gap-1.5 !text-flag"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flag" aria-hidden />Live</span>
          </div>
          <div className="relative my-4 flex flex-1 items-center">
            <div className="relative w-full"><RoomWireframe /><ScanLine /></div>
          </div>
          <dl className="grid grid-cols-4 border-t border-viewport-line pt-3">
            {[['Objects', '6'], ['Zones', '1'], ['Seats', '7'], ['Size', '4.2×3.6 m']].map(([k, v]) => (
              <div key={k}>
                <dt className="label !text-[10px] !text-[#7e92a2]">{k}</dt>
                <dd className="figure mt-1 whitespace-nowrap text-sm">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
