# Supabase setup

Run `migrations/001_initial.sql` in the Supabase SQL editor.

Then deploy the Edge Functions:

```bash
supabase functions deploy create-application
supabase functions deploy verify-payment
supabase functions deploy workflow-decision
supabase functions deploy issue-certificate
supabase functions deploy send-notification
```

Set the service role secret only in Supabase:

```bash
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

Never place this value in `.env.local` or Vercel client variables.
