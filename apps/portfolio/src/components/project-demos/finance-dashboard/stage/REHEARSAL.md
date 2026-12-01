# Payday stage: rehearsal notes

**Copied from:** Stageshow's `payout-flow` gold example (cursorless, plays once in view, payoff holds).

**What changed from the gold**

- Finance Dashboard look: glass balance card, solid payout card, brand purple button that turns success green when sent. Every colour reads the `[data-preview='finance']` tokens, so brand colour and dark mode carry through.
- Yen amounts, "Payouts this week", MUFG destination, ¥0 fee.
- The balance rolls down by the payout when it sends (the cause is on screen: the Sent button and Friday's Paid badge).
- Friday's badge is amber while Pending, green once Paid.
- Scaled for a full-width slot: 960 × 460 design. Phone layout 358 × 730 (taller than the gold's so the payout card and note fit).

**Checked in the browser (Chrome, localhost)**

- Full play in dark mode at 920px wide: reveal, rows, card arrival, connector, Sending → Sent, balance roll, note.
- Final frame in light mode.
- Phone layout at 358px: card below its row, vertical connector, note inside the stage.

**Not checked**

- The skill's `film.mjs --gate` run: it films the skill's own preview, not this page.
- Reduced motion (the poster frame should show; not viewed).
- Safari and Firefox.

---

# Spending scrub, Freeze card, Watchlist reorder

All three: 360 × 400, one Finance glass card inset at the top and running off the foot. Colours come from `finance-stage.css`, shared with the tokens above. They sit three across under Payday and stack on phones (360 wide shows at about 1:1 in a phone column, so no separate compact design).

| Stage | Copied from | What changed |
|---|---|---|
| `spend-scrub` | `chart-scrub` | Glass card instead of a window, 14 days of yen spending, the run ends on the biggest day (Nov 27) |
| `freeze-card` | `payout-flow` timing, `hero-demo` press | New story: tap Freeze, the face greys under a lock, a Slack charge arrives as Declined |
| `watchlist-reorder` | `reorder` | Coins with their real marks; Solana lifted from third to first; a fifth coin so the list fills the card |

**Checked in Chrome:** all three played through in dark mode; finished frames in light mode.

**Not checked:** `film.mjs --gate`, reduced motion, Safari and Firefox, the stacked phone layout.
