# Nodmark
A freelance studio: projects and folders, tasks, calendar, files, client approval links, clients, leads, invoices and time tracking. Made by Azonix.

## Stack
Static app in `public/studio/`, served by Next.js on Vercel. Supabase handles Google sign-in, the database and private file storage.

## Run
Node 22. `npm install`, then `npm run dev`, and open http://localhost:3000.

## Supabase setup
1. Run `supabase/studio.sql`, then `supabase/share.sql`, in the SQL Editor.
2. Enable Google under Authentication, Providers.
3. Add `<your site>/studio/index.html` to the redirect URLs.
4. Put your project URL and publishable key in `public/studio/index.html` and `share.html`.

## Limits
10 MB per file, 50 MB per user. Approval file links last 7 days. One workspace per account, and the last save wins if two devices edit at once.

## Older app
The earlier deal pages (`app/`) remain, so old client links keep working.
