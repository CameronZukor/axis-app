# AXIS — Recruitment AI (working prototype)

A front-end (`index.html`) plus a small serverless backend that talks to the
Anthropic API. The per-module system prompts — your "Projects as connectors" —
all live in **one editable file**: `api/prompts.js`.

```
axis-app/
├── index.html         ← the whole UI (onboarding + app)
├── api/
│   ├── generate.js     ← serverless backend (holds your API key, calls Anthropic)
│   └── prompts.js      ← ★ EDIT THIS — one system-prompt block per module
├── vercel.json
├── package.json
└── README.md
```

---

## How it works

1. User fills in a module's form in the browser.
2. The browser sends `{ module, profile, userMessage }` to `/api/generate`.
   **No API key is in the browser.**
3. `generate.js` looks up the matching system prompt from `prompts.js`,
   fills in the user's profile (name, sector, location, learned voice),
   and calls Anthropic using your secret key.
4. The generated text streams back into the UI.

`prompts.js` is your "Projects as connectors" file. Each block is the
equivalent of one Claude Project's custom instructions. Tune wording in a
Claude Project as your lab, then paste the final version into the matching
block here.

---

## Run it without a backend (instant click-through demo)

Open `index.html`, find near the top of the `<script>`:

```js
const DEMO_MODE = false;
```

Set it to `true`. Now every module returns canned sample text so you can
demo the entire flow with no backend and no key. Set back to `false` for
live output.

---

## Deploy a genuinely working version (Vercel — ~5 min)

1. Install the Vercel CLI: `npm i -g vercel`
2. From inside `axis-app/`, run: `vercel`
3. In the Vercel dashboard → your project → **Settings → Environment
   Variables**, add:
   - `ANTHROPIC_API_KEY` = `sk-ant-...` (your key from console.anthropic.com)
4. Redeploy: `vercel --prod`

Your app is live. The front-end calls `/api/generate` on the same domain,
so no URL changes are needed.

> Netlify works too — put `generate.js` in `netlify/functions/`, set the
> same env var, and change `BACKEND_URL` in `index.html` to
> `/.netlify/functions/generate`.

---

## Editing the prompts (the important bit)

Open `api/prompts.js`:

- **`SHARED_PREAMBLE`** — applied to every module. Global brand voice & rules.
- **`MODULE_PROMPTS`** — one block per module: `job-advert`, `cv-parser`,
  `interview`, `outreach`, `boolean`. Paste your tuned instructions here.
- Tokens `{{NAME}}`, `{{SECTOR}}`, `{{GEO}}`, `{{STYLE}}` are filled
  automatically from the user's onboarding — leave them in place.

No other file needs touching to change behaviour.

---

## Security note

Never commit your API key. It belongs only in the host's environment
variable (`ANTHROPIC_API_KEY`). The browser never sees it.
