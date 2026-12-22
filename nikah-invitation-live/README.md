# Nikah invitation

## Edit (VS Code)
- `config.js`: names, dates, venues, maps, countdown, photos, RSVP URL, audio path.
- `index.html`: section headings, page title and WhatsApp preview tags (WhatsApp cannot read config.js).
- `styles.css`: colours are at the top.
- Music: add `audio/wedding-theme.mp3` (128-192 kbps). It starts on "Tap to Open".
- Photos: add an `images/` folder and list the paths in `config.js`.
- Preview locally with the Live Server extension.

## RSVP
Create a form at formspree.io and paste its URL into `rsvpEndpoint`. Send a test and check that it arrives.

## Deploy (choose one)
- Netlify: open app.netlify.com/drop and drag in this folder.
- GitHub Pages: push the files to a repository, then Settings > Pages > Deploy from a branch > main / root.
- Vercel: import that repository, framework preset "Other", no build command.

## WhatsApp preview
After deploying, replace `https://YOUR-SITE/` in `index.html` (both places) with your live address, then redeploy.
An old preview may be cached; share the link with `?v=2` on the end to refresh it.

## Before sharing
Confirm name spelling and the Haldi/Milad dates, then test on an Android phone and an iPhone.

## Receive blessings and RSVPs (admin)
1. Create a private Google Sheet with this first row: Time, Type, Name, Phone, Attending, Guests, Blessing.
2. Extensions > Apps Script, paste `admin-script.gs`, save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Authorise it.
4. Paste the web app URL (ends in /exec) into `rsvpEndpoint` in `config.js`, then redeploy the site.
5. Send a test from your phone and check the Sheet. Keep the Sheet unshared; you do not need to upload `admin-script.gs` to your site.
