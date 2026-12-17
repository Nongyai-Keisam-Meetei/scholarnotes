# Scholar Notes

Class notes, shared materials, notices, calendar, attendance and AI study guides.

Stack: TanStack Start (React 19), Tailwind 4, Supabase (Auth + Postgres with RLS), Gemini API for study guides.

## Setup

Needs Node 22.12+ (or Bun).

1. **Create a Supabase project** at https://supabase.com/dashboard.
2. **Create the tables.** Open SQL Editor, paste all of `supabase/setup.sql`, click Run.
   (CLI alternative: `npx supabase link --project-ref <ref>` then `npx supabase db push`. Use one or the other.)
3. **Set auth URLs.** Authentication > URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth` and `http://localhost:3000/reset-password`
4. **Add your keys.** `cp .env.example .env`, then fill in the Supabase URL, the publishable key and (for study guides) a Gemini key.
5. **Run it.**
   ```sh
   npm install
   npm run dev -- --port 3000
   ```

## Optional: Google sign-in

Enable Google under Authentication > Sign In / Providers (needs a Google Cloud OAuth client), then set `VITE_ENABLE_GOOGLE_AUTH=true`.

## Deploying

- `npm run build` then `npm start` for any Node host. Nitro auto-detects hosts like Vercel and Netlify.
- Set the same environment variables on the host. `VITE_*` ones are needed at build time.
- Add the production `/auth` and `/reset-password` URLs to Supabase's Redirect URLs.

## File uploads (Google Drive)

Uploaded files are stored in a "Scholar Notes" folder in your Google Drive; Supabase only holds the file ID.
The app uses the `drive.file` scope, so it can only see files it created.

1. https://console.cloud.google.com : create a project and enable the **Google Drive API**.
2. **Google Auth Platform**: configure it with audience External, then under **Audience** click **Publish app**.
   (In Testing mode Google expires the refresh token after 7 days.)
3. **Clients** > Create client > **Desktop app**. Put the client ID and secret in `.env`.
4. Run `npm run drive:setup` and sign in. It creates the folder and writes the last two values to `.env`.
5. Restart `npm run dev`.
