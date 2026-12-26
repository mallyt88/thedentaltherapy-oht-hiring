# The Dental Therapy — founding OHT hiring page

A static, single-page site for The Dental Therapy's founding Oral Health Therapist role, built from `REQUIREMENTS.md`.

## What's here

```
index.html          the whole page
css/style.css        design tokens + all styles (hand-written, no framework runtime)
css/fonts.css         self-hosted @font-face rules
js/main.js            form validation, honeypot, sticky button, scroll fade-ins, UTM capture, analytics hooks
assets/fonts/          Fraunces 600 + Plus Jakarta Sans 400/600, woff2, self-hosted
assets/photos/         put real photos here (founder, clinic space, Chinatown)
references/            the three design references from the brief
```

### Why hand-written CSS instead of a Tailwind build

The brief asks for Tailwind CSS, but this environment has no Node/npm to run the Tailwind CLI,
and the Tailwind Play CDN script would hurt the 2.5 s mobile LCP budget (it compiles classes
in the browser on every load) and reads as the kind of "heavy page builder" the brief asks to
avoid. Instead, `css/style.css` implements the same design tokens (colours, spacing, radii,
type scale) as plain CSS custom properties and a small set of reusable classes. If you'd
rather have an actual Tailwind build, running `npx tailwindcss` with the tokens in
`css/style.css` ported into `tailwind.config.js` would be a faithful conversion.

## Deploying to Netlify

1. Push this folder to a Git repo, or drag the folder into Netlify's "Deploy manually" box.
2. No build command, no publish directory override needed — `index.html` is the root.
3. Netlify Forms: the form already has `data-netlify="true"` and `netlify-honeypot="hp-field"`.
   After the first deploy, open **Site settings → Forms** in Netlify to see submissions and
   to turn on an email notification to your inbox for new submissions.
4. Point your domain (e.g. `careers.dentaltherapy.sg`) at the Netlify site once DNS is ready.

## Sharing links with UTM tags

`js/main.js` reads `utm_source`, `utm_medium` and `utm_campaign` from the URL and carries them
into the form as hidden fields, so each submission shows which channel it came from. Use links
like:

- WhatsApp: `https://careers.dentaltherapy.sg/?utm_source=whatsapp&utm_medium=social&utm_campaign=oht-hiring`
- LinkedIn: `https://careers.dentaltherapy.sg/?utm_source=linkedin&utm_medium=social&utm_campaign=oht-hiring`
- Instagram: `https://careers.dentaltherapy.sg/?utm_source=instagram&utm_medium=social&utm_campaign=oht-hiring`
- MyCareersFuture: `https://careers.dentaltherapy.sg/?utm_source=mycareersfuture&utm_medium=job-board&utm_campaign=oht-hiring`

## Analytics

`js/main.js` fires exactly three events — `page_view`, `form_started`, `form_submitted` — through
a small `trackEvent()` wrapper that currently just logs to the console. Point it at your analytics
tool by adding the tool's script tag to `index.html` and uncommenting/adding the matching call in
`trackEvent()` (a `plausible()` and `dataLayer.push()` hook are already stubbed in).

## TODOs before launch

Everything below is marked with a visible orange **TODO** badge on the live page itself, so
nothing here can be missed by scanning the page. Needed before launch:

- [ ] **Salary range** (hero fact chip + "What you get")
- [ ] **Start date** (hero fact chip)
- [ ] **Annual leave days, CPE allowance amount, bonus basis, working hours/weekend pattern** ("What you get")
- [ ] **SDC Part I / Part II** decision — the form still offers both as a choice either way, this is about the open question in the brief
- [ ] **Founder photo** (hero + "Meet the founder")
- [ ] **Founder's note**, written in their own voice, 3–4 sentences — read aloud before launch
- [ ] **Clinic space photo** (used as hero photo fallback)
- [ ] **Clinic unit number and street**, to complete the Fook Hai Building address (footer)
- [ ] **WhatsApp number** — replace `65XXXXXXXX` in the three `wa.me` links (hero, apply section, thank-you screen)
- [ ] **1200×630 Open Graph image** at `assets/photos/og-image.jpg`, built from the real hero photo, for WhatsApp/LinkedIn link previews
- [ ] Confirm the **PDPA retention period** text (currently "up to 12 months", matching the brief's example)

The email is now set to `careers@dentaltherapy.sg` sitewide (consent text, footer) — update it again if that's not the final inbox.

## Checked already

- Mobile-first, works 320–1440 px and at 200% zoom, no sideways scroll
- Keyboard-only use, visible focus rings, one H1, labelled fields, screen-reader error text
- `prefers-reduced-motion` turns off the fade-ins and button hover lift
- Form: visible labels, blur-first validation in plain language, honeypot anti-spam, CV type/size check
- Sticky "Apply" bar on mobile, hides once the hero or the form itself is in view
- No invented statistics, testimonials or logos; real values are either filled in or flagged TODO
