# Zubair Hussain — Nikah Invitation (Royal Navy & Gold)

Plain HTML + CSS + JavaScript. No build step, no dependencies, fonts self-hosted.

## Run
Open `index.html`, or serve the folder: `python3 -m http.server 8000` → http://localhost:8000

## Update details — edit only `js/config.js`
- `time` — exact 24h time (e.g. `"19:45"`) only if you ever want a clock time; guests currently see `timeText` ("After Namaz-e-Esha").
- Bride's name is not included (none was supplied). To add one, edit `index.html` / `js/main.js` text.
- `contact.whatsapp` / `contact.rsvpPhone` — optional RSVP button.

## Event-day behaviour
Before 21 Dec 2026 (Pakistan time): live countdown rings. On the day: a "Tonight" badge and "Today is the day". After: a thank-you message.

## Deploy
Upload the whole folder to any static host. Then replace both `SITE_URL` placeholders in `index.html` (og:url, og:image) with your real address so WhatsApp/Facebook previews work.

## Images & calligraphy
- The two calligraphy marks (النكاح emblem, زبیر) were traced into SVG vectors from the supplied images (`scripts/vectorize.py` → `js/glyphs.js`), so they are razor-sharp at any size.
- The gold geometric pattern is cropped from the supplied navy stationery photo and AI-upscaled 4× (`scripts/pattern.py`).
- `images/invitation-card.png` (1600×2532), `images/og-image.jpg` and `apple-touch-icon.png` are rendered from the page itself (`scripts/render-assets.py`). Re-run it after changing the card text.
