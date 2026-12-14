# Voxenlo authentication setup (Supabase + Google Places)

Voxenlo uses **Supabase Auth**, the same identity provider used by MecaTrex/BandWhip. It is **not Firebase**. The business-address lookup uses **Google Places API (New)**, also matching BandWhip. Google Places is not Google Sign-In.

> Important: use a **separate Supabase project** for Voxenlo. Never reuse BandWhip's production database, service-role key, or account records.

## 1. Create a dedicated Supabase project

1. Open https://supabase.com/dashboard and create a project named **Voxenlo**.
2. Go to Project Settings → API Keys (or Connect) and copy the **Project URL** and **publishable key** (starts with `sb_publishable_`). These keys identify the project; the service-role or secret key must never be used in the browser or committed.
3. In Authentication → Providers, ensure Email authentication is enabled. Leave confirmation-email protection enabled for production.
4. In Authentication → URL Configuration, set **Site URL** to `http://127.0.0.1:3000` during local development, and add `http://127.0.0.1:3000/login` and `http://127.0.0.1:3000/reset-password` to allowed redirect URLs. Add corresponding HTTPS URLs for your production domain later.
5. Configure reliable SMTP/email templates before inviting real customers. BandWhip uses Brevo SMTP; you can use Brevo or another supported email provider in your **new** Supabase project.

## 2. Configure Voxenlo locally (Mac)

Inside the **Voxenlo** project folder:

```bash
cp .env.example .env
openssl rand -hex 32
```

Copy the generated random string into `AUTH_SESSION_SECRET` in `.env`:

```dotenv
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_VALUE
AUTH_SESSION_SECRET=PASTE_YOUR_64_HEX_CHARACTERS
SITE_URL=http://127.0.0.1:3000
```

Never commit `.env` or share a service-role key. The server encrypts Supabase session tokens in HttpOnly, SameSite cookies. Set `SITE_URL` to your real **HTTPS** origin before deploying publicly.

## 3. Enable Google Places addresses (optional)

BandWhip uses Google Places API **(New)** for address autocomplete/details, not Google OAuth for login.

1. In your Google Cloud project, enable Places API (New) and attach a billing account.
2. Use a **server-side API key** restricted to the Places API (New). A key already used by BandWhip may have restrictions that prevent it working for Voxenlo; a distinct key is safer. Do not put it in frontend JS.
3. Add to `.env`:

```dotenv
GOOGLE_MAPS_API_KEY=YOUR_SERVER_SIDE_GOOGLE_PLACES_KEY
```

Signup continues to work **without** the key; addresses can be entered manually. When configured, address suggestions appear while typing, selection fills street/city/province/postal code and visually confirms the address. Google Places may incur usage-based costs. Ensure Google Maps attribution is shown beside the suggestions.

## 4. Start and verify

```bash
npm test
npm start
```

Open `http://127.0.0.1:3000/signup`, sign up, confirm email if required, and log in at `/login`. Authenticated users go to `/app`. Password recovery is at `/forgot-password`.

`/api/auth/config` reports whether Supabase and Google Places are configured, without exposing private keys. Expect `{"configured":true,"placesConfigured":true}` if both providers are enabled. If either value is `false`, double-check `.env` and restart `npm start`. The signup wizard shows **Continue** through steps 1–3; **Create account** appears only on step 4.

## Security / current boundaries

- Supabase manages **email/password authentication and user sessions**, not the current workspace data. Each logged-in user's workspace data currently lives in a separate private local JSON file under `data/users/` (ignored by Git). **This is a pilot/development storage solution**, not production-grade multi-tenant database storage.
- No Supabase DB tables are created or changed by these files. Before a commercial launch, move account data, settings, orders, and connections to Supabase tables with RLS, backups, and audit logs.
- The existing shared Square server token is **disabled for authenticated multi-user accounts**. Each merchant will need their own approved Square OAuth connection before POS data can be imported safely.
- No actual telephone reception, Google Sign-In, paid subscriptions, calendar integration, team invitations, or billing are enabled by this auth change.
- When Supabase env variables are absent, local development mode stays available only for testing. Configure Supabase before exposing the application to customers.

References: https://supabase.com/docs/guides/auth/passwords and https://supabase.com/docs/guides/auth/redirect-urls

## Critical: use `.env`, not `.env.example`

If the terminal says `.env not found. Continuing without it.`, Voxenlo is not reading your settings. The file `.env.example` is a **committed template**, not an active environment file.

**On macOS, in the exact directory where you run `npm start`:**

```bash
# Stop npm start first (Ctrl+C).
# Run in the Git repository containing server.mjs.
cp -n .env.example .env
git restore .env.example
chmod 600 .env
```

Check that `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `AUTH_SESSION_SECRET` and `SITE_URL` are set in **`.env`**. If a screenshot or any public source exposed your `AUTH_SESSION_SECRET`, replace it immediately using `openssl rand -hex 32`. Never commit a populated `.env.example`.

Restart `npm start` and visit `/api/auth/config`. `configured:true` means the server loaded the required settings; only a real signup/login test confirms authentication. `placesConfigured:false` is fine until a Google key is added.

## Phone and legal consent

The sign-up form accepts a ten-digit North American number formatted `514-555-1234` (with automatic hyphens). The server rejects malformed numbers independently. The last step requires acceptance of [Terms of Service](/terms) and acknowledgment of [Privacy Policy](/privacy). The accepted document version and server timestamp are saved in Supabase user metadata for this developer implementation. For a commercial launch, store immutable consent records in a server-managed audit table and have the legal documents reviewed, translated if required, and updated with the registered business identity and privacy contact.

## Brevo SMTP: branded Voxenlo confirmation emails (same approach as BandWhip)

BandWhip/MecaTrex uses **Supabase Auth with Brevo Custom SMTP** for signup-confirmation and password-reset emails. Its separate `BREVO_API_KEY` is used only for other transactional notifications. Voxenlo must use its **own verified sender and SMTP credentials**, not BandWhip's production secrets or customer lists.

See [VOXENLO_EMAIL_BRANDING.md](VOXENLO_EMAIL_BRANDING.md) for the click-by-click setup and the HTML email templates. Changing the web interface alone cannot change the email's From address: you must enable Custom SMTP in the **Voxenlo Supabase project**. Until this is done, email may still arrive from Supabase Auth. No SMTP credentials are stored in this repository.


## Enable BandWhip-style Google Places address suggestions for Voxenlo

Voxenlo and MecaTrex use the same Google Places API (New) web-service architecture, but Voxenlo needs a server-side Google API key in its **own private** `.env` file. A Git pull alone will not activate paid Google Cloud APIs.

1. Visit [Google Cloud Console](https://console.cloud.google.com/) and select the Cloud project used for BandWhip, or create a separate one for Voxenlo.
2. Ensure **Billing** is enabled on the Cloud project.
3. Open the [Places API (New) library page](https://console.cloud.google.com/apis/library/places-backend.googleapis.com). Click **Enable**, or **Manage** if enabled already.
4. Open [APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials); create an API key for `Voxenlo Google Places` and restrict it to the **Places API (New)**. For this backend API, avoid HTTP referrer restrictions: the requests originate from Node, not Chrome. For production, apply stable outbound-IP restrictions and set billing alerts and quotas.
5. In VS Code, edit the ignored, local file `Voxenlo/.env` (NOT `.env.example`) and set:
   ```dotenv
   GOOGLE_MAPS_API_KEY=YOUR_PRIVATE_KEY_FROM_GOOGLE_CLOUD
   ```
6. Stop your server using `Ctrl+C` and run `npm start`.
7. Check `http://127.0.0.1:3000/api/auth/config`: `"placesConfigured": true` means Node loaded a nonempty key. It **does not** prove the key works.
8. Test the real connection by opening `http://127.0.0.1:3000/api/places/autocomplete?input=4837%20Vezina&country=Canada`; Google should return suggestions, or an empty array if the query finds no match. Error codes (such as HTTP 403 from Google) appear in your Node terminal without printing your key.
9. Open `/signup` → Step 3, type the street number + street name, click a suggestion, and verify street/city/province/postal code/country are populated.

For a quick local test, if your BandWhip `.env.local` already contains a working `GOOGLE_MAPS_API_KEY`, you may copy **only that value** into Voxenlo's `.env` if the API restrictions permit it. Do not copy the whole file or post credentials in chat. A new, separately restricted Voxenlo key is preferable in production.

Google Places is usage-billed, even if the site is running locally. Configure Cloud billing alerts and quotas; keep manual address entry as a fallback.
