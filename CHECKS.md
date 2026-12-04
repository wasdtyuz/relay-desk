# Relay Desk v0.5.0 — Delivery checks

## Executed in the delivery environment

- Existing Step 1 ZIP extracted and updated in place; original shell, login, Tailwind palette, UI primitives and dependency lock retained.
- Global TypeScript compiler strict semantic check passed for shared types, engine, demo repository, all server libraries and API routes, and unit tests (with the globally installed Node declarations).
- All 41 TS/TSX implementation/config/test files transpiled through TypeScript with no syntax diagnostics.
- 10 tests executed using Node's test runner and the globally installed TypeScript transpiler: storage restoration/reset/isolation, knowledge activation, DST gap, appointment confirmation/overlap, follow-up eligibility, demo API, authentication rejection and WhatsApp signature tampering. See TEST-RESULTS.txt.

## Blocked / not verified

- `npm ci --offline` failed because an inherited locked dependency (yargs-parser) was absent from the cache. Normal `npm ci` did not complete; package download was unavailable. The environment uses Node 22.16, whereas the inherited Firebase dependencies specify Node >=24.12. The package engine has been corrected to Node >=24.12.
- Full `npm run typecheck` and `npm run build` did not complete because React/Next/Node type packages and Next CLI were not installed. The strict core check is not a substitute for a complete Next.js build. No browser visual or end-to-end tests ran.
- No real Firebase, OpenAI/Gemini, WhatsApp, Telegram, scheduler or Vercel account credentials were supplied; live delivery and deployment were not tested. Marketplace acceptance is not verified.
- Read README.md for the bounded Firestore state design, synchronous webhook handling, limited retry/reconciliation, explicit consent, template requirements and release checklist. Do not call this independently production-verified.

## Buyer verification

Use Node 24.12+ with internet access, run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`, then test the demo and two separate Firebase owners. Verify actual provider credentials and live inbound/outbound delivery before enabling automation. Use a dedicated test workspace for the simulator.
