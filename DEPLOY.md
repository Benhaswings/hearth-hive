# Deploying Hearth & Hive

This guide takes you from local dev to a live site on Vercel with Supabase persistence.

## 1. Create a GitHub repo

```powershell
# (already done if you ran the setup — repo is initialized with an initial commit)
cd C:\Users\benha\homeschool-hub
gh repo create hearth-hive --public --source . --push
```

If your GitHub name differs from "hearth-hive", use your own:
`gh repo create <your-repo-name> --public --source . --push`

## 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New project (free tier is fine)
2. Wait for the project to initialize (~1 min)
3. Open **SQL Editor** → New query → paste the entire contents of
   [`supabase-schema.sql`](./supabase-schema.sql) → **Run**
4. Go to **Project Settings** → **API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 3. Deploy on Vercel (no CLI needed)

1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub (same account)
2. **Add New** → **Project** → Import the GitHub repo you just pushed
3. Vercel auto-detects Next.js. In the env var prompt, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your anon key
4. **Deploy**

First deploy takes ~1 min. You'll get a live URL like
`https://hearth-hive.vercel.app`.

> You can claim a custom domain later (Vercel → Project → Settings → Domains).
> For now the `*.vercel.app` URL works and is free.

## 4. Verify

- Open your live URL → directory loads
- Submit a program via the "List Your Program" modal
- In Supabase dashboard → **Table Editor** → `program_submissions`, you should
  see the new row with `status = 'pending'`
- Repeat with the specialist finder (a `match_requests` row appears)

## Local dev with Supabase

Copy `.env.example` → `.env.local` and fill in your two Supabase values:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Restart `npm run dev`. `isSupabaseActive()` in `src/lib/storage.ts` will now
return `true` and all writes go to Supabase instead of localStorage.

## Admin workflow (when you're ready)

- **Supabase → Table Editor** lets you browse all submissions/requests directly
- Promote a program to published:
  ```sql
  update public.program_submissions set status = 'published' where id = 'sub-...';
  ```
- Create an admin auth user later (Supabase → Authentication → Users) to
  gate the update policies — the schema already checks `auth.role()`.