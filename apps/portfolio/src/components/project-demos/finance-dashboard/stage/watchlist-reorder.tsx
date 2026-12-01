'use client'

import './finance-stage.css'
import './watchlist-reorder.css'

import { type Act, Bar, BrandMark, type BrandName, Icon, Stage } from './kit'

/*
 * Drag to reorder, adapted from Stageshow's reorder example. The cursor takes
 * Solana by its grip, lifts it, carries it to the top; the rows it passes
 * glide down to make room; it drops into first place. Plays once; the still
 * is the payoff. Every coin keeps its logo; only the moved coin and the one it
 * lands above say their names.
 */

const H = 60
const COINS: { id: string; brand: BrandName; name: string | null; price: string | null; w: number }[] = [
  { id: 'eth', brand: 'ethereum', name: 'Ethereum', price: '¥478,200', w: 0 },
  { id: 'btc', brand: 'bitcoin', name: null, price: null, w: 64 },
  { id: 'sol', brand: 'solana', name: 'Solana', price: '¥23,870', w: 0 },
  { id: 'usdc', brand: 'usdc', name: null, price: null, w: 52 },
  { id: 'usdt', brand: 'tether', name: null, price: null, w: 70 },
]

type S = { order: string[]; lifted: string | null; dy: number }

const initial: S = { order: ['eth', 'btc', 'sol', 'usdc', 'usdt'], lifted: null, dy: 0 }
const poster: S = { order: ['sol', 'eth', 'btc', 'usdc', 'usdt'], lifted: null, dy: 0 }

async function script(a: Act<S>) {
  await a.wait(900)
  a.mark('grab')
  const grip = a.rect('grip-sol')
  const from = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 }
  await a.move(from)
  await a.wait(200)
  const start = initial.order.indexOf('sol')
  let order = initial.order
  await a.drag(
    { x: from.x + 4, y: from.y - start * H },
    (at) => {
      const dy = at.y - from.y
      // The lifted row's middle decides its slot
      const slot = Math.max(0, Math.min(COINS.length - 1, Math.round((start * H + dy) / H)))
      const rest = initial.order.filter((id) => id !== 'sol')
      order = [...rest.slice(0, slot), 'sol', ...rest.slice(slot)]
      a.put({ lifted: 'sol', dy, order })
    },
    { duration: 1000 },
  )
  a.mark('drop')
  a.put({ lifted: null, dy: 0, order })
  await a.wait(400)
  await a.move({ x: from.x + 40, y: from.y + 120 })
  await a.wait(2200)
}

export default function WatchlistReorder() {
  return (
    <Stage
      width={360}
      height={400}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      cursor={{ at: { x: 320, y: 370 } }}
      className="fin-stage wr"
    >
      {(s) => (
        <section className="fin-card wr-card">
          <div className="wr-head">
            <span className="fin-strong">Watchlist</span>
            <span className="fin-muted">Sample prices</span>
          </div>
          <div className="wr-list" style={{ height: COINS.length * H }}>
            {COINS.map((coin) => {
              const slot = s.order.indexOf(coin.id)
              const lifted = s.lifted === coin.id
              // The lifted row rides the cursor from where it started
              const y = lifted ? initial.order.indexOf(coin.id) * H + s.dy : slot * H
              return (
                <div key={coin.id} className="wr-slot" data-lifted={lifted || undefined} style={{ transform: `translateY(${y}px)` }}>
                  <div className="wr-row">
                    <BrandMark brand={coin.brand} size={34} tile={false} />
                    {coin.name ? <span className="wr-name">{coin.name}</span> : <Bar w={coin.w} h={7} r={4} tone={3} />}
                    {coin.price ? <span className="fin-amount">{coin.price}</span> : <Bar w={48} h={7} r={4} tone={2} />}
                    <span className="wr-grip" data-target={`grip-${coin.id}`} data-cursor="grab">
                      <Icon name="grip" size={16} />
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </Stage>
  )
}
