# Relay Desk — White-label AI customer support & appointments

Version 0.5.0 • Steps 1–5 source release

Relay is a Next.js App Router customer operations workspace for agencies and small businesses. Its restrained dark interface, local demo, editable knowledge base, AI-assisted conversations, appointment availability, follow-up rules and channel adapters are included in this source package. It is a single-owner-per-Firebase-UID application, not a billing or team-management platform.

## Quick start (demo)

Requirements: Node.js **24.12 or newer**, npm, and internet access to install the locked dependencies. The inherited Step 1 dependency versions are preserved; use the provided lockfile. No Firebase account or paid API key is needed to use the demo.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 and select **1-Click Demo Login**. Go to Knowledge Base to edit the example dental clinic prices, then Inbox & Live Test to ask a question. Ask `Is tomorrow at 14:00 available?` (choose a working day), then `Confirm`. Open Appointments to see the booking. Select **Simulate 24h Follow-up Trigger** to add sample follow-ups; view them in Inbox. Demo records persist in this browser only. Demo keys are memory-only and are cleared on refresh/sign-out. Demo messages never reach WhatsApp or Telegram.

## Owner workspace / Firebase

1. Create a Firebase project. Enable Authentication > Email/Password and add an owner user. Create a Cloud Firestore database. Register a web application and copy its configuration.
2. Copy `.env.example` to `.env.local`. Fill all `NEXT_PUBLIC_FIREBASE_*` values from the same project. In Project settings > Service accounts, generate a private service-account JSON. Encode it locally (do not commit the JSON):

```sh
node -e "process.stdout.write(require('fs').readFileSync('service-account.json').toString('base64'))"
node -e "process.stdout.write(require('crypto').randomBytes(32).toString('base64'))"
```

Set the first output as `FIREBASE_SERVICE_ACCOUNT_BASE64` and the second as `RELAY_ENCRYPTION_KEY`. Keep the encryption key stable and backed up; changing it makes existing secrets unreadable. Delete the temporary JSON from the project directory. Do not use a `NEXT_PUBLIC_` prefix for server secrets. Restrict IAM to the necessary Firestore permissions. Deploy the included `firestore.rules` (Firebase CLI `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`, or paste into the console). Existing Step 1 documents are read-only and migrated on first owner login; back up your Firestore project first.
3. Restart the development server, sign in using the owner credentials, and save your settings. The owner's UID is the workspace ID. The server validates Firebase ID tokens and keeps encrypted channel/AI credentials in a server-only Firestore document. Other clients cannot read it. The runtime document uses optimistic write preconditions; if a conflict appears, refresh and retry rather than overwrite newer changes.
4. Enter a Gemini or OpenAI API key in Settings. The server sends active knowledge and recent chat history to the selected provider. Real provider charges, regional availability, privacy requirements and model access are the owner's responsibility. Never enter sensitive medical or personal data into the public demo. No key means deterministic keyword-based replies; provider errors are shown rather than silently fabricated.

## Production deployment (Vercel or Node)

Run `npm run typecheck`, `npm test`, and `npm run build` before deploying. Import the project into Vercel, select Next.js and a compatible Node runtime, and copy the environment variables into Project Settings > Environment Variables. Deploy. For a self-hosted Node service, run `npm run build` then `npm start` behind HTTPS. Do not use static export. Production webhook callback URLs must be publicly reachable over HTTPS. Configure Firebase authorized domains as needed. Do not publish real credentials in a demo or preview deployment.

## WhatsApp Cloud API

1. In Meta for Developers, create/configure an app with WhatsApp Cloud API. Obtain Phone Number ID, access token and App Secret. Choose a random private Verify Token.
2. Sign in to Relay and enter these in Integrations, then save. Copy the WhatsApp Callback URL (including `?tenant=...`) and use it with the same Verify Token in the Meta webhook setup. Subscribe to the `messages` field and associate the app with the WhatsApp Business Account as required.
3. Enable the channel, save, and click Test Connection. Send a message from a permitted test number. The endpoint validates Meta's HMAC signature and phone number ID. Test Connection checks credentials, not end-to-end webhook delivery.
4. Outside the 24-hour customer service window, free-form messages are blocked. Create approved Meta templates and configure their names and language in Integrations. The follow-up template must have **two positional body text parameters** (customer name, service). The reminder template must have **four** (customer name, service, appointment time, location). Templates must comply with the correct Meta category, recipient consent, and account restrictions. The local editable text is used for free-form replies only, not to change an approved Meta template. For manual out-of-window replies, use an approved template outside Relay or wait for the customer to message again.

Official reference: https://developers.facebook.com/docs/whatsapp/cloud-api/ . Graph API version is configurable with `WHATSAPP_GRAPH_VERSION`.

## Telegram

Create a bot using @BotFather, obtain its token, choose a random secret containing only A–Z, a–z, digits, `_` or `-`. Save both in Integrations, enable Telegram, and copy the Telegram URL. Register it locally (do not share the token or paste it into a public terminal log):

```sh
curl -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://YOUR_DOMAIN/api/webhook/telegram?tenant=YOUR_UID","secret_token":"YOUR_SECRET","allowed_updates":["message"]}'
```

On Windows PowerShell, use `curl.exe` or `Invoke-RestMethod`. The secret must match Relay. Click Test Connection and send a private message to the bot. Group/media messages are not processed. See https://core.telegram.org/bots/api .

## Scheduled automation

The demo trigger runs locally and never delivers external messages. Real follow-up requires a trusted scheduler calling `/api/follow-up` with `Authorization: Bearer YOUR_CRON_SECRET`. Set `RELAY_SCHEDULED_TENANTS` to comma-separated owner UIDs and `CRON_SECRET` to a random secret. Configure an external scheduler every 5–15 minutes (or a compatible paid Vercel Cron schedule); frequency depends on hosting limits. Example:

```sh
curl -X POST https://YOUR_DOMAIN/api/follow-up -H 'Authorization: Bearer YOUR_CRON_SECRET'
```

Enable rules under Appointments, and explicitly record customer consent in Inbox. Human takeover pauses follow-up. STOP/UNSUBSCRIBE disables consent and AI. Reminders require a confirmed booking linked to an inbox conversation. Automated delivery is claimed before sending to reduce duplicates. Uncertain/failed sends are not automatically retried: inspect scheduler output and contact customers manually where permitted. No exactly-once delivery guarantee. Webhook event IDs are deduplicated with a bounded history. Webhook requests execute synchronously; high-volume deployments need a durable queue, failure reconciliation, delivery-status processing and monitoring.

## Files and behavior

- `app/(workspace)`: all six workspace screens, existing shell and UI primitives.
- `lib/engine.ts`: timezone-aware business hours, availability, booking confirmation, demo matching, follow-up selection and template substitution.
- `app/api/chat`: local demo and authenticated provider-backed simulator.
- `app/api/workspace`, `app/api/secrets`: owner-only state and encrypted credentials.
- `app/api/webhook/*`, `app/api/manual`, `app/api/follow-up`: signed incoming events, outgoing manual messages, scheduler.
- `lib/server`: Firestore REST, AI providers, channel delivery.
- `public/documentation/index.html`: buyer setup guide.

Appointment input supports English/Turkish relative day terms today/tomorrow and ISO dates, 24-hour HH:mm, explicit confirmation; it is not unrestricted natural-language date parsing. There is one shared appointment capacity per workspace, not a multi-staff calendar. Simulator records and bookings are in the active workspace; use a dedicated test owner for production validation. Dashboard uses recorded activity, not invented statistics. Date buckets are UTC, and booking times display in the booking timezone. The AI resolution metric uses conversations marked resolved with an assistant reply and no agent reply; recovered leads are customers who reply after a follow-up, not confirmed sales.

## Security / limits / release checklist

This is a source implementation, not an independently audited production service. The runtime Firestore document has a conservative 750 KB state limit; archive/export manually before reaching it. Scale to per-conversation documents and durable queues for heavy usage. Limit demo requests at the host edge, add production monitoring/rate limiting, configure backups and retention, and review data-protection obligations and AI-provider privacy terms. Use verified HTTPS logo URLs. Keep credentials and customer records out of public demos. No billing, multi-agent roles, template creation, external calendars, media handling, read receipts, or marketplace approval guarantee. Test Firebase sign-in, two separate tenant accounts, each live webhook, approved template sends, manual takeover, scheduler, backup/restore and overlapping booking attempts with real credentials before commercial deployment. Refer to CHECKS.md for tests actually executed in the delivery environment.

Third-party dependencies are governed by their own licenses; review them and your marketplace distribution rights before publishing. No third-party provider accounts, API credits, marketplace license or endorsement are bundled.
