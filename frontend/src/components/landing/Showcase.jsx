import { Corners } from '../ui'
import { MiniPlan } from './Drawings'
import { COUNTS } from './data'
import Reveal from './Reveal'

/*
 * "What comes out of one video": three separate sheets lying on the drafting table
 * (hard shadows, gaps between them), so it reads as its own section and not as part of the hero.
 */

const LEGEND = [
  ['h-0.5 bg-ink', 'Walls'],
  ['border-t-2 border-dashed border-plumb', 'Zones'],
  ['border-t-2 border-dotted border-flag', 'Path you walked'],
]

const SHEET = 'sheet shadow-[6px_6px_0_var(--color-ink)]'

export default function Showcase() {
  return (
    <section id="sample" aria-label="A sample scan" className="mx-auto max-w-6xl scroll-mt-14 px-4 pb-24 pt-16 sm:px-6">
      <Reveal>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="label !text-flag-ink">Sample scan · living room</p>
            <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">One video in. This is what comes out.</h2>
          </div>
          <p className="max-w-sm text-graphite">The same room, measured three ways: where things stand, how many there are, and what you can ask about them.</p>
        </div>
      </Reveal>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <article className={`${SHEET} flex h-full flex-col p-6`}>
            <Corners className="text-ink/30" />
            <header className="flex items-baseline justify-between">
              <h3 className="text-2xl font-semibold">Floor plan</h3>
              <span className="label !text-[10px]">Sheet 01</span>
            </header>
            <div className="my-5 flex flex-1 items-center border border-rule bg-white p-3"><div className="w-full"><MiniPlan /></div></div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {LEGEND.map(([swatch, text]) => (
                <li key={text} className="label flex items-center gap-2 !text-[10px]"><span className={`block w-6 ${swatch}`} aria-hidden />{text}</li>
              ))}
            </ul>
          </article>
        </Reveal>

        <div className="flex flex-col gap-8 lg:col-span-5">
          <Reveal delay={100}>
            <article className={`${SHEET} p-6`}>
              <Corners className="text-ink/30" />
              <header className="flex items-baseline justify-between">
                <h3 className="text-2xl font-semibold">Counts</h3>
                <span className="label !text-[10px]">Sheet 02</span>
              </header>
              <p className="mt-4 flex items-baseline gap-2"><span className="figure text-5xl leading-none">6</span><span className="label !text-[10px]">objects found · 7 seats</span></p>
              <ul className="mt-5 space-y-3.5">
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
              <p className="mt-5 border-t border-dashed border-rule-strong pt-3 text-[13px] text-graphite">One chair seen from two angles is still one chair.</p>
            </article>
          </Reveal>

          <Reveal delay={200}>
            <article className={`${SHEET} p-6`}>
              <Corners className="text-ink/30" />
              <header className="flex items-baseline justify-between">
                <h3 className="text-2xl font-semibold">Assistant</h3>
                <span className="label !text-[10px]">Sheet 03</span>
              </header>
              <div className="mt-4 space-y-2.5 text-[14px]" role="img" aria-label="Sample conversation: how many people can sit here? About 7 seats. Where is the sofa? By the right-hand wall.">
                <div className="flex justify-end"><p className="rounded-[3px] bg-ink px-3.5 py-2 text-paper">How many people can sit here?</p></div>
                <div className="border-l-[3px] border-flag bg-white px-3.5 py-2 shadow-[0_1px_0_rgb(14_27_38/0.06)]">About 7 seats: 4 chairs and a 3-seat couch.</div>
                <div className="flex justify-end"><p className="rounded-[3px] bg-ink px-3.5 py-2 text-paper">Where is the sofa?</p></div>
                <div className="border-l-[3px] border-flag bg-white px-3.5 py-2 shadow-[0_1px_0_rgb(14_27_38/0.06)]">
                  By the right-hand wall. <span className="font-semibold underline decoration-flag decoration-2 underline-offset-2">Show in 3D</span>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
