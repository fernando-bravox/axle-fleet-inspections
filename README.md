# Axle · Fleet inspections

**Next.js · React · Node.js · PostgreSQL**

Select a vehicle and leave one check blank. Save to place it on hold. Repeat with all checks passed to clear it for dispatch.

[Open live demo ↗](https://fernando-bravox.github.io/fernando-bravox/axle.html) · [All seven projects](https://fernando-bravox.github.io/fernando-bravox/)

![Axle application](preview.jpg)

## Try it

Register vehicles, inspect each unit and export a fleet status report. The interface starts in English. Choose ES for Spanish or EN to switch back. The browser remembers your selection.

Download [index.html](https://github.com/fernando-bravox/axle-fleet-inspections/raw/refs/heads/main/index.html) and open it locally in a desktop browser. The standalone demo saves changes in browser storage and uses fictional data. The API edition runs separately.

## Server edition

Use Node.js 24. Run the following from this repository.

```sh
npm ci
npm test
npm run build
npm start -- -H 127.0.0.1
```

Open http://127.0.0.1:3000. Run `npm run offline` to regenerate the standalone file. The default server uses embedded PostgreSQL via PGlite in memory. Set DATABASE_URL to a dedicated PostgreSQL instance for persistence.

POST JSON to /api/demo using `{"school":"oak"}` to load a workspace. Reuse the visitor cookie and add an action with the current version to submit an update. See [examples](tests/domain.mjs) and [database transactions](app/store.js). Concurrent updates are serialized by workspace. Anonymous demo cookies are unsuitable for production authorization.
