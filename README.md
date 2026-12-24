# JanaJankari

JanaJankari is a bilingual Bengali + English Digital Knowledge and Online Services portal built with Next.js App Router, TypeScript, Tailwind CSS, Supabase and Markdown.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000`.

The app works immediately with `data/articles.json`; Supabase keys are optional for browsing.

## Interface language and text

The portal starts in Bengali. Header, navigation, page headings, search labels, admin controls, footer and other interface copy live in `config/ui-texts.json`. Update both the `bn` and `en` entries there to change the interface text; article titles and tutorial copy remain in `data/articles.json` or the database. Visitors can switch between Bengali and English from the header.

## Configure Supabase

1. Create a project at https://supabase.com and wait until it is ready.
2. In **Project Settings → API Keys → Publishable and secret API keys**, copy the Project URL, the publishable key (`sb_publishable_...`), and the secret key (`sb_secret_...`).
3. Run `supabase/schema.sql` once in the project's **SQL Editor**.
4. Copy `.env.example` to `.env.local`, then configure:
   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
   SUPABASE_SECRET_KEY=sb_secret_your-key
   ```
   Use the base Project URL only; do not append `/rest/v1/`. The publishable key is used for public reads. The secret key is used only by the server for article writes; never add a `NEXT_PUBLIC_` prefix to it or expose it to client code.
5. Restart the Next.js server after saving `.env.local`.

The app falls back to `data/articles.json` when the URL or publishable key is not configured, or if a Supabase read fails. Supabase does not automatically receive the bundled sample articles; an empty table returns no database records.

**Deployment warning:** The initial `/admin` page and article API are unauthenticated. Do not deploy with `SUPABASE_SECRET_KEY` configured until authentication and authorization have been added to the dashboard and API routes. Keeping the key server-only does not secure an unauthenticated API.

## Integrations

Optional environment variables:

- `NEXT_PUBLIC_GA_ID`: Google Analytics measurement ID.
- `NEXT_PUBLIC_ADSENSE_ID`: Google AdSense publisher ID.
- `NEXT_PUBLIC_GSC_VERIFICATION`: Google Search Console verification content value.
- `NEXT_PUBLIC_SITE_URL`: Absolute public site URL used by sitemap and robots.

## Admin dashboard

Open `/admin` to list, create, edit and delete articles. The route is intentionally open for initial setup:

```ts
// TODO: Add authentication middleware later
```

## API

- `GET /api/articles`
- `POST /api/articles`
- `GET /api/articles/:id`
- `PUT /api/articles/:id`
- `DELETE /api/articles/:id`

## Production build

```bash
npm run build
npm start
```
