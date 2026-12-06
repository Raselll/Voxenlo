# Voxenlo — local MVP

Node.js 22+. No npm dependencies. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`), then `npm start`. Open http://127.0.0.1:3000. Run `npm test` for unit tests.

## Advisor / Business
Local orders, catalogue, bookings, period comparison, growth alerts and browser notifications while the page is open. For a growth alert, a product needs at least five units in the previous 30-day period and 20% growth. Browser permission and browser support are required. Background job runs every 15 minutes while server is running. No mobile push or service worker.

## Square
Create a Square developer sandbox application and put its sandbox access token in `.env` as `SQUARE_ACCESS_TOKEN`. Keep `SQUARE_ENV=sandbox`. Restart and click Connexion POS / Synchroniser. Imports completed CAD orders over the previous 60 days, with pagination. `SQUARE_AUTO_SYNC=true` enables periodic imports. The report measures order value (may include taxes, tips or discounts), not settled revenue or profit; local orders are combined with imported orders, so avoid mixing duplicate manual orders. No OAuth onboarding, payment/refund reconciliation, or inventory API yet. Real Square requests have not been tested in this environment.

## OpenAI
Set `OPENAI_API_KEY` and optionally `OPENAI_TEXT_MODEL` in `.env`. Advisor sends aggregate metrics and question to the API; without key it returns raw metrics. Receptionist is a text-only test, not a telephone agent. Model calls have not been tested with real credentials. Advisor currently supports only the supplied rolling 30-day metrics, not arbitrary date queries. Do not enter sensitive customer information into the test.

## Production gaps
Single business, local JSON storage, optional Basic authentication, localhost by default. Not production-ready. Needs multi-tenant database and RLS, OAuth, secure token storage, HTTPS, audit logs, consent/privacy controls, billing, telephony, native mobile apps, robust background jobs and integration tests. Do not expose this prototype to the public internet. No Stripe charges, SMS or email delivery. No GitHub push. Pricing and subscriptions are product concepts only.

## V3 local commerce additions
Create product-specific supplements under Suppléments, then select them in Commandes. The server computes prices in integer cents. `POST /api/quote` accepts `{ "items": [{ "productId": "...", "quantity": 1, "modifierIds": ["..."] }] }`. `POST /api/orders` accepts the same plus `pending: true`; `POST /api/order-status` accepts `id` and `status` (confirmed, completed, cancelled). Status management is API-only. Prices are before taxes. This is a single-business local prototype, not a corporate production deployment. See ROADMAP.md for missing modules. Do not expose it publicly.
