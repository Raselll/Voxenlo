# Production roadmap (not implemented)
- Multi-tenant authentication, tenant-scoped database and authorization, audit trail, backups.
- Voice worker: authenticated SIP/Twilio media transport, streaming STT, LLM tool calls, streaming TTS, interruption handling, human transfer. Benchmark French Canadian and English. No live voice worker in this release.
- Use server-side quote endpoint semantics for product options, explicit customer confirmation, idempotency, pending order and merchant acceptance. Add taxes, inventory, variants, combos and opening hours validation.
- POS: per-merchant OAuth, encrypted tokens, webhook verification, reconciliation, separate local and POS orders to prevent double counting. Current Square connector uses one server token and reads orders only.
- Advisor: separate settled revenue from order values, date ranges, costs, forecasts, notification preferences and delivery via push/email.
- Stripe billing, usage metering, agency roles and commissions, native mobile apps, privacy/consent and retention, production security review.
