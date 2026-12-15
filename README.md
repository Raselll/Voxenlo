# Voxenlo — website and authenticated workspace

Node.js 22+. No npm dependencies. On macOS, copy `.env.example` to `.env` with `cp .env.example .env`, then `npm start`. Open http://127.0.0.1:3000. Run `npm test` for unit tests.

## Login, signup and account recovery — Supabase
BandWhip/MecaTrex uses Supabase Auth; Voxenlo now includes matching-style `/login`, `/signup`, `/forgot-password`, `/reset-password` and `/check-email` pages. The guided signup includes product interest, contact details, company details and a password. Google Places API (New) provides optional address autocomplete.

**You must configure a separate Voxenlo Supabase project to make logins work.** Full instructions: [docs/AUTH_SETUP.md](docs/AUTH_SETUP.md). Without Supabase keys, authentication screens accurately report that they are not connected, while the localhost demo workspace remains available.

With Supabase configured, each user has a distinct local workspace file under `data/users/`, the server checks Supabase users on protected API requests, and session cookies are encrypted, HttpOnly and SameSite=Lax. User accounts are in Supabase, but workspace data is **not yet in Supabase Postgres**. This is not a production-ready multi-tenant SaaS. For the single-account Sandbox prototype, the shared Square test token can be used **only** by the Supabase user whose email matches `SQUARE_TEST_OWNER_EMAIL` in `.env`. Production tokens are blocked. Per-merchant OAuth is still required before connecting other customers.


## Advisor / Business
Local orders, catalogue, bookings, period comparison, growth alerts and browser notifications while the page is open. For a growth alert, a product needs at least five units in the previous 30-day period and 20% growth. Browser permission and browser support are required. Background job runs every 15 minutes while server is running. No mobile push or service worker.

## Square
Create a Square developer sandbox application and put its sandbox access token in `.env` as `SQUARE_ACCESS_TOKEN`. Keep `SQUARE_ENV=sandbox`. Set `SQUARE_TEST_OWNER_EMAIL` to **your registered Voxenlo login email** if Supabase is enabled, then restart and use **Connexion POS → Tester Square → Synchroniser**. The test email and token never go into the Git repository. An active **CAD** Sandbox test seller is required. Imports completed CAD orders over the previous 60 days, with pagination. `SQUARE_AUTO_SYNC=true` enables periodic imports. The report measures order value (may include taxes, tips or discounts), not settled revenue or profit; local orders are combined with imported orders, so avoid mixing duplicate manual orders. No OAuth onboarding, payment/refund reconciliation, or inventory API yet. Real Square requests have **not** been tested with a valid external token here. The automated tests simulate a Square HTTP response and verify import logic.

## OpenAI
Set `OPENAI_API_KEY` and optionally `OPENAI_TEXT_MODEL` in `.env`. Advisor sends aggregate metrics and question to the API; without key it returns raw metrics. Receptionist is a text-only test, not a telephone agent. Model calls have not been tested with real credentials. Advisor currently supports only the supplied rolling 30-day metrics, not arbitrary date queries. Do not enter sensitive customer information into the test.

## Production gaps
Per-user local JSON storage in Supabase-authenticated mode; one demo account when not configured; localhost by default. Not production-ready. Needs multi-tenant database and RLS, OAuth, secure token storage, HTTPS, audit logs, consent/privacy controls, billing, telephony, native mobile apps, robust background jobs and integration tests. Do not expose this prototype to the public internet. No Stripe charges, SMS or email delivery. Pricing and subscriptions are product concepts only.

## V3 local commerce additions
Create product-specific supplements under Suppléments, then select them in Commandes. The server computes prices in integer cents. `POST /api/quote` accepts `{ "items": [{ "productId": "...", "quantity": 1, "modifierIds": ["..."] }] }`. `POST /api/orders` accepts the same plus `pending: true`; `POST /api/order-status` accepts `id` and `status` (confirmed, completed, cancelled). Status management is API-only. Prices are before taxes. This is a single-business local prototype, not a corporate production deployment. See ROADMAP.md for missing modules. Do not expose it publicly.


## Language and signup address status
FR/EN is remembered. Address instructions are hidden until a live search or error needs to be shown. Google Places remains optional; manual address entry is supported.

## Validating the first three modules (sandbox pilot)
1. Set `SQUARE_TEST_OWNER_EMAIL` in `.env` to the email of the **one** Supabase test user (not a customer), `SQUARE_ENV=sandbox`, and `SQUARE_ACCESS_TOKEN` to the **Square Sandbox** test seller token. Never commit `.env`.
2. Restart `npm start`; open **Connexion POS → Tester Square** to verify a Canadian-dollar test location, then **Synchroniser les commandes**.
3. Ask **Advisor** « Combien de commandes hier ? » or « Quel produit se vend le mieux ? ». Without OpenAI, responses come from deterministic scripted analytics, **not** a live AI model. With `OPENAI_API_KEY`, textual answers use an AI model and the same computed metrics.
4. Go to **Voice**, type a customer question. Without OpenAI the response is a clearly labeled scripted demonstration; with OpenAI it invokes the text model. Real telephone answering, Square OAuth and customer account onboarding are **not yet available**.

The advanced modules are collapsed by default in the workspace to keep the pilot focused.

## Installation assistance: customer-facing policy
The marketing website now describes technician-assisted setup and displays the geographic/appointment caveat. Login and signup reassure the customer that they do not need to handle access tokens. The POS workspace opens an accessible warning dialog whenever a user navigates to POS Connection, and hides test credentials behind a technician information disclosure.
**Important:** technician visits, scheduling, customer-specific Square OAuth, commercial billing, and live telephony are not automatically provisioned by this software. Coverage and travel charges must be confirmed manually. Internal Sandbox diagnostics remain available after configuration.
