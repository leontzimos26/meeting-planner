# Meeting Planner

Meetings, minutes and to-dos in one page — a metro-map view of the week, Outlook screenshot import, and Claude-written minutes with actions that flow straight into a priority to-do list.

Live: https://tzimos.me (Netlify project `meeting-planner-lt`)

## Layout

```
public/index.html              the whole app (HTML, CSS, JS in one file)
netlify/functions/claude.mjs   /api/claude — server-side proxy to the Anthropic API
netlify.toml                   publish dir + functions dir
```

Data is stored in the browser (`localStorage`, key `mp-state`).

## AI features

Screenshot import and minutes call `/api/claude`. Set these in Netlify → Project configuration → Environment variables:

| Variable | Required | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | yes | Mark as secret, scope to Functions |
| `ANTHROPIC_MODEL` | no | Defaults to `claude-sonnet-5-5` |

Without a key the app still works; AI buttons stay disabled.

## Deploy

Connect this repo in Netlify (Project configuration → Build & deploy → Link repository). No build command is needed. Every push to `main` deploys.

Local: `npx netlify dev`
