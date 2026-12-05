# v5: guided portfolio prototype

A copy of `v3` with a "what to explore next" layer for first-time visitors, and
with made-up names, emails and company details.

- Open `v5/` (it starts at sign up; Log out returns to log in). `?app=1` opens the signed-in app.
- Recommendations live in `guide.js` (`PAGES` = per page, `ROUTE` = the order of
  sections). Styling is in `guide.css`. Neither is part of the product design system.
- Everything stays clickable. No hints on phone-width screens.
- Guide bar: by default only the border shows. **Show hint / Hide hint** toggles
  the label text (the border stays), **Restart** starts over, **Close** removes both and leaves a small
  **Show guide** button.
- The bar sits at the bottom centre, clear of page headers and filters. It moves
  to the top only when it would cover a live call's controls.
- A refresh puts the bar back to **Show hint · Restart · Close**. Explored
  progress is kept per browser tab; **Restart** clears it.
- Self-contained: everything it needs is in this folder. Publish `v5/` on its
  own, not the shared `../media/`, which holds footage of a real person.
- `media/` has stand-in clips made from the illustrated trainer.
