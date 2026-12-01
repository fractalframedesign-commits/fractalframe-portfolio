'use client'

import './finance-stage.css'
import './freeze-card.css'

import { type Act, Badge, BrandMark, Collapse, Icon, Stage, Swap } from './kit'

/*
 * Freeze a card: cause, then effect. The cursor taps Freeze; the card face
 * greys out under a lock and the button says Frozen. A beat later a charge
 * tries the card and lands in the list as Declined. Plays once; the still is
 * the payoff, the frozen card beside the charge it stopped.
 */

type S = { frozen: boolean; declined: boolean }
const START: S = { frozen: false, declined: false }

async function script(a: Act<S>) {
  await a.wait(1000)
  a.mark('press')
  await a.click('freeze')
  a.put({ frozen: true })
  await a.wait(1200)
  a.mark('declined')
  a.put({ declined: true })
  await a.wait(600)
  await a.move({ x: 320, y: 380 }, { duration: 700 })
  await a.wait(2000)
}

export default function FreezeCard() {
  return (
    <Stage<S>
      width={360}
      height={400}
      initial={START}
      poster={{ frozen: true, declined: true }}
      script={script}
      play="once"
      cursor={{ at: { x: 320, y: 380 } }}
      className="fin-stage fz"
    >
      {(s) => (
        <section className="fin-card fz-card">
          {/* The card face: dark, with the team and number; grey and locked when frozen */}
          <div className="fz-face" data-frozen={s.frozen || undefined}>
            <div className="fz-face__top">
              <span className="fin-strong">SHARE · Design</span>
              <span className="fz-chip" />
            </div>
            <div className="fz-face__bottom">
              <span className="fz-number">•••• 3318</span>
              <BrandMark brand="mastercard" size={30} tile={false} surface="dark" />
            </div>
            <span className="fz-lock" aria-hidden>
              <Icon name="lock" size={22} />
            </span>
          </div>

          <button type="button" className="fz-button" data-target="freeze" data-frozen={s.frozen || undefined}>
            <Icon name="lock" size={15} />
            <Swap id={s.frozen ? 'frozen' : 'freeze'}>{s.frozen ? 'Frozen' : 'Freeze card'}</Swap>
          </button>

          <div className="fz-list">
            {/* The charge the freeze stopped arrives on top, carrying the row below with it */}
            <Collapse open={s.declined} reveal="drop">
              <div className="fz-row">
                <BrandMark brand="slack" size={34} />
                <span className="fz-name">Slack</span>
                <span className="fz-amount fin-amount">−¥1,380</span>
                <Badge tone="danger">Declined</Badge>
              </div>
            </Collapse>
            <div className="fz-row fz-row--quiet">
              <span className="fz-merchant" />
              <span className="fz-bar" />
              <span className="fz-amount fin-amount fin-muted">−¥645</span>
            </div>
          </div>
        </section>
      )}
    </Stage>
  )
}
