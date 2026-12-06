# v5: guided portfolio prototype

A copy of `v3` with a "what to explore next" layer for first-time visitors, and
with made-up names, emails and company details.

- Open `v5/` (it starts at sign up; Log out returns to log in). `?app=1` opens the signed-in app.
- Recommendations live in `guide.js` (`PAGES` = per page, `ROUTE` = the order of
  sections). Styling is in `guide.css`. Neither is part of the product design system.
- Everything stays clickable. No hints on phone-width screens.
- The guide starts closed: only **Show prototype guide** shows. Clicking it
  starts the highlights and opens the bar. **Show hint / Hide hint** toggles the
  label text (the border stays), **Restart** starts over with the guide running,
  **Close** goes back to **Show prototype guide**.
- It sits at the bottom centre, clear of page headers and filters. It moves to
  the top only when it would cover a live call's controls.
- A refresh closes the guide again. Explored progress is kept per browser tab;
  **Restart** clears it.
- Self-contained: everything it needs is in this folder. Publish `v5/` on its
  own, not the shared `../media/`, which holds footage of a real person.
- `media/` has stand-in clips made from the illustrated trainer.
- **Web embed** (Twin menu) is the same page as in `v3`: widgets, a four-step create and configure flow, a live preview and a corner-widget test run. Names and clips are the stand-ins.
