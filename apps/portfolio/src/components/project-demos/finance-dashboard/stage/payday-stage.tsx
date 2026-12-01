'use client'

import './payday-stage.css'

import { type Act, Bar, Check, Connector, Count, Icon, Roll, Stage, Swap } from './kit'

/*
 * Payday: a cursorless payout story, played once as it scrolls into view.
 * Adapted from Stageshow's payout-flow example to the Finance Dashboard's
 * glass look and yen. The balance counts in, this week's payouts stagger in
 * under it, an instant payout card arrives beside it, a line ties Friday's
 * row to the card, the payout sends and the balance rolls down by its amount.
 */

type S = { step: number; sent: boolean }
const START: S = { step: 0, sent: false }

const BALANCE = 2_461_562
const PAYOUT = 312_485

/* Friday first: the payout this story sends. Bar widths vary row to row. */
const ROWS = [
  { amount: '¥312,485', w: 58 },
  { amount: '¥298,800', w: 46 },
  { amount: '¥276,400', w: 64 },
  { amount: '¥301,900', w: 40 },
  { amount: '¥284,200', w: 52 },
]

const script = async (a: Act<S>) => {
  await a.wait(300)
  a.mark('reveal')
  a.put({ step: 1 }) // the balance rises in, centered, and counts up
  await a.wait(800)
  a.put({ step: 2 }) // payout rows stagger in under it
  await a.wait(1500)
  a.mark('move')
  a.put({ step: 3 }) // it slides aside as the payout card arrives
  await a.wait(1300)
  a.put({ step: 4 }) // the line draws from Friday's row to the card
  await a.wait(1100)
  a.mark('send')
  a.put({ step: 5 }) // sending
  await a.wait(1300)
  a.put({ sent: true }) // sent: Friday is paid, the balance rolls down
  await a.wait(600)
  a.put({ step: 6 }) // the note lands
}

const yen = (n: number) => `¥${Math.round(n).toLocaleString('en-US')}`

export default function PaydayStage() {
  return (
    <Stage<S>
      width={960}
      height={460}
      compact={{ below: 640, width: 358, height: 730 }}
      initial={START}
      play="once"
      poster={{ step: 6, sent: true }}
      script={script}
      className="fp"
    >
      {(s, rect, layout) => {
        const compact = layout === 'compact'
        const row = rect('row-0')
        const card = rect('instant')
        return (
          <>
            <section className="fp-balance" data-in={s.step >= 1 || undefined} data-aside={s.step >= 3 || undefined}>
              <span className="fp-muted">Available balance</span>
              <Count
                className="fp-total"
                value={s.step >= 1 ? BALANCE - (s.sent ? PAYOUT : 0) : 0}
                duration={1400}
                format={yen}
              />
              <Bar w={140} h={6} tone={2} />
              <div className="fp-head">
                <span className="fp-strong">Payouts this week</span>
                <Bar w={48} h={6} tone={2} />
              </div>
              {ROWS.map((r, i) => (
                <div
                  key={i}
                  className="fp-row"
                  data-target={`row-${i}`}
                  data-in={s.step >= 2 || undefined}
                  style={{ transitionDelay: s.step >= 2 ? `${i * 90}ms` : '0ms' }}
                >
                  <span className="fp-bank" />
                  <Bar w={r.w} h={6} tone={3} />
                  <span className="fp-amount">{r.amount}</span>
                  {/* Friday's row settles when its payout sends, closing the loop with the line */}
                  <span className="fp-paid" data-pending={(i === 0 && !s.sent) || undefined}>
                    {i === 0 ? <Roll variant="fade">{s.sent ? 'Paid' : 'Pending'}</Roll> : 'Paid'}
                  </span>
                </div>
              ))}
            </section>

            <section className="fp-instant" data-target="instant" data-in={s.step >= 3 || undefined}>
              <div className="fp-instant__head" style={{ ['--i' as string]: 0 }}>
                <span className="fp-instant__mark">
                  <Icon name="bolt" size={16} filled />
                </span>
                <span className="fp-strong">Instant payout</span>
              </div>
              <div className="fp-instant__amount" style={{ ['--i' as string]: 1 }}>
                {yen(PAYOUT)}
              </div>
              <div className="fp-fields" style={{ ['--i' as string]: 2 }}>
                <div className="fp-field">
                  <span className="fp-muted">To</span>
                  <span className="fp-dest">
                    <span className="fp-bank fp-bank--sm" />
                    MUFG ···· 6411
                  </span>
                </div>
                <div className="fp-field">
                  <span className="fp-muted">Fee</span>
                  <span>¥0</span>
                </div>
              </div>
              {/* Each state is its own centered group, crossfading in place */}
              <div className="fp-button" style={{ ['--i' as string]: 3 }} data-sent={s.sent || undefined}>
                <span className="fp-state" data-on={s.step < 5 || undefined}>
                  Pay out now
                </span>
                <span className="fp-state" data-on={s.step >= 5 || undefined}>
                  <Check on={s.sent} pending={!s.sent} size={16} />
                  <Swap id={s.sent ? 'sent' : 'sending'}>{s.sent ? 'Sent' : 'Sending'}</Swap>
                </span>
              </div>
            </section>

            {row.width > 0 && card.width > 0 && (
              <Connector
                show={s.step >= 4}
                from={{ x: compact ? row.x - 8 : row.x + row.width + 8, y: row.y + row.height / 2 }}
                to={{ x: card.x, y: compact ? card.y + 28 : row.y + row.height / 2 }}
                route={compact ? 'v' : 'straight'}
              />
            )}

            <div
              className="fp-note"
              data-in={s.step >= 6 || undefined}
              style={{ left: card.x, top: card.y + card.height + 18 }}
            >
              Arrives in about 30 minutes
            </div>
          </>
        )
      }}
    </Stage>
  )
}
