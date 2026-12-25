# JanaJankari

JanaJankari is a bilingual Bengali + English Digital Knowledge and Online Services portal built with Next.js App Router, TypeScript, Tailwind CSS, Supabase and Markdown.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure Supabase as described below.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

Article content is read only from the Supabase `articles` table. There is no bundled article data or local read fallback; a working Supabase project and schema are required.

## Interface language and text

The portal starts in Bengali. Header, navigation, page headings, search labels, admin controls, footer and other interface copy live in `config/ui-texts.json`. Update both the `bn` and `en` entries there to change the interface text. Article content is stored in Supabase and can be created through the admin form or imported from JSON/Markdown files. Visitors can switch between Bengali and English from the header.

## Configure Supabase

1. Create a project at https://supabase.com and wait until it is ready.
2. In **Project Settings → API Keys → Publishable and secret API keys**, copy the Project URL, the publishable key (`sb_publishable_...`), and the secret key (`sb_secret_...`).
3. Run `supabase/schema.sql` and `supabase/storage.sql` in the project's **SQL Editor**. `schema.sql` creates the articles table; `storage.sql` creates the public image bucket used for article photos.
4. Copy `.env.example` to `.env.local`, then configure:
   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
   SUPABASE_SECRET_KEY=sb_secret_your-key
   ```
   Use the base Project URL only; do not append `/rest/v1/`. The publishable key is used for public reads. The secret key is used only by the server for article writes and image uploads; never add a `NEXT_PUBLIC_` prefix to it or expose it to client code.
5. Restart the Next.js server after saving `.env.local`.

The app does not fall back to local article files. Database connection and query errors are surfaced instead of showing stale sample content. A new, empty `articles` table returns no articles; add content through `/admin` or import a file there.

### Upload article images

The articles table schema does not need new columns. Image files are stored in the public Supabase Storage bucket `article-images`; the article's `featured_image` field or Markdown content stores the resulting public URL. Uploaded images are publicly readable. The admin editor has a featured-image file picker and an inline image-upload toolbar button. Supported formats are JPG, PNG, and WebP, up to 10 MB per image.

Run `supabase/storage.sql` once for an existing Supabase project. It is safe to rerun and only configures the bucket; avoid rerunning `supabase/schema.sql` on an existing project because its RLS policy creation is not idempotent.

### Import articles from files

On `/admin`, choose a JSON or Markdown file to import it into Supabase. Imports upsert by `slug`, so an existing article with the same slug is updated.

- JSON files may contain one article object or an array of article objects. Use the field names from `lib/types.ts` (such as `title_en`, `featuredImage`, `content_en`, `requiredDocuments`, and `isFeatured`).
- Markdown files contain an English tutorial body and a JSON metadata object between `---` lines. JSON is valid YAML frontmatter; the body becomes `content_en` and `content_bn` is left blank. Metadata must include `slug`, `title_en`, and a valid `category`.

Example Markdown import:

```markdown
---
{
  "slug": "example-service-guide",
  "title_en": "Example service guide",
  "title_bn": "পরিষেবার নির্দেশিকা",
  "category": "government-services",
  "excerpt_en": "A short summary.",
  "officialPortalUrl": "https://example.gov.in/",
  "officialPortalLabel": "Visit the official portal"
}
---

## Steps

1. Open the official portal.
2. Follow the application instructions.
```

Missing optional fields use empty values or schema defaults. Import files are only an authoring/import format; runtime pages always read the saved articles from Supabase.

**Deployment warning:** The initial `/admin` page and article, import, and image-upload APIs are unauthenticated. Do not deploy with `SUPABASE_SECRET_KEY` configured until authentication and authorization have been added to the dashboard and API routes. Keeping the key server-only does not secure an unauthenticated API.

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
- `POST /api/articles/import` (JSON/Markdown article import; upserts by slug)
- `GET /api/articles/:id`
- `PUT /api/articles/:id`
- `DELETE /api/articles/:id`
- `POST /api/uploads/images` (JPG, PNG, or WebP up to 10 MB)

## Production build

```bash
npm run build
npm start
```
