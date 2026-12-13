# Voxenlo — branded authentication emails with Brevo (BandWhip approach)

BandWhip/MecaTrex uses Supabase Auth + **Brevo custom SMTP** for email confirmation and password reset. Its own Brevo Transactional API is a **separate** pathway for business notifications. Voxenlo uses the same architecture for authentication mail: **Supabase continues generating the secure verification tokens and sessions, and Brevo only delivers the messages.**

Verified against:
- [MecaTrex setup](https://github.com/Raselll/MecaTrex/blob/main/docs/SUPABASE_SETUP.md)
- [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
- [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates)
- [Brevo SMTP setup](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP)

## 1. Prepare a Voxenlo sender at Brevo

1. Open https://app.brevo.com/ (create an account if you need one).
2. Go to **Senders, Domains & Dedicated IPs** (or the current Senders & Domains section).
3. Authenticate the **domain you actually own and control** for Voxenlo. Add the SPF/DKIM/DMARC DNS records shown by Brevo. Do not reuse BandWhip's sending domain.
4. Add and verify a sender, for example `hello@<your-verified-domain>` or `no-reply@<your-verified-domain>`. Use **Voxenlo** for the sender name.
5. Open Brevo's **SMTP & API → SMTP** settings at https://app.brevo.com/ and obtain a dedicated SMTP login and **SMTP key** for Voxenlo. Never put the key in GitHub or in a browser.

**Do not substitute a `BREVO_API_KEY` (v3 API key) for an SMTP key.** MecaTrex uses the API key for its own business notification emails; Supabase Auth requires the SMTP login + SMTP key.

## 2. Connect Voxenlo's Supabase to Brevo

In your **Voxenlo** project at https://supabase.com/dashboard:

1. Select the project **Voxenlo**, not MecaTrex or Marché.
2. Open **Authentication → SMTP Settings** (or Auth settings → SMTP).
3. Enable **Custom SMTP** and fill in:

| Supabase field | Value |
| --- | --- |
| Sender email | **Your verified Voxenlo sender email address** |
| Sender name | **Voxenlo** |
| Host | `smtp-relay.brevo.com` |
| Port | `587` (STARTTLS, where available) |
| Username | The **SMTP login** displayed by Brevo |
| Password | Your private **Brevo SMTP key** |

4. Save. If SMTP sending is not enabled or the domain is unverified, registration might still work but branded emails will not be delivered.

**These credentials live in Supabase's SMTP settings, not in Voxenlo's `.env`.** Nothing needs to change in your existing Supabase publishable key or login code.

## 3. Brand the email content

In **Authentication → Email Templates → Confirm signup**:

- Subject: **Confirm your email — Voxenlo**
- HTML body: copy the **entire** contents of `emails/confirmation.html`.
- Keep **`{{ .ConfirmationURL }}`** exactly as written; Supabase generates a unique link for each user.
- Save the template.

In **Authentication → Email Templates → Reset password**:

- Subject: **Reset your password — Voxenlo**
- HTML body: copy `emails/reset-password.html`.
- Save the template.

**These files are source templates only.** Git pull does not apply the templates in your Supabase dashboard automatically.

## 4. Keep the redirect configured

Supabase project → **Authentication → URL Configuration**:

- Local Site URL: `http://127.0.0.1:3000`
- Redirect allowlist includes `http://127.0.0.1:3000/login`
- Redirect allowlist includes `http://127.0.0.1:3000/reset-password`
- Add the real HTTPS production origin when deployed.

Leave email confirmation enabled in **Authentication → Providers → Email**.

## 5. Test safely

Use a **fresh email address** that has not already signed up. After registering:

1. The From display name should be **Voxenlo**, and the From email should be your verified domain sender.
2. The subject should mention Voxenlo.
3. The orange **Confirm my email** button should open the valid Supabase verification URL and return to your Voxenlo login.
4. Sign in after confirmation. Test password reset as well.
5. Check spam and Brevo logs if no email arrives. Disable link-click tracking for authentication emails, as links can be modified by tracking systems.

**No mail credential can be inferred from MecaTrex's repository. Do not copy over its private API keys or secrets.** This setup requires the Voxenlo operator to supply verified sender details and SMTP credentials through the service dashboards.

## Next

The Google Maps key is **separate** from Brevo: after email branding, enable Google Places API (New) and put a server-side `GOOGLE_MAPS_API_KEY` only in your private `.env`. The API is not enabled just by pulling a code change.
